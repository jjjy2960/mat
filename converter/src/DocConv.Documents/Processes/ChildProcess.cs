using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;

namespace DocConv.Documents.Processes;

internal sealed record ChildStart(string Exe, IReadOnlyList<string> Args, TimeSpan Timeout)
{
    /// <summary>자식에게 줄 환경 전체. null이면 부모 것을 그대로 준다.</summary>
    public IReadOnlyDictionary<string, string>? Environment { get; init; }
    public string? WorkingDirectory { get; init; }
    public string? StandardInput { get; init; }
}

internal sealed record ChildRun(int? ExitCode, bool TimedOut, string StdOut, string StdErr, TimeSpan Elapsed);

/// <summary>자식 프로그램을 제한 시간 안에서 돌린다. 끝나면 남은 손자 프로세스까지 정리한다.</summary>
internal static partial class ChildProcess
{
    public static async Task<ChildRun> RunAsync(ChildStart start, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var clock = Stopwatch.StartNew();
        using var process = new Process { StartInfo = ToStartInfo(start) };
        using var group = new ProcessGroup();
        process.Start();
        group.Add(process);
        var stdout = process.StandardOutput.ReadToEndAsync(CancellationToken.None);
        var stderr = process.StandardError.ReadToEndAsync(CancellationToken.None);
        var stdin = WriteInputAsync(process, start.StandardInput);

        var timedOut = false;
        using var limit = CancellationTokenSource.CreateLinkedTokenSource(ct);
        limit.CancelAfter(start.Timeout);
        try
        {
            await process.WaitForExitAsync(limit.Token).ConfigureAwait(false);
        }
        catch (OperationCanceledException)
        {
            timedOut = !ct.IsCancellationRequested;
        }
        group.KillAll();
        await WaitQuietly(Task.WhenAll(stdout, stderr, stdin)).ConfigureAwait(false);
        ct.ThrowIfCancellationRequested();
        return new ChildRun(timedOut ? null : process.ExitCode, timedOut, Text(stdout), Text(stderr), clock.Elapsed);
    }

    private static ProcessStartInfo ToStartInfo(ChildStart start)
    {
        // 리눅스 시험: setsid로 프로세스 묶음을 따로 만들어야 손자까지 한 번에 끝낼 수 있다.
        var info = new ProcessStartInfo(OperatingSystem.IsWindows() ? start.Exe : "/usr/bin/setsid")
        {
            RedirectStandardInput = true, RedirectStandardOutput = true, RedirectStandardError = true,
            UseShellExecute = false, CreateNoWindow = true,
            StandardInputEncoding = new UTF8Encoding(false), StandardOutputEncoding = Encoding.UTF8, StandardErrorEncoding = Encoding.UTF8,
            WorkingDirectory = start.WorkingDirectory ?? "",
        };
        if (!OperatingSystem.IsWindows()) info.ArgumentList.Add(start.Exe);
        foreach (var arg in start.Args) info.ArgumentList.Add(arg);
        if (start.Environment is not null)
        {
            info.Environment.Clear();
            foreach (var (key, value) in start.Environment) info.Environment[key] = value;
        }
        return info;
    }

    private static async Task WriteInputAsync(Process process, string? input)
    {
        try
        {
            if (input is not null) await process.StandardInput.WriteAsync(input).ConfigureAwait(false);
            process.StandardInput.Close();
        }
        catch (IOException) { } // 자식이 입력을 읽지 않고 끝남
    }

    private static async Task WaitQuietly(Task task)
    {
        try { await task.WaitAsync(TimeSpan.FromSeconds(5)).ConfigureAwait(false); }
        catch (TimeoutException) { }
        catch (IOException) { }
    }

    private static string Text(Task<string> read) => read.IsCompletedSuccessfully ? read.Result : "";
}
