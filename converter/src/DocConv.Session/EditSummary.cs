using DocConv.Core;

namespace DocConv.Session;

/// <param name="Key">PageEdits.Disabled에 쓰는 이름</param>
public sealed record EditRow(string Key, string Title, string Detail, bool Enabled);

/// <summary>"이 쪽에 적용한 편집" 목록</summary>
public static class EditSummary
{
    public const string Geometry = "geometry", Clean = "clean", Tone = "tone", Stains = "stains",
        Marks = "marks", Number = "number", Layout = "layout", Masks = "masks";

    public static IReadOnlyList<EditRow> Rows(PageEdits e)
    {
        e = CoordinateMap.ForRender(e);
        var rows = new List<EditRow>();
        void Add(string key, string title, string detail) => rows.Add(new(key, title, detail, !e.Disabled.Contains(key)));

        if (HasGeometry(e.Geometry)) Add(Geometry, "모양 바로잡기", GeometryDetail(e.Geometry));
        if (e.Clean is { } c) Add(Clean, "배경 정리", c.InvertBlueprint ? "청사진 뒤집기" : $"세기 {c.Strength}");
        if (e.Stains.Count > 0) Add(Stains, "얼룩 지우기", $"{e.Stains.Count}곳");
        if (e.Tone is { } t) Add(Tone, "색과 밝기", ToneDetail(t));
        if (e.Marks.Count > 0) Add(Marks, "글자·화살표·도장", $"{e.Marks.Count}개");
        if (e.Number is { } n) Add(Number, "쪽번호·날짜", n.Format);
        if (e.Layout is { } l) Add(Layout, "크기·여백", PaperSizes.Name(l.Paper));
        if (e.Masks.Count > 0) Add(Masks, "개인정보 가림", $"{e.Masks.Count}곳, 저장 때 확정");
        return rows;
    }

    public static bool HasGeometry(GeometryEdit g) =>
        g.Corners is not null || g.QuarterTurns % 4 != 0 || g.Angle != 0 || g.Crop is not null || g.Paper is not null;

    static string GeometryDetail(GeometryEdit g)
    {
        var parts = new List<string>();
        if (g.Corners is not null) parts.Add(g.Paper is { } p ? $"모서리 {PaperSizes.Name(p)}" : "모서리");
        if (g.QuarterTurns % 4 != 0) parts.Add($"{g.QuarterTurns % 4 * 90}° 회전");
        if (g.Angle != 0) parts.Add($"수평 {g.Angle:0.0}°");
        if (g.Crop is not null) parts.Add("자르기");
        if (parts.Count == 0 && g.Paper is { } only) parts.Add(PaperSizes.Name(only));
        return string.Join(", ", parts);
    }

    static string ToneDetail(ToneEdit t)
    {
        var parts = new List<string>();
        if (t.Color != ColorMode.Color) parts.Add(t.Color == ColorMode.Gray ? "회색" : "흑백");
        if (t.Brightness != 0) parts.Add($"밝기 {t.Brightness:+0;-0}");
        if (t.Contrast != 0) parts.Add($"대비 {t.Contrast:+0;-0}");
        if (t.Sharpen != 0) parts.Add($"선명 {t.Sharpen}");
        return parts.Count == 0 ? "그대로" : string.Join(", ", parts);
    }
}

public static class PaperSizes
{
    public static readonly IReadOnlyList<(string Name, SizeMm Size)> All =
    [
        ("A4", new(210, 297)), ("A3", new(297, 420)), ("A2", new(420, 594)), ("A1", new(594, 841)), ("A0", new(841, 1189)),
        ("B5", new(182, 257)), ("B4", new(257, 364)),
    ];

    public static string Name(SizeMm s)
    {
        foreach (var (name, size) in All)
        {
            if (Near(s.Width, size.Width) && Near(s.Height, size.Height)) return name;
            if (Near(s.Width, size.Height) && Near(s.Height, size.Width)) return $"{name} 가로";
        }
        return $"{s.Width:0}×{s.Height:0}mm";
        static bool Near(double a, double b) => Math.Abs(a - b) < 1;
    }

    public static SizeMm Landscape(SizeMm s) => s.Width >= s.Height ? s : new(s.Height, s.Width);
    public static SizeMm Portrait(SizeMm s) => s.Width <= s.Height ? s : new(s.Height, s.Width);
}
