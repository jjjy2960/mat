namespace DocConv.Documents.Tests.Support;

/// <summary>내장 엔진이 있어야 하는 시험. DOCCONV_ENGINE이 없으면 건너뛰고 이유를 보여 준다.</summary>
public sealed class EngineFactAttribute : FactAttribute
{
    public EngineFactAttribute()
    {
        if (TestEngine.Location.Soffice is null || TestEngine.Location.HwpExtensionDir is null)
            Skip = "DOCCONV_ENGINE에 LibreOffice와 H2Orestart가 든 엔진 폴더를 지정하세요.";
    }
}

public sealed class LinuxFactAttribute : FactAttribute
{
    public LinuxFactAttribute()
    {
        if (!OperatingSystem.IsLinux()) Skip = "리눅스용 가짜 실행 파일을 쓰는 시험입니다.";
    }
}

internal static class TestEngine
{
    public static readonly EngineLocation Location =
        Environment.GetEnvironmentVariable("DOCCONV_ENGINE") is { Length: > 0 } dir ? EngineLocation.FromEngineDir(dir) : new EngineLocation();
}

public sealed class LinuxTheoryAttribute : TheoryAttribute
{
    public LinuxTheoryAttribute()
    {
        if (!OperatingSystem.IsLinux()) Skip = "리눅스용 가짜 실행 파일을 쓰는 시험입니다.";
    }
}
