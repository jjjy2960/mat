using DocConv.Core;
using DocConv.Documents;
using DocConv.Documents.LibreOffice;
using DocConv.Documents.Office;
using DocConv.Hwp;
using DocConv.Imaging;
using DocConv.Pdf;
using DocConv.Session;

namespace DocConv.Engines;

/// <param name="Available">지금 이 PC에서 쓸 수 있는지</param>
/// <param name="Note">쓸 수 없을 때의 이유</param>
public sealed record EngineStatus(string Name, string For, bool Available, string Note);

/// <summary>프로그램이 쓰는 부품을 한 번 만들어 화면과 명령줄이 함께 쓴다. 설정은 실행 중에 바뀔 수 있어 그때그때 물어본다.</summary>
public sealed class EngineSet : IDisposable
{
    readonly HancomConverter hancom;
    readonly OfficeSwitch[] office;
    readonly HwpWorkerConverter hwp;
    readonly LibreOfficeConverter libreOffice;
    readonly IConverter[] converters;
    readonly Func<AppSettings> settings;

    public AppPaths Paths { get; }
    public IImageService Images { get; }
    public IPdfService Pdf { get; }
    public PageRenderer Renderer { get; }
    public PageExporter Exporter { get; }
    public ConversionService Conversion { get; }
    public SubmissionPlanner Planner { get; }

    public EngineSet(string appDir, AppPaths paths, Func<AppSettings> settings)
    {
        Paths = paths;
        this.settings = settings;
        Images = new ImageService();
        Pdf = new PdfService(Images);
        var editor = new PageEditor();
        Renderer = new(Images, Pdf, editor, (source, edits, number, count, issues) => editor.Render(source, edits, number, count, issues));
        Exporter = new(Renderer, Images, Pdf, PageEditor.MaskAreasInResult, paths);

        var found = EngineLocation.Find(appDir);
        int Pages(string pdf) => Pdf.GetInfo(pdf).PageCount;
        hancom = new(found, Pages, () => settings().HancomEnabled);
        office = [.. new OfficeConverter[] { new WordConverter(found, Pages), new ExcelConverter(found, Pages), new PowerPointConverter(found, Pages) }
            .Select(c => new OfficeSwitch(c, () => settings().OfficeEnabled))];
        hwp = new(FindHwpWorker(appDir), new HwpWorkerOptions { FontFolders = found.FontsDir is { } fonts ? [fonts] : [] });
        libreOffice = new(found, Pages);
        converters = [new ImageConverter(), new ImageToPdfConverter(Images, Pdf), new PdfConverter(Images), hancom, .. office, hwp, libreOffice];
        Conversion = new(converters, Pdf, Images, settings().ToConversionSettings(), paths: paths);
        Planner = new(Conversion, Pdf, Images, paths);
    }

    /// <summary>설치본은 hwp 폴더, 시험할 때는 실행 파일 옆에 있다. 개발 빌드(DOCCONV_ENGINE을 정한 때)에서는 작업자 프로젝트의 것을 쓴다.</summary>
    static string FindHwpWorker(string appDir)
    {
        string name = OperatingSystem.IsWindows() ? "DocConv.HwpWorker.exe" : "DocConv.HwpWorker";
        List<string> places = [Path.Combine(appDir, "hwp", name), Path.Combine(appDir, name)];
        var build = new DirectoryInfo(appDir.TrimEnd(Path.DirectorySeparatorChar)); // src/DocConv.Cli/bin/Debug/net10.0
        if (Environment.GetEnvironmentVariable("DOCCONV_ENGINE") is { Length: > 0 } && build.Parent is { } configuration && configuration.Parent?.Parent?.Parent is { } src)
            places.Add(Path.Combine(src.FullName, "DocConv.HwpWorker", "bin", configuration.Name, "net10.0", name));
        return places.FirstOrDefault(File.Exists) ?? places[0];
    }

    public IReadOnlyList<EngineStatus> Status()
    {
        static string Why(OfficeConverter c, bool on) => c.IsAvailable && on ? "" : !on ? "꺼 두었습니다" : c.DisabledReason ?? "이 PC에 없습니다";
        return
        [
            new("한컴 한글", "한글 문서", hancom.IsAvailable, hancom.IsAvailable ? "" : hancom.DisabledReason ?? "꺼 두었거나 이 PC에 없습니다"),
            new("워드·엑셀·파워포인트", "오피스 문서", office.Any(o => o.IsAvailable), string.Join(", ", office.Where(o => !o.IsAvailable).Select(o => $"{o.DisplayName}: {Why(o.Inner, o.On)}"))),
            new("내장 HWP 엔진(rhwp)", "한글이 없을 때 HWP·HWPX", hwp.IsAvailable, hwp.IsAvailable ? "" : "프로그램 폴더에 엔진이 없습니다. 다시 설치해 주세요"),
            new("내장 엔진(LibreOffice)", "오피스 문서, 다른 엔진이 실패했을 때", libreOffice.IsAvailable, libreOffice.IsAvailable ? "" : "프로그램 폴더에 엔진이 없습니다. 다시 설치해 주세요"),
            new("그림 보정", "모서리 펴기, 배경 정리", ImagingRuntime.CheckOpenCv(out var note), note),
        ];
    }

    /// <summary>쓸 수 있는 문서 엔진을 견본으로 시험한다. 문제가 없으면 빈 목록.</summary>
    public async Task<IReadOnlyList<string>> SelfTestAsync(CancellationToken ct = default)
    {
        var problems = new List<string>();
        if (hancom.IsAvailable && await hancom.SelfTestAsync(ct).ConfigureAwait(false) is { } h) problems.Add("한컴 한글: " + h);
        if (libreOffice.IsAvailable && await libreOffice.SelfTestHwpAsync(ct).ConfigureAwait(false) is { } l) problems.Add("내장 엔진: " + l);
        // 쓸 수 없는 엔진은 위에서 건너뛰므로, 시험하지 않은 것을 "잘 됨"으로 보이지 않게 따로 알린다
        if (settings().HancomEnabled && !hancom.IsAvailable && !problems.Any(p => p.StartsWith("한컴 한글")))
            problems.Add("한컴 한글: " + (hancom.DisabledReason ?? "이 PC에 한글이 없거나 승인 파일(HwpGate.dll)이 없습니다."));
        if (hwp.IsAvailable && !await HwpWorksAsync(ct).ConfigureAwait(false)) problems.Add("내장 HWP 엔진: 견본을 바꾸지 못했습니다. 프로그램을 다시 설치해 주세요.");
        if (!hwp.IsAvailable) problems.Add("내장 HWP 엔진: 프로그램 폴더에 엔진이 없습니다. 다시 설치해 주세요.");
        if (!libreOffice.IsAvailable) problems.Add("내장 엔진: 프로그램 폴더에 엔진이 없습니다. 다시 설치해 주세요.");
        return problems;
    }

    async Task<bool> HwpWorksAsync(CancellationToken ct)
    {
        using var work = Paths.CreateWorkFolder();
        try
        {
            string sample = Path.Combine(work.Path, "sample.hwpx");
            SampleHwpx.Write(sample, LibreOfficeConverter.SelfTestText);
            var made = await hwp.ConvertAsync(new(FileDetector.Detect(sample), OutputFormat.Pdf, work.Sub("out"), new()), null, ct).ConfigureAwait(false);
            static string Bare(string text) => string.Concat(text.Where(c => !char.IsWhiteSpace(c)));
            return made.Success && made.Files.Count > 0 && Bare(Pdf.ExtractText(made.Files[0], 0)).Contains(Bare(LibreOfficeConverter.SelfTestText));
        }
        catch (Exception e) when (e is not (OperationCanceledException or OutOfMemoryException)) { return false; }
    }

    public void Dispose()
    {
        foreach (var c in converters) (c as IDisposable)?.Dispose();
    }

    /// <summary>설정에서 오피스를 끄면 없는 것처럼 답한다.</summary>
    sealed class OfficeSwitch(OfficeConverter inner, Func<bool> isOn) : IConverter, IDisposable
    {
        public OfficeConverter Inner => inner;
        public bool On => isOn();
        public string Id => inner.Id;
        public string DisplayName => inner.DisplayName;
        public int Priority => inner.Priority;
        public bool IsAvailable => isOn() && inner.IsAvailable;
        public bool CanConvert(DetectedFile source, OutputFormat target) => inner.CanConvert(source, target);
        public Task<EngineResult> ConvertAsync(ConvertRequest request, IProgress<double>? progress, CancellationToken ct) => inner.ConvertAsync(request, progress, ct);
        public void Dispose() => inner.Dispose();
    }
}
