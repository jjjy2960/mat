using System.Diagnostics;
using System.Runtime.InteropServices;
using DocConv.Documents.Office;
using DocConv.OfficeWorker.Apps;

namespace DocConv.OfficeWorker;

internal sealed class ComHost : IComHost
{
    public object? Create(string progId) => Type.GetTypeFromProgID(progId) is { } type ? Activator.CreateInstance(type) : null;

    public int PidOfWindow(long window) => AppWindows.PidOf(window);

    public IReadOnlyCollection<int> ProcessIds(string imageName)
    {
        using var me = Process.GetCurrentProcess();
        List<int> ids = [];
        foreach (var process in Process.GetProcessesByName(imageName))
            using (process)
                if (process.SessionId == me.SessionId) ids.Add(process.Id);
        return ids;
    }

    public bool HasDocumentWindow(int pid) => AppWindows.Visible(pid).Any(w => !w.IsDialog);

    public void Release(object? comObject)
    {
        if (comObject is not null && Marshal.IsComObject(comObject)) Marshal.FinalReleaseComObject(comObject);
        // 중간에 쓴 COM 개체(문서 목록 등)도 놓아야 프로그램이 끝난다.
        GC.Collect();
        GC.WaitForPendingFinalizers();
    }
}
