using System.Text.RegularExpressions;
using DocConv.Core;
using DocConv.Documents.HwpText;
using DocConv.Documents.Processes;

namespace DocConv.Documents.LibreOffice;

/// <summary>
/// 내장 LibreOffice. 파일마다 프로세스 하나를 띄우고 프로필만 다시 쓴다.
/// 한 파일이 멈추거나 죽어도 다음 파일에 영향이 없고, 오래 켜 둘 때 메모리가 쌓이지 않는다.
/// </summary>
public sealed partial class LibreOfficeConverter : IConverter, IDisposable
{
    public const string EngineId = "libreoffice";
    internal const string SelfTestText = "서류변환 자가시험 OK 123";

    private readonly EngineLocation _engine;
    private readonly Func<string, int> _pdfPageCount;
    private readonly HwpTextProvider _hwpText = new();
    private readonly string _sessionDir;
    private readonly Dictionary<ProfileKind, LibreOfficeProfile> _profiles;
    private readonly SemaphoreSlim _selfTestGate = new(1, 1);
    private string? _hwpProblem;
    private bool _hwpTested;

    /// <param name="pdfPageCount">PDF 쪽수를 세는 함수. 열리지 않으면 예외를 던진다. 예: p =&gt; pdf.GetInfo(p).PageCount</param>
    public LibreOfficeConverter(EngineLocation engine, Func<string, int> pdfPageCount)
    {
        _engine = engine;
        _pdfPageCount = pdfPageCount;
        SessionFolders.DeleteStale(engine.StateDir);
        _sessionDir = SessionFolders.Create(engine.StateDir);
        _profiles = Enum.GetValues<ProfileKind>()
            .ToDictionary(k => k, k => new LibreOfficeProfile(Path.Combine(_sessionDir, k.ToString().ToLowerInvariant()), k, engine));
    }

    public string Id => EngineId;
    public string DisplayName => "내장 엔진(LibreOffice)";
    public int Priority => 30;
    public bool IsAvailable => _engine.Soffice is not null;
    /// <summary>파일 하나의 기본 제한 시간. 큰 파일은 1MB마다 5초를 더한다(최대 10분).</summary>
    public TimeSpan BaseTimeout { get; init; } = TimeSpan.FromSeconds(120);

    public bool CanConvert(DetectedFile source, OutputFormat target)
    {
        // 암호는 넘길 방법이 없고, 배포용 문서는 보호를 우회하지 않는다.
        if (source.Encrypted || source.Distribution || source.RefusalReason is not null) return false;
        if (LibreOfficeRoutes.Find(source.Kind, target) is not { } route) return false;
        // HWP 3.0은 LibreOffice가 직접 읽는다. 나머지 HWP는 확장과 자바가 있어야 한다.
        return route.Profile != ProfileKind.Hwp || source.Kind == FileKind.Hwp3 || CanReadHwp;
    }

    private bool CanReadHwp => _engine.HwpExtensionDir is not null && (_engine.JreDir is not null || !OperatingSystem.IsWindows()) && _hwpProblem is null;

    public async Task<EngineResult> ConvertAsync(ConvertRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        if (_engine.Soffice is null) return Fail("EngineMissing", "내장 엔진이 설치되어 있지 않습니다.");
        if (!CanConvert(request.Source, request.Target) || LibreOfficeRoutes.Find(request.Source.Kind, request.Target) is not { } route)
            return Fail("NotSupported", "이 엔진으로 바꿀 수 없는 형식입니다.");
        if (route.Profile == ProfileKind.Hwp && request.Source.Kind != FileKind.Hwp3 && await SelfTestHwpAsync(ct).ConfigureAwait(false) is { } problem)
            return Fail("HwpFilterBroken", problem);
        try
        {
            var result = request.Source.Kind == FileKind.Csv
                ? await ConvertCsvAsync(request, ct).ConfigureAwait(false)
                : await RunAsync(request.Source.Path, request.Source.Kind, request.Target, route, request.WorkDir, ct).ConfigureAwait(false);
            if (result.Success) progress?.Report(1);
            return result;
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException or System.ComponentModel.Win32Exception)
        {
            return Fail("EngineError", "내장 엔진을 실행하지 못했습니다: " + e.Message);
        }
    }

    /// <summary>CSV는 ODS를 거친다. 바로 바꾸면 쪽마다 LibreOffice가 시트 이름과 "Page 1"을 찍는다.</summary>
    private async Task<EngineResult> ConvertCsvAsync(ConvertRequest request, CancellationToken ct)
    {
        var table = CsvText.Read(PlainText.Read(request.Source.Path), KindInfo.ExtensionOf(request.Source.Path) == "tsv");
        if (!table.FitsSheet) return Fail("TooManyRows", "표가 너무 커서 시트 하나(1,048,576줄, 16,384칸)에 들어가지 않습니다. 파일을 나누어 주세요.");
        // PDF에는 적힌 그대로 나와야 한다. 엑셀로 바꿀 때는 금액을 계산할 수 있게 숫자로 두고 알린다.
        var print = request.Target == OutputFormat.Pdf;
        var clean = Path.Combine(request.WorkDir, "Sheet1.csv");
        PlainText.WriteUtf8Bom(clean, table.Csv);
        var toOds = LibreOfficeRoutes.Find(FileKind.Csv, OutputFormat.Ods)! with
        {
            ImportFilter = LibreOfficeRoutes.CsvImport(print ? table.TextColumns.Concat(table.ZeroColumns).Order() : table.TextColumns),
        };
        var result = await RunAsync(clean, FileKind.Csv, OutputFormat.Ods, toOds, request.WorkDir, ct).ConfigureAwait(false);
        if (!result.Success) return result;
        RemovePageHeader(result.Files[0]);
        if (request.Target != OutputFormat.Ods)
            result = await RunAsync(result.Files[0], FileKind.Ods, request.Target, LibreOfficeRoutes.Find(FileKind.Ods, request.Target)!, request.WorkDir, ct).ConfigureAwait(false);
        return !result.Success || print || table.ZeroColumns.Count == 0 ? result
            : result with { Issues = [.. result.Issues, new Issue(IssueLevel.Info, "TrailingZeros", "1.10 같은 값은 숫자로 바뀌어 끝의 0이 보이지 않습니다.")] };
    }

    private static void RemovePageHeader(string ods)
    {
        using var zip = System.IO.Compression.ZipFile.Open(ods, System.IO.Compression.ZipArchiveMode.Update);
        if (zip.GetEntry("styles.xml") is not { } entry) return;
        string xml;
        using (var reader = new StreamReader(entry.Open())) xml = reader.ReadToEnd();
        entry.Delete();
        using var writer = new StreamWriter(zip.CreateEntry("styles.xml").Open());
        writer.Write(PageHeader().Replace(xml, "<style:$1 style:display=\"false\"/>"));
    }

    [GeneratedRegex("<style:(header|footer)>.*?</style:\\1>", RegexOptions.Singleline)] private static partial Regex PageHeader();

    /// <summary>
    /// 견본 HWPX를 글자로 바꿔 내용이 같은지 본다. 확장이나 자바가 망가지면 HWP를 읽을 수 없으므로 한 번 실행할 때마다 처음에 확인한다.
    /// </summary>
    /// <returns>문제가 있으면 한국어 이유, 없으면 null</returns>
    public async Task<string?> SelfTestHwpAsync(CancellationToken ct = default)
    {
        await _selfTestGate.WaitAsync(ct).ConfigureAwait(false);
        try
        {
            if (_hwpTested) return _hwpProblem;
            var dir = Path.Combine(_sessionDir, "selftest");
            Directory.CreateDirectory(dir);
            var sample = Path.Combine(dir, "sample.hwpx");
            SampleHwpx.Write(sample, SelfTestText);
            var route = LibreOfficeRoutes.Find(FileKind.Hwpx, OutputFormat.Txt)!;
            var result = await RunAsync(sample, FileKind.Hwpx, OutputFormat.Txt, route, dir, ct).ConfigureAwait(false);
            var ok = result.Success && PlainText.Read(result.Files[0]).Contains(SelfTestText, StringComparison.Ordinal);
            _hwpProblem = ok ? null : "내장 엔진의 HWP 읽기 시험이 실패했습니다. 프로그램을 다시 설치해 주세요.";
            _hwpTested = true;
            return _hwpProblem;
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException or System.ComponentModel.Win32Exception)
        {
            return "내장 엔진의 HWP 읽기 시험을 하지 못했습니다: " + e.Message;
        }
        finally { _selfTestGate.Release(); }
    }

    private async Task<EngineResult> RunAsync(string source, FileKind kind, OutputFormat target, Route route, string workDir, CancellationToken ct)
    {
        var profile = _profiles[route.Profile];
        await profile.Gate.WaitAsync(ct).ConfigureAwait(false);
        // 한글 이름·긴 경로에서 확장이 실패하므로 짧은 영문 이름의 사본을 쓴다.
        var job = Directory.CreateDirectory(Path.Combine(workDir, "lo" + Guid.NewGuid().ToString("N")[..8])).FullName;
        try
        {
            // CSV는 파일 이름이 시트 이름이 된다
            var input = Path.Combine(job, (kind == FileKind.Csv ? "Sheet1." : "in.") + route.Extension);
            CopyInput(source, kind, input);
            var outDir = Path.Combine(job, "out");
            var timeout = Timeout(new FileInfo(input).Length);
            var lastProblem = "";
            // HWP 확장은 멀쩡한 파일에서도 가끔 실패해서 한 번 더 해 본다.
            for (var attempt = 0; attempt < 2; attempt++)
            {
                if (Directory.Exists(outDir)) Directory.Delete(outDir, recursive: true);
                profile.Prepare();
                var run = await ChildProcess.RunAsync(new ChildStart(_engine.Soffice!, Args(profile, route, input, outDir), timeout)
                {
                    Environment = profile.CreateEnvironment(), WorkingDirectory = job,
                }, ct).ConfigureAwait(false);
                if (run.TimedOut)
                {
                    profile.Delete();
                    return Fail("Timeout", $"{timeout.TotalSeconds:0}초 안에 끝나지 않아 멈췄습니다.");
                }
                // 0과 1은 정상 종료(1은 이 파일을 못 바꿈). 다른 값은 엔진이 죽은 것이라 프로필도 믿지 않는다.
                if (run.ExitCode is not (0 or 1)) profile.Delete();
                lastProblem = run.ExitCode switch
                {
                    0 => Inspect(source, kind, target, outDir) ?? "",
                    1 => "엔진이 파일을 읽거나 저장하지 못했습니다.",
                    _ => "엔진이 갑자기 끝났습니다.",
                };
                if (lastProblem.Length == 0) return Success(kind, target, outDir);
            }
            return Fail("ConvertFailed", "내장 엔진으로 바꾸지 못했습니다. " + lastProblem);
        }
        finally
        {
            if (route.Profile == ProfileKind.Hwp) profile.DeleteLogs();
            profile.Gate.Release();
        }
    }

    private static IReadOnlyList<string> Args(LibreOfficeProfile profile, Route route, string input, string outDir)
    {
        List<string> args = [.. profile.StartArgs()];
        if (route.ImportFilter is not null) args.Add("--infilter=" + route.ImportFilter);
        args.AddRange(["--convert-to", route.ExportFilter, "--outdir", outDir, input]);
        return args;
    }

    private static void CopyInput(string source, FileKind kind, string input)
    {
        // 글자 파일은 UTF-8로 맞춰야 CP949 한글이 깨지지 않는다. HTML은 BOM보다 안에 적힌 글자 코드를 따르므로 그것도 바꾼다.
        if (kind == FileKind.Html) PlainText.WriteUtf8Bom(input, Charset().Replace(PlainText.Read(source), "${1}utf-8"));
        else if (kind == FileKind.Txt) PlainText.WriteUtf8Bom(input, PlainText.Read(source));
        else
        {
            File.Copy(source, input);
            File.SetAttributes(input, FileAttributes.Normal);
        }
    }

    [GeneratedRegex("(<meta[^>]*charset\\s*=\\s*[\"']?)[\\w-]+", RegexOptions.IgnoreCase)] private static partial Regex Charset();

    private TimeSpan Timeout(long bytes) =>
        TimeSpan.FromSeconds(Math.Min(Math.Max(600, BaseTimeout.TotalSeconds), BaseTimeout.TotalSeconds + bytes / 1_000_000 * 5));

    /// <returns>문제가 있으면 이유, 없으면 null</returns>
    private string? Inspect(string source, FileKind kind, OutputFormat target, string outDir)
    {
        var files = Outputs(outDir);
        if (files.Count == 0) return "결과 파일이 만들어지지 않았습니다.";
        if (files.Select(f => OutputCheck.Verify(f, target, _pdfPageCount)).FirstOrDefault(p => p is not null) is { } bad) return bad;
        return target == OutputFormat.Pdf && LibreOfficeRoutes.IsHwp(kind) && LooksLikeGarbage(source, kind, _pdfPageCount(files[0]))
            ? "원본 글자 수에 비해 쪽이 너무 많아 잘못 읽은 것으로 보입니다." : null;
    }

    /// <summary>HWP를 글자 파일로 잘못 읽으면 1쪽짜리가 60쪽, 11쪽짜리가 1,000쪽이 된다.</summary>
    private bool LooksLikeGarbage(string source, FileKind kind, int pages) =>
        pages > 30 && _hwpText.TryExtract(new DetectedFile(source, kind, new FileInfo(source).Length)) is { } text && pages > 10 + text.Length / 20;

    /// <summary>시트마다 나온 CSV는 이름이 아니라 만들어진 차례가 시트 순서다.</summary>
    private static List<string> Outputs(string outDir) =>
        Directory.Exists(outDir) ? [.. Directory.GetFiles(outDir).OrderBy(File.GetLastWriteTimeUtc).ThenBy(f => f, StringComparer.Ordinal)] : [];

    private static EngineResult Success(FileKind kind, OutputFormat target, string outDir)
    {
        var files = Outputs(outDir);
        List<Issue> issues = [];
        if (LibreOfficeRoutes.IsHwp(kind)) issues.Add(target is OutputFormat.Docx or OutputFormat.Odt ? EngineIssues.EditableHwp : EngineIssues.BuiltInHwp);
        if (LibreOfficeRoutes.IsHwp(kind) && target == OutputFormat.Txt)
            issues.Add(new Issue(IssueLevel.Warning, "ShapeTextMayBeMissing", "글상자·도형 안의 글자가 빠질 수 있습니다."));
        if (kind == FileKind.Html) issues.Add(EngineIssues.HtmlResources);
        if (target == OutputFormat.Csv)
        {
            foreach (var file in files) PlainText.WriteUtf8Bom(file, PlainText.Read(file));
            if (files.Count > 1) issues.Add(EngineIssues.SeveralSheets);
        }
        return new EngineResult(true, files, EngineId, issues);
    }

    private static EngineResult Fail(string code, string message) => EngineResult.Fail(EngineId, code, message);

    public void Dispose() => SessionFolders.Delete(_sessionDir);
}
