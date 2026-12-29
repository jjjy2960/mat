using System.Runtime.InteropServices;
using DocConv.OfficeWorker.Apps;

namespace DocConv.Documents.Tests.Support;

/// <summary>COM 대신 보통 C# 개체를 주는 가짜 윈도우. 작업자는 이름으로만 부르므로(dynamic) 그대로 통한다.</summary>
internal sealed class FakeHost(object? app) : IComHost
{
    public Dictionary<string, List<int>> Processes { get; } = [];
    public string ImageName { get; init; } = "";
    public bool DocumentWindow { get; set; }
    public int Released { get; private set; }

    public object? Create(string progId)
    {
        if (app is not null) Processes.TryAdd(ImageName, []);
        if (app is not null) Processes[ImageName].Add(777);
        return app;
    }
    public int PidOfWindow(long window) => window == 55 ? 777 : 0;
    public IReadOnlyCollection<int> ProcessIds(string imageName) => Processes.TryGetValue(imageName, out var ids) ? [.. ids] : [];
    public bool HasDocumentWindow(int pid) => DocumentWindow;
    public void Release(object? comObject) => Released++;
}

public class FakeCollection
{
    public int Count { get; set; }
}

public class FakeHwp
{
    public List<string> Calls { get; } = [];
    public string Version => "13, 0, 0, 3621";
    public FakeCollection XHwpDocuments { get; } = new() { Count = 1 };
    public FakeHwpWindows XHwpWindows { get; } = new();
    public bool AcceptGate { get; set; } = true;
    public bool CanOpen { get; set; } = true;
    public int Mode { get; private set; } = 7;
    public int PageCount => 3;
    public bool RegisterModule(string type, string name) { Calls.Add($"RegisterModule {type} {name}"); return AcceptGate; }
    public int GetMessageBoxMode() => Mode;
    public void SetMessageBoxMode(int mode) => Mode = mode;
    /// <summary>이 일을 하는 동안 사용자가 자기 문서를 연다</summary>
    public string? TakenDuring { get; set; }
    public FakeHwpParameters HParameterSet { get; } = new();
    public FakeHwpAction HAction => new(this);
    public bool Open(string path, string format, string options) { Calls.Add($"Open '{format}' {options}"); Pass("Open"); return CanOpen; }
    public bool SaveAs(string path, string format, string options) { Calls.Add("SaveAs " + format); File.WriteAllText(path, "x"); Pass("SaveAs"); return true; }
    internal void Pass(string work) { if (work == TakenDuring) XHwpDocuments.Count = 2; }
    public void Clear(int option) => Calls.Add("Clear " + option);
    public void Quit() => Calls.Add("Quit");
}

public class FakeHwpParameters { public FakeHwpInsert HInsertText { get; } = new(); }
public class FakeHwpInsert { public string Text { get; set; } = ""; public int HSet => 1; }
public class FakeHwpAction(FakeHwp hwp)
{
    public bool GetDefault(string name, int set) => true;
    public bool Execute(string name, int set) { hwp.Pass("Insert"); return true; }
}
public class FakeHwpWindows { public FakeHwpWindow Active_XHwpWindow { get; } = new(); }
public class FakeHwpWindow { public int WindowHandle => 55; }

/// <summary>워드·엑셀·파워포인트에서 쓰는 이름을 한데 모은 가짜</summary>
public class FakeMsOffice
{
    public List<string> Calls { get; } = [];
    public string Version => "16.0";
    public bool Visible { get; set; }
    public bool UserControl { get; set; }
    public object DisplayAlerts { get; set; }
    public bool EnableEvents { get; set; } = true;
    public bool AskToUpdateLinks { get; set; } = true;
    public int Hwnd => 55;
    public bool IgnoresMacroSetting { get; set; }
    private int _security = 1;
    public int AutomationSecurity { get => _security; set { if (!IgnoresMacroSetting) _security = value; } }
    public FakeOptions Options { get; } = new();
    public FakeDocuments Documents { get; }
    public FakeDocuments Workbooks => Documents;
    public FakeDocuments Presentations => Documents;
    private FakeMsOffice(object alerts) => (DisplayAlerts, Documents) = (alerts, new(this));
    public static FakeMsOffice For(string app, bool ignoresMacroSetting = false) => new(Alerts(app)) { IgnoresMacroSetting = ignoresMacroSetting };
    /// <summary>엑셀만 참·거짓이고 나머지는 숫자다</summary>
    public static object Alerts(string app) => app == "excel" ? true : -1;
    public void Quit(int save = 0) => Calls.Add("Quit");
}

public class FakeOptions { public bool UpdateLinksAtOpen { get; set; } = true; }

public class FakeDocuments(FakeMsOffice office) : FakeCollection
{
    public int SheetCount { get; set; } = 1;
    public Exception? OpenError { get; set; }

    // 워드
    public FakeDocument Open(string FileName, bool ConfirmConversions, bool ReadOnly, bool AddToRecentFiles, string PasswordDocument, bool NoEncodingDialog, bool Visible) =>
        Add($"Open readonly={ReadOnly} password={PasswordDocument} visible={Visible}");
    // 엑셀
    public FakeDocument Open(string Filename, int UpdateLinks, bool ReadOnly, string Password, bool IgnoreReadOnlyRecommended, bool Notify, bool AddToMru) =>
        Add($"Open links={UpdateLinks} readonly={ReadOnly} password={Password}");
    // 파워포인트
    public FakeDocument Open(string path, int readOnly, int untitled, int withWindow) => Add($"Open {readOnly} {untitled} {withWindow}");

    private FakeDocument Add(string call)
    {
        office.Calls.Add(call);
        if (OpenError is not null) throw OpenError;
        Count++;
        return new FakeDocument(office, this);
    }
}

public class FakeDocument(FakeMsOffice office, FakeDocuments owner)
{
    public FakeSheets Worksheets => new(office, owner.SheetCount);
    public FakeCollection Slides { get; } = new() { Count = 9 };
    public int ComputeStatistics(int what) => what == 2 ? 4 : 0;
    public void ExportAsFixedFormat(string OutputFileName, int ExportFormat, bool OpenAfterExport, int Item) => Save(OutputFileName, $"Export {ExportFormat} item={Item}");
    public void ExportAsFixedFormat(int Type, string Filename, bool OpenAfterPublish) => Save(Filename, $"Export {Type}");
    public void SaveAs2(string FileName, int FileFormat, bool AddToRecentFiles, int Encoding = 0) => Save(FileName, $"SaveAs {FileFormat} {Encoding}");
    public void SaveAs(string Filename, int FileFormat, bool AddToMru = false) => Save(Filename, $"SaveAs {FileFormat}");
    public void Close(object? save = null) { office.Calls.Add($"Close {save}"); owner.Count--; }

    private void Save(string path, string call) { office.Calls.Add(call); File.WriteAllText(path, "x"); }
}

public class FakeSheets(FakeMsOffice office, int count)
{
    public int Count => count;
    public FakeSheet this[int index] => new(office, index);
}

public class FakeSheet(FakeMsOffice office, int index)
{
    public void SaveAs(string Filename, int FileFormat) { office.Calls.Add($"Sheet{index} {FileFormat}"); File.WriteAllText(Filename, "x"); }
}

internal static class ComErrors
{
    public static readonly COMException Disconnected = new("RPC", unchecked((int)0x800706BE));
    public static readonly COMException Refused = new("암호 틀림", unchecked((int)0x800A1520));
}
