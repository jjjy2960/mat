namespace DocConv.Core.Tests;

public sealed class ConversionServiceTests : IDisposable
{
    private const string Body = "보조금 신청서입니다. 신청인은 아래 내용을 확인하고 서명하여 기한 안에 제출하여 주시기 바랍니다.";
    private readonly TempFolder _temp = new();
    private readonly AppPaths _paths;
    private readonly string _source;

    public ConversionServiceTests()
    {
        _paths = _temp.AppPaths();
        _source = _temp.Write("보조금 신청서.hwp", CfbBuilder.Hwp5());
    }

    public void Dispose()
    {
        // 성공·실패·취소와 관계없이 작업 폴더가 남지 않아야 한다.
        Assert.Empty(Directory.Exists(_paths.WorkRoot) ? Directory.GetFileSystemEntries(_paths.WorkRoot) : []);
        _temp.Dispose();
    }

    private sealed class Text(string? text, int? pages = null) : ISourceTextProvider
    {
        public SourceText? Read(DetectedFile file) => text is null ? null : new(file.Kind == FileKind.Txt ? File.ReadAllText(file.Path) : text, pages);
    }

    private ConversionService Service(IEnumerable<IConverter> converters, ISourceTextProvider? texts = null, ConversionSettings? settings = null) =>
        new(converters, new FakePdf(), new FakeImages(), settings, texts ?? new Text(Body), _paths);

    private static FakeConverter Engine(string name, int priority, params string[] pages) => FakeConverter.Writing(name, priority, FileKind.Hwp5, OutputFormat.Pdf, FakePdf.Bytes(pages));
    private ConversionJob Job(OutputFormat target = OutputFormat.Pdf) => new(_source, target, new());
    private static string[] Codes(JobResult r) => [.. r.Issues.Select(i => i.Code)];

    [Fact]
    public async Task 순서가_앞선_엔진을_쓰고_원본_옆에_저장한다()
    {
        FakeConverter late = Engine("내장 엔진", 30, Body), first = Engine("한컴 한글", 10, Body);
        var before = File.ReadAllBytes(_source);
        var r = await Service([late, first]).ConvertAsync(Job());
        Assert.Equal((ResultStatus.Ok, "한컴 한글", 0), (r.Status, r.Engine, late.Calls));
        Assert.Equal([_temp.File("보조금 신청서.pdf")], r.Outputs);
        Assert.Empty(r.Issues);
        Assert.Equal(before.Length, r.BytesBefore);
        Assert.Equal(new FileInfo(r.Outputs[0]).Length, r.BytesAfter);
        Assert.Equal(before, File.ReadAllBytes(_source));
        if (AppPaths.IsAscii(Path.GetTempPath())) Assert.True(AppPaths.IsAscii(first.Last!.Source.Path));
        Assert.Equal("source.hwp", Path.GetFileName(first.Last!.Source.Path));
    }

    [Fact]
    public async Task 한글이_아닌_엔진이면_간이_변환이라고_알린다()
    {
        var r = await Service([Engine("rhwp", 20, Body)]).ConvertAsync(Job());
        Assert.Equal(ResultStatus.Ok, r.Status);
        Assert.Equal([IssueCodes.Simplified], Codes(r));
        Assert.StartsWith("간이 변환", r.Reason);
    }

    public static TheoryData<string, byte[]> BadResults => new()
    {
        { "글자가 빠짐", FakePdf.Bytes("보조금 신청서입니다.") },
        { "PDF가 아님", [1, 2, 3, 0, 0] },
        { "빈 파일", [] },
        { "열리지 않음", [.. "%PDF-1.4\n깨짐"u8] },
        { "0쪽", FakePdf.Bytes() },
        { "모두 빈 쪽", FakePdf.Bytes(new FakePdfFile([new(Body, Ink: false)])) },
        { "1,000쪽", FakePdf.Bytes([.. Enumerable.Repeat(Body, 1000)]) },
    };

    [Theory, MemberData(nameof(BadResults))]
    public async Task 성공했다는_말을_믿지_않고_다음_엔진으로_넘어간다(string why, byte[] bad)
    {
        var liar = FakeConverter.Writing("rhwp", 20, FileKind.Hwp5, OutputFormat.Pdf, bad);
        var r = await Service([liar, Engine("내장 엔진", 30, Body)]).ConvertAsync(Job());
        Assert.True(r.Status == ResultStatus.Ok, why);
        Assert.Equal("내장 엔진", r.Engine);
        Assert.Contains(IssueCodes.EngineFallback, Codes(r));
    }

    [Fact]
    public async Task 엔진이_던지거나_폴더_밖의_파일을_돌려줘도_넘어간다()
    {
        var throws = new FakeConverter("가", 1, FileKind.Hwp5, OutputFormat.Pdf, _ => throw new InvalidOperationException("비밀 경로"));
        var outside = new FakeConverter("나", 2, FileKind.Hwp5, OutputFormat.Pdf, _ => new(true, [_source], "나", []));
        var missing = new FakeConverter("다", 3, FileKind.Hwp5, OutputFormat.Pdf, r => new(true, [Path.Combine(r.WorkDir, "없음.pdf")], "다", []));
        var canceled = new FakeConverter("라", 4, FileKind.Hwp5, OutputFormat.Pdf, _ => throw new OperationCanceledException());
        var service = Service([throws, outside, missing, canceled]);
        var failed = await service.ConvertAsync(Job());
        Assert.Equal(ResultStatus.Failed, failed.Status);
        Assert.Equal([IssueCodes.EngineCrashed, IssueCodes.OutputOutside, IssueCodes.NoOutput, IssueCodes.EngineCrashed], Codes(failed));
        Assert.DoesNotContain(failed.Issues, i => i.Message.Contains("비밀"));
        Assert.Empty(failed.Outputs);
        Assert.Single(Directory.GetFiles(_temp.Path));
    }

    [Fact]
    public async Task 설정하면_첫_엔진에서_멈춘다()
    {
        var second = Engine("내장 엔진", 30, Body);
        var r = await Service([Engine("한컴 한글", 10, ""), second], settings: new() { StopInsteadOfFallback = true }).ConvertAsync(Job());
        Assert.Equal((ResultStatus.Failed, 0), (r.Status, second.Calls));
        Assert.StartsWith("한컴 한글: ", r.Reason);
    }

    [Fact]
    public async Task 모든_엔진에서_글자가_덜_나오면_가장_온전한_것을_확인_필요로_남긴다()
    {
        FakeConverter worse = Engine("가", 1, Body[..32]), better = Engine("나", 2, Body[..45]);
        var r = await Service([worse, better]).ConvertAsync(Job());
        Assert.Equal((ResultStatus.NeedsCheck, "나", 1), (r.Status, r.Engine, better.Calls));
        Assert.Contains("결과에 없습니다", r.Reason);
        Assert.Single(r.Outputs);

        var strict = await Service([worse, better], settings: new() { KeepIncompleteResult = false }).ConvertAsync(Job());
        Assert.Equal(ResultStatus.Failed, strict.Status);
        Assert.Equal(ResultStatus.Failed, (await Service([Engine("가", 1, Body[..12])]).ConvertAsync(Job())).Status);
    }

    [Fact]
    public async Task 원본_글자를_뽑을_수_없어도_쓰레기_글자는_걸러낸다()
    {
        var garbage = FakePdf.Bytes([.. Enumerable.Repeat(string.Concat(Enumerable.Repeat("#ţ˙˙˙#€", 20)), 3)]);
        var r = await Service([FakeConverter.Writing("내장 엔진", 30, FileKind.Hwp5, OutputFormat.Pdf, garbage)], new Text(null)).ConvertAsync(Job());
        Assert.Equal((ResultStatus.Failed, IssueCodes.Garbled), (r.Status, Codes(r).Single()));
    }

    [Fact]
    public async Task 쪽수가_다르거나_빈_쪽이_있거나_가로면_확인_필요()
    {
        var blank = await Service([Engine("한글", 10, Body, "")]).ConvertAsync(Job());
        Assert.Equal((ResultStatus.NeedsCheck, IssueCodes.BlankPages), (blank.Status, Codes(blank).Single()));
        Assert.Contains("2쪽", blank.Reason);
        var pages = await Service([Engine("한글", 10, Body)], new Text(Body, 2)).ConvertAsync(Job());
        Assert.Equal((ResultStatus.NeedsCheck, IssueCodes.PageCountDiffers), (pages.Status, Codes(pages).Single()));
        var wide = FakeConverter.Writing("한컴 한글", 10, FileKind.Hwp5, OutputFormat.Pdf, FakePdf.Bytes(new FakePdfFile([new(Body, true, 297, 210)])));
        Assert.Contains(IssueCodes.LandscapeHwp, Codes(await Service([wide]).ConvertAsync(Job())));
    }

    [Fact]
    public async Task 문서를_이미지로_바꿀_때는_PDF를_거쳐_모든_쪽을_만든다()
    {
        var pdf = Engine("한컴 한글", 10, Body, "둘째 쪽");
        var firstPageOnly = FakeConverter.Writing("한컴 한글 그림", 10, FileKind.Hwp5, OutputFormat.Jpg, FakeImages.Bytes(OutputFormat.Jpg));
        var r = await Service([firstPageOnly, pdf]).ConvertAsync(Job(OutputFormat.Jpg));
        Assert.Equal((ResultStatus.Ok, "한컴 한글", 0), (r.Status, r.Engine, firstPageOnly.Calls));
        Assert.Equal(["보조금 신청서-01.jpg", "보조금 신청서-02.jpg"], r.Outputs.Select(Path.GetFileName));
    }

    [Fact]
    public async Task PDF를_거치는_길에서도_다음_엔진과_다음_이미지_엔진으로_넘어간다()
    {
        var lossy = FakeConverter.Writing("이미지 엔진", 10, FileKind.Pdf, OutputFormat.Tiff, FakeImages.Bytes(OutputFormat.Tiff, 1));
        var good = FakeConverter.Writing("이미지 엔진 2", 11, FileKind.Pdf, OutputFormat.Tiff, FakeImages.Bytes(OutputFormat.Tiff, 2));
        var bad = Engine("한컴 한글", 10, "");
        var pdf = Engine("내장 엔진", 30, Body, "둘째 쪽");
        var r = await Service([lossy, good, bad, pdf]).ConvertAsync(Job(OutputFormat.Tiff));
        Assert.Equal((ResultStatus.Ok, "내장 엔진"), (r.Status, r.Engine));
        Assert.Equal((1, 1, 1), (bad.Calls, pdf.Calls, lossy.Calls));
        Assert.Equal([IssueCodes.Simplified, IssueCodes.EngineFallback], Codes(r));
    }

    [Fact]
    public async Task 문서를_글자로_바꾼다()
    {
        var r = await Service([Engine("한컴 한글", 10, Body)]).ConvertAsync(Job(OutputFormat.Txt));
        Assert.Equal(ResultStatus.Ok, r.Status);
        Assert.Contains("서명하여", File.ReadAllText(r.Outputs.Single()));
    }

    [Fact]
    public async Task PDF_암호()
    {
        var path = _temp.Write("잠긴.pdf", FakePdf.Bytes(new FakePdfFile([new(Body)], "비밀번호1")));
        var service = Service([]);
        var none = await service.ConvertAsync(new(path, OutputFormat.Txt, new()));
        Assert.Contains("암호를 넣어", none.Reason);
        var wrong = await service.ConvertAsync(new(path, OutputFormat.Txt, new() { Password = "틀림" }));
        Assert.Contains("맞지 않습니다", wrong.Reason);
        Assert.DoesNotContain("틀림", string.Join("", wrong.Issues));
        Assert.Equal(ResultStatus.Ok, (await service.ConvertAsync(new(path, OutputFormat.Txt, new() { Password = "비밀번호1" }))).Status);
    }

    [Fact]
    public async Task 스캔_TIFF의_쪽이_빠지면_실패()
    {
        var path = _temp.Write("스캔.tif", FakeImages.Bytes(OutputFormat.Tiff, 3));
        var one = FakeConverter.Writing("이미지", 10, FileKind.Tiff, OutputFormat.Pdf, FakePdf.Bytes(""));
        var r = await Service([one]).ConvertAsync(new(path, OutputFormat.Pdf, new()));
        Assert.Equal((ResultStatus.Failed, IssueCodes.PagesMissing), (r.Status, Codes(r).Single()));
        var all = FakeConverter.Writing("이미지", 10, FileKind.Tiff, OutputFormat.Pdf, FakePdf.Bytes("", "", ""));
        Assert.Equal(ResultStatus.Ok, (await Service([all]).ConvertAsync(new(path, OutputFormat.Pdf, new()))).Status);
    }

    [Fact]
    public async Task 바꿀_수_없는_이유를_알린다()
    {
        var service = Service([]);
        Assert.Equal([IssueCodes.Refused], Codes(await service.ConvertAsync(new(_temp.Write("a.dwg", "AC1032"), OutputFormat.Pdf, new()))));
        Assert.Equal([IssueCodes.NoEngine], Codes(await service.ConvertAsync(Job())));
        Assert.Contains("한글이 있고", (await service.ConvertAsync(Job(OutputFormat.Hwpx))).Reason);
        Assert.Equal([IssueCodes.Unsupported], Codes(await service.ConvertAsync(Job(OutputFormat.Xlsx))));
        Assert.Equal([IssueCodes.Refused], Codes(await service.ConvertAsync(new(_temp.File("없음.hwp"), OutputFormat.Pdf, new()))));
        Assert.False(service.CanConvert(FileDetector.Detect(_source), OutputFormat.Pdf));
        Assert.True(Service([Engine("가", 1, "")]).CanConvert(FileDetector.Detect(_source), OutputFormat.Jpg));
        var off = Engine("가", 1, Body);
        off.IsAvailable = false;
        Assert.Equal([IssueCodes.NoEngine], Codes(await Service([off]).ConvertAsync(Job())));
    }

    [Fact]
    public async Task 저장하지_못하면_이유를_알린다()
    {
        var file = _temp.Write("폴더 아님", "x");
        var r = await Service([Engine("한글", 1, Body)]).ConvertAsync(Job() with { OutputFolder = Path.Combine(file, "안") });
        Assert.Equal((ResultStatus.Failed, IssueCodes.SaveFailed), (r.Status, Codes(r).Single()));
    }

    [Fact]
    public async Task 내장_엔진은_이름에_한글이_있어도_간이_변환이라고_알린다()
    {
        var r = await Service([Engine("내장 한글 엔진", 20, Body)]).ConvertAsync(Job());
        Assert.Contains(IssueCodes.Simplified, Codes(r));
    }

    [Fact]
    public async Task 용량이_넘고_확장자가_다르면_알린다()
    {
        var path = _temp.Write("확장자 틀림.doc", CfbBuilder.Hwp5());
        var engine = Engine("한글", 1, Body);
        var r = await Service([engine]).ConvertAsync(new(path, OutputFormat.Pdf, new() { MaxBytes = 10 }));
        Assert.Equal([IssueCodes.ExtensionMismatch, IssueCodes.OverLimit], Codes(r));
        Assert.Equal(ResultStatus.NeedsCheck, r.Status);
        Assert.EndsWith(".hwp", engine.Last!.Source.Path);
    }

    [Fact]
    public async Task 매크로_문서의_확장자는_사본에서도_지킨다()
    {
        var path = _temp.Zip("매크로.docm", ("[Content_Types].xml", ""), ("word/document.xml", "<x/>"));
        var engine = FakeConverter.Writing("워드", 10, FileKind.Docx, OutputFormat.Pdf, FakePdf.Bytes(Body));
        Assert.Equal(ResultStatus.Ok, (await Service([engine]).ConvertAsync(new(path, OutputFormat.Pdf, new()))).Status);
        Assert.Equal("source.docm", Path.GetFileName(engine.Last!.Source.Path));
    }

    private static readonly Func<QualityPreset, int> Padding = q => q switch { QualityPreset.NearOriginal => 9000, QualityPreset.Normal => 5000, _ => 1000 };

    [Fact]
    public async Task 사진을_PDF로_바꾼_결과가_크면_품질을_낮춰_다시_만든다()
    {
        var photo = _temp.Write("도면.jpg", FakeImages.Bytes(OutputFormat.Jpg));
        var engine = new FakeConverter("이미지", 10, FileKind.Jpg, OutputFormat.Pdf, r =>
        {
            var path = Path.Combine(r.WorkDir, "a.pdf");
            File.WriteAllBytes(path, FakePdf.Bytes(new FakePdfFile([new("")], null, Padding(r.Options.Quality))));
            return new(true, [path], "이미지", []);
        });
        Task<JobResult> Fit(long max, QualityPreset q = QualityPreset.NearOriginal) => Service([engine]).ConvertAsync(new(photo, OutputFormat.Pdf, new() { Quality = q, MaxBytes = max }));

        var normal = await Fit(6000);
        Assert.Equal((ResultStatus.Ok, IssueCodes.QualityLowered, 2), (normal.Status, Codes(normal).Single(), engine.Calls));
        Assert.InRange(normal.BytesAfter, 5000, 6000);

        var tooSmall = await Fit(500);
        Assert.Equal((ResultStatus.NeedsCheck, IssueCodes.OverLimit), (tooSmall.Status, Codes(tooSmall).Single()));
        Assert.InRange(tooSmall.BytesAfter, 1000, 2000);
        Assert.Empty((await Fit(20_000)).Issues);
        Assert.Empty((await Fit(2000, QualityPreset.Small)).Issues);
    }

    [Fact]
    public async Task 문서로_만든_PDF가_크면_문서_엔진은_다시_돌리지_않고_PDF를_줄인다()
    {
        var engine = FakeConverter.Writing("한컴 한글", 10, FileKind.Hwp5, OutputFormat.Pdf, FakePdf.Bytes(new FakePdfFile([new(Body)], null, 9000)));
        var pdf = new FakePdf { ShrinkTo = (_, o) => Padding(o.Quality) };
        var service = new ConversionService([engine], pdf, null, null, new Text(Body), _paths);
        var job = Job() with { Options = new() { MaxBytes = 3000 } };
        var r = await service.ConvertAsync(job);
        Assert.Equal((ResultStatus.Ok, IssueCodes.QualityLowered, 1), (r.Status, Codes(r).Single(), engine.Calls));
        Assert.InRange(r.BytesAfter, 1000, 3000);
        Assert.Equal(Body, FakePdf.Open(r.Outputs[0]).Pages.Single().Text);

        pdf.ShrinkTo = (_, _) => throw new InvalidOperationException();
        r = await service.ConvertAsync(job);
        Assert.Equal((ResultStatus.NeedsCheck, IssueCodes.OverLimit), (r.Status, Codes(r).Single()));
    }

    [Fact]
    public async Task 취소하면_결과를_남기지_않는다()
    {
        using var stop = new CancellationTokenSource();
        var slow = new FakeConverter("한글", 1, FileKind.Hwp5, OutputFormat.Pdf, _ => { stop.Cancel(); stop.Token.ThrowIfCancellationRequested(); return null!; });
        var r = await Service([slow]).ConvertAsync(Job(), null, stop.Token);
        Assert.Equal(ResultStatus.Canceled, r.Status);
        Assert.Single(Directory.GetFiles(_temp.Path));
    }

    [Fact]
    public async Task 문서_엔진은_한_번에_하나만_돈다()
    {
        int running = 0, most = 0;
        var engine = new FakeConverter("libreoffice", 30, FileKind.Hwp5, OutputFormat.Pdf, r =>
        {
            most = Math.Max(most, Interlocked.Increment(ref running));
            Thread.Sleep(15);
            Interlocked.Decrement(ref running);
            var path = Path.Combine(r.WorkDir, "a.pdf");
            File.WriteAllBytes(path, FakePdf.Bytes(Body));
            return new(true, [path], "", []);
        });
        var results = await new BatchRunner(Service([engine]), 6).RunAsync([.. Enumerable.Repeat(Job(), 8)]);
        Assert.All(results, r => Assert.Equal(ResultStatus.Ok, r.Status));
        Assert.Equal(1, most);
        Assert.Equal(8, results.Select(r => r.Outputs[0]).Distinct().Count());
        Assert.Equal("libreoffice", results[0].Engine);
    }

    [Theory]
    [InlineData("")]
    [InlineData("전혀 다른 글")]
    public async Task 검사에_걸린_엔진의_그림은_쓰지_않고_다음_엔진으로_간다(string drawn)
    {
        var both = new FakeConverter("rhwp", 20, FileKind.Hwp5, OutputFormat.Pdf, r =>
        {
            var file = Path.Combine(r.WorkDir, "out");
            File.WriteAllBytes(file, r.Target == OutputFormat.Pdf ? FakePdf.Bytes(drawn) : FakeImages.Bytes(OutputFormat.Jpg));
            return new(true, [file], "rhwp", []);
        }) { Also = OutputFormat.Jpg };
        var next = Engine("LibreOffice", 30, Body);
        var r = await Service([both, next]).ConvertAsync(Job(OutputFormat.Jpg));
        Assert.Equal(1, next.Calls);
        Assert.Contains(IssueCodes.EngineFallback, Codes(r));
    }

    [Theory]
    [InlineData(OutputFormat.Txt)]
    [InlineData(OutputFormat.Png)]
    public async Task 복사나_인쇄를_막은_PDF는_바꾸지_않는다(OutputFormat target)
    {
        var locked = _temp.Write("제한.pdf", FakePdf.Bytes(new FakePdfFile([new("비밀")], null, 0, Locked: true)));
        var r = await Service([]).ConvertAsync(new(locked, target, new()));
        Assert.Equal(ResultStatus.Failed, r.Status);
        Assert.Contains("restricted", Codes(r));
    }

    [Fact]
    public async Task 문서는_작게를_골라도_용량에_맞춘다()
    {
        var big = FakeConverter.Writing("한컴 한글", 10, FileKind.Hwp5, OutputFormat.Pdf, FakePdf.Bytes(new FakePdfFile([new(Body)], null, 9000)));
        var pdf = new FakePdf { ShrinkTo = (_, _) => 100 };
        var service = new ConversionService([big], pdf, new FakeImages(), null, null, _temp.AppPaths());
        var r = await service.ConvertAsync(new(_source, OutputFormat.Pdf, new() { Quality = QualityPreset.Small, MaxBytes = 2000 }));
        Assert.InRange(r.BytesAfter, 1, 2000);
        Assert.DoesNotContain(IssueCodes.OverLimit, Codes(r));
        Assert.Equal(1, pdf.Cleaned);
    }

    [Fact]
    public async Task 문서에_쓰지_못한_선택과_풀린_암호를_알린다()
    {
        var r = await Service([Engine("한컴 한글", 10, Body, Body)]).ConvertAsync(new(_source, OutputFormat.Pdf, new() { Color = ColorMode.Gray, SplitPages = true }));
        Assert.Contains("color-kept", Codes(r));
        Assert.Contains("not-split", Codes(r));
        Assert.Equal(ResultStatus.NeedsCheck, r.Status);

        var secret = _temp.Write("암호.pdf", FakePdf.Bytes(new FakePdfFile([new("글")], "x")));
        var opened = await Service([]).ConvertAsync(new(secret, OutputFormat.Png, new() { Password = "x" }));
        Assert.Equal(["password-removed"], Codes(opened));
        Assert.Equal(ResultStatus.Ok, opened.Status);
    }
}
