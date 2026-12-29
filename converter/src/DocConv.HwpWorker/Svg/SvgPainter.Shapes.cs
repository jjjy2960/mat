using System.Xml.Linq;
using SkiaSharp;

namespace DocConv.HwpWorker.Svg;

internal sealed partial class SvgPainter
{
    void Shape(SKCanvas canvas, XElement e, SvgStyle style)
    {
        using var path = Outline(e);
        if (path is null) return;
        if (style.EvenOdd) path.FillType = SKPathFillType.EvenOdd;
        if (e.Name.LocalName != "line")
        {
            using var fill = FillPaint(style, path.Bounds);
            if (fill is not null) canvas.DrawPath(path, fill);
        }
        using var stroke = StrokePaint(style, path.Bounds);
        if (stroke is not null) canvas.DrawPath(path, stroke);
        Marker(canvas, e.Get("marker-start"), path, style, atEnd: false);
        Marker(canvas, e.Get("marker-end"), path, style, atEnd: true);
    }

    static SKPath? Outline(XElement e)
    {
        using var path = new SKPathBuilder();
        switch (e.Name.LocalName)
        {
            case "path": return e.Get("d") is { } d ? SKPath.ParseSvgPathData(d) : null;
            case "polygon" or "polyline":
                var v = SvgValue.Numbers(e.Get("points"));
                if (v.Length < 4) return null;
                path.AddPoly([.. Enumerable.Range(0, v.Length / 2).Select(i => new SKPoint(v[2 * i], v[2 * i + 1]))], e.Name.LocalName == "polygon");
                break;
            case "line":
                path.MoveTo(e.Number("x1"), e.Number("y1"));
                path.LineTo(e.Number("x2"), e.Number("y2"));
                break;
            case "circle" or "ellipse":
                float rx = e.Number("r", e.Number("rx")), ry = e.Number("r", e.Number("ry", rx));
                if (rx <= 0 || ry <= 0) return null;
                path.AddOval(SKRect.Create(e.Number("cx") - rx, e.Number("cy") - ry, 2 * rx, 2 * ry));
                break;
            case "rect":
                float w = e.Number("width"), h = e.Number("height"), x = e.Number("rx", e.Number("ry")), y = e.Number("ry", x);
                if (w <= 0 || h <= 0) return null;
                var box = SKRect.Create(e.Number("x"), e.Number("y"), w, h);
                if (x > 0 && y > 0) path.AddRoundRect(box, Math.Min(x, w / 2), Math.Min(y, h / 2));
                else path.AddRect(box);
                break;
            default: return null;
        }
        return path.Detach();
    }

    SKPaint? FillPaint(SvgStyle style, SKRect bounds) => Paint(style.Fill, style.FillOpacity, bounds);

    SKPaint? StrokePaint(SvgStyle style, SKRect bounds)
    {
        if (style.StrokeWidth <= 0 || Paint(style.Stroke, style.StrokeOpacity, bounds) is not { } paint) return null;
        paint.IsStroke = true;
        paint.StrokeWidth = style.StrokeWidth;
        paint.StrokeMiter = style.MiterLimit;
        paint.StrokeCap = style.LineCap switch { "round" => SKStrokeCap.Round, "square" => SKStrokeCap.Square, _ => SKStrokeCap.Butt };
        paint.StrokeJoin = style.LineJoin switch { "round" => SKStrokeJoin.Round, "bevel" => SKStrokeJoin.Bevel, _ => SKStrokeJoin.Miter };
        if (SvgValue.Numbers(style.Dash) is { Length: > 0 } dash && dash.Sum() > 0 && dash.All(d => d >= 0))
            paint.PathEffect = SKPathEffect.CreateDash(dash.Length % 2 == 0 ? dash : [.. dash, .. dash], style.DashOffset);
        return paint;
    }

    SKPaint? Paint(string value, float opacity, SKRect bounds)
    {
        if (value.Length == 0 || value is "none" or "transparent") return null;
        var paint = new SKPaint { IsAntialias = true };
        var alpha = Math.Clamp(opacity, 0, 1);
        if (SvgValue.Reference(value) is { } id)
        {
            if (!ids.TryGetValue(id, out var server) || Shader(server, bounds) is not { } shader) { paint.Dispose(); return null; }
            paint.Shader = shader;
            paint.Color = SKColors.Black.WithAlpha(SvgValue.Byte(alpha * 255));
            return paint;
        }
        var color = SvgValue.Color(value == "currentColor" ? "black" : value);
        paint.Color = color.WithAlpha(SvgValue.Byte(color.Alpha * alpha));
        return paint;
    }

    SKShader? Shader(XElement e, SKRect bounds)
    {
        if (e.Name.LocalName == "pattern") return Pattern(e);
        var source = e;
        while (!source.Elements().Any() && source.Href() is { Length: > 1 } href && ids.TryGetValue(href[1..], out var next) && next != e) source = next;
        var stops = source.Elements().Where(s => s.Name.LocalName == "stop").ToArray();
        if (stops.Length == 0) return null;
        var colors = Array.ConvertAll(stops, s =>
        {
            var color = SvgValue.Color(s.Get("stop-color") ?? "black");
            return color.WithAlpha(SvgValue.Byte(color.Alpha * s.Number("stop-opacity", 1)));
        });
        var offsets = Array.ConvertAll(stops, s => Math.Clamp(s.Number("offset"), 0, 1));

        var matrix = e.Get("gradientUnits") == "userSpaceOnUse"
            ? SKMatrix.Identity
            : SKMatrix.CreateTranslation(bounds.Left, bounds.Top).PreConcat(SKMatrix.CreateScale(bounds.Width, bounds.Height));
        matrix = matrix.PreConcat(SvgValue.Transform(e.Get("gradientTransform")));
        var tile = e.Get("spreadMethod") switch { "repeat" => SKShaderTileMode.Repeat, "reflect" => SKShaderTileMode.Mirror, _ => SKShaderTileMode.Clamp };
        if (e.Name.LocalName == "linearGradient")
            return SKShader.CreateLinearGradient(new(e.Number("x1"), e.Number("y1")), new(e.Number("x2", 1), e.Number("y2")), colors, offsets, tile, matrix);
        float cx = e.Number("cx", .5f), cy = e.Number("cy", .5f), r = e.Number("r", .5f);
        var focus = new SKPoint(e.Number("fx", cx), e.Number("fy", cy));
        return SKShader.CreateTwoPointConicalGradient(focus, 0, new(cx, cy), r, colors, offsets, tile, matrix);
    }

    SKShader? Pattern(XElement e)
    {
        var tile = SKRect.Create(e.Number("x"), e.Number("y"), e.Number("width"), e.Number("height"));
        if (tile.Width <= 0 || tile.Height <= 0) return null;
        using var recorder = new SKPictureRecorder();
        var canvas = recorder.BeginRecording(tile);
        var style = new SvgStyle().With(e);
        foreach (var child in e.Elements()) Node(canvas, child, style);
        using var picture = recorder.EndRecording();
        return picture.ToShader(SKShaderTileMode.Repeat, SKShaderTileMode.Repeat, SKFilterMode.Linear, SvgValue.Transform(e.Get("patternTransform")), tile);
    }

    /// <summary>선 끝의 화살표</summary>
    void Marker(SKCanvas canvas, string? value, SKPath path, SvgStyle style, bool atEnd)
    {
        if (SvgValue.Reference(value) is not { } id || !ids.TryGetValue(id, out var marker)) return;
        using var measure = new SKPathMeasure(path);
        if (!measure.GetPositionAndTangent(atEnd ? measure.Length : 0, out var at, out var direction)) return;

        var angle = MathF.Atan2(direction.Y, direction.X) * 180 / MathF.PI;
        if (marker.Get("orient") is { } orient && orient != "auto") angle = orient == "auto-start-reverse" ? angle + (atEnd ? 0 : 180) : SvgValue.Length(orient) ?? 0;
        var scale = marker.Get("markerUnits") == "userSpaceOnUse" ? 1 : style.StrokeWidth;
        float w = marker.Number("markerWidth", 3), h = marker.Number("markerHeight", 3);
        if (SvgValue.Numbers(marker.Get("viewBox")) is [_, _, > 0 and var vw, > 0 and var vh]) scale *= Math.Min(w / vw, h / vh);

        var saved = canvas.Save();
        canvas.Translate(at.X, at.Y);
        canvas.RotateDegrees(angle);
        canvas.Scale(scale);
        canvas.Translate(-marker.Number("refX"), -marker.Number("refY"));
        var own = new SvgStyle().With(marker);
        foreach (var child in marker.Elements()) Node(canvas, child, own);
        canvas.RestoreToCount(saved);
    }
}
