using System.Runtime.Versioning;
using Microsoft.Win32;

namespace DocConv.Documents.Office;

/// <summary>한글이 우리 작업 폴더만 묻지 않고 열게 하는 승인 DLL의 등록</summary>
internal interface IHwpGate
{
    string Name { get; }
    /// <returns>다른 창에서 한글로 변환하고 있어 등록하지 못했으면 false</returns>
    bool Register(string folder);
    void Allow(string folder);
    void Unregister();
}

/// <summary>
/// 변환하는 동안만 등록하고 끝나면 지운다. 이름은 우리만 쓰는 것이라 다른 프로그램의 등록(FilePathCheckerModule 등)을 건드리지 않는다.
/// 등록은 PC에 하나뿐이라, 잠금을 쥔 창만 쓰고 지운다.
/// </summary>
[SupportedOSPlatform("windows")]
internal sealed class HwpGateRegistration(string dllPath, string lockPath) : IHwpGate
{
    private readonly FileLock _lock = new(lockPath);
    private const string ModulesKey = @"Software\HNC\HwpAutomation\Modules";
    private const string OurKey = @"Software\DocConv\HwpGate";
    private const string FolderValue = "Folder";

    public string Name => "DocConvHwpGate";

    public bool Register(string folder)
    {
        if (!_lock.TryTake()) return false;
        Allow(folder);
        using var modules = Registry.CurrentUser.CreateSubKey(ModulesKey);
        modules.SetValue(Name, dllPath, RegistryValueKind.String);
        return true;
    }

    public void Allow(string folder)
    {
        using var key = Registry.CurrentUser.CreateSubKey(OurKey);
        key.SetValue(FolderValue, folder, RegistryValueKind.String);
    }

    /// <summary>프로그램이 갑자기 꺼져 남은 등록을 지운다. 다른 창에서 변환 중이면 건드리지 않는다.</summary>
    public void RemoveLeftover()
    {
        if (_lock.TryTake()) Unregister();
    }

    public void Unregister()
    {
        if (!_lock.IsHeld) return;
        using (var modules = Registry.CurrentUser.OpenSubKey(ModulesKey, writable: true)) modules?.DeleteValue(Name, throwOnMissingValue: false);
        Registry.CurrentUser.DeleteSubKeyTree(OurKey, throwOnMissingSubKey: false);
        _lock.Release();
    }
}

/// <summary>한 번에 한 프로그램만 쥘 수 있는 파일. 프로그램이 갑자기 꺼지면 윈도우가 풀어 준다.</summary>
internal sealed class FileLock(string path)
{
    private FileStream? _held;

    public bool IsHeld => _held is not null;

    /// <returns>다른 프로그램이 쥐고 있으면 false. 이미 우리가 쥐고 있으면 true</returns>
    public bool TryTake()
    {
        if (IsHeld) return true;
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(path)!);
            _held = new FileStream(path, FileMode.OpenOrCreate, FileAccess.ReadWrite, FileShare.None);
            return true;
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return false; }
    }

    public void Release()
    {
        _held?.Dispose();
        _held = null;
    }
}
