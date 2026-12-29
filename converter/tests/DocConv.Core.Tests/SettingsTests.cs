using System.Text;

namespace DocConv.Core.Tests;

public sealed class SettingsTests : IDisposable
{
    private readonly TempFolder _temp = new();
    public void Dispose() => _temp.Dispose();

    [Fact]
    public void 처음에는_한글을_쓰지_않는다()
    {
        var s = AppSettings.Load(_temp.File("없음.json"));
        Assert.False(s.HancomEnabled);
        Assert.Equal(SubmissionProfile.BuiltIn.Count, s.Profiles.Count);
    }

    [Fact]
    public void 저장한_설정을_그대로_읽는다()
    {
        var path = Path.Combine(_temp.Path, "새 폴더", "settings.json");
        var saved = new AppSettings
        {
            HancomEnabled = true, OutputFolder = "C:\\결과", NameTemplate = "{n}_{name}", Target = OutputFormat.Jpg, Quality = QualityPreset.Small,
            Profiles = [new("우리 구청") { AllowedFormats = [OutputFormat.Pdf], MaxTotalBytes = 20_000_000, CheckedDate = new(2026, 1, 2) }],
        };
        saved.Save(path);
        saved.Save(path);
        var read = AppSettings.Load(path);
        IReadOnlyList<SubmissionProfile> none = [];
        Assert.Equal(saved with { Profiles = none }, read with { Profiles = none });
        Assert.Equal((20_000_000L, new DateOnly(2026, 1, 2)), (read.Profiles.Single().MaxTotalBytes!.Value, read.Profiles.Single().CheckedDate!.Value));
        Assert.Contains("우리 구청", File.ReadAllText(path));
        Assert.Single(Directory.GetFiles(Path.GetDirectoryName(path)!));
    }

    [Fact]
    public void 잘못된_항목만_버리고_나머지는_살린다()
    {
        var s = AppSettings.Parse("""{ "HancomEnabled": true, "Target": "Exe", "Quality": 77, "NameTemplate": null, "Parallel": 9999, "Profiles": "x", "앞으로생길것": 1, "StopInsteadOfFallback": true, }""")!;
        Assert.True(s.HancomEnabled && s.StopInsteadOfFallback);
        Assert.Equal((OutputFormat.Pdf, QualityPreset.Normal, "{name}", 16, SubmissionProfile.BuiltIn.Count), (s.Target, s.Quality, s.NameTemplate, s.Parallel, s.Profiles.Count));
    }

    [Theory]
    [InlineData("")]
    [InlineData("{ 깨짐")]
    [InlineData("[1]")]
    [InlineData("{\"Parallel\":1,\"Parallel\":2}")]
    public void 망가진_설정은_기본값으로_열고_한_벌_남긴다(string text)
    {
        var path = _temp.Write("settings.json", text);
        Assert.False(AppSettings.Load(path).HancomEnabled);
        Assert.Equal(text, File.ReadAllText(_temp.File("settings.broken.json")));
    }

    [Fact]
    public void 잠긴_설정은_없는_것과_구별한다()
    {
        var path = _temp.File("settings.json");
        new AppSettings { OutputFolder = "/결과" }.Save(path);
        using (new FileStream(path, FileMode.Open, FileAccess.ReadWrite, FileShare.None))
        {
            AppSettings.Load(path, out var unreadable);
            Assert.True(unreadable);
        }
        Assert.Equal("/결과", AppSettings.Load(path, out var again).OutputFolder);
        Assert.False(again);
        AppSettings.Load(_temp.File("없음.json"), out var missing);
        Assert.False(missing);
    }

    [Fact]
    public void 자르기_밖으로_멀리_나간_가림도_다시_열린다()
    {
        var path = _temp.File("멀리.dcedit");
        var far = new MaskArea(new RectD(-40, 12, 6, 6));
        EditProjectStore.Save(new() { Pages = [new("a.jpg", 0, new() { Masks = [far] })] }, path);
        Assert.Equal([far], EditProjectStore.Load(path).Project!.Pages[0].Edits.Masks);
    }

    private static readonly EditProject Project = new()
    {
        Pages =
        [
            new("C:\\없는 폴더\\스캔 1.jpg", 2, new PageEdits
            {
                Geometry = new() { Corners = [new(0, 0), new(1, 0), new(1, 1), new(0, 1)], Paper = new(210, 297), Angle = -1.5, Crop = new(0.1, 0.1, 0.8, 0.8) },
                Clean = new() { Strength = 40 }, Tone = new() { Color = ColorMode.Gray },
                Marks = [new TextMark(new(0.1, 0.2), "확인 <b>", 0.02, "#FF0000"), new ArrowMark(new(0, 0), new(1, 1), 0.01, "#000000"), new BoxMark(new(0, 0, 1, 1), 0.01, "#000000"), new ImageMark(new(0, 0, 0.1, 0.1), "내 도장.png")],
                Number = new("{n} / {N}", NumberPosition.TopRight), Masks = [new(new(0.1, 0.1, 0.2, 0.2), true)], Stains = [new(0, 0, 0.1, 0.1)], Disabled = ["clean"],
            }),
        ],
    };

    [Fact]
    public void 편집_파일을_저장하고_연다()
    {
        var path = _temp.File("편집.dcedit");
        EditProjectStore.Save(Project, path);
        var first = File.ReadAllText(path);
        var read = EditProjectStore.Load(path);
        Assert.Null(read.Error);
        Assert.Equal([Project.Pages[0].SourcePath], read.MissingSources);
        Assert.Equal(Project.Pages[0].Edits.Marks, read.Project!.Pages[0].Edits.Marks);
        EditProjectStore.Save(read.Project, path);
        Assert.Equal(first, File.ReadAllText(path));

        // 원본을 편집 파일과 함께 옮기면 찾아낸다.
        var beside = _temp.Write("스캔 1.jpg", "x");
        read = EditProjectStore.Load(path);
        Assert.Empty(read.MissingSources);
        Assert.Equal(beside, read.Project!.Pages[0].SourcePath);
    }

    [Fact]
    public void 편집_파일이_아닌_이름으로는_저장하지_않는다()
    {
        var photo = _temp.Write("원본.jpg", "사진");
        Assert.Throws<ArgumentException>(() => EditProjectStore.Save(Project, photo));
        Assert.Equal("사진", File.ReadAllText(photo));
    }

    [Theory]
    [InlineData("{", "손상")]
    [InlineData("null", "손상")]
    [InlineData("{\"Version\":2}", "새로운 판")]
    [InlineData("{\"Pages\":null}", "손상")]
    [InlineData("{\"Pages\":[{\"SourcePath\":\"a\",\"SourcePage\":-1,\"Edits\":{}}]}", "올바르지")]
    [InlineData("{\"Pages\":[{\"SourcePath\":\"a\",\"SourcePage\":0,\"Edits\":{\"Geometry\":{\"Corners\":[{\"X\":0,\"Y\":0}]}}}]}", "올바르지")]
    [InlineData("{\"Pages\":[{\"SourcePath\":\"a\",\"SourcePage\":0,\"Edits\":{\"Marks\":[{\"kind\":\"macro\"}]}}]}", "손상")]
    [InlineData("{\"Pages\":[{\"SourcePath\":\"a\",\"SourcePage\":0,\"Edits\":null}]}", "손상")]
    public void 잘못된_편집_파일은_이유를_알린다(string json, string reason)
    {
        var read = EditProjectStore.Load(_temp.Write("a.dcedit", json));
        Assert.Null(read.Project);
        Assert.Contains(reason, read.Error);
    }

    private static readonly JobResult[] Results =
    [
        new("/서류/=수식, \"따옴표\".hwp", OutputFormat.Pdf, ["/서류/a.pdf"], ResultStatus.Ok, "한컴 한글", [], 100, 50, TimeSpan.FromSeconds(1.25)),
        new("/서류/<b>900101-1234567.jpg", OutputFormat.Pdf, [], ResultStatus.Failed, "", [new(IssueLevel.Error, "x", "이유 900101-1234567")], 1, 0, TimeSpan.Zero),
    ];

    [Fact]
    public void 보고서()
    {
        var csv = ReportWriter.ToCsv(Results);
        Assert.StartsWith("\uFEFF원본,", csv);
        Assert.Contains("\"'=수식, \"\"따옴표\"\".hwp\"", csv);
        Assert.Contains("정상,한컴 한글,a.pdf,100,50,1.", csv);
        var html = ReportWriter.ToHtml(Results, new(2026, 12, 29, 9, 5, 0));
        Assert.Contains("2026-12-29 09:05 · 모두 2개 · 정상 1", html);
        Assert.Contains("&lt;b&gt;900101-1******.jpg", html);
        Assert.DoesNotContain("1234567", csv + html);
        Assert.DoesNotContain("http", html);
    }

    [Fact]
    public void 보고서_파일은_BOM이_한_번이고_덮어쓰지_않는다()
    {
        var day = new DateTime(2026, 12, 29);
        var first = ReportWriter.Save(Results, _temp.Path, day, _temp.AppPaths());
        var second = ReportWriter.Save(Results, _temp.Path, day, _temp.AppPaths());
        Assert.Equal(["변환 보고서 20261229.csv", "변환 보고서 20261229.html"], first.Select(Path.GetFileName));
        Assert.Equal("변환 보고서 20261229 (2).csv", Path.GetFileName(second[0]));
        var bytes = File.ReadAllBytes(first[0]);
        Assert.Equal([0xEF, 0xBB, 0xBF, .. Encoding.UTF8.GetBytes("원")], bytes[..6]);
    }

    [Theory]
    [InlineData("pdf", OutputFormat.Pdf)]
    [InlineData(".JPEG", OutputFormat.Jpg)]
    [InlineData("tif", OutputFormat.Tiff)]
    [InlineData("3", null)]
    [InlineData("exe", null)]
    [InlineData("", null)]
    public void 형식_이름을_읽는다(string text, OutputFormat? expected) => Assert.Equal(expected, OutputFormatInfo.Parse(text));
}
