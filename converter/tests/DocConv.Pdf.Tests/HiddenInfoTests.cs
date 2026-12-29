using System.IO.Compression;
using System.Text;
using DocConv.Core;
using DocConv.Pdf.Tests.Kit;
using ImageMagick;

namespace DocConv.Pdf.Tests;

public class HiddenInfoTests : Workspace
{
    const string Draw = "q 300 0 0 200 100 400 cm /I Do Q BT /F1 20 Tf 50 100 Td (Hello 12345) Tj ET";
    const string Xmp = "<x:xmpmeta xmlns:x='adobe:ns:meta/'><dc:creator>SECRET-XMP</dc:creator></x:xmpmeta>";
    static readonly RasterImage Photo = Pictures.Photo(300, 200);

    static byte[] PrivateJpeg(uint quality = 92) => FakeImages.Jpeg(Photo, quality, edit: m =>
    {
        var exif = new ExifProfile();
        exif.SetValue(ExifTag.Model, "SECRET-CAMERA");
        exif.SetValue(ExifTag.GPSLatitude, [new Rational(37), new Rational(33), new Rational(59)]);
        m.SetProfile(exif);
        m.Comment = "SECRET-COMMENT";
    });

    static int Image(SamplePdf pdf, byte[] jpeg, string filter = "/DCTDecode", string extra = "") =>
        pdf.Stream($"/Type/XObject/Subtype/Image/Width 300/Height 200/BitsPerComponent 8/ColorSpace/DeviceRGB/Filter{filter}{extra}", jpeg);

    static int Metadata(SamplePdf pdf, string xml = Xmp) => pdf.Stream("/Type/Metadata/Subtype/XML", xml);

    static SamplePdf OnePage(byte[] jpeg, string filter = "/DCTDecode")
    {
        var pdf = new SamplePdf();
        pdf.Page(Draw, $"/I {Image(pdf, jpeg, filter)} 0 R");
        return pdf;
    }

    /// <summary>객체 묶음을 모두 푼 내용에 이 글자가 있는지</summary>
    static bool Contains(string path, string text)
    {
        using var d = QpdfDocument.Open(path);
        d.Check(Native.Qpdf.qpdf_init_write(d.Handle, path + ".plain"));
        Native.Qpdf.qpdf_set_object_stream_mode(d.Handle, 0);
        d.Check(Native.Qpdf.qpdf_write(d.Handle));
        var found = File.ReadAllBytes(path + ".plain").AsSpan().IndexOf(Encoding.Latin1.GetBytes(text)) >= 0;
        File.Delete(path + ".plain");
        return found;
    }

    IReadOnlyList<Issue> Remove(string input, string output)
    {
        var before = File.ReadAllBytes(input);
        var issues = Service.RemoveHiddenInfo(input, output, default);
        Assert.Equal(before, File.ReadAllBytes(input));
        AssertNoLeftovers();
        return issues;
    }

    void AssertCopied(string input, IssueLevel level)
    {
        File.Delete(At("o.pdf"));
        var issue = Assert.Single(Remove(input, At("o.pdf")));
        Assert.Equal((level, "metadata-kept"), (issue.Level, issue.Code));
        Assert.Contains("남아 있을 수 있습니다", issue.Message);
        Assert.Equal(File.ReadAllBytes(input), File.ReadAllBytes(At("o.pdf")));
    }

    [Fact]
    public void 숨은_정보만_지우고_내용은_모두_남긴다()
    {
        var pdf = new SamplePdf { TrailerExtra = "/Info<</Author(SECRET-AUTHOR)/Title(SECRET-TITLE)>>" };
        var photo = Image(pdf, PrivateJpeg(), extra: $"/Metadata {Metadata(pdf)} 0 R");
        var look = pdf.Stream("/Type/XObject/Subtype/Form/BBox[0 0 100 20]", "1 0 0 rg 0 0 100 20 re f");
        var field = pdf.Add($"<</Type/Annot/Subtype/Widget/FT/Tx/T(FIELD)/V(FIELD-VALUE)/Rect[100 200 200 220]/F 4/AP<</N {look} 0 R>>>>");
        var link = pdf.Add("<</Type/Annot/Subtype/Link/Rect[0 0 50 50]/A<</S/URI/URI(http://link.example/)>>>>");
        var attached = pdf.Stream("/Type/EmbeddedFile", "ATTACHED-CONTENT");
        var page = pdf.Page(Draw, $"/I {photo} 0 R", $"/Annots[{field} 0 R {link} 0 R]/Metadata {Metadata(pdf)} 0 R");
        var outlines = pdf.Add($"<</Type/Outlines/Count 1/First {page + 2} 0 R/Last {page + 2} 0 R>>");
        var bookmark = pdf.Add($"<</Title(BOOKMARK)/Parent {outlines} 0 R/Dest[{page} 0 R/Fit]>>");
        Assert.Equal(page + 2, bookmark);
        pdf.CatalogExtra = $"/Metadata {Metadata(pdf)} 0 R/Outlines {outlines} 0 R/AcroForm<</Fields[{field} 0 R]>>/Names<</EmbeddedFiles<</Names[(a.txt)<</Type/Filespec/F(a.txt)/EF<</F {attached} 0 R>>>>]>>>>";
        var input = pdf.Save(At("원본.pdf"));
        Assert.True(Contains(input, "SECRET-CAMERA") && Contains(input, "SECRET-XMP") && Contains(input, "SECRET-AUTHOR"));

        Assert.Empty(Remove(input, At("o.pdf")));
        AssertValid(At("o.pdf"));
        Assert.False(Contains(At("o.pdf"), "SECRET"));
        Assert.All((string[])["BOOKMARK", "FIELD-VALUE", "http://link.example/"], kept => Assert.True(Contains(At("o.pdf"), kept), kept));
        using (var d = QpdfDocument.Open(At("o.pdf")))
            Assert.Equal("ATTACHED-CONTENT"u8, d.StreamData(d.Root["/Names"]["/EmbeddedFiles"]["/Names"][1]["/EF"]["/F"], decode: true)!);
        Assert.Equal(Service.ExtractText(input, 0), Service.ExtractText(At("o.pdf"), 0));
        Assert.Equal(Service.RenderPage(input, 0, 100).Bgr, Service.RenderPage(At("o.pdf"), 0, 100).Bgr); // 다시 압축했다면 달라진다.
    }

    [Fact]
    public void 지울_것이_없으면_바이트까지_같다()
    {
        var plain = FakeImages.Jpeg(Photo, edit: m => m.SetProfile(ColorProfiles.SRGB)); // 색 프로필과 끝의 빈 줄은 숨은 정보가 아니다.
        var input = OnePage([.. plain, .. "\r\n"u8]).Save(At("원본.pdf"));
        Assert.Empty(Remove(input, At("o.pdf")));
        Assert.Equal(File.ReadAllBytes(input), File.ReadAllBytes(At("o.pdf")));
        Assert.Equal("output-exists", Assert.Throws<PdfException>(() => Service.RemoveHiddenInfo(input, At("o.pdf"), default)).Code);
    }

    [Fact]
    public void 서명과_암호와_제한이_있는_파일은_그대로_두고_알린다()
    {
        SamplePdf Private() { var p = OnePage(PrivateJpeg()); p.TrailerExtra = "/Info<</Author(SECRET)>>"; return p; }
        var source = Private().Save(At("s.pdf"));
        Service.SetPassword(source, At("잠금.pdf"), "pw");
        Restricted.Save(source, At("제한.pdf"), allowPrint: true, allowCopy: true, allowAssemble: true);
        AssertCopied(At("잠금.pdf"), IssueLevel.Info);
        AssertCopied(At("제한.pdf"), IssueLevel.Info);

        var signed = Private();
        var field = signed.Add("<</Type/Annot/Subtype/Widget/FT/Sig/T(s)/Rect[0 0 0 0]/V<</Type/Sig/Filter/Adobe.PPKLite/ByteRange[0 1 2 3]/Contents<3003020101>>>>>");
        signed.CatalogExtra = $"/AcroForm<</SigFlags 3/Fields[{field} 0 R]>>";
        AssertCopied(signed.Save(At("서명.pdf")), IssueLevel.Info);
        var certified = Private();
        certified.CatalogExtra = "/Perms<</UR3<</Type/Sig>>>>";
        AssertCopied(certified.Save(At("인증.pdf")), IssueLevel.Info);
        AssertCopied(Write("깨짐.pdf", new byte[300]), IssueLevel.Warning);
    }

    [Fact]
    public void PDFA는_규격에_필요한_문서_정보만_남기고_알린다()
    {
        var pdf = OnePage(PrivateJpeg());
        pdf.TrailerExtra = "/Info<</Author(SECRET-AUTHOR)>>";
        pdf.CatalogExtra = $"/Metadata {Metadata(pdf, "<x xmlns:pdfaid='a'><pdfaid:part>1</pdfaid:part></x>")} 0 R";
        var issue = Assert.Single(Remove(pdf.Save(At("보존.pdf")), At("o.pdf")));
        Assert.Equal((IssueLevel.Info, "metadata-kept"), (issue.Level, issue.Code));
        Assert.True(Contains(At("o.pdf"), "pdfaid:part"));
        Assert.False(Contains(At("o.pdf"), "SECRET"));
        Assert.True(File.ReadAllBytes(At("o.pdf")).AsSpan().IndexOf("/ObjStm"u8) < 0);
    }

    [Fact]
    public void 고칠_수_없는_사진은_두고_알린다()
    {
        using var packed = new MemoryStream();
        using (var z = new ZLibStream(packed, CompressionLevel.Fastest, true)) z.Write(PrivateJpeg());
        AssertCopied(OnePage(packed.ToArray(), "[/FlateDecode/DCTDecode]").Save(At("겹친 압축.pdf")), IssueLevel.Info);
        AssertCopied(OnePage(PrivateJpeg()[..^2]).Save(At("끝이 없는 사진.pdf")), IssueLevel.Info);
        File.Delete(At("o.pdf"));
        Assert.Empty(Remove(OnePage(FakeImages.Jpeg(Photo)[..^2]).Save(At("숨은 정보 없음.pdf")), At("o.pdf")));
    }

    [Fact]
    public void 고쳐_읽은_파일과_아주_긴_책갈피도_처리한다()
    {
        var pdf = OnePage(PrivateJpeg());
        pdf.TrailerExtra = "/Info<</Author(SECRET)>>";
        var first = pdf.Add("null") + 1;
        for (var i = 0; i < 20000; i++) pdf.Add($"<</Title(b{i})/Next {first + i + 1} 0 R>>");
        pdf.CatalogExtra = $"/Outlines<</First {first} 0 R>>";
        // 자리 표의 위치가 틀린 파일
        var input = Write("어긋남.pdf", Encoding.Latin1.GetBytes(Encoding.Latin1.GetString(pdf.Build()).Replace("startxref\n", "startxref\n9")));
        Assert.Empty(Remove(input, At("o.pdf")));
        Assert.False(Contains(At("o.pdf"), "SECRET"));
        Assert.True(Contains(At("o.pdf"), "(b19999)"));
        Assert.Equal(Service.RenderPage(input, 0, 72).Bgr, Service.RenderPage(At("o.pdf"), 0, 72).Bgr);
    }

    [Fact]
    public void 줄일_것이_없어도_숨은_정보는_지운다()
    {
        var pdf = OnePage(PrivateJpeg(30));
        pdf.TrailerExtra = "/Info<</Author(SECRET-AUTHOR)>>";
        var input = pdf.Save(At("원본.pdf"));
        Assert.Empty(Service.Shrink(input, At("o.pdf"), Options(), default)); // '원본 그대로'라는 안내가 남으면 안 된다.
        Assert.False(Contains(At("o.pdf"), "SECRET"));
        AssertValid(At("o.pdf"));
        AssertNoLeftovers();
        Assert.Equal(["no-gain"], Codes(Service.Shrink(input, At("k.pdf"), Options() with { StripMetadata = false }, default)));
        Assert.Equal(File.ReadAllBytes(input), File.ReadAllBytes(At("k.pdf")));
    }

    [Fact]
    public void 이미지를_줄였을_때도_만든이를_지운다()
    {
        var pdf = new SamplePdf { TrailerExtra = "/Info<</Author(SECRET-AUTHOR)>>" };
        pdf.Page("q 297.6 0 0 198.4 100 400 cm /I Do Q", $"/I {pdf.Jpeg(Pictures.Photo(1200, 800))} 0 R");
        var input = pdf.Save(At("원본.pdf"));
        Assert.Empty(Service.Shrink(input, At("o.pdf"), Options(content: ContentType.Photo), default));
        Assert.True(new FileInfo(At("o.pdf")).Length < new FileInfo(input).Length * 0.8);
        Assert.False(Contains(At("o.pdf"), "SECRET"));
    }

    [Theory]
    [InlineData(true), InlineData(false)]
    public async Task 쪽마다_나눈_PDF도_선택에_따라_촬영_정보를_지운다(bool strip)
    {
        var pdf = new SamplePdf();
        var photo = Image(pdf, PrivateJpeg());
        pdf.Page(Draw, $"/I {photo} 0 R");
        pdf.Page(Draw, $"/I {photo} 0 R");
        var source = pdf.Save(At("스캔.pdf"));
        var work = Directory.CreateDirectory(At("작업")).FullName;
        var request = new ConvertRequest(new DetectedFile(source, FileKind.Pdf, 1), OutputFormat.Pdf, work, Options() with { SplitPages = true, StripMetadata = strip });
        var result = await new PdfConverter(Images).ConvertAsync(request, null, default);
        Assert.True(result.Success);
        Assert.Empty(result.Issues);
        Assert.Equal(2, result.Files.Count);
        Assert.All(result.Files, f =>
        {
            Assert.Equal(!strip, Contains(f, "SECRET-CAMERA"));
            AssertValid(f);
            Assert.Equal(Service.RenderPage(source, 0, 72).Bgr, Service.RenderPage(f, 0, 72).Bgr);
        });
    }

    [Fact]
    public void 취소하면_결과를_남기지_않는다()
    {
        var input = OnePage(PrivateJpeg()).Save(At("원본.pdf"));
        Assert.ThrowsAny<OperationCanceledException>(() => Service.RemoveHiddenInfo(input, At("o.pdf"), new CancellationToken(true)));
        Assert.False(File.Exists(At("o.pdf")));
        AssertNoLeftovers();
    }
}
