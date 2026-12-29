using System.Diagnostics;
using DocConv.Core;
using DocConv.Documents;
using DocConv.Documents.LibreOffice;
using DocConv.Documents.Office;
using DocConv.Documents.Processes;
using DocConv.Documents.Tests.Support;
using Microsoft.Win32;

#pragma warning disable CA1416 // Wine(윈도우)에서만 돌린다

Console.OutputEncoding = System.Text.Encoding.UTF8;

// 자식·손자 노릇: 손자의 번호를 적어 두고 오래 기다린다.
if (args[0] == "parent")
{
    using var child = Process.Start(Environment.ProcessPath!, ["child"]);
    File.WriteAllText(args[1], child.Id.ToString());
}
if (args[0] is "parent" or "child")
{
    Thread.Sleep(60_000);
    return 0;
}

// 진짜 작업자·승인 DLL·32비트 COM 서버(mockhwp)를 이어 놓고 사고를 내 본다.
// 인자: 작업자 exe, 승인 DLL, 빈 폴더, (있으면) 윈도우용 엔진 폴더
var engine = new EngineLocation { OfficeWorkerExe = args[0], HwpGateDll = args[1], StateDir = Path.Combine(args[2], "상태") };
var work = Directory.CreateDirectory(Path.Combine(args[2], "작업 폴더 ㄱ")).FullName;
var failed = 0;

await Case("시간 초과 때 손자까지 끝남", async () =>
{
    var pidFile = Path.Combine(work, "손자");
    var run = await ChildProcess.RunAsync(new ChildStart(Environment.ProcessPath!, ["parent", pidFile], TimeSpan.FromSeconds(4)), CancellationToken.None);
    Is(true, run.TimedOut, "시간 초과");
    await Task.Delay(500);
    var pid = int.Parse(File.ReadAllText(pidFile));
    Is(false, Process.GetProcesses().Any(p => p.Id == pid), "손자가 남음");
});

if (args.Length > 3)
    await Case("윈도우용 LibreOffice", async () =>
    {
        using var office = new LibreOfficeConverter(EngineLocation.FromEngineDir(args[3]) with { StateDir = engine.StateDir }, TestPdf.CountPages) { BaseTimeout = TimeSpan.FromSeconds(300) };
        var hwpx = Path.Combine(work, "견본.hwpx");
        SampleHwpx.Write(hwpx, "한글 문단 견본");
        foreach (var target in (OutputFormat[])[OutputFormat.Pdf, OutputFormat.Txt, OutputFormat.Docx])
        {
            var clock = Stopwatch.StartNew();
            var result = await office.ConvertAsync(new ConvertRequest(new DetectedFile(hwpx, FileKind.Hwpx, 1), target, work, new ConvertOptions()), null, CancellationToken.None);
            Is(true, result.Success, $"HWPX → {target} {clock.Elapsed.TotalSeconds:0.0}초 {result.Issues[0].Message}");
            if (target == OutputFormat.Txt && result.Success) Is(true, File.ReadAllText(result.Files[0]).Contains("한글 문단 견본"), "글자가 같음");
            if (target != OutputFormat.Docx || !result.Success) continue;
            var pdf = await office.ConvertAsync(new ConvertRequest(new DetectedFile(result.Files[0], FileKind.Docx, 1), OutputFormat.Pdf, work, new ConvertOptions()), null, CancellationToken.None);
            Is(true, pdf.Success, "DOCX → PDF " + string.Join(' ', pdf.Issues.Select(i => i.Message)));
        }
        Is(false, Directory.Exists(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), ".H2Orestart")), "사용자 폴더에 기록이 남음");
    });

await Case("지난번에 남은 등록", () =>
{
    using (var key = Registry.CurrentUser.CreateSubKey(@"Software\HNC\HwpAutomation\Modules"))
    {
        key.SetValue("DocConvHwpGate", "남은 것");
        key.SetValue("FilePathCheckerModule", "남의 것");
    }
    using var hancom = Create();
    Is(false, GateRegistered(), "우리 것은 지움");
    using var after = Registry.CurrentUser.OpenSubKey(@"Software\HNC\HwpAutomation\Modules");
    Is("남의 것", after?.GetValue("FilePathCheckerModule"), "남의 것은 그대로");
    return Task.CompletedTask;
});

await Case("보통 파일 셋", async () =>
{
    using var hancom = Create();
    Is(true, hancom.IsAvailable, "쓸 수 있음 " + hancom.DisabledReason);
    for (var i = 0; i < 3; i++) Is("성공", await Convert(hancom, "OK"), "변환");
    Is("OpenFailed", await Convert(hancom, "BAD"), "열 수 없는 파일");
    Is("성공", await Convert(hancom, "OK"), "그다음 파일");
    Is(1, Servers().Length, "한글은 하나");
    Is(true, GateRegistered(), "변환 중에는 등록됨");
});
await Gone("끝나면 한글이 꺼짐");
Is(false, GateRegistered(), "끝나면 등록이 지워짐");

// 진행 창(BUSY)은 넣지 않았다. Wine은 다른 프로세스의 CPU 시간을 물으면 우리 것을 돌려줘서 가려낼 수 없다.
await Case("멈춤", async () => { using var h = Create(4); Is("Timeout", await Convert(h, "HANG"), "멈춤"); Is(0, Servers().Length, "멈춘 한글을 끝냄"); Is("성공", await Convert(h, "OK"), "다음 파일"); });
await Case("답을 기다리는 창", async () => { using var h = Create(60); Is("DialogBlocked", await Convert(h, "MODAL"), "창"); Is(0, Servers().Length, "끝냄"); });
await Case("갑자기 끝남", async () =>
{
    using var h = Create();
    Is("ServerDied", await Convert(h, "CRASH"), "한글이 죽음");
    // 죽은 것은 확인되므로 다음 파일은 새로 띄워 한다.
    Is("성공", await Convert(h, "OK"), "다음 파일");
});
await Case("승인 DLL이 없음", async () => { using var h = Create(dll: Path.Combine(args[2], "없음.dll")); Is("SelfTestFailed", await Convert(h, "OK"), "쓰지 않음"); Is(true, h.DisabledReason?.Contains("승인"), "까닭 " + h.DisabledReason); Is(false, h.IsAvailable, "꺼짐"); });
await Case("다른 창이 한글로 변환 중", async () =>
{
    using var first = Create();
    Is("성공", await Convert(first, "OK"), "먼저 켠 창");
    using (var second = Create())
    {
        Is("SelfTestFailed", await Convert(second, "OK"), "나중 창은 쓰지 않음");
        Is(null, second.DisabledReason, "나중에 다시 쓸 수 있음");
    }
    Is(true, GateRegistered(), "먼저 켠 창의 등록이 남음");
    Is("성공", await Convert(first, "OK"), "먼저 켠 창은 계속 됨");
});
await Gone("한글이 꺼짐");
await Case("이미 켜진 한글", async () =>
{
    using var user = Process.Start(Path.Combine(Path.GetDirectoryName(args[1])!, "Hwp.exe"));
    await Task.Delay(1000);
    using (var h = Create())
    {
        Is("SelfTestFailed", await Convert(h, "OK"), "쓰지 않음");
        Is(null, h.DisabledReason, "닫으면 다시 쓸 수 있음");
    }
    Is(false, user.HasExited, "사용자의 한글은 그대로");
    user.Kill();
    await user.WaitForExitAsync();
});
await Gone("남은 한글 없음");
await Case("변환 중에 사용자가 한글을 열었고 멈춤", async () =>
{
    using var h = Create(4);
    Is("Timeout", await Convert(h, "USER"), "멈춤");
    Is(1, Servers().Length, "사용자가 쓰는 한글은 끝내지 않음");
    Is(false, h.IsAvailable, "이번 실행에서는 쓰지 않음");
});
foreach (var p in Servers()) p.Kill(); // 이 시험이 띄운 가짜 한글뿐이다
for (var i = 0; i < 100 && Workers() > 0; i++) await Task.Delay(100);
Is(0, Workers(), "남겨 둔 작업자도 스스로 끝남");
Is(false, GateRegistered(), "마지막에도 등록이 없음");
Console.WriteLine($"failed={failed}");
return failed;

HancomConverter Create(int seconds = 60, string? dll = null) =>
    new(engine with { HwpGateDll = dll ?? engine.HwpGateDll }, TestPdf.CountPages, () => true) { BaseTimeout = TimeSpan.FromSeconds(seconds) };

async Task<string> Convert(HancomConverter hancom, string word)
{
    var source = Path.Combine(args[2], "원본 문서.hwp");
    File.WriteAllText(source, word + " x");
    var result = await hancom.ConvertAsync(new ConvertRequest(new DetectedFile(source, FileKind.Hwp5, 10), OutputFormat.Pdf, work, new ConvertOptions()), null, CancellationToken.None);
    if (!result.Success) Console.WriteLine("     " + result.Issues[0].Message);
    return result.Success ? "성공" : result.Issues[0].Code;
}

int Workers() => Process.GetProcessesByName("DocConv.OfficeWorker").Length;

Process[] Servers() => Process.GetProcessesByName("Hwp");

bool GateRegistered()
{
    using var key = Registry.CurrentUser.OpenSubKey(@"Software\HNC\HwpAutomation\Modules");
    return key?.GetValue("DocConvHwpGate") is not null;
}

async Task Gone(string what)
{
    for (var i = 0; i < 50 && Servers().Length > 0; i++) await Task.Delay(100);
    Is(0, Servers().Length, what);
}

async Task Case(string name, Func<Task> body)
{
    var clock = Stopwatch.StartNew();
    Console.WriteLine($"== {name}");
    try { await body(); }
    catch (Exception e) { failed++; Console.WriteLine("FAIL " + e); }
    Console.WriteLine($"     {clock.Elapsed.TotalSeconds:0.0}초");
}

void Is<T>(T expected, T actual, string what)
{
    var ok = Equals(expected, actual);
    if (!ok) failed++;
    Console.WriteLine($"{(ok ? "ok  " : "FAIL")} {what}: {actual}{(ok ? "" : $" (바라던 값 {expected})")}");
}
