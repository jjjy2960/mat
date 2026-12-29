using System.Text;
using System.Xml.Linq;
using DocConv.HwpWorker.Typefaces;
using SkiaSharp;

namespace DocConv.HwpWorker.Svg;

internal sealed partial class SvgPainter
{
    /// <summary>한 글꼴로 그릴 수 있는 만큼</summary>
    sealed record Piece(string Text, FontFace Face);

    /// <summary>
    /// 보이지 않는 글자(rhwp가 점을 원으로 그리고 덧붙인 것)도 PDF에는 남겨 검색되게 한다.
    /// Skia는 완전히 투명한 것은 버리므로 눈에 띄지 않을 만큼만 남긴다.
    /// </summary>
    public bool KeepHiddenText { get; set; }

    void Text(SKCanvas canvas, XElement e, SvgStyle style)
    {
        var at = new SKPoint(e.Number("x"), e.Number("y"));
        if (!e.HasElements) { Run(canvas, e, e.Value, style, ref at); return; }
        foreach (var node in e.Nodes())
        {
            if (node is XText text) Run(canvas, e, text.Value, style, ref at);
            else if (node is XElement { Name.LocalName: "tspan" } span)
            {
                at = new SKPoint(span.Number("x", at.X) + span.Number("dx"), span.Number("y", at.Y) + span.Number("dy"));
                Run(canvas, span, span.Value, style.With(span), ref at);
            }
        }
    }

    void Run(SKCanvas canvas, XElement e, string text, SvgStyle style, ref SKPoint at)
    {
        text = text.ReplaceLineEndings(" ");
        if (string.IsNullOrWhiteSpace(text) || style.FontSize <= 0) return;
        var pieces = Split(text, style);
        if (TextOnly) { foreach (var piece in pieces) piece.Face.Use(piece.Text); return; }
        if (style.Vertical) { Vertical(canvas, pieces, style, at); return; }

        var width = pieces.Sum(p => Width(p, style)) + style.LetterSpacing * text.EnumerateRunes().Count();
        var wanted = e.Number("textLength");
        var stretch = wanted > 0 && width > 0 && e.Get("lengthAdjust") == "spacingAndGlyphs" ? wanted / width : 1;
        width *= stretch;
        var x = at.X - (style.Anchor switch { "middle" => width / 2, "end" => width, _ => 0 });
        foreach (var piece in pieces)
        {
            using var font = CreateFont(piece.Face, style, stretch);
            var y = at.Y + BaselineShift(font, style);
            if (style.LetterSpacing == 0) { Glyphs(canvas, piece, font, style, x, y); x += Width(piece, style) * stretch; continue; }
            foreach (var rune in piece.Text.EnumerateRunes())
            {
                var one = piece with { Text = rune.ToString() };
                Glyphs(canvas, one, font, style, x, y);
                x += (Width(one, style) + style.LetterSpacing) * stretch;
            }
        }
        at.X = x;
    }

    /// <summary>차트 축 제목 같은 세로쓰기. 글자를 세운 채로 위에서 아래로 놓는다.</summary>
    void Vertical(SKCanvas canvas, List<Piece> pieces, SvgStyle style, SKPoint at)
    {
        var height = pieces.Sum(p => p.Text.EnumerateRunes().Count()) * style.FontSize;
        var y = at.Y - (style.Anchor switch { "middle" => height / 2, "end" => height, _ => 0 });
        foreach (var piece in pieces)
        {
            using var font = CreateFont(piece.Face, style, 1);
            foreach (var rune in piece.Text.EnumerateRunes())
            {
                var one = piece with { Text = rune.ToString() };
                Glyphs(canvas, one, font, style, at.X - Width(one, style) / 2, y + style.FontSize * .85f);
                y += style.FontSize;
            }
        }
    }

    List<Piece> Split(string text, SvgStyle style)
    {
        var first = fonts.Pick(style.FontFamily, style.Bold);
        if (IsOldHangul(text)) return [new Piece(text, fonts.ForOldHangul(first))];
        List<Piece> pieces = [];
        foreach (var rune in text.EnumerateRunes())
        {
            var face = first;
            if (!first.Has(rune.Value) && !Rune.IsControl(rune) && !Rune.IsWhiteSpace(rune))
            {
                if (fonts.For(rune.Value) is { } other) face = other;
                else MissingGlyphs.Add(rune.Value);
            }
            if (pieces is [.., var last] && last.Face == face) pieces[^1] = last with { Text = last.Text + rune };
            else pieces.Add(new Piece(rune.ToString(), face));
        }
        return pieces;
    }

    /// <summary>첫가끝 자모. 모아 그리는 기능이 있는 글꼴과 HarfBuzz가 필요하다.</summary>
    static bool IsOldHangul(string text) => text.Any(c => c is >= '\u1100' and <= '\u11FF' or >= '\uA960' and <= '\uA97F' or >= '\uD7B0' and <= '\uD7FF');

    static SKFont CreateFont(FontFace face, SvgStyle style, float stretch) => new(face.Typeface, style.FontSize)
    {
        Subpixel = true, LinearMetrics = true, Hinting = SKFontHinting.None, Edging = SKFontEdging.Antialias,
        ScaleX = stretch, SkewX = -MathF.Tan(style.Slant * MathF.PI / 180),
    };

    static float Width(Piece piece, SvgStyle style)
    {
        if (IsOldHangul(piece.Text)) return piece.Face.Shape(piece.Text, style.FontSize).Advances.Sum();
        using var font = CreateFont(piece.Face, style, 1);
        return font.MeasureText(piece.Text);
    }

    static float BaselineShift(SKFont font, SvgStyle style) => style.Baseline switch
    {
        "central" or "middle" => style.FontSize * .35f,
        "hanging" or "text-before-edge" => -font.Metrics.Ascent,
        "text-after-edge" or "ideographic" => -font.Metrics.Descent,
        _ => 0,
    };

    void Glyphs(SKCanvas canvas, Piece piece, SKFont font, SvgStyle style, float x, float y)
    {
        var bounds = SKRect.Create(x, y - style.FontSize, style.FontSize, style.FontSize);
        using var fill = FillPaint(style, bounds);
        if (fill is not null)
        {
            if (fill.Color.Alpha == 0 && KeepHiddenText) fill.Color = fill.Color.WithAlpha(1);
            using var blob = IsOldHangul(piece.Text) ? Shaped(piece, font) : null;
            if (blob is not null) canvas.DrawText(blob, x, y, fill);
            else canvas.DrawText(piece.Text, x, y, SKTextAlign.Left, font, fill);
        }
        // 굵은 글꼴이 없으면 테두리를 둘러 흉내 낸다. 글자로 두 번 그리면 PDF에서 글자가 두 번 뽑히므로 윤곽선만 긋는다.
        if (style.Bold && !piece.Face.Bold && fill is { Color.Alpha: > 1 })
        {
            fill.IsStroke = true;
            fill.StrokeWidth = style.FontSize / 32;
            Contour(canvas, piece, font, x, y, fill);
        }
        using var stroke = StrokePaint(style, bounds);
        if (stroke is not null) Contour(canvas, piece, font, x, y, stroke);
    }

    static void Contour(SKCanvas canvas, Piece piece, SKFont font, float x, float y, SKPaint paint)
    {
        // 모아 그린 옛한글은 글자마다의 윤곽선을 얻는 쉬운 길이 없다. 드물어 테두리를 생략한다.
        if (IsOldHangul(piece.Text)) return;
        using var path = font.GetTextPath(piece.Text, new SKPoint(x, y));
        if (path is not null) canvas.DrawPath(path, paint);
    }

    /// <summary>모아 그린 글리프에 원래 글자를 달아 PDF에서 검색되게 한다.</summary>
    static SKTextBlob? Shaped(Piece piece, SKFont font)
    {
        var (glyphs, clusters, advances) = piece.Face.Shape(piece.Text, font.Size);
        if (glyphs.Length == 0) return null;
        var utf8 = Encoding.UTF8.GetBytes(piece.Text);
        using var builder = new SKTextBlobBuilder();
        var run = builder.AllocateHorizontalTextRun(font, glyphs.Length, 0, utf8.Length);
        run.SetGlyphs(glyphs);
        var positions = new float[advances.Length];
        for (var i = 1; i < advances.Length; i++) positions[i] = positions[i - 1] + advances[i - 1] * font.ScaleX;
        run.SetPositions(positions);
        run.SetText(utf8);
        run.SetClusters(clusters);
        return builder.Build();
    }
}
