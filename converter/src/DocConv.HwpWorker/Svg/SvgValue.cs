using System.Globalization;
using System.Text.RegularExpressions;
using System.Xml.Linq;
using SkiaSharp;

namespace DocConv.HwpWorker.Svg;

/// <summary>SVG 속성 값 읽기</summary>
internal static partial class SvgValue
{
    static readonly XName XlinkHref = XName.Get("href", "http://www.w3.org/1999/xlink");

    /// <summary>style 안의 값이 속성보다 앞선다.</summary>
    public static string? Get(this XElement e, string name)
    {
        if (e.Attribute("style") is { } style)
            foreach (var part in style.Value.Split(';'))
            {
                var colon = part.IndexOf(':');
                if (colon > 0 && part.AsSpan(0, colon).Trim().SequenceEqual(name)) return part[(colon + 1)..].Trim();
            }
        return e.Attribute(name)?.Value;
    }

    public static string? Href(this XElement e) => e.Attribute("href")?.Value ?? e.Attribute(XlinkHref)?.Value;

    public static float Number(this XElement e, string name, float missing = 0) => Length(e.Get(name)) ?? missing;

    /// <summary>px로 바꾼 길이. 백분율은 1을 기준으로 한 비율.</summary>
    public static float? Length(string? text)
    {
        if (string.IsNullOrWhiteSpace(text)) return null;
        text = text.Trim();
        var end = text.Length;
        while (end > 0 && (char.IsAsciiLetter(text[end - 1]) || text[end - 1] == '%')) end--;
        if (!float.TryParse(text.AsSpan(0, end), NumberStyles.Float, CultureInfo.InvariantCulture, out var number) || !float.IsFinite(number)) return null;
        return number * text[end..] switch { "pt" => 96f / 72, "pc" => 16, "in" => 96, "cm" => 96 / 2.54f, "mm" => 96 / 25.4f, "%" => 0.01f, _ => 1 };
    }

    public static float[] Numbers(string? text) =>
        text is null ? [] : [.. NumberPattern().Matches(text).Select(m => float.Parse(m.ValueSpan, CultureInfo.InvariantCulture))];

    /// <summary>"url(#이름)"에서 이름</summary>
    public static string? Reference(string? text) =>
        text is not null && text.StartsWith("url(", StringComparison.Ordinal) && text.IndexOf(')') is > 0 and var end ? text[4..end].Trim('#', '\'', '"', ' ') : null;

    public static SKColor Color(string text)
    {
        if (text.StartsWith("rgb", StringComparison.OrdinalIgnoreCase) && Numbers(text) is { Length: >= 3 } v)
        {
            var scale = text.Contains('%') ? 2.55f : 1;
            return new SKColor(Byte(v[0] * scale), Byte(v[1] * scale), Byte(v[2] * scale), v.Length > 3 ? Byte(v[3] * 255) : (byte)255);
        }
        if (text.StartsWith('#') && SKColor.TryParse(text, out var hex)) return hex;
        var named = System.Drawing.Color.FromName(text);
        return named.IsKnownColor ? new SKColor(named.R, named.G, named.B, named.A) : SKColors.Black;
    }

    public static byte Byte(float value) => (byte)Math.Clamp(MathF.Round(value), 0, 255);

    public static SKMatrix Transform(string? text)
    {
        var all = SKMatrix.Identity;
        if (text is null) return all;
        foreach (Match m in TransformPattern().Matches(text))
        {
            var v = Numbers(m.Groups[2].Value);
            if (v.Length == 0) continue;
            float At(int i, float missing = 0) => i < v.Length ? v[i] : missing;
            all = all.PreConcat(m.Groups[1].Value switch
            {
                "translate" => SKMatrix.CreateTranslation(v[0], At(1)),
                "scale" => SKMatrix.CreateScale(v[0], At(1, v[0])),
                "rotate" => SKMatrix.CreateRotationDegrees(v[0], At(1), At(2)),
                "skewX" => SKMatrix.CreateSkew(MathF.Tan(v[0] * MathF.PI / 180), 0),
                "skewY" => SKMatrix.CreateSkew(0, MathF.Tan(v[0] * MathF.PI / 180)),
                "matrix" when v.Length == 6 => new SKMatrix(v[0], v[2], v[4], v[1], v[3], v[5], 0, 0, 1),
                _ => SKMatrix.Identity,
            });
        }
        return all;
    }

    [GeneratedRegex(@"[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?")] private static partial Regex NumberPattern();
    [GeneratedRegex(@"(\w+)\s*\(([^)]*)\)")] private static partial Regex TransformPattern();
}
