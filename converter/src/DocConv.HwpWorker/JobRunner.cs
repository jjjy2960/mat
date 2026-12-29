using System.Text;
using DocConv.HwpWorker.Engine;
using DocConv.HwpWorker.Output;
using DocConv.HwpWorker.Typefaces;
using Microsoft.ClearScript;

namespace DocConv.HwpWorker;

/// <summary>작업 하나를 처리한다. 엔진은 다음 작업에 다시 쓰고, 오류가 났거나 오래 썼으면 새로 만든다.</summary>
internal sealed class JobRunner(string rhwp, FontBook fonts, Action<Reply> send) : IDisposable
{
    public const int StackSize = 64 << 20;
    const int JobsPerEngine = 25;
    const long MaxEngineMemory = 768L << 20;
    const long MaxInput = 512L << 20;

    RhwpEngine? engine;
    int jobs;

    public Reply Run(Job job)
    {
        try
        {
            return Convert(job);
        }
        // 어떤 오류든 답을 보내고 다음 작업을 받는다. 원래 오류에는 문서 내용이 섞일 수 있어 종류만 남긴다.
        catch (Exception e)
        {
            var known = e as HwpException;
            if (known is null or { Code: "open-failed" or "hwpx-failed" }) DropEngine();
            return new Reply("result")
            {
                Id = job.Id, Ok = false, ErrorCode = known?.Code ?? Code(e),
                Message = known?.Message ?? "내장 HWP 엔진이 이 문서를 처리하지 못했습니다.",
            };
        }
        finally { fonts.Reset(); }
    }

    static string Code(Exception e) => e switch
    {
        ScriptEngineException => "engine-error",
        IOException or UnauthorizedAccessException => "file-error",
        OutOfMemoryException => "out-of-memory",
        _ => "render-error",
    };

    Reply Convert(Job job)
    {
        using var document = CurrentEngine().Open(Read(job.Input), job.Password);
        if (document.CheckDistribution()) throw OpenError.Distribution();
        if (document.PageCount <= 0) throw new HwpException("no-pages", "문서에 쪽이 없습니다.");

        List<WorkerWarning> warnings = [];
        if (document.MissingImages is > 0 and var count) warnings.Add(new("external-image", $"문서 밖에 따로 있는 그림 {count}개는 넣지 못했습니다."));
        Reply Done(IReadOnlyList<string> files) => new("result") { Id = job.Id, Ok = true, Files = files, PageCount = document.PageCount, MissingGlyphs = [], Warnings = warnings };
        if (job.Target == "text") return Done([]) with { Text = document.Text };
        Directory.CreateDirectory(job.OutDir);
        switch (job.Target)
        {
            case "txt":
                // 메모장이 한글을 바로 알아보게 BOM을 붙인다.
                return Done([Save(job, "out.txt", [.. Encoding.UTF8.GetPreamble(), .. Encoding.UTF8.GetBytes(document.Text.ReplaceLineEndings("\r\n"))])]);
            case "hwpx":
                byte[] bytes;
                int losses;
                // rhwp는 원본의 모양 번호가 어긋나 있으면 저장을 거부한다. 열기와 PDF는 된다.
                try { (bytes, losses) = document.SaveHwpx(); }
                catch (ScriptEngineException) { throw new HwpException("hwpx-failed", "이 문서는 HWPX로 저장할 수 없습니다. PDF로 바꾸거나 한글에서 저장해 주세요."); }
                if (losses > 0) warnings.Add(new("content-loss", $"HWPX에 옮기지 못한 내용이 {losses}개 있습니다."));
                return Done([Save(job, "out.hwpx", bytes)]);
            case "pdf" or "png" or "jpg":
                var pages = new PageRenderer(document, fonts, job, (done, total) => send(new Reply("progress") { Id = job.Id, Done = done, Total = total }));
                var files = job.Target == "pdf" ? pages.WritePdf() : pages.WriteImages();
                warnings.AddRange(pages.Warnings());
                return Done(files) with { MissingGlyphs = pages.MissingGlyphs() };
            default: throw new HwpException("unsupported-target", "내장 HWP 엔진이 만들 수 없는 형식입니다.");
        }
    }

    static byte[] Read(string path)
    {
        try
        {
            using var file = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
            if (file.Length == 0) throw new HwpException("empty-file", "내용이 없는 빈 파일입니다.");
            if (file.Length > MaxInput) throw new HwpException("too-large", "파일이 너무 커서 내장 엔진으로 바꿀 수 없습니다(512MB까지).");
            var data = new byte[file.Length];
            file.ReadExactly(data);
            return data;
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { throw new HwpException("file-error", "파일을 읽을 수 없습니다."); }
    }

    static string Save(Job job, string name, byte[] data)
    {
        var path = Path.Combine(job.OutDir, name);
        File.WriteAllBytes(path, data);
        return path;
    }

    RhwpEngine CurrentEngine()
    {
        if (engine is not null && (++jobs > JobsPerEngine || engine.MemoryBytes > MaxEngineMemory)) DropEngine();
        return engine ??= new RhwpEngine(rhwp, fonts.Measure);
    }

    void DropEngine()
    {
        engine?.Dispose();
        engine = null;
        jobs = 0;
    }

    public void Dispose()
    {
        DropEngine();
        fonts.Dispose();
    }
}
