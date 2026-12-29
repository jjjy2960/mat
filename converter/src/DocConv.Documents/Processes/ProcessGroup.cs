using System.Diagnostics;
using System.Runtime.InteropServices;

namespace DocConv.Documents.Processes;

/// <summary>
/// 자식과 그 자손을 한 번에 끝낸다. 윈도우는 Job Object(이 프로그램이 갑자기 죽어도 함께 끝남), 리눅스는 프로세스 묶음.
/// 시작과 묶기 사이의 짧은 틈에 생긴 손자는 Process.Kill(entireProcessTree)로 한 번 더 찾는다.
/// </summary>
internal sealed partial class ProcessGroup : IDisposable
{
    private IntPtr _job;
    private Process? _process;

    public void Add(Process process)
    {
        _process = process;
        if (!OperatingSystem.IsWindows()) return;
        _job = CreateJobObjectW(IntPtr.Zero, IntPtr.Zero);
        var limits = new ExtendedLimits { Basic = { LimitFlags = KillOnJobClose } };
        if (_job == IntPtr.Zero
            || !SetInformationJobObject(_job, ExtendedLimitInformation, ref limits, Marshal.SizeOf<ExtendedLimits>())
            || !AssignProcessToJobObject(_job, process.Handle))
            CloseJob();
    }

    public void KillAll()
    {
        if (_process is null) return;
        try
        {
            if (!_process.HasExited) _process.Kill(entireProcessTree: true);
        }
        catch (Exception e) when (e is InvalidOperationException or System.ComponentModel.Win32Exception or AggregateException) { }
        if (OperatingSystem.IsWindows()) CloseJob();
        else _ = KillGroup(-_process.Id, 9);
    }

    public void Dispose() => CloseJob();

    private void CloseJob()
    {
        if (_job == IntPtr.Zero) return;
        _ = CloseHandle(_job);
        _job = IntPtr.Zero;
    }

    private const uint KillOnJobClose = 0x2000;
    private const int ExtendedLimitInformation = 9;

    [StructLayout(LayoutKind.Sequential)]
    private struct BasicLimits
    {
        public long PerProcessUserTimeLimit, PerJobUserTimeLimit;
        public uint LimitFlags;
        public nuint MinimumWorkingSetSize, MaximumWorkingSetSize;
        public uint ActiveProcessLimit;
        public nuint Affinity;
        public uint PriorityClass, SchedulingClass;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct ExtendedLimits
    {
        public BasicLimits Basic;
        public ulong ReadOperations, WriteOperations, OtherOperations, ReadBytes, WriteBytes, OtherBytes;
        public nuint ProcessMemoryLimit, JobMemoryLimit, PeakProcessMemoryUsed, PeakJobMemoryUsed;
    }

    [LibraryImport("libc", EntryPoint = "kill")] private static partial int KillGroup(int pid, int signal);
    [LibraryImport("kernel32")] private static partial IntPtr CreateJobObjectW(IntPtr attributes, IntPtr name);
    [LibraryImport("kernel32")] [return: MarshalAs(UnmanagedType.Bool)]
    private static partial bool SetInformationJobObject(IntPtr job, int kind, ref ExtendedLimits info, int size);
    [LibraryImport("kernel32")] [return: MarshalAs(UnmanagedType.Bool)]
    private static partial bool AssignProcessToJobObject(IntPtr job, IntPtr process);
    [LibraryImport("kernel32")] [return: MarshalAs(UnmanagedType.Bool)]
    private static partial bool CloseHandle(IntPtr handle);
}
