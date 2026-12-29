using DocConv.Core;
using ImageMagick;

namespace DocConv.Pdf.Tests.Kit;

/// <summary>제품의 이미지 모듈을 대신하는 작은 구현. 부른 횟수와 옵션을 남긴다.</summary>
internal sealed class FakeImages : IImageService
{
    public int Saves, Loads;
    public ConvertOptions? LastOptions;
    public Exception? FailSave;
    /// <summary>회색으로 부탁해도 3채널 JPEG을 주는 구현을 흉내 낸다.</summary>
    public bool AlwaysColorJpeg;
    /// <summary>읽는 그림이 손상됐다고 알린다.</summary>
    public bool Damaged;

    public int GetPageCount(string path) { using var c = new MagickImageCollection(path); return c.Count; }

    public RasterImage Load(string path, int page = 0, int? maxLongSide = null)
    {
        Loads++;
        using var all = new MagickImageCollection(path);
        var image = all[page];
        image.AutoOrient();
        var density = image.Density;
        var dpi = density.Units == DensityUnit.PixelsPerCentimeter ? density.X * 2.54 : density.X;
        image.BackgroundColor = MagickColors.White;
        image.Alpha(AlphaAction.Remove);
        image.ColorSpace = ColorSpace.sRGB;
        using var pixels = image.GetPixels();
        return new RasterImage((int)image.Width, (int)image.Height, pixels.ToByteArray(PixelMapping.BGR)!, dpi);
    }

    public RasterImage Load(string path, int page, int? maxLongSide, IList<Issue>? issues, CancellationToken ct = default)
    {
        if (Damaged) issues?.Add(new Issue(IssueLevel.Warning, "damaged", "파일이 손상되었습니다."));
        return Load(path, page, maxLongSide);
    }

    public void Save(RasterImage image, string path, OutputFormat format, ConvertOptions options)
    {
        Saves++;
        LastOptions = options;
        if (FailSave != null) throw FailSave;
        using var m = ToMagick(image);
        if (options.MaxLongSide is { } max && Math.Max(image.Width, image.Height) > max) m.Resize((uint)max, (uint)max);
        if (options.Color != ColorMode.Color && !AlwaysColorJpeg) m.ColorSpace = ColorSpace.Gray;
        else if (format == OutputFormat.Jpg) m.Settings.ColorType = ColorType.TrueColor;
        if (options.Color == ColorMode.BlackWhite) m.Threshold(new Percentage(50));
        m.Quality = options.Quality switch { QualityPreset.NearOriginal => 90u, QualityPreset.Small => 70u, _ => 82u };
        m.Settings.SetDefine(MagickFormat.Jpeg, "sampling-factor", options.Quality == QualityPreset.NearOriginal ? "4:4:4" : "4:2:0");
        m.Write(path, format switch
        {
            OutputFormat.Jpg => MagickFormat.Jpeg, OutputFormat.Png => MagickFormat.Png, OutputFormat.Webp => MagickFormat.WebP,
            OutputFormat.Avif => MagickFormat.Avif, OutputFormat.Tiff => MagickFormat.Tiff, OutputFormat.Bmp => MagickFormat.Bmp3,
            _ => throw new NotSupportedException(),
        });
    }

    public static MagickImage ToMagick(RasterImage image)
    {
        var m = new MagickImage();
        m.ReadPixels(image.Bgr, new PixelReadSettings((uint)image.Width, (uint)image.Height, StorageType.Char, PixelMapping.BGR));
        if (image.Dpi > 0) m.Density = new Density(image.Dpi, image.Dpi, DensityUnit.PixelsPerInch);
        return m;
    }

    public static byte[] Jpeg(RasterImage image, uint quality = 92, bool gray = false, Action<MagickImage>? edit = null)
    {
        using var m = ToMagick(image);
        if (gray) m.ColorSpace = ColorSpace.Gray; else m.Settings.ColorType = ColorType.TrueColor;
        m.Quality = quality;
        edit?.Invoke(m);
        return m.ToByteArray(MagickFormat.Jpeg);
    }
}
