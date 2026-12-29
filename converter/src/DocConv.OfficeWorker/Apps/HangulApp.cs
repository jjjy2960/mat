using DocConv.Documents.Office;

namespace DocConv.OfficeWorker.Apps;

/// <summary>한글(HWPFrame.HwpObject). 여러 판이 같은 이름을 쓰고, 형식 라이브러리를 참조하면 판마다 깨져서 이름으로만 부른다.</summary>
internal sealed class HangulApp(IComHost host) : OfficeApp(host)
{
    // 확인·예처럼 앞으로 나아가는 단추를 저절로 누른다. 승인 창과 암호 창에는 통하지 않는다.
    private const int AnswerYes = 0x0021_1411;
    private const string OpenOptions = "forceopen:true;suspendpassword:true;versionwarning:false";

    private dynamic? _hwp;
    private readonly SettingsKeeper _settings = new();

    protected override string Name => "한글";

    public override void Start(WorkerCommand command)
    {
        if (Host.ProcessIds("Hwp").Count > 0)
            throw new AppException(WorkerErrors.AppRunning, "한글이 이미 켜져 있습니다. 한글을 닫고 다시 해 주세요. 창이 보이지 않으면 작업 관리자에서 Hwp를 확인해 주세요.", fatal: true);
        dynamic hwp = CreateApp("HWPFrame.HwpObject");
        _hwp = hwp;
        ServerPid = PidOrZero(() => Host.PidOfWindow((long)hwp.XHwpWindows.Active_XHwpWindow.WindowHandle));
        if (ServerPid == 0) ServerPid = NewProcess("Hwp", []);
        if (SomeoneElseIsUsingIt()) throw new AppException(WorkerErrors.NotOurs, "다른 곳에서 한글을 쓰고 있습니다.", fatal: true);
        Version = (string)hwp.Version;
        // 이름이 빈 글자면 늘 True를 돌려주므로 반드시 등록한 이름을 쓴다.
        if (string.IsNullOrEmpty(command.GateName) || !(bool)hwp.RegisterModule("FilePathCheckDLL", command.GateName))
            throw new AppException(WorkerErrors.GateRefused, "한글이 파일 접근 승인을 받아들이지 않아 쓸 수 없습니다.", fatal: true);
        _settings.Change(() => (int)hwp.GetMessageBoxMode(), v => hwp.SetMessageBoxMode(v), AnswerYes);
    }

    protected override bool SomeoneElseIsUsingIt() =>
        (int)_hwp!.XHwpDocuments.Count > 1 || (ServerPid != 0 && Host.HasDocumentWindow(ServerPid));

    protected override WorkerReply ConvertCore(WorkerCommand command)
    {
        // 형식을 비워야 내용으로 알아낸다. "HWP"로 정하면 확장자만 .hwp인 HWPML에서 빈 쪽이 나온다.
        if (!(bool)_hwp!.Open(command.Source, "", OpenOptions)) throw new AppException(WorkerErrors.OpenFailed, "한글이 파일을 열지 못했습니다.");
        try
        {
            var pages = (int)_hwp.PageCount;
            var format = command.Format switch { "pdf" => "PDF", "hwpx" => "HWPX", "txt" => "UNICODE", var f => throw new AppException(WorkerErrors.SaveFailed, $"한글로 만들 수 없는 형식입니다: {f}") };
            // 한글은 늘 "지금 문서"를 저장하고 지운다. 그 사이 사용자가 문서를 열었으면 그것이 지금 문서다.
            StopIfTaken();
            if (!(bool)_hwp.SaveAs(command.Output, format, "")) throw new AppException(WorkerErrors.SaveFailed, "한글이 결과를 저장하지 못했습니다.");
            StopIfTaken();
            return new WorkerReply("done", Pages: pages, Files: [command.Output!]);
        }
        finally { Quietly(ClearOurs); }
    }

    private void ClearOurs()
    {
        if (!SomeoneElseIsUsingIt()) _hwp!.Clear(1); // 1 = 바뀐 내용을 버림
    }

    /// <summary>견본을 만들어 저장하고, 다시 열어 PDF로 저장한다. 승인 창이 뜨는지는 본 프로그램이 밖에서 본다.</summary>
    public override WorkerReply SelfTest(WorkerCommand command)
    {
        StopIfTaken();
        dynamic insert = _hwp!.HParameterSet.HInsertText;
        _hwp.HAction.GetDefault("InsertText", insert.HSet);
        insert.Text = "서류 변환 자가 시험 123";
        _hwp.HAction.Execute("InsertText", insert.HSet);
        var sample = Path.Combine(command.Folder!, "sample.hwp");
        StopIfTaken();
        var saved = (bool)_hwp.SaveAs(sample, "HWP", "");
        ClearOurs();
        if (!saved) throw new AppException(WorkerErrors.SaveFailed, "한글 자가 시험에서 견본을 저장하지 못했습니다.");
        return Convert(command with { Source = sample, Output = Path.Combine(command.Folder!, "sample.pdf"), Format = "pdf" });
    }

    public override bool Quit()
    {
        if (_hwp is null) return false;
        var inUse = true; // 확인하지 못하면 끄지 않는다
        Quietly(() => inUse = SomeoneElseIsUsingIt());
        _settings.Restore(Quietly);
        if (!inUse) Quietly(() => _hwp.Quit());
        Host.Release((object)_hwp);
        _hwp = null;
        return inUse;
    }
}
