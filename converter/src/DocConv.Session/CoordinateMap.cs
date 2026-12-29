using DocConv.Core;

namespace DocConv.Session;

/// <summary>
/// 돌리거나 자를 때 얼룩·표시·가림 위치를 함께 옮긴다.
/// 옮기지 않으면 가린 자리가 어긋나 개인정보가 드러난다.
/// </summary>
public static class CoordinateMap
{
    public static PointD TurnRight(PointD p) => new(1 - p.Y, p.X);

    public static RectD TurnRight(RectD r) => new(1 - r.Y - r.Height, r.X, r.Height, r.Width);

    public static PageEdits TurnRight(PageEdits e)
    {
        e = DropDisabledShape(e);
        return e with
        {
            Geometry = e.Geometry with
            {
                QuarterTurns = (e.Geometry.QuarterTurns + 1) % 4,
                Crop = e.Geometry.Crop is { } c ? TurnRight(c) : null,
            },
            Stains = [.. e.Stains.Select(TurnRight)],
            Marks = [.. e.Marks.Select(TurnRight)],
            Masks = [.. e.Masks.Select(m => m with { Area = TurnRight(m.Area) })],
        };
    }

    /// <summary>
    /// 모양 바로잡기를 꺼 둔 쪽을 돌리거나 자르면, 꺼 둔 값을 버리고 새로 시작한다.
    /// 끈 채로 두면 그림은 그대로인데 가린 자리만 옮겨져 가린 내용이 드러난다. 되돌리기로 돌아갈 수 있다.
    /// </summary>
    static PageEdits DropDisabledShape(PageEdits e) => !e.Disabled.Contains(EditSummary.Geometry) ? e
        : e with { Geometry = new(), Disabled = [.. e.Disabled.Where(k => k != EditSummary.Geometry)] };

    public static PageEdits TurnLeft(PageEdits e) => TurnRight(TurnRight(TurnRight(e)));

    static Mark TurnRight(Mark mark) => mark switch
    {
        TextMark t => t with { At = TurnRight(t.At) },
        ArrowMark a => a with { From = TurnRight(a.From), To = TurnRight(a.To) },
        BoxMark b => b with { Area = TurnRight(b.Area) },
        ImageMark i => i with { Area = TurnRight(i.Area) },
        _ => throw new NotSupportedException(mark.GetType().Name),
    };

    /// <summary>
    /// 자르기를 바꾸고 위치를 새 화면에 맞춘다. 화면 밖으로 나간 것도 0~1을 벗어난 값으로 보관한다.
    /// 여기서 지우면 자르기를 풀었을 때 가렸던 내용이 드러난다. 그릴 때는 <see cref="ForRender"/>를 쓴다.
    /// </summary>
    public static PageEdits Crop(PageEdits e, RectD? crop)
    {
        e = DropDisabledShape(e);
        var from = e.Geometry.Crop ?? Full;
        var to = crop ?? Full;
        PointD P(PointD p) => new(
            (from.X + p.X * from.Width - to.X) / to.Width,
            (from.Y + p.Y * from.Height - to.Y) / to.Height);
        RectD R(RectD r)
        {
            var a = P(new(r.X, r.Y));
            var b = P(new(r.X + r.Width, r.Y + r.Height));
            return new(a.X, a.Y, b.X - a.X, b.Y - a.Y);
        }

        return e with
        {
            Geometry = e.Geometry with { Crop = crop },
            Stains = [.. e.Stains.Select(R)],
            Masks = [.. e.Masks.Select(m => m with { Area = R(m.Area) })],
            Marks = [.. e.Marks.Select(m => (Mark)(m switch
            {
                TextMark t => t with { At = P(t.At), HeightRatio = t.HeightRatio * from.Height / to.Height },
                ArrowMark a => a with { From = P(a.From), To = P(a.To) },
                BoxMark b => b with { Area = R(b.Area) },
                ImageMark i => i with { Area = R(i.Area) },
                _ => throw new NotSupportedException(m.GetType().Name),
            }))],
        };
    }

    /// <summary>그리기·검사용. 화면에 보이는 것만 남기고 얼룩·가림은 화면 안으로 자른다.</summary>
    public static PageEdits ForRender(PageEdits e) => e with
    {
        Stains = [.. e.Stains.Select(Clip).OfType<RectD>()],
        Masks = [.. e.Masks.Select(m => (m, area: Clip(m.Area))).Where(x => x.area is not null).Select(x => x.m with { Area = x.area!.Value })],
        Marks = [.. e.Marks.Where(IsVisible)],
    };

    public static readonly RectD Full = new(0, 0, 1, 1);

    /// <summary>화면 안쪽만 남긴다. 남는 것이 없으면 null.</summary>
    public static RectD? Clip(RectD r)
    {
        double x0 = Math.Clamp(r.X, 0, 1), y0 = Math.Clamp(r.Y, 0, 1);
        double x1 = Math.Clamp(r.X + r.Width, 0, 1), y1 = Math.Clamp(r.Y + r.Height, 0, 1);
        return x1 - x0 > 1e-9 && y1 - y0 > 1e-9 ? new(x0, y0, x1 - x0, y1 - y0) : null;
    }

    static bool IsVisible(Mark mark) => mark switch
    {
        TextMark t => t.At is { X: >= 0 and <= 1, Y: >= 0 and <= 1 },
        // 똑바른 화살표는 폭이나 높이가 0이라 조금 넓혀서 본다
        ArrowMark a => Bounds(a.From, a.To) is var b && Clip(new(b.X - 1e-6, b.Y - 1e-6, b.Width + 2e-6, b.Height + 2e-6)) is not null,
        BoxMark b => Clip(b.Area) is not null,
        ImageMark i => Clip(i.Area) is not null,
        _ => true,
    };

    public static RectD Bounds(PointD a, PointD b) =>
        new(Math.Min(a.X, b.X), Math.Min(a.Y, b.Y), Math.Abs(a.X - b.X), Math.Abs(a.Y - b.Y));
}
