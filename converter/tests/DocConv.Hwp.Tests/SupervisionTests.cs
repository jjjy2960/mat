using System.Diagnostics;
using DocConv.Core;

namespace DocConv.Hwp.Tests;

/// <summary>죽거나 멈추는 작업자를 흉내 내는 짧은 스크립트로 감독 기능을 본다.</summary>
public sealed class SupervisionTests : Workspace
{
    const string Ready = """{"type":"ready"}""";
    string StartLog => Path.Combine(Folder, "starts.txt");

    HwpWorkerConverter Fake(string linux, string windows, TimeSpan? limit = null)
    {
        var folder = Directory.CreateDirectory(Path.Combine(Folder, "가짜 작업자")).FullName;
        Directory.CreateDirectory(Path.Combine(folder, "rhwp"));
        foreach (var name in new[] { "rhwp.js", "rhwp_bg.wasm" }) File.WriteAllText(Path.Combine(folder, "rhwp", name), "");
        var path = Path.Combine(folder, OperatingSystem.IsWindows() ? "worker.cmd" : "worker.sh");
        // cmd는 이 파일을 CP949로 읽는다. 한글 경로를 적지 않고 %~dp0(이 파일의 폴더)으로 StartLog를 가리킨다.
        if (OperatingSystem.IsWindows()) File.WriteAllText(path, $"@echo off\r\necho x>>\"%~dp0..\\starts.txt\"\r\necho {Ready}\r\n{windows}\r\n");
        else
        {
            File.WriteAllText(path, $"#!/bin/sh\necho x >> '{StartLog}'\necho '{Ready}'\n{linux}\n");
            File.SetUnixFileMode(path, UnixFileMode.UserRead | UnixFileMode.UserExecute);
        }
        return new HwpWorkerConverter(path, new HwpWorkerOptions { FileTimeout = limit ?? TimeSpan.FromSeconds(20) });
    }

    ConvertRequest Any() => Request(Save("a.hwpx", [1]), OutputFormat.Pdf);

    [Fact]
    public async Task Crash_IsRetriedExactlyOnce()
    {
        using var converter = Fake("read line; exit 1", "set /p line=\r\nexit 1");
        var result = await converter.ConvertAsync(Any(), null, CancellationToken.None);
        Assert.Equal("engine-crashed", Assert.Single(result.Issues).Code);
        Assert.Equal(2, File.ReadAllLines(StartLog).Length);
    }

    [Fact]
    public async Task Garbage_IsTreatedAsCrash()
    {
        using var converter = Fake("read line; echo hello; sleep 60", "set /p line=\r\necho hello\r\nping -n 60 127.0.0.1 >nul");
        Assert.Equal("engine-crashed", Assert.Single((await converter.ConvertAsync(Any(), null, CancellationToken.None)).Issues).Code);
    }

    [Fact]
    public async Task Hang_TimesOutWithoutRetryAndKillsWorker()
    {
        using var converter = Fake("read line; sleep 60", "ping -n 60 127.0.0.1 >nul", TimeSpan.FromSeconds(1));
        var watch = Stopwatch.StartNew();
        var result = await converter.ConvertAsync(Any(), null, CancellationToken.None);
        Assert.Equal("timeout", Assert.Single(result.Issues).Code);
        Assert.Single(File.ReadAllLines(StartLog));
        Assert.Null(converter.WorkerId);
        Assert.True(watch.Elapsed < TimeSpan.FromSeconds(10));
    }

    [Fact]
    public async Task Cancel_ThrowsAndKillsOnlyOurWorker()
    {
        using var bystander = Process.Start(OperatingSystem.IsWindows() ? new ProcessStartInfo("ping", "-n 60 127.0.0.1") : new ProcessStartInfo("sleep", "60"))!;
        try
        {
            using var converter = Fake("read line; sleep 60", "ping -n 60 127.0.0.1 >nul");
            using var cancel = new CancellationTokenSource();
            var running = converter.ConvertAsync(Any(), null, cancel.Token);
            while (converter.WorkerId is null) await Task.Delay(20);
            using var worker = Process.GetProcessById(converter.WorkerId.Value);
            cancel.Cancel();
            await Assert.ThrowsAnyAsync<OperationCanceledException>(() => running);
            Assert.True(worker.WaitForExit(5000));
            Assert.False(bystander.HasExited);
        }
        finally { bystander.Kill(); }
    }

    [Fact]
    public async Task Dispose_WhileWorking_EndsWithFailure()
    {
        var converter = Fake("read line; sleep 60", "ping -n 60 127.0.0.1 >nul");
        var running = converter.ConvertAsync(Any(), null, CancellationToken.None);
        while (converter.WorkerId is null) await Task.Delay(20);
        converter.Dispose();
        Assert.Equal("engine-closed", Assert.Single((await running).Issues).Code);
        Assert.Single(File.ReadAllLines(StartLog));
    }

    [Fact]
    public async Task MissingWorker_IsUnavailableAndFails()
    {
        using var converter = new HwpWorkerConverter(Path.Combine(Folder, "없음.exe"));
        Assert.False(converter.IsAvailable);
        Assert.Equal("engine-missing", Assert.Single((await converter.ConvertAsync(Any(), null, CancellationToken.None)).Issues).Code);
    }
}
