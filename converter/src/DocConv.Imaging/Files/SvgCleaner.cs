using System.Text;
using System.Text.RegularExpressions;
using System.Xml;
using System.Xml.Linq;

namespace DocConv.Imaging;

/// <summary>
/// SVG가 바깥 파일·주소를 끌어오지 못하게 참조를 지운다. 그림을 그리는 라이브러리는 SVG에 적힌 경로를 그대로 열기 때문에
/// 받은 파일 하나로 PC의 다른 그림이 결과에 섞이거나 네트워크 폴더에 접속할 수 있다.
/// </summary>
static partial class SvgCleaner
{
    const long Limit = 64_000_000;
    static readonly string[] Embedded = ["data:image/png", "data:image/jpeg", "data:image/jpg", "data:image/gif", "data:image/webp"];

    public static MemoryStream Clean(Stream source)
    {
        if (source.Length > Limit) throw new ImagingException("image-too-large", "SVG 파일이 너무 큽니다.");
        try
        {
            var settings = new XmlReaderSettings { DtdProcessing = DtdProcessing.Ignore, XmlResolver = null, MaxCharactersInDocument = Limit };
            using var reader = XmlReader.Create(source, settings);
            var document = XDocument.Load(reader);
            document.DescendantNodes().OfType<XProcessingInstruction>().Remove();
            document.Descendants().Where(e => e.Name.LocalName is "script" or "include" or "foreignObject").Remove();
            foreach (var element in document.Descendants())
            {
                foreach (var a in element.Attributes().ToList())
                    if (a.Name.LocalName is "href" or "src" or "base" ? !Safe(a.Value) || a.Name.LocalName == "base" : false) a.Remove();
                    else if (!a.IsNamespaceDeclaration) a.Value = CleanStyle(a.Value);
                if (element.Name.LocalName == "style" && !element.HasElements) element.Value = CleanStyle(element.Value);
            }
            var result = new MemoryStream();
            using (var writer = XmlWriter.Create(result, new XmlWriterSettings { Encoding = new UTF8Encoding(false), CloseOutput = false })) document.Save(writer);
            result.Position = 0;
            return result;
        }
        catch (XmlException e)
        {
            throw new ImagingException("cannot-read", "SVG 파일이 손상되어 읽지 못했습니다.", e);
        }
    }

    /// <summary>문서 안(#이름)이나 파일에 박힌 사진만 허용한다. 박힌 SVG는 다시 바깥을 가리킬 수 있어 뺀다.</summary>
    static bool Safe(string reference)
    {
        var text = reference.Trim();
        return text.StartsWith('#') || Embedded.Any(e => text.StartsWith(e, StringComparison.OrdinalIgnoreCase));
    }

    static string CleanStyle(string css)
    {
        if (!css.Contains("url", StringComparison.OrdinalIgnoreCase) && !css.Contains("@import", StringComparison.OrdinalIgnoreCase) && !css.Contains('\\')) return css;
        // 역슬래시로 url을 숨긴 글(u\72l)은 풀지 않고 통째로 버린다.
        if (css.Contains('\\')) return "";
        return Url().Replace(Import().Replace(css, ""), m => Safe(m.Groups[1].Value.Trim('"', '\'', ' ')) ? m.Value : "none");
    }

    [GeneratedRegex(@"@import[^;]*;?", RegexOptions.IgnoreCase)]
    private static partial Regex Import();

    [GeneratedRegex(@"url\(\s*([^)]*)\)", RegexOptions.IgnoreCase)]
    private static partial Regex Url();
}
