using DocConv.Core;

namespace DocConv.Imaging;

/// <summary>모서리 → 90° 회전 → 수평 → 자르기를 변환 하나로 합친 것. 재표본을 한 번만 하려고 먼저 계산만 한다.</summary>
sealed record GeometryPlan
{
    public required int Width { get; init; }
    public required int Height { get; init; }
    public required double Dpi { get; init; }
    /// <summary>원본 → 결과</summary>
    public required Homography Map { get; init; }
    /// <summary>결과 화면에서 종이가 차지하는 자리. 그 밖은 바탕색으로 채운다.</summary>
    public required Quad Page { get; init; }
    /// <summary>90° 회전과 자르기뿐이라 픽셀을 그대로 옮기면 되는지</summary>
    public required bool IsExact { get; init; }
    public int Turns { get; init; }
    public (int X, int Y) Offset { get; init; }

    public static GeometryPlan Create(RasterImage source, GeometryEdit edit)
    {
        var (width, height, dpi, map) = Base(source, edit);
        var turns = ((edit.QuarterTurns % 4) + 4) % 4;
        for (var i = 0; i < turns; i++)
        {
            map = map.Then(new Homography([0, -1, height, 1, 0, 0, 0, 0, 1]));
            (width, height) = (height, width);
        }
        var page = Quad.Rect(width, height);
        var angle = double.IsFinite(edit.Angle) ? edit.Angle % 360 : 0;
        if (angle != 0)
        {
            var (sin, cos) = Math.SinCos(angle * Math.PI / 180);
            var (w, h) = (Math.Ceiling(Math.Abs(width * cos) + Math.Abs(height * sin) - 1e-6), Math.Ceiling(Math.Abs(width * sin) + Math.Abs(height * cos) - 1e-6));
            var turn = Homography.Translate(-width / 2, -height / 2).Then(new Homography([cos, -sin, 0, sin, cos, 0, 0, 0, 1])).Then(Homography.Translate(w / 2, h / 2));
            (map, page, width, height) = (map.Then(turn), page.Map(turn.Map), w, h);
        }
        var (cx, cy, cw, ch) = (0, 0, (int)width, (int)height);
        if (edit.Crop is { } crop)
        {
            if (!double.IsFinite(crop.X + crop.Y + crop.Width + crop.Height) || crop.Width * width < 1 || crop.Height * height < 1)
                throw new ImagingException("bad-crop", "자를 영역이 너무 작습니다. 다시 잡아 주세요.");
            cx = (int)Math.Clamp(Math.Round(crop.X * width), 0, width - 1);
            cy = (int)Math.Clamp(Math.Round(crop.Y * height), 0, height - 1);
            cw = (int)Math.Clamp(Math.Round((crop.X + crop.Width) * width) - cx, 1, width - cx);
            ch = (int)Math.Clamp(Math.Round((crop.Y + crop.Height) * height) - cy, 1, height - cy);
            var shift = Homography.Translate(-cx, -cy);
            (map, page) = (map.Then(shift), page.Map(shift.Map));
        }
        return new GeometryPlan
        {
            Width = cw, Height = ch, Dpi = dpi, Map = map, Page = page, Turns = turns, Offset = (cx, cy),
            IsExact = edit.Corners is null && angle == 0,
        };
    }

    static (double Width, double Height, double Dpi, Homography Map) Base(RasterImage source, GeometryEdit edit)
    {
        if (edit.Corners is not { } corners)
        {
            var known = edit.Paper is { } sheet ? EffectiveDpi.Of(source.Width, source.Height, sheet) : source.Dpi;
            return (source.Width, source.Height, known, Homography.Identity);
        }
        var quad = Quad.FromRatio(corners, source.Width, source.Height);
        if (!quad.IsPlausible(source.Width, source.Height) && quad.Area < 64)
            throw new ImagingException("bad-corners", "모서리로 잡은 영역이 너무 작습니다. 모서리를 다시 잡아 주세요.");
        var ratio = PageAspect.SnapToPaper(PageAspect.Estimate(quad, source.Width, source.Height));
        if (edit.Paper is { } paper)
        {
            var oriented = EffectiveDpi.Orient(paper, ratio);
            ratio = oriented.Width / oriented.Height;
        }
        // 결과 화소 수를 사진에서 종이가 차지한 화소 수와 같게 둔다. 늘려서 해상도를 부풀리지 않는다.
        var height = Math.Max(1, Math.Round(Math.Sqrt(quad.Area / ratio)));
        var width = Math.Max(1, Math.Round(height * ratio));
        var dpi = edit.Paper is { } p ? EffectiveDpi.Of((int)width, (int)height, p) : 0;
        return (width, height, dpi, Homography.Flatten(quad, width, height));
    }
}
