using DocConv.Core;
using OpenCvSharp;

namespace DocConv.Imaging;

/// <summary>청사진(어두운 바탕, 밝은 선)을 흰 바탕의 검은 선으로 바꾼다.</summary>
static class BlueprintInverter
{
    /// <summary>선이 바탕보다 밝은지로 판단한다. 바탕색만 보면 누런 복사 도면까지 뒤집는다.</summary>
    public static bool IsBlueprint(Mat bgr)
    {
        var (small, _) = Pixels.Reduce(bgr, 1200);
        using (small)
        using (var gray = new Mat())
        using (var around = new Mat())
        using (var over = new Mat())
        {
            Cv2.CvtColor(small, gray, ColorConversionCodes.BGR2GRAY);
            Cv2.MedianBlur(gray, around, 31); // 선은 어디서나 소수라 중앙값이 바탕이 된다
            double Amount(Mat a, Mat b)
            {
                Cv2.Subtract(a, b, over);
                Cv2.Threshold(over, over, 7, 255, ThresholdTypes.Tozero); // 잡티 제외
                return Cv2.Mean(over).Val0;
            }
            var (light, dark) = (Amount(gray, around), Amount(around, gray));
            using var bins = gray.Reshape(1, 1);
            bins.GetArray(out byte[] values);
            Array.Sort(values);
            var ground = values[values.Length / 2];
            return ground < 200 && light > 0.05 && light > dark * 2;
        }
    }

    public static RasterImage Invert(RasterImage image)
    {
        var (w, h) = (image.Width, image.Height);
        using var bgr = image.AsMat();
        // 파란 바탕과 흰 선의 차이는 빨강에서 가장 크다.
        using var line = new Mat();
        Cv2.Transform(bgr, line, InputArray.Create(new float[,] { { 0, 0.3f, 0.7f } }));
        var (small, _) = Pixels.Reduce(line, 420);
        using (small)
        {
            using var disk = Cv2.GetStructuringElement(MorphShapes.Ellipse, new Size(9, 9));
            Cv2.MorphologyEx(small, small, MorphTypes.Open, disk);
            Cv2.MedianBlur(small, small, 5);
            Cv2.GaussianBlur(small, small, new Size(0, 0), 3);
            using var ground = new Mat();
            Cv2.Resize(small, ground, line.Size(), 0, 0, InterpolationFlags.Linear);

            using var strong = Strongest(line, ground, out var floor);
            var result = new byte[image.Bgr.Length];
            Parallel.For(0, h, y =>
            {
                var p = line.Row<byte>(y);
                var g = ground.Row<byte>(y);
                var s = strong.Row<float>(y);
                var d = result.AsSpan(y * w * 3, w * 3);
                for (var x = 0; x < w; x++)
                {
                    // 바탕의 얼룩과 잡티(floor 이하)는 흰색으로 둔다.
                    var ink = Math.Clamp((p[x] / (g[x] + 1.0) - 1 - floor) / (s[x] - floor), 0, 1);
                    d.Slice(x * 3, 3).Fill((byte)(255 - 255 * ink));
                }
            });
            return new RasterImage(w, h, result, image.Dpi);
        }
    }

    /// <summary>
    /// 자리마다 진한 선의 바탕 대비 밝기. 이 값이 검정이 된다. 얼룩진 곳은 선도 옅어서 쪽 전체의 값 하나로는 선이 사라진다.
    /// 선이 없는 칸에서 잡티가 커지지 않게 전체 값의 35%보다 내려가지 않는다.
    /// </summary>
    static Mat Strongest(Mat line, Mat ground, out double floor)
    {
        var (width, height) = (line.Width, line.Height);
        var (columns, rows) = (width >= height ? 12 : 8, width >= height ? 8 : 12);
        var parts = Enumerable.Range(0, columns * rows).Select(_ => new List<float>()).ToArray();
        for (var y = 0; y < height; y += 4)
        {
            var p = line.Row<byte>(y);
            var g = ground.Row<byte>(y);
            for (var x = 0; x < width; x += 4) parts[y * rows / height * columns + x * columns / width].Add(p[x] / (g[x] + 1f) - 1);
        }
        static double At(List<float> sorted, double part) => sorted.Count == 0 ? 0 : sorted[(int)((sorted.Count - 1) * part)];
        var all = parts.SelectMany(v => v).Order().ToList();
        foreach (var part in parts) part.Sort();
        var whole = Math.Max(0.05, At(all, 0.993));
        var noise = At(all, 0.5) - At(all, 0.16); // 선이 섞이지 않는 어두운 쪽의 흩어짐
        floor = Math.Max(0.1 * whole, Math.Min(2.2 * noise, 0.3 * whole));

        var values = parts.Select(v => (float)Math.Clamp(At(v, 0.99), 0.35 * whole, 1.3 * whole)).ToArray();
        using var grid = Mat.FromPixelData(rows, columns, MatType.CV_32FC1, values);
        var result = new Mat();
        Cv2.Resize(grid, result, line.Size(), 0, 0, InterpolationFlags.Linear);
        return result;
    }
}
