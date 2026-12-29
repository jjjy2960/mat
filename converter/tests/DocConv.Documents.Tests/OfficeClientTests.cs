using System.IO.Compression;
using System.Threading.Channels;
using DocConv.Core;
using DocConv.Documents.LibreOffice;
using DocConv.Documents.Office;
using DocConv.Documents.Tests.Support;

namespace DocConv.Documents.Tests;

/// <summary>작업자를 지켜보는 쪽: 시간 초과, 죽음, 막힌 창, 다시 띄우기, 끝내도 되는지.</summary>
public sealed class OfficeClientTests : IDisposable
{
    private readonly TempFolder _temp = new();
    private readonly List<FakeWorker> _workers = [];
    private readonly FakeServer _server = new();
    private readonly FakeGate _gate = new();
    private bool _serverObeysQuit = true, _leftRunning;
    private Func<WorkerCommand, WorkerReply?> _answer = c => new WorkerReply("done", c.Id, 777);

    public void Dispose() => _temp.Dispose();

    private OfficeWorkerClient Client(WorkerLimits? limits = null) => new("hangul", "한글", () =>
    {
        _server.HasExited = false;
        var worker = new FakeWorker(c => c.Op == "start" ? new WorkerReply("ready", c.Id, 777) : _answer(c), () =>
        {
            _server.HasExited = _serverObeysQuit;
            return new WorkerReply("bye", LeftRunning: _leftRunning);
        });
        _workers.Add(worker);
        return worker;
    }, pid => pid == 777 ? _server : null, _gate, limits ?? new WorkerLimits { Poll = TimeSpan.FromMilliseconds(10), Quit = TimeSpan.FromMilliseconds(50), DialogPatience = TimeSpan.FromMilliseconds(60) });

    private static readonly WorkerCommand File = new("convert");
    private static Task<WorkerReply> Run(OfficeWorkerClient client, double seconds = 5) => client.RunAsync(File, "C:\\job", TimeSpan.FromSeconds(seconds), CancellationToken.None);

    [Fact]
    public async Task One_worker_serves_many_files_and_is_replaced_after_the_limit()
    {
        using var client = Client(new WorkerLimits { FilesPerWorker = 3, Poll = TimeSpan.FromMilliseconds(10), Quit = TimeSpan.FromSeconds(1) });
        for (var i = 0; i < 7; i++) Assert.Equal("done", (await Run(client)).Type);

        Assert.Equal(3, _workers.Count);
        Assert.Contains("quit", _workers[0].Received);
        Assert.False(_workers[0].Killed);
    }

    [Fact]
    public async Task Timeout_kills_our_worker_and_our_server_and_the_second_failure_disables()
    {
        _answer = _ => null;
        using var client = Client();

        Assert.Equal("Timeout", (await Run(client, 0.05)).Code);
        Assert.True(_workers[0].Killed);
        Assert.Equal(1, _server.Kills);
        Assert.Null(client.DisabledReason);

        Assert.Equal("Timeout", (await Run(client, 0.05)).Code);
        Assert.NotNull(client.DisabledReason);
        Assert.Equal("Disabled", (await Run(client)).Code);
        Assert.Equal(2, _workers.Count);
    }

    [Fact]
    public async Task Timeout_leaves_a_server_with_a_user_window_alone()
    {
        _answer = _ => null;
        _server.Windows = [new AppWindow("HwpMainFrame", "내 문서.hwp", false), new AppWindow("#32770", "알림", true)];
        using var client = Client();

        await Run(client, 0.05);

        Assert.Equal(0, _server.Kills);
        // 작업자를 끝내면 사용자의 프로그램이 알림이 꺼진 채 남는다. 입력만 닫아 스스로 되돌리고 끝나게 한다.
        Assert.Equal((false, true), (_workers[0].Killed, _workers[0].InputClosed));
        Assert.Contains("켜져 있어", client.DisabledReason);
    }

    [Fact]
    public async Task 사용자_문서가_열린_채_취소하면_작업자가_설정을_되돌릴_수_있다()
    {
        _answer = _ => null;
        _server.Windows = [new AppWindow("XLMAIN", "내 문서.xlsx", false)];
        using var client = Client();
        using var cancel = new CancellationTokenSource(50);

        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => client.RunAsync(File, "C:\\job", TimeSpan.FromSeconds(30), cancel.Token));

        Assert.Equal((false, true, 0), (_workers[0].Killed, _workers[0].InputClosed, _server.Kills));
    }

    [LinuxFact]
    public async Task 입력을_닫으면_진짜_작업자도_하던_일을_마치고_정리한다()
    {
        var proof = _temp.File("정리함");
        using var worker = new WorkerProcess(_temp.Script("worker.sh", $"while read -r line; do sleep 0.3; done\ntouch '{proof}'\n"));
        await worker.SendAsync("{}");
        worker.CloseInput();

        Assert.True(await worker.WaitForExitAsync(TimeSpan.FromSeconds(10)));
        Assert.True(System.IO.File.Exists(proof));
        worker.CloseInput(); // 이미 끝났어도 괜찮다
    }

    [Fact]
    public async Task 다른_창이_한글로_변환하는_동안에는_등록을_건드리지_않는다()
    {
        _gate.Busy = true;
        using (var client = Client())
        {
            Assert.Equal(WorkerErrors.AppRunning, (await Run(client)).Code);
            Assert.Null(client.DisabledReason);
            Assert.Empty(_workers);
            Assert.Empty(_gate.Log);

            _gate.Busy = false;
            Assert.Equal("done", (await Run(client)).Type);
        }
    }

    [Fact]
    public void 잠금은_한_번에_하나만_쥔다()
    {
        var path = _temp.File("새 폴더/hwpgate.lock");
        FileLock first = new(path), second = new(path);

        Assert.True(first.TryTake());
        Assert.True(first.TryTake());
        Assert.False(second.TryTake());
        Assert.False(second.IsHeld);
        second.Release();
        Assert.False(second.TryTake());
        first.Release();
        Assert.True(second.TryTake());
        second.Release();
    }

    [Fact]
    public async Task Waiting_dialog_is_reported_long_before_the_timeout()
    {
        _answer = _ => null;
        _server.Windows = [new AppWindow("#32770", "접근 허용", false)];
        using var client = Client();

        var reply = await Run(client, 30);

        Assert.Equal("DialogBlocked", reply.Code);
        Assert.Contains("접근 허용", reply.Message);
        Assert.Equal(1, _server.Kills);
    }

    [Fact]
    public async Task Progress_dialog_of_a_busy_server_is_not_a_block()
    {
        _answer = _ => null;
        _server.Windows = [new AppWindow("#32770", "저장 중", true)];
        _server.Busy = true;
        using var client = Client();

        Assert.Equal("Timeout", (await Run(client, 0.4)).Code);
    }

    [Fact]
    public async Task Crash_starts_a_new_worker_for_the_next_file()
    {
        _answer = c => _workers.Count == 1 ? throw new IOException() : new WorkerReply("done", c.Id);
        using var client = Client();

        Assert.Equal("Crashed", (await Run(client)).Code);
        Assert.Equal("done", (await Run(client)).Type);
    }

    [Fact]
    public async Task Bad_files_do_not_count_as_engine_failures()
    {
        _answer = c => new WorkerReply("error", c.Id, 777, Code: WorkerErrors.OpenFailed, Message: "x");
        using var client = Client();
        for (var i = 0; i < 5; i++) await Run(client);

        Assert.Null(client.DisabledReason);
        Assert.Single(_workers);
    }

    [Theory]
    [InlineData(WorkerErrors.GateRefused, true)]
    [InlineData(WorkerErrors.MacroBlockFailed, true)]
    [InlineData(WorkerErrors.NotInstalled, true)]
    [InlineData(WorkerErrors.AppRunning, false)] // 닫으면 다시 쓸 수 있다
    public async Task Fatal_reasons_decide_whether_the_engine_stays_off(string code, bool disables)
    {
        _answer = c => new WorkerReply("error", c.Id, Code: code, Message: "까닭", Fatal: true);
        using var client = Client();
        await Run(client);

        Assert.Equal(disables ? "까닭" : null, client.DisabledReason);
    }

    [Fact]
    public async Task After_a_user_takes_over_the_file_is_done_by_a_new_instance()
    {
        _answer = c => _workers.Count == 1 ? new WorkerReply("error", c.Id, 777, Code: WorkerErrors.UserTookOver, Fatal: true) : new WorkerReply("done", c.Id);
        using var client = Client();

        Assert.Equal("done", (await Run(client)).Type);
        Assert.Equal(0, _server.Kills);
    }

    [Fact]
    public async Task Gate_is_registered_only_while_a_worker_lives()
    {
        _answer = _ => null;
        using (var client = Client())
        {
            await Run(client, 0.05);
            Assert.Equal(["등록 C:\\job", "허용 C:\\job", "해제"], _gate.Log);
            _answer = c => new WorkerReply("done", c.Id);
            await Run(client);
        }
        Assert.Equal("해제", _gate.Log[^1]);
        Assert.Equal(2, _gate.Log.Count(l => l == "해제"));
    }

    [Fact]
    public async Task Idle_worker_is_closed()
    {
        using var client = Client(new WorkerLimits { Poll = TimeSpan.FromMilliseconds(10), Quit = TimeSpan.FromSeconds(1), Idle = TimeSpan.FromMilliseconds(50) });
        await Run(client);
        for (var i = 0; i < 100 && !_workers[0].Received.Contains("quit"); i++) await Task.Delay(20);

        Assert.Contains("quit", _workers[0].Received);
    }

    [Fact]
    public async Task Cancel_stops_at_once()
    {
        _answer = _ => null;
        using var client = Client();
        using var cancel = new CancellationTokenSource(50);

        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => client.RunAsync(File, "C:\\job", TimeSpan.FromSeconds(30), cancel.Token));
        Assert.True(_workers[0].Killed);
        Assert.Null(client.DisabledReason);
    }

    /// <summary>끄라고 해도 남는 한글이 있으면 다음 작업자가 "이미 켜져 있음"으로 보고 멈춘다. 남이 쓰고 있다고 한 것은 창이 안 보여도 두어야 한다.</summary>
    [Theory]
    [InlineData(false, 1)]
    [InlineData(true, 0)]
    public async Task A_server_that_ignores_quit_is_ended_unless_someone_else_uses_it(bool leftRunning, int kills)
    {
        (_serverObeysQuit, _leftRunning) = (false, leftRunning);
        using (var client = Client()) await Run(client);

        Assert.Equal(kills, _server.Kills);
    }

    [Fact]
    public void Only_our_own_idle_server_may_be_killed()
    {
        var start = DateTime.UtcNow;
        Assert.False(KillPolicy.MayKill(null, start));
        Assert.True(KillPolicy.MayKill(new FakeServer { StartedUtc = start.AddSeconds(1) }, start));
        Assert.False(KillPolicy.MayKill(new FakeServer { StartedUtc = start.AddSeconds(-1) }, start));
        Assert.False(KillPolicy.MayKill(new FakeServer { StartedUtc = start.AddSeconds(1), Windows = [new AppWindow("OpusApp", "", false)] }, start));
    }

    // ---- 변환기 ----

    private HancomConverter Hancom(bool enabled = true) =>
        new(new EngineLocation { StateDir = _temp.Folder("상태"), HwpGateDll = "x" }, TestPdf.CountPages, () => enabled, Client(), () => true);

    private WorkerReply Produce(WorkerCommand command, int pages)
    {
        var pdf = command.Output ?? Path.Combine(command.Folder!, "s.pdf");
        System.IO.File.WriteAllText(pdf, TestPdf.Text(2));
        return new WorkerReply("done", command.Id, 777, Pages: pages, Files: [pdf]);
    }

    private ConvertRequest Hwpx(int? printMethod = null, bool landscape = false)
    {
        var path = _temp.File(Guid.NewGuid().ToString("N") + ".hwpx");
        SampleHwpx.WriteRaw(path, ["글"], landscape, printMethod);
        return Requests.For(path, FileKind.Hwpx, OutputFormat.Pdf, _temp.Folder("작업"));
    }

    [Fact]
    public async Task Hancom_tests_itself_once_and_flags_what_needs_a_look()
    {
        _answer = c => Produce(c, pages: 4);
        using var hancom = Hancom();

        var plain = await hancom.ConvertAsync(Hwpx(), null, CancellationToken.None);
        var odd = await hancom.ConvertAsync(Hwpx(printMethod: 4, landscape: true), null, CancellationToken.None);

        Assert.True(plain.Success, plain.Describe());
        Assert.Equal(["PageCountDiffers"], plain.Issues.Select(i => i.Code));
        Assert.Equal(["SeveralPagesPerSheet", "LandscapePage", "PageCountDiffers"], odd.Issues.Select(i => i.Code));
        Assert.Equal(["start", "selftest", "convert", "convert"], Assert.Single(_workers).Received);
    }

    [Fact]
    public async Task Hancom_that_fails_its_self_test_is_not_used()
    {
        _answer = _ => null;
        _server.Windows = [new AppWindow("#32770", "접근 허용", false)];
        using var hancom = Hancom();

        var result = await hancom.ConvertAsync(Hwpx(), null, CancellationToken.None);

        Assert.Equal("SelfTestFailed", Assert.Single(result.Issues).Code);
        Assert.False(hancom.IsAvailable);
        Assert.Contains("접근 허용", hancom.DisabledReason);
    }

    [Fact]
    public async Task Hancom_does_not_open_documents_with_scripts()
    {
        using var hancom = Hancom();
        var path = _temp.File("매크로.hwp");
        System.IO.File.WriteAllBytes(path, Hwp5Writer.Hwp(1, [], [Hwp5Writer.ParaText("글\r")], "function OnDocument_Open(){ Delete(); }"));

        var result = await hancom.ConvertAsync(Requests.For(path, FileKind.Hwp5, OutputFormat.Pdf, _temp.Folder("작업")), null, CancellationToken.None);

        Assert.Equal("HasMacro", Assert.Single(result.Issues).Code);
        Assert.Empty(_workers);
    }

    [Fact]
    public void Hancom_is_off_until_the_user_turns_it_on()
    {
        using var off = Hancom(enabled: false);
        using var on = Hancom();

        Assert.False(off.IsAvailable);
        Assert.True(on.IsAvailable);
        Assert.True(on.CanConvert(new DetectedFile("a", FileKind.Hwp5, 1), OutputFormat.Hwpx));
        Assert.False(on.CanConvert(new DetectedFile("a", FileKind.Hwpx, 1), OutputFormat.Hwpx));
        Assert.False(on.CanConvert(new DetectedFile("a", FileKind.Hwp5, 1), OutputFormat.Docx));
        Assert.False(on.CanConvert(new DetectedFile("a", FileKind.Hwp5, 1) { Encrypted = true }, OutputFormat.Pdf));
        Assert.False(on.CanConvert(new DetectedFile("a", FileKind.Hwp5, 1) { Distribution = true }, OutputFormat.Pdf));
    }

    [Fact]
    public async Task Word_uses_a_copy_and_rejects_a_missing_or_broken_result()
    {
        string? used = null;
        _answer = c => { used = c.Source; System.IO.File.WriteAllText(c.Output!, "not a pdf"); return new WorkerReply("done", c.Id, Files: [c.Output!]); };
        using var word = new WordConverter(TestPdf.CountPages, Client(), () => true);
        var source = _temp.File("보고서 원본.docx");
        ZipFile.Open(source, ZipArchiveMode.Create).Dispose();
        var before = System.IO.File.ReadAllBytes(source);

        var result = await word.ConvertAsync(Requests.For(source, FileKind.Docx, OutputFormat.Pdf, _temp.Folder("작업")), null, CancellationToken.None);

        Assert.Equal("BadOutput", Assert.Single(result.Issues).Code);
        Assert.Equal("in.docx", Path.GetFileName(used));
        Assert.Equal(before, System.IO.File.ReadAllBytes(source));
    }

    /// <summary>오피스는 내용과 확장자가 다른 매크로·서식 파일을 열지 않는다.</summary>
    [Theory]
    [InlineData("견적.XLSM", FileKind.Xlsx, "in.xlsm")]
    [InlineData("견적.xlsb", FileKind.Xlsx, "in.xlsb")]
    [InlineData("틀.dotx", FileKind.Docx, "in.dotx")]
    [InlineData("발표.ppsx", FileKind.Pptx, "in.ppsx")]
    [InlineData("이름이 틀림.pdf", FileKind.Docx, "in.docx")]
    public async Task 매크로와_서식_파일의_확장자를_지킨다(string name, FileKind kind, string expected)
    {
        string? used = null;
        _answer = c => { used = c.Source; return new WorkerReply("error", c.Id, Code: WorkerErrors.OpenFailed); };
        using OfficeConverter converter = kind switch
        {
            FileKind.Xlsx => new ExcelConverter(TestPdf.CountPages, Client(), () => true),
            FileKind.Pptx => new PowerPointConverter(TestPdf.CountPages, Client(), () => true),
            _ => new WordConverter(TestPdf.CountPages, Client(), () => true),
        };
        ZipFile.Open(_temp.File(name), ZipArchiveMode.Create).Dispose();

        await converter.ConvertAsync(Requests.For(_temp.File(name), kind, OutputFormat.Pdf, _temp.Folder("작업")), null, CancellationToken.None);

        Assert.Equal(expected, Path.GetFileName(used));
    }

    [Fact]
    public async Task 바깥_그림에_연결된_문서는_워드로_열지_않는다()
    {
        using var word = new WordConverter(TestPdf.CountPages, Client(), () => true);
        var source = _temp.Write("a.rtf", @"{\rtf1 {\field{\*\fldinst INCLUDEPICTURE ""http://server/x.png""}}}");

        var result = await word.ConvertAsync(Requests.For(source, FileKind.Rtf, OutputFormat.Pdf, _temp.Folder("작업")), null, CancellationToken.None);

        Assert.Equal("RemoteLink", Assert.Single(result.Issues).Code);
        Assert.Empty(_workers);
    }

    [Fact]
    public void Office_is_never_available_without_windows_and_installation()
    {
        using var word = new WordConverter(new EngineLocation(), TestPdf.CountPages);
        using var excel = new ExcelConverter(new EngineLocation(), TestPdf.CountPages);
        using var powerPoint = new PowerPointConverter(new EngineLocation(), TestPdf.CountPages);

        Assert.All((IConverter[])[word, excel, powerPoint], c => Assert.False(c.IsAvailable));
        Assert.All((IConverter[])[word, excel, powerPoint], c => Assert.Equal(10, c.Priority));
        Assert.False(word.CanConvert(new DetectedFile("a", FileKind.Html, 1), OutputFormat.Pdf));
        Assert.False(excel.CanConvert(new DetectedFile("a", FileKind.Csv, 1), OutputFormat.Xlsx)); // 앞자리 0을 지운다
    }

    [Theory]
    [InlineData(0, false)]
    [InlineData(1, true)]
    public void Old_excel_macro_sheets_are_found(byte sheetType, bool expected)
    {
        byte[] book = [0x09, 0x08, 4, 0, 0, 6, 5, 0, 0x85, 0, 9, 0, 0, 0, 0, 0, 0, sheetType, 1, 0, (byte)'A', 0x0A, 0, 0, 0];
        var path = _temp.File("a.xls");
        System.IO.File.WriteAllBytes(path, Hwp5Writer.Ole([("Workbook", book)]));

        Assert.Equal(expected, ExcelMacroSheets.Exist(Requests.Detected(path, FileKind.Xls)));
    }

    private sealed class FakeWorker(Func<WorkerCommand, WorkerReply?> answer, Func<WorkerReply> quit) : IWorkerProcess
    {
        private readonly Channel<string?> _out = Channel.CreateUnbounded<string?>();
        private readonly TaskCompletionSource _exited = new();
        public List<string> Received { get; } = [];
        public bool Killed { get; private set; }
        public DateTime StartedUtc { get; } = DateTime.UtcNow.AddMinutes(-1);

        public Task SendAsync(string line)
        {
            var command = WorkerJson.TryRead<WorkerCommand>(line)!;
            Received.Add(command.Op);
            if (command.Op == "quit") return Leave();
            try
            {
                if (answer(command) is not { } reply) return Task.CompletedTask;
                _out.Writer.TryWrite(WorkerJson.Write(reply));
                if (reply.Fatal) return Leave();
            }
            catch (IOException) { _out.Writer.TryWrite(null); }
            return Task.CompletedTask;
        }

        private Task Leave()
        {
            _out.Writer.TryWrite(WorkerJson.Write(quit()));
            _exited.TrySetResult();
            return Task.CompletedTask;
        }

        public async Task<string?> ReadLineAsync() => await _out.Reader.ReadAsync();
        public async Task<bool> WaitForExitAsync(TimeSpan limit) => await Task.WhenAny(_exited.Task, Task.Delay(limit)) == _exited.Task;
        public bool InputClosed { get; private set; }
        public void CloseInput() => InputClosed = true;
        public void Kill() => Killed = true;
        public void Dispose() { }
    }

    private sealed class FakeServer : IServerProcess
    {
        public IReadOnlyList<AppWindow> Windows { get; set; } = [];
        public bool Busy { get; set; }
        public int Kills { get; private set; }
        public bool HasExited { get; set; }
        public DateTime StartedUtc { get; init; } = DateTime.UtcNow.AddSeconds(1);
        public TimeSpan CpuTime => Busy ? DateTime.UtcNow.TimeOfDay : TimeSpan.Zero;
        public IReadOnlyList<AppWindow> VisibleWindows() => Windows;
        public void Kill() => Kills++;
        public void Dispose() { }
    }

    private sealed class FakeGate : IHwpGate
    {
        public List<string> Log { get; } = [];
        public string Name => "시험";
        /// <summary>다른 창이 쓰고 있음</summary>
        public bool Busy { get; set; }
        public bool Register(string folder)
        {
            if (!Busy) Log.Add("등록 " + folder);
            return !Busy;
        }
        public void Allow(string folder) => Log.Add("허용 " + folder);
        public void Unregister() => Log.Add("해제");
    }

    [LinuxFact]
    public async Task 켜지는_동안_취소해도_다음_파일에서_다시_쓴다()
    {
        var ready = "read -r line; sleep 0.6; echo '{\"type\":\"ready\",\"id\":1,\"serverPid\":0}'; while read -r line; do :; done\n";
        var script = _temp.Script("slow.sh", ready);
        using var client = new OfficeWorkerClient("word", "워드", () => new WorkerProcess(script), _ => null, null, new WorkerLimits { Poll = TimeSpan.FromMilliseconds(20), Quit = TimeSpan.FromSeconds(5) });
        using var cancel = new CancellationTokenSource(100);

        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => client.RunAsync(File, "C:\\job", TimeSpan.FromSeconds(5), cancel.Token));
        var next = await client.RunAsync(File, "C:\\job", TimeSpan.FromMilliseconds(100), CancellationToken.None);

        Assert.NotEqual("Disabled", next.Code);
        Assert.Null(client.DisabledReason);
    }

    [LinuxFact]
    public async Task 켜다가_멈춘_작업자는_남기지_않는다()
    {
        var proof = _temp.File("pid");
        var script = _temp.Script("stuck.sh", $"echo $$ > '{proof}'\nexec sleep 60\n");
        using (var client = new OfficeWorkerClient("word", "워드", () => new WorkerProcess(script), _ => null, null,
            new WorkerLimits { Poll = TimeSpan.FromMilliseconds(20), Start = TimeSpan.FromMilliseconds(300), Quit = TimeSpan.FromMilliseconds(300) }))
            Assert.Equal("Timeout", (await client.RunAsync(File, "C:\\job", TimeSpan.FromSeconds(5), CancellationToken.None)).Code);

        await Task.Delay(200);
        Assert.False(Directory.Exists("/proc/" + System.IO.File.ReadAllText(proof).Trim()) && !System.IO.File.ReadAllText($"/proc/{System.IO.File.ReadAllText(proof).Trim()}/stat").Contains(") Z"));
    }
}
