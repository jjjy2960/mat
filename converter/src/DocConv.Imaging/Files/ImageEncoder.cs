using DocConv.Core;
using ImageMagick;

namespace DocConv.Imaging;

/// <summary>품질 단계와 용량 한도에 맞춰 바이트로 만든다.</summary>
static class ImageEncoder
{
    /// <summary>이보다 낮은 품질로는 내리지 않는다. 그래도 넘치면 실패로 알린다.</summary>
    const int QualityFloor = 60;

    static readonly OutputFormat[] Lossy = [OutputFormat.Jpg, OutputFormat.Webp, OutputFormat.Avif, OutputFormat.Jxl];

    public static bool CanAnimate(OutputFormat f) => f is OutputFormat.Gif or OutputFormat.Webp or OutputFormat.Jxl;
    public static bool HoldsPages(OutputFormat f) => f is OutputFormat.Tiff or OutputFormat.Gif;

    /// <summary>한 장. image의 색과 설정은 바뀔 수 있다.</summary>
    public static byte[] Encode(MagickImage image, OutputFormat format, ConvertOptions options, CancellationToken ct = default)
    {
        using var working = Recolor(image, options.Color);
        var target = working ?? image;
        return Fit(format, options, (quality, fine) => Write(target, format, options, quality, fine), () => EncodePalette(target), ct);
    }

    /// <summary>여러 장을 한 파일로(TIFF 쪽, 움직이는 GIF·WebP·JXL).</summary>
    public static byte[] EncodeMany(MagickImageCollection pages, OutputFormat format, ConvertOptions options, CancellationToken ct = default)
    {
        for (var i = 0; i < pages.Count; i++)
        {
            ct.ThrowIfCancellationRequested();
            var page = (MagickImage)pages[i];
            if (Recolor(page, options.Color) is not { } replaced) continue;
            (replaced.AnimationDelay, replaced.AnimationTicksPerSecond, replaced.AnimationIterations) = (page.AnimationDelay, page.AnimationTicksPerSecond, page.AnimationIterations);
            pages[i] = replaced;
            page.Dispose();
        }
        return Fit(format, options, (quality, fine) =>
        {
            foreach (var page in pages) Configure((MagickImage)page, format, options, quality, fine);
            using var output = new MemoryStream();
            pages.Write(output, MagickName(format));
            return output.ToArray();
        }, null, ct);
    }

    static byte[] Fit(OutputFormat format, ConvertOptions options, Func<int, bool, byte[]> write, Func<byte[]?>? palette, CancellationToken ct)
    {
        var (start, fine) = Preset(format, options.Quality);
        // 스캔·도면을 작게: 팔레트가 가는 선을 지키면서 가장 많이 준다. 색이 달라지면 쓰지 않는다.
        var wantsPalette = palette is not null && format == OutputFormat.Png && options.Color != ColorMode.BlackWhite;
        if (wantsPalette && options is { Quality: QualityPreset.Small, Content: ContentType.Paper } && palette!() is { } small && Fits(small)) return small;

        var best = write(start, fine);
        if (Fits(best)) return best;
        if (wantsPalette && palette!() is { } indexed)
        {
            if (Fits(indexed)) return indexed;
            if (indexed.Length < best.Length) best = indexed;
        }
        if (Lossy.Contains(format))
        {
            foreach (var chroma in fine ? new[] { true, false } : [false])
            {
                ct.ThrowIfCancellationRequested();
                var floor = write(QualityFloor, chroma);
                if (floor.Length < best.Length) best = floor;
                if (Fits(floor)) return Search(floor, chroma);
            }
        }
        var advice = Lossy.Contains(format) ? "긴 변 크기를 줄이거나 제한을 늘려 주세요." : "JPG로 바꾸거나 긴 변 크기를 줄여 주세요.";
        throw new ImagingException("over-limit",
            $"품질을 최저({QualityFloor})로 낮춰도 {Size(best.Length)}라서 제한({Size(options.MaxBytes!.Value)})을 넘습니다. {advice}");

        bool Fits(byte[] bytes) => options.MaxBytes is not { } limit || bytes.Length <= limit;

        byte[] Search(byte[] floor, bool chroma)
        {
            var (low, high, found) = (QualityFloor, start, floor);
            while (high - low > 1)
            {
                ct.ThrowIfCancellationRequested();
                var middle = (low + high) / 2;
                var bytes = write(middle, chroma);
                if (Fits(bytes)) (low, found) = (middle, bytes);
                else high = middle;
            }
            return found;
        }
    }

    static string Size(long bytes) => bytes >= 1_000_000 ? $"{bytes / 1e6:0.0#}MB" : $"{bytes / 1e3:0}KB";

    /// <summary>품질과, 색을 줄이지 않는지(4:4:4)</summary>
    internal static (int Quality, bool FineChroma) Preset(OutputFormat format, QualityPreset preset) => (format, preset) switch
    {
        (OutputFormat.Avif, QualityPreset.NearOriginal) => (80, true),
        (OutputFormat.Avif, QualityPreset.Normal) => (70, false),
        (OutputFormat.Avif, _) => (60, false),
        (_, QualityPreset.NearOriginal) => (90, true),
        (_, QualityPreset.Normal) => (82, false),
        _ => (70, false),
    };

    static byte[] Write(MagickImage image, OutputFormat format, ConvertOptions options, int quality, bool fine)
    {
        Configure(image, format, options, quality, fine);
        return image.ToByteArray(MagickName(format));
    }

    static MagickFormat MagickName(OutputFormat format) => format switch
    {
        OutputFormat.Jpg => MagickFormat.Jpeg,
        OutputFormat.Png => MagickFormat.Png,
        OutputFormat.Webp => MagickFormat.WebP,
        OutputFormat.Avif => MagickFormat.Avif,
        OutputFormat.Tiff => MagickFormat.Tiff,
        OutputFormat.Bmp => MagickFormat.Bmp3,
        OutputFormat.Gif => MagickFormat.Gif,
        OutputFormat.Jxl => MagickFormat.Jxl,
        _ => throw new ImagingException("format-not-image", "이미지로 저장할 수 없는 형식입니다."),
    };

    static void Configure(MagickImage image, OutputFormat format, ConvertOptions options, int quality, bool fine)
    {
        var bilevel = options.Color == ColorMode.BlackWhite;
        if (!bilevel)
        {
            var deep = options.Quality == QualityPreset.NearOriginal && image.Depth > 8 && format is OutputFormat.Png or OutputFormat.Tiff;
            image.Depth = deep && image.Depth > 8 ? 16u : 8u;
        }
        image.Quality = (uint)quality;
        var s = image.Settings;
        switch (format)
        {
            case OutputFormat.Jpg:
                s.SetDefine(MagickFormat.Jpeg, "sampling-factor", fine ? "4:4:4" : "4:2:0");
                break;
            case OutputFormat.Png:
                image.Quality = 75;
                s.SetDefine(MagickFormat.Png, "include-chunk", "pHYs"); // 메타데이터를 지우면 dpi까지 빠지는 것을 막는다
                break;
            case OutputFormat.Webp:
                s.SetDefine(MagickFormat.WebP, "method", "4");
                if (fine) s.SetDefine(MagickFormat.WebP, "use-sharp-yuv", "true");
                break;
            case OutputFormat.Avif:
                s.SetDefine(MagickFormat.Heic, "speed", "8");
                s.SetDefine(MagickFormat.Heic, "chroma", fine ? "444" : "420");
                break;
            case OutputFormat.Jxl:
                s.SetDefine(MagickFormat.Jxl, "effort", "3");
                break;
            case OutputFormat.Tiff:
                s.Compression = bilevel ? CompressionMethod.Group4 : CompressionMethod.LZW;
                break;
        }
    }

    /// <summary>회색·흑백으로 바꾼 새 이미지. 색을 그대로 두면 null.</summary>
    static MagickImage? Recolor(MagickImage image, ColorMode mode)
    {
        if (mode == ColorMode.Color) return null;
        var raster = RasterMagick.ToRaster(image);
        if (mode == ColorMode.BlackWhite)
            return RasterMagick.ToBilevel(BlackWhite.FromPage(raster), raster.Width, raster.Height, image.Density);
        var gray = new MagickImage();
        gray.ReadPixels(BlackWhite.Gray(raster.Bgr, raster.Width, raster.Height), new PixelReadSettings((uint)raster.Width, (uint)raster.Height, StorageType.Char, "I"));
        gray.ColorType = ColorType.Grayscale;
        gray.Density = image.Density;
        return gray;
    }

    static byte[]? EncodePalette(MagickImage image)
    {
        var raster = RasterMagick.ToRaster(image);
        var palette = PaletteQuantizer.Quantize(raster);
        return palette.Recommended ? PalettePng.Encode(palette) : null;
    }
}
