using DocConv.Core;
using ImageMagick;

namespace DocConv.Imaging.Tests;

public sealed class ReadTests : IDisposable
{
    readonly TempFolder _temp = new();
    readonly ImageService _service = new();
    public void Dispose() => _temp.Dispose();

    string Write(string name, MagickFormat format, Action<MagickImage>? change = null)
    {
        using var image = Samples.Page(300, 200).Fill(20, 20, 100, 60, Samples.Red).ToMagick();
        change?.Invoke(image);
        image.Write(_temp[name], format);
        return _temp[name];
    }

    public static TheoryData<MagickFormat, string> Formats => new()
    {
        { MagickFormat.Jpeg, "jpg" }, { MagickFormat.Png, "png" }, { MagickFormat.WebP, "webp" }, { MagickFormat.Avif, "avif" }, { MagickFormat.Bmp, "bmp" },
        { MagickFormat.Gif, "gif" }, { MagickFormat.Tiff, "tif" }, { MagickFormat.Jxl, "jxl" }, { MagickFormat.Jp2, "jp2" }, { MagickFormat.Psd, "psd" },
        { MagickFormat.Tga, "tga" }, { MagickFormat.Pcx, "pcx" }, { MagickFormat.Ppm, "ppm" }, { MagickFormat.Dds, "dds" }, { MagickFormat.Exr, "exr" }, { MagickFormat.Hdr, "hdr" },
    };

    [Theory, MemberData(nameof(Formats))]
    public void Reads_every_format_from_a_korean_path(MagickFormat format, string extension)
    {
        var image = _service.Load(Write($"도면 1장.{extension}", format));
        Assert.Equal((300, 200), (image.Width, image.Height));
        var (r, g, b) = image.Mean(40, 40, 40, 20);
        Assert.InRange(r, 180, 220);
        Assert.InRange(g, 10, 60);
        Assert.InRange(b, 10, 60);
        Assert.True(image.Mean(200, 120, 50, 50).Light() > 245);
    }

    [Fact]
    public void Content_decides_not_the_extension()
    {
        Write("사실은.png", MagickFormat.Jpeg);
        Assert.Equal(300, _service.Load(_temp["사실은.png"]).Width);
    }

    [Fact]
    public void Heic_with_two_pictures_reads_both()
    {
        Assert.Equal(1, _service.GetPageCount(Samples.Data("sample.heic")));
        Assert.Equal(2, _service.GetPageCount(Samples.Data("two-pages.heic")));
        var second = _service.Load(Samples.Data("two-pages.heic"), 1).Mean(40, 40, 40, 30);
        Assert.True(second.B > second.R + 80);
    }

    [Fact]
    public void Dicom_uses_its_whole_brightness_range()
    {
        var image = _service.Load(Samples.Data("sample.dcm"));
        Assert.Equal((96, 64), (image.Width, image.Height));
        Assert.True(image.At(2, 30).R < 20);
        Assert.True(image.At(93, 30).R > 235);
    }

    [Fact]
    public void Turned_photo_comes_out_upright()
    {
        var path = Write("세로 사진.jpg", MagickFormat.Jpeg, i =>
        {
            var exif = new ExifProfile();
            exif.SetValue(ExifTag.Orientation, (ushort)6);
            i.SetProfile(exif);
            i.Orientation = Orientation.RightTop;
        });
        var image = _service.Load(path);
        Assert.Equal((200, 300), (image.Width, image.Height));
        Assert.True(image.Mean(140, 40, 30, 60).G < 80); // 왼쪽 위의 빨간 칸이 오른쪽 위로
    }

    [Fact]
    public void Transparent_ground_becomes_white()
    {
        using var clear = new MagickImage(MagickColors.Transparent, 50, 50);
        clear.Write(_temp["투명.png"], MagickFormat.Png);
        Assert.Equal((255, 255, 255), _service.Load(_temp["투명.png"]).At(25, 25));
    }

    [Fact]
    public void Cmyk_becomes_rgb()
    {
        var image = _service.Load(Write("인쇄용.tif", MagickFormat.Tiff, i => i.ColorSpace = ColorSpace.CMYK));
        Assert.True(image.Mean(40, 40, 40, 20).R > image.Mean(40, 40, 40, 20).G + 100);
    }

    [Fact]
    public void Preview_is_reduced_and_dpi_follows()
    {
        var path = Write("큰 것.png", MagickFormat.Png, i => i.Density = new Density(300));
        var image = _service.Load(path, 0, 150);
        Assert.Equal((150, 100), (image.Width, image.Height));
        Assert.Equal(150, image.Dpi, 1.0);
        Assert.Equal(300, _service.Load(path).Dpi, 1.0);
    }

    [Fact]
    public void Animation_frames_are_whole_pictures()
    {
        using var all = new MagickImageCollection();
        foreach (var x in new[] { 10, 60, 110 })
            all.Add(Samples.Page(160, 80).Fill(x, 20, 30, 30, Samples.Red).ToMagick());
        all.OptimizePlus();
        all.Write(_temp["움직임.gif"], MagickFormat.Gif);
        Assert.Equal(3, _service.GetPageCount(_temp["움직임.gif"]));
        var last = _service.Load(_temp["움직임.gif"], 2);
        Assert.Equal((160, 80), (last.Width, last.Height));
        Assert.True(last.At(120, 30).G < 80);
        Assert.True(last.At(20, 30).G > 240);
    }

    [Fact]
    public void Psd_layers_give_the_merged_picture_only()
    {
        using var all = new MagickImageCollection
        {
            Samples.Page(120, 90, 0, 200, 0).ToMagick(), Samples.Page(120, 90, 200, 0, 0).ToMagick(), Samples.Page(40, 30, 0, 0, 200).ToMagick(),
        };
        all.Write(_temp["층.psd"], MagickFormat.Psd);
        Assert.Equal(1, _service.GetPageCount(_temp["층.psd"]));
        var image = _service.Load(_temp["층.psd"]);
        Assert.Equal((120, 90), (image.Width, image.Height));
        Assert.True(image.At(60, 45).G > 150);
    }

    [Fact]
    public void Svg_cannot_read_other_files()
    {
        Write("비밀.png", MagickFormat.Png);
        File.WriteAllText(_temp["속임.svg"], $"""
            <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="300" height="200">
            <rect width="300" height="200" fill="white"/><image xlink:href="{_temp["비밀.png"]}" width="300" height="200"/>
            <image xlink:href="file://{_temp["비밀.png"]}" width="300" height="200"/><image xlink:href="http://127.0.0.1:9/x.png" width="10" height="10"/>
            <rect width="0" height="0" style="fill:url({_temp["비밀.png"]})"/><style>@import "file://{_temp["비밀.png"]}";</style></svg>
            """);
        Assert.Equal(255, _service.Load(_temp["속임.svg"]).Darkest(0, 0, 290, 190));
    }

    [Fact]
    public void Svg_keeps_its_own_gradients_and_embedded_pictures()
    {
        Write("작은.png", MagickFormat.Png);
        File.WriteAllText(_temp["정상.svg"], $"""
            <?xml version="1.0"?><!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
            <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="300" height="200"><defs><linearGradient id="g"><stop stop-color="#00f"/></linearGradient></defs>
            <rect x="200" width="100" height="200" style="fill:url(#g)"/><image xlink:href="data:image/png;base64,{Convert.ToBase64String(File.ReadAllBytes(_temp["작은.png"]))}" width="150" height="100"/></svg>
            """);
        var image = _service.Load(_temp["정상.svg"]);
        Assert.Equal((0, 0, 255), image.At(image.Width * 5 / 6, image.Height / 2));
        Assert.True(image.At(image.Width * 35 / 300, image.Height * 25 / 200).G < 60);
    }

    [Theory]
    [InlineData("text:/etc/hostname")]
    [InlineData("push graphic-context\nviewbox 0 0 10 10\nimage over 0,0 0,0 'https://127.0.0.1/x'\npop graphic-context")]
    [InlineData("<?xml version=\"1.0\"?><image><read filename=\"/etc/hostname\"/></image>")]
    [InlineData("%!PS-Adobe-3.0\nshowpage")]
    public void Script_like_files_are_refused(string text)
    {
        File.WriteAllText(_temp["그림.png"], text);
        Assert.Equal("unknown-image", Assert.Throws<ImagingException>(() => _service.Load(_temp["그림.png"])).Code);
    }

    [Fact]
    public void Empty_and_huge_and_missing_page_have_clear_errors()
    {
        File.WriteAllBytes(_temp["빈.jpg"], []);
        Assert.Equal("empty-file", Assert.Throws<ImagingException>(() => _service.Load(_temp["빈.jpg"])).Code);

        // 30000×30000이라고 적힌 작은 BMP
        var bomb = new byte[200];
        "BM"u8.CopyTo(bomb);
        BitConverter.GetBytes(54).CopyTo(bomb, 10);
        BitConverter.GetBytes(40).CopyTo(bomb, 14);
        BitConverter.GetBytes(30000).CopyTo(bomb, 18);
        BitConverter.GetBytes(30000).CopyTo(bomb, 22);
        bomb[26] = 1;
        bomb[28] = 24;
        File.WriteAllBytes(_temp["폭탄.bmp"], bomb);
        Assert.Contains(Assert.Throws<ImagingException>(() => _service.Load(_temp["폭탄.bmp"])).Code, new[] { "image-too-large", "cannot-read" });

        Assert.Equal("page-out-of-range", Assert.Throws<ImagingException>(() => _service.Load(Write("한 장.png", MagickFormat.Png), 1)).Code);
    }

    [Fact]
    public void Cut_off_photo_is_read_with_a_warning_or_refused()
    {
        var path = Write("잘린.jpg", MagickFormat.Jpeg, i => i.AddNoise(NoiseType.Gaussian));
        var bytes = File.ReadAllBytes(path);
        File.WriteAllBytes(path, bytes[..(bytes.Length * 6 / 10)]);
        var issues = new List<Issue>();
        _service.Load(path, 0, null, issues);
        Assert.Contains(issues, i => i.Code == "damaged");
    }

    [Fact]
    public void Reading_never_changes_or_locks_the_source()
    {
        var path = Write("원본.png", MagickFormat.Png);
        var before = File.ReadAllBytes(path);
        using var other = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
        _service.Load(path);
        Assert.Equal(before, File.ReadAllBytes(path));
    }
}
