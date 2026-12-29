using System.Xml.Linq;
using DocConv.HwpWorker.Typefaces;
using SkiaSharp;

namespace DocConv.HwpWorker.Svg;

/// <summary>
/// rhwp가 만든 SVG 한 쪽을 Skia에 그린다. rhwp가 내는 것과 문서에 든 간단한 SVG 그림만 다루고,
/// 모르는 것은 <see cref="Unsupported"/>에 남겨 사용자에게 알린다.
/// </summary>
internal sealed partial class SvgPainter(FontBook fonts)
{
    const int MaxDepth = 200;
    Dictionary<string, XElement> ids = [];
    SKColorFilter? imageFilter;
    int depth;

    /// <summary>글꼴에 쓰인 글자만 모으고 그림은 풀지 않는다.</summary>
    public bool TextOnly { get; set; }
    public SortedSet<int> MissingGlyphs { get; } = [];
    public HashSet<string> Unsupported { get; } = [];
    public int BrokenImages { get; private set; }

    public static SKSize PageSize(XElement svg) => new(svg.Number("width"), svg.Number("height"));

    public void Draw(SKCanvas canvas, XElement svg)
    {
        var (outer, outerFilter) = (ids, imageFilter);
        ids = [];
        imageFilter = null;
        foreach (var e in svg.Descendants())
            if (e.Attribute("id") is { } id) ids[id.Value] = e;
        var style = new SvgStyle().With(svg);
        foreach (var child in svg.Elements()) Node(canvas, child, style);
        (ids, imageFilter) = (outer, outerFilter);
    }

    void Node(SKCanvas canvas, XElement e, SvgStyle inherited)
    {
        var kind = e.Name.LocalName;
        if (kind is "defs" or "title" or "desc" or "metadata" or "clipPath" or "mask" or "marker" or "pattern" or "linearGradient" or "radialGradient" or "filter" or "symbol"
            || e.Name.Namespace.NamespaceName is not ("" or "http://www.w3.org/2000/svg") || e.Get("display") == "none" || depth > MaxDepth) return;

        depth++;
        var saved = canvas.Save();
        if (e.Get("transform") is { } transform) canvas.Concat(SvgValue.Transform(transform));
        if (SvgValue.Reference(e.Get("clip-path")) is { } clip) Clip(canvas, clip);
        var style = inherited.With(e);
        var opacity = Math.Clamp(e.Number("opacity", 1), 0, 1);
        var masked = SvgValue.Reference(e.Get("mask")) is { } id && ids.TryGetValue(id, out var found) ? found : null;
        // 겹친 도형이 비쳐 보이지 않게 묶음은 한 장으로 그린 뒤 흐리게 한다.
        if (opacity < 1 || masked is not null) SaveLayer(canvas, opacity);
        var filter = imageFilter;
        if (SvgValue.Reference(e.Get("filter")) is { } effect) imageFilter = Filter(effect) ?? imageFilter;

        Element(canvas, e, kind, style);

        imageFilter = filter;
        if (masked is not null) Mask(canvas, masked);
        canvas.RestoreToCount(saved);
        depth--;
    }

    void Element(SKCanvas canvas, XElement e, string kind, SvgStyle style)
    {
        switch (kind)
        {
            case "g" or "a": foreach (var child in e.Elements()) Node(canvas, child, style); break;
            case "svg": Nested(canvas, e, style); break;
            case "use": Use(canvas, e, style); break;
            case "text": Text(canvas, e, style); break;
            case "image": if (!TextOnly || IsSvg(e.Href())) Image(canvas, e); break;
            case "rect" or "circle" or "ellipse" or "line" or "path" or "polygon" or "polyline": if (!TextOnly) Shape(canvas, e, style); break;
            default: Unsupported.Add(kind); break;
        }
    }

    void Nested(SKCanvas canvas, XElement e, SvgStyle style)
    {
        var box = SKRect.Create(e.Number("x"), e.Number("y"), e.Number("width"), e.Number("height"));
        canvas.ClipRect(box);
        canvas.Concat(Viewport(e, box));
        foreach (var child in e.Elements()) Node(canvas, child, style);
    }

    /// <summary>viewBox를 상자에 맞추는 변환</summary>
    static SKMatrix Viewport(XElement e, SKRect box)
    {
        if (SvgValue.Numbers(e.Get("viewBox")) is not [var x, var y, > 0 and var w, > 0 and var h]) return SKMatrix.CreateTranslation(box.Left, box.Top);
        float sx = box.Width / w, sy = box.Height / h, dx = 0, dy = 0;
        if (e.Get("preserveAspectRatio") != "none")
        {
            sx = sy = Math.Min(sx, sy);
            dx = (box.Width - w * sx) / 2;
            dy = (box.Height - h * sy) / 2;
        }
        return SKMatrix.CreateTranslation(box.Left + dx, box.Top + dy).PreConcat(SKMatrix.CreateScale(sx, sy)).PreConcat(SKMatrix.CreateTranslation(-x, -y));
    }

    void Use(SKCanvas canvas, XElement e, SvgStyle style)
    {
        if (e.Href() is not { Length: > 1 } href || !ids.TryGetValue(href[1..], out var target)) return;
        canvas.Translate(e.Number("x"), e.Number("y"));
        if (target.Name.LocalName == "symbol") foreach (var child in target.Elements()) Node(canvas, child, style.With(target));
        else Node(canvas, target, style);
    }

    void Clip(SKCanvas canvas, string id)
    {
        if (!ids.TryGetValue(id, out var clip)) return;
        using var all = new SKPathBuilder();
        foreach (var e in clip.Elements())
        {
            using var path = Outline(e);
            if (path is null) { Unsupported.Add("clipPath/" + e.Name.LocalName); return; }
            if (e.Get("clip-rule") == "evenodd") path.FillType = SKPathFillType.EvenOdd;
            all.AddPath(path, SvgValue.Transform(e.Get("transform")));
        }
        using var region = all.Detach();
        if (clip.Elements().Any(e => e.Get("clip-rule") == "evenodd")) region.FillType = SKPathFillType.EvenOdd;
        canvas.ClipPath(region, SKClipOperation.Intersect, antialias: true);
    }

    static void SaveLayer(SKCanvas canvas, float opacity)
    {
        using var paint = new SKPaint { Color = SKColors.Black.WithAlpha(SvgValue.Byte(opacity * 255)) };
        canvas.SaveLayer(paint);
    }

    void Mask(SKCanvas canvas, XElement mask)
    {
        using var luminance = SKColorFilter.CreateLumaColor();
        using var paint = new SKPaint { BlendMode = SKBlendMode.DstIn, ColorFilter = luminance };
        canvas.SaveLayer(paint);
        foreach (var child in mask.Elements()) Node(canvas, child, new SvgStyle());
        canvas.Restore();
    }

    /// <summary>rhwp가 그림의 회색조·흑백·밝기에 쓰는 feColorMatrix만 안다.</summary>
    SKColorFilter? Filter(string id)
    {
        if (!ids.TryGetValue(id, out var filter)) return null;
        SKColorFilter? all = null;
        foreach (var step in filter.Elements())
        {
            var values = SvgValue.Numbers(step.Get("values"));
            if (step.Name.LocalName != "feColorMatrix" || Matrix(step.Get("type") ?? "matrix", values) is not { } matrix) { Unsupported.Add("filter/" + step.Name.LocalName); continue; }
            var next = SKColorFilter.CreateColorMatrix(matrix);
            all = all is null ? next : SKColorFilter.CreateCompose(next, all);
        }
        return all;
    }

    static float[]? Matrix(string type, float[] v) => type switch
    {
        "matrix" when v.Length == 20 => v,
        "saturate" when v.Length == 1 =>
        [
            .213f + .787f * v[0], .715f - .715f * v[0], .072f - .072f * v[0], 0, 0,
            .213f - .213f * v[0], .715f + .285f * v[0], .072f - .072f * v[0], 0, 0,
            .213f - .213f * v[0], .715f - .715f * v[0], .072f + .928f * v[0], 0, 0,
            0, 0, 0, 1, 0,
        ],
        _ => null,
    };
}
