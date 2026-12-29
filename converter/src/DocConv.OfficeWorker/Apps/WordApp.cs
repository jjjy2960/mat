using DocConv.Documents.Office;

namespace DocConv.OfficeWorker.Apps;

internal sealed class WordApp(IComHost host) : OfficeApp(host)
{
    private const int ForceDisableMacros = 3;
    private dynamic? _word;
    private readonly SettingsKeeper _settings = new();

    protected override string Name => "워드";

    public override void Start(WorkerCommand command)
    {
        var before = Host.ProcessIds("WINWORD");
        dynamic word = CreateApp("Word.Application");
        _word = word;
        if (SomeoneElseIsUsingIt()) throw new AppException(WorkerErrors.NotOurs, "사용자가 쓰고 있는 워드가 잡혔습니다.", fatal: true);
        IsOurs = true;
        ServerPid = NewProcess("WINWORD", before);
        Version = (string)word.Version;
        _settings.Change(() => (int)word.DisplayAlerts, v => word.DisplayAlerts = v, 0);
        _settings.Change(() => (int)word.AutomationSecurity, v => word.AutomationSecurity = v, ForceDisableMacros);
        if ((int)word.AutomationSecurity != ForceDisableMacros)
            throw new AppException(WorkerErrors.MacroBlockFailed, "워드의 매크로를 막지 못해 쓰지 않습니다.", fatal: true);
        _settings.Change(() => (bool)word.Options.UpdateLinksAtOpen, v => word.Options.UpdateLinksAtOpen = v, false);
    }

    protected override bool SomeoneElseIsUsingIt() => (int)_word!.Documents.Count > 0 || (bool)_word.Visible;

    protected override WorkerReply ConvertCore(WorkerCommand command)
    {
        // 암호를 주지 않으면 창이 뜬다. 암호가 없는 파일에서는 무시된다.
        dynamic document = _word!.Documents.Open(FileName: command.Source, ConfirmConversions: false, ReadOnly: true, AddToRecentFiles: false,
            PasswordDocument: command.Password ?? "-", NoEncodingDialog: true, Visible: false);
        if (document is null) throw new AppException(WorkerErrors.OpenFailed, "워드가 파일을 열지 못했습니다.");
        try
        {
            if (ServerPid == 0) ServerPid = PidOrZero(() => Host.PidOfWindow((long)document.Windows[1].Hwnd));
            var pages = (int)document.ComputeStatistics(2); // wdStatisticPages
            switch (command.Format)
            {
                case "pdf": document.ExportAsFixedFormat(OutputFileName: command.Output, ExportFormat: 17, OpenAfterExport: false, Item: 0); break; // Item 0 = 메모·변경 표시 없이
                case "docx": document.SaveAs2(FileName: command.Output, FileFormat: 12, AddToRecentFiles: false); break;
                case "odt": document.SaveAs2(FileName: command.Output, FileFormat: 23, AddToRecentFiles: false); break;
                case "txt": document.SaveAs2(FileName: command.Output, FileFormat: 2, AddToRecentFiles: false, Encoding: 65001); break;
                default: throw new AppException(WorkerErrors.SaveFailed, $"워드로 만들 수 없는 형식입니다: {command.Format}");
            }
            return new WorkerReply("done", Pages: pages, Files: [command.Output!]);
        }
        finally { Quietly(() => document.Close(0)); } // 0 = 저장하지 않음
    }

    public override bool Quit()
    {
        if (_word is null) return false;
        var inUse = true;
        Quietly(() => inUse = SomeoneElseIsUsingIt());
        _settings.Restore(Quietly);
        if (inUse && IsOurs) Quietly(() => _word.Visible = true); // 사용자의 문서가 숨은 채 남지 않게 한다
        if (!inUse) Quietly(() => _word.Quit(0));
        Host.Release((object)_word);
        _word = null;
        return inUse;
    }
}
