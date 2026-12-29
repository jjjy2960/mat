using DocConv.Core;

namespace DocConv.Hwp;

/// <summary>
/// 내장 HWP 엔진(rhwp). 별도 프로세스인 DocConv.HwpWorker를 띄워 두고 한 번에 한 파일씩 맡긴다.
/// 작업자가 멈추거나 죽어도 본 프로그램은 계속된다.
/// </summary>
public sealed class HwpWorkerConverter : IConverter, IDisposable
{
    const string EngineId = "rhwp";
    readonly string workerPath;
    readonly HwpWorkerOptions options;
    readonly Lazy<bool> available;
    readonly SemaphoreSlim gate = new(1, 1);
    readonly CancellationTokenSource closing = new();
    WorkerProcess? worker;

    /// <param name="workerPath">DocConv.HwpWorker 실행 파일. 옆에 rhwp와 fonts 폴더가 있어야 한다.</param>
    public HwpWorkerConverter(string workerPath, HwpWorkerOptions? options = null)
    {
        this.workerPath = Path.GetFullPath(workerPath);
        this.options = options ?? new HwpWorkerOptions();
        available = new(() => File.Exists(this.workerPath)
            && File.Exists(Path.Combine(Path.GetDirectoryName(this.workerPath)!, "rhwp", "rhwp_bg.wasm"))
            && File.Exists(Path.Combine(Path.GetDirectoryName(this.workerPath)!, "rhwp", "rhwp.js")));
    }

    public string Id => EngineId;
    public string DisplayName => "내장 HWP 엔진";
    public int Priority => 20;
    public bool IsAvailable => available.Value;

    /// <summary>시험용: 지금 떠 있는 작업자의 PID</summary>
    internal int? WorkerId => worker?.Id;

    public bool CanConvert(DetectedFile source, OutputFormat target) => target switch
    {
        OutputFormat.Pdf or OutputFormat.Png or OutputFormat.Jpg or OutputFormat.Txt => IsHwp(source.Kind),
        OutputFormat.Hwpx => source.Kind == FileKind.Hwp5,
        _ => false,
    };

    static bool IsHwp(FileKind kind) => kind is FileKind.Hwp5 or FileKind.Hwpx or FileKind.Hwp3 or FileKind.HwpMl;

    public async Task<EngineResult> ConvertAsync(ConvertRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        if (!CanConvert(request.Source, request.Target)) return Fail("unsupported", "내장 HWP 엔진이 바꿀 수 없는 형식입니다.");
        if (Refusal(request.Source, request.Options.Password) is { } refusal) return refusal;

        var job = new WorkerJob("", Path.GetFullPath(request.Source.Path), Path.GetFullPath(request.WorkDir), request.Target.ToString().ToLowerInvariant())
        {
            Password = request.Options.Password,
            Dpi = request.Options.RenderDpi,
            JpegQuality = request.Options.Quality switch { QualityPreset.NearOriginal => 90, QualityPreset.Small => 70, _ => 82 },
            Color = request.Options.Color switch { ColorMode.Gray => "gray", ColorMode.BlackWhite => "bw", _ => "color" },
            MaxLongSide = request.Options.MaxLongSide,
        };
        var (reply, failure) = await RunAsync(job, progress is null ? null : progress.Report, ct).ConfigureAwait(false);
        if (reply is null) return failure!;
        if (!reply.Ok) return Fail(reply.ErrorCode ?? "engine-error", reply.Message ?? "내장 HWP 엔진이 이 문서를 처리하지 못했습니다.");
        if (reply.Files.Count == 0 || !reply.Files.All(f => IsInside(job.OutDir, f) && File.Exists(f))) return Fail("no-output", "내장 HWP 엔진이 결과 파일을 남기지 않았습니다.");
        return new(true, reply.Files, EngineId, [.. Issues(request, reply)]);
    }

    /// <summary>
    /// 문서의 글. 결과 검사에서 원본과 비교할 때 쓴다. 파일을 만들지 않는다.
    /// 암호·배포용 문서이거나 읽지 못하면 null.
    /// </summary>
    public string? TryExtractText(DetectedFile source, string? password = null)
    {
        if (!IsHwp(source.Kind) || Refusal(source, password) is not null) return null;
        var job = new WorkerJob("", Path.GetFullPath(source.Path), Path.GetTempPath(), "text") { Password = password };
        // 화면 스레드에서 불러도 서로 기다리며 멈추지 않게 따로 돌린다.
        var (reply, _) = Task.Run(() => RunAsync(job, null, CancellationToken.None)).GetAwaiter().GetResult();
        return reply is { Ok: true } ? reply.Text : null;
    }

    EngineResult? Refusal(DetectedFile source, string? password)
    {
        if (!IsAvailable) return Fail("engine-missing", "내장 HWP 엔진이 설치되어 있지 않습니다. 프로그램을 다시 설치해 주세요.");
        if (source.Distribution) return Fail("distribution",
            "배포용(읽기 전용) 문서입니다. 만든 사람이 복사나 인쇄를 막아 두었을 수 있어 바꾸지 않았습니다. 만든 곳에 일반 문서나 PDF를 요청해 주세요.");
        if (source.Encrypted && string.IsNullOrEmpty(password)) return Fail("password-required", "여는 암호가 걸린 문서입니다. 암호를 넣어 주세요.");
        return null;
    }

    async Task<(WorkerReply? Reply, EngineResult? Failure)> RunAsync(WorkerJob job, Action<double>? progress, CancellationToken caller)
    {
        using var both = CancellationTokenSource.CreateLinkedTokenSource(caller, closing.Token);
        var ct = both.Token;
        try { await gate.WaitAsync(ct).ConfigureAwait(false); }
        catch (OperationCanceledException) when (!caller.IsCancellationRequested) { return (null, Closed()); }
        try
        {
            for (var retried = false; ; retried = true)
            {
                try
                {
                    worker ??= await WorkerProcess.StartAsync(workerPath, options, ct).ConfigureAwait(false);
                    return (await worker.RunAsync(job, progress, options.FileTimeout, ct).ConfigureAwait(false), null);
                }
                catch (OperationCanceledException)
                {
                    StopWorker();
                    if (caller.IsCancellationRequested) throw new OperationCanceledException(caller);
                    return (null, Closed());
                }
                // 같은 문서에서 또 멈출 것이므로 다시 하지 않는다.
                catch (TimeoutException) { StopWorker(); return (null, Fail("timeout", "정해진 시간 안에 끝나지 않아 멈췄습니다.")); }
                catch (WorkerCrashedException)
                {
                    StopWorker();
                    if (retried) return (null, Fail("engine-crashed", "내장 HWP 엔진이 이 문서를 처리하다가 두 번 멈췄습니다."));
                }
            }
        }
        finally { gate.Release(); }
    }

    static IEnumerable<Issue> Issues(ConvertRequest request, WorkerReply reply)
    {
        yield return new(IssueLevel.Info, "simplified", "간이 변환: 한글 프로그램과 쪽 나눔이나 글자 간격이 다를 수 있습니다.");
        if (request.Source.Encrypted) yield return new(IssueLevel.Info, "password-removed", "원본에는 여는 암호가 있지만 결과 파일에는 암호가 없습니다.");
        if (request.Target == OutputFormat.Hwpx) yield return new(IssueLevel.Warning, "hwpx-check", "HWPX로 바꾼 파일은 한글에서 열어 내용과 모양을 확인해 주세요.");
        if (request.Source.Kind is FileKind.Hwp3 or FileKind.HwpMl) yield return new(IssueLevel.Warning, "old-format", "오래된 형식이라 빠진 내용이 있을 수 있습니다. 결과를 원본과 비교해 주세요.");
        if (reply.MissingGlyphs is { Count: > 0 } missing)
            yield return new(IssueLevel.Warning, "missing-glyph", $"표시할 글꼴이 없는 글자가 {missing.Count}종 있어 빈 네모로 나올 수 있습니다({string.Join(", ", missing.Take(5))}{(missing.Count > 5 ? " 등" : "")}).");
        foreach (var warning in reply.Warnings) yield return new(IssueLevel.Warning, warning.Code, warning.Message);
    }

    static bool IsInside(string folder, string path) =>
        Path.GetFullPath(path).StartsWith(Path.TrimEndingDirectorySeparator(folder) + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase);

    static EngineResult Closed() => Fail("engine-closed", "프로그램을 끝내는 중이라 멈췄습니다.");
    static EngineResult Fail(string code, string message) => EngineResult.Fail(EngineId, code, message);

    void StopWorker()
    {
        worker?.Dispose();
        worker = null;
    }

    /// <summary>작업자를 끝낸다. 진행 중인 작업이 있으면 그 작업은 실패로 끝난다.</summary>
    public void Dispose()
    {
        closing.Cancel();
        gate.Wait();
        try { StopWorker(); }
        finally { gate.Release(); }
    }
}
