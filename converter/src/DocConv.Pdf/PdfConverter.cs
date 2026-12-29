using System.Text;
using DocConv.Core;
using DocConv.Pdf.Coding;
using DocConv.Pdf.Native;

namespace DocConv.Pdf;

/// <summary>PDF → 이미지·글자, PDF → 줄인 PDF(SplitPages면 쪽마다 나눈 PDF).</summary>
public sealed class PdfConverter(IImageService images) : IConverter
{
    readonly PdfService service = new(images);

    public string Id => "pdf";
    public string DisplayName => "내장 PDF 엔진";
    public int Priority => 10;
    public bool IsAvailable => PdfiumLibrary.IsAvailable;

    public bool CanConvert(DetectedFile source, OutputFormat target) =>
        source is { Kind: FileKind.Pdf, RefusalReason: null } && (Extension(target) != null || target == OutputFormat.Pdf && Qpdf.IsAvailable);

    static string? Extension(OutputFormat target) => target switch
    {
        OutputFormat.Jpg => ".jpg", OutputFormat.Png => ".png", OutputFormat.Webp => ".webp", OutputFormat.Avif => ".avif",
        OutputFormat.Tiff => ".tif", OutputFormat.Bmp => ".bmp", OutputFormat.Txt => ".txt", _ => null,
    };

    public Task<EngineResult> ConvertAsync(ConvertRequest request, IProgress<double>? progress, CancellationToken ct) =>
        Engine.RunAsync(DisplayName, request.WorkDir, () => Convert(request, progress, ct), ct);

    (IReadOnlyList<string>, IReadOnlyList<Issue>) Convert(ConvertRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        var options = request.Options;
        if (request.Target == OutputFormat.Pdf && !options.SplitPages)
        {
            var output = Path.Combine(request.WorkDir, "result.pdf");
            return ([output], service.Shrink(request.Source.Path, output, options, ct));
        }
        using var document = PdfiumDocument.Open(request.Source.Path, options.Password);
        if (document.PageCount == 0) throw PdfException.NoPages();
        return request.Target switch
        {
            OutputFormat.Pdf => Split(document, request, progress, ct),
            OutputFormat.Txt => WriteText(document, request, progress, ct),
            OutputFormat.Tiff when !options.SplitPages && document.PageCount > 1 => WriteTiff(document, request, progress, ct),
            _ => WriteImages(document, request, progress, ct),
        };
    }

    (IReadOnlyList<string>, IReadOnlyList<Issue>) Split(PdfiumDocument document, ConvertRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        var files = new List<string>();
        var issues = new List<Issue>();
        for (var i = 0; i < document.PageCount; i++)
        {
            ct.ThrowIfCancellationRequested();
            files.Add(PageFile(request.WorkDir, i, document.PageCount, ".pdf"));
            issues.AddRange(PdfAssembler.Assemble([new PdfPageRef(request.Source.Path, i, 0, request.Options.Password)], files[^1], request.Options.StripMetadata, ct));
            progress?.Report((i + 1d) / document.PageCount);
        }
        return (files, [.. issues.Distinct()]);
    }

    (IReadOnlyList<string>, IReadOnlyList<Issue>) WriteImages(PdfiumDocument document, ConvertRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        var issues = new List<Issue>();
        var files = new List<string>();
        for (var i = 0; i < document.PageCount; i++)
        {
            ct.ThrowIfCancellationRequested();
            var image = Render(document, i, request.Options.RenderDpi, issues);
            files.Add(PageFile(request.WorkDir, i, document.PageCount, Extension(request.Target)!));
            images.Save(image, files[^1], request.Target, request.Options);
            if (new FileInfo(files[^1]) is not { Exists: true, Length: > 0 }) throw new PdfException("image-save", $"{i + 1}쪽을 이미지로 저장하지 못했습니다.");
            progress?.Report((i + 1d) / document.PageCount);
        }
        return (files, issues);
    }

    (IReadOnlyList<string>, IReadOnlyList<Issue>) WriteTiff(PdfiumDocument document, ConvertRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        var issues = new List<Issue>();
        var output = Path.Combine(request.WorkDir, "result.tif");
        OutputFile.Create(output, temporary =>
        {
            using var writer = new TiffWriter(new FileStream(temporary, FileMode.CreateNew, FileAccess.ReadWrite, FileShare.None, 1 << 16));
            for (var i = 0; i < document.PageCount; i++)
            {
                ct.ThrowIfCancellationRequested();
                var image = Render(document, i, request.Options.RenderDpi, issues);
                writer.AddPage(Raster.LimitLongSide(image, request.Options.MaxLongSide), request.Options.Color);
                progress?.Report((i + 1d) / document.PageCount);
            }
            return true;
        });
        if (images.GetPageCount(output) != document.PageCount) throw new PdfException("tiff-verify", "만든 TIFF의 쪽수가 맞지 않습니다.");
        if (SizeLimit.Check(new FileInfo(output).Length, request.Options) is { } over) issues.Add(over);
        return ([output], issues);
    }

    static RasterImage Render(PdfiumDocument document, int page, int dpi, List<Issue> issues)
    {
        if (!document.CanPrint) throw new PdfException("restricted", "인쇄가 금지된 PDF라 이미지로 바꿀 수 없습니다.");
        var wanted = Math.Clamp(dpi, 36, 1200);
        var actual = document.FitDpi(page, wanted);
        if (actual < wanted) issues.Add(new(IssueLevel.Warning, "dpi-reduced", $"{page + 1}쪽이 너무 커서 해상도를 {(int)actual}dpi로 낮췄습니다."));
        return document.Render(page, actual);
    }

    static (IReadOnlyList<string>, IReadOnlyList<Issue>) WriteText(PdfiumDocument document, ConvertRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        if (!document.CanCopyText) throw new PdfException("restricted", "글자 복사가 금지된 PDF라 텍스트로 바꿀 수 없습니다.");
        var pages = new List<string>();
        for (var i = 0; i < document.PageCount; i++)
        {
            ct.ThrowIfCancellationRequested();
            pages.Add(document.Text(i).Trim());
            progress?.Report((i + 1d) / document.PageCount);
        }
        var empty = pages.Count(p => p.Length == 0);
        if (empty == pages.Count) throw new PdfException("no-text", "글자가 없는 PDF(스캔본)입니다. 그림 속 글자를 읽는 기능은 없습니다.");
        var output = Path.Combine(request.WorkDir, "result.txt");
        // 메모장과 옛 프로그램이 한글을 알아보도록 BOM과 CRLF를 쓴다.
        File.WriteAllText(output, string.Join("\n\n", pages).ReplaceLineEndings("\r\n") + "\r\n", new UTF8Encoding(true));
        return ([output], empty == 0 ? [] : [new(IssueLevel.Warning, "pages-without-text", $"글자가 없는 쪽이 {empty}쪽 있습니다(스캔한 그림일 수 있음).")]);
    }

    static string PageFile(string folder, int page, int count, string extension) =>
        Path.Combine(folder, count == 1 ? "result" + extension : $"result-{(page + 1).ToString("D" + Math.Max(3, count.ToString().Length))}{extension}");
}
