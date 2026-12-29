using DocConv.Core;
using OpenCvSharp;

namespace DocConv.Imaging;

/// <summary>빈 쪽 제안. 스캐너의 검은 테두리와 펀치 구멍을 빼고, 잡티보다 큰 것이 하나라도 있으면 빈 쪽이 아니다.</summary>
static class BlankFinder
{
    /// <summary>A4 긴 변이 이 정도가 되게 맞춰 본다(약 200dpi)</summary>
    const int WorkSize = 2339;
    const double PerMm = WorkSize / 297.0;

    public static bool LooksBlank(RasterImage image)
    {
        ImagingRuntime.RequireOpenCv();
        using var full = image.AsMat();
        var (page, _) = Pixels.Reduce(full, WorkSize);
        using var trash = new ResourcesTracker();
        trash.T(page);
        var gray = trash.NewMat();
        Cv2.CvtColor(page, gray, ColorConversionCodes.BGR2GRAY);

        var paper = Percentile(gray, 0.8);
        var ignore = trash.T(Border(gray, paper * 0.45));
        Holes(gray, ignore, paper * 0.5);
        var visible = trash.NewMat();
        Cv2.BitwiseNot(ignore, visible);
        if (Cv2.CountNonZero(visible) == 0) return true;
        page.SetTo(Pixels.Median(page, visible) ?? Scalar.All(255), ignore);

        var ink = trash.T(Ink(page));
        var near = trash.T(Cv2.GetStructuringElement(MorphShapes.Rect, new Size(9, 9)));
        Cv2.Dilate(ignore, ignore, near);
        ink.SetTo(Scalar.All(0), ignore);
        using var labels = new Mat();
        using var stats = new Mat();
        using var centers = new Mat();
        var count = Cv2.ConnectedComponentsWithStats(ink, labels, stats, centers);
        for (var i = 1; i < count; i++)
            if (Math.Max(stats.At<int>(i, 2), stats.At<int>(i, 3)) >= 9 && stats.At<int>(i, 4) >= 14) return false;
        return true;
    }

    /// <summary>둘레보다 어둡거나 색이 있는 픽셀</summary>
    static Mat Ink(Mat page)
    {
        using var trash = new ResourcesTracker();
        var lab = trash.NewMat();
        Cv2.CvtColor(page, lab, ColorConversionCodes.BGR2Lab);
        Cv2.Split(lab, out var c);
        foreach (var m in c) trash.T(m);
        var gray = trash.NewMat();
        Cv2.CvtColor(page, gray, ColorConversionCodes.BGR2GRAY);

        var (small, wide, soft, dark) = (trash.NewMat(), trash.NewMat(), trash.NewMat(), trash.NewMat());
        Cv2.Resize(gray, small, new Size(Math.Max(1, gray.Width / 8), Math.Max(1, gray.Height / 8)), 0, 0, InterpolationFlags.Area);
        Cv2.MedianBlur(small, small, 21);
        Cv2.Resize(small, wide, gray.Size());
        Cv2.GaussianBlur(gray, soft, new Size(3, 3), 0);
        Cv2.Subtract(wide, soft, dark);
        var ink = new Mat();
        Cv2.Threshold(dark, ink, 9, 255, ThresholdTypes.Binary);

        for (var i = 1; i < 3; i++)
        {
            var (difference, tinted) = (trash.NewMat(), trash.NewMat());
            Cv2.Absdiff(c[i], Scalar.All(Percentile(c[i], 0.5)), difference);
            Cv2.GaussianBlur(difference, difference, new Size(5, 5), 0);
            Cv2.Threshold(difference, tinted, 6, 255, ThresholdTypes.Binary);
            Cv2.BitwiseOr(ink, tinted, ink);
        }
        return ink;
    }

    /// <summary>가장자리에 닿은 2.5mm보다 두꺼운 어두운 곳. 가장자리에 닿은 도면 선은 얇아서 남는다.</summary>
    static Mat Border(Mat gray, double level)
    {
        var k = (int)(2.5 * PerMm) | 1;
        using var dark = new Mat();
        Cv2.Threshold(gray, dark, level, 255, ThresholdTypes.BinaryInv);
        using var padded = new Mat();
        Cv2.CopyMakeBorder(dark, padded, k, k, k, k, BorderTypes.Replicate);
        using var box = Cv2.GetStructuringElement(MorphShapes.Rect, new Size(k, k));
        Cv2.MorphologyEx(padded, padded, MorphTypes.Open, box);
        // 바깥 한 줄을 이어 놓고 한 번에 채워 가장자리에 닿은 덩어리만 고른다.
        Cv2.Rectangle(padded, new Rect(0, 0, padded.Width, padded.Height), Scalar.All(255), 1);
        Cv2.FloodFill(padded, new Point(0, 0), Scalar.All(100));
        using var touching = new Mat();
        Cv2.InRange(padded, Scalar.All(100), Scalar.All(100), touching);
        using var fat = Cv2.GetStructuringElement(MorphShapes.Rect, new Size(7, 7));
        Cv2.Dilate(touching, touching, fat);
        using var inner = touching.SubMat(k, k + gray.Height, k, k + gray.Width);
        return inner.Clone();
    }

    /// <summary>가장자리 17mm 안의 지름 4~8.5mm 검은 원. 지우지는 않고 빈 쪽 판단에서만 뺀다.</summary>
    static void Holes(Mat gray, Mat ignore, double level)
    {
        using var dark = new Mat();
        Cv2.Threshold(gray, dark, level, 255, ThresholdTypes.BinaryInv);
        dark.SetTo(Scalar.All(0), ignore);
        using var box = Cv2.GetStructuringElement(MorphShapes.Rect, new Size(9, 9));
        Cv2.MorphologyEx(dark, dark, MorphTypes.Open, box);
        using var labels = new Mat();
        using var stats = new Mat();
        using var centers = new Mat();
        var count = Cv2.ConnectedComponentsWithStats(dark, labels, stats, centers);
        for (var i = 1; i < count; i++)
        {
            var (w, h, area) = (stats.At<int>(i, 2), stats.At<int>(i, 3), stats.At<int>(i, 4));
            var (x, y) = (centers.At<double>(i, 0), centers.At<double>(i, 1));
            var size = (w + h) / 2.0 / PerMm;
            var toEdge = Math.Min(Math.Min(x, gray.Width - x), Math.Min(y, gray.Height - y)) / PerMm;
            if (size is > 4.0 and < 8.5 && Math.Abs(w - h) < 0.18 * Math.Max(w, h) && Math.Abs(area / (Math.PI / 4 * w * h) - 1) < 0.1 && toEdge < 20)
                Cv2.Circle(ignore, (int)Math.Round(x), (int)Math.Round(y), (int)(size / 2 * PerMm) + 4, Scalar.All(255), -1);
        }
    }

    static double Percentile(Mat gray, double part)
    {
        using var small = new Mat();
        Cv2.Resize(gray, small, new Size(Math.Max(1, gray.Width / 5), Math.Max(1, gray.Height / 5)), 0, 0, InterpolationFlags.Nearest);
        small.GetArray(out byte[] v);
        Array.Sort(v);
        return v[(int)((v.Length - 1) * part)];
    }
}
