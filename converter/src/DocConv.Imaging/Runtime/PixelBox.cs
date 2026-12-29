using DocConv.Core;

namespace DocConv.Imaging;

/// <summary>이미지 안으로 자른 픽셀 네모. Right·Bottom은 포함하지 않는다.</summary>
readonly record struct PixelBox(int Left, int Top, int Right, int Bottom)
{
    public int Width => Right - Left;
    public int Height => Bottom - Top;
    public bool IsEmpty => Width <= 0 || Height <= 0;

    /// <summary>0~1 좌표를 바깥쪽으로 올림해, 조금이라도 걸친 픽셀까지 담는다(가리기에서 획이 남지 않게).</summary>
    public static PixelBox From(RectD r, int width, int height)
    {
        if (!double.IsFinite(r.X + r.Y + r.Width + r.Height)) throw new ImagingException("bad-area", "영역 값이 올바르지 않습니다.");
        var (x0, x1) = (Math.Min(r.X, r.X + r.Width), Math.Max(r.X, r.X + r.Width));
        var (y0, y1) = (Math.Min(r.Y, r.Y + r.Height), Math.Max(r.Y, r.Y + r.Height));
        static int Low(double v, int size) => (int)Math.Clamp(Math.Floor(v * size + 1e-6), 0, size);
        static int High(double v, int size) => (int)Math.Clamp(Math.Ceiling(v * size - 1e-6), 0, size);
        return new PixelBox(Low(x0, width), Low(y0, height), High(x1, width), High(y1, height));
    }
}
