using DocConv.Core;
using DocConv.Engines;
using DocConv.Imaging;
using DocConv.Session;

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

    [Fact]
    public async Task 도장이_든_얼룩은_지우지_않고_저장할_때_쪽을_밝혀_알린다()
    {
        const int w = 600, h = 400;
        var pixels = new byte[w * h * 3];
        Array.Fill(pixels, (byte)245);
        for (int y = 150; y < 250; y++)
            for (int x = 200; x < 300; x++) (pixels[(y * w + x) * 3], pixels[(y * w + x) * 3 + 1], pixels[(y * w + x) * 3 + 2]) = (40, 40, 210);
        string path = Path.Combine(root, "도장.png");
        new ImageService().Save(new RasterImage(w, h, pixels, 200), path, OutputFormat.Png, new ConvertOptions());

        var page = new EditPage(path, 0, new PageEdits { Stains = [new RectD(0.3, 0.3, 0.3, 0.4)] });
        var r = await engines.Exporter.SaveAsync(new ExportRequest([page], OutputFormat.Png, Path.Combine(root, "결과"), "도장", new ConvertOptions()));
        Assert.True(r.Saved);
        Assert.StartsWith("1쪽:", Assert.Single(r.Issues, i => i.Code == "stain-red-ink").Message);
        var saved = new ImageService().Load(r.Outputs[0]);
        Assert.True(saved.Bgr[(200 * w + 250) * 3 + 2] > saved.Bgr[(200 * w + 250) * 3] + 100, "도장이 남아 있어야 한다");
    }

    /// <summary>흰 종이 가운데 왼쪽 위에 초록 네모(숨길 것)가 있는 그림</summary>
    string Secret()
    {
        const int w = 600, h = 400;
        var pixels = new byte[w * h * 3];
        Array.Fill(pixels, (byte)250);
        for (int y = 60; y < 120; y++)
            for (int x = 90; x < 210; x++) (pixels[(y * w + x) * 3], pixels[(y * w + x) * 3 + 1], pixels[(y * w + x) * 3 + 2]) = (0, 200, 0);
        string path = Path.Combine(root, "비밀.png");
        new ImageService().Save(new RasterImage(w, h, pixels, 200), path, OutputFormat.Png, new ConvertOptions());
        return path;
    }

    static int Green(RasterImage image) =>
        Enumerable.Range(0, image.Width * image.Height).Count(i => image.Bgr[i * 3 + 1] > 150 && image.Bgr[i * 3] < 90 && image.Bgr[i * 3 + 2] < 90);

    [Theory]
    [InlineData("오른쪽")]
    [InlineData("왼쪽")]
    [InlineData("자르기")]
    [InlineData("나누기")]
    public async Task 모양_바로잡기를_끄고_가린_뒤_돌리거나_잘라도_가린_것이_드러나지_않는다(string then)
    {
        var session = new EditorSession();
        session.Load(new EditProject { Pages = [new EditPage(Secret(), 0, new())] });
        session.Edit(CoordinateMap.TurnRight);
        Assert.True(session.SetEnabled(EditSummary.Geometry, false));
        session.Edit(e => e with { Masks = [new MaskArea(new RectD(0.14, 0.14, 0.22, 0.17))] });
        if (then == "나누기") session.SplitCurrent();
        else session.Edit(then switch { "오른쪽" => CoordinateMap.TurnRight, "왼쪽" => CoordinateMap.TurnLeft, _ => e => CoordinateMap.Crop(e, new RectD(0.05, 0.05, 0.9, 0.9)) });

        var r = await engines.Exporter.SaveAsync(new ExportRequest(session.ToProject().Pages, OutputFormat.Png, Path.Combine(root, "결과"), "가림", new ConvertOptions()));
        Assert.True(r.Saved);
        Assert.All(r.Outputs, o => Assert.Equal(0, Green(new ImageService().Load(o))));
    }

    /// <summary>눕혀 찍고 만든이가 적힌 휴대폰 사진</summary>
    string PhoneJpg()
    {
        string plain = Path.Combine(root, "그냥.jpg"), path = Path.Combine(root, "휴대폰.jpg");
        new ImageService().Save(new ImageService().Load(Secret()), plain, OutputFormat.Jpg, new ConvertOptions());
        byte[] tiff = [.. "II"u8, 42, 0, 8, 0, 0, 0, 2, 0,
            0x12, 1, 3, 0, 1, 0, 0, 0, 6, 0, 0, 0,          // 방향 6: 오른쪽으로 돌려 보기
            0x3B, 1, 2, 0, 12, 0, 0, 0, 38, 0, 0, 0,        // 만든이
            0, 0, 0, 0, .. "HongGildong\0"u8];
        byte[] body = [.. "Exif\0\0"u8, .. tiff];
        int length = body.Length + 2;
        File.WriteAllBytes(path, [0xFF, 0xD8, 0xFF, 0xE1, (byte)(length >> 8), (byte)length, .. body, .. File.ReadAllBytes(plain).AsSpan(2)]);
        return path;
    }

    [Fact]
    public async Task 제출_묶음에서_촬영_정보를_지우고_사진은_바로_세운다()
    {
        string photo = PhoneJpg();
        var before = new ImageService().Load(photo);
        Assert.Equal((400, 600), (before.Width, before.Height));
        using var plan = await engines.Planner.PrepareAsync(new([photo], new SubmissionProfile("시험"), BundleMode.Separate, new ConvertOptions()));
        Assert.True(plan.Ready);
        Assert.Equal(-1, File.ReadAllBytes(plan.Files[0]).AsSpan().IndexOf("HongGildong"u8));
        var after = new ImageService().Load(plan.Files[0]);
        Assert.Equal((400, 600), (after.Width, after.Height));
        Assert.DoesNotContain(plan.Issues, i => i.Issue.Code == IssueCodes.MetadataKept);
    }

    [Fact]
    public async Task 제출_묶음은_잘린_사진을_정상으로_내보내지_않는다()
    {
        string cut = Path.Combine(root, "잘림.png");
        byte[] whole = File.ReadAllBytes(Secret());
        File.WriteAllBytes(cut, whole[..(whole.Length / 2)]);
        using var plan = await engines.Planner.PrepareAsync(new([cut], new SubmissionProfile("시험"), BundleMode.Separate, new ConvertOptions()));
        Assert.Contains(plan.Issues, i => i.Issue.Level != IssueLevel.Info);
    }
}
