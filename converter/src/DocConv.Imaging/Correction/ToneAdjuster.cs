using DocConv.Core;
using OpenCvSharp;

namespace DocConv.Imaging;

/// <summary>밝기·대비(표 하나로 한 번에) → 선명도 → 회색·흑백</summary>
static class ToneAdjuster
{
    public static RasterImage Apply(RasterImage image, ToneEdit tone)
    {
        var bgr = image.Bgr;
        if (tone.Brightness != 0 || tone.Contrast != 0) bgr = Map(bgr, Table(tone.Brightness, tone.Contrast));
        if (tone.Sharpen > 0) bgr = Sharpen(bgr, image.Width, image.Height, Math.Min(100, tone.Sharpen) / 100.0 * 1.6);
        if (tone.Color != ColorMode.Color)
        {
            var gray = tone.Color == ColorMode.Gray ? BlackWhite.Gray(bgr, image.Width, image.Height) : BlackWhite.FromPage(new RasterImage(image.Width, image.Height, bgr, image.Dpi));
            bgr = Spread(gray);
        }
        return ReferenceEquals(bgr, image.Bgr) ? image : new RasterImage(image.Width, image.Height, bgr, image.Dpi);
    }

    /// <summary>밝기는 감마로 바꿔 검정과 흰색이 뭉개지지 않는다. 대비는 가운데를 기준으로 벌린다.</summary>
    internal static byte[] Table(int brightness, int contrast)
    {
        var gamma = Math.Pow(2, -Math.Clamp(brightness, -100, 100) / 60.0);
        var c = Math.Clamp(contrast, -100, 100) / 100.0;
        var slope = c >= 0 ? 1 + 2 * c : 1 + 0.8 * c;
        return [.. Enumerable.Range(0, 256).Select(v => (byte)Math.Round(255 * Math.Clamp((Math.Pow(v / 255.0, gamma) - 0.5) * slope + 0.5, 0, 1)))];
    }

    static byte[] Map(byte[] source, byte[] table)
    {
        var result = new byte[source.Length];
        Parallel.ForEach(System.Collections.Concurrent.Partitioner.Create(0, source.Length), range =>
        {
            for (var i = range.Item1; i < range.Item2; i++) result[i] = table[source[i]];
        });
        return result;
    }

    static byte[] Sharpen(byte[] source, int width, int height, double amount)
    {
        ImagingRuntime.RequireOpenCv();
        var result = new byte[source.Length];
        using var from = Pixels.AsMat(source, width, height);
        using var to = Pixels.AsMat(result, width, height);
        using var soft = new Mat();
        Cv2.GaussianBlur(from, soft, new Size(0, 0), 1.2);
        Cv2.AddWeighted(from, 1 + amount, soft, -amount, 0, to);
        return result;
    }

    static byte[] Spread(byte[] gray)
    {
        var bgr = new byte[gray.Length * 3];
        Parallel.ForEach(System.Collections.Concurrent.Partitioner.Create(0, gray.Length), range =>
        {
            for (var i = range.Item1; i < range.Item2; i++) bgr[i * 3] = bgr[i * 3 + 1] = bgr[i * 3 + 2] = gray[i];
        });
        return bgr;
    }
}
