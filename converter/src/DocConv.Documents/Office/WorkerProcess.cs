using System.Diagnostics;
using System.Text;

namespace DocConv.Documents.Office;

/// <summary>작업자 하나와 주고받는 통로. 시험에서는 가짜로 바꾼다.</summary>
internal interface IWorkerProcess : IDisposable
{
    DateTime StartedUtc { get; }
    Task SendAsync(string line);
    /// <returns>작업자가 끝났으면 null</returns>
    Task<string?> ReadLineAsync();
    Task<bool> WaitForExitAsync(TimeSpan limit);
    /// <summary>더 줄 것이 없다고 알린다. 작업자는 하던 일을 마치고 바꾼 설정을 되돌린 뒤 스스로 끝난다.</summary>
    void CloseInput();
    void Kill();
}

internal sealed class WorkerProcess : IWorkerProcess
{
    private readonly Process _process;

    public WorkerProcess(string exe)
    {
        var info = new ProcessStartInfo(exe)
        {
            RedirectStandardInput = true, RedirectStandardOutput = true, UseShellExecute = false, CreateNoWindow = true,
            StandardInputEncoding = new UTF8Encoding(false), StandardOutputEncoding = Encoding.UTF8,
        };
        StartedUtc = DateTime.UtcNow;
        _process = Process.Start(info)!;
    }

    public DateTime StartedUtc { get; }

    public async Task SendAsync(string line)
    {
        try
        {
            await _process.StandardInput.WriteLineAsync(line).ConfigureAwait(false);
            await _process.StandardInput.FlushAsync().ConfigureAwait(false);
        }
        catch (IOException) { } // 작업자가 죽었으면 다음 읽기에서 알게 된다
    }

    public Task<string?> ReadLineAsync() => _process.StandardOutput.ReadLineAsync();

    public async Task<bool> WaitForExitAsync(TimeSpan limit)
    {
        using var timeout = new CancellationTokenSource(limit);
        try
        {
            await _process.WaitForExitAsync(timeout.Token).ConfigureAwait(false);
            return true;
        }
        catch (OperationCanceledException) { return false; }
    }

    public void CloseInput()
    {
        // Dispose는 한 번이라도 쓴 입력을 닫지 않는다.
        try { _process.StandardInput.Close(); }
        catch (Exception e) when (e is IOException or InvalidOperationException) { }
    }

    public void Kill()
    {
        try { _process.Kill(); }
        catch (Exception e) when (e is InvalidOperationException or System.ComponentModel.Win32Exception) { }
    }

    public void Dispose() => _process.Dispose();
}
