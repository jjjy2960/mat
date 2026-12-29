using DocConv.Core;
using ImageMagick;

namespace DocConv.Imaging;

/// <summary>
/// 사용자가 고른 자기 서명·도장 이미지. 비율을 지켜 칸 가운데에 넣는다.
/// 투명 바탕이면 그대로 얹고, 투명이 없으면(흰 종이에 찍어 스캔한 것) 곱해서 흰 바탕이 글자를 가리지 않게 한다.
/// </summary>
static class StampDrawer
{
    public static void Draw(RasterImage image, byte[] target, ImageMark mark)
    {
        var box = PixelBox.From(mark.Area, image.Width, image.Height);
        if (box.IsEmpty) return;
        using var stamp = Load(mark.ImagePath);
        var scale = Math.Min((double)box.Width / stamp.Width, (double)box.Height / stamp.Height);
        var (w, h) = ((int)Math.Max(1, Math.Round(stamp.Width * scale)), (int)Math.Max(1, Math.Round(stamp.Height * scale)));
        stamp.Resize(new MagickGeometry((uint)w, (uint)h) { IgnoreAspectRatio = true });
        var alpha = stamp.HasAlpha;
        using var pixels = stamp.GetPixelsUnsafe();
        var rgba = pixels.ToByteArray(PixelMapping.RGBA) ?? throw new ImagingException("cannot-read", "도장·서명 이미지를 읽지 못했습니다.");
        var (left, top) = (box.Left + (box.Width - w) / 2, box.Top + (box.Height - h) / 2);
        for (var y = 0; y < h; y++)
            for (var x = 0; x < w; x++)
            {
                var (s, d) = ((y * w + x) * 4, ((y + top) * image.Width + x + left) * 3);
                if (alpha) Colors.Blend(target, d, rgba[s + 2], rgba[s + 1], rgba[s], rgba[s + 3]);
                else
                    for (var c = 0; c < 3; c++) target[d + c] = (byte)(target[d + c] * rgba[s + 2 - c] / 255);
            }
    }

    static MagickImage Load(string path)
    {
        if (!File.Exists(path)) throw new ImagingException("stamp-missing", "도장·서명 이미지 파일을 찾을 수 없습니다.");
        using var reader = new ImageReader(path);
        return reader.ReadWithAlpha();
    }
}
