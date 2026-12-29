using System.Text;

namespace DocConv.Core.Tests;

public sealed class FileDetectorTests : IDisposable
{
    private readonly TempFolder _temp = new();
    public void Dispose() => _temp.Dispose();

    private DetectedFile Detect(string name, byte[] data) => FileDetector.Detect(_temp.Write(name, data));
    private DetectedFile Detect(string name, string text) => FileDetector.Detect(_temp.Write(name, text));
    private static byte[] Latin(string text, int size = 64) => [.. Encoding.Latin1.GetBytes(text), .. new byte[Math.Max(0, size - text.Length)]];

    [Theory]
    [InlineData(0u, false, false, null)]
    [InlineData(1u, false, false, null)]
    [InlineData(2u, true, false, "암호")]
    [InlineData(4u, false, true, "배포용")]
    [InlineData(16u, true, false, "DRM")]
    [InlineData(256u, true, false, "인증서")]
    [InlineData(1024u, true, false, "DRM")]
    public void Hwp5_속성을_읽는다(uint flags, bool encrypted, bool distribution, string? reason)
    {
        var d = Detect("한글 문서.hwp", CfbBuilder.Hwp5(flags));
        Assert.Equal(FileKind.Hwp5, d.Kind);
        Assert.Equal(encrypted, d.Encrypted);
        Assert.Equal(distribution, d.Distribution);
        Assert.False(d.ExtensionMismatch);
        if (reason is null) Assert.Null(d.RefusalReason); else Assert.Contains(reason, d.RefusalReason);
    }

    [Fact]
    public void Hwp5_서명_비트() => Assert.True(Detect("a.hwp", CfbBuilder.Hwp5(128)).Signed);

    [Fact]
    public void 확장자가_달라도_OLE_안을_보고_가린다()
    {
        var fib = new byte[600];
        Assert.Equal(FileKind.Doc, Detect("a.hwp", CfbBuilder.Build(("WordDocument", fib))).Kind);
        Assert.True(Detect("b.hwp", CfbBuilder.Build(("WordDocument", fib))).ExtensionMismatch);
        Assert.Equal(FileKind.Hwp5, Detect("c.doc", CfbBuilder.Hwp5()).Kind);
        Assert.Equal(FileKind.Xls, Detect("d.bin", CfbBuilder.Build(("Book", new byte[100]))).Kind);
        Assert.Equal(FileKind.Ppt, Detect("e.ppt", CfbBuilder.Build(("PowerPoint Document", new byte[5000]))).Kind);
    }

    [Fact]
    public void 암호_걸린_옛_오피스()
    {
        var fib = new byte[600];
        fib[11] = 1;
        byte[] book = [0x09, 0x08, 4, 0, 0, 6, 5, 0, 0x2F, 0, 2, 0, 1, 0, 0x0A, 0, 0, 0];
        byte[] user = [.. new byte[12], 0xDF, 0xC4, 0xD1, 0xF3, 0, 0];
        foreach (var d in new[]
        {
            Detect("a.doc", CfbBuilder.Build(("WordDocument", fib))),
            Detect("a.xls", CfbBuilder.Build(("Workbook", book))),
            Detect("a.ppt", CfbBuilder.Build(("PowerPoint Document", new byte[10]), ("Current User", user))),
        })
        {
            Assert.True(d.Encrypted);
            Assert.Contains("암호", d.RefusalReason);
        }
    }

    [Theory]
    [InlineData("a.docx", FileKind.Docx)]
    [InlineData("a.xlsx", FileKind.Xlsx)]
    [InlineData("a.pptx", FileKind.Pptx)]
    public void 암호_걸린_새_오피스는_OLE_안에_들어_있다(string name, FileKind kind)
    {
        var d = Detect(name, CfbBuilder.Build(("EncryptionInfo", new byte[100]), ("EncryptedPackage", new byte[5000])));
        Assert.Equal(kind, d.Kind);
        Assert.True(d.Encrypted);
        Assert.NotNull(d.RefusalReason);
    }

    [Fact]
    public void ZIP_문서를_안의_항목으로_가린다()
    {
        Assert.Equal(FileKind.Docx, FileDetector.Detect(_temp.Zip("a.docx", ("[Content_Types].xml", ""), ("word/document.xml", "<x/>"))).Kind);
        Assert.Equal(FileKind.Xlsx, FileDetector.Detect(_temp.Zip("a.xlsx", ("[Content_Types].xml", ""), ("xl/workbook.xml", "<x/>"))).Kind);
        Assert.Equal(FileKind.Pptx, FileDetector.Detect(_temp.Zip("a.pptx", ("[Content_Types].xml", ""), ("ppt/presentation.xml", "<x/>"))).Kind);
        Assert.Equal(FileKind.Docx, FileDetector.Detect(_temp.Zip("이름바뀜.docx", ("[Content_Types].xml", "wordprocessingml.document.main+xml"), ("word/document2.xml", "<x/>"))).Kind);
        Assert.Equal(FileKind.Odt, FileDetector.Detect(_temp.Zip("a.odt", ("mimetype", "application/vnd.oasis.opendocument.text"))).Kind);
        Assert.Equal(FileKind.Ods, FileDetector.Detect(_temp.Zip("a.ods", ("mimetype", "application/vnd.oasis.opendocument.spreadsheet"))).Kind);
        Assert.Equal(FileKind.Odp, FileDetector.Detect(_temp.Zip("a.odp", ("mimetype", "application/vnd.oasis.opendocument.presentation-template"))).Kind);
        var zip = FileDetector.Detect(_temp.Zip("a.zip", ("사진.jpg", "x")));
        Assert.Equal(FileKind.Archive, zip.Kind);
        Assert.Contains("압축", zip.RefusalReason);
    }

    [Fact]
    public void HWPX_암호와_배포용을_구분한다()
    {
        const string mime = "application/hwp+zip";
        const string locked = "<odf:manifest><odf:file-entry><odf:encryption-data/></odf:file-entry></odf:manifest>";
        var plain = FileDetector.Detect(_temp.Zip("a.hwpx", ("mimetype", mime), ("META-INF/manifest.xml", "<odf:manifest/>"), ("Contents/content.hpf", "<opf:package version=\"\"/>")));
        Assert.Equal(FileKind.Hwpx, plain.Kind);
        Assert.Null(plain.RefusalReason);
        var password = FileDetector.Detect(_temp.Zip("b.hwpx", ("mimetype", mime), ("META-INF/manifest.xml", locked), ("Contents/content.hpf", "<opf:package/>")));
        Assert.True(password.Encrypted);
        Assert.Contains("암호", password.RefusalReason);
        var distribution = FileDetector.Detect(_temp.Zip("c.hwpx", ("mimetype", mime), ("META-INF/manifest.xml", locked), ("Contents/content.hpf", "<opf:package xmlns:hpf=\"x\" hpf:distribution=\"1\">")));
        Assert.True(distribution.Distribution);
        Assert.Contains("배포용", distribution.RefusalReason);
    }

    [Fact]
    public void 한글3과_HWPML()
    {
        var v3 = Latin("HWP Document File V3.00 \x1A\x01\x02\x03\x04\x05", 400);
        Assert.Equal(FileKind.Hwp3, Detect("a.hwp", v3).Kind);
        Assert.Null(Detect("a.hwp", v3).RefusalReason);
        v3[126] = 1;
        Assert.True(Detect("a.hwp", v3).Encrypted);
        Assert.Equal(FileKind.HwpMl, Detect("a.hml", "<?xml version=\"1.0\"?>\n<!-- 주석 --><HWPML Version=\"2.8\"><HEAD/></HWPML>").Kind);
    }

    [Theory]
    [InlineData("trailer << /Size 5 /Encrypt 4 0 R >>", true, false)]
    [InlineData("trailer << /Encrypt<</V 1>> >>", true, false)]
    [InlineData("<< /EncryptMetadata false >>", false, false)]
    [InlineData("글에 /Encrypted 라고 쓴 경우", false, false)]
    [InlineData("<< /Type /Sig /ByteRange [0 10 20 30] >>", false, true)]
    [InlineData("<< /Type /Sig /ByteRange\n[ 0 10 20 30] >>", false, true)]
    [InlineData("<< /FT /Sig >>", false, false)]
    public void PDF_암호와_서명_흔적(string body, bool encrypted, bool signed)
    {
        var d = Detect("a.pdf", "%PDF-1.7\n" + body + "\nstartxref\n0\n%%EOF");
        Assert.Equal((FileKind.Pdf, encrypted, signed), (d.Kind, d.Encrypted, d.Signed));
        Assert.Null(d.RefusalReason);
    }

    [Fact]
    public void 큰_PDF의_가운데_서명과_상호참조_위치의_암호를_찾는다()
    {
        var middle = new byte[5 << 20];
        "%PDF-1.7\n"u8.CopyTo(middle);
        "/ByteRange [0 1 2 3]"u8.CopyTo(middle.AsSpan((1 << 20) - 70)); // 읽는 덩어리의 경계
        "/Encrypt 9 0 R"u8.CopyTo(middle.AsSpan(2_500_000));
        Encoding.ASCII.GetBytes("startxref\n2499990\n%%EOF").CopyTo(middle.AsSpan(middle.Length - 30));
        var d = Detect("큰 파일.pdf", middle);
        Assert.True(d.Signed);
        Assert.True(d.Encrypted);
    }

    public static TheoryData<string, FileKind, byte[]> Images => new()
    {
        { "a.jpg", FileKind.Jpg, [0xFF, 0xD8, 0xFF, 0xE0, .. new byte[20]] },
        { "a.png", FileKind.Png, [0x89, 0x50, 0x4E, 0x47, 13, 10, 26, 10, .. new byte[20]] },
        { "a.gif", FileKind.Gif, Latin("GIF89a") },
        { "a.webp", FileKind.Webp, Latin("RIFF\x10\0\0\0WEBPVP8 ") },
        { "a.avif", FileKind.Avif, Latin("\0\0\0\x1C" + "ftypavif\0\0\0\0mif1miaf") },
        { "b.avif", FileKind.Avif, Latin("\0\0\0\x18" + "ftypmif1\0\0\0\0avifmiaf") },
        { "a.heic", FileKind.Heic, Latin("\0\0\0\x18" + "ftypheic\0\0\0\0mif1heic") },
        { "b.heic", FileKind.Heic, Latin("\0\0\0\x18" + "ftypmif1\0\0\0\0mif1heic") },
        { "c.heic", FileKind.Heic, Latin("\0\0\0\x14" + "ftypmif1\0\0\0\0mif1....iinfhvc1") },
        { "a.cr3", FileKind.Raw, Latin("\0\0\0\x18" + "ftypcrx \0\0\0\x01" + "crx isom") },
        { "a.bmp", FileKind.Bmp, [0x42, 0x4D, .. new byte[12], 40, 0, 0, 0, .. new byte[20]] },
        { "a.tif", FileKind.Tiff, [0x49, 0x49, 0x2A, 0, 8, 0, 0, 0, 0, 0] },
        { "a.nef", FileKind.Raw, [0x4D, 0x4D, 0, 0x2A, 0, 0, 0, 8, 0, 0] },
        { "이름없음", FileKind.Raw, [0x49, 0x49, 0x2A, 0, 8, 0, 0, 0, 1, 0, 0x12, 0xC6, 1, 0, 4, 0, 0, 0, 1, 4, 0, 0] },
        { "a.jxl", FileKind.Jxl, [0, 0, 0, 12, 0x4A, 0x58, 0x4C, 0x20, 13, 10, 0x87, 10] },
        { "b.jxl", FileKind.Jxl, [0xFF, 0x0A, 1, 2, 3] },
        { "a.jp2", FileKind.Jp2, [0, 0, 0, 12, 0x6A, 0x50, 0x20, 0x20, 13, 10, 0x87, 10] },
        { "a.psd", FileKind.Psd, Latin("8BPS\0\x01") },
        { "a.ico", FileKind.Ico, [0, 0, 1, 0, 1, 0, 16, 16, 0, 0, 1, 0, 32, 0, 40, 0, 0, 0, 22, 0, 0, 0] },
        { "a.pcx", FileKind.Pcx, [10, 5, 1, 8, 0, 0, 0, 0, 9, 0, 9, 0, .. new byte[120]] },
        { "a.ppm", FileKind.Pnm, Latin("P6\n# x\n2 2\n255\n") },
        { "a.dds", FileKind.Dds, Latin("DDS |") },
        { "a.exr", FileKind.Exr, [0x76, 0x2F, 0x31, 0x01, 2, 0, 0, 0] },
        { "a.hdr", FileKind.Hdr, Latin("#?RADIANCE\n") },
        { "a.dcm", FileKind.Dicom, [.. new byte[128], .. "DICM"u8, 0, 0] },
        { "a.tga", FileKind.Tga, [0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 4, 0, 24, 0, .. new byte[48]] },
        { "a.emf", FileKind.Emf, [1, 0, 0, 0, .. new byte[36], .. " EMF"u8, .. new byte[40]] },
        { "a.wmf", FileKind.Wmf, [0xD7, 0xCD, 0xC6, 0x9A, .. new byte[20]] },
        { "b.wmf", FileKind.Wmf, [1, 0, 9, 0, 0, 3, .. new byte[20]] },
        { "a.svg", FileKind.Svg, Encoding.UTF8.GetBytes("<?xml version=\"1.0\"?><!DOCTYPE svg [ <!ENTITY a \"<b>\"> ]>\n<svg:svg xmlns:svg=\"x\"/>") },
    };

    [Theory, MemberData(nameof(Images))]
    public void 이미지를_내용으로_가린다(string name, FileKind kind, byte[] data)
    {
        var d = Detect(name, data);
        Assert.Equal(kind, d.Kind);
        Assert.Null(d.RefusalReason);
    }

    public static TheoryData<string, FileKind, byte[]> RefusedFiles => new()
    {
        { "a.dwg", FileKind.Dwg, Latin("AC1032\0\0") },
        { "a.dxf", FileKind.Dxf, Latin("  0\r\nSECTION\r\n  2\r\nHEADER\r\n", 0) },
        { "b.dxf", FileKind.Dxf, Latin("999\nmade by x\n0\nSECTION\n", 0) },
        { "a.eps", FileKind.Eps, Latin("%!PS-Adobe-3.0 EPSF-3.0\n") },
        { "a.ai", FileKind.Ai, Latin("%PDF-1.5\n") },
        { "b.ai", FileKind.Ai, Latin("%!PS-Adobe-3.0\n%%Creator: Adobe Illustrator(R) 8\n") },
        { "a.djvu", FileKind.Djvu, Latin("AT&TFORM\0\0\0\x10" + "DJVU") },
        { "a.hwp", FileKind.Drm, Latin("\x9B DRMONE  This Document is encrypted and protected by Fasoo DRM") },
        { "b.hwp", FileKind.Drm, Latin("SCDSA004\0\0") },
        { "c.hwp", FileKind.Drm, Latin("<DOCUMENT SAFER V3.0>\0\x01\x02") },
        { "d.xlsx", FileKind.Drm, Latin("\0\x01\x02 MarkAny \0\x05") },
        { "a.docx", FileKind.Empty, [] },
        { "a.7z", FileKind.Archive, [0x37, 0x7A, 0xBC, 0xAF, 0x27, 0x1C, 0, 4] },
        { "a.bin", FileKind.Unknown, [1, 2, 3, 4, 0, 0, 7, 8, 9] },
        { "a.mp4", FileKind.Unknown, Latin("\0\0\0\x18" + "ftypisom\0\0\0\0isommp42") },
        { "편지.eml", FileKind.Unknown, Encoding.UTF8.GetBytes("From: a@b.c\nTo: d\n\n본문") },
        { "~$계약서.docx", FileKind.Unknown, new byte[162] },
        { "깨진 표.xlsx", FileKind.Unknown, Latin("server error 500 please try again later ", 0) },
        { "잘린 문서.docx", FileKind.Unknown, Latin("PK\x03\x04\x14\0\0\0", 300) },
    };

    [Theory, MemberData(nameof(RefusedFiles))]
    public void 바꾸지_않는_파일은_한국어_이유가_있다(string name, FileKind kind, byte[] data)
    {
        var d = Detect(name, data);
        Assert.Equal(kind, d.Kind);
        Assert.Matches("[가-힣]", d.RefusalReason);
    }

    [Fact]
    public void 글자_파일의_인코딩()
    {
        const string korean = "안녕하세요. 서류를 냅니다.\r\n둘째 줄입니다.";
        var cp949 = CodePagesEncodingProvider.Instance.GetEncoding(949)!;
        foreach (var e in new[] { Encoding.UTF8, cp949, Encoding.Unicode, Encoding.BigEndianUnicode })
        {
            var path = _temp.Write("글.txt", [.. e.GetPreamble(), .. e.GetBytes(korean)]);
            Assert.Equal(FileKind.Txt, FileDetector.Detect(path).Kind);
            Assert.Equal(korean, TextEncoding.ReadAllText(path));
        }
        Assert.Equal(korean, TextEncoding.ReadAllText(_temp.Write("bom없음.txt", Encoding.Unicode.GetBytes(korean))));
    }

    [Theory]
    [InlineData(949)]
    [InlineData(65001)]
    public void 앞부분만_읽어_글자가_잘려도_글이다(int codePage)
    {
        var e = codePage == 949 ? CodePagesEncodingProvider.Instance.GetEncoding(949)! : Encoding.UTF8;
        for (var shift = 0; shift < 3; shift++)
            Assert.Equal(FileKind.Txt, Detect("긴 글.txt", e.GetBytes(new string('a', shift) + new string('가', 60_000))).Kind);
    }

    [Fact]
    public void CSV와_HTML()
    {
        Assert.Equal(FileKind.Csv, Detect("표.csv", "이름,나이\n홍길동,20").Kind);
        Assert.Equal(FileKind.Csv, Detect("표", "이름,나이\n홍길동,20\n김,30\n이,40").Kind);
        Assert.Equal(FileKind.Txt, Detect("글.txt", "이름,나이\n홍길동,20\n김,30\n이,40").Kind);
        Assert.Equal(FileKind.Html, Detect("a.html", "<!DOCTYPE HTML>\n<html><body>x</body></html>").Kind);
        var fromSystem = Detect("내보낸 표.xls", "<table><tr><td>1</td></tr></table>");
        Assert.Equal(FileKind.Html, fromSystem.Kind);
        Assert.True(fromSystem.ExtensionMismatch);
        Assert.Equal(FileKind.Xls, Detect("옛 표.xls", "<?xml version=\"1.0\"?><Workbook xmlns=\"urn:schemas-microsoft-com:office:spreadsheet\"/>").Kind);
        Assert.Equal(FileKind.Txt, Detect("설정.ini", "[a]\nb=1").Kind);
        Assert.False(FileDetector.Detect(_temp.File("설정.ini")).ExtensionMismatch);
        Assert.Equal(FileKind.Txt, Detect("보안 안내.txt", "Fasoo DRM과 MarkAny 사용 안내").Kind);
    }

    [Fact]
    public void 읽을_수_없는_경로는_이유로_답한다()
    {
        foreach (var path in new[] { _temp.File("없음.pdf"), _temp.Path, "", "\0" })
        {
            var d = FileDetector.Detect(path);
            Assert.Equal(FileKind.Unknown, d.Kind);
            Assert.Matches("[가-힣]", d.RefusalReason);
        }
    }

    [Fact]
    public void 판별은_다른_프로그램이_열어_둔_파일도_읽는다()
    {
        var path = _temp.Write("a.pdf", "%PDF-1.4\n");
        using var other = new FileStream(path, FileMode.Open, FileAccess.ReadWrite, FileShare.ReadWrite);
        Assert.Equal(FileKind.Pdf, FileDetector.Detect(path).Kind);
    }

    [Fact]
    public void 압축_폭탄은_열지_않는다()
    {
        var bytes = TempFolder.ZipBytes(("[Content_Types].xml", "x"), ("word/document.xml", "x"));
        // 목록에 적힌 "푼 크기"만 5GB로 고친다.
        var central = bytes.AsSpan().LastIndexOf("PK\x01\x02"u8);
        BitConverter.GetBytes(0xFFFFFFF0u).CopyTo(bytes, central + 24);
        var first = bytes.AsSpan().IndexOf("PK\x01\x02"u8);
        BitConverter.GetBytes(0xFFFFFFF0u).CopyTo(bytes, first + 24);
        var d = Detect("폭탄.docx", bytes);
        Assert.Equal(FileKind.Docx, d.Kind);
        Assert.Contains("지나치게", d.RefusalReason);
    }

    [Fact]
    public void 망가진_파일_수천_개에도_던지거나_멈추지_않는다()
    {
        byte[][] seeds =
        [
            CfbBuilder.Hwp5(1), CfbBuilder.Build(("Workbook", new byte[5000]), ("a/b", new byte[10])),
            TempFolder.ZipBytes(("mimetype", "application/hwp+zip"), ("Contents/content.hpf", "<opf:package/>"), ("META-INF/manifest.xml", "x")),
            Encoding.ASCII.GetBytes("%PDF-1.4\n1 0 obj<</Type/Sig/ByteRange[0 1 2 3]>>\ntrailer<</Encrypt 3 0 R>>\nstartxref\n9\n%%EOF"),
        ];
        var random = new Random(20261229);
        var reader = new SourceTextReader();
        for (var i = 0; i < 2000; i++)
        {
            var data = (byte[])seeds[i % seeds.Length].Clone();
            var hits = random.Next(1, 40);
            for (var k = 0; k < hits; k++)
            {
                // 머리글(고리·크기 칸)을 더 자주 망가뜨린다.
                var at = random.Next(random.Next(2) == 0 ? Math.Min(600, data.Length) : data.Length);
                data[at] = random.Next(3) == 0 ? (byte)0xFF : (byte)random.Next(256);
            }
            if (random.Next(4) == 0) data = data[..random.Next(data.Length)];
            var path = _temp.Write("x.bin", data);
            var d = FileDetector.Detect(path);
            reader.Read(d with { RefusalReason = null });
        }
    }

    [Fact]
    public void FAT_고리가_돌아도_끝난다()
    {
        var data = CfbBuilder.Build(("FileHeader", new byte[9000]), ("WordDocument", new byte[9000]));
        var fatSector = BitConverter.ToUInt32(data, 76);
        // 모든 섹터가 자기 자신을 가리키게 한다.
        for (uint i = 0; i < 128; i++) BitConverter.GetBytes(i).CopyTo(data, 512 + (int)fatSector * 512 + (int)i * 4);
        var watch = System.Diagnostics.Stopwatch.StartNew();
        FileDetector.Detect(_temp.Write("고리.doc", data));
        Assert.True(watch.Elapsed < TimeSpan.FromSeconds(2));
    }
}
