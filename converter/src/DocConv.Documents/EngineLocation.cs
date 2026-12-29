namespace DocConv.Documents;

/// <summary>내장 엔진 파일이 있는 곳. 없는 엔진은 null이다.</summary>
public sealed record EngineLocation
{
    /// <summary>soffice 실행 파일(윈도우는 끝날 때까지 기다리는 soffice.com)</summary>
    public string? Soffice { get; init; }
    /// <summary>HWP를 읽는 LibreOffice 확장(H2Orestart)을 푼 폴더</summary>
    public string? HwpExtensionDir { get; init; }
    /// <summary>내장 자바 폴더. HWP 읽기에만 쓴다.</summary>
    public string? JreDir { get; init; }
    public string? FontsDir { get; init; }
    public string? OfficeWorkerExe { get; init; }
    /// <summary>한글 승인 DLL(32비트)</summary>
    public string? HwpGateDll { get; init; }
    /// <summary>프로필 같은 임시 상태를 두는 폴더. 이 프로그램만 쓴다.</summary>
    public string StateDir { get; init; } = DefaultStateDir;

    public static string DefaultStateDir { get; } = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData, Environment.SpecialFolderOption.DoNotVerify) is { Length: > 0 } local
            ? local : Path.GetTempPath(), "DocConv", "engine");

    /// <summary>
    /// 프로그램 폴더에서 엔진을 찾는다. 설치하지 않은 개발 빌드에는 엔진이 없으므로 DOCCONV_ENGINE(엔진 폴더)을 본다.
    /// 리눅스에서는 그것도 없으면 깔린 soffice를 쓴다.
    /// </summary>
    public static EngineLocation Find(string appDir)
    {
        var engine = Path.Combine(appDir, "engine");
        if ((!OperatingSystem.IsWindows() || !Directory.Exists(engine)) && Environment.GetEnvironmentVariable("DOCCONV_ENGINE") is { Length: > 0 } fromEnv)
            engine = fromEnv;
        var found = FromEngineDir(engine) with
        {
            OfficeWorkerExe = ExistingFile(Path.Combine(appDir, "DocConv.OfficeWorker.exe")),
            HwpGateDll = ExistingFile(Path.Combine(appDir, "HwpGate.dll")),
        };
        if (found.Soffice is null && !OperatingSystem.IsWindows() && ExistingFile("/usr/bin/soffice") is { } system)
            found = found with { Soffice = system };
        return found;
    }

    /// <summary>engine/libreoffice/program/soffice.com 또는 engine/program/soffice.com, 자바는 program/jre 또는 engine/jre</summary>
    public static EngineLocation FromEngineDir(string engine)
    {
        engine = Path.GetFullPath(engine); // 엔진은 작업 폴더에서 돌아 상대 경로를 못 찾는다
        var name = OperatingSystem.IsWindows() ? "soffice.com" : "soffice";
        var office = new[] { Path.Combine(engine, "libreoffice"), engine }
            .FirstOrDefault(d => File.Exists(Path.Combine(d, "program", name)));
        return new EngineLocation
        {
            Soffice = office is null ? null : Path.Combine(office, "program", name),
            HwpExtensionDir = office is null ? null : ExistingDir(Path.Combine(office, "share", "extensions", "H2Orestart")),
            JreDir = ExistingDir(Path.Combine(office ?? engine, "program", "jre")) ?? ExistingDir(Path.Combine(engine, "jre")),
            FontsDir = ExistingDir(Path.Combine(engine, "fonts")),
        };
    }

    private static string? ExistingFile(string path) => File.Exists(path) ? path : null;
    private static string? ExistingDir(string path) => Directory.Exists(path) ? path : null;
}
