using System.ComponentModel;
using System.Diagnostics;
using System.Runtime.Versioning;

namespace DocConv.Documents.Office;

/// <summary>한글·워드 같은 프로그램의 프로세스를 밖에서 본다. 번호가 다른 프로세스에 다시 쓰이지 않게 손잡이를 쥐고 있다.</summary>
internal interface IServerProcess : IDisposable
{
    bool HasExited { get; }
    DateTime StartedUtc { get; }
    TimeSpan CpuTime { get; }
    IReadOnlyList<AppWindow> VisibleWindows();
    void Kill();
}

[SupportedOSPlatform("windows")]
internal sealed class ServerProcess : IServerProcess
{
    private readonly Process _process;

    private ServerProcess(Process process)
    {
        _process = process;
        _ = process.SafeHandle;
        StartedUtc = process.StartTime.ToUniversalTime();
    }

    public static ServerProcess? Open(int pid)
    {
        try { return pid == 0 ? null : new ServerProcess(Process.GetProcessById(pid)); }
        catch (Exception e) when (e is ArgumentException or InvalidOperationException or Win32Exception) { return null; }
    }

    public bool HasExited => _process.HasExited;
    public DateTime StartedUtc { get; }

    public TimeSpan CpuTime
    {
        get
        {
            _process.Refresh();
            return _process.HasExited ? TimeSpan.Zero : _process.TotalProcessorTime;
        }
    }

    public IReadOnlyList<AppWindow> VisibleWindows() => AppWindows.Visible(_process.Id);

    public void Kill()
    {
        try
        {
            _process.Kill();
            _process.WaitForExit(5000);
        }
        catch (Exception e) when (e is InvalidOperationException or Win32Exception) { }
    }

    public void Dispose() => _process.Dispose();
}

/// <summary>한글·오피스를 강제로 끝내도 되는지. 하나라도 확실하지 않으면 끝내지 않는다.</summary>
internal static class KillPolicy
{
    public static bool MayKill(IServerProcess? server, DateTime workerStartedUtc)
    {
        if (server is null) return false;
        try
        {
            // 작업자보다 먼저 켜진 것은 사용자의 것이다. 우리가 띄웠어도 문서 창이 보이면 사용자가 쓰고 있는 것이다.
            return !server.HasExited && server.StartedUtc >= workerStartedUtc && server.VisibleWindows().All(w => w.IsDialog);
        }
        catch (Exception e) when (e is InvalidOperationException or Win32Exception) { return false; }
    }
}

/// <summary>
/// 답을 기다리는 창 때문에 멈췄는지 본다. 저장 중이라는 진행 창도 알림 창이라서, 창이 떠 있는 동안 CPU를 거의 쓰지 않을 때만 멈춘 것으로 본다.
/// </summary>
internal sealed class BlockedDialogDetector(TimeSpan patience)
{
    private DateTime? _since;
    private TimeSpan _cpuAtStart;

    /// <returns>막고 있는 창의 제목. 없으면 null</returns>
    public string? Check(IServerProcess server, DateTime nowUtc)
    {
        var dialog = server.HasExited ? null : server.VisibleWindows().FirstOrDefault(w => w.IsDialog);
        if (dialog is null)
        {
            _since = null;
            return null;
        }
        var cpu = server.CpuTime;
        if (_since is null || cpu - _cpuAtStart > (nowUtc - _since.Value) / 20)
        {
            _since = nowUtc;
            _cpuAtStart = cpu;
        }
        return nowUtc - _since.Value >= patience ? (dialog.Title.Length > 0 ? dialog.Title : "제목 없음") : null;
    }
}
