using System.Text;
using DocConv.Core;
using UglyToad.PdfPig;

namespace DocConv.Hwp.Tests;

/// <summary>본 프로그램이 부르는 길 그대로: 변환기 → 작업자 → 결과 파일</summary>
public sealed class ConverterTests(EngineFixture engine) : Workspace, IClassFixture<EngineFixture>
{
    readonly HwpWorkerConverter converter = new(RhwpFiles.Worker);

    public override void Dispose()
    {
        converter.Dispose();
        base.Dispose();
    }

    Task<EngineResult> Convert(DetectedFile source, OutputFormat target, ConvertOptions? options = null) =>
        converter.ConvertAsync(Request(source, target, options), null, CancellationToken.None);

    static string Code(EngineResult result) => Assert.Single(result.Issues, i => i.Level == IssueLevel.Error).Code;

    [RhwpFact]
    public async Task Pdf_KeepsTextPageCountAndPageSizes()
    {
        var source = Save("기안문 초안 (1).hwpx", SampleHwpx.Create());
        List<double> progress = [];
        var result = await converter.ConvertAsync(Request(source, OutputFormat.Pdf), new Collect(progress), CancellationToken.None);

        Assert.True(result.Success, string.Join(" ", result.Issues));
        Assert.Equal("rhwp", result.Engine);
        Assert.Contains(result.Issues, i => i is { Level: IssueLevel.Info, Code: "simplified" });
        Assert.DoesNotContain(result.Issues, i => i.Level == IssueLevel.Warning);
        Assert.Equal(1, progress[^1]);

        using var pdf = PdfDocument.Open(Assert.Single(result.Files));
        Assert.Equal(2, pdf.NumberOfPages);
        var (first, second) = (pdf.GetPage(1), pdf.GetPage(2));
        Assert.Equal((595, 842), (Math.Round(first.Width), Math.Round(first.Height)));
        Assert.Equal((842, 595), (Math.Round(second.Width), Math.Round(second.Height)));
        Assert.Contains(NoSpaces(SampleHwpx.Title), NoSpaces(first.Text));
        Assert.Contains(NoSpaces(SampleHwpx.Body), NoSpaces(first.Text));
        Assert.Contains("홍길동", NoSpaces(first.Text));
        Assert.Contains(NoSpaces(SampleHwpx.Wide), NoSpaces(second.Text));
        // 글꼴을 통째로 넣지 않는다.
        Assert.InRange(new FileInfo(result.Files[0]).Length, 1, 60_000);
        Assert.Null(pdf.Information.Title);
    }

    /// <summary>굵게 흉내 낸 글자와 옛한글이 PDF에서 한 번씩만 뽑히는지</summary>
    [RhwpFact]
    public async Task Pdf_OldHangulAndNarrowDot_AreExtractable()
    {
        var result = await Convert(Save("a.hwpx", SampleHwpx.Create("ᄒᆞᆫ글 가‧나")), OutputFormat.Pdf);
        using var pdf = PdfDocument.Open(Assert.Single(result.Files));
        var text = NoSpaces(pdf.GetPage(1).Text);
        Assert.Contains("가‧나", text);
        Assert.Equal(1, text.Split("시험용공문").Length - 1);
        Assert.DoesNotContain(result.Issues, i => i.Code == "missing-glyph");
    }

    [RhwpFact]
    public async Task MissingGlyph_IsReported()
    {
        var result = await Convert(Save("a.hwpx", SampleHwpx.Create("\u0378")), OutputFormat.Pdf);
        Assert.True(result.Success);
        Assert.Contains("U+0378", Assert.Single(result.Issues, i => i is { Level: IssueLevel.Warning, Code: "missing-glyph" }).Message);
    }

    [RhwpFact]
    public async Task Hwp5_ConvertsToPdfAndHwpx()
    {
        var source = Save("한글 문서.hwp", engine.Hwp, FileKind.Hwp5);
        Assert.True((await Convert(source, OutputFormat.Pdf)).Success);

        var hwpx = await Convert(source, OutputFormat.Hwpx);
        Assert.Contains(hwpx.Issues, i => i is { Level: IssueLevel.Warning, Code: "hwpx-check" });
        var saved = new DetectedFile(Assert.Single(hwpx.Files), FileKind.Hwpx, 0);
        Assert.Contains(SampleHwpx.Body, converter.TryExtractText(saved));
    }

    [RhwpFact]
    public async Task HwpMl_ConvertsWithWarning()
    {
        var result = await Convert(Save("a.hml", SampleHwpx.CreateHwpMl(), FileKind.HwpMl), OutputFormat.Txt);
        Assert.Contains(result.Issues, i => i is { Level: IssueLevel.Warning, Code: "old-format" });
        Assert.Contains(SampleHwpx.Body, File.ReadAllText(Assert.Single(result.Files)));
    }

    [RhwpFact]
    public async Task Text_HasBomAndWindowsLineEndings()
    {
        var bytes = File.ReadAllBytes(Assert.Single((await Convert(Save("a.hwpx", SampleHwpx.Create()), OutputFormat.Txt)).Files));
        Assert.Equal(Encoding.UTF8.GetPreamble(), bytes[..3]);
        var text = Encoding.UTF8.GetString(bytes);
        Assert.Contains(SampleHwpx.Body + "\r\n", text);
        Assert.DoesNotContain("\n", text.Replace("\r\n", ""));
    }

    [RhwpTheory]
    [InlineData(OutputFormat.Png, null, 827, 1169)]
    [InlineData(OutputFormat.Jpg, null, 827, 1169)]
    [InlineData(OutputFormat.Png, 500, 354, 500)]
    public async Task Images_HaveOneFilePerPageAndRightSize(OutputFormat target, int? longSide, int width, int height)
    {
        var result = await Convert(Save("a.hwpx", SampleHwpx.Create()), target, new ConvertOptions { RenderDpi = 100, MaxLongSide = longSide, Color = ColorMode.Gray });
        Assert.Equal(["page-001", "page-002"], result.Files.Select(Path.GetFileNameWithoutExtension));
        using var first = SkiaSharp.SKBitmap.Decode(result.Files[0]);
        using var second = SkiaSharp.SKBitmap.Decode(result.Files[1]);
        Assert.Equal((width, height), (first.Width, first.Height));
        Assert.Equal((height, width), (second.Width, second.Height));
        var bytes = File.ReadAllBytes(result.Files[0]);
        if (target == OutputFormat.Jpg) Assert.Equal([1, 0, 100, 0, 100], bytes[13..18]);
        else Assert.True(bytes.AsSpan().IndexOf("pHYs"u8) > 0);
    }

    [RhwpFact]
    public async Task Passwords_AreAskedCheckedAndNotLeaked()
    {
        const string password = "비밀 1234";
        foreach (var (name, data, kind) in new[] { ("잠금.hwp", engine.LockedHwp(password), FileKind.Hwp5), ("잠금.hwpx", engine.LockedHwpx(password), FileKind.Hwpx) })
        {
            var source = Save(name, data, kind);
            // 판별기가 암호를 놓쳤을 때와 알아봤을 때 모두
            Assert.Equal("password-required", Code(await Convert(source, OutputFormat.Pdf)));
            Assert.Equal("password-required", Code(await Convert(source with { Encrypted = true }, OutputFormat.Pdf)));
            var wrong = await Convert(source, OutputFormat.Pdf, new ConvertOptions { Password = "틀린암호" });
            Assert.Equal("password-wrong", Code(wrong));
            Assert.DoesNotContain("틀린암호", string.Join(" ", wrong.Issues));

            var opened = await Convert(source with { Encrypted = true }, OutputFormat.Txt, new ConvertOptions { Password = password });
            Assert.Contains(opened.Issues, i => i.Code == "password-removed");
            Assert.Contains(SampleHwpx.Body, File.ReadAllText(Assert.Single(opened.Files)));
            Assert.Null(converter.TryExtractText(source));
            Assert.Contains(SampleHwpx.Body, converter.TryExtractText(source, password));
        }
    }

    [RhwpFact]
    public async Task Distribution_IsRefusedWithoutStartingWorker()
    {
        var source = Save("a.hwpx", SampleHwpx.Create()) with { Distribution = true };
        Assert.Equal("distribution", Code(await Convert(source, OutputFormat.Pdf)));
        Assert.Null(converter.TryExtractText(source));
        Assert.Null(converter.WorkerId);
    }

    [RhwpFact]
    public async Task BrokenFiles_FailInKoreanAndNextFileStillWorks()
    {
        var good = SampleHwpx.Create();
        var hwp = engine.Hwp;
        (string Code, DetectedFile File)[] broken =
        [
            ("open-failed", Save("잘림.hwpx", good[..(good.Length / 2)])),
            ("open-failed", Save("잘림.hwp", hwp[..(hwp.Length / 2)], FileKind.Hwp5)),
            ("open-failed", Save("가짜.hwp", "한글 문서인 척하는 글"u8.ToArray(), FileKind.Hwp5)),
            ("empty-file", Save("빈.hwp", [], FileKind.Hwp5)),
            ("file-error", new DetectedFile(Path.Combine(Folder, "없음.hwp"), FileKind.Hwp5, 1)),
        ];
        foreach (var (code, file) in broken)
        {
            var result = await Convert(file, OutputFormat.Pdf);
            Assert.False(result.Success);
            Assert.Equal(code, Code(result));
            Assert.Empty(result.Files);
        }
        Assert.True((await Convert(Save("정상.hwpx", good), OutputFormat.Pdf)).Success);
    }

    [RhwpFact]
    public async Task KilledWorker_IsReplacedOnce()
    {
        var source = Save("a.hwpx", SampleHwpx.Create());
        Assert.True((await Convert(source, OutputFormat.Txt)).Success);
        var first = converter.WorkerId!.Value;
        using (var process = System.Diagnostics.Process.GetProcessById(first)) { process.Kill(); process.WaitForExit(); }
        Assert.True((await Convert(source, OutputFormat.Txt)).Success);
        Assert.NotEqual(first, converter.WorkerId);
    }

    [Fact]
    public void CanConvert_OnlyWhatWasTried()
    {
        DetectedFile File(FileKind kind) => new("a", kind, 1);
        Assert.True(converter.CanConvert(File(FileKind.Hwp3), OutputFormat.Pdf));
        Assert.True(converter.CanConvert(File(FileKind.Hwp5), OutputFormat.Hwpx));
        Assert.False(converter.CanConvert(File(FileKind.Hwpx), OutputFormat.Hwpx));
        Assert.False(converter.CanConvert(File(FileKind.Hwp5), OutputFormat.Docx));
        Assert.False(converter.CanConvert(File(FileKind.Docx), OutputFormat.Pdf));
    }

    static string NoSpaces(string text) => string.Concat(text.Where(c => !char.IsWhiteSpace(c)));

    /// <summary>Progress&lt;T&gt;는 다른 스레드로 넘겨 순서가 섞이므로 바로 받는다.</summary>
    sealed class Collect(List<double> values) : IProgress<double>
    {
        public void Report(double value) => values.Add(value);
    }
}
