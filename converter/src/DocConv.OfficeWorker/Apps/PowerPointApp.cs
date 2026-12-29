using DocConv.Documents.Office;

namespace DocConv.OfficeWorker.Apps;

/// <summary>파워포인트는 PC에 하나만 뜬다. 켜져 있으면 사용자의 것이므로 쓰지 않는다.</summary>
internal sealed class PowerPointApp(IComHost host) : OfficeApp(host)
{
    private const int ForceDisableMacros = 3;
    private dynamic? _powerPoint;
    private readonly SettingsKeeper _settings = new();

    protected override string Name => "파워포인트";

    public override void Start(WorkerCommand command)
    {
        if (Host.ProcessIds("POWERPNT").Count > 0)
            throw new AppException(WorkerErrors.AppRunning, "파워포인트가 이미 켜져 있습니다. 닫고 다시 해 주세요.", fatal: true);
        dynamic powerPoint = CreateApp("PowerPoint.Application");
        _powerPoint = powerPoint;
        ServerPid = NewProcess("POWERPNT", []);
        if (SomeoneElseIsUsingIt()) throw new AppException(WorkerErrors.NotOurs, "사용자가 쓰고 있는 파워포인트가 잡혔습니다.", fatal: true);
        Version = (string)powerPoint.Version;
        _settings.Change(() => (int)powerPoint.AutomationSecurity, v => powerPoint.AutomationSecurity = v, ForceDisableMacros);
        if ((int)powerPoint.AutomationSecurity != ForceDisableMacros)
            throw new AppException(WorkerErrors.MacroBlockFailed, "파워포인트의 매크로를 막지 못해 쓰지 않습니다.", fatal: true);
        _settings.Change(() => (int)powerPoint.DisplayAlerts, v => powerPoint.DisplayAlerts = v, 1); // ppAlertsNone
    }

    protected override bool SomeoneElseIsUsingIt() =>
        (int)_powerPoint!.Presentations.Count > 0 || (ServerPid != 0 && Host.HasDocumentWindow(ServerPid));

    protected override WorkerReply ConvertCore(WorkerCommand command)
    {
        var format = command.Format switch { "pdf" => 32, "pptx" => 24, "odp" => 35, var f => throw new AppException(WorkerErrors.SaveFailed, $"파워포인트로 만들 수 없는 형식입니다: {f}") };
        dynamic show = _powerPoint!.Presentations.Open(command.Source, -1, 0, 0); // 읽기 전용, 제목 있음, 창 없음
        if (show is null) throw new AppException(WorkerErrors.OpenFailed, "파워포인트가 파일을 열지 못했습니다.");
        try
        {
            var pages = (int)show.Slides.Count;
            show.SaveAs(command.Output, format);
            return new WorkerReply("done", Pages: pages, Files: [command.Output!]);
        }
        finally { Quietly(() => show.Close()); }
    }

    public override bool Quit()
    {
        if (_powerPoint is null) return false;
        var inUse = true;
        Quietly(() => inUse = SomeoneElseIsUsingIt());
        _settings.Restore(Quietly);
        if (!inUse) Quietly(() => _powerPoint.Quit());
        Host.Release((object)_powerPoint);
        _powerPoint = null;
        return inUse;
    }
}
