using System.Xml.Linq;

namespace DocConv.HwpWorker.Svg;

/// <summary>부모에게서 물려받는 그리기 속성</summary>
internal sealed record SvgStyle
{
    public string Fill { get; init; } = "#000000";
    public float FillOpacity { get; init; } = 1;
    public string Stroke { get; init; } = "none";
    public float StrokeOpacity { get; init; } = 1;
    public float StrokeWidth { get; init; } = 1;
    public string? Dash { get; init; }
    public float DashOffset { get; init; }
    public string LineCap { get; init; } = "butt";
    public string LineJoin { get; init; } = "miter";
    public float MiterLimit { get; init; } = 4;
    public bool EvenOdd { get; init; }
    public string FontFamily { get; init; } = "sans-serif";
    public float FontSize { get; init; } = 16;
    public bool Bold { get; init; }
    /// <summary>기울임 각도(도)</summary>
    public float Slant { get; init; }
    public string Anchor { get; init; } = "start";
    public string Baseline { get; init; } = "auto";
    public float LetterSpacing { get; init; }
    public bool Vertical { get; init; }

    static readonly HashSet<string> Known =
    [
        "style", "fill", "fill-opacity", "stroke", "stroke-opacity", "stroke-width", "stroke-dasharray", "stroke-dashoffset", "stroke-linecap", "stroke-linejoin",
        "stroke-miterlimit", "fill-rule", "font-family", "font-size", "font-weight", "font-style", "text-anchor", "dominant-baseline", "letter-spacing", "writing-mode",
    ];

    public SvgStyle With(XElement e)
    {
        if (!e.Attributes().Any(a => Known.Contains(a.Name.LocalName))) return this;
        string Text(string name, string inherited) => e.Get(name) is { } v and not "inherit" ? v.Trim() : inherited;
        float Number(string name, float inherited) => SvgValue.Length(e.Get(name)) ?? inherited;
        return new SvgStyle
        {
            Fill = Text("fill", Fill),
            FillOpacity = Number("fill-opacity", FillOpacity),
            Stroke = Text("stroke", Stroke),
            StrokeOpacity = Number("stroke-opacity", StrokeOpacity),
            StrokeWidth = Number("stroke-width", StrokeWidth),
            Dash = Text("stroke-dasharray", Dash ?? "none") is var dash and not "none" ? dash : null,
            DashOffset = Number("stroke-dashoffset", DashOffset),
            LineCap = Text("stroke-linecap", LineCap),
            LineJoin = Text("stroke-linejoin", LineJoin),
            MiterLimit = Number("stroke-miterlimit", MiterLimit),
            EvenOdd = Text("fill-rule", EvenOdd ? "evenodd" : "") == "evenodd",
            FontFamily = Text("font-family", FontFamily),
            FontSize = Number("font-size", FontSize),
            Bold = Text("font-weight", "") switch { "" => Bold, "bold" or "bolder" => true, var w => int.TryParse(w, out var n) && n >= 600 },
            Slant = Text("font-style", "") switch { "" => Slant, "normal" => 0, var s => SvgValue.Numbers(s) is [var angle, ..] ? angle : 14 },
            Anchor = Text("text-anchor", Anchor),
            Baseline = Text("dominant-baseline", Baseline),
            LetterSpacing = Number("letter-spacing", LetterSpacing),
            Vertical = Text("writing-mode", Vertical ? "vertical-rl" : "") is "vertical-rl" or "vertical-lr" or "tb",
        };
    }
}
