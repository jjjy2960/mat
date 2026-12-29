using System.Runtime.InteropServices;
using DocConv.Documents.Office;

namespace DocConv.OfficeWorker.Apps;

/// <summary>COM과 윈도우를 부르는 부분. 시험에서는 가짜로 바꾼다.</summary>
internal interface IComHost
{
    /// <returns>깔려 있지 않으면 null</returns>
    object? Create(string progId);
    int PidOfWindow(long window);
    IReadOnlyCollection<int> ProcessIds(string imageName);
    /// <summary>알림 창이 아닌 보이는 창이 있는지</summary>
    bool HasDocumentWindow(int pid);
    void Release(object? comObject);
}

internal sealed class AppException(string code, string message, bool fatal = false) : Exception(message)
{
    public string Code { get; } = code;
    /// <summary>true면 이 프로그램을 더 쓰지 않는다</summary>
    public bool Fatal { get; } = fatal;
}

/// <summary>
/// 한글·워드·엑셀·파워포인트 하나. 사용자가 언제든 우리가 띄운 프로그램에서 자기 문서를 열 수 있으므로,
/// 파일마다 그리고 끌 때 다른 문서가 있는지 보고 있으면 끄지 않고 넘겨준다.
/// </summary>
internal abstract class OfficeApp(IComHost host)
{
    protected IComHost Host { get; } = host;
    /// <summary>모르면 0</summary>
    public int ServerPid { get; protected set; }
    public string Version { get; protected set; } = "";

    protected abstract string Name { get; }
    /// <summary>시작할 때 다른 사람이 쓰지 않는 것을 확인했는지. 아니면 설정도 창도 건드리지 않는다.</summary>
    protected bool IsOurs { get; set; }

    public abstract void Start(WorkerCommand command);

    /// <summary>다른 문서가 있으면 UserTookOver로 멈춘다.</summary>
    protected abstract bool SomeoneElseIsUsingIt();

    protected abstract WorkerReply ConvertCore(WorkerCommand command);

    /// <summary>바꾼 설정을 되돌리고, 다른 문서가 없으면 끈다.</summary>
    /// <returns>사용자가 쓰고 있어 켜 두었으면 true</returns>
    public abstract bool Quit();

    public virtual WorkerReply SelfTest(WorkerCommand command) => throw new NotSupportedException();

    public WorkerReply Convert(WorkerCommand command)
    {
        StopIfTaken();
        return ConvertCore(command) with { Id = command.Id, ServerPid = ServerPid };
    }

    protected void StopIfTaken()
    {
        if (SomeoneElseIsUsingIt())
            throw new AppException(WorkerErrors.UserTookOver, $"사용자가 {Name}에서 문서를 열어 변환을 멈췄습니다.", fatal: true);
    }

    protected dynamic CreateApp(string progId) =>
        Host.Create(progId) ?? throw new AppException(WorkerErrors.NotInstalled, $"{Josa.Subject(Name)} 설치되어 있지 않습니다.", fatal: true);

    /// <summary>프로그램을 띄우기 전과 비교해 새로 생긴 프로세스가 꼭 하나일 때만 그것으로 본다.</summary>
    protected int NewProcess(string imageName, IReadOnlyCollection<int> before)
    {
        var added = Host.ProcessIds(imageName).Except(before).ToList();
        return added.Count == 1 ? added[0] : 0;
    }

    protected static int PidOrZero(Func<int> find)
    {
        try { return find(); }
        catch (Exception e) when (IsCallFailure(e)) { return 0; }
    }

    /// <summary>정리하다 난 오류는 원래 오류를 가리지 않게 넘긴다.</summary>
    protected static void Quietly(Action action)
    {
        try { action(); }
        catch (Exception e) when (IsCallFailure(e)) { }
    }

    internal static bool IsCallFailure(Exception e) =>
        e is COMException or Microsoft.CSharp.RuntimeBinder.RuntimeBinderException or InvalidCastException or ArgumentException
            or UnauthorizedAccessException or IOException or MemberAccessException or System.Reflection.TargetInvocationException;

    /// <summary>프로그램이 죽었거나 연결이 끊긴 오류(RPC)인지</summary>
    internal static bool IsDisconnected(Exception e) => e is COMException && (uint)e.HResult is 0x800706BA or 0x800706BE or 0x800706BF or 0x80010108 or 0x80010007;
}
