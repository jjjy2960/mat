using System.Diagnostics;
using System.Text;
using System.Text.Json;

namespace DocConv.Hwp.Tests;

/// <summary>작업자를 직접 띄워 주고받는 말과 격리를 본다.</summary>
public sealed class WorkerTests(EngineFixture fixture) : Workspace, IClassFixture<EngineFixture>
{
    (string Output, string Errors, int Code) Run(params string[] lines)
    {
        var utf8 = new UTF8Encoding(false);
        using var process = Process.Start(new ProcessStartInfo(RhwpFiles.Worker)
        {
            RedirectStandardInput = true, RedirectStandardOutput = true, RedirectStandardError = true,
            StandardInputEncoding = utf8, StandardOutputEncoding = utf8, StandardErrorEncoding = utf8,
        })!;
        var errors = process.StandardError.ReadToEndAsync();
        foreach (var line in lines) process.StandardInput.WriteLine(line);
        process.StandardInput.Close();
        var output = process.StandardOutput.ReadToEnd();
        process.WaitForExit();
        return (output, errors.Result, process.ExitCode);
    }

    [RhwpFact]
    public void Pages_SelectsPagesAndRejectsWrongNumbers()
    {
        var input = Save("원본.hwpx", SampleHwpx.Create()).Path;
        string Job(string id, params int[] pages) => JsonSerializer.Serialize(new { id, input, outDir = Path.Combine(Folder, id), target = "png", dpi = 40, pages });
        var (output, _, code) = Run(Job("a", 2), Job("b", 3));
        Assert.Equal(0, code);
        var results = output.Split('\n').Where(l => l.Contains("\"result\"")).Select(l => JsonDocument.Parse(l).RootElement).ToArray();
        Assert.EndsWith("page-002.png", results[0].GetProperty("files")[0].GetString());
        Assert.Equal(2, results[0].GetProperty("pageCount").GetInt32());
        Assert.Equal("bad-pages", results[1].GetProperty("errorCode").GetString());
    }

    [RhwpFact]
    public void Password_IsNeverRepeated()
    {
        const string password = "절대비밀9876";
        var input = Save("잠금.hwp", fixture.LockedHwp("다른암호")).Path;
        var good = JsonSerializer.Serialize(new { id = "1", input, outDir = Folder, target = "pdf", password });
        // 잘린 줄에 암호가 있어도 오류 문구에 나오지 않아야 한다.
        var (output, errors, code) = Run(good, good[..^2]);
        Assert.Contains("password-wrong", output);
        Assert.Equal(2, code);
        Assert.DoesNotContain("비밀9876", output + errors + JsonSerializer.Serialize(output));
    }

    [RhwpFact]
    public void Script_HasNoWayOut()
    {
        var found = (string)fixture.Engine.Evaluate("""
            const names = ['fetch', 'XMLHttpRequest', 'WebSocket', 'require', 'process', 'host', 'importScripts', 'Deno', 'xHost', 'EngineInternal_'];
            globalThis.result = names.filter(n => n in globalThis).join(' ');
            """)!;
        Assert.Equal("", found);
        foreach (var path in new[] { Path.Combine(RhwpFiles.Folder, "rhwp.js"), "file:///etc/hostname", "https://example.com/a.js" })
            Assert.ThrowsAny<Exception>(() => fixture.Engine.Evaluate($"import x from {JsonSerializer.Serialize(path)}; globalThis.result = x;"));
    }
}
