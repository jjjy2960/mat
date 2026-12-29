using DocConv.Documents.Office;

namespace DocConv.OfficeWorker.Apps;

internal sealed class ExcelApp(IComHost host) : OfficeApp(host)
{
    private const int ForceDisableMacros = 3;
    private dynamic? _excel;
    private readonly SettingsKeeper _settings = new();

    protected override string Name => "엑셀";

    public override void Start(WorkerCommand command)
    {
        dynamic excel = CreateApp("Excel.Application");
        _excel = excel;
        if (SomeoneElseIsUsingIt()) throw new AppException(WorkerErrors.NotOurs, "사용자가 쓰고 있는 엑셀이 잡혔습니다.", fatal: true);
        IsOurs = true;
        ServerPid = PidOrZero(() => Host.PidOfWindow((long)excel.Hwnd));
        Version = (string)excel.Version;
        _settings.Change(() => (bool)excel.DisplayAlerts, v => excel.DisplayAlerts = v, false);
        _settings.Change(() => (int)excel.AutomationSecurity, v => excel.AutomationSecurity = v, ForceDisableMacros);
        if ((int)excel.AutomationSecurity != ForceDisableMacros)
            throw new AppException(WorkerErrors.MacroBlockFailed, "엑셀의 매크로를 막지 못해 쓰지 않습니다.", fatal: true);
        _settings.Change(() => (bool)excel.EnableEvents, v => excel.EnableEvents = v, false);
        _settings.Change(() => (bool)excel.AskToUpdateLinks, v => excel.AskToUpdateLinks = v, false);
    }

    protected override bool SomeoneElseIsUsingIt() => (int)_excel!.Workbooks.Count > 0 || (bool)_excel.Visible;

    protected override WorkerReply ConvertCore(WorkerCommand command)
    {
        dynamic book = _excel!.Workbooks.Open(Filename: command.Source, UpdateLinks: 0, ReadOnly: true, Password: command.Password ?? "-",
            IgnoreReadOnlyRecommended: true, Notify: false, AddToMru: false);
        if (book is null) throw new AppException(WorkerErrors.OpenFailed, "엑셀이 파일을 열지 못했습니다.");
        try
        {
            switch (command.Format)
            {
                case "pdf": book.ExportAsFixedFormat(Type: 0, Filename: command.Output, OpenAfterPublish: false); break;
                case "xlsx": book.SaveAs(Filename: command.Output, FileFormat: 51, AddToMru: false); break;
                case "ods": book.SaveAs(Filename: command.Output, FileFormat: 60, AddToMru: false); break;
                case "csv": return new WorkerReply("done", Files: SaveSheets(book, command.Output!));
                default: throw new AppException(WorkerErrors.SaveFailed, $"엑셀로 만들 수 없는 형식입니다: {command.Format}");
            }
            return new WorkerReply("done", Files: [command.Output!]);
        }
        finally { Quietly(() => book.Close(false)); }
    }

    private static List<string> SaveSheets(dynamic book, string output)
    {
        List<string> files = [];
        var count = (int)book.Worksheets.Count;
        for (var i = 1; i <= count; i++)
        {
            var path = count == 1 ? output : Path.ChangeExtension(output, null) + $"_{i:000}.csv";
            book.Worksheets[i].SaveAs(Filename: path, FileFormat: 62); // xlCSVUTF8, 엑셀 2016부터
            files.Add(path);
        }
        return files;
    }

    public override bool Quit()
    {
        if (_excel is null) return false;
        var inUse = true;
        Quietly(() => inUse = SomeoneElseIsUsingIt());
        _settings.Restore(Quietly);
        if (inUse && IsOurs) Quietly(() => { _excel.Visible = true; _excel.UserControl = true; }); // UserControl이 꺼져 있으면 우리가 놓을 때 닫힌다
        if (!inUse) Quietly(() => _excel.Quit());
        Host.Release((object)_excel);
        _excel = null;
        return inUse;
    }
}
