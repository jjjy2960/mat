using DocConv.Core;

namespace DocConv.Session;

/// <summary>표시를 화면에서 고르고 옮기기 위한 대략의 상자</summary>
public static class MarkBounds
{
    /// <param name="aspect">쪽 너비 / 높이</param>
    public static RectD Of(Mark mark, double aspect) => mark switch
    {
        TextMark t => new(t.At.X, t.At.Y, TextWidth(t) / aspect, t.HeightRatio * 1.35 * t.Text.Split('\n').Length),
        ArrowMark a => CoordinateMap.Bounds(a.From, a.To),
        BoxMark b => b.Area,
        ImageMark i => i.Area,
        _ => default,
    };

    /// <summary>한글은 전각, 나머지는 반각으로 어림한 너비(쪽 높이에 대한 비율)</summary>
    static double TextWidth(TextMark t) =>
        t.Text.Split('\n').Max(line => line.Sum(c => c > 0x2E7F ? 1.0 : 0.56)) * t.HeightRatio;

    public static Mark MoveTo(Mark mark, RectD area, double aspect)
    {
        var from = Of(mark, aspect);
        double dx = area.X - from.X, dy = area.Y - from.Y;
        return mark switch
        {
            TextMark t => t with { At = new(area.X, area.Y) },
            ArrowMark a => a with { From = new(a.From.X + dx, a.From.Y + dy), To = new(a.To.X + dx, a.To.Y + dy) },
            BoxMark b => b with { Area = area },
            ImageMark i => i with { Area = area },
            _ => mark,
        };
    }
}
