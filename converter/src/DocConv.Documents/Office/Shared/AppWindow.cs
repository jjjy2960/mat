using System.Runtime.InteropServices;
using System.Runtime.Versioning;

namespace DocConv.Documents.Office;

/// <summary>보이는 최상위 창 하나</summary>
internal sealed record AppWindow(string ClassName, string Title, bool HasOwner)
{
    /// <summary>알림 창인지. 아니면 사용자가 쓰는 문서 창으로 본다(모르면 문서 창으로 봐야 안전하다).</summary>
    public bool IsDialog => ClassName == "#32770" || HasOwner;
}

[SupportedOSPlatform("windows")]
internal static partial class AppWindows
{
    public static unsafe List<AppWindow> Visible(int pid)
    {
        var context = new Search(pid);
        var handle = GCHandle.Alloc(context);
        try { EnumWindows(&OnWindow, GCHandle.ToIntPtr(handle)); }
        finally { handle.Free(); }
        return context.Found;
    }

    public static int PidOf(long window) => GetWindowThreadProcessId((nint)window, out var pid) == 0 ? 0 : (int)pid;

    private sealed record Search(int Pid) { public List<AppWindow> Found { get; } = []; }

    [UnmanagedCallersOnly]
    private static unsafe int OnWindow(nint window, nint parameter)
    {
        var search = (Search)GCHandle.FromIntPtr(parameter).Target!;
        if (PidOf(window) != search.Pid || IsWindowVisible(window) == 0) return 1;
        const int size = 256;
        var text = stackalloc char[size];
        var className = new string(text, 0, GetClassNameW(window, text, size));
        // 다른 프로세스의 창 제목은 그 프로세스가 멈춰 있어도 시스템이 들고 있는 값을 준다.
        var title = new string(text, 0, GetWindowTextW(window, text, size));
        search.Found.Add(new AppWindow(className, title, GetWindow(window, 4) != 0)); // GW_OWNER
        return 1;
    }

    [LibraryImport("user32")] private static unsafe partial int EnumWindows(delegate* unmanaged<nint, nint, int> callback, nint parameter);
    [LibraryImport("user32")] private static partial uint GetWindowThreadProcessId(nint window, out uint pid);
    [LibraryImport("user32")] private static partial int IsWindowVisible(nint window);
    [LibraryImport("user32")] private static unsafe partial int GetClassNameW(nint window, char* text, int size);
    [LibraryImport("user32")] private static unsafe partial int GetWindowTextW(nint window, char* text, int size);
    [LibraryImport("user32")] private static partial nint GetWindow(nint window, uint command);
}
