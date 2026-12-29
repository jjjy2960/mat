using System.Diagnostics;
using System.Runtime.Versioning;
using System.Security.AccessControl;
using System.Security.Principal;

namespace DocConv.Core;

/// <summary>설정·기록·작업 폴더의 위치. 시험에서는 다른 폴더를 넣어 쓴다.</summary>
public sealed class AppPaths
{
    public const string FolderName = "DocConv";

    public static AppPaths Default { get; } = new(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData, Environment.SpecialFolderOption.DoNotVerify),
        Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData, Environment.SpecialFolderOption.DoNotVerify),
        Path.GetTempPath());

    /// <summary>설정과 자가 시험 결과를 두는 폴더. 경로에 한글이 있을 수 있다.</summary>
    public string DataRoot { get; }
    public string SettingsFile => Path.Combine(DataRoot, "settings.json");
    /// <summary>
    /// 작업 폴더. 한글·LibreOffice가 한글 경로에서 실패하는 일이 있어 항상 영문 경로를 고른다.
    /// 사용자 폴더 이름이 한글이면 ProgramData 아래를 쓴다. 고를 곳이 없으면 DataRoot 아래(한글 경로)다.
    /// </summary>
    public string WorkRoot { get; }

    public AppPaths(string localAppData, string commonAppData, string temp)
    {
        DataRoot = Path.Combine(localAppData, FolderName);
        string[] candidates = [localAppData, commonAppData, temp];
        WorkRoot = Path.Combine(candidates.Where(IsAscii).FirstOrDefault(CanCreateIn) ?? localAppData, FolderName, "work");
    }

    internal static bool IsAscii(string path) => path.Length > 0 && System.Text.Ascii.IsValid(path);

    private static bool CanCreateIn(string root)
    {
        try
        {
            var probe = Path.Combine(root, FolderName, "work", Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(probe);
            Directory.Delete(probe);
            return true;
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return false; }
    }

    /// <summary>작업 하나만 쓰는 빈 폴더를 만든다. 다른 윈도우 사용자는 읽을 수 없다.</summary>
    public WorkFolder CreateWorkFolder()
    {
        Directory.CreateDirectory(WorkRoot);
        var path = Path.Combine(WorkRoot, $"{Environment.ProcessId}-{Guid.NewGuid().ToString("N")[..12]}");
        if (OperatingSystem.IsWindows()) CreatePrivate(path);
        else if (!Directory.Exists(path)) Directory.CreateDirectory(path, UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute);
        return new WorkFolder(path);
    }

    // ProgramData의 폴더는 기본으로 다른 사용자도 읽을 수 있어 권한을 직접 정한다.
    [SupportedOSPlatform("windows")]
    private static void CreatePrivate(string path)
    {
        var security = new DirectorySecurity();
        security.SetAccessRuleProtection(isProtected: true, preserveInheritance: false);
        using var me = WindowsIdentity.GetCurrent();
        SecurityIdentifier[] allowed = [me.User!, new(WellKnownSidType.LocalSystemSid, null), new(WellKnownSidType.BuiltinAdministratorsSid, null)];
        foreach (var sid in allowed)
            security.AddAccessRule(new FileSystemAccessRule(sid, FileSystemRights.FullControl,
                InheritanceFlags.ContainerInherit | InheritanceFlags.ObjectInherit, PropagationFlags.None, AccessControlType.Allow));
        security.CreateDirectory(path);
    }

    /// <summary>프로그램이 갑자기 꺼져 남은 작업 폴더를 지운다. 살아 있는 프로세스의 것은 건드리지 않는다. 시작할 때 부른다.</summary>
    public void CleanLeftovers()
    {
        if (!Directory.Exists(WorkRoot)) return;
        foreach (var path in Directory.EnumerateDirectories(WorkRoot))
        {
            var name = Path.GetFileName(path);
            if (!int.TryParse(name.Split('-')[0], out var pid) || pid == Environment.ProcessId || IsRunning(pid, path)) continue;
            WorkFolder.TryDelete(path, attempts: 1);
        }
    }

    // 윈도우는 프로세스 번호를 다시 쓴다. 폴더보다 나중에 시작한 프로세스면 주인이 아니다.
    private static bool IsRunning(int pid, string path)
    {
        try
        {
            using var process = Process.GetProcessById(pid);
            return process.StartTime.ToUniversalTime() <= Directory.GetCreationTimeUtc(path).AddSeconds(2);
        }
        catch (ArgumentException) { return false; }
        catch (Exception e) when (e is InvalidOperationException or System.ComponentModel.Win32Exception or IOException or UnauthorizedAccessException) { return true; }
    }
}

/// <summary>작업이 끝나면(실패·취소 포함) 통째로 지우는 폴더.</summary>
public sealed class WorkFolder(string path) : IDisposable
{
    public string Path { get; } = path;

    public string Sub(string name) => Directory.CreateDirectory(System.IO.Path.Combine(Path, name)).FullName;

    /// <summary>이 폴더 안의 경로인지. 엔진이 엉뚱한 파일을 결과라고 돌려주는 일을 막는다.</summary>
    public static bool Contains(string folder, string file)
    {
        var root = System.IO.Path.TrimEndingDirectorySeparator(System.IO.Path.GetFullPath(folder)) + System.IO.Path.DirectorySeparatorChar;
        return System.IO.Path.GetFullPath(file).StartsWith(root, OperatingSystem.IsWindows() ? StringComparison.OrdinalIgnoreCase : StringComparison.Ordinal);
    }

    public void Dispose() => TryDelete(Path, attempts: 6);

    /// <summary>백신이나 막 끝난 엔진이 파일을 잠시 잡고 있을 수 있어 몇 번 다시 한다. 끝내 못 지우면 다음 시작 때 지운다.</summary>
    internal static bool TryDelete(string path, int attempts)
    {
        for (var i = 1; ; i++)
        {
            try
            {
                if (!Directory.Exists(path)) return true;
                foreach (var file in Directory.EnumerateFiles(path, "*", new EnumerationOptions { RecurseSubdirectories = true, AttributesToSkip = FileAttributes.ReparsePoint }))
                    if ((File.GetAttributes(file) & FileAttributes.ReadOnly) != 0) File.SetAttributes(file, FileAttributes.Normal);
                Directory.Delete(path, recursive: true);
                return true;
            }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException)
            {
                if (i >= attempts) return false;
                Thread.Sleep(50 << i);
            }
        }
    }
}
