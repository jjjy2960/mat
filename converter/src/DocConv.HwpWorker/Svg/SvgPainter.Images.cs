using System.Text;
using System.Xml;
using System.Xml.Linq;
using SkiaSharp;

namespace DocConv.HwpWorker.Svg;

internal sealed partial class SvgPainter
{
    static readonly XmlReaderSettings Safe = new() { DtdProcessing = DtdProcessing.Ignore, XmlResolver = null };

    /// <summary>DTD와 바깥 파일을 읽지 않고 XML을 연다.</summary>
    public static XElement Parse(TextReader text)
    {
        using var reader = XmlReader.Create(text, Safe);
        return XDocument.Load(reader, LoadOptions.PreserveWhitespace).Root!;
    }

    static bool IsSvg(string? href) => href?.StartsWith("data:image/svg", StringComparison.OrdinalIgnoreCase) == true;

    void Image(SKCanvas canvas, XElement e)
    {
        var box = SKRect.Create(e.Number("x"), e.Number("y"), e.Number("width"), e.Number("height"));
        // 파일 밖의 그림은 가져오지 않는다. 문서 안에 든 것만 그린다.
        if (e.Href() is not { } href || Data(href) is not { } data) { BrokenImages++; return; }
        try
        {
            if (IsSvg(href)) SvgImage(canvas, e, data, box);
            else Bitmap(canvas, e, data, box);
        }
        catch (Exception error) when (error is XmlException or FormatException) { BrokenImages++; }
    }

    static byte[]? Data(string href)
    {
        var comma = href.IndexOf(',');
        if (comma < 0 || !href.StartsWith("data:", StringComparison.OrdinalIgnoreCase)) return null;
        var body = href.AsSpan(comma + 1);
        if (!href.AsSpan(0, comma).Contains("base64", StringComparison.OrdinalIgnoreCase)) return Encoding.UTF8.GetBytes(Uri.UnescapeDataString(body.ToString()));
        var bytes = new byte[body.Length / 4 * 3 + 3];
        return Convert.TryFromBase64Chars(body, bytes, out var length) ? bytes[..length] : null;
    }

    void SvgImage(SKCanvas canvas, XElement e, byte[] data, SKRect box)
    {
        using var text = new StreamReader(new MemoryStream(data));
        var svg = Parse(text);
        var saved = canvas.Save();
        canvas.ClipRect(box);
        if (svg.Get("viewBox") is not null)
        {
            if (e.Get("preserveAspectRatio") == "none") svg.SetAttributeValue("preserveAspectRatio", "none");
            canvas.Concat(Viewport(svg, box));
        }
        else
        {
            canvas.Translate(box.Left, box.Top);
            if (PageSize(svg) is { Width: > 0, Height: > 0 } size) canvas.Scale(box.Width / size.Width, box.Height / size.Height);
        }
        Draw(canvas, svg);
        canvas.RestoreToCount(saved);
    }

    void Bitmap(SKCanvas canvas, XElement e, byte[] data, SKRect box)
    {
        using var image = SKImage.FromEncodedData(data);
        if (image is null) { BrokenImages++; return; }
        if (e.Get("preserveAspectRatio") != "none")
        {
            var scale = Math.Min(box.Width / image.Width, box.Height / image.Height);
            float w = image.Width * scale, h = image.Height * scale;
            box = SKRect.Create(box.MidX - w / 2, box.MidY - h / 2, w, h);
        }
        using var paint = new SKPaint { ColorFilter = imageFilter };
        canvas.DrawImage(image, box, new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear), paint);
    }
}
