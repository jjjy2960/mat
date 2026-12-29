using System.Text.RegularExpressions;

namespace DocConv.Core;

/// <summary>글자로 된 파일(HTML, SVG, HWPML, DXF, CSV, 일반 텍스트)을 가린다.</summary>
internal static partial class TextDetector
{
    /// <summary>텍스트가 아니면 null.</summary>
    public static Detection? Detect(ReadOnlySpan<byte> head, bool isWhole, string extension)
    {
        if (TextEncoding.TryDecode(head, isWhole) is not { } decoded) return null;
        var text = decoded.Text.TrimStart();
        if (text.StartsWith("%!PS", StringComparison.Ordinal)) return FileKind.Eps;
        if (Dxf().IsMatch(text)) return FileKind.Dxf;
        if (text.StartsWith('<') && FromMarkup(text, extension) is { } markup) return markup;
        if (MailHeader().IsMatch(text)) return Detection.Unknown(Reasons.Mail);
        if (extension is "csv" or "tsv") return FileKind.Csv;
        return extension.Length == 0 && LooksLikeTable(text) ? FileKind.Csv : FileKind.Txt;
    }

    private static Detection? FromMarkup(string text, string extension)
    {
        switch (RootElement(text).ToLowerInvariant())
        {
            case "svg": return FileKind.Svg;
            case "hwpml": return FileKind.HwpMl;
            case "html": return FileKind.Html;
            // 관공서 시스템이 엑셀로 내보내는 표에는 HTML 조각이나 옛 엑셀 XML이 많다.
            case "table" or "head" or "body" or "meta" or "style" or "title" or "script" or "div" or "center": return FileKind.Html;
            case "workbook" when text.Contains("urn:schemas-microsoft-com:office:spreadsheet", StringComparison.Ordinal): return FileKind.Xls;
            case "worddocument" or "package": return Detection.Unknown("워드 XML 문서입니다. 워드에서 DOCX로 저장한 뒤 넣어 주세요.");
            default: return extension is "html" or "htm" ? FileKind.Html : null;
        }
    }

    /// <summary>선언·주석·DOCTYPE을 건너뛴 첫 요소 이름(접두사 제외). 없으면 빈 글자.</summary>
    internal static string RootElement(string text)
    {
        var at = 0;
        while ((at = text.IndexOf('<', at)) >= 0)
        {
            var rest = text.AsSpan(at);
            if (rest.StartsWith("<!--"))
            {
                var end = text.IndexOf("-->", at + 4, StringComparison.Ordinal);
                if (end < 0) return "";
                at = end + 3;
            }
            else if (rest.StartsWith("<!doctype html", StringComparison.OrdinalIgnoreCase)) return "html";
            else if (rest.Length > 1 && rest[1] is '!' or '?')
            {
                // DOCTYPE 안의 [ ... ]에는 '>'가 들어갈 수 있다.
                var bracket = rest.IndexOfAny('[', '>');
                var end = bracket >= 0 && rest[bracket] == '[' ? text.IndexOf("]>", at, StringComparison.Ordinal) : text.IndexOf('>', at);
                if (end < 0) return "";
                at = end + 1;
            }
            else
            {
                var name = ElementName().Match(text, at, Math.Min(200, text.Length - at));
                return name.Success ? name.Groups[1].Value : "";
            }
        }
        return "";
    }

    private static bool LooksLikeTable(string text)
    {
        var lines = text.Split('\n').Select(l => l.TrimEnd('\r')).Where(l => l.Length > 0).Take(6).ToArray();
        if (lines.Length < 3) return false;
        // 마지막 줄은 앞부분만 읽어 잘렸을 수 있다.
        var body = lines[..^1];
        return new[] { ',', '\t' }.Any(s => body[0].Count(c => c == s) is >= 1 and var n && body.All(l => l.Count(c => c == s) == n));
    }

    [GeneratedRegex(@"\G<(?:[\w.-]+:)?([\w.-]+)")]
    private static partial Regex ElementName();

    [GeneratedRegex(@"\A(?:\s*999\r?\n[^\n]*\n)*\s*0\s*\r?\n\s*SECTION\s*\r?\n")]
    private static partial Regex Dxf();

    [GeneratedRegex(@"\A(?:MIME-Version|Received|Return-Path|Message-ID|From|Delivered-To): ?\S[^\n]*\n(?:[\w-]+:|[ \t])", RegexOptions.IgnoreCase)]
    private static partial Regex MailHeader();
}
