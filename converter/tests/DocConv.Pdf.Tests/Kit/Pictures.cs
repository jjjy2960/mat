using DocConv.Core;

namespace DocConv.Pdf.Tests.Kit;

/// <summary>시험용 그림. 모두 코드로 만든다.</summary>
internal static class Pictures
{
    public static RasterImage Solid(int w, int h, int rgb, double dpi = 200)
    {
        var p = new byte[w * h * 3];
        for (var i = 0; i < p.Length; i += 3) { p[i] = (byte)rgb; p[i + 1] = (byte)(rgb >> 8); p[i + 2] = (byte)(rgb >> 16); }
        return new RasterImage(w, h, p, dpi);
    }

    public static void Fill(RasterImage image, int x, int y, int w, int h, int rgb)
    {
        for (var v = Math.Max(0, y); v < Math.Min(image.Height, y + h); v++)
            for (var u = Math.Max(0, x); u < Math.Min(image.Width, x + w); u++)
            {
                var i = (v * image.Width + u) * 3;
                image.Bgr[i] = (byte)rgb; image.Bgr[i + 1] = (byte)(rgb >> 8); image.Bgr[i + 2] = (byte)(rgb >> 16);
            }
    }

    /// <summary>누런 종이, 먹 글씨 줄, 빨간 도장, 파란 선이 있는 스캔 비슷한 그림</summary>
    public static RasterImage Scan(int w = 1240, int h = 1754, double dpi = 150, int noise = 0, int paper = 0xF4F0E6, bool color = true)
    {
        var image = Solid(w, h, paper, dpi);
        var random = new Random(7);
        for (var y = h / 20; y < h * 9 / 10; y += Math.Max(12, h / 60))
            for (var x = w / 12; x < w * 11 / 12; x += random.Next(6, 26))
            {
                Fill(image, x, y + random.Next(4), 2, random.Next(5, 12), 0x202428);
                Fill(image, x, y + random.Next(10), random.Next(4, 12), 2, 0x202428);
            }
        if (color)
        {
            Fill(image, w * 7 / 10, h * 8 / 10, w / 8, 6, 0xC81E28);
            Fill(image, w * 7 / 10, h * 8 / 10 + w / 8, w / 8, 6, 0xC81E28);
            Fill(image, w * 7 / 10, h * 8 / 10, 6, w / 8, 0xC81E28);
            Fill(image, w / 10, h * 85 / 100, w / 3, 3, 0x1E3CB4);
        }
        if (noise > 0)
            for (var i = 0; i < image.Bgr.Length; i++) image.Bgr[i] = (byte)Math.Clamp(image.Bgr[i] + random.Next(-noise, noise + 1), 0, 255);
        return image;
    }

    /// <summary>부드러운 색 변화에 잡티가 있는 사진 비슷한 그림</summary>
    public static RasterImage Photo(int w = 800, int h = 600, double dpi = 200)
    {
        var p = new byte[w * h * 3];
        var random = new Random(3);
        for (var y = 0; y < h; y++)
            for (var x = 0; x < w; x++)
            {
                var i = (y * w + x) * 3;
                p[i] = (byte)Math.Clamp(120 + 90 * Math.Sin(x / 71.0) + random.Next(-6, 7), 0, 255);
                p[i + 1] = (byte)Math.Clamp(110 + 80 * Math.Cos(y / 53.0) + random.Next(-6, 7), 0, 255);
                p[i + 2] = (byte)Math.Clamp(90 + 130.0 * x / w + random.Next(-6, 7), 0, 255);
            }
        return new RasterImage(w, h, p, dpi);
    }

    /// <summary>네 귀퉁이 색이 모두 달라 방향을 알 수 있는 그림: 왼위 빨강, 오른위 초록, 왼아래 파랑, 오른아래 검정</summary>
    public static RasterImage Corners(int w = 160, int h = 80, double dpi = 200)
    {
        var image = Solid(w, h, 0xFFFFFF, dpi);
        Fill(image, 0, 0, w / 4, h / 4, 0xE00000);
        Fill(image, w - w / 4, 0, w / 4, h / 4, 0x00A000);
        Fill(image, 0, h - h / 4, w / 4, h / 4, 0x0000E0);
        Fill(image, w - w / 4, h - h / 4, w / 4, h / 4, 0x000000);
        return image;
    }

    /// <summary>귀퉁이 색을 왼위부터 시계 방향으로 R·G·B·K 글자로 돌려준다.</summary>
    public static string ReadCorners(RasterImage image)
    {
        char At(double fx, double fy)
        {
            var i = ((int)(fy * image.Height) * image.Width + (int)(fx * image.Width)) * 3;
            int b = image.Bgr[i], g = image.Bgr[i + 1], r = image.Bgr[i + 2];
            return r > 150 && g < 90 ? 'R' : g > 110 && r < 90 ? 'G' : b > 150 && r < 90 ? 'B' : r + g + b < 120 ? 'K' : '?';
        }
        return string.Concat(At(.08, .08), At(.92, .08), At(.92, .92), At(.08, .92));
    }

    public static double AverageError(RasterImage a, RasterImage b)
    {
        Assert.Equal((a.Width, a.Height), (b.Width, b.Height));
        double sum = 0;
        for (var i = 0; i < a.Bgr.Length; i++) sum += Math.Abs(a.Bgr[i] - b.Bgr[i]);
        return sum / a.Bgr.Length;
    }
}
