using DocConv.Documents.Office;
using DocConv.Documents.Tests.Support;
using DocConv.OfficeWorker.Apps;

namespace DocConv.Documents.Tests;

/// <summary>작업자가 한글·오피스를 부르는 순서와 사용자 문서를 지키는 규칙. 진짜 프로그램은 수동확인_오피스.md로 본다.</summary>
public sealed class WorkerAppTests : IDisposable
{
    private readonly TempFolder _temp = new();
    public void Dispose() => _temp.Dispose();

    private WorkerCommand Convert(string format, string? password = null) =>
        new("convert", 5, Source: _temp.File("in"), Output: _temp.File("out." + format), Format: format, Password: password);

    private static List<WorkerReply> Run(IComHost host, params WorkerCommand[] commands)
    {
        var output = new StringWriter();
        new WorkerLoop(host, new StringReader(string.Join('\n', commands.Select(WorkerJson.Write))), output).Run();
        return [.. output.ToString().Split('\n', StringSplitOptions.RemoveEmptyEntries).Select(l => WorkerJson.TryRead<WorkerReply>(l)!)];
    }

    private static readonly WorkerCommand StartHangul = new("start", 1, "hangul", "우리이름");

    [Fact]
    public void Hangul_follows_the_documented_order()
    {
        var hwp = new FakeHwp();
        var replies = Run(new FakeHost(hwp) { ImageName = "Hwp" }, StartHangul, Convert("pdf"));

        Assert.Equal(["ready", "done", "bye"], replies.Select(r => r.Type));
        Assert.Equal(777, replies[0].ServerPid);
        Assert.Equal(3, replies[1].Pages);
        Assert.Equal(["RegisterModule FilePathCheckDLL 우리이름", "Open '' forceopen:true;suspendpassword:true;versionwarning:false", "SaveAs PDF", "Clear 1", "Quit"], hwp.Calls);
        Assert.Equal(7, hwp.Mode); // 원래대로
    }

    [Fact]
    public void Hangul_already_running_is_never_touched()
    {
        var hwp = new FakeHwp();
        var host = new FakeHost(hwp) { ImageName = "Hwp" };
        host.Processes["Hwp"] = [1234];

        var reply = Run(host, StartHangul)[0];

        Assert.Equal((WorkerErrors.AppRunning, true), (reply.Code, reply.Fatal));
        Assert.Empty(hwp.Calls);
    }

    [Fact]
    public void Hangul_with_another_document_is_left_running()
    {
        var hwp = new FakeHwp();
        hwp.XHwpDocuments.Count = 2;
        var replies = Run(new FakeHost(hwp) { ImageName = "Hwp" }, StartHangul);

        Assert.Equal(WorkerErrors.NotOurs, replies[0].Code);
        Assert.True(replies[^1].LeftRunning);
        Assert.DoesNotContain("Quit", hwp.Calls);
    }

    /// <summary>한글은 "지금 문서"를 저장하고 지운다. 사용자가 막 연 문서를 결과로 내보내거나 지우면 안 된다.</summary>
    [Theory]
    [InlineData("Open", 0)]
    [InlineData("SaveAs", 1)]
    public void 변환_중에_사용자가_연_한글_문서는_저장하지도_지우지도_않는다(string during, int saves)
    {
        var hwp = new FakeHwp { TakenDuring = during };
        var replies = Run(new FakeHost(hwp) { ImageName = "Hwp" }, StartHangul, Convert("pdf"));

        Assert.Equal((WorkerErrors.UserTookOver, true), (replies[1].Code, replies[1].Fatal));
        Assert.True(replies[^1].LeftRunning);
        Assert.Equal(saves, hwp.Calls.Count(c => c.StartsWith("SaveAs", StringComparison.Ordinal)));
        Assert.DoesNotContain("Clear 1", hwp.Calls);
        Assert.DoesNotContain("Quit", hwp.Calls);
        Assert.Equal(7, hwp.Mode);
    }

    [Theory]
    [InlineData("Insert", 0)]
    [InlineData("SaveAs", 1)]
    public void 자가_시험_중에_사용자가_연_한글_문서도_그대로_둔다(string during, int saves)
    {
        var hwp = new FakeHwp { TakenDuring = during };
        var replies = Run(new FakeHost(hwp) { ImageName = "Hwp" }, StartHangul, new WorkerCommand("selftest", 2, Folder: _temp.Path));

        Assert.Equal(WorkerErrors.UserTookOver, replies[1].Code);
        Assert.Equal(saves, hwp.Calls.Count(c => c.StartsWith("SaveAs", StringComparison.Ordinal)));
        Assert.DoesNotContain("Clear 1", hwp.Calls);
    }

    [Fact]
    public void Hangul_without_gate_is_refused()
    {
        var reply = Run(new FakeHost(new FakeHwp { AcceptGate = false }) { ImageName = "Hwp" }, StartHangul)[0];

        Assert.Equal((WorkerErrors.GateRefused, true), (reply.Code, reply.Fatal));
        Assert.Equal(WorkerErrors.GateRefused, Run(new FakeHost(new FakeHwp()) { ImageName = "Hwp" }, StartHangul with { GateName = "" })[0].Code);
    }

    [Fact]
    public void A_file_hangul_cannot_open_does_not_stop_the_worker()
    {
        var hwp = new FakeHwp { CanOpen = false };
        var replies = Run(new FakeHost(hwp) { ImageName = "Hwp" }, StartHangul, Convert("pdf"), Convert("pdf"));

        Assert.Equal(["ready", "error", "error", "bye"], replies.Select(r => r.Type));
        Assert.All(replies[1..3], r => Assert.Equal((WorkerErrors.OpenFailed, false, 5), (r.Code, r.Fatal, r.Id)));
    }

    [Theory]
    [InlineData("word", "WINWORD")]
    [InlineData("excel", "EXCEL")]
    [InlineData("powerpoint", "POWERPNT")]
    public void Office_settings_are_changed_and_put_back(string app, string image)
    {
        var office = FakeMsOffice.For(app);
        var replies = Run(new FakeHost(office) { ImageName = image }, new WorkerCommand("start", 1, app), Convert("pdf"));

        Assert.Equal(["ready", "done", "bye"], replies.Select(r => r.Type));
        Assert.Equal(777, replies[0].ServerPid);
        Assert.StartsWith("Open ", office.Calls[0]);
        Assert.StartsWith("Close", office.Calls[2]);
        Assert.Equal("Quit", office.Calls[3]);
        Assert.Equal((1, FakeMsOffice.Alerts(app), true, true, true), (office.AutomationSecurity, office.DisplayAlerts, office.EnableEvents, office.AskToUpdateLinks, office.Options.UpdateLinksAtOpen));
    }

    [Theory]
    [InlineData("word", "docx", "Open readonly=True password=- visible=False", "SaveAs 12 0")]
    [InlineData("word", "txt", "Open readonly=True password=- visible=False", "SaveAs 2 65001")]
    [InlineData("word", "pdf", "Open readonly=True password=- visible=False", "Export 17 item=0")]
    [InlineData("excel", "pdf", "Open links=0 readonly=True password=-", "Export 0")]
    [InlineData("excel", "xlsx", "Open links=0 readonly=True password=-", "SaveAs 51")]
    [InlineData("powerpoint", "pdf", "Open -1 0 0", "SaveAs 32")]
    [InlineData("powerpoint", "odp", "Open -1 0 0", "SaveAs 35")]
    public void Office_uses_the_documented_numbers(string app, string format, string open, string save)
    {
        var office = FakeMsOffice.For(app);
        Run(new FakeHost(office), new WorkerCommand("start", 1, app), Convert(format));

        Assert.Equal([open, save], office.Calls[..2]);
    }

    [Fact]
    public void Excel_saves_every_sheet_and_passes_the_real_password()
    {
        var office = FakeMsOffice.For("excel");
        office.Documents.SheetCount = 2;
        var reply = Run(new FakeHost(office), new WorkerCommand("start", 1, "excel"), Convert("csv", "진짜"))[1];

        Assert.Equal([_temp.File("out_001.csv"), _temp.File("out_002.csv")], reply.Files!);
        Assert.Equal(["Open links=0 readonly=True password=진짜", "Sheet1 62", "Sheet2 62"], office.Calls[..3]);
    }

    [Theory]
    [InlineData("word")]
    [InlineData("excel")]
    public void A_user_who_opens_a_document_in_our_instance_keeps_it(string app)
    {
        var office = FakeMsOffice.For(app);
        var loop = new TakeoverReader([new WorkerCommand("start", 1, app), Convert("pdf"), Convert("pdf")], () => office.Documents.Count++);
        var output = new StringWriter();
        new WorkerLoop(new FakeHost(office), loop, output).Run();

        Assert.Contains(WorkerErrors.UserTookOver, output.ToString());
        Assert.Contains("\"LeftRunning\":true", output.ToString());
        Assert.DoesNotContain("Quit", office.Calls);
        Assert.True(office.Visible); // 숨은 채 남지 않는다
        Assert.Equal(1, office.AutomationSecurity);
    }

    [Theory]
    [InlineData("word")]
    [InlineData("excel")]
    [InlineData("powerpoint")]
    public void An_app_that_was_already_in_use_is_not_changed_at_all(string app)
    {
        var office = FakeMsOffice.For(app);
        office.Documents.Count = 1;
        var replies = Run(new FakeHost(office), new WorkerCommand("start", 1, app));

        Assert.Equal(WorkerErrors.NotOurs, replies[0].Code);
        Assert.Empty(office.Calls);
        Assert.Equal((false, 1, FakeMsOffice.Alerts(app)), (office.Visible, office.AutomationSecurity, office.DisplayAlerts));
    }

    [Theory]
    [InlineData("word")]
    [InlineData("excel")]
    [InlineData("powerpoint")]
    public void Macros_that_cannot_be_blocked_stop_everything(string app)
    {
        var office = FakeMsOffice.For(app, ignoresMacroSetting: true);
        var replies = Run(new FakeHost(office), new WorkerCommand("start", 1, app), Convert("pdf"));

        Assert.Equal((WorkerErrors.MacroBlockFailed, true), (replies[0].Code, replies[0].Fatal));
        Assert.Equal(["Quit"], office.Calls);
    }

    [Fact]
    public void Wrong_password_fails_the_file_and_a_dead_server_ends_the_worker()
    {
        var office = FakeMsOffice.For("word");
        office.Documents.OpenError = ComErrors.Refused;
        Assert.False(Run(new FakeHost(office), new WorkerCommand("start", 1, "word"), Convert("pdf"))[1].Fatal);
        office.Documents.OpenError = ComErrors.Disconnected;
        var reply = Run(new FakeHost(office), new WorkerCommand("start", 1, "word"), Convert("pdf"))[1];
        Assert.Equal((WorkerErrors.ServerDied, true), (reply.Code, reply.Fatal));
    }

    [Fact]
    public void Missing_app_is_reported() =>
        Assert.Equal(WorkerErrors.NotInstalled, Run(new FakeHost(null), new WorkerCommand("start", 1, "word"))[0].Code);

    [Fact]
    public void Protocol_lines_are_ascii_and_survive_a_round_trip()
    {
        var line = WorkerJson.Write(new WorkerCommand("convert", 3, Source: "C:\\한글 폴더\\\"a\".hwp", Password: "줄\n바꿈"));

        Assert.All(line, c => Assert.InRange(c, ' ', '~'));
        Assert.Equal("줄\n바꿈", WorkerJson.TryRead<WorkerCommand>(line)!.Password);
        Assert.Null(WorkerJson.TryRead<WorkerCommand>("깨진 줄"));
    }

    /// <summary>마지막 명령을 주기 직전에 사용자가 문서를 연다.</summary>
    private sealed class TakeoverReader(WorkerCommand[] commands, Action beforeLast) : TextReader
    {
        private int _next;
        public override string? ReadLine()
        {
            if (_next == commands.Length) return null;
            if (_next == commands.Length - 1) beforeLast();
            return WorkerJson.Write(commands[_next++]);
        }
    }
}
