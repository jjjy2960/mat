using System.Diagnostics;
using DocConv.Core;

namespace DocConv.Pdf.Tests.Kit;

/// <summary>한글과 빈칸이 든 임시 폴더. 끝나면 지운다.</summary>
public abstract class Workspace : IDisposable
{
    internal readonly string Folder = Directory.CreateDirectory(Path.Combine(Path.GetTempPath(), $"서류 변환 시험 {Guid.NewGuid():N}")).FullName;
    internal readonly FakeImages Images = new();
    internal readonly PdfService Service;

    protected Workspace() => Service = new PdfService(Images);

    internal string At(string name) => Path.Combine(Folder, name);
    internal string Write(string name, byte[] data) { File.WriteAllBytes(At(name), data); return At(name); }

    /// <summary>남은 임시 파일이 없어야 한다.</summary>
    internal void AssertNoLeftovers() => Assert.DoesNotContain(Directory.GetFiles(Folder), f => Path.GetFileName(f).StartsWith("dc-", StringComparison.Ordinal));

    /// <summary>외부 검사기가 있으면 그 결과까지 본다.</summary>
    internal static void AssertValid(string pdf)
    {
        if (Tool("qpdf", "--check", pdf) is { } q) Assert.True(q.Code == 0, q.Output);
        if (Tool("pdftoppm", "-r", "20", "-png", pdf, pdf + ".check") is { } p)
        {
            Assert.True(p.Code == 0 && p.Output.Length == 0, p.Output);
            foreach (var f in Directory.GetFiles(Path.GetDirectoryName(pdf)!, Path.GetFileName(pdf) + ".check*")) File.Delete(f);
        }
    }

    internal static (int Code, string Output)? Tool(string name, params string[] arguments)
    {
        if (!(Environment.GetEnvironmentVariable("PATH") ?? "").Split(Path.PathSeparator).Any(d => File.Exists(Path.Combine(d, name)))) return null;
        var start = new ProcessStartInfo(name) { RedirectStandardOutput = true, RedirectStandardError = true };
        foreach (var a in arguments) start.ArgumentList.Add(a);
        using var process = Process.Start(start)!;
        var error = process.StandardError.ReadToEndAsync();
        var output = process.StandardOutput.ReadToEnd();
        process.WaitForExit();
        return (process.ExitCode, output + error.Result);
    }

    internal static ConvertOptions Options(QualityPreset quality = QualityPreset.Normal, ContentType content = ContentType.Paper, ColorMode color = ColorMode.Color) =>
        new() { Quality = quality, Content = content, Color = color };

    internal static IEnumerable<string> Codes(IReadOnlyList<Issue> issues) => issues.Select(i => i.Code);

    public void Dispose() { Directory.Delete(Folder, true); GC.SuppressFinalize(this); }
}
