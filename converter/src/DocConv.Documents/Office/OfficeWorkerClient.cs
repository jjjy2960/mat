namespace DocConv.Documents.Office;

internal sealed record WorkerLimits
{
    public TimeSpan Start { get; init; } = TimeSpan.FromSeconds(60);
    public TimeSpan Quit { get; init; } = TimeSpan.FromSeconds(15);
    /// <summary>답을 기다리는 창이 이만큼 떠 있으면 멈춘 것으로 본다</summary>
    public TimeSpan DialogPatience { get; init; } = TimeSpan.FromSeconds(3);
    public TimeSpan Poll { get; init; } = TimeSpan.FromMilliseconds(500);
    /// <summary>쓰지 않고 이만큼 지나면 끈다. 숨은 프로그램이 남아 사용자의 문서를 받는 일을 줄인다.</summary>
    public TimeSpan Idle { get; init; } = TimeSpan.FromSeconds(30);
    public int FilesPerWorker { get; init; } = 30;
    public int FailuresBeforeDisabling { get; init; } = 2;
}

/// <summary>
/// 오피스 작업자를 띄우고 지켜본다. 시간 초과·죽음·막힌 창은 여기서 끝내고, 두 번 실패하면 이번 실행 동안 쓰지 않는다.
/// 파일 자체의 오류(열 수 없음 등)는 실패 횟수에 넣지 않는다.
/// </summary>
/// <param name="gate">한글일 때 승인 DLL을 등록하고 지우는 것. 다른 프로그램이면 null</param>
internal sealed class OfficeWorkerClient(string app, string displayName, Func<IWorkerProcess> launch, Func<int, IServerProcess?> openServer,
    IHwpGate? gate, WorkerLimits limits) : IDisposable
{
    private static readonly string[] DisablingCodes = [WorkerErrors.NotInstalled, WorkerErrors.MacroBlockFailed, WorkerErrors.GateRefused];

    private readonly SemaphoreSlim _turn = new(1, 1);
    private IWorkerProcess? _worker;
    private Task<string?>? _pendingRead;
    private IServerProcess? _server;
    /// <summary>프로그램이 켜지기 전에 그만두게 한 작업자. 스스로 정리하고 끝나기를 기다린다.</summary>
    private Task _leaving = Task.CompletedTask;
    private int _serverPid, _files, _failures, _uses, _nextId;
    private bool _disposed;

    /// <summary>쓰지 않게 된 까닭(한국어). 쓸 수 있으면 null</summary>
    public string? DisabledReason { get; private set; }

    public async Task<WorkerReply> RunAsync(WorkerCommand command, string folder, TimeSpan timeout, CancellationToken ct)
    {
        await _turn.WaitAsync(ct).ConfigureAwait(false);
        try
        {
            ObjectDisposedException.ThrowIf(_disposed, this);
            var use = ++_uses;
            var reply = await RunOnceAsync(command, folder, timeout, ct).ConfigureAwait(false);
            // 사용자가 우리 프로그램에서 문서를 열었으면 그것은 넘겨주고 새로 띄워 한 번 더 한다.
            if (reply.Code == WorkerErrors.UserTookOver) reply = await RunOnceAsync(command, folder, timeout, ct).ConfigureAwait(false);
            if (_worker is not null) _ = StopWhenIdleAsync(use);
            return reply;
        }
        finally { _turn.Release(); }
    }

    private async Task<WorkerReply> RunOnceAsync(WorkerCommand command, string folder, TimeSpan timeout, CancellationToken ct)
    {
        await _leaving.ConfigureAwait(false);
        if (DisabledReason is { } reason) return Error("Disabled", reason);
        if (_worker is null && await StartAsync(folder, ct).ConfigureAwait(false) is { } startProblem) return startProblem;
        gate?.Allow(folder);
        var reply = await ExchangeAsync(command, timeout, ct).ConfigureAwait(false);
        if (_worker is not null && ++_files >= limits.FilesPerWorker) await StopAsync().ConfigureAwait(false);
        return reply;
    }

    private async Task<WorkerReply?> StartAsync(string folder, CancellationToken ct)
    {
        _files = 0;
        if (gate?.Register(folder) == false) return Error(WorkerErrors.AppRunning, $"다른 창에서 {Josa.With(displayName)} 변환하고 있습니다.");
        try { _worker = launch(); }
        catch (Exception e) when (e is System.ComponentModel.Win32Exception or IOException)
        {
            gate?.Unregister();
            DisabledReason = $"{displayName} 작업자를 실행하지 못했습니다.";
            return Error("WorkerMissing", DisabledReason);
        }
        var reply = await ExchangeAsync(new WorkerCommand("start", App: app, GateName: gate?.Name), limits.Start, ct).ConfigureAwait(false);
        return reply.Type == "ready" ? null : reply;
    }

    /// <summary>명령 하나를 보내고 답을 기다리면서 막힌 창이 있는지 본다. 작업자를 더 쓸 수 없게 되면 정리까지 하고 돌아온다.</summary>
    private async Task<WorkerReply> ExchangeAsync(WorkerCommand command, TimeSpan timeout, CancellationToken ct)
    {
        command = command with { Id = ++_nextId };
        await _worker!.SendAsync(WorkerJson.Write(command)).ConfigureAwait(false);
        var deadline = DateTime.UtcNow + timeout;
        var dialogs = new BlockedDialogDetector(limits.DialogPatience);
        while (true)
        {
            _pendingRead ??= _worker.ReadLineAsync();
            await Task.WhenAny(_pendingRead, Task.Delay(limits.Poll, CancellationToken.None)).ConfigureAwait(false);
            if (_pendingRead.IsCompleted)
            {
                var line = await _pendingRead.ConfigureAwait(false);
                _pendingRead = null;
                if (line is null) return Broken("Crashed", $"{displayName} 작업자가 갑자기 끝났습니다.");
                if (WorkerJson.TryRead<WorkerReply>(line) is not { } reply || reply.Id != command.Id) continue;
                Watch(reply.ServerPid);
                return reply.Fatal ? await AfterFatalAsync(reply).ConfigureAwait(false) : reply;
            }
            if (ct.IsCancellationRequested)
            {
                Abandon();
                ct.ThrowIfCancellationRequested();
            }
            if (_server is not null && dialogs.Check(_server, DateTime.UtcNow) is { } title)
                return Broken("DialogBlocked", $"{displayName}에서 창이 떠서 멈췄습니다: {title}");
            if (DateTime.UtcNow > deadline) return Broken("Timeout", $"{Josa.Subject(displayName)} {timeout.TotalSeconds:0}초 안에 끝나지 않아 멈췄습니다.");
        }
    }

    private void Watch(int pid)
    {
        if (pid == 0 || pid == _serverPid) return;
        _server?.Dispose();
        _server = openServer(pid);
        _serverPid = pid;
    }

    private WorkerReply Broken(string code, string message)
    {
        Abandon();
        CountFailure(message);
        return Error(code, message);
    }

    /// <summary>작업자가 스스로 그만둔 경우. 프로그램 정리는 작업자가 하므로 기다렸다가 닫는다.</summary>
    private async Task<WorkerReply> AfterFatalAsync(WorkerReply reply)
    {
        await FinishAsync().ConfigureAwait(false);
        if (DisablingCodes.Contains(reply.Code)) DisabledReason = reply.Message;
        else if (reply.Code is not (WorkerErrors.AppRunning or WorkerErrors.UserTookOver or WorkerErrors.NotOurs)) CountFailure(reply.Message ?? "");
        return reply;
    }

    private void CountFailure(string message)
    {
        if (++_failures >= limits.FailuresBeforeDisabling) DisabledReason ??= $"{Josa.Subject(displayName)} 거듭 실패해 이번에는 쓰지 않습니다. {message}";
    }

    public void Disable(string reason) => DisabledReason ??= reason;

    private async Task StopAsync()
    {
        if (_worker is null) return;
        await _worker.SendAsync(WorkerJson.Write(new WorkerCommand("quit"))).ConfigureAwait(false);
        await FinishAsync().ConfigureAwait(false);
    }

    /// <summary>작업자의 마지막 말(bye)을 듣고 닫는다. 끄라고 한 프로그램이 남아 있으면 다음 작업자가 "이미 켜져 있음"으로 보므로 끝날 때까지 기다린다.</summary>
    private async Task FinishAsync()
    {
        if (await ReadByeAsync().ConfigureAwait(false) is not { } bye)
        {
            Abandon();
            return;
        }
        if (!await _worker!.WaitForExitAsync(limits.Quit).ConfigureAwait(false)) _worker.Kill();
        if (!bye.LeftRunning) await WaitForServerExitAsync().ConfigureAwait(false);
        Close();
    }

    private async Task<WorkerReply?> ReadByeAsync()
    {
        var deadline = Task.Delay(limits.Quit);
        while (true)
        {
            _pendingRead ??= _worker!.ReadLineAsync();
            if (await Task.WhenAny(_pendingRead, deadline).ConfigureAwait(false) == deadline) return null;
            var line = await _pendingRead.ConfigureAwait(false);
            _pendingRead = null;
            if (line is null) return null;
            if (WorkerJson.TryRead<WorkerReply>(line) is { Type: "bye" } bye) return bye;
        }
    }

    private async Task WaitForServerExitAsync()
    {
        var deadline = DateTime.UtcNow + limits.Quit;
        while (_server is { HasExited: false } && KillPolicy.MayKill(_server, _worker!.StartedUtc))
        {
            if (DateTime.UtcNow > deadline)
            {
                _server.Kill();
                return;
            }
            await Task.Delay(limits.Poll).ConfigureAwait(false);
        }
    }

    /// <summary>
    /// 한글·오피스는 우리가 띄웠고 다른 문서가 없을 때만 끝낸다. 남겨 둘 때는 작업자도 끝내지 않는다.
    /// 알림 끄기 같은 설정을 되돌리는 일은 작업자만 할 수 있다.
    /// </summary>
    private void Abandon()
    {
        if (_server is null)
        {
            _leaving = LeaveAsync(_worker!);
            _worker = null;
            Close();
            return;
        }
        var mayKill = KillPolicy.MayKill(_server, _worker!.StartedUtc);
        if (mayKill || _server.HasExited) _worker.Kill();
        else _worker.CloseInput();
        if (mayKill) _server.Kill();
        else if (!_server.HasExited)
            DisabledReason ??= $"{Josa.Subject(displayName)} 아직 켜져 있어 이번에는 쓰지 않습니다. 쓰던 문서가 있으면 저장하고 닫아 주세요.";
        Close();
    }

    private async Task LeaveAsync(IWorkerProcess worker)
    {
        worker.CloseInput();
        if (!await worker.WaitForExitAsync(limits.Quit).ConfigureAwait(false))
        {
            // 켜다가 멈춘 것이라 열린 사용자 문서가 없다
            worker.Kill();
            DisabledReason ??= $"{Josa.Subject(displayName)} 켜지지 않아 이번에는 쓰지 않습니다.";
        }
        worker.Dispose();
    }

    private void Close()
    {
        _worker?.Dispose();
        _server?.Dispose();
        _worker = null;
        _server = null;
        _pendingRead = null;
        _serverPid = 0;
        gate?.Unregister();
    }

    private async Task StopWhenIdleAsync(int use)
    {
        await Task.Delay(limits.Idle).ConfigureAwait(false);
        await _turn.WaitAsync().ConfigureAwait(false);
        try
        {
            if (use == _uses && !_disposed) await StopAsync().ConfigureAwait(false);
        }
        finally { _turn.Release(); }
    }

    private static WorkerReply Error(string code, string message) => new("error", Code: code, Message: message);

    public void Dispose()
    {
        _turn.Wait();
        try
        {
            if (_disposed) return;
            _disposed = true;
            Task.Run(async () => { await StopAsync().ConfigureAwait(false); await _leaving.ConfigureAwait(false); }).GetAwaiter().GetResult();
        }
        finally { _turn.Release(); }
    }
}
