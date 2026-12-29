using DocConv.Core;

namespace DocConv.Session;

/// <param name="Name">확장자를 뺀 결과 이름</param>
/// <param name="Password">PDF에 새로 걸 여는 암호. null이면 걸지 않는다.</param>
public sealed record ExportRequest(IReadOnlyList<EditPage> Pages, OutputFormat Format, string Folder, string Name, ConvertOptions Options)
{
    public string? Password { get; init; }
}

/// <summary>저장했으면 Outputs에 경로가 있다. 비어 있으면 아무것도 저장하지 않았고 Issues에 이유가 있다.</summary>
public sealed record ExportResult(IReadOnlyList<string> Outputs, long Bytes, IReadOnlyList<Issue> Issues)
{
    public bool Saved => Outputs.Count > 0;
}

/// <summary>
/// 편집한 쪽을 새 파일로 저장한다. 고치지 않은 PDF 쪽은 글자를 살려 그대로 옮긴다.
/// 가린 쪽이 하나라도 있으면 모든 쪽을 그림으로 새로 쓴다. 같은 문서의 다른 쪽에 숨은 내용이 따라가지 않게 하기 위해서다.
/// </summary>
/// <param name="maskAreas">가린 자리가 최종 결과에서 차지하는 네모(0~1). 용지에 놓으면 자리가 옮겨진다.</param>
public sealed class PageExporter(PageRenderer renderer, IImageService images, IPdfService pdf,
    Func<RasterImage, PageEdits, IReadOnlyList<RectD>> maskAreas, AppPaths? paths = null)
{
    /// <summary>쪽을 한 장씩 저장하는 이미지 형식</summary>
    public static IReadOnlyList<OutputFormat> Formats { get; } = [OutputFormat.Pdf, OutputFormat.Jpg, OutputFormat.Png, OutputFormat.Tiff, OutputFormat.Webp];

    readonly AppPaths paths = paths ?? AppPaths.Default;

    /// <summary>PDF에 그대로 옮길 수 있는 쪽인지(손대지 않았거나 90° 회전만 함)</summary>
    static bool KeepsVector(PageEdits edits, out int rotate)
    {
        rotate = 0;
        bool Off(string key) => edits.Disabled.Contains(key);
        bool rest = (edits.Clean is null || Off(EditSummary.Clean)) && (edits.Tone is null || Off(EditSummary.Tone))
            && (edits.Stains.Count == 0 || Off(EditSummary.Stains)) && (edits.Marks.Count == 0 || Off(EditSummary.Marks))
            && (edits.Number is null || Off(EditSummary.Number)) && (edits.Layout is null || Off(EditSummary.Layout)) && !HasMasks(edits);
        if (!rest) return false;
        if (Off(EditSummary.Geometry)) return true;
        var g = edits.Geometry;
        rotate = g.QuarterTurns * 90;
        return g.Corners is null && g.Angle == 0 && g.Crop is null;
    }

    static bool HasMasks(PageEdits edits) => edits.Masks.Count > 0 && !edits.Disabled.Contains(EditSummary.Masks);

    /// <summary>글자를 검색할 수 있던 PDF 쪽이 그림이 되는 쪽 수. 저장 전에 알린다.</summary>
    public int PagesLosingText(IReadOnlyList<EditPage> pages, OutputFormat format)
    {
        if (format != OutputFormat.Pdf) return 0;
        bool masked = pages.Any(p => HasMasks(p.Edits));
        return pages.Where(p => (masked || !KeepsVector(p.Edits, out _)) && renderer.IsPdf(p.SourcePath)).GroupBy(p => p.SourcePath)
            .Where(g => pdf.GetInfo(g.Key).HasText).Sum(g => g.Count());
    }

    public Task<ExportResult> SaveAsync(ExportRequest request, IProgress<double>? progress = null, CancellationToken ct = default) =>
        Task.Run(() =>
        {
            try { return Save(request, progress, ct); }
            catch (Exception e) when (e is not OperationCanceledException) { return Fail("engine", EngineMessage.Of(e)); }
        }, ct);

    ExportResult Save(ExportRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        if (request.Pages.Count == 0) return Fail("no-pages", "저장할 쪽이 없습니다.");
        using var work = paths.CreateWorkFolder();
        // 이미지 한 장은 엔진이 용량에 맞춰 품질을 스스로 고른다. PDF만 여기서 단계를 낮춘다.
        var steps = request.Options.MaxBytes is null || request.Format != OutputFormat.Pdf ? [request.Options] : SizeLadder.DefaultSteps(request.Options).Where(s => s.Quality >= request.Options.Quality).ToArray();
        long smallest = long.MaxValue;
        for (int step = 0; step < steps.Length; step++)
        {
            var part = new Part(progress, (double)step / steps.Length, 1.0 / steps.Length);
            var folder = work.Sub($"step{step}");
            var issues = new List<Issue>();
            if (Privacy.HasResidentNumber(request.Name)) issues.Add(new(IssueLevel.Warning, "resident-number-in-name", "파일 이름에 주민등록번호처럼 보이는 숫자가 있습니다. 이름을 바꿔 주세요."));
            var files = request.Format == OutputFormat.Pdf
                ? [WritePdf(request, steps[step], folder, issues, part, ct)]
                : WriteImages(request, steps[step], folder, issues, part, ct);
            if (issues.Any(i => i.Level == IssueLevel.Error)) return new([], 0, issues);

            // 파일 하나라도 한도를 넘으면 한 단계 낮춘다. 엔진이 단계마다 낸 "용량 초과" 알림은 아래에서 한 번만 알린다.
            long largest = files.Max(f => new FileInfo(f).Length);
            smallest = Math.Min(smallest, largest);
            if (request.Options.MaxBytes is { } max && largest > max) continue;
            if (step > 0) issues.Add(new(IssueLevel.Info, "quality-lowered", "정한 용량에 맞추려고 화질을 낮췄습니다. 글자가 잘 보이는지 확인하세요."));

            string extension = OutputFormatInfo.Extension(request.Format);
            var named = files.Select((f, i) => (f, files.Count == 1
                ? new NamingRule("{name}").Build(request.Name + "." + extension, extension, DateTime.Now)
                : new NamingRule("{name}").Build(request.Name + "." + extension, extension, DateTime.Now, page: i + 1, pageCount: files.Count)));
            try
            {
                var outputs = OutputPublisher.PublishAll([.. named], request.Folder, [.. request.Pages.Select(p => p.SourcePath).Distinct()], ct);
                progress?.Report(1);
                return new(outputs, outputs.Sum(o => new FileInfo(o).Length), issues);
            }
            catch (PublishException e) { return Fail(IssueCodes.SaveFailed, e.Message); }
        }
        return Fail(IssueCodes.OverLimit, $"가장 작게 해도 {SizeText.Format(smallest)}라 정한 용량({SizeText.Format(request.Options.MaxBytes!.Value)})을 넘습니다. 쪽을 나누어 저장해 주세요. 저장하지 않았습니다.");
    }

    string WritePdf(ExportRequest request, ConvertOptions options, string folder, List<Issue> issues, Part progress, CancellationToken ct)
    {
        var pages = request.Pages;
        bool masked = pages.Any(p => HasMasks(p.Edits));
        var rotations = new int?[pages.Count];
        for (int i = 0; i < pages.Count; i++)
            if (!masked && renderer.IsPdf(pages[i].SourcePath) && KeepsVector(pages[i].Edits, out int rotate)) rotations[i] = rotate;

        var areas = new List<RedactedArea>();
        IEnumerable<PdfImagePage> Drawn()
        {
            for (int i = 0; i < pages.Count; i++)
            {
                if (rotations[i] is not null) continue;
                ct.ThrowIfCancellationRequested();
                var (image, hidden) = Draw(pages, i, issues);
                areas.AddRange(hidden.Select(a => new RedactedArea(i, a)));
                yield return new(image, null, null);
                progress.Report((i + 1.0) / pages.Count * 0.9);
            }
        }

        string output = Path.Combine(folder, "result.pdf");
        if (rotations.All(r => r is null)) AddIssues(issues, pdf.WriteImages(Drawn(), output, options, ct));
        else
        {
            string drawn = Path.Combine(folder, "drawn.pdf");
            if (rotations.Any(r => r is null)) AddIssues(issues, pdf.WriteImages(Drawn(), drawn, options, ct));
            int next = 0;
            var parts = pages.Select((p, i) => rotations[i] is { } r ? new PdfPageRef(p.SourcePath, p.SourcePage, r) : new PdfPageRef(drawn, next++)).ToArray();
            string joined = Path.Combine(folder, "joined.pdf");
            pdf.Assemble(parts, joined);
            if (request.Options.MaxBytes is not null) AddIssues(issues, pdf.Shrink(joined, output, options, ct));
            else File.Move(joined, output);
        }
        if (issues.Any(i => i.Level == IssueLevel.Error)) return output;

        var info = pdf.GetInfo(output);
        if (info.PageCount != pages.Count) issues.Add(new(IssueLevel.Error, IssueCodes.PagesMissing, $"저장한 PDF가 {info.PageCount}쪽입니다({pages.Count}쪽이어야 합니다). 저장하지 않았습니다."));
        if (masked) CheckMasks(output, areas, issues);

        if (request.Password is { Length: > 0 } password && issues.All(i => i.Level != IssueLevel.Error))
        {
            string locked = Path.Combine(folder, "locked.pdf");
            pdf.SetPassword(output, locked, password);
            output = locked;
        }
        progress.Report(1);
        return output;
    }

    void CheckMasks(string output, List<RedactedArea> areas, List<Issue> issues)
    {
        issues.AddRange(pdf.CheckRedaction(output, areas).Select(i => i with { Level = IssueLevel.Error }));
        foreach (var page in areas.GroupBy(a => a.Page))
        {
            var image = pdf.RenderPage(output, page.Key, 100);
            if (page.Any(a => !IsFilled(image, a.Area))) issues.Add(MaskLeft(page.Key));
        }
    }

    static Issue MaskLeft(int page) => new(IssueLevel.Error, "mask-not-solid", $"{page + 1}쪽의 가린 곳이 다 덮이지 않아 저장하지 않았습니다.");

    List<string> WriteImages(ExportRequest request, ConvertOptions options, string folder, List<Issue> issues, Part progress, CancellationToken ct)
    {
        var files = new List<string>();
        for (int i = 0; i < request.Pages.Count; i++)
        {
            ct.ThrowIfCancellationRequested();
            var (image, hidden) = Draw(request.Pages, i, issues);
            string path = Path.Combine(folder, $"{i:0000}.{OutputFormatInfo.Extension(request.Format)}");
            images.Save(image, path, request.Format, options);
            var saved = images.Load(path);
            if (options.MaxLongSide is null && (saved.Width, saved.Height) != (image.Width, image.Height))
                issues.Add(new(IssueLevel.Error, IssueCodes.OutputDamaged, $"{i + 1}쪽을 저장한 파일의 크기가 달라 저장하지 않았습니다."));
            if (hidden.Any(a => !IsFilled(saved, a))) issues.Add(MaskLeft(i));
            files.Add(path);
            progress.Report((i + 1.0) / request.Pages.Count);
        }
        return files;
    }

    (RasterImage Image, IReadOnlyList<RectD> Hidden) Draw(IReadOnlyList<EditPage> pages, int index, List<Issue> issues)
    {
        var page = pages[index];
        var notes = new List<Issue>();
        var image = renderer.After(page, full: true, index + 1, pages.Count, issues: notes);
        issues.AddRange(notes.Select(n => n with { Message = $"{index + 1}쪽: {n.Message}" }));
        var hidden = HasMasks(page.Edits) ? maskAreas(renderer.Load(page, full: true), CoordinateMap.ForRender(page.Edits)) : [];
        return (image, hidden);
    }

    /// <summary>가린 네모 안이 검은색이나 흰색 한 가지인지. 압축으로 번지는 가장자리는 뺀다.</summary>
    public static bool IsFilled(RasterImage image, RectD area)
    {
        const int edge = 3, tolerance = 40;
        int left = (int)Math.Ceiling(area.X * image.Width) + edge, right = (int)Math.Floor((area.X + area.Width) * image.Width) - edge;
        int top = (int)Math.Ceiling(area.Y * image.Height) + edge, bottom = (int)Math.Floor((area.Y + area.Height) * image.Height) - edge;
        if (left >= right || top >= bottom) return true; // 너무 작아 볼 수 없는 네모는 편집기가 이미 단색으로 채웠다
        int min = 255, max = 0;
        for (int y = Math.Max(0, top); y < Math.Min(image.Height, bottom); y++)
            for (int i = (y * image.Width + Math.Max(0, left)) * 3, end = (y * image.Width + Math.Min(image.Width, right)) * 3; i < end; i++)
                (min, max) = (Math.Min(min, image.Bgr[i]), Math.Max(max, image.Bgr[i]));
        return max <= tolerance || min >= 255 - tolerance;
    }

    static void AddIssues(List<Issue> to, IReadOnlyList<Issue> from) => to.AddRange(from.Where(i => i.Code is not (IssueCodes.OverLimit or "over-limit")));

    static ExportResult Fail(string code, string message) => new([], 0, [new(IssueLevel.Error, code, message)]);

    sealed class Part(IProgress<double>? inner, double from, double share)
    {
        public void Report(double value) => inner?.Report(from + share * value);
    }
}
