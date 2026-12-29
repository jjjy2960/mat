using System.IO.Compression;

namespace DocConv.Core;

public enum BundleMode { Separate, OnePdf, Zip }

/// <param name="Files">낼 순서대로. 받지 않는 형식은 PDF(또는 받는 첫 형식)로 바꾼다.</param>
/// <param name="BundleName">한 PDF·ZIP으로 묶을 때의 이름(확장자 없이)</param>
public sealed record SubmissionRequest(IReadOnlyList<string> Files, SubmissionProfile Profile, BundleMode Mode, ConvertOptions Options, string BundleName = "제출서류");

/// <summary>저장하기 전의 결과. 검사 결과를 보여 준 뒤 Save를 부르거나 버린다. 다 쓰면 Dispose로 작업 폴더를 지운다.</summary>
public sealed class SubmissionPlan(WorkFolder work, IReadOnlyList<string> sources) : IDisposable
{
    /// <summary>저장할 수 있는지. false면 Files가 비어 있고 Issues에 이유가 있다.</summary>
    public bool Ready => Files.Count > 0;
    /// <summary>작업 폴더 안의 결과(이름은 저장할 이름 그대로)</summary>
    public IReadOnlyList<string> Files { get; init; } = [];
    public long TotalBytes { get; init; }
    public IReadOnlyList<SubmissionIssue> Issues { get; init; } = [];

    /// <summary>덮어쓰지 않고 저장한다. 실패하면 PublishException, 저장한 것은 남기지 않는다.</summary>
    public IReadOnlyList<string> Save(string folder, CancellationToken ct = default)
    {
        if (!Ready) throw new InvalidOperationException("저장할 수 있는 결과가 없습니다.");
        return OutputPublisher.PublishAll([.. Files.Select(f => (f, Path.GetFileName(f)))], folder, sources, ct);
    }

    public void Dispose() => work.Dispose();
}

/// <summary>제출 묶음: 받는 형식으로 바꾸고, 용량에 맞추고, 묶고, 검사한다.</summary>
public sealed class SubmissionPlanner(ConversionService service, IPdfService pdf, IImageService? images, AppPaths? paths = null)
{
    private readonly AppPaths _paths = paths ?? AppPaths.Default;

    /// <summary>취소하면 OperationCanceledException. 그 밖의 실패는 Ready=false로 알린다.</summary>
    public async Task<SubmissionPlan> PrepareAsync(SubmissionRequest request, IProgress<double>? progress = null, CancellationToken ct = default)
    {
        var work = _paths.CreateWorkFolder();
        try { return await new Builder(this, request, work, progress, ct).BuildAsync().ConfigureAwait(false); }
        catch (Exception e) when (e is not (OperationCanceledException or OutOfMemoryException))
        {
            var message = e is PublishException ? e.Message : $"묶는 중에 오류가 났습니다({e.GetType().Name}).";
            return new(work, request.Files) { Issues = [new(null, new(IssueLevel.Error, IssueCodes.Unexpected, message))] };
        }
        catch
        {
            work.Dispose();
            throw;
        }
    }

    private sealed record Input(string Source, string File, FileKind Kind);

    private sealed class Builder(SubmissionPlanner owner, SubmissionRequest request, WorkFolder work, IProgress<double>? progress, CancellationToken ct)
    {
        private readonly List<SubmissionIssue> _issues = [];
        private readonly IReadOnlyList<ConvertOptions> _steps = SizeLadder.DefaultSteps(request.Options);
        private readonly Dictionary<string, IReadOnlyList<Issue>> _stepIssues = [];
        private int _files;

        public async Task<SubmissionPlan> BuildAsync()
        {
            if (request.Files.Count == 0) return Stop(new(IssueLevel.Error, "no-files", "낼 파일이 없습니다."));
            var inputs = new List<Input>();
            foreach (var (index, file) in request.Files.Index())
            {
                if (await PrepareInputAsync(file).ConfigureAwait(false) is { } input) inputs.Add(input);
                progress?.Report(0.5 * (index + 1) / request.Files.Count);
            }
            if (inputs.Count < request.Files.Count) return Stop(null);

            LadderItem[] items = [.. inputs.Select(i => new LadderItem(Path.GetFileName(i.Source), CanShrink(i) ? _steps.Count + 1 : 1))];
            // 한 PDF로 묶으면 파일당 한도는 묶은 파일 하나에 걸린다.
            var limits = request.Mode == BundleMode.OnePdf ? new SizeLimits(null, Smaller(request.Profile.MaxBytesPerFile, request.Profile.MaxTotalBytes)) : request.Profile.Limits;
            var fitted = await SizeLadder.FitAsync(items, limits, (item, level, token) => Task.Run(() => Make(inputs[item], level), token),
                request.Mode == BundleMode.Separate ? null : (files, token) => Task.Run(() => Size(Bundle(inputs, files)) - files.Sum(f => f.Bytes), token), ct).ConfigureAwait(false);
            if (!fitted.Fits)
            {
                _issues.AddRange(fitted.Issues.Select(i => new SubmissionIssue(null, i)));
                return Stop(null);
            }
            return await Task.Run(() => Finish(inputs, fitted.Files), ct).ConfigureAwait(false);
        }

        private static long? Smaller(long? a, long? b) => a is null ? b : b is null ? a : Math.Min(a.Value, b.Value);
        private static long Size(string file) => new FileInfo(file).Length;
        private string NewFile(string extension) => Path.Combine(work.Path, $"f{_files++}.{extension}");

        private SubmissionPlan Stop(Issue? issue)
        {
            if (issue is not null) _issues.Add(new(null, issue));
            return new(work, request.Files) { Issues = _issues };
        }

        /// <summary>그대로 낼 수 있으면 원본을, 아니면 바꾼 파일을 돌려준다. 실패하면 이유를 남기고 null.</summary>
        private async Task<Input?> PrepareInputAsync(string file)
        {
            ct.ThrowIfCancellationRequested();
            var detected = await Task.Run(() => FileDetector.Detect(file), ct).ConfigureAwait(false);
            var allowed = request.Profile.AllowedFormats;
            var ready = request.Mode == BundleMode.OnePdf ? detected.Kind == FileKind.Pdf
                : allowed.Count == 0 || allowed.Any(f => OutputFormatInfo.Kind(f) == detected.Kind);
            if (ready && detected.Kind is not (FileKind.Unknown or FileKind.Empty))
            {
                var copy = NewFile(KindInfo.Extensions(detected.Kind).FirstOrDefault() ?? "bin");
                try { await Task.Run(() => File.Copy(file, copy), ct).ConfigureAwait(false); }
                catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return Fail(file, IssueCodes.ReadFailed, FileDetector.IoReason(e)); }
                if (request.Mode == BundleMode.OnePdf && detected.Encrypted) return Fail(file, IssueCodes.PdfPassword, "암호나 권한 제한이 걸린 PDF는 다른 파일과 묶을 수 없습니다.");
                if (request.Mode == BundleMode.OnePdf && detected.Signed) _issues.Add(new(file, new(IssueLevel.Warning, "signature-lost", "전자서명이 있는 PDF입니다. 묶으면 서명이 무효가 되니 따로 내 주세요.")));
                if (await Task.Run(() => CheckOpens(file, copy, detected), ct).ConfigureAwait(false) is { } broken) return Fail(file, broken.Code, broken.Message);
                return await WithoutHiddenInfoAsync(file, copy, detected.Kind).ConfigureAwait(false);
            }
            var target = request.Mode == BundleMode.OnePdf || allowed.Count == 0 || allowed.Contains(OutputFormat.Pdf) ? OutputFormat.Pdf : allowed[0];
            var options = request.Options with { Quality = QualityPreset.NearOriginal, MaxBytes = null };
            var result = await owner._conversion.ConvertAsync(new(file, target, options, work.Sub($"c{_files++}")), null, ct).ConfigureAwait(false);
            ct.ThrowIfCancellationRequested();
            _issues.AddRange(result.Issues.Select(i => new SubmissionIssue(file, i)));
            if (result.Outputs.Count == 0) return null;
            if (result.Outputs.Count > 1) return Fail(file, "many-pages", $"여러 쪽이라 {OutputFormatInfo.Label(target)} 파일 하나로 만들 수 없습니다. 변환 탭에서 먼저 나누어 주세요.");
            return new(file, result.Outputs[0], OutputFormatInfo.Kind(target));
        }

        /// <summary>바꾸지 않고 그대로 낼 파일도 열어 본다. 열리지 않으면 이유, 일부만 상했으면 알림을 남긴다.</summary>
        private Issue? CheckOpens(string file, string copy, DetectedFile detected)
        {
            try
            {
                if (detected.Kind == FileKind.Pdf)
                {
                    if (!detected.Encrypted && owner._pdf.GetInfo(copy).PageCount == 0) return new(IssueLevel.Error, IssueCodes.ReadFailed, Reasons.Damaged);
                }
                else if (KindInfo.IsImage(detected.Kind) && owner._images is { } images)
                {
                    var found = new List<Issue>();
                    for (int page = 0, pages = images.GetPageCount(copy); page < pages; page++) images.Load(copy, page, null, found, ct);
                    _issues.AddRange(found.Where(i => i.Level != IssueLevel.Info).DistinctBy(i => i.Code).Select(i => new SubmissionIssue(file, i)));
                }
                else if (detected.Kind is FileKind.Docx or FileKind.Xlsx or FileKind.Pptx or FileKind.Odt or FileKind.Ods or FileKind.Odp or FileKind.Hwpx && !detected.Encrypted)
                {
                    // 끝까지 읽어야 안의 내용이 상한 것을 안다
                    using var zip = ZipFile.OpenRead(copy);
                    foreach (var entry in zip.Entries)
                    {
                        ct.ThrowIfCancellationRequested();
                        using var stream = entry.Open();
                        if (Crc32(stream) != entry.Crc32) return new(IssueLevel.Error, IssueCodes.ReadFailed, Reasons.Damaged);
                    }
                }
                return null;
            }
            catch (Exception e) when (e is OutOfMemoryException or ICodedError { Code: ICodedError.TooLarge })
            {
                _issues.Add(new(file, new(IssueLevel.Warning, "not-opened", "너무 커서 열어 확인하지 못했습니다. 다른 프로그램으로 열어 보세요.")));
                return null;
            }
            catch (Exception e) when (e is not OperationCanceledException) { return new(IssueLevel.Error, IssueCodes.ReadFailed, Reasons.Damaged); }
        }

        /// <summary>촬영 위치·만든이 같은 숨은 정보를 뺀다. 빼지 못하면 그대로 내고 알린다.</summary>
        private async Task<Input> WithoutHiddenInfoAsync(string file, string copy, FileKind kind)
        {
            var kept = new Input(file, copy, kind);
            if (!request.Options.StripMetadata) return kept;
            void Tell(IssueLevel level, string message) => _issues.Add(new(file, new(level, IssueCodes.MetadataKept, message)));
            if (kind == FileKind.Pdf)
            {
                var clean = NewFile("pdf");
                try
                {
                    var issues = await Task.Run(() => owner._pdf.RemoveHiddenInfo(copy, clean, ct), ct).ConfigureAwait(false);
                    _issues.AddRange(issues.Select(i => new SubmissionIssue(file, i)));
                    return kept with { File = clean };
                }
                catch (Exception e) when (e is not (OperationCanceledException or OutOfMemoryException))
                {
                    Tell(IssueLevel.Warning, "만든이·촬영 위치 같은 숨은 정보가 남아 있을 수 있습니다.");
                    return kept;
                }
            }
            if (KindInfo.IsImage(kind))
            {
                if (!await Task.Run(() => HiddenInfo.MayExist(copy, kind), ct).ConfigureAwait(false)) return kept;
                var bare = NewFile(Path.GetExtension(copy).TrimStart('.'));
                if (await Task.Run(() => HiddenInfo.TryRemove(copy, kind, bare) && SamePicture(copy, bare), ct).ConfigureAwait(false)) return kept with { File = bare };
                foreach (var same in Enum.GetValues<OutputFormat>().Where(f => OutputFormatInfo.Kind(f) == kind).Take(1))
                {
                    var options = request.Options with { Quality = QualityPreset.NearOriginal, MaxBytes = null, SplitPages = false };
                    var made = await owner._conversion.ConvertAsync(new(copy, same, options, work.Sub($"c{_files++}")), null, ct).ConfigureAwait(false);
                    ct.ThrowIfCancellationRequested();
                    if (made.Outputs.Count != 1) continue;
                    // 다시 압축한 것이 훨씬 크면 받는 용량을 넘기기 쉽다. 원본을 내고 알린다.
                    if (Size(made.Outputs[0]) > Size(copy) * 3 / 2) continue;
                    var known = _issues.Where(i => i.Path == file).Select(i => i.Issue.Code).ToHashSet();
                    _issues.AddRange(made.Issues.Where(i => !known.Contains(i.Code)).Select(i => new SubmissionIssue(file, i)));
                    return kept with { File = made.Outputs[0] };
                }
                Tell(IssueLevel.Warning, "촬영 위치 같은 숨은 정보가 남아 있을 수 있습니다. 걱정되면 JPG나 PDF로 바꿔 내세요.");
            }
            else if (KindInfo.IsDocument(kind)) Tell(IssueLevel.Info, "문서 파일에는 만든이 이름 같은 정보가 남아 있을 수 있습니다.");
            return kept;
        }

        private static uint Crc32(Stream stream)
        {
            var table = new uint[256];
            for (var i = 0u; i < 256; i++)
            {
                table[i] = i;
                for (var bit = 0; bit < 8; bit++) table[i] = (table[i] & 1) != 0 ? table[i] >> 1 ^ 0xEDB88320 : table[i] >> 1;
            }
            var crc = uint.MaxValue;
            var buffer = new byte[1 << 16];
            for (int read; (read = stream.Read(buffer)) > 0;)
                foreach (var b in buffer.AsSpan(0, read)) crc = crc >> 8 ^ table[(byte)(crc ^ b)];
            return ~crc;
        }

        /// <summary>숨은 정보를 뺀 파일이 원본과 똑같이 보이는지</summary>
        private bool SamePicture(string before, string after)
        {
            if (owner._images is not { } images) return true;
            try
            {
                var pages = images.GetPageCount(before);
                if (images.GetPageCount(after) != pages) return false;
                for (var page = 0; page < pages; page++)
                {
                    ct.ThrowIfCancellationRequested();
                    RasterImage a = images.Load(before, page), b = images.Load(after, page);
                    if ((a.Width, a.Height) != (b.Width, b.Height) || !a.Bgr.AsSpan().SequenceEqual(b.Bgr)) return false;
                }
                return true;
            }
            catch (Exception e) when (e is not OperationCanceledException) { return false; }
        }

        private Input? Fail(string file, string code, string message)
        {
            _issues.Add(new(file, new(IssueLevel.Error, code, message)));
            return null;
        }

        // 서명된 PDF는 고치면 서명이 깨지므로 줄이지 않는다.
        private bool CanShrink(Input input) => input.Kind switch
        {
            FileKind.Pdf => FileDetector.Detect(input.File) is { Signed: false, Encrypted: false },
            FileKind.Jpg => owner._images is not null,
            _ => false,
        };

        /// <summary>0단계는 받은 그대로, 그다음부터 품질을 낮춘다.</summary>
        private SizedFile Make(Input input, int level)
        {
            if (level == 0) return new(input.File, Size(input.File));
            var output = NewFile(OutputFormatInfo.Extension(input.Kind == FileKind.Pdf ? OutputFormat.Pdf : OutputFormat.Jpg));
            if (input.Kind == FileKind.Pdf) _stepIssues[output] = owner._pdf.Shrink(input.File, output, _steps[level - 1], ct);
            else owner._images!.Save(owner._images.Load(input.File), output, OutputFormat.Jpg, _steps[level - 1]);
            return new(output, Size(output));
        }

        private string Bundle(IReadOnlyList<Input> inputs, IReadOnlyList<SizedFile> files)
        {
            if (request.Mode == BundleMode.OnePdf)
            {
                var output = NewFile("pdf");
                var pages = files.SelectMany(f => Enumerable.Range(0, owner._pdf.GetInfo(f.Path).PageCount).Select(p => new PdfPageRef(f.Path, p))).ToArray();
                owner._pdf.Assemble(pages, output);
                if (owner._pdf.GetInfo(output).PageCount != pages.Length) throw new PublishException("묶은 PDF의 쪽수가 맞지 않아 저장하지 않았습니다.");
                return output;
            }
            var zipped = NewFile("zip");
            using (var zip = ZipFile.Open(zipped, ZipArchiveMode.Create))
                foreach (var (file, name) in files.Zip(Names(inputs, files))) zip.CreateEntryFromFile(file.Path, name, CompressionLevel.Optimal);
            return zipped;
        }

        private string[] Names(IReadOnlyList<Input> inputs, IReadOnlyList<SizedFile> files)
        {
            var rule = new NamingRule(request.Profile.NameTemplate);
            var used = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            return [.. inputs.Select((input, i) =>
            {
                var extension = Path.GetExtension(files[i].Path).TrimStart('.');
                var name = rule.Build(input.Source, extension, DateTime.Now, i + 1);
                for (var n = 2; !used.Add(name); n++) name = $"{Path.GetFileNameWithoutExtension(rule.Build(input.Source, extension, DateTime.Now, i + 1))} ({n}).{extension}";
                return name;
            })];
        }

        private SubmissionPlan Finish(IReadOnlyList<Input> inputs, IReadOnlyList<SizedFile> files)
        {
            var folder = work.Sub("out");
            foreach (var (input, file) in inputs.Zip(files))
                if (_stepIssues.GetValueOrDefault(file.Path) is { } step) _issues.AddRange(step.Select(i => new SubmissionIssue(input.Source, i)));

            List<string> ready;
            // 받는 조건은 ZIP 안의 파일 하나하나에 대고 본다.
            var checkFolder = request.Mode == BundleMode.Zip ? work.Sub("check") : folder;
            if (request.Mode == BundleMode.OnePdf) ready = [Place(Bundle(inputs, files), folder, NamingRule.CleanStem(request.BundleName) + ".pdf")];
            else ready = [.. files.Zip(Names(inputs, files), (f, name) => Place(f.Path, checkFolder, name))];

            _issues.AddRange(SubmissionChecker.Check(ready, request.Profile with { MaxTotalBytes = request.Mode == BundleMode.Zip ? null : request.Profile.MaxTotalBytes }, ReadText));
            if (request.Mode == BundleMode.Zip) ready = [Place(Bundle(inputs, files), folder, NamingRule.CleanStem(request.BundleName) + ".zip")];
            progress?.Report(1);
            var blocked = _issues.Any(i => i.Issue.Level == IssueLevel.Error);
            return new(work, request.Files) { Files = blocked ? [] : ready, TotalBytes = ready.Sum(Size), Issues = _issues };
        }

        private static string Place(string file, string folder, string name)
        {
            var target = Path.Combine(folder, name);
            File.Copy(file, target, overwrite: false);
            return target;
        }

        private string? ReadText(DetectedFile file)
        {
            if (file.Kind != FileKind.Pdf || file.Encrypted) return new SourceTextReader().Read(file)?.Text;
            try
            {
                return string.Join('\n', Enumerable.Range(0, owner._pdf.GetInfo(file.Path).PageCount).Select(p => { ct.ThrowIfCancellationRequested(); return owner._pdf.ExtractText(file.Path, p); }));
            }
            catch (Exception e) when (e is not (OperationCanceledException or OutOfMemoryException)) { return null; }
        }
    }

    private readonly ConversionService _conversion = service;
    private readonly IPdfService _pdf = pdf;
    private readonly IImageService? _images = images;
}
