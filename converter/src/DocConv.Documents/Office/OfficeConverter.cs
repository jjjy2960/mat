using System.Text;
using DocConv.Core;

namespace DocConv.Documents.Office;

/// <summary>PC에 깔린 한글·오피스로 바꾸는 엔진의 공통 부분. 실제 호출은 DocConv.OfficeWorker.exe가 한다.</summary>
public abstract class OfficeConverter : IConverter, IDisposable
{
    private readonly Func<string, int> _pdfPageCount;
    private readonly Func<bool> _isInstalled;
    private protected OfficeWorkerClient Client { get; }

    private protected OfficeConverter(OfficeWorkerClient client, Func<string, int> pdfPageCount, Func<bool> isInstalled)
    {
        Client = client;
        _pdfPageCount = pdfPageCount;
        _isInstalled = isInstalled;
    }

    public abstract string Id { get; }
    public abstract string DisplayName { get; }
    public int Priority => 10;
    public virtual bool IsAvailable => _isInstalled() && DisabledReason is null;
    /// <summary>이번 실행에서 쓰지 않게 된 까닭. 화면에 그대로 보여 줄 수 있다.</summary>
    public string? DisabledReason => Client.DisabledReason;
    public TimeSpan BaseTimeout { get; init; } = TimeSpan.FromSeconds(120);

    private protected abstract IReadOnlyCollection<FileKind> Sources { get; }
    private protected abstract IReadOnlyCollection<OutputFormat> Targets { get; }
    /// <summary>여는 암호를 프로그램에 넘길 수 있는지</summary>
    private protected virtual bool AcceptsPassword => false;

    public virtual bool CanConvert(DetectedFile source, OutputFormat target) =>
        Sources.Contains(source.Kind) && Targets.Contains(target) && !source.Distribution && source.RefusalReason is null
        && (!source.Encrypted || AcceptsPassword)
        && !source.Kind.ToString().Equals(target.ToString(), StringComparison.OrdinalIgnoreCase);

    /// <returns>쓰면 안 되는 까닭. 괜찮으면 null</returns>
    private protected virtual Issue? Refuse(DetectedFile source) => RemoteLinks.Exist(source)
        ? new Issue(IssueLevel.Warning, "RemoteLink", $"인터넷이나 다른 컴퓨터의 파일에 연결된 문서라 {Josa.With(DisplayName)} 열지 않습니다.") : null;
    private protected virtual Task<string?> PrepareAsync(CancellationToken ct) => Task.FromResult<string?>(null);
    private protected virtual IEnumerable<Issue> Review(ConvertRequest request) => [];

    public async Task<EngineResult> ConvertAsync(ConvertRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        if (!IsAvailable) return Fail("NotAvailable", DisabledReason ?? $"{Josa.Object(DisplayName)} 쓸 수 없습니다.");
        if (!CanConvert(request.Source, request.Target)) return Fail("NotSupported", "이 엔진으로 바꿀 수 없는 형식입니다.");
        if (request.Source.Encrypted && string.IsNullOrEmpty(request.Options.Password)) return Fail("PasswordRequired", "여는 암호가 필요한 문서입니다.");
        try
        {
            if (Refuse(request.Source) is { } refusal) return new EngineResult(false, [], Id, [refusal]);
            if (await PrepareAsync(ct).ConfigureAwait(false) is { } problem) return Fail("SelfTestFailed", problem);
            var result = await RunAsync(request, ct).ConfigureAwait(false);
            if (result.Success) progress?.Report(1);
            return result;
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException)
        {
            return Fail("EngineError", $"{Josa.With(DisplayName)} 바꾸지 못했습니다: {e.Message}");
        }
    }

    private async Task<EngineResult> RunAsync(ConvertRequest request, CancellationToken ct)
    {
        // 승인 DLL과 오피스가 짧은 영문 이름의 사본만 보게 한다. 새로 쓴 사본에는 인터넷 표시가 없어 제한된 보기로 열리지 않는다.
        var job = Directory.CreateDirectory(Path.Combine(Path.GetFullPath(request.WorkDir), "of" + Guid.NewGuid().ToString("N")[..8])).FullName;
        var input = Path.Combine(job, "in." + Extension(request.Source));
        await CopyWithoutZoneMarkAsync(request.Source, input, ct).ConfigureAwait(false);
        var format = request.Target.ToString().ToLowerInvariant();
        var command = new WorkerCommand("convert", Source: input, Output: Path.Combine(job, "out." + format), Format: format,
            Password: request.Source.Encrypted ? request.Options.Password : null);
        var timeout = BaseTimeout + TimeSpan.FromSeconds(Math.Min(480, request.Source.Length / 1_000_000 * 5));
        var reply = await Client.RunAsync(command, job, timeout, ct).ConfigureAwait(false);
        if (reply.Type != "done") return Fail(reply.Code ?? "ConvertFailed", reply.Message ?? $"{Josa.With(DisplayName)} 바꾸지 못했습니다.");

        var files = reply.Files ?? [];
        if (files.Count == 0) return Fail("BadOutput", "결과 파일이 만들어지지 않았습니다.");
        if (files.Select(f => OutputCheck.Verify(f, request.Target, _pdfPageCount)).FirstOrDefault(p => p is not null) is { } bad) return Fail("BadOutput", bad);
        List<Issue> issues = [.. Review(request)];
        if (request.Target == OutputFormat.Pdf && reply.Pages > 0 && reply.Pages != _pdfPageCount(files[0])) issues.Add(EngineIssues.PageCountDiffers);
        if (request.Target is OutputFormat.Txt or OutputFormat.Csv)
            foreach (var file in files) PlainText.WriteUtf8Bom(file, ReadText(file));
        if (files.Count > 1) issues.Add(EngineIssues.SeveralSheets);
        return new EngineResult(true, files, Id, issues);
    }

    private static string Extension(DetectedFile source)
    {
        // 매크로·서식 파일(.xlsm, .dotx 등)을 .xlsx로 바꿔 부르면 오피스가 열지 않는다.
        var own = KindInfo.ExtensionOf(source.Path);
        if (source.Kind is FileKind.Docx or FileKind.Xlsx or FileKind.Pptx && KindInfo.Extensions(source.Kind).Contains(own)) return own;
        return source.Kind switch
        {
            FileKind.Hwp3 or FileKind.Hwp5 => "hwp",
            FileKind.HwpMl => "hml",
            _ => source.Kind.ToString().ToLowerInvariant(),
        };
    }

    private static async Task CopyWithoutZoneMarkAsync(DetectedFile source, string input, CancellationToken ct)
    {
        // 텍스트는 워드가 글자 코드를 묻는 창을 띄우지 않게 UTF-8(BOM)로 맞춘다.
        if (source.Kind == FileKind.Txt)
        {
            PlainText.WriteUtf8Bom(input, PlainText.Read(source.Path));
            return;
        }
        await using var from = new FileStream(source.Path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete, 81920, useAsync: true);
        await using var to = new FileStream(input, FileMode.CreateNew, FileAccess.Write, FileShare.None, 81920, useAsync: true);
        await from.CopyToAsync(to, ct).ConfigureAwait(false);
    }

    /// <summary>한글의 "UNICODE" 저장은 BOM이 없을 수 있어 0이 섞여 있으면 UTF-16으로 읽는다.</summary>
    private static string ReadText(string path)
    {
        var bytes = File.ReadAllBytes(path);
        return bytes is [not (0xFF or 0xFE), ..] && bytes.AsSpan(0, Math.Min(bytes.Length, 4096)).Contains((byte)0) ? Encoding.Unicode.GetString(bytes) : PlainText.Decode(bytes);
    }

    private protected EngineResult Fail(string code, string message) => EngineResult.Fail(Id, code, message);

    private protected static OfficeWorkerClient CreateClient(EngineLocation engine, string app, string displayName, WorkerLimits? limits = null)
    {
        IHwpGate? gate = null;
        Func<int, IServerProcess?> open = _ => null;
        if (OperatingSystem.IsWindows())
        {
            open = ServerProcess.Open;
            if (app == "hangul" && engine.HwpGateDll is { } dll)
            {
                var registration = new HwpGateRegistration(dll, Path.Combine(engine.StateDir, "hwpgate.lock"));
                registration.RemoveLeftover();
                gate = registration;
            }
        }
        return new OfficeWorkerClient(app, displayName, () => new WorkerProcess(engine.OfficeWorkerExe ?? throw new FileNotFoundException("작업자가 없습니다.")), open, gate, limits ?? new WorkerLimits());
    }

    /// <summary>등록만 본다. 정말 되는지는 처음 쓸 때 만들어 봐야 안다.</summary>
    private protected static Func<bool> Installed(EngineLocation engine, string progId)
    {
        var found = new Lazy<bool>(() => OperatingSystem.IsWindows() && engine.OfficeWorkerExe is not null && HasClass(progId));
        return () => found.Value;
    }

    [System.Runtime.Versioning.SupportedOSPlatform("windows")]
    private static bool HasClass(string progId)
    {
        using var key = Microsoft.Win32.Registry.ClassesRoot.OpenSubKey(progId + @"\CLSID");
        return key?.GetValue(null) is string { Length: > 0 };
    }

    public void Dispose()
    {
        Client.Dispose();
        GC.SuppressFinalize(this);
    }
}
