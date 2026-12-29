namespace DocConv.Core;

/// <summary>
/// IPdfService와 IImageService만으로 PDF를 이미지·글자·줄인 PDF로 바꾼다.
/// 전용 엔진이 없거나 실패했을 때 쓰는 마지막 순서다. 여러 쪽을 한 이미지 파일에 담지는 못한다.
/// </summary>
internal sealed class BuiltInPdfConverter(IPdfService pdf, IImageService? images) : IConverter
{
    public string Id => "core-pdf";
    public string DisplayName => "내장 PDF";
    public int Priority => 100;
    public bool IsAvailable => true;

    public bool CanConvert(DetectedFile source, OutputFormat target) =>
        source.Kind == FileKind.Pdf && (target is OutputFormat.Pdf or OutputFormat.Txt || images is not null && OutputFormatInfo.IsImage(target));

    public Task<EngineResult> ConvertAsync(ConvertRequest request, IProgress<double>? progress, CancellationToken ct) =>
        Task.Run(() => request.Target switch
        {
            OutputFormat.Pdf => Shrink(request, ct),
            OutputFormat.Txt => ToText(request, progress, ct),
            _ => ToImages(request, progress, ct),
        }, ct);

    private EngineResult Shrink(ConvertRequest request, CancellationToken ct)
    {
        if (request.Options.SplitPages) return EngineResult.Fail(DisplayName, "unsupported", "쪽마다 나누지 못했습니다.");
        var output = Path.Combine(request.WorkDir, "result.pdf");
        var issues = pdf.Shrink(request.Source.Path, output, request.Options, ct);
        return new(true, [output], DisplayName, issues);
    }

    private EngineResult ToText(ConvertRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        var password = request.Options.Password;
        var info = pdf.GetInfo(request.Source.Path, password);
        if (!info.CanCopyText) return EngineResult.Fail(DisplayName, "restricted", "만든 사람이 글자 복사를 막아 둔 PDF입니다. 권한 암호를 넣어 주세요.");
        var pages = info.PageCount;
        var output = Path.Combine(request.WorkDir, "result.txt");
        var any = false;
        // 메모장과 엑셀이 한글을 알아보도록 BOM을 붙인다.
        using (var writer = new StreamWriter(output, false, new System.Text.UTF8Encoding(true)))
            for (var page = 0; page < pages; page++)
            {
                ct.ThrowIfCancellationRequested();
                var text = pdf.ExtractText(request.Source.Path, page, password);
                any |= !string.IsNullOrWhiteSpace(text);
                writer.Write(text.ReplaceLineEndings("\r\n").TrimEnd());
                writer.Write("\r\n\r\n");
                progress?.Report((page + 1.0) / pages);
            }
        return any
            ? new(true, [output], DisplayName, [])
            : EngineResult.Fail(DisplayName, "no-text", "글자가 없는 PDF입니다. 스캔한 문서는 글자로 바꿀 수 없습니다.");
    }

    private EngineResult ToImages(ConvertRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        var password = request.Options.Password;
        var info = pdf.GetInfo(request.Source.Path, password);
        if (!info.CanPrint) return EngineResult.Fail(DisplayName, "restricted", "만든 사람이 인쇄를 막아 둔 PDF라 그림으로 바꾸지 않습니다. 권한 암호를 넣어 주세요.");
        var pages = info.PageCount;
        var files = new List<string>(pages);
        for (var page = 0; page < pages; page++)
        {
            ct.ThrowIfCancellationRequested();
            var image = pdf.RenderPage(request.Source.Path, page, request.Options.RenderDpi, password);
            var file = Path.Combine(request.WorkDir, $"page{page + 1:0000}.{OutputFormatInfo.Extension(request.Target)}");
            images!.Save(image, file, request.Target, request.Options);
            files.Add(file);
            progress?.Report((page + 1.0) / pages);
        }
        return new(true, files, DisplayName, []);
    }
}
