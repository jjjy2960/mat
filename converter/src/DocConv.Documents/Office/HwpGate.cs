using System.Runtime.Versioning;
using Microsoft.Win32;

namespace DocConv.Documents.Office;

/// <summary>한글이 우리 작업 폴더만 묻지 않고 열게 하는 승인 DLL의 등록</summary>
internal interface IHwpGate
{
    string Name { get; }
    void Register(string folder);
    void Allow(string folder);
    void Unregister();
}

/// <summary>
/// 변환하는 동안만 등록하고 끝나면 지운다. 이름은 우리만 쓰는 것이라 다른 프로그램의 등록(FilePathCheckerModule 등)을 건드리지 않는다.
/// </summary>
[SupportedOSPlatform("windows")]
internal sealed class HwpGateRegistration(string dllPath) : IHwpGate
{
    private const string ModulesKey = @"Software\HNC\HwpAutomation\Modules";
    private const string OurKey = @"Software\DocConv\HwpGate";
    private const string FolderValue = "Folder";

    public string Name => "DocConvHwpGate";

    public void Register(string folder)
    {
        Allow(folder);
        using var modules = Registry.CurrentUser.CreateSubKey(ModulesKey);
        modules.SetValue(Name, dllPath, RegistryValueKind.String);
    }

    public void Allow(string folder)
    {
        using var key = Registry.CurrentUser.CreateSubKey(OurKey);
        key.SetValue(FolderValue, folder, RegistryValueKind.String);
    }

    /// <summary>프로그램이 갑자기 꺼져 남은 등록을 지운다. 작업자가 돌고 있으면(다른 창에서 변환 중) 건드리지 않는다.</summary>
    public void RemoveLeftover()
    {
        var workers = System.Diagnostics.Process.GetProcessesByName("DocConv.OfficeWorker");
        foreach (var worker in workers) worker.Dispose();
        if (workers.Length == 0) Unregister();
    }

    public void Unregister()
    {
        using (var modules = Registry.CurrentUser.OpenSubKey(ModulesKey, writable: true)) modules?.DeleteValue(Name, throwOnMissingValue: false);
        Registry.CurrentUser.DeleteSubKeyTree(OurKey, throwOnMissingSubKey: false);
    }
}
