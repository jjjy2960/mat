using DocConv.Core;
using DocConv.Pdf.Coding;
using DocConv.Pdf.Native;

namespace DocConv.Pdf;

/// <summary>이미지 → PDF. 고칠 것이 없는 JPEG은 다시 압축하지 않고 그대로 넣는다('보통'에서는 많이 줄어들 때만 다시 압축). 여러 쪽 TIFF·GIF는 모든 쪽을 넣는다.</summary>
public sealed class ImageToPdfConverter(IImageService images, IPdfService pdf) : IConverter
{
    /// <summary>JPEG을 다시 압축하면 화질을 잃으므로 이만큼 작아질 때만 한다.</summary>
    const double WorthRecompressing = 0.8;

    static readonly Issue TooLargeToCheck = new(IssueLevel.Warning, "not-opened", "너무 커서 다시 압축하지 않고 그대로 넣었습니다. 열어서 잘 보이는지 확인해 주세요.");

    public string Id => "image-pdf";
    public string DisplayName => "내장 PDF 엔진";
    public int Priority => 10;
    public bool IsAvailable => PdfiumLibrary.IsAvailable;

    public bool CanConvert(DetectedFile source, OutputFormat target) =>
        target == OutputFormat.Pdf && source is { Kind: >= FileKind.Jpg and <= FileKind.Raw, RefusalReason: null };

    public Task<EngineResult> ConvertAsync(ConvertRequest request, IProgress<double>? progress, CancellationToken ct) =>
        Engine.RunAsync(DisplayName, request.WorkDir, () => Convert(request, progress, ct), ct);

    (IReadOnlyList<string>, IReadOnlyList<Issue>) Convert(ConvertRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        var path = request.Source.Path;
        var options = request.Options;
        var untouched = request.Source.Kind == FileKind.Jpg && CanPassThrough(path, options);
        var found = new List<Issue>();
        if (untouched && options.Quality == QualityPreset.Normal) return Smaller(path, request.WorkDir, options, progress, ct);
        // 그대로 넣을 때도 한 번 풀어 본다. 풀지 않으면 그림이 손상된 것을 모른다.
        if (untouched)
        {
            try { images.Load(path, 0, null, found, ct); }
            catch (Exception e) when (e is ICodedError { Code: ICodedError.TooLarge }) { found.Add(TooLargeToCheck); }
        }
        var count = untouched ? 1 : images.GetPageCount(path);
        if (count <= 0) throw new PdfException("image-empty", "이미지에 쪽이 없습니다.");

        IEnumerable<PdfImagePage> Pages(int first, int last)
        {
            for (var i = first; i < last; i++)
            {
                ct.ThrowIfCancellationRequested();
                yield return untouched ? new PdfImagePage(null, path, null) : new PdfImagePage(images.Load(path, i, null, found, ct), null, null);
                progress?.Report((i + 1d) / count);
            }
        }

        if (!options.SplitPages || count == 1)
        {
            var output = Path.Combine(request.WorkDir, "result.pdf");
            var written = pdf.WriteImages(Pages(0, count), output, options, ct);
            return ([output], [.. found.Concat(written).Distinct()]);
        }
        var files = new List<string>();
        var issues = new List<Issue>();
        for (var i = 0; i < count; i++)
        {
            files.Add(Path.Combine(request.WorkDir, $"result-{(i + 1).ToString("D" + Math.Max(3, count.ToString().Length))}.pdf"));
            issues.AddRange(pdf.WriteImages(Pages(i, i + 1), files[^1], options, ct));
        }
        return (files, [.. found.Concat(issues).Distinct()]);
    }

    (IReadOnlyList<string>, IReadOnlyList<Issue>) Smaller(string path, string workDir, ConvertOptions options, IProgress<double>? progress, CancellationToken ct)
    {
        string same = Path.Combine(workDir, "result.pdf"), again = Path.Combine(workDir, "result-again.pdf");
        var issues = pdf.WriteImages([new PdfImagePage(null, path, null)], same, options, ct);
        progress?.Report(0.3);
        var found = new List<Issue>();
        RasterImage picture;
        try { picture = images.Load(path, 0, null, found, ct); }
        catch (Exception e) when (e is ICodedError { Code: ICodedError.TooLarge }) { return ([same], [.. issues, TooLargeToCheck]); }
        var second = pdf.WriteImages([new PdfImagePage(picture, null, null)], again, options, ct);
        if (new FileInfo(again).Length <= new FileInfo(same).Length * WorthRecompressing) { File.Move(again, same, overwrite: true); issues = second; }
        else File.Delete(again);
        progress?.Report(1);
        return ([same], [.. found.Concat(issues).Distinct()]);
    }

    /// <summary>방향은 화소를 건드리지 않고 PDF에서 돌려 놓을 수 있어 그대로 넣는다. 색 프로필·CMYK·크기·색 바꿈이 있으면 다시 압축한다.</summary>
    static bool CanPassThrough(string path, ConvertOptions options)
    {
        if (options.Color != ColorMode.Color || options.Quality == QualityPreset.Small) return false;
        return JpegFile.Read(path) is { CanEmbed: true, Channels: 1 or 3, IsSrgb: true } jpeg
            && (options.MaxLongSide is not { } max || Math.Max(jpeg.Width, jpeg.Height) <= max);
    }
}
