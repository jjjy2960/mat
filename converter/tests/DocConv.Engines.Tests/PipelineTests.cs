using DocConv.Core;
using DocConv.Engines;
using DocConv.Imaging;

namespace DocConv.Engines.Tests;

/// <summary>화면과 명령줄이 쓰는 그대로, 진짜 이미지·PDF 엔진을 모두 이어 시험한다.</summary>
public sealed class PipelineTests : IDisposable
{
    readonly string root = Directory.CreateTempSubdirectory("docconv-e2e-").FullName;
    readonly EngineSet engines;

    public PipelineTests()
    {
        AppPaths paths = new(Path.Combine(root, "local"), Path.Combine(root, "cache"), Path.Combine(root, "temp"));
        engines = new(AppContext.BaseDirectory, paths, () => new AppSettings());
    }

    public void Dispose()
    {
        engines.Dispose();
        Directory.Delete(root, true);
    }

    /// <summary>용지 질감과 줄이 있는 큰 사진. 다시 압축하면 줄어든다.</summary>
    string Photo(string name = "도면 사진.jpg")
    {
        const int w = 1600, h = 1200;
        var pixels = new byte[w * h * 3];
        var random = new Random(7);
        for (int i = 0; i < pixels.Length; i++)
        {
            int x = i / 3 % w, y = i / 3 / w;
            bool line = x % 97 < 3 || y % 83 < 3;
            pixels[i] = (byte)Math.Clamp((line ? 40 : 200 - y / 20) + random.Next(-14, 15), 0, 255);
        }
        string path = Path.Combine(root, name);
        new ImageService().Save(new RasterImage(w, h, pixels, 200), path, OutputFormat.Jpg, new ConvertOptions { Quality = QualityPreset.NearOriginal });
        return path;
    }

    Task<JobResult> Convert(string path, OutputFormat target, ConvertOptions options) =>
        engines.Conversion.ConvertAsync(new ConversionJob(path, target, options, Path.Combine(root, "결과")));

    [Fact]
    public async Task 사진을_PDF로_바꿀_때_품질이_낮을수록_작아진다()
    {
        string photo = Photo();
        var before = File.ReadAllBytes(photo);
        var sizes = new List<long>();
        foreach (var q in new[] { QualityPreset.NearOriginal, QualityPreset.Normal, QualityPreset.Small })
        {
            var r = await Convert(photo, OutputFormat.Pdf, new() { Quality = q });
            Assert.Equal(ResultStatus.Ok, r.Status);
            sizes.Add(r.BytesAfter);
        }
        Assert.True(sizes[0] > sizes[1] && sizes[1] > sizes[2], string.Join(" > ", sizes));
        Assert.Equal(before, File.ReadAllBytes(photo));
        Assert.Equal(3, Directory.GetFiles(Path.Combine(root, "결과")).Length); // 덮어쓰지 않는다
    }

    [Fact]
    public async Task 용량을_넘으면_품질을_낮춰_맞추고_알린다()
    {
        string photo = Photo();
        long small = (await Convert(photo, OutputFormat.Pdf, new() { Quality = QualityPreset.Small })).BytesAfter;
        var r = await Convert(photo, OutputFormat.Pdf, new() { Quality = QualityPreset.NearOriginal, MaxBytes = small + 1000 });
        Assert.Equal(ResultStatus.Ok, r.Status);
        Assert.True(r.BytesAfter <= small + 1000);
        Assert.Contains(r.Issues, i => i.Message.Contains("작게"));
    }

    [Fact]
    public async Task 끝까지_낮춰도_넘으면_확인_필요로_한_번만_알린다()
    {
        var r = await Convert(Photo(), OutputFormat.Pdf, new() { MaxBytes = 5000 });
        Assert.Equal(ResultStatus.NeedsCheck, r.Status);
        Assert.Single(r.Issues, i => i.Code == IssueCodes.OverLimit);
    }

    [Theory]
    [InlineData("깨진.pdf", "%PDF-1.7 garbage")]
    [InlineData("빈.jpg", "")]
    [InlineData("가짜.hwp", "그냥 글자")]
    public async Task 못_여는_파일은_이유와_함께_실패하고_아무것도_남기지_않는다(string name, string content)
    {
        string path = Path.Combine(root, name);
        File.WriteAllText(path, content);
        var r = await Convert(path, OutputFormat.Png, new());
        Assert.Equal(ResultStatus.Failed, r.Status);
        Assert.NotEmpty(r.Reason ?? "");
        Assert.False(Directory.Exists(Path.Combine(root, "결과")) && Directory.EnumerateFileSystemEntries(Path.Combine(root, "결과")).Any());
    }

    [Fact]
    public async Task 제출_묶음은_합계_한도에_맞는다()
    {
        string[] files = [Photo("1.jpg"), Photo("2.jpg")];
        long small = (await Convert(files[0], OutputFormat.Pdf, new() { Quality = QualityPreset.Small })).BytesAfter;
        var profile = new SubmissionProfile("시험") { MaxTotalBytes = small * 2 + 60_000 };
        using var plan = await engines.Planner.PrepareAsync(new SubmissionRequest(files, profile, BundleMode.OnePdf, new ConvertOptions()));
        Assert.True(plan.Ready, string.Join(" / ", plan.Issues));
        Assert.True(plan.TotalBytes <= small * 2 + 60_000);
    }
}
