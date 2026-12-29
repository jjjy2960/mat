using System.IO.Compression;
using System.Text;
using System.Xml;

namespace DocConv.Core;

/// <summary>ZIP 문서(HWPX, DOCX, PPTX, ODT)의 본문 글자.</summary>
internal static class PackageText
{
    private const int MaxPartBytes = 128 << 20;
    private const int MaxTextLength = 8 << 20;

    public static SourceText? Read(string path, FileKind kind)
    {
        using var stream = FileDetector.OpenShared(path);
        using var zip = new ZipArchive(stream, ZipArchiveMode.Read);
        return kind switch
        {
            FileKind.Hwpx => new(Hwpx(zip), null),
            FileKind.Docx => Docx(zip),
            FileKind.Pptx => Pptx(zip),
            FileKind.Odt => Odt(zip),
            _ => null,
        };
    }

    private static string Hwpx(ZipArchive zip)
    {
        var text = new StringBuilder();
        var sections = zip.Entries
            .Where(e => e.FullName.StartsWith("Contents/section", StringComparison.OrdinalIgnoreCase) && e.FullName.EndsWith(".xml", StringComparison.OrdinalIgnoreCase))
            .OrderBy(e => e.FullName.Length).ThenBy(e => e.FullName, StringComparer.Ordinal);
        foreach (var section in sections)
        {
            using var xml = Open(section);
            var guide = false;
            while (text.Length < MaxTextLength && xml.Read())
            {
                if (xml.NodeType == XmlNodeType.EndElement && xml.LocalName == "p") text.Append('\n');
                if (xml.NodeType != XmlNodeType.Element) continue;
                switch (xml.LocalName)
                {
                    case "hiddenComment": SkipInside(xml); break;
                    case "fieldBegin":
                        guide |= xml.GetAttribute("type") == "CLICK_HERE";
                        text.Append('\n');
                        SkipInside(xml);
                        break;
                    case "fieldEnd" or "tbl" or "pic": guide &= xml.LocalName != "fieldEnd"; text.Append('\n'); break;
                    case "t": if (guide) SkipInside(xml); else AppendInner(text, xml); break;
                }
            }
        }
        return text.ToString();
    }

    private static SourceText? Docx(ZipArchive zip)
    {
        if (zip.GetEntry("word/document.xml") is not { } entry) return null;
        var text = new StringBuilder();
        var hidden = false;
        using (var xml = Open(entry))
            while (text.Length < MaxTextLength && xml.Read())
            {
                if (xml.NodeType == XmlNodeType.EndElement && xml.LocalName == "p") text.Append('\n');
                if (xml.NodeType != XmlNodeType.Element) continue;
                switch (xml.LocalName)
                {
                    // 글상자는 새 방식과 옛 방식(Fallback)으로 두 번 들어 있다. 지운 글자는 인쇄되지 않는다.
                    case "Fallback" or "del" or "moveFrom": SkipInside(xml); break;
                    case "r": hidden = false; break;
                    case "vanish": hidden = xml.GetAttribute("w:val") is not ("0" or "false"); break;
                    case "t": if (hidden) SkipInside(xml); else AppendInner(text, xml); break;
                    case "tab" or "br": text.Append(' '); break;
                }
            }
        return new(text.ToString(), DocxPages(zip, text));
    }

    // 문서를 만든 도구가 틀에 든 쪽수를 그대로 두는 일이 많아, 글자 수도 맞을 때만 쪽수를 믿는다.
    private static int? DocxPages(ZipArchive zip, StringBuilder text)
    {
        if (zip.GetEntry("docProps/app.xml") is not { } entry) return null;
        var values = Values(entry, "Pages", "Characters");
        if (!values.TryGetValue("Pages", out var pages) || !values.TryGetValue("Characters", out var characters) || pages <= 0) return null;
        var actual = 0;
        foreach (var chunk in text.GetChunks())
            foreach (var c in chunk.Span)
                if (!char.IsWhiteSpace(c)) actual++;
        return characters > 0 && Math.Abs(actual - characters) <= characters * 0.1 + 5 ? pages : null;
    }

    private static SourceText? Pptx(ZipArchive zip)
    {
        if (zip.GetEntry("ppt/presentation.xml") is not { } main || zip.GetEntry("ppt/_rels/presentation.xml.rels") is not { } rels) return null;
        var targets = new Dictionary<string, string>();
        using (var xml = Open(rels))
            while (xml.Read())
                if (xml is { NodeType: XmlNodeType.Element, LocalName: "Relationship" } && xml.GetAttribute("Id") is { } id && xml.GetAttribute("Target") is { } target)
                    targets[id] = target.StartsWith('/') ? target[1..] : "ppt/" + target;

        var order = new List<string>();
        using (var xml = Open(main))
            while (xml.Read())
                if (xml is { NodeType: XmlNodeType.Element, LocalName: "sldId" }
                    && xml.GetAttribute("id", "http://schemas.openxmlformats.org/officeDocument/2006/relationships") is { } id && targets.TryGetValue(id, out var part))
                    order.Add(part);

        var text = new StringBuilder();
        var pages = 0;
        foreach (var part in order)
            if (zip.GetEntry(part) is { } slide && AppendSlide(text, slide)) pages++;
        return new(text.ToString(), pages > 0 ? pages : null);
    }

    /// <summary>숨긴 슬라이드면 false.</summary>
    private static bool AppendSlide(StringBuilder text, ZipArchiveEntry slide)
    {
        using var xml = Open(slide);
        while (text.Length < MaxTextLength && xml.Read())
        {
            if (xml.NodeType == XmlNodeType.EndElement && xml.LocalName == "p") text.Append('\n');
            if (xml.NodeType != XmlNodeType.Element) continue;
            if (xml.LocalName == "sld" && xml.GetAttribute("show") is "0" or "false") return false;
            if (xml.LocalName == "Fallback") SkipInside(xml);
            else if (xml.LocalName == "t") AppendInner(text, xml);
        }
        return true;
    }

    private static SourceText? Odt(ZipArchive zip)
    {
        if (zip.GetEntry("content.xml") is not { } entry) return null;
        var text = new StringBuilder();
        using (var xml = Open(entry))
            while (text.Length < MaxTextLength && xml.Read())
            {
                if (xml.NodeType == XmlNodeType.EndElement && xml.LocalName is "p" or "h") text.Append('\n');
                else if (xml.NodeType == XmlNodeType.Element)
                {
                    if (xml.LocalName is "tracked-changes" or "annotation" or "scripts" or "font-face-decls" or "automatic-styles") SkipInside(xml);
                    else if (xml.LocalName is "s" or "tab" or "line-break") text.Append(' ');
                }
                else if (xml.NodeType is XmlNodeType.Text or XmlNodeType.CDATA) text.Append(xml.Value);
            }
        return new(text.ToString(), OdtPages(zip));
    }

    private static int? OdtPages(ZipArchive zip)
    {
        if (zip.GetEntry("meta.xml") is not { } entry) return null;
        using var xml = Open(entry);
        while (xml.Read())
            if (xml is { NodeType: XmlNodeType.Element, LocalName: "document-statistic" })
                return int.TryParse(xml.GetAttribute("meta:page-count"), out var n) && n > 0 ? n : null;
        return null;
    }

    private static Dictionary<string, int> Values(ZipArchiveEntry entry, params string[] names)
    {
        var values = new Dictionary<string, int>();
        using var xml = Open(entry);
        string? current = null;
        while (xml.Read())
        {
            if (xml.NodeType == XmlNodeType.Element) current = names.Contains(xml.LocalName) ? xml.LocalName : null;
            else if (xml.NodeType == XmlNodeType.Text && current is not null && int.TryParse(xml.Value, out var n)) values[current] = n;
        }
        return values;
    }

    private static void AppendInner(StringBuilder text, XmlReader xml)
    {
        if (xml.IsEmptyElement) return;
        var depth = xml.Depth;
        while (xml.Read() && xml.Depth > depth)
            if (xml.NodeType is XmlNodeType.Text or XmlNodeType.CDATA or XmlNodeType.SignificantWhitespace or XmlNodeType.Whitespace) text.Append(xml.Value);
    }

    /// <summary>끝 태그에 멈춘다. XmlReader.Skip()은 다음 요소까지 넘어가 바깥 반복문이 하나를 놓친다.</summary>
    private static void SkipInside(XmlReader xml)
    {
        if (xml.IsEmptyElement) return;
        var depth = xml.Depth;
        while (xml.Read() && xml.Depth > depth) { }
    }

    private static bool Next(XmlReader xml) => xml.Read();

    private static XmlReader Open(ZipArchiveEntry entry) => XmlReader.Create(entry.Open(), new XmlReaderSettings
    {
        DtdProcessing = DtdProcessing.Prohibit,
        XmlResolver = null,
        MaxCharactersInDocument = MaxPartBytes,
        CloseInput = true,
    });
}
