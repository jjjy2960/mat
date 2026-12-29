namespace DocConv.OfficeWorker.Apps;

/// <summary>프로그램 설정을 바꾸면서 원래 값을 적어 두었다가 거꾸로 되돌린다. 사용자가 이어서 쓸 수 있기 때문이다.</summary>
internal sealed class SettingsKeeper
{
    private readonly Stack<Action> _undo = new();

    public void Change<T>(Func<T> read, Action<T> write, T value)
    {
        var old = read();
        _undo.Push(() => write(old));
        write(value);
    }

    public void Restore(Action<Action> run)
    {
        while (_undo.TryPop(out var undo)) run(undo);
    }
}
