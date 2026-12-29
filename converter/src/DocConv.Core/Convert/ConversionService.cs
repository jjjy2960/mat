using System.Diagnostics;

namespace DocConv.Core;

/// <summary>
/// 파일 하나를 바꾼다: 판별 → 작업 폴더에 사본 → 엔진을 차례로 → 결과 검사 → 새 이름으로 저장.
/// 예외를 던지지 않고(취소 포함) JobResult로 답한다. 여러 스레드에서 함께 불러도 된다.
/// </summary>
public sealed class ConversionService
{
    /// <summary>이 비율보다 글자가 적게 남은 결과는 "확인 필요"로도 남기지 않는다.</summary>
    private const double WorthKeeping = 0.5;

    private readonly IReadOnlyList<IConverter> _converters;
    private readonly IPdfService _pdf;
    private readonly IImageService? _images;
    private readonly ISourceTextProvider _texts;
    private readonly AppPaths _paths;
    private readonly ResultVerifier _verifier;
    private readonly EngineGate _gate;

    /// <summary>실행 중에 바꿀 수 있다. 시작한 작업에는 영향이 없다.</summary>
    public ConversionSettings Settings { get; set; }

    public ConversionService(IEnumerable<IConverter> converters, IPdfService pdf, IImageService? images,
        ConversionSettings? settings = null, ISourceTextProvider? texts = null, AppPaths? paths = null)
    {
        _pdf = pdf;
        _images = images;
        _texts = texts ?? new SourceTextReader();
        _paths = paths ?? AppPaths.Default;
        _converters = [.. converters, new BuiltInPdfConverter(pdf, images)];
        _verifier = new ResultVerifier(pdf, images, _texts);
        Settings = settings ?? new();
        _gate = new EngineGate(c => Settings.EngineLimits.TryGetValue(c.Id, out var n) ? n : EngineGate.DefaultLimit(c));
    }

    /// <summary>지금 이 PC에서 바꿀 길이 있는지. 화면에서 고를 수 있는 형식을 보여 줄 때 쓴다.</summary>
    public bool CanConvert(DetectedFile source, OutputFormat target) =>
        source.RefusalReason is null && RoutePlanner.Plan(source, target, _converters).Count > 0;

    public async Task<JobResult> ConvertAsync(ConversionJob job, IProgress<double>? progress = null, CancellationToken ct = default)
    {
        var watch = Stopwatch.StartNew();
        var source = new DetectedFile(job.SourcePath, FileKind.Unknown, 0);
        JobResult Failed(ResultStatus status, string engine, params IReadOnlyList<Issue> issues) =>
            new(job.SourcePath, job.Target, [], status, engine, issues, source.Length, 0, watch.Elapsed);
        try
        {
            source = await Task.Run(() => FileDetector.Detect(job.SourcePath), ct).ConfigureAwait(false);
            if (source.RefusalReason is { } reason) return Failed(ResultStatus.Failed, "", Error(IssueCodes.Refused, reason));

            using var work = _paths.CreateWorkFolder();
            var run = new Run(this, job, Settings, work, progress, ct);
            var outcome = await run.ExecuteAsync(source).ConfigureAwait(false);
            if (outcome.Files.Count == 0) return Failed(ResultStatus.Failed, outcome.Engine, outcome.Issues);

            var folder = job.OutputFolder ?? Path.GetDirectoryName(Path.GetFullPath(job.SourcePath))!;
            var names = Names(job, outcome.Files.Count);
            var outputs = await Task.Run(() => OutputPublisher.PublishAll([.. outcome.Files.Zip(names)], folder, [job.SourcePath], ct), ct).ConfigureAwait(false);
            progress?.Report(1);

            var issues = new List<Issue>(outcome.Issues);
            if (source.ExtensionMismatch)
                issues.Add(new(IssueLevel.Info, IssueCodes.ExtensionMismatch, $"확장자와 달리 실제 내용은 {KindInfo.Label(source.Kind)}입니다."));
            if (source.Encrypted && issues.All(i => i.Code != "password-removed") && outputs.All(o => !FileDetector.Detect(o).Encrypted))
                issues.Add(new(IssueLevel.Info, "password-removed", source.Kind == FileKind.Pdf && OpensWithoutPassword(job.SourcePath)
                    ? "편집이나 복사를 막아 둔 PDF였지만 결과 파일에는 제한이 없습니다." : "원본에는 여는 암호가 있지만 결과 파일에는 암호가 없습니다."));
            var sizes = outputs.Select(o => new FileInfo(o).Length).ToArray();
            issues.RemoveAll(i => i.Code == IssueCodes.OverLimit); // 엔진이 알린 것은 중간 결과의 크기다
            if (job.Options.MaxBytes is { } max && sizes.Any(s => s > max))
                issues.Add(new(IssueLevel.Warning, IssueCodes.OverLimit, source.Kind == FileKind.Pdf && (job.Target == OutputFormat.Tiff || job.Target == OutputFormat.Pdf && job.Options.SplitPages)
                    ? $"{SizeText.Format(sizes.Max())}라 정한 용량({SizeText.Format(max)})을 넘습니다. 여기서는 용량을 줄이지 않으니 PDF를 먼저 줄인 뒤 다시 해 주세요."
                    : $"가장 작게 해도 {SizeText.Format(sizes.Max())}라 정한 용량({SizeText.Format(max)})을 넘습니다."));
            var status = issues.Any(i => i.Level != IssueLevel.Info) ? ResultStatus.NeedsCheck : ResultStatus.Ok;
            return new(job.SourcePath, job.Target, outputs, status, outcome.Engine, issues, source.Length, sizes.Sum(), watch.Elapsed);
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            return Failed(ResultStatus.Canceled, "", new Issue(IssueLevel.Info, IssueCodes.Canceled, "취소했습니다."));
        }
        catch (PublishException e) { return Failed(ResultStatus.Failed, "", Error(IssueCodes.SaveFailed, e.Message)); }
        catch (OutOfMemoryException) { return Failed(ResultStatus.Failed, "", Error(IssueCodes.Unexpected, "메모리가 모자랍니다. 다른 프로그램을 닫고 다시 해 주세요.")); }
        // 파일 하나의 오류가 배치를 멈추지 않게 한다. 예외 글에는 경로나 암호가 섞일 수 있어 종류만 남긴다.
        catch (Exception e) { return Failed(ResultStatus.Failed, "", Error(IssueCodes.Unexpected, $"예상하지 못한 오류가 났습니다({e.GetType().Name}).")); }
    }

    private bool OpensWithoutPassword(string pdf)
    {
        try { return _pdf.GetInfo(pdf).PageCount > 0; }
        catch (Exception e) when (e is not OutOfMemoryException) { return false; }
    }

    private static IEnumerable<string> Names(ConversionJob job, int count)
    {
        var extension = OutputFormatInfo.Extension(job.Target);
        var now = DateTime.Now;
        return Enumerable.Range(1, count).Select(i => job.Naming.Build(job.SourcePath, extension, now, job.Number, count > 1 ? i : null, count));
    }

    /// <summary>한글이 직접 연 결과인지. 아니면 HWP 결과에 "간이 변환"을 붙인다.</summary>
    internal static bool IsHancom(IConverter converter) =>
        converter.Id.Contains("hancom", StringComparison.OrdinalIgnoreCase);

    private static Issue Error(string code, string message) => new(IssueLevel.Error, code, message);

    private sealed record Outcome(IReadOnlyList<string> Files, string Engine, IReadOnlyList<Issue> Issues);

    /// <param name="Recall">글자가 덜 나온 것만 문제일 때 그 비율, 아니면 null</param>
    private sealed record Stage(IReadOnlyList<string> Files, string Engine, IReadOnlyList<Issue> Issues, double? Recall)
    {
        public bool Ok => Issues.All(i => i.Level != IssueLevel.Error);
        /// <summary>글자가 덜 나온 것 말고는 문제가 없어 사람이 보고 쓸 수 있음</summary>
        public bool Keepable => !Ok && Recall >= WorthKeeping && Issues.Where(i => i.Level == IssueLevel.Error).All(i => i.Code == IssueCodes.TextMissing);
    }

    /// <summary>작업 하나의 진행 상태.</summary>
    private sealed class Run(ConversionService owner, ConversionJob job, ConversionSettings settings, WorkFolder work, IProgress<double>? progress, CancellationToken ct)
    {
        private readonly Dictionary<(IConverter, string, OutputFormat, QualityPreset), Stage> _stages = [];
        private readonly List<Issue> _failures = [];
        private DetectedFile _source = null!;
        private SourceText? _text;
        private int? _pages;

        public async Task<Outcome> ExecuteAsync(DetectedFile original)
        {
            var routes = RoutePlanner.Plan(original, job.Target, owner._converters);
            if (routes.Count == 0) return new([], "", [NoRoute(original.Kind)]);
            if (await Task.Run(() => Prepare(original), ct).ConfigureAwait(false) is { } problem) return new([], "", [problem]);

            foreach (var route in settings.StopInsteadOfFallback ? routes.Take(1) : routes)
            {
                if (await TryRouteAsync(route, keepIncomplete: false).ConfigureAwait(false) is { } done)
                    return ReferenceEquals(route.First, routes[0].First) ? done : done with { Issues = [.. done.Issues, FellBack(routes[0].First, route.First)] };
            }
            if (settings.KeepIncompleteResult)
            {
                // 글자가 가장 많이 남은 길을 고른다. 이미 만든 결과를 다시 쓰므로 엔진을 새로 돌리지 않는다.
                var best = routes.Where(r => StageOf(r) is { Keepable: true }).MaxBy(r => StageOf(r)!.Recall);
                if (best is not null && await TryRouteAsync(best, keepIncomplete: true).ConfigureAwait(false) is { } kept) return kept;
            }
            return new([], routes[0].First.DisplayName, [.. _failures.Distinct()]);
        }

        private Stage? StageOf(Route route) =>
            _stages.GetValueOrDefault((route.First, _source.Path, route.ToPdf is null ? job.Target : OutputFormat.Pdf, job.Options.Quality));

        /// <summary>사본을 만들고 원본의 글자·쪽수를 알아 둔다. 문제가 있으면 이유.</summary>
        private Issue? Prepare(DetectedFile original)
        {
            var known = KindInfo.Extensions(original.Kind);
            // .docm을 .docx로 바꿔 부르면 워드가 열지 않는다. 형식에 맞는 확장자는 그대로 둔다.
            var extension = KindInfo.ExtensionOf(original.Path) is var own && known.Contains(own) ? own : known[0];
            var copy = Path.Combine(work.Sub("in"), "source." + extension);
            try
            {
                using (var input = FileDetector.OpenShared(original.Path))
                using (var output = new FileStream(copy, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                    input.CopyTo(output, 1 << 20);
            }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return Error(IssueCodes.ReadFailed, FileDetector.IoReason(e)); }

            // 판별과 복사 사이에 원본이 바뀌었을 수 있으므로 사본을 기준으로 한다.
            _source = FileDetector.Detect(copy);
            if (_source.RefusalReason is { } reason) return Error(IssueCodes.Refused, reason);
            if (_source.Kind == FileKind.Pdf) return OpenPdf();
            if (KindInfo.IsDocument(_source.Kind)) _text = owner._texts.Read(_source);
            else if (_source.Kind is FileKind.Tiff or FileKind.Gif or FileKind.Webp && owner._images is { } images)
            {
                try { _pages = images.GetPageCount(copy); }
                catch (Exception e) when (e is not (OperationCanceledException or OutOfMemoryException)) { return Error(IssueCodes.ReadFailed, "이미지가 손상되어 열리지 않습니다."); }
            }
            return null;
        }

        private Issue? OpenPdf()
        {
            try
            {
                _pages = owner._pdf.GetInfo(_source.Path, job.Options.Password).PageCount;
                return null;
            }
            catch (Exception e) when (e is not (OperationCanceledException or OutOfMemoryException))
            {
                return !_source.Encrypted ? Error(IssueCodes.ReadFailed, Reasons.Damaged)
                    : Error(IssueCodes.PdfPassword, string.IsNullOrEmpty(job.Options.Password) ? "암호가 걸린 PDF입니다. 여는 암호를 넣어 주세요." : "PDF 암호가 맞지 않습니다.");
            }
        }

        private async Task<Outcome?> TryRouteAsync(Route route, bool keepIncomplete)
        {
            var before = new List<Issue>();
            var input = _source;
            var engine = "";
            if (route.ToPdf is { } first)
            {
                var stage = await StageAsync(first, _source, OutputFormat.Pdf, 0, 0.6).ConfigureAwait(false);
                if (!Accept(first, stage, keepIncomplete)) return null;
                before.AddRange(stage.Issues);
                engine = stage.Engine;
                input = FileDetector.Detect(stage.Files[0]);
            }
            foreach (var final in route.Final)
            {
                var stage = await StageAsync(final, input, job.Target, route.ToPdf is null ? 0 : 0.6, 0.95).ConfigureAwait(false);
                if (!Accept(final, stage, keepIncomplete)) continue;
                var made = job.Target == OutputFormat.Pdf && KindInfo.IsDocument(_source.Kind);
                if (made) stage = await Task.Run(() => Finish(stage), ct).ConfigureAwait(false);
                else if (job.Options.StripMetadata && KindInfo.IsDocument(OutputFormatInfo.Kind(job.Target)) && job.Target is not (OutputFormat.Txt or OutputFormat.Csv))
                    stage = stage with { Issues = [.. stage.Issues, new(IssueLevel.Info, IssueCodes.MetadataKept, "문서 파일에는 만든이 이름 같은 정보가 남아 있을 수 있습니다.")] };
                stage = await FitAsync(final, input, stage).ConfigureAwait(false);
                var issues = before.Concat(stage.Issues).Select(i => i.Level == IssueLevel.Error ? i with { Level = IssueLevel.Warning } : i).ToList();
                if (issues.All(i => i.Code != "BuiltInHwp")) issues.AddRange(Simplified(route.First)); // LibreOffice는 스스로 더 센 말로 알린다
                return new(stage.Files, engine.Length > 0 ? engine : stage.Engine, [.. issues.DistinctBy(i => (i.Code, i.Message))]);
            }
            return null;
        }

        /// <summary>문서 엔진이 만든 PDF: 만든이 같은 숨은 정보를 지우고, 문서에는 쓰지 못한 선택을 알린다.</summary>
        private Stage Finish(Stage stage)
        {
            var issues = new List<Issue>(stage.Issues);
            var file = stage.Files[0];
            if (job.Options.StripMetadata)
            {
                var clean = Path.Combine(work.Sub("clean" + _stages.Count), "result.pdf");
                try
                {
                    issues.AddRange(owner._pdf.RemoveHiddenInfo(file, clean, ct));
                    file = clean;
                }
                catch (Exception e) when (e is not (OperationCanceledException or OutOfMemoryException))
                {
                    issues.Add(new(IssueLevel.Warning, IssueCodes.MetadataKept, "만든이 같은 숨은 정보를 지우지 못했습니다."));
                }
            }
            if (job.Options.Color != ColorMode.Color) issues.Add(new(IssueLevel.Info, "color-kept", "문서를 PDF로 바꿀 때는 색을 바꾸지 않습니다."));
            if (job.Options.SplitPages && owner._pdf.GetInfo(file).PageCount > 1)
                issues.Add(new(IssueLevel.Warning, "not-split", "문서는 쪽마다 나누지 않았습니다. 만든 PDF를 다시 넣어 나눠 주세요."));
            return stage with { Files = [file], Issues = issues };
        }

        /// <summary>
        /// 만든 PDF가 정한 용량을 넘으면 품질을 한 단계씩 낮춘다. 끝까지 넘치면 가장 작은 것을 쓴다(넘쳤다는 안내는 저장 뒤에 붙는다).
        /// 이미지는 이미지 엔진이 스스로 용량에 맞춘다.
        /// </summary>
        private async Task<Stage> FitAsync(IConverter converter, DetectedFile input, Stage made)
        {
            if (job.Target != OutputFormat.Pdf || job.Options.MaxBytes is not { } max) return made;
            static long Largest(Stage s) => s.Files.Max(f => new FileInfo(f).Length);
            var best = made;
            foreach (var quality in Enum.GetValues<QualityPreset>().Where(q => q > job.Options.Quality || q == job.Options.Quality && KindInfo.IsDocument(input.Kind)))
            {
                if (Largest(best) <= max) break;
                var options = job.Options with { Quality = quality };
                var next = KindInfo.IsDocument(input.Kind)
                    ? await Task.Run(() => ShrinkPdf(converter, input, made, options), ct).ConfigureAwait(false)
                    : await StageAsync(converter, input, job.Target, 0.9, 0.95, options).ConfigureAwait(false);
                if (next.Ok && Largest(next) < Largest(best)) best = next;
            }
            if (ReferenceEquals(best, made) || Largest(best) > max) return best;
            return best with { Issues = [.. best.Issues, new(IssueLevel.Info, IssueCodes.QualityLowered, "정한 용량에 맞추려고 화질을 낮춰 작게 만들었습니다. 글자가 잘 보이는지 확인해 주세요.")] };
        }

        /// <summary>한글이나 오피스를 다시 돌리는 대신 이미 검사를 마친 PDF를 줄인다.</summary>
        private Stage ShrinkPdf(IConverter converter, DetectedFile document, Stage made, ConvertOptions options)
        {
            var output = Path.Combine(work.Sub("fit-" + options.Quality), "result.pdf");
            try
            {
                var issues = owner._pdf.Shrink(made.Files[0], output, options, ct);
                var pages = owner._pdf.GetInfo(made.Files[0]).PageCount;
                if (owner._pdf.GetInfo(output).PageCount != pages) return Bad(made.Engine, IssueCodes.PagesMissing, "줄인 PDF의 쪽수가 다릅니다.");
                var found = owner._verifier.CheckDocumentPdf(output, document, _text, IsHancom(converter), null, out _, ct);
                return made with { Files = [output], Issues = [.. made.Issues, .. issues, .. found] };
            }
            catch (Exception e) when (e is not (OperationCanceledException or OutOfMemoryException)) { return Bad(made.Engine, IssueCodes.EngineCrashed, "PDF를 줄이지 못했습니다."); }
        }

        private bool Accept(IConverter converter, Stage stage, bool keepIncomplete)
        {
            if (stage.Ok || keepIncomplete && stage.Keepable) return true;
            _failures.AddRange(stage.Issues.Where(i => i.Level == IssueLevel.Error).Select(i => i with { Message = $"{converter.DisplayName}: {i.Message}" }));
            return false;
        }

        private IEnumerable<Issue> Simplified(IConverter first)
        {
            if (KindInfo.IsHwp(_source.Kind) && !IsHancom(first))
                yield return new(IssueLevel.Info, IssueCodes.Simplified, "간이 변환: 한글 없이 바꾼 결과라 모양이 조금 다를 수 있습니다.");
        }

        private async Task<Stage> StageAsync(IConverter converter, DetectedFile input, OutputFormat target, double from, double to, ConvertOptions? options = null)
        {
            options ??= job.Options;
            var key = (converter, input.Path, target, options.Quality);
            if (_stages.TryGetValue(key, out var known)) return known;
            var stage = await RunEngineAsync(converter, input, target, options, new Slice(progress, from, to)).ConfigureAwait(false);
            if (stage.Ok) stage = await Task.Run(() => Verify(converter, input, target, stage), ct).ConfigureAwait(false);
            return _stages[key] = stage;
        }

        private async Task<Stage> RunEngineAsync(IConverter converter, DetectedFile input, OutputFormat target, ConvertOptions options, IProgress<double> slice)
        {
            var folder = work.Sub("e" + _stages.Count);
            EngineResult result;
            try
            {
                var request = new ConvertRequest(input, target, folder, options);
                result = await owner._gate.RunAsync(converter, () => converter.ConvertAsync(request, slice, ct), ct).ConfigureAwait(false);
            }
            catch (OperationCanceledException) when (ct.IsCancellationRequested) { throw; }
            catch (Exception e) { return Bad(converter.DisplayName, IssueCodes.EngineCrashed, $"엔진 오류({e.GetType().Name})"); }

            var name = string.IsNullOrWhiteSpace(result.Engine) ? converter.DisplayName : result.Engine;
            if (!result.Success)
                return new([], name, result.Issues.Any(i => i.Level == IssueLevel.Error) ? result.Issues : [.. result.Issues, Error(IssueCodes.EngineCrashed, "바꾸지 못했습니다.")], null);
            if (result.Files.Count == 0 || !result.Files.All(File.Exists)) return Bad(name, IssueCodes.NoOutput, "결과 파일이 만들어지지 않았습니다.");
            if (!result.Files.All(f => WorkFolder.Contains(folder, f))) return Bad(name, IssueCodes.OutputOutside, "결과가 작업 폴더 밖에 만들어졌습니다.");
            return new(result.Files, name, result.Issues, null);
        }

        private Stage Verify(IConverter converter, DetectedFile input, OutputFormat target, Stage stage)
        {
            double? recall;
            IReadOnlyList<Issue> found;
            var fromDocument = KindInfo.IsDocument(input.Kind);
            if (target == OutputFormat.Pdf && fromDocument)
            {
                if (stage.Files.Count != 1) return Bad(stage.Engine, IssueCodes.OutputDamaged, "PDF가 여러 개로 나뉘었습니다.");
                found = owner._verifier.CheckDocumentPdf(stage.Files[0], input, _text, IsHancom(converter), null, out recall, ct);
            }
            else
            {
                int? expected = fromDocument ? null : _pages;
                if (input.Kind == FileKind.Pdf && _source.Kind != FileKind.Pdf) expected = owner._pdf.GetInfo(input.Path).PageCount;
                found = owner._verifier.CheckFiles(stage.Files, target, input, _text, expected, job.Options.Password, out recall, ct);
            }
            return stage with { Issues = [.. stage.Issues, .. found], Recall = recall };
        }

        private static Stage Bad(string engine, string code, string message) => new([], engine, [Error(code, message)], null);

        private static Issue FellBack(IConverter wanted, IConverter used) =>
            new(IssueLevel.Info, IssueCodes.EngineFallback, $"{Josa.To(wanted.DisplayName)} 바꾸지 못해 {Josa.To(used.DisplayName)} 바꿨습니다.");

        private Issue NoRoute(FileKind kind)
        {
            var label = OutputFormatInfo.Label(job.Target);
            return KindInfo.Targets(kind).Contains(job.Target)
                ? Error(IssueCodes.NoEngine, kind != FileKind.Hwpx && job.Target == OutputFormat.Hwpx
                    ? "HWPX로 바꾸려면 이 PC에 한글이 있고 설정에서 켜져 있어야 합니다."
                    : $"{Josa.Object(KindInfo.Label(kind))} {Josa.To(label)} 바꿀 엔진을 쓸 수 없습니다. 설정에서 엔진 상태를 확인해 주세요.")
                : Error(IssueCodes.Unsupported, $"{Josa.Topic(KindInfo.Label(kind))} {Josa.To(label)} 바꿀 수 없습니다.");
        }
    }

    private sealed class Slice(IProgress<double>? inner, double from, double to) : IProgress<double>
    {
        public void Report(double value) => inner?.Report(from + (to - from) * Math.Clamp(double.IsNaN(value) ? 0 : value, 0, 1));
    }
}
