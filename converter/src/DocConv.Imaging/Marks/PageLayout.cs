using DocConv.Core;

namespace DocConv.Imaging;

/// <summary>용지 가운데에 비율을 지켜 놓는다. 픽셀은 그대로 옮기고 용지 쪽 픽셀 수를 맞추므로 흐려지지 않는다.</summary>
sealed record PageLayout(int Width, int Height, int Left, int Top, double Dpi)
{
    const int Longest = 30_000;

    public static PageLayout Create(int width, int height, LayoutEdit edit)
    {
        var (pw, ph) = (edit.Paper.Width, edit.Paper.Height);
        var margin = Math.Clamp(edit.MarginMm, 0, Math.Min(pw, ph) * 0.45);
        if (!(pw > 0 && ph > 0)) throw new ImagingException("bad-paper", "용지 크기가 올바르지 않습니다.");
        var perMm = Math.Max(width / (pw - 2 * margin), height / (ph - 2 * margin));
        var (w, h) = (Math.Max(width, (int)Math.Round(pw * perMm)), Math.Max(height, (int)Math.Round(ph * perMm)));
        if (Math.Max(w, h) > Longest || (long)w * h > MagickSetup.MaxPixels)
            throw new ImagingException("image-too-large", "이미지가 너무 길쭉해 이 용지에 놓을 수 없습니다. 자르거나 다른 용지를 골라 주세요.");
        return new PageLayout(w, h, (w - width) / 2, (h - height) / 2, perMm * 25.4);
    }

    public RasterImage Place(RasterImage image)
    {
        var result = new byte[(long)Width * Height * 3];
        Array.Fill(result, (byte)255);
        for (var y = 0; y < image.Height; y++)
            Buffer.BlockCopy(image.Bgr, y * image.Width * 3, result, ((y + Top) * Width + Left) * 3, image.Width * 3);
        return new RasterImage(Width, Height, result, Dpi);
    }
}
