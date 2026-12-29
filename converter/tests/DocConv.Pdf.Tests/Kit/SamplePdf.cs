using System.Text;
using DocConv.Core;

namespace DocConv.Pdf.Tests.Kit;

/// <summary>객체를 글로 적어 PDF를 만든다. 첫 객체가 1번, 1번은 Catalog, 2번은 Pages.</summary>
internal sealed class SamplePdf
{
    readonly List<byte[]> objects = [[], []];
    readonly List<string> pages = [];
    public string CatalogExtra = "", TrailerExtra = "";

    /// <summary>본문 글꼴(F1)과, 글꼴 파일 없이 유니코드로 적는 한글 글꼴(K1)</summary>
    public const string Fonts = "/Font<</F1<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>/K1<</Type/Font/Subtype/Type0/BaseFont/HYSMyeongJo-Medium/Encoding/UniKS-UCS2-H/DescendantFonts[<</Type/Font/Subtype/CIDFontType0/BaseFont/HYSMyeongJo-Medium/CIDSystemInfo<</Registry(Adobe)/Ordering(Korea1)/Supplement 1>>/FontDescriptor<</Type/FontDescriptor/FontName/HYSMyeongJo-Medium/Flags 6/FontBBox[0 -200 1000 900]/ItalicAngle 0/Ascent 800/Descent -200/CapHeight 700/StemV 80>>>>]>>>>";

    public int Add(string body) => Add(Encoding.Latin1.GetBytes(body));
    public int Add(byte[] body) { objects.Add(body); return objects.Count; }

    public int Stream(string dictionary, byte[] data) =>
        Add([.. Encoding.Latin1.GetBytes($"<<{dictionary}/Length {data.Length}>>stream\n"), .. data, .. "\nendstream"u8]);

    public int Stream(string dictionary, string data) => Stream(dictionary, Encoding.Latin1.GetBytes(data));

    /// <summary>JPEG 이미지 객체</summary>
    public int Jpeg(RasterImage image, uint quality = 92, bool gray = false, string? space = null, string extra = "") =>
        Stream($"/Type/XObject/Subtype/Image/Width {image.Width}/Height {image.Height}/BitsPerComponent 8/ColorSpace {space ?? (gray ? "/DeviceGray" : "/DeviceRGB")}/Filter/DCTDecode{extra}", FakeImages.Jpeg(image, quality, gray));

    /// <summary>압축하지 않은 이미지 객체</summary>
    public int Raw(int w, int h, int bits, string space, byte[] data, string extra = "") =>
        Stream($"/Type/XObject/Subtype/Image/Width {w}/Height {h}/BitsPerComponent {bits}/ColorSpace {space}{extra}", data);

    public int Page(string content, string xobjects = "", string extra = "", string box = "0 0 595 842", string resources = "")
    {
        var c = Stream("", content);
        var id = Add($"<</Type/Page/Parent 2 0 R/MediaBox[{box}]/Resources<<{Fonts}/XObject<<{xobjects}>>{resources}>>/Contents {c} 0 R{extra}>>");
        pages.Add($"{id} 0 R");
        return id;
    }

    public static string Hangul(string text) => "<" + Convert.ToHexString(Encoding.BigEndianUnicode.GetBytes(text)) + ">";

    public byte[] Build()
    {
        objects[0] = Encoding.Latin1.GetBytes($"<</Type/Catalog/Pages 2 0 R{CatalogExtra}>>");
        objects[1] = Encoding.Latin1.GetBytes($"<</Type/Pages/Count {pages.Count}/Kids[{string.Join(' ', pages)}]>>");
        using var o = new MemoryStream();
        o.Write("%PDF-1.7\n%\xE2\xE3\n"u8);
        var offsets = new List<long>();
        for (var i = 0; i < objects.Count; i++)
        {
            offsets.Add(o.Position);
            o.Write(Encoding.Latin1.GetBytes($"{i + 1} 0 obj\n"));
            o.Write(objects[i]);
            o.Write("\nendobj\n"u8);
        }
        var start = o.Position;
        o.Write(Encoding.Latin1.GetBytes($"xref\n0 {objects.Count + 1}\n0000000000 65535 f \n{string.Concat(offsets.Select(x => $"{x:D10} 00000 n \n"))}trailer\n<</Size {objects.Count + 1}/Root 1 0 R{TrailerExtra}>>\nstartxref\n{start}\n%%EOF\n"));
        return o.ToArray();
    }

    public string Save(string path) { File.WriteAllBytes(path, Build()); return path; }

    /// <summary>덧붙여 저장: 객체 하나를 새 내용으로 바꾼 판을 뒤에 붙인다. 앞 판은 그대로 남는다.</summary>
    public static byte[] Update(byte[] pdf, int number, string body)
    {
        var text = Encoding.Latin1.GetString(pdf);
        var previous = text[(text.LastIndexOf("startxref", StringComparison.Ordinal) + 10)..].Split('\n')[0];
        var size = text[(text.LastIndexOf("/Size ", StringComparison.Ordinal) + 6)..].Split('/', '>')[0];
        var added = $"{number} 0 obj\n{body}\nendobj\n";
        return Encoding.Latin1.GetBytes($"{text}{added}xref\n{number} 1\n{text.Length:D10} 00000 n \ntrailer\n<</Size {size}/Root 1 0 R/Prev {previous}>>\nstartxref\n{text.Length + added.Length}\n%%EOF\n");
    }
}
