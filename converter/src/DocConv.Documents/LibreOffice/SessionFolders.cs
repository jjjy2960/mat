using System.Diagnostics;

namespace DocConv.Documents.LibreOffice;

/// <summary>실행마다 따로 쓰는 상태 폴더. 갑자기 꺼진 실행이 남긴 것은 다음 시작 때 지운다.</summary>
internal static class SessionFolders
{
    private const string Prefix = "session-";

    public static string Create(string root) =>
        Directory.CreateDirectory(Path.Combine(root, $"{Prefix}{Environment.ProcessId}-{Guid.NewGuid().ToString("N")[..6]}")).FullName;

    public static void DeleteStale(string root)
    {
        if (!Directory.Exists(root)) return;
        foreach (var dir in Directory.GetDirectories(root, Prefix + "*"))
            if (int.TryParse(Path.GetFileName(dir)[Prefix.Length..].Split('-')[0], out var pid) && !IsRunning(pid, Directory.GetCreationTimeUtc(dir)))
                Delete(dir);
    }

    public static void Delete(string dir)
    {
        try { if (Directory.Exists(dir)) Directory.Delete(dir, recursive: true); }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
    }

    /// <summary>번호가 같아도 폴더보다 나중에 시작했으면 다른 프로세스다.</summary>
    private static bool IsRunning(int pid, DateTime folderCreatedUtc)
    {
        try
        {
            using var process = Process.GetProcessById(pid);
            return process.StartTime.ToUniversalTime() <= folderCreatedUtc.AddSeconds(1);
        }
        catch (ArgumentException) { return false; }
        catch (Exception e) when (e is InvalidOperationException or System.ComponentModel.Win32Exception) { return true; }
    }
}
