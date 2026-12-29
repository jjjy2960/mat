using System.Text;
using DocConv.Core;
using ImageMagick;

namespace DocConv.Imaging.Tests;

public sealed class WriteTests : IDisposable
{
    readonly TempFolder _temp = new();
    readonly ImageService _service = new();
    public void Dispose() => _temp.Dispose();

    static RasterImage Noisy(int size)
    {
        var bgr = new byte[size * size * 3];
        new Random(3).NextBytes(bgr);
        return new RasterImage(size, size, bgr, 300);
    }

    [Theory]
    [InlineData(OutputFormat.Jpg), InlineData(OutputFormat.Png), InlineData(OutputFormat.Webp), InlineData(OutputFormat.Avif)]
    [InlineData(OutputFormat.Tiff), InlineData(OutputFormat.Bmp), InlineData(OutputFormat.Gif), InlineData(OutputFormat.Jxl)]
    public void Saves_and_reads_back(OutputFormat format)
    {
        var page = Samples.Drawing();
        var path = _temp["저장 결과.x"];
        _service.Save(new RasterImage(page.Width, page.Height, page.Bgr, 200), path, format, new ConvertOptions());
        var back = _service.Load(path);
        Assert.Equal((page.Width, page.Height), (back.Width, back.Height));
        var yellow = back.Mean(880, 110, 60, 40);
        Assert.True(yellow.B < 150 && yellow.R > 240);
        if (format is not (OutputFormat.Webp or OutputFormat.Avif or OutputFormat.Jxl or OutputFormat.Gif)) Assert.Equal(200, back.Dpi, 1.0);
    }

    [Theory]
    [InlineData(OutputFormat.Pdf), InlineData(OutputFormat.Docx)]
    public void Other_formats_are_refused(OutputFormat format) =>
        Assert.Equal("format-not-image", Assert.Throws<ImagingException>(() => _service.Save(Samples.Page(10, 10), _temp["x"], format, new ConvertOptions())).Code);

    [Fact]
    public void Never_overwrites()
    {
        File.WriteAllText(_temp["있음.png"], "그대로");
        Assert.ThrowsAny<IOException>(() => _service.Save(Samples.Page(10, 10), _temp["있음.png"], OutputFormat.Png, new ConvertOptions()));
        Assert.Equal("그대로", File.ReadAllText(_temp["있음.png"]));
    }

    [Fact]
    public void Smaller_preset_gives_smaller_file()
    {
        var page = Samples.Drawing().Lit();
        var sizes = Enum.GetValues<QualityPreset>().Select(q =>
        {
            _service.Save(page, _temp[$"{q}.jpg"], OutputFormat.Jpg, new ConvertOptions { Quality = q });
            return new FileInfo(_temp[$"{q}.jpg"]).Length;
        }).ToArray();
        Assert.True(sizes[0] > sizes[1] && sizes[1] > sizes[2]);
    }

    [Theory]
    [InlineData(OutputFormat.Jpg), InlineData(OutputFormat.Webp)]
    public void Size_limit_uses_the_best_quality_that_fits(OutputFormat format)
    {
        var page = Samples.Drawing().Lit(noise: 12);
        _service.Save(page, _temp["큰"], format, new ConvertOptions { Quality = QualityPreset.NearOriginal });
        var limit = new FileInfo(_temp["큰"]).Length * 7 / 10;
        _service.Save(page, _temp["맞춤"], format, new ConvertOptions { Quality = QualityPreset.NearOriginal, MaxBytes = limit });
        var size = new FileInfo(_temp["맞춤"]).Length;
        Assert.InRange(size, limit * 0.8, limit);
        Assert.Equal(page.Width, _service.Load(_temp["맞춤"]).Width);
    }

    [Fact]
    public void Impossible_limit_fails_and_leaves_nothing()
    {
        var error = Assert.Throws<ImagingException>(() => _service.Save(Noisy(400), _temp["안 됨.jpg"], OutputFormat.Jpg, new ConvertOptions { MaxBytes = 5_000 }));
        Assert.Equal("over-limit", error.Code);
        Assert.False(File.Exists(_temp["안 됨.jpg"]));
    }

    [Fact]
    public void Quality_never_goes_below_the_floor()
    {
        var page = Noisy(200);
        using var floor = page.ToMagick();
        (floor.Quality, var stream) = (60, new MemoryStream());
        floor.Settings.SetDefine(MagickFormat.Jpeg, "sampling-factor", "4:2:0");
        floor.Write(stream, MagickFormat.Jpeg);
        Assert.Throws<ImagingException>(() => _service.Save(page, _temp["바닥.jpg"], OutputFormat.Jpg, new ConvertOptions { MaxBytes = stream.Length * 9 / 10 }));
    }

    [Fact]
    public void Long_side_is_reduced_only_when_asked()
    {
        _service.Save(Samples.Drawing(), _temp["줄임.png"], OutputFormat.Png, new ConvertOptions { MaxLongSide = 600 });
        _service.Save(Samples.Drawing(), _temp["그대로.png"], OutputFormat.Png, new ConvertOptions { MaxLongSide = 5000 });
        Assert.Equal(600, _service.Load(_temp["줄임.png"]).Width);
        Assert.Equal(1200, _service.Load(_temp["그대로.png"]).Width);
    }

    [Fact]
    public void Black_white_tiff_uses_fax_compression()
    {
        _service.Save(Samples.Drawing(), _temp["흑백.tif"], OutputFormat.Tiff, new ConvertOptions { Color = ColorMode.BlackWhite });
        var info = new MagickImageInfo(_temp["흑백.tif"]);
        Assert.Equal(CompressionMethod.Group4, info.Compression);
        Assert.All(_service.Load(_temp["흑백.tif"]).Bgr, v => Assert.True(v is 0 or 255));
    }

    [Theory]
    [InlineData(MagickFormat.Png, FileKind.Png), InlineData(MagickFormat.Tiff, FileKind.Tiff)]
    public async Task Page_name_is_removed_from_tiff_output(MagickFormat format, FileKind kind)
    {
        var source = _temp["원본"];
        using (var image = Samples.Page(200, 100).ToMagick())
        {
            image.Label = "PRIVATE-LABEL";
            image.Write(source, format);
        }
        bool Has(string path) => Encoding.Latin1.GetString(File.ReadAllBytes(path)).Contains("PRIVATE-LABEL", StringComparison.Ordinal);
        Assert.True(Has(source));
        Assert.False(Has((await Samples.Convert(source, kind, OutputFormat.Tiff, _temp.New("지움"))).Files.Single()));
        Assert.True(Has((await Samples.Convert(source, kind, OutputFormat.Tiff, _temp.New("남김"), new ConvertOptions { StripMetadata = false })).Files.Single()));
    }

    [Fact]
    public async Task Location_and_camera_are_removed_unless_kept()
    {
        using (var image = Samples.Page(200, 100).ToMagick())
        {
            var exif = new ExifProfile();
            exif.SetValue(ExifTag.GPSLatitude, [new Rational(37), new Rational(33), new Rational(59)]);
            exif.SetValue(ExifTag.Model, "PRIVATE-CAMERA");
            image.SetProfile(exif);
            image.Comment = "PRIVATE-COMMENT";
            image.Density = new Density(300);
            image.Write(_temp["사진.jpg"], MagickFormat.Jpeg);
        }
        foreach (var target in new[] { OutputFormat.Jpg, OutputFormat.Png, OutputFormat.Webp, OutputFormat.Tiff, OutputFormat.Avif })
        {
            var clean = await Samples.Convert(_temp["사진.jpg"], FileKind.Jpg, target, _temp.New($"지움{target}"));
            Assert.DoesNotContain("PRIVATE", Encoding.Latin1.GetString(File.ReadAllBytes(clean.Files.Single())), StringComparison.Ordinal);
            using var read = new MagickImage(clean.Files.Single());
            if (target is OutputFormat.Jpg or OutputFormat.Png or OutputFormat.Tiff) Assert.Equal(300, new ImageService().Load(clean.Files.Single()).Dpi, 1.0);
            Assert.Null(read.GetExifProfile()?.GetValue(ExifTag.GPSLatitude));
        }
        var kept = await Samples.Convert(_temp["사진.jpg"], FileKind.Jpg, OutputFormat.Jpg, _temp.New("남김"), new ConvertOptions { StripMetadata = false });
        Assert.Contains("PRIVATE-CAMERA", Encoding.Latin1.GetString(File.ReadAllBytes(kept.Files.Single())), StringComparison.Ordinal);

        var heic = await Samples.Convert(Samples.Data("sample.heic"), FileKind.Heic, OutputFormat.Jpg, _temp.New("heic"));
        Assert.True(heic.Success);
        Assert.DoesNotContain("PRIVATE", Encoding.Latin1.GetString(File.ReadAllBytes(heic.Files.Single())), StringComparison.Ordinal);
    }
}
