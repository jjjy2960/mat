using DocConv.Documents.Office;

namespace DocConv.OfficeWorker.Apps;

/// <summary>명령을 한 줄씩 받아 처리한다. 입력이 끊기면(본 프로그램이 꺼짐) 프로그램을 정리하고 끝낸다.</summary>
internal sealed class WorkerLoop(IComHost host, TextReader input, TextWriter output)
{
    private OfficeApp? _app;

    public void Run()
    {
        try
        {
            while (input.ReadLine() is { } line)
            {
                if (WorkerJson.TryRead<WorkerCommand>(line) is not { } command) continue;
                if (command.Op == "quit") break;
                var reply = Handle(command);
                Send(reply);
                if (reply.Fatal) break;
            }
        }
        finally
        {
            var left = _app?.Quit() ?? false;
            Send(new WorkerReply("bye", LeftRunning: left));
        }
    }

    private WorkerReply Handle(WorkerCommand command)
    {
        try
        {
            switch (command.Op)
            {
                case "start":
                    _app = Create(command.App);
                    _app.Start(command);
                    return new WorkerReply("ready", command.Id, _app.ServerPid, _app.Version);
                case "convert": return _app!.Convert(command);
                case "selftest": return _app!.SelfTest(command);
                default: return new WorkerReply("error", command.Id, Code: "BadCommand", Message: command.Op, Fatal: true);
            }
        }
        catch (AppException e)
        {
            return Error(command, e.Code, e.Message, e.Fatal);
        }
        catch (Exception e) when (OfficeApp.IsCallFailure(e))
        {
            return OfficeApp.IsDisconnected(e)
                ? Error(command, WorkerErrors.ServerDied, "프로그램이 갑자기 끝났습니다.", true)
                : command.Op == "convert"
                    ? Error(command, "CallFailed", $"바꾸는 중에 오류가 났습니다: {e.Message} (0x{e.HResult:X8})", false)
                    : Error(command, "CallFailed", $"프로그램을 준비하지 못했습니다(0x{e.HResult:X8}).", true);
        }
    }

    private WorkerReply Error(WorkerCommand command, string code, string message, bool fatal) =>
        new("error", command.Id, _app?.ServerPid ?? 0, Code: code, Message: message, Fatal: fatal);

    private OfficeApp Create(string? name) => name switch
    {
        "hangul" => new HangulApp(host),
        "word" => new WordApp(host),
        "excel" => new ExcelApp(host),
        "powerpoint" => new PowerPointApp(host),
        _ => throw new AppException("BadCommand", $"모르는 프로그램입니다: {name}", fatal: true),
    };

    private void Send(WorkerReply reply)
    {
        try
        {
            output.WriteLine(WorkerJson.Write(reply));
            output.Flush();
        }
        catch (IOException) { } // 본 프로그램이 먼저 꺼짐
    }
}
