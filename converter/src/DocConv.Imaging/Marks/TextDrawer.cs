using System.Globalization;
using DocConv.Core;
using ImageMagick;
using ImageMagick.Drawing;

namespace DocConv.Imaging;

/// <summary>글자를 투명 바탕에 그려 진하기만 얻은 뒤 이미지에 입힌다.</summary>
static class TextDrawer
{
    /// <summary>글자를 그렸을 때의 픽셀 크기</summary>
    public static (int Width, int Height) Measure(string text, double size)
    {
        MagickSetup.Ensure();
        var m = Pen(size).FontTypeMetrics(text) ?? throw new ImagingException("text-failed", "글자를 그리지 못했습니다.");
        return ((int)Math.Ceiling(m.TextWidth) + 4, (int)Math.Ceiling(m.TextHeight) + 2);
    }

    /// <summary>글자 상자의 왼쪽 위를 (left, top)에 둔다. 화면 밖은 잘린다.</summary>
    public static void Draw(RasterImage image, byte[] target, string text, double size, string color, int left, int top)
    {
        if (string.IsNullOrWhiteSpace(text)) return;
        var (b, g, r) = Colors.Parse(color);
        var (width, height) = Measure(text, size);
        width = Math.Min(width, image.Width * 2);
        height = Math.Min(height, image.Height * 2);
        var cover = Cover(text, size, width, height);
        for (var y = Math.Max(0, -top); y < height && y + top < image.Height; y++)
            for (var x = Math.Max(0, -left); x < width && x + left < image.Width; x++)
                Colors.Blend(target, ((y + top) * image.Width + x + left) * 3, b, g, r, cover[y * width + x]);
    }

    static byte[] Cover(string text, double size, int width, int height)
    {
        using var patch = new MagickImage(MagickColors.Black, (uint)width, (uint)height);
        var pen = Pen(size);
        var ascent = pen.FontTypeMetrics(text)?.Ascent ?? size * 0.8;
        patch.Draw(pen.FillColor(MagickColors.White).Text(2, ascent, text));
        using var pixels = patch.GetPixelsUnsafe();
        return pixels.ToByteArray("R") ?? throw new ImagingException("text-failed", "글자를 그리지 못했습니다.");
    }

    static IDrawables<ushort> Pen(double size) => new Drawables().Density(72).Font(FontStore.Find()).FontPointSize(Math.Max(1, size));
}

static class Colors
{
    /// <summary>#RRGGBB</summary>
    public static (byte B, byte G, byte R) Parse(string color)
    {
        var hex = color.AsSpan().TrimStart('#');
        if (hex.Length != 6 || !int.TryParse(hex, NumberStyles.HexNumber, CultureInfo.InvariantCulture, out var v))
            throw new ImagingException("bad-color", $"색 값이 올바르지 않습니다: {color}");
        return ((byte)v, (byte)(v >> 8), (byte)(v >> 16));
    }

    public static void Blend(byte[] bgr, int at, byte b, byte g, byte r, int cover)
    {
        if (cover == 0) return;
        bgr[at] = (byte)((bgr[at] * (255 - cover) + b * cover + 127) / 255);
        bgr[at + 1] = (byte)((bgr[at + 1] * (255 - cover) + g * cover + 127) / 255);
        bgr[at + 2] = (byte)((bgr[at + 2] * (255 - cover) + r * cover + 127) / 255);
    }
}
