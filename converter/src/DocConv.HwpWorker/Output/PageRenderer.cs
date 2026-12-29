using System.Text;
using System.Xml.Linq;
using DocConv.HwpWorker.Engine;
using DocConv.HwpWorker.Svg;
using DocConv.HwpWorker.Typefaces;
using SkiaSharp;

namespace DocConv.HwpWorker.Output;

/// <summary>문서의 쪽을 PDF나 그림으로 그린다.</summary>
internal sealed class PageRenderer(RhwpDocument document, FontBook fonts, Job job, Action<int, int> report)
{
    const float CssDpi = 96, PointDpi = 72;
    /// <summary>한 쪽 그림의 픽셀 한도(A0 200dpi가 약 6,200만)</summary>
    const long MaxPixels = 150_000_000;
    /// <summary>이만큼까지는 읽은 쪽을 기억해 두 번 그릴 때 다시 만들지 않는다.</summary>
    const long MaxRemembered = 16_000_000;

    readonly SvgPainter painter = new(fonts);
    readonly int[] pages = Choose(job.Pages, document.PageCount);
    readonly Dictionary<int, XElement> remembered = [];
    long rememberedSize;

    static int[] Choose(int[]? wanted, int count)
    {
        if (wanted is null) return [.. Enumerable.Range(0, count)];
        if (wanted.Length == 0 || wanted.Any(p => p < 1 || p > count)) throw new HwpException("bad-pages", $"쪽 번호가 맞지 않습니다. 이 문서는 {count}쪽입니다.");
        return [.. wanted.Select(p => p - 1)];
    }

    XElement Page(int index)
    {
        if (remembered.TryGetValue(index, out var known)) return known;
        var text = document.RenderSvg(index);
        using var reader = new StringReader(text);
        var svg = SvgPainter.Parse(reader);
        if (SvgPainter.PageSize(svg) is not { Width: > 0, Height: > 0 }) throw new HwpException("bad-page-size", $"{index + 1}쪽의 용지 크기를 알 수 없습니다.");
        if (rememberedSize + text.Length <= MaxRemembered)
        {
            rememberedSize += text.Length;
            remembered[index] = svg;
        }
        return svg;
    }

    public IReadOnlyList<string> WritePdf()
    {
        var total = pages.Length * 2;
        // 첫 바퀴는 쓰인 글자를 모으기만 한다. 글꼴을 줄인 뒤 둘째 바퀴에서 그린다.
        painter.TextOnly = true;
        using (var nothing = new SKNoDrawCanvas(1, 1))
            for (var i = 0; i < pages.Length; i++)
            {
                painter.Draw(nothing, Page(pages[i]));
                report(i + 1, total);
            }
        painter.TextOnly = false;
        painter.KeepHiddenText = true;
        fonts.Shrink();

        var path = Path.Combine(job.OutDir, "out.pdf");
        using (var file = File.Create(path))
        {
            // 문서 이름과 만든 사람은 적지 않는다. 그림은 다시 압축하지 않는다(101 = 무손실).
            var about = new SKDocumentPdfMetadata { Producer = "서류 변환", Creation = DateTime.Now, Modified = DateTime.Now, EncodingQuality = 101, RasterDpi = 300 };
            using var pdf = SKDocument.CreatePdf(file, about) ?? throw new HwpException("render-error", "PDF를 만들지 못했습니다.");
            for (var i = 0; i < pages.Length; i++)
            {
                var svg = Page(pages[i]);
                var size = SvgPainter.PageSize(svg);
                var canvas = pdf.BeginPage(size.Width * PointDpi / CssDpi, size.Height * PointDpi / CssDpi);
                canvas.Scale(PointDpi / CssDpi);
                painter.Draw(canvas, svg);
                pdf.EndPage();
                report(pages.Length + i + 1, total);
            }
            pdf.Close();
        }
        return [path];
    }

    public IReadOnlyList<string> WriteImages()
    {
        var digits = Math.Max(3, pages.Max(p => p + 1).ToString().Length);
        List<string> files = [];
        for (var i = 0; i < pages.Length; i++)
        {
            var svg = Page(pages[i]);
            remembered.Clear();
            rememberedSize = 0;
            var path = Path.Combine(job.OutDir, $"page-{(pages[i] + 1).ToString("D" + digits)}.{job.Target}");
            WriteImage(svg, path, pages[i]);
            files.Add(path);
            report(i + 1, pages.Length);
        }
        return files;
    }

    void WriteImage(XElement svg, string path, int index)
    {
        var size = SvgPainter.PageSize(svg);
        var scale = Math.Clamp(job.Dpi, 36, 1200) / CssDpi;
        if (job.MaxLongSide is > 0 and var limit) scale = Math.Min(scale, limit / Math.Max(size.Width, size.Height));
        int width = Math.Max(1, (int)MathF.Round(size.Width * scale)), height = Math.Max(1, (int)MathF.Round(size.Height * scale));
        if ((long)width * height > MaxPixels) throw new HwpException("image-too-large", $"{index + 1}쪽이 너무 큰 그림이 됩니다. 해상도를 낮춰 주세요.");

        using var bitmap = new SKBitmap(new SKImageInfo(width, height, SKColorType.Bgra8888, SKAlphaType.Opaque, SKColorSpace.CreateSrgb()));
        using (var canvas = new SKCanvas(bitmap))
        {
            canvas.Clear(SKColors.White);
            canvas.Scale(scale);
            painter.Draw(canvas, svg);
        }
        ImageFile.Write(bitmap, path, job, scale * CssDpi);
    }

    public IReadOnlyList<string> MissingGlyphs() => [.. painter.MissingGlyphs.Select(c => $"U+{c:X4}")];

    public IEnumerable<WorkerWarning> Warnings()
    {
        if (painter.BrokenImages > 0) yield return new("image-skipped", $"읽을 수 없는 그림 {painter.BrokenImages}개가 빠졌습니다.");
        if (painter.Unsupported.Count > 0) yield return new("drawing-skipped", "그리지 못한 효과나 도형이 있습니다. 결과를 원본과 비교해 주세요.");
    }
}
