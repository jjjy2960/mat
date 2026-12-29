namespace DocConv.Hwp.Tests;

/// <summary>rhwp 파일(31MB)은 저장소에 없다. fetch-rhwp.sh로 받아 두지 않았으면 까닭을 적고 건너뛴다.</summary>
[AttributeUsage(AttributeTargets.Method)]
internal sealed class RhwpFactAttribute : FactAttribute
{
    public RhwpFactAttribute()
    {
        if (!RhwpFiles.Exist) Skip = RhwpFiles.Missing;
    }
}

[AttributeUsage(AttributeTargets.Method)]
internal sealed class RhwpTheoryAttribute : TheoryAttribute
{
    public RhwpTheoryAttribute()
    {
        if (!RhwpFiles.Exist) Skip = RhwpFiles.Missing;
    }
}

internal static class RhwpFiles
{
    public static readonly string Folder = Path.Combine(AppContext.BaseDirectory, "rhwp");
    public static readonly string Worker = Path.Combine(AppContext.BaseDirectory, OperatingSystem.IsWindows() ? "DocConv.HwpWorker.exe" : "DocConv.HwpWorker");
    public static readonly string Fonts = Path.Combine(AppContext.BaseDirectory, "fonts");
    public static readonly bool Exist = File.Exists(Path.Combine(Folder, "rhwp_bg.wasm"));
    public const string Missing = "rhwp가 없습니다. src/DocConv.HwpWorker/fetch-rhwp.sh를 먼저 돌려 주세요.";
}
