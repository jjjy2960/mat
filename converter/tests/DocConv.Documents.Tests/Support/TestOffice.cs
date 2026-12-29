using System.IO.Compression;

namespace DocConv.Documents.Tests.Support;

/// <summary>공개 형식(ODF·WMF)으로 직접 만든 작은 견본</summary>
internal static class TestOffice
{
    private const string Ns = "xmlns:office=\"urn:oasis:names:tc:opendocument:xmlns:office:1.0\" xmlns:table=\"urn:oasis:names:tc:opendocument:xmlns:table:1.0\" "
        + "xmlns:text=\"urn:oasis:names:tc:opendocument:xmlns:text:1.0\" xmlns:draw=\"urn:oasis:names:tc:opendocument:xmlns:drawing:1.0\" xmlns:svg=\"urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0\" "
        + "xmlns:xlink=\"http://www.w3.org/1999/xlink\" xmlns:script=\"urn:oasis:names:tc:opendocument:xmlns:script:1.0\" xmlns:ooo=\"http://openoffice.org/2004/office\" office:version=\"1.3\"";

    public static void WriteOds(string path, params (string Sheet, string Cell)[] sheets) => Write(path, "spreadsheet",
        string.Concat(sheets.Select(s => $"<table:table table:name=\"{s.Sheet}\"><table:table-row><table:table-cell office:value-type=\"string\"><text:p>{s.Cell}</text:p></table:table-cell></table:table-row></table:table>")));

    public static void WriteOdp(string path, params string[] slides) => Write(path, "presentation",
        string.Concat(slides.Select((s, i) => $"<draw:page draw:name=\"p{i}\"><draw:frame svg:width=\"10cm\" svg:height=\"3cm\" svg:x=\"2cm\" svg:y=\"2cm\"><draw:text-box><text:p>{s}</text:p></draw:text-box></draw:frame></draw:page>")));

    public static void WriteOdtWithLinkedPicture(string path, string url) => Write(path, "text",
        $"<text:p>글<draw:frame svg:width=\"3cm\" svg:height=\"3cm\" text:anchor-type=\"as-char\"><draw:image xlink:href=\"{url}\" xlink:type=\"simple\" xlink:show=\"embed\" xlink:actuate=\"onLoad\"/></draw:frame></text:p>");

    /// <summary>열 때 파일을 만드는 Basic 매크로가 든 문서</summary>
    public static void WriteOdtWithOpenMacro(string path, string proof) => Write(path, "text", "<text:p>글</text:p>",
        "<office:scripts><office:event-listeners><script:event-listener script:language=\"ooo:script\" script:event-name=\"dom:load\" xlink:href=\"vnd.sun.star.script:Standard.M.Main?language=Basic&amp;location=document\" xlink:type=\"simple\"/></office:event-listeners></office:scripts>",
        ("Basic/script-lc.xml", "<?xml version=\"1.0\"?><library:libraries xmlns:library=\"http://openoffice.org/2000/library\" xmlns:xlink=\"http://www.w3.org/1999/xlink\"><library:library library:name=\"Standard\" library:link=\"false\"/></library:libraries>"),
        ("Basic/Standard/script-lb.xml", "<?xml version=\"1.0\"?><library:library xmlns:library=\"http://openoffice.org/2000/library\" library:name=\"Standard\" library:readonly=\"false\" library:passwordprotected=\"false\"><library:element library:name=\"M\"/></library:library>"),
        ("Basic/Standard/M.xml", $"<?xml version=\"1.0\"?><script:module xmlns:script=\"http://openoffice.org/2000/script\" script:name=\"M\" script:language=\"StarBasic\">Sub Main\nOpen \"{proof}\" For Output As #1\nPrint #1, \"x\"\nClose #1\nEnd Sub</script:module>"));

    private static void Write(string path, string kind, string body, string scripts = "", params (string Name, string Text)[] extra)
    {
        using var zip = ZipFile.Open(path, ZipArchiveMode.Create);
        void Add(string name, string text)
        {
            using var writer = new StreamWriter(zip.CreateEntry(name, name == "mimetype" ? CompressionLevel.NoCompression : CompressionLevel.Optimal).Open());
            writer.Write(text);
        }
        var type = "application/vnd.oasis.opendocument." + kind;
        Add("mimetype", type);
        Add("content.xml", $"<?xml version=\"1.0\" encoding=\"UTF-8\"?><office:document-content {Ns}>{scripts}<office:body><office:{kind}>{body}</office:{kind}></office:body></office:document-content>");
        foreach (var (name, text) in extra) Add(name, text);
        Add("META-INF/manifest.xml", $"<?xml version=\"1.0\"?><manifest:manifest xmlns:manifest=\"urn:oasis:names:tc:opendocument:xmlns:manifest:1.0\"><manifest:file-entry manifest:full-path=\"/\" manifest:media-type=\"{type}\"/>"
            + string.Concat(extra.Select(e => e.Name).Prepend("content.xml").Select(n => $"<manifest:file-entry manifest:full-path=\"{n}\" manifest:media-type=\"text/xml\"/>")) + "</manifest:manifest>");
    }

    /// <summary>사각형 하나를 그리는 WMF(1000×500 단위, 1000단위=1인치)</summary>
    public static byte[] Wmf()
    {
        static byte[] Words(params int[] values) => [.. values.SelectMany(v => BitConverter.GetBytes((ushort)v))];
        byte[] records =
        [
            .. Words(5, 0, 0x020B, 0, 0), .. Words(5, 0, 0x020C, 500, 1000),
            .. Words(7, 0, 0x041B, 400, 900, 100, 100), .. Words(3, 0, 0),
        ];
        var placeable = Words(0xCDD7, 0x9AC6, 0, 0, 0, 1000, 500, 1000, 0, 0);
        var sum = 0;
        for (var i = 0; i < placeable.Length; i += 2) sum ^= BitConverter.ToUInt16(placeable, i);
        var header = Words(1, 9, 0x0300, (records.Length + 18) / 2, 0, 0, 7, 0, 0);
        return [.. placeable, .. BitConverter.GetBytes((ushort)sum), .. header, .. records];
    }
}
