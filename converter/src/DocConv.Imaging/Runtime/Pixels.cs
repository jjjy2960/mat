using DocConv.Core;
using OpenCvSharp;

namespace DocConv.Imaging;

/// <summary>픽셀 배열과 OpenCV Mat 사이의 공통 도구. 배열을 복사하지 않고 함께 쓴다.</summary>
static class Pixels
{
    /// <summary>원본 배열을 가리킨다. 읽기에만 쓴다.</summary>
    public static Mat AsMat(this RasterImage image) => AsMat(image.Bgr, image.Width, image.Height);

    public static Mat AsMat(byte[] bgr, int width, int height) => Mat.FromPixelData(height, width, MatType.CV_8UC3, bgr);

    public static RasterImage ToRaster(this Mat image, double dpi)
    {
        var bgr = new byte[(long)image.Width * image.Height * 3];
        using var target = AsMat(bgr, image.Width, image.Height);
        image.CopyTo(target);
        return new RasterImage(target.Width, target.Height, bgr, dpi);
    }

    /// <summary>한 줄의 픽셀</summary>
    public static unsafe Span<T> Row<T>(this Mat image, int y) where T : unmanaged => new((void*)image.Ptr(y), image.Width);

    /// <summary>긴 변이 longSide가 되게 줄인 새 Mat. 이미 작으면 복사본. 돌려주는 비율은 새 크기/원래 크기.</summary>
    public static (Mat Image, double Scale) Reduce(Mat image, int longSide)
    {
        var scale = Math.Min(1, (double)longSide / Math.Max(image.Width, image.Height));
        if (scale == 1) return (image.Clone(), 1);
        var small = new Mat();
        Cv2.Resize(image, small, new Size(Math.Max(1, Math.Round(image.Width * scale)), Math.Max(1, Math.Round(image.Height * scale))), 0, 0, InterpolationFlags.Area);
        return (small, scale);
    }

    /// <summary>mask가 0이 아닌 픽셀의 채널별 중앙값. 없으면 null.</summary>
    public static Scalar? Median(Mat bgr, Mat mask)
    {
        var hist = new int[3, 256];
        var count = 0;
        var (width, height) = (bgr.Width, bgr.Height);
        var step = Math.Max(1, (int)Math.Sqrt(bgr.Total() / 2e6));
        for (var y = 0; y < height; y += step)
        {
            var pixels = bgr.Row<Vec3b>(y);
            var chosen = mask.Row<byte>(y);
            for (var x = 0; x < width; x += step)
            {
                if (chosen[x] == 0) continue;
                var v = pixels[x];
                hist[0, v.Item0]++;
                hist[1, v.Item1]++;
                hist[2, v.Item2]++;
                count++;
            }
        }
        if (count == 0) return null;
        double At(int c)
        {
            var (value, left) = (0, count / 2);
            while ((left -= hist[c, value]) >= 0 && value < 255) value++;
            return value;
        }
        return new Scalar(At(0), At(1), At(2));
    }
}
