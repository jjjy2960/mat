using System.Diagnostics;
using DocConv.Core;
using DocConv.Documents.LibreOffice;
using DocConv.Documents.Processes;
using DocConv.Documents.Tests.Support;

namespace DocConv.Documents.Tests;

public sealed class ChildProcessTests : IDisposable
{
    private readonly TempFolder _temp = new();
    public void Dispose() => _temp.Dispose();

    [LinuxFact]
    public async Task Timeout_kills_grandchildren_too()
    {
        var script = _temp.Script("멈춤.sh", "sleep 60 & echo $! > \"$1\"\nwait\n");
        var pidFile = _temp.File("pid");

        var run = await ChildProcess.RunAsync(new ChildStart(script, [pidFile], TimeSpan.FromSeconds(1)), CancellationToken.None);

        Assert.True(run.TimedOut);
        Assert.Null(run.ExitCode);
        Assert.True(await IsGone(int.Parse(File.ReadAllText(pidFile))));
    }

    [LinuxFact]
    public async Task Leftover_children_are_cleaned_after_a_normal_exit()
    {
        var script = _temp.Script("남김.sh", "sleep 60 >/dev/null 2>&1 &\necho $! > \"$1\"\nexit 3\n");
        var pidFile = _temp.File("pid");

        var run = await ChildProcess.RunAsync(new ChildStart(script, [pidFile], TimeSpan.FromSeconds(20)), CancellationToken.None);

        Assert.Equal(3, run.ExitCode);
        Assert.True(await IsGone(int.Parse(File.ReadAllText(pidFile))));
    }

    [LinuxFact]
    public async Task Child_sees_neither_real_proxy_nor_foreign_java()
    {
        Environment.SetEnvironmentVariable("JAVA_TOOL_OPTIONS", "-Dforeign=1");
        try
        {
            var env = CleanEnvironment.Create();
            CleanEnvironment.BlockNetwork(env);
            var run = await ChildProcess.RunAsync(new ChildStart(_temp.Script("환경.sh", "env"), [], TimeSpan.FromSeconds(10)) { Environment = env }, CancellationToken.None);

            Assert.Contains("https_proxy=http://127.0.0.1:9", run.StdOut);
            Assert.DoesNotContain("foreign", run.StdOut);
        }
        finally { Environment.SetEnvironmentVariable("JAVA_TOOL_OPTIONS", null); }
    }

    private static async Task<bool> IsGone(int pid)
    {
        for (var i = 0; i < 40; i++)
        {
            // 끝났지만 아직 거두지 않은 프로세스(Z)도 끝난 것이다.
            if (!File.Exists($"/proc/{pid}/stat") || File.ReadAllText($"/proc/{pid}/stat").Contains(") Z ")) return true;
            await Task.Delay(50);
        }
        Process.GetProcessById(pid).Kill();
        return false;
    }
}

/// <summary>가짜 soffice로 종료 코드·재시도·시간 초과 처리를 본다. 실제 엔진이 필요 없다.</summary>
public sealed class LibreOfficeSupervisionTests : IDisposable
{
    private readonly TempFolder _temp = new();
    private string Log => _temp.File("실행 기록");
    public void Dispose() => _temp.Dispose();

    private const string FindOut = "while [ $# -gt 1 ]; do [ \"$1\" = --outdir ] && out=\"$2\"; shift; done; mkdir -p \"$out\"; ";

    private async Task<EngineResult> Run(string body, TimeSpan? timeout = null, FileKind kind = FileKind.Docx, OutputFormat target = OutputFormat.Pdf)
    {
        var fake = _temp.Script("soffice", $"echo run >> \"{Log}\"\n{FindOut}\n{body}\n");
        using var converter = new LibreOfficeConverter(new EngineLocation { Soffice = fake, StateDir = _temp.Folder("상태"), HwpExtensionDir = _temp.Path, JreDir = _temp.Path }, TestPdf.CountPages)
        {
            BaseTimeout = timeout ?? TimeSpan.FromSeconds(20),
        };
        return await converter.ConvertAsync(Requests.For(_temp.Write("원본.docx", "x"), kind, target, _temp.Folder("작업")), null, CancellationToken.None);
    }

    private int Runs => File.ReadAllLines(Log).Length;

    [LinuxFact]
    public async Task Valid_output_with_exit_code_zero_is_success()
    {
        var result = await Run($"printf '{TestPdf.Text(2).Replace("\n", "\\n").Replace("%", "%%")}' > \"$out/in.pdf\"");

        Assert.True(result.Success, result.Describe());
        Assert.Equal(1, Runs);
    }

    [LinuxTheory]
    [InlineData("exit 0")] // 0인데 파일이 없음
    [InlineData("echo garbage > \"$out/in.pdf\"")] // 0인데 PDF가 아님
    [InlineData("printf '%%PDF-1.7 broken' > \"$out/in.pdf\"")] // 쪽이 없음
    [InlineData("exit 1")]
    [InlineData("kill -SEGV $$")]
    public async Task Everything_else_is_retried_once_and_then_fails(string body)
    {
        var result = await Run(body);

        Assert.False(result.Success);
        Assert.Equal("ConvertFailed", Assert.Single(result.Issues).Code);
        Assert.Equal(2, Runs);
    }

    [LinuxFact]
    public async Task Second_try_can_succeed()
    {
        var result = await Run($"[ $(wc -l < \"{Log}\") = 1 ] && exit 1\nprintf '{TestPdf.Text(1).Replace("\n", "\\n").Replace("%", "%%")}' > \"$out/in.pdf\"");

        Assert.True(result.Success, result.Describe());
        Assert.Equal(2, Runs);
    }

    [LinuxFact]
    public async Task Timeout_is_not_retried()
    {
        var result = await Run("sleep 30", TimeSpan.FromSeconds(1));

        Assert.Equal("Timeout", Assert.Single(result.Issues).Code);
        Assert.Equal(1, Runs);
    }

    [LinuxFact]
    public async Task Hwp_is_refused_when_the_self_test_text_does_not_come_back()
    {
        var result = await Run("echo 'PK garbage' > \"$out/in.txt\"", kind: FileKind.Hwpx);

        Assert.Equal("HwpFilterBroken", Assert.Single(result.Issues).Code);
    }

    [Fact]
    public void Routes_follow_the_design_table()
    {
        using var converter = new LibreOfficeConverter(new EngineLocation { Soffice = "x", HwpExtensionDir = "x", JreDir = "x", StateDir = _temp.Folder("상태") }, TestPdf.CountPages);
        bool Can(FileKind kind, OutputFormat target) => converter.CanConvert(new DetectedFile("a", kind, 1), target);

        Assert.All((FileKind[])[FileKind.Hwp3, FileKind.Hwp5, FileKind.Hwpx], k => Assert.All((OutputFormat[])[OutputFormat.Pdf, OutputFormat.Txt, OutputFormat.Docx, OutputFormat.Odt], t => Assert.True(Can(k, t))));
        Assert.All((FileKind[])[FileKind.Doc, FileKind.Docx, FileKind.Rtf, FileKind.Odt, FileKind.Txt, FileKind.Html, FileKind.Xls, FileKind.Xlsx, FileKind.Ods, FileKind.Csv, FileKind.Ppt, FileKind.Pptx, FileKind.Odp, FileKind.Emf, FileKind.Wmf], k => Assert.True(Can(k, OutputFormat.Pdf)));
        Assert.False(Can(FileKind.Hwp5, OutputFormat.Hwpx)); // 한글만 할 수 있다
        Assert.False(Can(FileKind.Docx, OutputFormat.Xlsx));
        Assert.False(converter.CanConvert(new DetectedFile("a", FileKind.Docx, 1) { Encrypted = true }, OutputFormat.Pdf));
        Assert.False(converter.CanConvert(new DetectedFile("a", FileKind.Hwp5, 1) { Distribution = true }, OutputFormat.Pdf));
    }

    [Fact]
    public void State_left_by_a_crashed_run_is_removed_but_not_that_of_a_running_one()
    {
        var root = _temp.Folder("상태");
        var dead = Directory.CreateDirectory(Path.Combine(root, "session-999999999-abc")).FullName;
        var alive = Directory.CreateDirectory(Path.Combine(root, $"session-{Environment.ProcessId}-abc")).FullName;
        var other = Directory.CreateDirectory(Path.Combine(root, "남의 폴더")).FullName;

        SessionFolders.DeleteStale(root);

        Assert.False(Directory.Exists(dead));
        Assert.True(Directory.Exists(alive));
        Assert.True(Directory.Exists(other));
    }
}
