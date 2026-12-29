using System.Buffers.Binary;
using System.IO.Compression;
using System.Text;

namespace DocConv.Core.Tests;

public sealed class TextTests : IDisposable
{
    private readonly TempFolder _temp = new();
    public void Dispose() => _temp.Dispose();

    private SourceText? Read(string path) => new SourceTextReader().Read(FileDetector.Detect(path));

    private static byte[] Record(int tag, int level, byte[] body)
    {
        var header = new byte[4];
        BinaryPrimitives.WriteUInt32LittleEndian(header, (uint)(tag | level << 10 | body.Length << 20));
        return [.. header, .. body];
    }

    private static byte[] Paragraph(int level, string text) => Record(67, level, Encoding.Unicode.GetBytes(text));

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void HWP5_본문(bool compressed)
    {
        var guide = "\u0003" + Encoding.Unicode.GetString("klc%"u8) + "\0\0\0\0\u0003";
        Assert.Equal(8, guide.Length);
        byte[] section =
        [
            .. Paragraph(1, "신청서\r"),
            .. Paragraph(1, "이름" + guide + "여기에 입력" + "\u0004\0\0\0\0\0\0\u0004" + "끝\r"),
            .. Record(71, 1, [.. "tmct"u8, 0, 0]), .. Paragraph(3, "숨은 설명"),
            .. Paragraph(1, "다음 문단"),
        ];
        if (compressed)
        {
            using var stream = new MemoryStream();
            using (var deflate = new DeflateStream(stream, CompressionLevel.Optimal)) deflate.Write(section);
            section = stream.ToArray();
        }
        var text = Read(_temp.Write("a.hwp", CfbBuilder.Hwp5(compressed ? 1u : 0, section)));
        Assert.NotNull(text);
        var words = text.Text.Split((char[])['\n', ' '], StringSplitOptions.RemoveEmptyEntries);
        Assert.Equal(["신청서", "이름", "끝", "다음", "문단"], words);
        Assert.Null(text.PageCount);
    }

    [Fact]
    public void HWP5_요약_정보의_쪽수()
    {
        var s = new byte[200];
        s[0] = 0xFE; s[1] = 0xFF;
        BitConverter.GetBytes(48).CopyTo(s, 44);
        BitConverter.GetBytes(100).CopyTo(s, 48);
        BitConverter.GetBytes(1).CopyTo(s, 52);
        BitConverter.GetBytes(14).CopyTo(s, 56);
        BitConverter.GetBytes(24).CopyTo(s, 60);
        BitConverter.GetBytes(3).CopyTo(s, 72);
        BitConverter.GetBytes(35).CopyTo(s, 76);
        Assert.Equal(35, Read(_temp.Write("a.hwp", CfbBuilder.Hwp5(summary: s)))!.PageCount);
    }

    [Fact]
    public void HWPX_안내문과_숨은_설명은_뺀다()
    {
        const string xml = """
            <hs:sec xmlns:hs="s" xmlns:hp="p"><hp:p><hp:run><hp:t>제목<hp:tab/>하나</hp:t>
            <hp:ctrl><hp:fieldBegin type="CLICK_HERE"><hp:subList><hp:p><hp:run><hp:t>도움말</hp:t></hp:run></hp:p></hp:subList></hp:fieldBegin></hp:ctrl><hp:t>내용을 입력하세요</hp:t>
            <hp:ctrl><hp:fieldEnd/></hp:ctrl><hp:t>둘</hp:t><hp:ctrl><hp:hiddenComment><hp:t>숨김</hp:t></hp:hiddenComment></hp:ctrl><hp:t>셋</hp:t></hp:run></hp:p></hs:sec>
            """;
        var text = Read(_temp.Zip("a.hwpx", ("mimetype", "application/hwp+zip"), ("Contents/content.hpf", "<opf:package/>"), ("Contents/section10.xml", "<s><t>나중</t></s>"), ("Contents/section0.xml", xml)))!.Text;
        Assert.Equal("제목하나둘셋나중", string.Concat(text.Where(c => !char.IsWhiteSpace(c))));
    }

    private string Docx(string name, string body, string app) => _temp.Zip(name, ("[Content_Types].xml", ""),
        ("word/document.xml", $"<w:document xmlns:w=\"w\" xmlns:mc=\"mc\"><w:body>{body}</w:body></w:document>"), ("docProps/app.xml", app));

    [Fact]
    public void DOCX_인쇄되지_않는_글자와_중복은_뺀다()
    {
        const string body = """
            <w:p><w:r><w:t>보이는 글</w:t></w:r><w:r><w:rPr><w:vanish/></w:rPr><w:t>숨긴 글</w:t></w:r><w:del><w:r><w:delText>지운 글</w:delText></w:r></w:del></w:p>
            <w:p><mc:AlternateContent><mc:Choice><w:r><w:t>상자</w:t></w:r></mc:Choice><mc:Fallback><w:r><w:t>상자</w:t></w:r></mc:Fallback></mc:AlternateContent></w:p>
            """;
        var read = Read(Docx("a.docx", body, "<Properties><Pages>3</Pages><Characters>6</Characters></Properties>"))!;
        Assert.Equal("보이는글상자", string.Concat(read.Text.Where(c => !char.IsWhiteSpace(c))));
        Assert.Equal(3, read.PageCount);
    }

    [Fact]
    public void DOCX_틀에서_온_쪽수는_믿지_않는다()
    {
        var body = $"<w:p><w:r><w:t>{new string('가', 3000)}</w:t></w:r></w:p>";
        Assert.Null(Read(Docx("a.docx", body, "<Properties><Pages>1</Pages><Characters>0</Characters></Properties>"))!.PageCount);
    }

    [Fact]
    public void PPTX_순서와_숨긴_슬라이드()
    {
        const string ns = "xmlns:p=\"p\" xmlns:a=\"a\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\"";
        var text = Read(_temp.Zip("a.pptx", ("[Content_Types].xml", ""),
            ("ppt/presentation.xml", $"<p:presentation {ns}><p:sldIdLst><p:sldId r:id=\"r2\"/><p:sldId r:id=\"r1\"/><p:sldId r:id=\"r3\"/></p:sldIdLst></p:presentation>"),
            ("ppt/_rels/presentation.xml.rels", "<Relationships><Relationship Id=\"r1\" Target=\"slides/slide1.xml\"/><Relationship Id=\"r2\" Target=\"slides/slide2.xml\"/><Relationship Id=\"r3\" Target=\"/ppt/slides/slide3.xml\"/></Relationships>"),
            ("ppt/slides/slide1.xml", $"<p:sld {ns}><a:t>하나</a:t></p:sld>"), ("ppt/slides/slide2.xml", $"<p:sld {ns}><a:t>둘</a:t></p:sld>"), ("ppt/slides/slide3.xml", $"<p:sld show=\"0\" {ns}><a:t>숨김</a:t></p:sld>")))!;
        Assert.Equal("둘하나", text.Text.Replace("\n", ""));
        Assert.Equal(2, text.PageCount);
    }

    [Fact]
    public void ODT_본문과_쪽수()
    {
        var read = Read(_temp.Zip("a.odt", ("mimetype", "application/vnd.oasis.opendocument.text"),
            ("content.xml", "<o:doc xmlns:o=\"o\" xmlns:t=\"t\"><o:automatic-styles>x</o:automatic-styles><t:tracked-changes><t:p>지움</t:p></t:tracked-changes><t:p>가<t:s/>나</t:p></o:doc>"),
            ("meta.xml", "<m xmlns:meta=\"meta\"><meta:document-statistic meta:page-count=\"4\"/></m>")))!;
        Assert.Equal(("가 나\n", 4), (read.Text, read.PageCount));
    }

    [Fact]
    public void 외부_개체를_쓰는_XML은_읽지_않는다() =>
        Assert.Null(Read(_temp.Zip("a.docx", ("[Content_Types].xml", ""), ("word/document.xml", "<!DOCTYPE a [<!ENTITY x SYSTEM \"file:///etc/passwd\">]><a>&x;</a>"))));

    private const string Sample = "2026년도 보조금 신청 안내문입니다. 신청인은 구비서류를 갖추어 기한 안에 제출하여야 합니다.\n문의는 담당 부서로 해 주시기 바랍니다.";

    [Fact]
    public void 줄바꿈과_글머리표가_달라도_글자가_남은_것이다()
    {
        Assert.Equal(1, TextRecall.Measure(Sample, "○ " + string.Join("\n", Sample.Chunk(5).Select(c => new string(c)))));
        Assert.Equal(1, TextRecall.Measure("ABC company report for the year ﬁnal version", "ABC COMPANY REPORT FOR THE YEAR FINAL VERSION"));
    }

    [Fact]
    public void 표의_칸_순서가_달라져도_글자가_남은_것이다()
    {
        string[] cells = [.. Enumerable.Range(0, 30).Select(i => $"{(char)('가' + i * 28)}{(char)('나' + i * 28)}")];
        Assert.Equal(1, TextRecall.Measure(string.Join("\n", cells), string.Join(" ", cells.Reverse())));
    }

    [Fact]
    public void 글자가_빠지면_비율이_준다()
    {
        Assert.InRange(TextRecall.Measure(Sample, Sample[..(Sample.Length / 2)])!.Value, 0.3, 0.6);
        Assert.Equal(0, TextRecall.Measure(Sample, ""));
        Assert.Null(TextRecall.Measure("짧은 글", ""));
    }

    [Fact]
    public void 쓰레기_글자를_알아본다()
    {
        var random = new Random(1);
        var garbage = Encoding.Latin1.GetString([.. Enumerable.Range(0, 2000).Select(_ => (byte)random.Next(33, 256))]);
        Assert.True(TextRecall.LooksGarbled(garbage));
        // LibreOffice가 HWP 필터 없이 만든 PDF에서 실제로 나온 모양
        Assert.True(TextRecall.LooksGarbled(string.Concat(Enumerable.Repeat("ĐĎ#ŕˇ±#á####>###ţ˙ ####ţ˙˙˙########€##˙###r###˙˙˙˙˙˙˙", 10))));
        Assert.False(TextRecall.LooksGarbled(string.Concat(Enumerable.Repeat("제1장 총칙 ............................................ 12\n", 20))));
        Assert.False(TextRecall.LooksGarbled(string.Concat(Enumerable.Repeat("성명: ____________________ (서명 또는 인) ────────────\n", 20))));
        Assert.False(TextRecall.LooksGarbled(string.Concat(Enumerable.Repeat(Sample, 5))));
    }
}
