using DocConv.Core;
using DocConv.Imaging;
using ImageMagick;
using ImageMagick.Drawing;
using PointD = DocConv.Core.PointD;

namespace DocConv.Imaging.Tests;

/// <summary>한글과 빈칸이 든 임시 폴더. 끝나면 지운다.</summary>
public sealed class TempFolder : IDisposable
{
    public string Path { get; } = Directory.CreateTempSubdirectory("서류 변환 시험 ").FullName;
    public string this[string name] => System.IO.Path.Combine(Path, name);
    public string New(string name) => Directory.CreateDirectory(this[name]).FullName;
    public void Dispose() => Directory.Delete(Path, true);
}

static class Samples
{
    public static readonly (byte R, byte G, byte B) Red = (200, 30, 30), Blue = (30, 50, 190), Black = (25, 25, 25);

    public static string Data(string name) => Path.Combine(AppContext.BaseDirectory, "TestData", name);

    public static RasterImage Page(int width, int height, byte r = 255, byte g = 255, byte b = 255, double dpi = 0)
    {
        var bgr = new byte[width * height * 3];
        for (var i = 0; i < bgr.Length; i += 3) (bgr[i], bgr[i + 1], bgr[i + 2]) = (b, g, r);
        return new RasterImage(width, height, bgr, dpi);
    }

    public static RasterImage Fill(this RasterImage image, int x, int y, int w, int h, (byte R, byte G, byte B) color)
    {
        for (var v = Math.Max(0, y); v < Math.Min(image.Height, y + h); v++)
            for (var u = Math.Max(0, x); u < Math.Min(image.Width, x + w); u++)
                (image.Bgr[(v * image.Width + u) * 3], image.Bgr[(v * image.Width + u) * 3 + 1], image.Bgr[(v * image.Width + u) * 3 + 2]) = (color.B, color.G, color.R);
        return image;
    }

    public static (int R, int G, int B) At(this RasterImage image, int x, int y)
    {
        var i = (y * image.Width + x) * 3;
        return (image.Bgr[i + 2], image.Bgr[i + 1], image.Bgr[i]);
    }

    /// <summary>네모 안의 평균색</summary>
    public static (double R, double G, double B) Mean(this RasterImage image, int x, int y, int w, int h)
    {
        double r = 0, g = 0, b = 0;
        for (var v = y; v < y + h; v++)
            for (var u = x; u < x + w; u++)
            {
                var c = image.At(u, v);
                (r, g, b) = (r + c.R, g + c.G, b + c.B);
            }
        return (r / (w * h), g / (w * h), b / (w * h));
    }

    public static double Light(this (double R, double G, double B) c) => (c.R + c.G + c.B) / 3;

    public static int Darkest(this RasterImage image, int x, int y, int w, int h) =>
        Enumerable.Range(y, h).SelectMany(v => Enumerable.Range(x, w).Select(u => image.At(u, v))).Min(c => (c.R + c.G + c.B) / 3);

    /// <summary>서서히 어두워지는 빛과 잡티. 휴대폰으로 찍은 종이를 흉내 낸다.</summary>
    public static RasterImage Lit(this RasterImage image, double darkest = 0.6, int noise = 2)
    {
        var random = new Random(1);
        double[] tint = [0.9, 0.95, 0.97];
        for (var y = 0; y < image.Height; y++)
            for (var x = 0; x < image.Width; x++)
            {
                var light = 1 - (1 - darkest) * (x / (double)image.Width * 0.6 + y / (double)image.Height * 0.4);
                for (var c = 0; c < 3; c++)
                {
                    var i = (y * image.Width + x) * 3 + c;
                    image.Bgr[i] = (byte)Math.Clamp(image.Bgr[i] * light * tint[c] + random.Next(-noise, noise + 1), 0, 255);
                }
            }
        return image;
    }

    /// <summary>테두리, 격자선, 표제란, 색칠한 칸, 도장, 펜 선이 있는 작은 도면</summary>
    public static RasterImage Drawing(int width = 1200, int height = 848)
    {
        var page = Page(width, height);
        void Frame(int x, int y, int w, int h, int t, (byte, byte, byte) c) => page.Fill(x, y, w, t, c).Fill(x, y + h - t, w, t, c).Fill(x, y, t, h, c).Fill(x + w - t, y, t, h, c);
        Frame(30, 30, width - 60, height - 60, 4, Black);
        for (var i = 1; i < 8; i++) page.Fill(100 + i * 90, 90, 2, 420, Black).Fill(100, 90 + i * 52, 720, 2, Black);
        page.Fill(860, 90, 120, 90, (255, 245, 120)).Fill(1000, 90, 120, 90, (252, 226, 226)).Fill(860, 200, 120, 90, (222, 234, 250)).Fill(1000, 200, 120, 90, (236, 236, 236));
        page.Fill(860, 320, 260, 80, Black).Fill(900, 350, 120, 12, (255, 255, 255));
        page.Fill(860, 430, 260, 3, Blue).Fill(860, 450, 260, 1, (120, 120, 120));
        Frame(1000, 640, 90, 90, 6, Red);
        for (var i = 0; i < 6; i++) page.Fill(140 + i * 60, 600, 34, 5, Black).Fill(150 + i * 60, 590, 5, 30, Black);
        return page;
    }

    public static MagickImage ToMagick(this RasterImage image)
    {
        var result = new MagickImage();
        result.ReadPixels(image.Bgr, new PixelReadSettings((uint)image.Width, (uint)image.Height, StorageType.Char, PixelMapping.BGR));
        return result;
    }

    /// <summary>원본 도면을 비스듬히 놓고 찍은 사진과 그 네 모서리(0~1)</summary>
    public static (RasterImage Photo, PointD[] Corners) Photograph(RasterImage page, (byte R, byte G, byte B) table, int width = 1600, int height = 1200)
    {
        PointD[] at = [new(260, 210), new(1390, 260), new(1330, 1010), new(210, 940)];
        using var image = page.ToMagick();
        image.VirtualPixelMethod = VirtualPixelMethod.Background;
        image.BackgroundColor = MagickColor.FromRgb(table.R, table.G, table.B);
        var settings = new DistortSettings(DistortMethod.Perspective) { Viewport = new MagickGeometry(0, 0, (uint)width, (uint)height) };
        image.Distort(settings,
            0, 0, at[0].X, at[0].Y, page.Width, 0, at[1].X, at[1].Y, page.Width, page.Height, at[2].X, at[2].Y, 0, page.Height, at[3].X, at[3].Y);
        using var pixels = image.GetPixelsUnsafe();
        return (new RasterImage(width, height, pixels.ToByteArray(PixelMapping.BGR)!), [.. at.Select(p => new PointD(p.X / width, p.Y / height))]);
    }

    public static DetectedFile Detected(string path, FileKind kind) => new(path, kind, new FileInfo(path).Length);

    public static async Task<EngineResult> Convert(string path, FileKind kind, OutputFormat target, string workDir, ConvertOptions? options = null, CancellationToken ct = default) =>
        await new ImageConverter().ConvertAsync(new ConvertRequest(Detected(path, kind), target, workDir, options ?? new ConvertOptions()), null, ct);
}
