namespace PackTool;

/// <summary>윈도우 10·11에 항상 있는 DLL 목록(system-dlls.txt)</summary>
static class SystemDlls
{
    public static ISet<string> Load()
    {
        using var s = typeof(SystemDlls).Assembly.GetManifestResourceStream("system-dlls.txt")!;
        return new StreamReader(s).ReadToEnd().Split('\n').Select(l => l.Split('#')[0].Trim()).Where(l => l.Length > 0).ToHashSet(StringComparer.OrdinalIgnoreCase);
    }
}
