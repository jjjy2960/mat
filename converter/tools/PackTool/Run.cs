using System.Diagnostics;

namespace PackTool;

static class Run
{
    public static void Quiet(string exe, IEnumerable<string> args) => Capture(exe, args);

    public static string Capture(string exe, IEnumerable<string> args)
    {
        using var p = Start(exe, args, out var error);
        var text = p.StandardOutput.ReadToEnd();
        Finish(p, exe, error, text);
        return text;
    }

    public static void ToFile(string exe, IEnumerable<string> args, string path)
    {
        using var p = Start(exe, args, out var error);
        using (var f = File.Create(path)) p.StandardOutput.BaseStream.CopyTo(f);
        Finish(p, exe, error, "");
    }

    static Process Start(string exe, IEnumerable<string> args, out Task<string> error)
    {
        var info = new ProcessStartInfo(exe, args) { RedirectStandardOutput = true, RedirectStandardError = true, UseShellExecute = false };
        // 이 값이 있으면 jlink가 경고를 찍고 옵션이 섞인다
        info.Environment.Remove("JAVA_TOOL_OPTIONS"); info.Environment.Remove("_JAVA_OPTIONS");
        // 리눅스 기본 로캘(C)에서는 자바가 한글 폴더 이름을 읽지 못한다
        if (OperatingSystem.IsLinux()) info.Environment["LC_ALL"] = "C.UTF-8";
        try
        {
            var p = Process.Start(info)!;
            error = p.StandardError.ReadToEndAsync();
            return p;
        }
        catch (System.ComponentModel.Win32Exception) { throw new PackException($"{exe}을(를) 실행하지 못했습니다. 깔려 있는지 확인해 주세요."); }
    }

    static void Finish(Process p, string exe, Task<string> error, string output)
    {
        p.WaitForExit();
        if (p.ExitCode == 0) return;
        var why = error.Result.Trim();
        throw new PackException($"{exe} 실패 (종료 코드 {p.ExitCode})\n{Tail(why.Length > 0 ? why : output)}");
    }

    static string Tail(string s) => s.Length <= 2000 ? s : s[^2000..];
}
