using DocConv.Core;
using ImageMagick;

namespace DocConv.Imaging;

/// <summary>이미지 → 이미지. 여러 쪽·움직이는 이미지는 모든 장을 바꾼다. PDF는 Pdf 모듈이 만든다. OpenCV 없이 동작한다.</summary>
public sealed class ImageConverter : IConverter
{
    /// <summary>쪽을 GIF로 넘길 때 한 장을 보여 주는 시간(1/100초)</summary>
    const uint PageDelay = 200;

    public string Id => "imaging";
    public string DisplayName => "이미지 변환";
    public int Priority => 10;
    public bool IsAvailable => true;

    public bool CanConvert(DetectedFile source, OutputFormat target) =>
        source.RefusalReason is null && ImageFormats.FromKind(source.Kind) is not null && ImageFormats.CanWrite(target);

    public Task<EngineResult> ConvertAsync(ConvertRequest request, IProgress<double>? progress, CancellationToken ct) =>
        Task.Run(() => Convert(request, progress, ct), ct);

    EngineResult Convert(ConvertRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        var issues = new List<Issue>();
        try
        {
            if (!CanConvert(request.Source, request.Target))
                return EngineResult.Fail(DisplayName, "unsupported", "이 형식으로는 바꿀 수 없습니다.");
            using var reader = new ImageReader(request.Source.Path, request.Source.Kind, issues);
            var files = new Job(request, reader, issues, progress, ct).Run();
            return new EngineResult(true, files, DisplayName, issues);
        }
        catch (ImagingException e)
        {
            return new EngineResult(false, [], DisplayName, [.. issues, new Issue(IssueLevel.Error, e.Code, e.Message)]);
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException)
        {
            return new EngineResult(false, [], DisplayName, [.. issues, new Issue(IssueLevel.Error, "io", "파일을 읽거나 쓰지 못했습니다. 다른 프로그램에서 열려 있는지, 저장 공간이 있는지 확인해 주세요.")]);
        }
    }

    sealed record Job(ConvertRequest Request, ImageReader Reader, List<Issue> Issues, IProgress<double>? Progress, CancellationToken Ct)
    {
        ConvertOptions Options => Request.Options;

        ReadOptions Reading => new()
        {
            AutoOrient = Options.AutoOrient, StripMetadata = Options.StripMetadata, MaxLongSide = Options.MaxLongSide, VectorDpi = Options.RenderDpi,
        };

        public IReadOnlyList<string> Run()
        {
            Explain();
            var pages = Reader.PageCount;
            var together = pages > 1 && !Options.SplitPages &&
                (ImageEncoder.HoldsPages(Request.Target) || Reader.IsAnimation && ImageEncoder.CanAnimate(Request.Target));
            if (together) return [WriteTogether()];

            if (pages > 1) Issues.Add(new Issue(IssueLevel.Info, "pages-split", $"{pages}장을 파일 {pages}개로 나눴습니다."));
            return Reader.IsAnimation ? WriteFrames() : WritePages();
        }

        void Explain()
        {
            if (Options.Color == ColorMode.BlackWhite)
                Issues.Add(new Issue(IssueLevel.Info, "black-white", "흑백으로 바꿔 빨간 직인과 파란 서명도 검게 보입니다."));
            if (Request.Source.Kind == FileKind.Psd)
                Issues.Add(new Issue(IssueLevel.Info, "psd-merged", "포토샵 파일은 합쳐진 그림만 바꿉니다."));
        }

        string WriteTogether()
        {
            using var all = Reader.ReadAll(Reading, Ct);
            Progress?.Report(0.5);
            if (!Reader.IsAnimation && Request.Target == OutputFormat.Gif)
                foreach (var page in all) (page.AnimationDelay, page.AnimationTicksPerSecond) = (PageDelay, 100);
            var path = Name(null);
            ImageOutput.WriteMany(all, path, Request.Target, Options, Ct);
            Progress?.Report(1);
            return path;
        }

        List<string> WriteFrames()
        {
            using var all = Reader.ReadAll(Reading, Ct);
            var files = new List<string>();
            foreach (var image in all) files.Add(WriteNumbered((MagickImage)image, files.Count));
            return files;
        }

        List<string> WritePages()
        {
            var files = new List<string>();
            for (var i = 0; i < Reader.PageCount; i++)
            {
                using var image = Reader.Read(i, Reading, Ct);
                files.Add(WriteNumbered(image, i));
            }
            return files;
        }

        string WriteNumbered(MagickImage image, int index)
        {
            Ct.ThrowIfCancellationRequested();
            var path = Name(Reader.PageCount > 1 ? index + 1 : null);
            ImageOutput.WriteOne(image, path, Request.Target, Options, Ct);
            Progress?.Report((index + 1.0) / Reader.PageCount);
            return path;
        }

        string Name(int? number) => Path.Combine(Request.WorkDir, $"result{(number is { } n ? $"_{n:000}" : "")}{ImageFormats.Extension(Request.Target)}");
    }
}
