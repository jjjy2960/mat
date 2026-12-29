using DocConv.Core;

namespace DocConv.Pdf;

/// <summary>두 변환기가 함께 쓰는 실행 틀. 예외를 한국어 실패로 바꾸고, 실패·취소하면 만들다 만 파일을 지운다.</summary>
internal static class Engine
{
    public static Task<EngineResult> RunAsync(string name, string workDir, Func<(IReadOnlyList<string> Files, IReadOnlyList<Issue> Issues)> work, CancellationToken ct) => Task.Run(() =>
    {
        ct.ThrowIfCancellationRequested();
        var before = Directory.Exists(workDir) ? Directory.GetFiles(workDir).ToHashSet() : [];
        try
        {
            var (files, issues) = work();
            return new EngineResult(true, files, name, issues);
        }
        catch (OperationCanceledException) { Clean(workDir, before); throw; }
        catch (Exception e)
        {
            Clean(workDir, before);
            return e switch
            {
                PdfException p => EngineResult.Fail(name, p.Code, p.Message),
                OutOfMemoryException or OverflowException => EngineResult.Fail(name, "too-large", "파일이 너무 커서 처리할 수 없습니다. 해상도를 낮춰 주세요."),
                IOException or UnauthorizedAccessException => EngineResult.Fail(name, "io", "파일을 읽거나 쓸 수 없습니다. 남은 공간과 폴더 권한을 확인해 주세요."),
                _ => EngineResult.Fail(name, "engine-error", $"변환하지 못했습니다({e.GetType().Name})."),
            };
        }
    }, ct);

    static void Clean(string workDir, HashSet<string> before)
    {
        if (!Directory.Exists(workDir)) return;
        foreach (var file in Directory.GetFiles(workDir))
            if (!before.Contains(file)) try { File.Delete(file); } catch (IOException) { } catch (UnauthorizedAccessException) { }
    }
}
