using DocConv.Core;
using DocConv.Documents.HwpText;

namespace DocConv.Documents.Office;

/// <summary>
/// PC에 깔린 한글. 라이선스 안내를 읽고 켠 때만 쓴다. 실행마다 처음에 자가 시험을 하고, 승인 창이 뜨면 이번 실행에서는 쓰지 않는다.
/// </summary>
public sealed class HancomConverter : OfficeConverter
{
    private static readonly TimeSpan SelfTestLimit = TimeSpan.FromSeconds(20);
    private readonly EngineLocation _engine;
    private readonly Func<bool> _isEnabled;
    private readonly SemaphoreSlim _testing = new(1, 1);
    private bool _tested;

    /// <param name="isEnabled">설정에서 한글을 켰는지</param>
    public HancomConverter(EngineLocation engine, Func<string, int> pdfPageCount, Func<bool> isEnabled)
        : this(engine, pdfPageCount, isEnabled, CreateClient(engine, "hangul", "한글"), Installed(engine, "HWPFrame.HwpObject")) { }

    internal HancomConverter(EngineLocation engine, Func<string, int> pdfPageCount, Func<bool> isEnabled, OfficeWorkerClient client, Func<bool> isInstalled)
        : base(client, pdfPageCount, isInstalled)
    {
        _engine = engine;
        _isEnabled = isEnabled;
    }

    public override string Id => "hancom";
    public override string DisplayName => "한글";
    public override bool IsAvailable => _isEnabled() && _engine.HwpGateDll is not null && base.IsAvailable;

    private protected override IReadOnlyCollection<FileKind> Sources { get; } = [FileKind.Hwp3, FileKind.Hwp5, FileKind.Hwpx, FileKind.HwpMl];
    private protected override IReadOnlyCollection<OutputFormat> Targets { get; } = [OutputFormat.Pdf, OutputFormat.Txt, OutputFormat.Hwpx];

    private protected override Issue? Refuse(DetectedFile source) => HwpTraits.Read(source).HasScript
        ? new Issue(IssueLevel.Warning, "HasMacro", "매크로가 든 한글 문서라 한글로 열지 않습니다.") : null; // 한글에는 매크로를 막는 방법이 알려져 있지 않다

    /// <summary>견본을 만들고 다시 열어 PDF로 바꿔 본다. 설정에서 켤 때와 실행마다 처음 쓸 때 한다.</summary>
    /// <returns>쓸 수 없으면 한국어 까닭, 괜찮으면 null</returns>
    public async Task<string?> SelfTestAsync(CancellationToken ct = default)
    {
        await _testing.WaitAsync(ct).ConfigureAwait(false);
        var folder = Path.Combine(_engine.StateDir, "hwptest-" + Guid.NewGuid().ToString("N")[..8]);
        try
        {
            if (_tested || DisabledReason is not null) return DisabledReason;
            Directory.CreateDirectory(folder);
            var reply = await Client.RunAsync(new WorkerCommand("selftest", Folder: folder), folder, SelfTestLimit, ct).ConfigureAwait(false);
            // 한글이 켜져 있어서 못 한 것은 고장이 아니므로 다음에 다시 해 본다.
            if (reply.Code == WorkerErrors.AppRunning) return reply.Message;
            if (reply.Type != "done" || reply.Files is not [var pdf] || !File.Exists(pdf))
                Client.Disable("한글 자가 시험에 실패해 쓰지 않습니다. " + reply.Message);
            _tested = true;
            return DisabledReason;
        }
        finally
        {
            LibreOffice.SessionFolders.Delete(folder);
            _testing.Release();
        }
    }

    private protected override Task<string?> PrepareAsync(CancellationToken ct) => SelfTestAsync(ct);

    private protected override IEnumerable<Issue> Review(ConvertRequest request)
    {
        if (request.Target != OutputFormat.Pdf) yield break;
        var traits = HwpTraits.Read(request.Source);
        if (traits.PrintsSeveralPagesPerSheet)
            yield return new Issue(IssueLevel.Warning, "SeveralPagesPerSheet", "문서에 모아찍기 인쇄 설정이 있어 한 장에 여러 쪽이 들어갔을 수 있습니다. 확인해 주세요.");
        if (traits.Landscape)
            yield return new Issue(IssueLevel.Warning, "LandscapePage", "가로 쪽이 있습니다. 서명란과 직인이 빠지지 않았는지 확인해 주세요.");
    }
}
