using System.ComponentModel;
using System.Diagnostics;
using System.Text;
using System.Text.Json;

namespace DocConv.Hwp;

/// <summary>작업자가 답을 다 하기 전에 끝났거나 알 수 없는 말을 했다.</summary>
internal sealed class WorkerCrashedException(string message, Exception? inner = null) : Exception(message, inner);

/// <summary>우리가 띄운 작업자 하나. 끝낼 때도 이 프로세스만 끝낸다.</summary>
internal sealed class WorkerProcess : IDisposable
{
    readonly Process process;
    int nextId;

    public int Id { get; }

    WorkerProcess(Process process)
    {
        this.process = process;
        Id = process.Id;
    }

    public static async Task<WorkerProcess> StartAsync(string path, HwpWorkerOptions options, CancellationToken ct)
    {
        var utf8 = new UTF8Encoding(encoderShouldEmitUTF8Identifier: false);
        var start = new ProcessStartInfo(path)
        {
            UseShellExecute = false, CreateNoWindow = true, WorkingDirectory = Path.GetDirectoryName(path),
            RedirectStandardInput = true, RedirectStandardOutput = true, RedirectStandardError = true,
            StandardInputEncoding = utf8, StandardOutputEncoding = utf8, StandardErrorEncoding = utf8,
        };
        start.ArgumentList.Add("--parent");
        start.ArgumentList.Add(Environment.ProcessId.ToString());
        foreach (var folder in options.FontFolders)
        {
            start.ArgumentList.Add("--fonts");
            start.ArgumentList.Add(folder);
        }

        Process process;
        try { process = Process.Start(start)!; }
        catch (Exception e) when (e is Win32Exception or IOException) { throw new WorkerCrashedException("작업자를 켤 수 없습니다.", e); }
        var worker = new WorkerProcess(process);
        try
        {
            // 읽지 않으면 가득 차서 작업자가 멈춘다. 문서 내용이 섞일 수 있어 남기지 않는다.
            process.ErrorDataReceived += (_, _) => { };
            process.BeginErrorReadLine();
            var ready = await worker.WithTimeout(worker.ReadAsync, options.StartTimeout, ct).ConfigureAwait(false);
            if (ready.Type != "ready") throw new WorkerCrashedException("작업자의 첫 답이 이상합니다.");
            return worker;
        }
        catch { worker.Dispose(); throw; }
    }

    /// <exception cref="TimeoutException"/>
    /// <exception cref="WorkerCrashedException"/>
    public Task<WorkerReply> RunAsync(WorkerJob job, Action<double>? progress, TimeSpan timeout, CancellationToken ct)
    {
        var numbered = job with { Id = (++nextId).ToString() };
        return WithTimeout(async token =>
        {
            try
            {
                await process.StandardInput.WriteLineAsync(JsonSerializer.Serialize(numbered, Wire.Json.WorkerJob).AsMemory(), token).ConfigureAwait(false);
                await process.StandardInput.FlushAsync(token).ConfigureAwait(false);
            }
            catch (IOException e) { throw new WorkerCrashedException("작업자가 작업을 받지 않습니다.", e); }
            while (true)
            {
                var reply = await ReadAsync(token).ConfigureAwait(false);
                if (reply.Id != numbered.Id) throw new WorkerCrashedException("다른 작업의 답입니다.");
                if (reply.Type == "result") return reply;
                if (reply.Total > 0) progress?.Invoke(Math.Clamp((double)reply.Done / reply.Total, 0, 1));
            }
        }, timeout, ct);
    }

    async Task<WorkerReply> ReadAsync(CancellationToken ct)
    {
        try
        {
            var line = await process.StandardOutput.ReadLineAsync(ct).ConfigureAwait(false) ?? throw new WorkerCrashedException("작업자가 갑자기 끝났습니다.");
            return JsonSerializer.Deserialize(line, Wire.Json.WorkerReply) ?? throw new WorkerCrashedException("작업자의 답이 비었습니다.");
        }
        catch (Exception e) when (e is IOException or JsonException) { throw new WorkerCrashedException("작업자의 답을 읽을 수 없습니다.", e); }
    }

    async Task<WorkerReply> WithTimeout(Func<CancellationToken, Task<WorkerReply>> action, TimeSpan timeout, CancellationToken ct)
    {
        using var limit = CancellationTokenSource.CreateLinkedTokenSource(ct);
        limit.CancelAfter(timeout);
        // 파이프 읽기는 취소를 바로 듣지 않을 수 있어 작업자를 먼저 끝낸다.
        using var kill = limit.Token.Register(Kill);
        try { return await action(limit.Token).ConfigureAwait(false); }
        catch (Exception e) when (limit.IsCancellationRequested && e is OperationCanceledException or WorkerCrashedException)
        {
            ct.ThrowIfCancellationRequested();
            if (limit.IsCancellationRequested) throw new TimeoutException();
            throw;
        }
    }

    void Kill()
    {
        // 이미 끝난 프로세스면 할 일이 없다. Process가 핸들을 쥐고 있어 번호가 재사용돼도 남을 끝내지 않는다.
        try { process.Kill(entireProcessTree: true); }
        catch (Exception e) when (e is InvalidOperationException or Win32Exception or AggregateException) { }
    }

    public void Dispose()
    {
        Kill();
        // 결과 파일을 쥔 채로 돌아가지 않게 정말 끝날 때까지 잠깐 기다린다.
        process.WaitForExit(TimeSpan.FromSeconds(5));
        process.Dispose();
    }
}
