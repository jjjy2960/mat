using DocConv.Core;
using OpenCvSharp;

namespace DocConv.Imaging;

/// <summary>화살표와 상자. 두께는 쪽의 긴 변에 대한 비율.</summary>
static class ShapeDrawer
{
    const int Shift = 4;

    public static void Arrow(RasterImage image, byte[] target, ArrowMark mark)
    {
        ImagingRuntime.RequireOpenCv();
        var (x0, y0, x1, y1) = (mark.From.X * image.Width, mark.From.Y * image.Height, mark.To.X * image.Width, mark.To.Y * image.Height);
        var length = Math.Sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0));
        if (length < 1) return;
        var (dx, dy) = ((x1 - x0) / length, (y1 - y0) / length);
        var thickness = Thickness(image, mark.WidthRatio);
        var head = Math.Min(length * 0.6, thickness * 5.0 + 4);
        var half = head * 0.42;
        var (bx, by) = (x1 - dx * head, y1 - dy * head);
        using var canvas = Pixels.AsMat(target, image.Width, image.Height);
        var color = ToScalar(mark.Color);
        // 몸통이 화살촉 밖으로 나오지 않게 촉의 안쪽에서 멈춘다.
        Cv2.Line(canvas, At(x0, y0), At(bx + dx * head * 0.2, by + dy * head * 0.2), color, thickness, LineTypes.AntiAlias, Shift);
        Cv2.FillConvexPoly(canvas, [At(x1, y1), At(bx - dy * half, by + dx * half), At(bx + dy * half, by - dx * half)], color, LineTypes.AntiAlias, Shift);
    }

    public static void Box(RasterImage image, byte[] target, BoxMark mark)
    {
        ImagingRuntime.RequireOpenCv();
        var a = PixelBox.From(mark.Area, image.Width, image.Height);
        if (a.IsEmpty) return;
        using var canvas = Pixels.AsMat(target, image.Width, image.Height);
        Cv2.Rectangle(canvas, new Point(a.Left, a.Top), new Point(a.Right - 1, a.Bottom - 1), ToScalar(mark.Color), Thickness(image, mark.WidthRatio));
    }

    static int Thickness(RasterImage image, double ratio) => (int)Math.Clamp(Math.Round(ratio * Math.Max(image.Width, image.Height)), 1, 255);

    static Point At(double x, double y) => new(Fixed(x), Fixed(y));
    static int Fixed(double v) => (int)Math.Round((Math.Clamp(v, -20000, 60000) - 0.5) * (1 << Shift));

    static Scalar ToScalar(string color)
    {
        var (b, g, r) = Colors.Parse(color);
        return new Scalar(b, g, r);
    }
}
