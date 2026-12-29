using System.IO.Compression;
using System.Text;
using System.Xml;

namespace DocConv.Documents.HwpText;

/// <summary>HWPX(KS X 6101)에서 글자와 쪽 설정을 읽는다.</summary>
internal sealed class HwpxFile : IDisposable
{
    private const long MaxXml = 512L * 1024 * 1024;
    private readonly ZipArchive _zip;

    public HwpxFile(string path) => _zip = ZipFile.OpenRead(path);

    public void Dispose() => _zip.Dispose();

    /// <summary>암호가 있으면 목록에 암호 방식이 적혀 있다.</summary>
    public bool Encrypted => ReadText("META-INF/manifest.xml").Contains("encryption-data", StringComparison.Ordinal);

    public string? ExtractText()
    {
        if (Encrypted) return null;
        var sections = SectionNames().ToList();
        if (sections.Count == 0) return null;
        var text = new StringBuilder();
        foreach (var name in sections) ReadSection(name, reader => AppendSection(text, reader));
        return text.ToString();
    }

    public bool HasLandscapePage()
    {
        var found = false;
        // 형식 설명과 달리 한글은 세로를 WIDELY, 가로를 NARROWLY로 적는다.
        foreach (var name in Encrypted ? [] : SectionNames())
            ReadSection(name, reader =>
            {
                while (!found && reader.Read())
                    found = reader is { NodeType: XmlNodeType.Element, LocalName: "pagePr" } && reader.GetAttribute("landscape") == "NARROWLY";
            });
        return found;
    }

    public int PrintMethod()
    {
        var xml = ReadText("settings.xml");
        var at = xml.IndexOf("name=\"PrintMethod\"", StringComparison.Ordinal);
        if (at < 0) return 0;
        var begin = xml.IndexOf('>', at) + 1;
        var end = begin > 0 ? xml.IndexOf('<', begin) : -1;
        return end > begin && int.TryParse(xml.AsSpan(begin, end - begin).Trim(), out var value) ? value : 0;
    }

    public string Script() =>
        string.Join('\n', _zip.Entries.Where(e => e.FullName.StartsWith("Scripts/", StringComparison.OrdinalIgnoreCase) && e.Length is > 0 and < 10_000_000).Select(ReadScript));

    private static string ReadScript(ZipArchiveEntry entry)
    {
        using var stream = entry.Open();
        using var memory = new MemoryStream();
        stream.CopyTo(memory);
        var bytes = memory.ToArray();
        return bytes.Length > 1 && bytes[1] == 0 ? Encoding.Unicode.GetString(bytes) : PlainText.Decode(bytes);
    }

    private IEnumerable<string> SectionNames() => _zip.Entries.Select(e => e.FullName)
        .Where(n => n.StartsWith("Contents/section", StringComparison.OrdinalIgnoreCase) && n.EndsWith(".xml", StringComparison.OrdinalIgnoreCase))
        .OrderBy(n => int.TryParse(n["Contents/section".Length..^4], out var i) ? i : int.MaxValue);

    private string ReadText(string name)
    {
        if (_zip.GetEntry(name) is not { Length: < 50_000_000 } entry) return "";
        using var reader = new StreamReader(entry.Open(), Encoding.UTF8);
        return reader.ReadToEnd();
    }

    private void ReadSection(string name, Action<XmlReader> read)
    {
        var entry = _zip.GetEntry(name)!;
        if (entry.Length > MaxXml) throw new InvalidDataException("압축을 푼 크기가 너무 큽니다.");
        using var stream = entry.Open();
        using var reader = XmlReader.Create(stream, new XmlReaderSettings { DtdProcessing = DtdProcessing.Prohibit, XmlResolver = null, MaxCharactersInDocument = MaxXml });
        read(reader);
    }

    private static void AppendSection(StringBuilder text, XmlReader reader)
    {
        var textDepth = -1; // hp:t 안이면 그 깊이
        var memoDepth = -1; // 메모 필드 안이면 그 깊이
        while (reader.Read())
        {
            if (memoDepth >= 0)
            {
                if (reader.NodeType == XmlNodeType.EndElement && reader.Depth == memoDepth) memoDepth = -1;
                continue;
            }
            switch (reader.NodeType)
            {
                case XmlNodeType.Element when reader.IsEmptyElement:
                    if (textDepth >= 0) text.Append(reader.LocalName switch { "tab" => "\t", "lineBreak" => "\n", "nbSpace" or "fwSpace" => " ", "hyphen" => "-", _ => "" });
                    break;
                case XmlNodeType.Element when reader.LocalName == "hiddenComment" || (reader.LocalName == "fieldBegin" && reader.GetAttribute("type") == "MEMO"):
                    memoDepth = reader.Depth;
                    break;
                case XmlNodeType.Element when reader.LocalName == "t":
                    textDepth = reader.Depth;
                    break;
                case XmlNodeType.Text or XmlNodeType.SignificantWhitespace or XmlNodeType.Whitespace when textDepth >= 0:
                    text.Append(reader.Value);
                    break;
                case XmlNodeType.EndElement when reader.LocalName == "t" && reader.Depth == textDepth:
                    textDepth = -1;
                    break;
                case XmlNodeType.EndElement when reader.LocalName == "p":
                    text.Append('\n');
                    break;
            }
        }
    }
}
