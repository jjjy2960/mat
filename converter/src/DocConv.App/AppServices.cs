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

    /// <summary>설정이 바뀌었을 때</summary>
    public event Action? SettingsChanged;

    public AppServices(AppPaths paths)
    {
        Settings = AppSettings.Load(paths.SettingsFile);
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
        try { next.Save(Paths.SettingsFile); return null; }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return "설정을 저장하지 못했습니다. " + EngineMessage.Of(e); }
    }

    public void Dispose() => Engines.Dispose();
}
