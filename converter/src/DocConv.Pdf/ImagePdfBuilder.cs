using DocConv.Core;
using DocConv.Pdf.Coding;

namespace DocConv.Pdf;

/// <summary>이미지 쪽들 → 새 PDF. 쪽을 하나씩 받아 바로 쓰고, 다 쓴 뒤 다시 열어 확인한다.</summary>
internal sealed class ImagePdfBuilder(IImageService images, ConvertOptions options)
{
    readonly List<Issue> issues = [];
    readonly List<(SizeMm Size, float[]? Print)> written = [];
    readonly List<int> low = [], veryLow = [], assumed = [], blackened = [];

    public IReadOnlyList<Issue> Build(IEnumerable<PdfImagePage> pages, string output, CancellationToken ct) => OutputFile.Create(output, temporary =>
    {
        var encoder = new ImageEncoder(images, Path.GetDirectoryName(temporary)!);
        using (var writer = new ImagePdfWriter(new FileStream(temporary, FileMode.CreateNew, FileAccess.Write, FileShare.None, 1 << 16)))
        {
            foreach (var page in pages)
            {
                ct.ThrowIfCancellationRequested();
                if (page.JpegPath != null) AddJpeg(writer, page.JpegPath, page.PageSize);
                else if (page.Image != null) AddRaster(writer, encoder, page.Image, page.PageSize);
                else throw new PdfException("page-empty", $"{writer.PageCount + 1}쪽에 넣을 이미지가 없습니다.");
            }
            ct.ThrowIfCancellationRequested();
            writer.Finish();
        }
        Verify(temporary, ct);
        Report(new FileInfo(temporary).Length);
        return issues;
    });

    void AddJpeg(ImagePdfWriter writer, string path, SizeMm? pageSize)
    {
        var jpeg = JpegFile.Read(path);
        if (jpeg is not { CanEmbed: true }) throw new PdfException("jpeg-embed", $"{writer.PageCount + 1}쪽의 JPEG 파일이 손상되었거나 PDF에 그대로 넣을 수 없는 방식입니다.");
        var orientation = options.AutoOrient ? jpeg.Orientation : 1;
        var (w, h) = orientation >= 5 ? (jpeg.Height, jpeg.Width) : (jpeg.Width, jpeg.Height);
        var size = SizeOf(writer, w, h, jpeg.Dpi, pageSize);
        var data = options.StripMetadata ? jpeg.WithoutMetadata() : File.ReadAllBytes(path);
        var encoded = new EncodedImage(data, Coding.Coding.Jpeg, jpeg.Width, jpeg.Height, 8, jpeg.Channels);
        writer.AddPage(encoded, size, orientation, jpeg.IsSrgb ? null : jpeg.IccProfile, jpeg is { Channels: 4, HasAdobeMarker: true });
        written.Add((size, null));
    }

    void AddRaster(ImagePdfWriter writer, ImageEncoder encoder, RasterImage image, SizeMm? pageSize)
    {
        var size = SizeOf(writer, image.Width, image.Height, image.Dpi, pageSize);
        image = Raster.LimitLongSide(image, options.MaxLongSide);
        if (options.Content == ContentType.Photo) // 종이(스캔·도면)는 화소를 줄이지 않는다.
            image = Raster.Scale(image, PageSizing.ScaleTo(PageSizing.EffectiveDpi(image.Width, image.Height, size), PageSizing.TargetDpi(options.Quality)));
        if (options.Color == ColorMode.BlackWhite && Raster.HasColorInk(image)) blackened.Add(writer.PageCount + 1);
        writer.AddPage(encoder.Encode(image, options), size);
        // 흑백은 밝기가 크게 바뀌므로 평균색을 견주지 않는다.
        written.Add((size, options.Color == ColorMode.BlackWhite ? null : PageThumbprint.Of(size, image.Width, image.Height, image.Bgr)));
    }

    SizeMm SizeOf(ImagePdfWriter writer, int width, int height, double dpi, SizeMm? given)
    {
        if (given == null && !PageSizing.IsKnown(dpi)) assumed.Add(writer.PageCount + 1);
        var size = given ?? PageSizing.FromPixels(width, height, dpi, options.AssumedDpi);
        if (options.Content == ContentType.Paper)
        {
            var longSide = Math.Max(width, height);
            var actual = PageSizing.EffectiveDpi(width, height, size) * Math.Min(1, (options.MaxLongSide ?? longSide) / (double)longSide);
            if (actual < 149.5) veryLow.Add(writer.PageCount + 1);
            else if (actual < 199.5) low.Add(writer.PageCount + 1);
        }
        return size;
    }

    void Verify(string path, CancellationToken ct)
    {
        using var document = PdfiumDocument.Open(path);
        if (document.PageCount != written.Count) throw Broken();
        for (var i = 0; i < written.Count; i++)
        {
            ct.ThrowIfCancellationRequested();
            var (size, print) = written[i];
            var actual = document.PageSizeMm(i);
            if (Math.Abs(actual.Width - size.Width) > 0.5 || Math.Abs(actual.Height - size.Height) > 0.5) throw Broken();
            if (print != null && !PageThumbprint.Matches(print, PageThumbprint.Of(size, document, i), options.Color)) throw Broken();
        }
    }

    static PdfException Broken() => new("pdf-verify", "만든 PDF가 원본과 달라 저장하지 않았습니다.");

    void Report(long length)
    {
        Add(IssueLevel.Warning, "dpi-very-low", veryLow, "해상도가 150dpi보다 낮아 글자와 선이 읽히지 않을 수 있습니다");
        Add(IssueLevel.Info, "dpi-low", low, "해상도가 200dpi보다 낮습니다");
        Add(IssueLevel.Info, "dpi-assumed", assumed, $"해상도 정보가 없어 {options.AssumedDpi}dpi로 보고 종이 크기를 정했습니다");
        Add(IssueLevel.Warning, "ink-blackened", blackened, "색이 있는 도장이나 선이 검게 바뀌었습니다");
        if (SizeLimit.Check(length, options) is { } over) issues.Add(over);
    }

    void Add(IssueLevel level, string code, List<int> pages, string message)
    {
        if (pages.Count == 0) return;
        var list = pages.Count > 10 ? $"{string.Join(", ", pages.Take(10))} 등 {pages.Count}쪽" : $"{string.Join(", ", pages)}쪽";
        issues.Add(new Issue(level, code, written.Count == 1 ? $"{message}." : $"{message}({list})."));
    }
}
