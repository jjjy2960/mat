using DocConv.Core;
using ImageMagick;

namespace DocConv.Imaging.Tests;

public sealed class PaletteAndRuntimeTests : IDisposable
{
    readonly TempFolder _temp = new();
    public void Dispose() => _temp.Dispose();

    [Fact]
    public void Palette_keeps_inks_and_fills_of_a_drawing()
    {
        var page = new PageEditor().Render(Samples.Drawing().Lit(), new PageEdits { Clean = new CleanEdit() });
        var palette = PaletteQuantizer.Quantize(page);
        Assert.True(palette.Recommended, $"{palette.ColorKept} {palette.MeanError}");
        Assert.InRange(palette.ColorCount, 2, 256);
        Assert.Equal(page.Width * page.Height, palette.Indices.Length);
        Assert.Equal(palette.ColorCount * 3, palette.PaletteRgb.Length);
        var back = palette.ToRaster();
        foreach (var (x, y) in new[] { (900, 130), (1040, 130), (900, 240), (1040, 240), (1040, 360), (1040, 642), (900, 431) })
        {
            var (a, b) = (page.At(x, y), back.At(x, y));
            Assert.True(Math.Abs(a.R - b.R) + Math.Abs(a.G - b.G) + Math.Abs(a.B - b.B) < 40, $"{x},{y}: {a} {b}");
        }
    }

    [Fact]
    public void Palette_says_no_for_a_colour_photo()
    {
        var bgr = new byte[300 * 300 * 3];
        for (var i = 0; i < 300 * 300; i++)
            (bgr[i * 3], bgr[i * 3 + 1], bgr[i * 3 + 2]) = ((byte)(i % 300 * 255 / 299), (byte)(i / 300 * 255 / 299), (byte)(128 + 127 * Math.Sin(i / 700.0)));
        Assert.False(PaletteQuantizer.Quantize(new RasterImage(300, 300, bgr)).Recommended);
        Assert.False(PaletteQuantizer.Quantize(Samples.Drawing(), 4).Recommended);
    }

    [Fact]
    public void OpenCv_check_works_and_failure_is_explained()
    {
        Assert.True(ImagingRuntime.CheckOpenCv(out var message), message);
        foreach (var error in new Exception[] { new DllNotFoundException("OpenCvSharpExtern"), new TypeInitializationException("Cv2", new DllNotFoundException("mf.dll")) })
        {
            var (ok, text) = ImagingRuntime.Probe(() => throw error);
            Assert.False(ok);
            Assert.Matches("[가-힣]", text);
        }
    }

    [Theory]
    [InlineData(true), InlineData(false)]
    public void Closing_matches_the_simple_definition(bool wide)
    {
        var (w, h, size) = wide ? (97, 23, 9) : (20, 61, 6);
        var gray = new byte[w * h];
        new Random(5).NextBytes(gray);
        byte Pick(byte[] a, int x, int y, int from, bool max)
        {
            var best = max ? 0 : 255;
            for (var v = Math.Max(0, y + from); v < Math.Min(h, y + from + size); v++)
                for (var u = Math.Max(0, x + from); u < Math.Min(w, x + from + size); u++) best = max ? Math.Max(best, a[v * w + u]) : Math.Min(best, a[v * w + u]);
            return (byte)best;
        }
        var raised = gray.Select((_, i) => Pick(gray, i % w, i / w, 0, true)).ToArray();
        Assert.Equal(raised.Select((_, i) => Pick(raised, i % w, i / w, 1 - size, false)).ToArray(), Closing.Apply(gray, w, h, size));
    }

    /// <summary>갑자기 꺼져도 다음 시작 때 지워지도록, 넘친 화소는 작업 폴더에만 쓴다.</summary>
    [Fact]
    public void Pixels_over_the_memory_limit_go_to_the_work_folder()
    {
        MagickSetup.Ensure();
        var (memory, before) = (ResourceLimits.Memory, Directory.GetFiles(Path.GetTempPath(), "magick-*"));
        try
        {
            ResourceLimits.Memory = 1 << 20;
            using var image = new MagickImage(MagickColors.White, 2000, 2000);
            var mine = Directory.GetDirectories(AppPaths.Default.WorkRoot, Environment.ProcessId + "-*");
            Assert.Contains(mine, d => Directory.GetFiles(d, "magick-*").Length > 0);
            Assert.Empty(Directory.GetFiles(Path.GetTempPath(), "magick-*").Except(before));
        }
        finally { ResourceLimits.Memory = memory; }
    }

    [Fact]
    public void Leaves_no_temp_files_behind()
    {
        var before = Directory.GetFiles(Path.GetTempPath(), "magick-*").Length;
        using (var image = Samples.Drawing().ToMagick()) image.Write(_temp["a.png"], MagickFormat.Png);
        new ImageService().Load(_temp["a.png"]);
        Assert.Equal(before, Directory.GetFiles(Path.GetTempPath(), "magick-*").Length);
    }

    /// <summary>12MP·48MP 실제 크기의 시간. 느린 PC에서도 멈춘 것처럼 보이지 않아야 한다.</summary>
    [Theory, Trait("Category", "Slow")]
    [InlineData(4032, 3024, 8), InlineData(8064, 6048, 25)]
    public void Real_size_is_fast_enough(int width, int height, int seconds)
    {
        var page = Samples.Drawing(width, height).Lit();
        var clock = System.Diagnostics.Stopwatch.StartNew();
        new PageEditor().Render(page, new PageEdits { Geometry = new GeometryEdit { Angle = 1.2 }, Clean = new CleanEdit(), Tone = new ToneEdit { Contrast = 10, Sharpen = 30 } });
        Assert.True(clock.Elapsed.TotalSeconds < seconds, clock.Elapsed.ToString());
    }
}
