using OpenCvSharp;

namespace DocConv.Imaging;

/// <summary>종이 후보를 찾는 여러 단서(밝기, 채도, 색, 바닥과의 차이, 조명을 뺀 밝기, 윤곽선). 단서마다 네모 후보를 낸다.</summary>
static class CornerCues
{
    public static List<Quad> Candidates(Mat bgr, Mat lab)
    {
        var quads = new List<Quad>();
        using var trash = new ResourcesTracker();
        Cv2.Split(lab, out var channels);
        foreach (var c in channels) trash.T(c);
        var square = trash.T(Cv2.GetStructuringElement(MorphShapes.Rect, new Size(9, 9)));
        var light = trash.NewMat();
        Cv2.MorphologyEx(channels[0], light, MorphTypes.Close, square); // 가늘고 어두운 선을 지운다

        var cues = new List<Mat> { light, Unsaturated(bgr, square, trash), channels[2], Inverted(channels[2], trash), FromBackground(lab, trash), EvenLight(light, trash) };
        foreach (var cue in cues)
        {
            using var soft = new Mat();
            Cv2.GaussianBlur(cue, soft, new Size(5, 5), 0);
            using var mask = new Mat();
            var otsu = Cv2.Threshold(soft, mask, 0, 255, ThresholdTypes.Otsu);
            foreach (var factor in new[] { 0.8, 1.0, 1.2 })
            {
                Cv2.Threshold(soft, mask, otsu * factor, 255, ThresholdTypes.Binary);
                Smooth(mask, 11, 15);
                quads.AddRange(FromMask(mask));
            }
        }
        foreach (var low in new[] { 15, 30, 60 })
        {
            using var edges = new Mat(light.Size(), MatType.CV_8UC1, Scalar.All(0));
            foreach (var channel in new[] { light, channels[1], channels[2] })
            {
                using var calm = new Mat();
                using var found = new Mat();
                Cv2.BilateralFilter(channel, calm, 7, 25, 7);
                Cv2.Canny(calm, found, low, low * 2.5);
                Cv2.BitwiseOr(edges, found, edges);
            }
            using var fat = Cv2.GetStructuringElement(MorphShapes.Rect, new Size(5, 5));
            Cv2.Dilate(edges, edges, fat);
            quads.AddRange(FromMask(edges));
        }
        return quads;
    }

    static Mat Inverted(Mat channel, ResourcesTracker trash)
    {
        var result = trash.NewMat();
        Cv2.BitwiseNot(channel, result);
        return result;
    }

    static Mat Unsaturated(Mat bgr, Mat kernel, ResourcesTracker trash)
    {
        var hsv = trash.NewMat();
        Cv2.CvtColor(bgr, hsv, ColorConversionCodes.BGR2HSV);
        var result = Inverted(trash.T(hsv.ExtractChannel(1)), trash);
        Cv2.MorphologyEx(result, result, MorphTypes.Close, kernel);
        return result;
    }

    /// <summary>사진 가장자리를 바닥 색으로 보고 그 색과 다른 정도</summary>
    static Mat FromBackground(Mat lab, ResourcesTracker trash)
    {
        var band = Math.Max(1, (int)(0.03 * Math.Max(lab.Width, lab.Height)));
        var rim = trash.T(new Mat(lab.Size(), MatType.CV_8UC1, Scalar.All(255)));
        Cv2.Rectangle(rim, new Rect(band, band, lab.Width - 2 * band, lab.Height - 2 * band), Scalar.All(0), -1);
        var floor = Pixels.Median(lab, rim) ?? Scalar.All(128);
        var result = trash.T(new Mat(lab.Size(), MatType.CV_8UC1));
        var (width, height) = (lab.Width, lab.Height);
        for (var y = 0; y < height; y++)
        {
            var s = lab.Row<Vec3b>(y);
            var d = result.Row<byte>(y);
            for (var x = 0; x < width; x++)
            {
                var v = s[x];
                var (l, a, b) = ((v.Item0 - floor.Val0) * 0.5, (v.Item1 - floor.Val1) * 1.5, (v.Item2 - floor.Val2) * 1.5);
                d[x] = (byte)Math.Min(255, 3 * Math.Sqrt(l * l + a * a + b * b));
            }
        }
        return result;
    }

    static Mat EvenLight(Mat light, ResourcesTracker trash)
    {
        var (small, wide, result) = (trash.NewMat(), trash.NewMat(), trash.NewMat());
        Cv2.Resize(light, small, new Size(Math.Max(1, light.Width / 8), Math.Max(1, light.Height / 8)), 0, 0, InterpolationFlags.Area);
        Cv2.GaussianBlur(small, small, new Size(0, 0), Math.Max(light.Width, light.Height) / 64.0);
        Cv2.Resize(small, wide, light.Size());
        Cv2.Divide(light, wide, result, 110);
        return result;
    }

    static void Smooth(Mat mask, int close, int open)
    {
        using var a = Cv2.GetStructuringElement(MorphShapes.Rect, new Size(close, close));
        using var b = Cv2.GetStructuringElement(MorphShapes.Rect, new Size(open, open));
        Cv2.MorphologyEx(mask, mask, MorphTypes.Close, a);
        Cv2.MorphologyEx(mask, mask, MorphTypes.Open, b);
    }

    static IEnumerable<Quad> FromMask(Mat mask)
    {
        var least = 0.08 * mask.Total();
        foreach (var contour in Cv2.FindContoursAsArray(mask, RetrievalModes.External, ContourApproximationModes.ApproxSimple).OrderByDescending(c => Cv2.ContourArea(c)).Take(3))
        {
            var hull = Cv2.ConvexHull(contour);
            var area = Cv2.ContourArea(hull);
            if (area < least) yield break;
            var length = Cv2.ArcLength(hull, true);
            var shape = hull;
            for (var e = 0.01; e < 0.09 && shape.Length > 4; e += 0.005) shape = Cv2.ApproxPolyDP(hull, e * length, true);
            if (shape.Length == 4 && Cv2.ContourArea(shape) > 0.8 * area)
                yield return Quad.Order([.. shape.Select(p => new Core.PointD(p.X, p.Y))]);
        }
    }
}
