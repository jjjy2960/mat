using System.Diagnostics;
using System.Text;
using System.Text.Json;
using DocConv.HwpWorker;
using DocConv.HwpWorker.Typefaces;

// 표준 입력으로 작업(JSON 한 줄)을 하나씩 받아 처리하고 표준 출력으로 알린다. 표준 입력이 닫히면 끝난다.
// 인자: --parent <PID> --rhwp <폴더> --fonts <폴더>(여러 번)
var beside = AppContext.BaseDirectory;
var rhwp = Path.Combine(beside, "rhwp");
List<string> fonts = [];
for (var i = 0; i + 1 < args.Length; i += 2)
{
    switch (args[i])
    {
        case "--parent": ExitWithParent(int.Parse(args[i + 1])); break;
        case "--rhwp": rhwp = args[i + 1]; break;
        case "--fonts": fonts.Add(args[i + 1]); break;
        default: Console.Error.WriteLine("모르는 인자: " + args[i]); return 2;
    }
}
fonts.Add(Path.Combine(beside, "fonts"));

var utf8 = new UTF8Encoding(encoderShouldEmitUTF8Identifier: false);
using var input = new StreamReader(Console.OpenStandardInput(), utf8);
using var output = new StreamWriter(Console.OpenStandardOutput(), utf8) { AutoFlush = true, NewLine = "\n" };
void Send(Reply reply) => output.WriteLine(JsonSerializer.Serialize(reply, Wire.Json.Reply));

// 겹겹이 든 표를 풀 때 스택을 많이 쓰므로 넉넉한 스택에서 돌린다.
var code = 0;
var thread = new Thread(() =>
{
    using var runner = new JobRunner(rhwp, new FontBook(fonts), Send);
    Send(new Reply("ready"));
    while (input.ReadLine() is { } line)
    {
        if (string.IsNullOrWhiteSpace(line)) continue;
        Job? job;
        try { job = JsonSerializer.Deserialize(line, Wire.Json.Job); }
        // 줄에 암호가 있을 수 있어 내용을 알리지 않는다.
        catch (JsonException) { job = null; }
        if (job is null) { code = 2; Console.Error.WriteLine("작업을 읽을 수 없습니다."); return; }
        Send(runner.Run(job));
    }
}, JobRunner.StackSize);
thread.Start();
thread.Join();
return code;

// 부모가 갑자기 죽으면 긴 작업 중이라도 따라 끝난다.
static void ExitWithParent(int pid)
{
    Process parent;
    try { parent = Process.GetProcessById(pid); }
    catch (ArgumentException) { Environment.Exit(3); return; }
    new Thread(() => { parent.WaitForExit(); Environment.Exit(3); }) { IsBackground = true }.Start();
}
