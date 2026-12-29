using System.Runtime.InteropServices;

namespace DocConv.OfficeWorker;

/// <summary>오피스가 바빠서 호출을 거절하면(RPC_E_CALL_REJECTED) 잠깐 뒤에 다시 부른다. 넣지 않으면 가끔 까닭 없이 실패한다.</summary>
[ComVisible(true)]
internal sealed partial class BusyRetryFilter : BusyRetryFilter.IOleMessageFilter
{
    private const int GiveUpAfterMs = 30_000;

    public static void Register() => _ = CoRegisterMessageFilter(new BusyRetryFilter(), out _);

    public int HandleInComingCall(int callType, nint taskCaller, int tickCount, nint interfaceInfo) => 0; // SERVERCALL_ISHANDLED

    public int RetryRejectedCall(nint taskCallee, int tickCount, int rejectType) =>
        rejectType is 1 or 2 && tickCount < GiveUpAfterMs ? 200 : -1; // 거절됨·나중에 → 0.2초 뒤에 다시

    public int MessagePending(nint taskCallee, int tickCount, int pendingType) => 2; // PENDINGMSG_WAITDEFPROCESS

    [ComImport, Guid("00000016-0000-0000-C000-000000000046"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    internal interface IOleMessageFilter
    {
        [PreserveSig] int HandleInComingCall(int callType, nint taskCaller, int tickCount, nint interfaceInfo);
        [PreserveSig] int RetryRejectedCall(nint taskCallee, int tickCount, int rejectType);
        [PreserveSig] int MessagePending(nint taskCallee, int tickCount, int pendingType);
    }

#pragma warning disable SYSLIB1054 // COM 인터페이스를 넘기므로 소스 생성 방식(LibraryImport)을 쓸 수 없다
    [DllImport("ole32")] private static extern int CoRegisterMessageFilter(IOleMessageFilter? newFilter, out IOleMessageFilter? oldFilter);
#pragma warning restore SYSLIB1054
}
