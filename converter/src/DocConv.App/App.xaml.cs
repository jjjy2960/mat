using System.IO;
using System.IO.Pipes;
using System.Text;
using System.Text.Json;
using System.Windows;
using System.Windows.Threading;
using DocConv.Core;
using DocConv.Session;

namespace DocConv.App;

/// <summary>창은 하나만 띄운다. 탐색기에서 여러 파일을 고르면 파일마다 실행되므로, 뒤에 켜진 것은 파일만 넘기고 끝난다.</summary>
public partial class App : Application
{
    static readonly string InstanceName = $"DocConv-{Environment.UserName}-{System.Diagnostics.Process.GetCurrentProcess().SessionId}";

    Mutex? single;
    AppServices? services;
    MainWindow? window;
    Task opening = Task.CompletedTask;

    protected override async void OnStartup(StartupEventArgs e)
    {
        base.OnStartup(e);
        DispatcherUnhandledException += OnError;
        single = new Mutex(true, "Local\\" + InstanceName, out bool first);
        if (!first && await HandOverAsync(e.Args)) { Shutdown(); return; }

        services = new AppServices(AppPaths.Default);
        _ = Task.Run(services.Paths.CleanLeftovers);
        MainWindow = window = new MainWindow(services);
        window.Show();
        if (first) _ = ListenAsync();
        if (services.SettingsUnreadable) MessageBox.Show(window, AppServices.UnreadableMessage, "서류 변환", MessageBoxButton.OK, MessageBoxImage.Warning);
        await (opening = OpenNextAsync(opening, window, LaunchRequest.Parse(e.Args)));
    }

    static async Task<bool> HandOverAsync(string[] args)
    {
        try
        {
            using var pipe = new NamedPipeClientStream(".", InstanceName, PipeDirection.Out, PipeOptions.CurrentUserOnly);
            await pipe.ConnectAsync(3000);
            // 상대 경로는 먼저 켜진 쪽의 작업 폴더에서 풀리면 안 된다
            string[] full = [.. args.Select((a, i) => (i == 0 || args[i - 1] != "--convert") && (File.Exists(a) || Directory.Exists(a)) ? Path.GetFullPath(a) : a)];
            await pipe.WriteAsync(JsonSerializer.SerializeToUtf8Bytes(full));
            return true;
        }
        catch (Exception e) when (e is TimeoutException or IOException or UnauthorizedAccessException) { return false; }
    }

    /// <summary>창이 닫히는 동안 들어온 실행. 다 닫은 뒤 새로 켠다.</summary>
    readonly List<string[]> later = [];

    async Task ListenAsync()
    {
        while (true)
        {
            try
            {
                using var pipe = new NamedPipeServerStream(InstanceName, PipeDirection.In, NamedPipeServerStream.MaxAllowedServerInstances, PipeTransmissionMode.Byte, PipeOptions.Asynchronous | PipeOptions.CurrentUserOnly);
                await pipe.WaitForConnectionAsync();
                using var reader = new StreamReader(pipe, Encoding.UTF8);
                var args = JsonSerializer.Deserialize<string[]>(await reader.ReadToEndAsync()) ?? [];
                if (window is not { } w) continue;
                if (w.IsLeaving) { later.Add(args); continue; }
                if (w.WindowState == WindowState.Minimized) w.WindowState = WindowState.Normal;
                w.Activate();
                opening = OpenNextAsync(opening, w, LaunchRequest.Parse(args)); // 여는 동안에도 다음 실행을 받아야 창이 여러 개 뜨지 않는다
            }
            catch (Exception e) when (e is IOException or JsonException) { await Task.Delay(500); }
        }
    }

    static async Task OpenNextAsync(Task previous, MainWindow w, LaunchRequest request)
    {
        await previous;
        try { await w.OpenAsync(request); }
        catch (Exception e) { MessageBox.Show(w, EngineMessage.Of(e), "서류 변환", MessageBoxButton.OK, MessageBoxImage.Error); }
    }

    /// <summary>윈도우 종료·로그아웃·설치 프로그램이 닫으려 할 때, 저장하지 않은 편집이나 하던 일이 있으면 막는다.</summary>
    protected override void OnSessionEnding(SessionEndingCancelEventArgs e)
    {
        base.OnSessionEnding(e);
        if (window?.HasUnfinishedWork == true) e.Cancel = true;
    }

    void OnError(object sender, DispatcherUnhandledExceptionEventArgs e)
    {
        e.Handled = true;
        MessageBox.Show(EngineMessage.Of(e.Exception) + "\n\n원본 파일은 바뀌지 않았습니다. 편집하던 것이 있으면 '편집 보관'으로 저장한 뒤 다시 켜 주세요.", "서류 변환", MessageBoxButton.OK, MessageBoxImage.Error);
    }

    protected override void OnExit(ExitEventArgs e)
    {
        services?.Dispose();
        single?.Dispose();
        foreach (var args in later) System.Diagnostics.Process.Start(Environment.ProcessPath!, args);
        base.OnExit(e);
    }
}
