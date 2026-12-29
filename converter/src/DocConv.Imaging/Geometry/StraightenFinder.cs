using DocConv.Core;
using OpenCvSharp;

namespace DocConv.Imaging;

/// <summary>
/// 수평 맞춤 제안. 선분 방향과 가로 줄 분포, 서로 다른 두 방법이 같은 각도를 낼 때만 제안한다.
/// (기울게 그린 건물이 많은 도면에서는 한 방법만으로 틀린 각도가 나온다)
/// </summary>
static class StraightenFinder
{
    const double MaxAngle = 12, Agreement = 0.35, LeastShare = 0.3;

    /// <summary>적용할 시계 방향 각도. 믿을 수 없으면 null.</summary>
    public static double? Suggest(RasterImage image)
    {
        if (Math.Min(image.Width, image.Height) < 100) return null;
        ImagingRuntime.RequireOpenCv();
        using var full = image.AsMat();
        var (small, _) = Pixels.Reduce(full, 1600);
        using (small)
        using (var gray = new Mat())
        {
            Cv2.CvtColor(small, gray, ColorConversionCodes.BGR2GRAY);
            if (BySegments(gray) is not { } segments || segments.Share < LeastShare) return null;
            var rows = ByRows(gray, segments.Angle);
            if (rows is not { } other || Math.Abs(segments.Angle - other) > Agreement) return null;
            var angle = -Math.Round(segments.Angle, 2);
            return Math.Abs(angle) < 0.05 ? 0 : angle;
        }
    }

    /// <summary>긴 선분들의 기울기(90° 단위로 접음)와, 그 각도에 모인 길이의 비율</summary>
    internal static (double Angle, double Share)? BySegments(Mat gray)
    {
        using var detector = LineSegmentDetector.Create(LineSegmentDetectorModes.RefineNone);
        using var lines = new Mat();
        detector.Detect(gray, lines);
        if (lines.Empty()) return null;
        lines.GetArray(out Vec4f[] found);
        var bins = new double[(int)(2 * MaxAngle / 0.1) + 1];
        var kept = new List<(double Angle, double Length)>();
        double total = 0;
        foreach (var v in found)
        {
            var (dx, dy) = (v.Item2 - v.Item0, v.Item3 - v.Item1);
            var length = Math.Sqrt(dx * dx + dy * dy);
            if (length <= 25) continue;
            var angle = ((Math.Atan2(dy, dx) * 180 / Math.PI + 45) % 90 + 90) % 90 - 45;
            total += length;
            if (Math.Abs(angle) >= MaxAngle) continue;
            kept.Add((angle, length));
            bins[(int)Math.Round((angle + MaxAngle) / 0.1)] += length;
        }
        if (kept.Count == 0) return null;
        double Smooth(int i) => 2 * bins[i] + (i > 0 ? bins[i - 1] : 0) + (i + 1 < bins.Length ? bins[i + 1] : 0);
        var peak = Enumerable.Range(0, bins.Length).MaxBy(Smooth) * 0.1 - MaxAngle;
        var near = kept.Where(k => Math.Abs(k.Angle - peak) < 0.3).ToList();
        var weight = near.Sum(k => k.Length);
        return weight == 0 ? null : (near.Sum(k => k.Angle * k.Length) / weight, weight / total);
    }

    /// <summary>돌렸을 때 가로·세로 줄이 가장 또렷해지는 각도. 0.5°씩 훑고 0.05°로 좁힌다.</summary>
    static double? ByRows(Mat gray, double hint)
    {
        var margin = Math.Min(gray.Width, gray.Height) / 25;
        using var inner = gray.SubMat(margin, gray.Height - margin, margin, gray.Width - margin);
        var (small, _) = Pixels.Reduce(inner, 900);
        using (small)
        {
            Cv2.BitwiseNot(small, small);
            using var turned = new Mat();
            using var profile = new Mat();
            double Score(double angle)
            {
                using var m = Cv2.GetRotationMatrix2D(new Point2f(small.Width / 2f, small.Height / 2f), angle, 1);
                Cv2.WarpAffine(small, turned, m, small.Size());
                return Sharpness(ReduceDimension.Column) + Sharpness(ReduceDimension.Row);
            }
            double Sharpness(ReduceDimension dimension)
            {
                Cv2.Reduce(turned, profile, dimension, ReduceTypes.Avg, MatType.CV_32F);
                profile.GetArray(out float[] v);
                double sum = 0;
                for (var i = 1; i < v.Length; i++) sum += (v[i] - v[i - 1]) * (v[i] - v[i - 1]);
                return sum;
            }
            // 선분 방법의 답이 최고점이 아닌 곳까지 넓게 훑어야 서로 확인이 된다.
            var span = Math.Max(8, Math.Abs(hint) + 2);
            double Best(double from, double to, double step) =>
                Enumerable.Range(0, (int)Math.Round((to - from) / step) + 1).Select(i => from + i * step).MaxBy(Score);
            var coarse = Best(-span, span, 0.5);
            return Math.Abs(coarse) >= span - 0.01 ? null : Best(coarse - 0.5, coarse + 0.5, 0.05);
        }
    }
}
