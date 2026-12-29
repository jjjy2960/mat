using System.Buffers.Binary;
using System.Globalization;
using System.IO.Compression;
using System.Text;
using System.Text.RegularExpressions;
using System.Xml;
using DocConv.Core;
using DocConv.Documents.HwpText;

namespace DocConv.Documents.Office;

/// <summary>
/// 열기만 해도 오피스가 바깥에서 받아 오는 그림·틀이 있는지 본다. 이 PC의 파일을 가리키는 것과 누를 때만 열리는 하이퍼링크는 괜찮다.
/// 깨져서 읽지 못하면 있다고 본다. 암호가 걸린 문서와 XLS·PPT는 안을 보지 않는다.
/// </summary>
internal static partial class RemoteLinks
{
    // http://, ftp://, mhtml:http://, \\서버\, file://서버/, file:///\\서버\. file:///C:/와 file://localhost/는 이 PC다.
    private const string Remote = @"(?:(?:https?|ftps?|mhtml):|[\\/]{2}|file:(?:[\\/]{4}|[\\/]{2}(?!localhost[\\/]|[a-z][:|]|[\\/])))";
    private const string Template = "\u0001";

    [GeneratedRegex(@"^\s*" + Remote, RegexOptions.IgnoreCase)] private static partial Regex RemoteAddress();
    // INCLUDEPICTURE \d "주소": 스위치가 앞에 올 수도 있다
    private const string Field = @"INCLUDE(?:PICTURE|TEXT)(?>\s+(?:\\[a-z*!]\S*\s+(?:\w+\s+)?)*)";
    [GeneratedRegex(Field + @"[""\s]*" + Remote, RegexOptions.IgnoreCase, 10_000)] private static partial Regex RemoteField();
    [GeneratedRegex("(?:" + Template + "|" + Field + @")[""\s]*" + Remote, RegexOptions.IgnoreCase, 10_000)] private static partial Regex RtfRemoteField();
    [GeneratedRegex(@"\\'(?<hex>[0-9a-f]{2})|\\u(?<code>-?\d+) ?(?:\\'[0-9a-f]{2}|[^\\{}])?|\\(?<char>[\\{}])|\\(?<word>[a-z]+)-?\d* ?|[{}\r\n]", RegexOptions.IgnoreCase)] private static partial Regex RtfToken();

    public static bool Exist(DetectedFile source)
    {
        try
        {
            return source.Kind switch
            {
                _ when source.Encrypted => false,
                FileKind.Docx or FileKind.Xlsx or FileKind.Pptx or FileKind.Odt or FileKind.Ods or FileKind.Odp => InZip(source.Path),
                FileKind.Rtf => RtfRemoteField().IsMatch(RtfText(File.ReadAllText(source.Path, Encoding.Latin1))),
                FileKind.Doc => InDoc(CompoundFile.Open(source.Path)),
                _ => false,
            };
        }
        catch (Exception e) when (HwpTextProvider.IsBadFile(e) || e is RegexMatchTimeoutException) { return true; }
    }

    private static bool InZip(string path)
    {
        using var zip = ZipFile.OpenRead(path);
        foreach (var part in zip.Entries)
        {
            var isRelations = part.FullName.EndsWith(".rels", StringComparison.OrdinalIgnoreCase);
            if (!isRelations && part.Name is not ("content.xml" or "styles.xml" or "meta.xml")) continue;
            using var stream = part.Open();
            using var xml = XmlReader.Create(stream, new XmlReaderSettings { DtdProcessing = DtdProcessing.Ignore, XmlResolver = null });
            while (xml.Read())
            {
                if (xml.NodeType != XmlNodeType.Element) continue;
                var target = isRelations
                    ? xml.GetAttribute("TargetMode") == "External" && xml.GetAttribute("Type")?.EndsWith("/hyperlink", StringComparison.Ordinal) != true ? xml.GetAttribute("Target") : null
                    : xml.LocalName is not ("a" or "event-listener" or "button" or "form") ? xml.GetAttribute("href", "http://www.w3.org/1999/xlink") : null; // ODF. 누를 때만 열리는 것은 뺀다
                if (target is not null && RemoteAddress().IsMatch(Uri.UnescapeDataString(target))) return true;
            }
        }
        return false;
    }

    /// <summary>필드의 주소가 서식 명령이나 \'68 같은 코드로 조각나 있어도 이어지게 한다.</summary>
    private static string RtfText(string rtf) => RtfToken().Replace(rtf, m =>
        m.Groups["hex"] is { Success: true } hex ? ((char)int.Parse(hex.Value, NumberStyles.HexNumber)).ToString()
        : m.Groups["code"] is { Success: true } code && int.TryParse(code.Value, out var value) ? ((char)value).ToString()
        : m.Groups["char"] is { Success: true } literal ? literal.Value
        : m.Groups["word"].Value == "template" ? Template : "");

    /// <summary>필드는 본문에, 틀은 이름표(MS-DOC의 SttbfAssoc) 둘째 칸에 있다.</summary>
    private static bool InDoc(CompoundFile file)
    {
        if (file.Read("WordDocument") is not { Length: > 0x1A2 } main) return true;
        // 글자가 1바이트나 2바이트로 적혀 있어 0을 빼고 본다.
        if (RemoteField().IsMatch(Encoding.Latin1.GetString(main).Replace("\0", ""))) return true;
        var at = BinaryPrimitives.ReadInt32LittleEndian(main.AsSpan(0x19A));
        // 워드 95까지는 표 스트림이 없다
        if (file.Read((main[0x0B] & 2) != 0 ? "1Table" : "0Table") is not { } table || at < 0 || at + 10 > table.Length) return false;
        var names = table.AsSpan(at);
        if (BinaryPrimitives.ReadUInt16LittleEndian(names) != 0xFFFF) return false;
        var skip = 6 + 2 + 2 * BinaryPrimitives.ReadUInt16LittleEndian(names[6..]); // 머리 6바이트와 첫 칸
        if (skip + 2 > names.Length) return false;
        var length = 2 * BinaryPrimitives.ReadUInt16LittleEndian(names[skip..]);
        return skip + 2 + length <= names.Length && RemoteAddress().IsMatch(Encoding.Unicode.GetString(names.Slice(skip + 2, length)));
    }
}
