using DocConv.Core;
using ImageMagick;

namespace DocConv.Imaging.Tests;

public sealed class ConverterTests : IDisposable
{
    readonly TempFolder _temp = new();
    readonly ImageService _service = new();
    public void Dispose() => _temp.Dispose();

    /// <summary>쪽마다 빨간 칸의 자리가 다른 여러 쪽 파일</summary>
    string Pages(string name, MagickFormat format, int count = 3)
    {
        using var all = new MagickImageCollection();
        for (var i = 0; i < count; i++)
        {
            var page = Samples.Page(240, 160).Fill(20 + 60 * i, 40, 40, 60, Samples.Red).ToMagick();
            (page.AnimationDelay, page.AnimationTicksPerSecond) = (30, 100);
            page.Density = new Density(300);
            all.Add(page);
        }
        all.Write(_temp[name], format);
        return _temp[name];
    }

    void AssertPage(string path, int index, int page = 0)
    {
        var image = _service.Load(path, page);
        for (var i = 0; i < 3; i++) Assert.Equal(i == index, image.Mean(30 + 60 * i, 50, 20, 30).G < 100);
    }

    [Fact]
    public async Task Multi_page_tiff_makes_one_file_per_page()
    {
        var result = await Samples.Convert(Pages("세 쪽.tif", MagickFormat.Tiff), FileKind.Tiff, OutputFormat.Png, _temp.New("결과"));
        Assert.True(result.Success);
        Assert.Equal(["result_001.png", "result_002.png", "result_003.png"], result.Files.Select(Path.GetFileName));
        for (var i = 0; i < 3; i++) AssertPage(result.Files[i], i);
        Assert.Contains(result.Issues, i => i.Code == "pages-split");
        Assert.Equal(300, _service.Load(result.Files[0]).Dpi, 1.0);
    }

    [Fact]
    public async Task Multi_page_tiff_stays_together_unless_split()
    {
        var source = Pages("세 쪽.tif", MagickFormat.Tiff);
        var together = await Samples.Convert(source, FileKind.Tiff, OutputFormat.Tiff, _temp.New("한 파일"));
        Assert.Equal(3, _service.GetPageCount(Assert.Single(together.Files)));
        for (var i = 0; i < 3; i++) AssertPage(together.Files[0], i, i);
        var split = await Samples.Convert(source, FileKind.Tiff, OutputFormat.Tiff, _temp.New("나눔"), new ConvertOptions { SplitPages = true });
        Assert.Equal(3, split.Files.Count);
    }

    [Theory]
    [InlineData(OutputFormat.Webp), InlineData(OutputFormat.Gif), InlineData(OutputFormat.Jxl)]
    public async Task Animation_keeps_every_frame_and_its_speed(OutputFormat target)
    {
        var result = await Samples.Convert(Pages("움직임.gif", MagickFormat.Gif), FileKind.Gif, target, _temp.New("결과"));
        Assert.True(result.Success, string.Join(' ', result.Issues));
        var file = Assert.Single(result.Files);
        for (var i = 0; i < 3; i++) AssertPage(file, i, i);
        if (target == OutputFormat.Jxl) return;
        using var back = new MagickImageCollection(file);
        Assert.All(back, f => Assert.Equal(0.3, (double)f.AnimationDelay / f.AnimationTicksPerSecond, 0.02));
    }

    [Fact]
    public async Task Animation_becomes_separate_pictures()
    {
        var result = await Samples.Convert(Pages("움직임.gif", MagickFormat.Gif), FileKind.Gif, OutputFormat.Jpg, _temp.New("결과"));
        Assert.Equal(3, result.Files.Count);
        for (var i = 0; i < 3; i++) AssertPage(result.Files[i], i);
    }

    [Fact]
    public async Task Gray_and_black_white_animation()
    {
        foreach (var color in new[] { ColorMode.Gray, ColorMode.BlackWhite })
        {
            var result = await Samples.Convert(Pages("움직임.gif", MagickFormat.Gif), FileKind.Gif, OutputFormat.Gif, _temp.New($"결과{color}"), new ConvertOptions { Color = color });
            Assert.True(result.Success, string.Join(' ', result.Issues));
            var c = _service.Load(result.Files.Single(), 1).At(100, 60);
            Assert.True(Math.Abs(c.R - c.B) < 4 && c.R < 120);
        }
    }

    [Fact]
    public async Task Psd_explains_merging_and_pdf_target_is_not_ours()
    {
        using (var image = Samples.Page(60, 40).ToMagick()) image.Write(_temp["그림.psd"], MagickFormat.Psd);
        var result = await Samples.Convert(_temp["그림.psd"], FileKind.Psd, OutputFormat.Png, _temp.New("결과"));
        Assert.Contains(result.Issues, i => i.Code == "psd-merged");
        var converter = new ImageConverter();
        Assert.False(converter.CanConvert(Samples.Detected(_temp["그림.psd"], FileKind.Psd), OutputFormat.Pdf));
        Assert.False(converter.CanConvert(Samples.Detected(_temp["그림.psd"], FileKind.Docx), OutputFormat.Png));
        Assert.False(converter.CanConvert(Samples.Detected(_temp["그림.psd"], FileKind.Psd) with { RefusalReason = "안 됨" }, OutputFormat.Png));
    }

    [Fact]
    public async Task Svg_is_drawn_at_the_requested_dpi()
    {
        File.WriteAllText(_temp["도형.svg"], """<svg xmlns="http://www.w3.org/2000/svg" width="96" height="48"><rect width="96" height="48" fill="#c81e1e"/></svg>""");
        var result = await Samples.Convert(_temp["도형.svg"], FileKind.Svg, OutputFormat.Png, _temp.New("결과"), new ConvertOptions { RenderDpi = 192 });
        Assert.Equal(192, _service.Load(result.Files.Single()).Width);
    }

    [Fact]
    public async Task Damaged_file_fails_with_a_korean_message()
    {
        File.WriteAllBytes(_temp["깨짐.png"], [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 1, 2, 3]);
        var result = await Samples.Convert(_temp["깨짐.png"], FileKind.Png, OutputFormat.Jpg, _temp.New("결과"));
        Assert.False(result.Success);
        Assert.Matches("[가-힣]", Assert.Single(result.Issues, i => i.Level == IssueLevel.Error).Message);
        Assert.Empty(Directory.GetFiles(_temp["결과"]));
        Assert.False((await Samples.Convert(_temp["깨짐.png"], FileKind.Png, OutputFormat.Jpg, _temp["없는 폴더"])).Success);
    }

    [Fact]
    public async Task Cancel_stops_with_an_exception()
    {
        var source = Pages("세 쪽.tif", MagickFormat.Tiff);
        using var stop = new CancellationTokenSource();
        await stop.CancelAsync();
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => Samples.Convert(source, FileKind.Tiff, OutputFormat.Png, _temp.New("결과"), ct: stop.Token));
    }

    [Fact]
    public async Task Works_in_parallel()
    {
        var source = Pages("세 쪽.tif", MagickFormat.Tiff);
        var results = await Task.WhenAll(Enumerable.Range(0, 8).Select(i => Samples.Convert(source, FileKind.Tiff, OutputFormat.Jpg, _temp.New($"결과{i}"))));
        Assert.All(results, r => Assert.Equal(3, r.Files.Count));
    }
}
