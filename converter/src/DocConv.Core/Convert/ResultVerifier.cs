namespace DocConv.Core;

/// <summary>
/// 만든 파일을 실제로 열어 확인한다. 엔진의 성공 신호는 믿지 않는다.
/// Error가 하나라도 있으면 그 결과는 버리고, Warning이면 "확인 필요"다.
/// </summary>
public sealed class ResultVerifier(IPdfService pdf, IImageService? images, ISourceTextProvider texts)
{
    public const double RequiredRecall = 0.9;
    private const int MaxRenderedPages = 2000;
    private const double BlankCheckDpi = 36;

    /// <summary>문서에서 만든 PDF.</summary>
    /// <param name="recall">원본 글자가 남은 비율. 잴 수 없으면 null.</param>
    public IReadOnlyList<Issue> CheckDocumentPdf(string path, DetectedFile source, SourceText? text, bool byHancom, string? password, out double? recall, CancellationToken ct)
    {
        recall = null;
        if (Open(path, password, out var opened) is { } broken) return [broken];
        var info = opened!;
        var issues = new List<Issue>();
        if (Implausible(info.PageCount, source, text) is { } absurd)
        {
            issues.Add(absurd);
            if (absurd.Level == IssueLevel.Error) return issues;
        }

        var result = ExtractAll(path, info.PageCount, password, text is null ? 5 : int.MaxValue, ct);
        if (text is not null)
        {
            recall = TextRecall.Measure(text.Text, result);
            if (recall < RequiredRecall) issues.Add(MissingText(recall.Value));
        }
        if (recall is null && source.Kind != FileKind.Txt && TextRecall.LooksGarbled(result))
            issues.Add(Error(IssueCodes.Garbled, "결과가 알아볼 수 없는 글자로 되어 있습니다."));

        CheckBlank(path, info, text, password, issues, ct);

        if (text?.PageCount is { } expected && expected != info.PageCount)
            issues.Add(Warning(IssueCodes.PageCountDiffers, $"원본에 적힌 쪽수({expected}쪽)와 결과({info.PageCount}쪽)가 다릅니다. 빠진 곳이 없는지 확인해 주세요."));
        if (byHancom && info.PageSizes.Any(s => s.Width > s.Height))
            issues.Add(Warning(IssueCodes.LandscapeHwp, "가로 쪽이나 모아찍기로 저장된 쪽이 있습니다. 서명란과 직인이 모두 있는지 확인해 주세요."));
        return issues;
    }

    /// <summary>최종 결과 파일들. 이미지·글자·편집용 문서와 이미지·PDF에서 만든 PDF.</summary>
    /// <param name="expectedPages">있어야 할 쪽수. 모르면 null.</param>
    public IReadOnlyList<Issue> CheckFiles(IReadOnlyList<string> files, OutputFormat target, DetectedFile source, SourceText? text, int? expectedPages, string? password, out double? recall, CancellationToken ct)
    {
        recall = null;
        var pages = 0;
        foreach (var file in files)
        {
            ct.ThrowIfCancellationRequested();
            var found = FileDetector.Detect(file);
            if (found.Kind == FileKind.Empty) return [Error(IssueCodes.OutputDamaged, "결과 파일이 비어 있습니다.")];
            // 글자 파일은 내용이 무엇처럼 보이든("From:"으로 시작하는 편지 등) 글자로 읽히면 된다.
            var expectedKind = target is OutputFormat.Txt or OutputFormat.Csv ? TextEncoding.ReadAllText(file) is not null : found.Kind == OutputFormatInfo.Kind(target);
            if (!expectedKind) return [Error(IssueCodes.OutputWrongKind, $"결과가 {OutputFormatInfo.Label(target)} 파일이 아닙니다.")];
            if (target == OutputFormat.Pdf)
            {
                if (Open(file, password, out var info) is { } broken) return [broken];
                pages += info!.PageCount;
            }
            else if (OutputFormatInfo.IsImage(target))
            {
                if (OpenImage(file) is not { } count) return [Error(IssueCodes.OutputDamaged, "결과 이미지가 열리지 않습니다.")];
                pages += count;
            }
            else if (target is not (OutputFormat.Txt or OutputFormat.Csv) && found.RefusalReason is not null) return [Error(IssueCodes.OutputDamaged, "결과 문서가 열리지 않습니다.")];
        }

        var issues = new List<Issue>();
        if (expectedPages is { } expected && pages > 0 && pages < expected)
        {
            var message = $"원본은 {expected}쪽인데 결과는 {pages}쪽입니다.";
            // 움직이는 그림은 한 장만 쓰는 것이 맞을 수도 있지만, 문서와 스캔은 쪽이 빠지면 실패다.
            issues.Add(source.Kind is FileKind.Gif or FileKind.Webp or FileKind.Png or FileKind.Avif or FileKind.Heic or FileKind.Jxl
                ? Warning(IssueCodes.PagesMissing, message + " 필요한 쪽이 있는지 확인해 주세요.") : Error(IssueCodes.PagesMissing, message));
        }
        if (text is not null && files.Count == 1 && !OutputFormatInfo.IsImage(target) && target != OutputFormat.Pdf
            && ReadWritten(files[0], target) is { } written)
        {
            recall = TextRecall.Measure(text.Text, written);
            if (recall < RequiredRecall) issues.Add(MissingText(recall.Value));
        }
        return issues;
    }

    private string? ReadWritten(string file, OutputFormat target) =>
        target == OutputFormat.Txt ? TextEncoding.ReadAllText(file) : texts.Read(FileDetector.Detect(file))?.Text;

    private Issue? Open(string path, string? password, out PdfInfo? info)
    {
        info = null;
        var found = FileDetector.Detect(path);
        if (found.Kind == FileKind.Empty) return Error(IssueCodes.OutputDamaged, "결과 파일이 비어 있습니다.");
        if (found.Kind != FileKind.Pdf) return Error(IssueCodes.OutputWrongKind, "결과가 PDF 파일이 아닙니다.");
        try { info = pdf.GetInfo(path, password); }
        catch (Exception e) when (e is not (OperationCanceledException or OutOfMemoryException)) { return Error(IssueCodes.OutputDamaged, "결과 PDF가 열리지 않습니다."); }
        return info.PageCount > 0 ? null : Error(IssueCodes.OutputDamaged, "결과 PDF에 쪽이 없습니다.");
    }

    /// <summary>열리면 쪽수, 아니면 null.</summary>
    private int? OpenImage(string path)
    {
        if (images is null) return 1;
        try
        {
            var count = images.GetPageCount(path);
            if (count < 1) return null;
            var last = images.Load(path, count - 1, 256);
            return last is { Width: > 0, Height: > 0 } ? count : null;
        }
        catch (Exception e) when (e is not (OperationCanceledException or OutOfMemoryException)) { return null; }
    }

    private string ExtractAll(string path, int pages, string? password, int maxPages, CancellationToken ct)
    {
        var text = new System.Text.StringBuilder();
        for (var i = 0; i < Math.Min(pages, maxPages); i++)
        {
            ct.ThrowIfCancellationRequested();
            try { text.Append(pdf.ExtractText(path, i, password)).Append('\n'); }
            catch (Exception e) when (e is not (OperationCanceledException or OutOfMemoryException)) { }
        }
        return text.ToString();
    }

    private void CheckBlank(string path, PdfInfo info, SourceText? text, string? password, List<Issue> issues, CancellationToken ct)
    {
        var blank = new List<int>();
        var checkedPages = Math.Min(info.PageCount, MaxRenderedPages);
        for (var i = 0; i < checkedPages; i++)
        {
            ct.ThrowIfCancellationRequested();
            try
            {
                if (IsBlank(pdf.RenderPage(path, i, BlankCheckDpi, password))) blank.Add(i + 1);
            }
            catch (Exception e) when (e is not (OperationCanceledException or OutOfMemoryException))
            {
                issues.Add(Error(IssueCodes.OutputDamaged, $"결과 PDF의 {i + 1}쪽을 그릴 수 없습니다."));
                return;
            }
        }
        if (blank.Count == 0) return;
        if (blank.Count == info.PageCount && !string.IsNullOrWhiteSpace(text?.Text))
            issues.Add(Error(IssueCodes.AllBlank, "결과의 모든 쪽이 비어 있습니다."));
        else
        {
            var list = string.Join(", ", blank.Take(5)) + (blank.Count > 5 ? $" 등 {blank.Count}쪽" : "쪽");
            issues.Add(Warning(IssueCodes.BlankPages, $"내용이 없는 쪽이 있습니다({list}). 원본도 비어 있는지 확인해 주세요."));
        }
    }

    internal static bool IsBlank(RasterImage image)
    {
        // 작은 쪽 번호 하나도 이 해상도에서 옅은 회색 점으로 남는다.
        foreach (var value in image.Bgr)
            if (value < 235) return false;
        return true;
    }

    /// <summary>HWP 필터가 빠진 LibreOffice는 이진 파일을 글로 읽어 1,000쪽짜리 PDF를 만들고 성공이라고 한다.</summary>
    private static Issue? Implausible(int pages, DetectedFile source, SourceText? text)
    {
        if (pages <= 50) return null;
        var message = $"원본 크기에 비해 결과가 너무 깁니다({pages:N0}쪽).";
        // 표 계산 문서는 서식만 있는 빈 칸 때문에 실제로 길어질 수 있어 사람이 보게 한다.
        if (KindInfo.IsSheet(source.Kind)) return pages > 300 ? Warning(IssueCodes.TooManyPages, message + " 인쇄 영역을 확인해 주세요.") : null;
        // 빈 줄이 많은 글자 파일은 한 쪽이 60바이트쯤일 수 있다.
        var tooManyForSize = pages > source.Length / (source.Kind == FileKind.Txt ? 40 : 150);
        var tooManyForInfo = text?.PageCount is { } expected && pages > expected * 5;
        if (tooManyForSize || tooManyForInfo) return Error(IssueCodes.TooManyPages, message);
        // 실측한 쓰레기 PDF는 369KB 문서에서 1,256쪽이었다. 같은 쪽을 되풀이하는 문서도 이만큼 작을 수 있어 실패로 하지는 않는다.
        return pages > 200 && pages > source.Length / 500 ? Warning(IssueCodes.TooManyPages, message + " 내용이 맞는지 확인해 주세요.") : null;
    }

    private static Issue MissingText(double recall) =>
        Error(IssueCodes.TextMissing, $"원본 글자의 약 {Math.Ceiling((1 - recall) * 100):0}%가 결과에 없습니다.");

    private static Issue Error(string code, string message) => new(IssueLevel.Error, code, message);
    private static Issue Warning(string code, string message) => new(IssueLevel.Warning, code, message);
}
