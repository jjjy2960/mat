using System.IO.Compression;
using System.Text;
using DocConv.Core;
using DocConv.Documents.Office;
using DocConv.Documents.Tests.Support;

namespace DocConv.Documents.Tests;

/// <summary>열기만 해도 바깥에 접속하는 문서는 오피스에 주지 않는다.</summary>
public sealed class RemoteLinksTests : IDisposable
{
    private const string Relation = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/";
    private readonly TempFolder _temp = new();
    public void Dispose() => _temp.Dispose();

    private bool Package(FileKind kind, string part, string xml)
    {
        var path = _temp.File(Guid.NewGuid().ToString("N"));
        using (var zip = ZipFile.Open(path, ZipArchiveMode.Create))
        using (var writer = new StreamWriter(zip.CreateEntry(part).Open())) writer.Write(xml);
        return RemoteLinks.Exist(Requests.Detected(path, kind));
    }

    private bool Bytes(FileKind kind, byte[] bytes)
    {
        var path = _temp.File(Guid.NewGuid().ToString("N"));
        File.WriteAllBytes(path, bytes);
        return RemoteLinks.Exist(Requests.Detected(path, kind));
    }

    private static string Relations(string type, string target, string mode = "External") =>
        $"<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"r1\" Type=\"{Relation}{type}\" Target=\"{target}\" TargetMode=\"{mode}\"/></Relationships>";

    [Theory]
    [InlineData("image", "http://server/x.png", true)]
    [InlineData("image", "HTTPS://server/x.png", true)]
    [InlineData("image", "ftp://server/x.png", true)]
    [InlineData("attachedTemplate", @"\\server\share\틀.dotx", true)]
    [InlineData("attachedTemplate", @"file:///\\server\share\a.dotx", true)]
    [InlineData("attachedTemplate", "file://server/share/a.dotx", true)]
    [InlineData("attachedTemplate", "file:///%5C%5Cserver/share/a.dotx", true)]
    [InlineData("oleObject", "mhtml:http://server/x.html", true)]
    [InlineData("attachedTemplate", @"file:///C:\Users\나\AppData\Roaming\Microsoft\Templates\보고서.dotx", false)]
    [InlineData("attachedTemplate", "file://localhost/C:/a.dotx", false)]
    [InlineData("attachedTemplate", "file:///C:/a.dotx", false)]
    [InlineData("image", "그림/x.png", false)]
    [InlineData("hyperlink", "http://www.korea.kr/", false)]
    public void 오피스_묶음에서_바깥을_가리키는_것만_찾는다(string type, string target, bool expected)
    {
        Assert.Equal(expected, Package(FileKind.Docx, "word/_rels/settings.xml.rels", Relations(type, target)));
        Assert.Equal(expected, Package(FileKind.Xlsx, "xl/drawings/_rels/drawing1.xml.rels", Relations(type, target)));
        Assert.Equal(expected, Package(FileKind.Pptx, "ppt/slides/_rels/slide1.xml.rels", Relations(type, target)));
    }

    [Theory]
    [InlineData("draw:image", "http://server/x.png", true)]
    [InlineData("draw:image", "Pictures/x.png", false)]
    [InlineData("text:a", "http://server/", false)]
    public void 오픈도큐먼트의_그림_주소도_본다(string element, string target, bool expected) => Assert.Equal(expected, Package(FileKind.Odt, "content.xml",
        $"<a:b xmlns:a=\"a\" xmlns:draw=\"d\" xmlns:text=\"t\" xmlns:xlink=\"http://www.w3.org/1999/xlink\"><{element} xlink:href=\"{target}\"/></a:b>"));

    [Theory]
    [InlineData(@"{\field{\*\fldinst INCLUDEPICTURE ""http://server/x.png"" \\* MERGEFORMAT \\d}{\fldrslt }}", true)]
    [InlineData(@"{\field{\*\fldinst {\rtlch\f0 INCLUDE}{\b PICTURE  \\d }{""\'68ttp://ser" + "\r\n" + @"ver/x.png""}}{\fldrslt }}", true)]
    [InlineData(@"{\field{\*\fldinst INCLUDETEXT ""\\\\\\\\server\\\\share\\\\a.docx""}}", true)]
    [InlineData(@"{\*\template \\\\server\\share\\a.dotm}", true)]
    [InlineData(@"{\*\template \u104?ttp://server/a.dotm}", true)]
    [InlineData(@"{\*\template C:\\Users\\a\\a.dotm}", false)]
    [InlineData(@"{\field{\*\fldinst INCLUDEPICTURE ""C:\\\\그림\\\\x.png""}}", false)]
    [InlineData(@"{\field{\*\fldinst HYPERLINK ""http://www.korea.kr/""}{\fldrslt http://www.korea.kr/}}", false)]
    [InlineData(@"template http://www.korea.kr/ INCLUDE http://www.korea.kr/", false)]
    public void RTF의_그림_필드와_틀을_본다(string body, bool expected) =>
        Assert.Equal(expected, Bytes(FileKind.Rtf, Encoding.UTF8.GetBytes(@"{\rtf1\ansi " + body + @"\par}")));

    [Theory]
    [InlineData("\u0013 INCLUDEPICTURE \"http://server/x.png\" \\d \u0014", "", true)]
    [InlineData("\u0013 INCLUDEPICTURE \"C:\\\\x.png\" \\d \u0014", @"C:\틀.dotm", false)]
    [InlineData("\u0013 HYPERLINK \"http://www.korea.kr/\" \u0014", "", false)]
    [InlineData("글", @"\\server\share\a.dotm", true)]
    [InlineData("글", "http://server/a.dotm", true)]
    public void DOC의_그림_필드와_틀을_본다(string text, string template, bool expected)
    {
        Assert.Equal(expected, Bytes(FileKind.Doc, Doc(Encoding.Latin1.GetBytes(text), template)));
        Assert.Equal(expected, Bytes(FileKind.Doc, Doc(Encoding.Unicode.GetBytes(text), template)));
    }

    /// <summary>머리말(FIB)에서 틀 이름표의 자리만 채운 DOC</summary>
    private static byte[] Doc(byte[] text, string template)
    {
        byte[] names = [0xFF, 0xFF, 18, 0, 0, 0, 0, 0, .. BitConverter.GetBytes((ushort)template.Length), .. Encoding.Unicode.GetBytes(template), .. new byte[32]];
        var main = new byte[0x600];
        main[0x0B] = 2; // 1Table
        BitConverter.GetBytes(4).CopyTo(main, 0x19A);
        BitConverter.GetBytes(names.Length).CopyTo(main, 0x19E);
        return Hwp5Writer.Ole([("WordDocument", [.. main, .. text]), ("1Table", [1, 2, 3, 4, .. names])]);
    }

    [Fact]
    public void 깨진_문서는_열지_않고_암호가_걸린_문서는_볼_수_없어_넘긴다()
    {
        var path = _temp.Write("a.docx", "zip이 아님");
        Assert.True(RemoteLinks.Exist(Requests.Detected(path, FileKind.Docx)));
        Assert.False(RemoteLinks.Exist(Requests.Detected(path, FileKind.Docx) with { Encrypted = true }));
        Assert.False(RemoteLinks.Exist(Requests.Detected(path, FileKind.Txt)));
    }

    [Fact]
    public void 누를_때만_열리는_단추와_글자로_적은_주소는_괜찮다()
    {
        Assert.False(Package(FileKind.Odp, "content.xml", "<a:b xmlns:a=\"a\" xmlns:p=\"p\" xmlns:xlink=\"http://www.w3.org/1999/xlink\"><p:event-listener xlink:href=\"http://www.korea.kr/\"/></a:b>"));
        Assert.False(Bytes(FileKind.Rtf, Encoding.ASCII.GetBytes(@"{\rtf1 http://www.korea.kr}")));
    }

    [Fact]
    public void 빈칸이_많은_파일에서_오래_걸리지_않는다()
    {
        var watch = System.Diagnostics.Stopwatch.StartNew();
        Bytes(FileKind.Rtf, Encoding.ASCII.GetBytes(@"{\rtf1 {\field{\*\fldinst INCLUDEPICTURE" + new string(' ', 300_000) + "}}}"));
        Assert.True(watch.Elapsed < TimeSpan.FromSeconds(5), watch.Elapsed.ToString());
    }
}
