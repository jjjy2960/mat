using System.IO;
using DocConv.Core;
using DocConv.Engines;
using DocConv.Session;

namespace DocConv.App;

/// <summary>부품과 설정을 화면에 나눠 준다.</summary>
public sealed class AppServices : IDisposable
{
    public EngineSet Engines { get; }
    public AppPaths Paths => Engines.Paths;
    public AppSettings Settings { get; private set; }
    public PageRenderer Renderer => Engines.Renderer;
    public PageExporter Exporter => Engines.Exporter;
    public ConversionService Conversion => Engines.Conversion;
    public SubmissionPlanner Planner => Engines.Planner;

    /// <summary>설정 파일이 있는데 읽지 못했는지. 이때 저장하면 원래 설정이 지워지므로 저장하지 않는다.</summary>
    public bool SettingsUnreadable { get; }
    public const string UnreadableMessage = "설정 파일을 읽지 못해 기본값으로 켰습니다. 원래 설정을 지우지 않으려고 이번에는 설정을 저장하지 않습니다. 프로그램을 다시 켜 보세요.";

    /// <summary>설정이 바뀌었을 때</summary>
    public event Action? SettingsChanged;

    public AppServices(AppPaths paths)
    {
        Settings = AppSettings.Load(paths.SettingsFile, out bool unreadable);
        SettingsUnreadable = unreadable;
        Engines = new(AppContext.BaseDirectory, paths, () => Settings);
    }

    /// <returns>저장하지 못했으면 이유. 바뀐 설정은 이번 실행 동안은 그대로 쓴다.</returns>
    public string? Update(Func<AppSettings, AppSettings> change)
    {
        var next = change(Settings);
        if (next == Settings) return null;
        Settings = next;
        Conversion.Settings = next.ToConversionSettings();
        SettingsChanged?.Invoke();
        if (SettingsUnreadable) return UnreadableMessage;
        try { next.Save(Paths.SettingsFile); return null; }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return "설정을 저장하지 못했습니다. " + EngineMessage.Of(e); }
    }

    public void Dispose() => Engines.Dispose();
}
