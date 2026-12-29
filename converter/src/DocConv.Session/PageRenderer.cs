using DocConv.Core;

namespace DocConv.Session;

/// <summary>편집기가 하지 않은 보정(도장이 든 얼룩 등)을 알림으로 돌려주는 그리기</summary>
public delegate RasterImage RenderWithIssues(RasterImage source, PageEdits edits, int number, int count, IList<Issue> issues);

/// <summary>쪽을 읽고 편집을 적용한다. 이미지와 PDF 쪽을 같은 방식으로 다룬다. 여러 스레드에서 불러도 된다.</summary>
public sealed class PageRenderer(IImageService images, IPdfService pdf, IPageEditor editor, RenderWithIssues? renderWithIssues = null)
{
    public const int PreviewLongSide = 2000;
    /// <summary>글자·선으로 된 PDF 쪽을 그림으로 바꿀 때의 dpi</summary>
    public const double PdfDpi = 300;
    const int CacheSize = 6;
    const double MaxPixels = 120e6;

    readonly object gate = new();
    readonly LinkedList<((string Path, int Page, bool Full) Key, RasterImage Image)> cache = new();
    readonly Dictionary<string, bool> pdfFiles = new(StringComparer.OrdinalIgnoreCase);

    public IPageEditor Editor => editor;

    public bool IsPdf(string path)
    {
        lock (gate)
            if (pdfFiles.TryGetValue(path, out bool known)) return known;
        Span<byte> head = stackalloc byte[1024];
        using var f = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
        int n = f.ReadAtLeast(head, head.Length, throwOnEndOfStream: false);
        bool isPdf = head[..n].IndexOf("%PDF-"u8) >= 0;
        lock (gate) pdfFiles[path] = isPdf;
        return isPdf;
    }

    public IReadOnlyList<EditPage> OpenPages(string path)
    {
        int count = IsPdf(path) ? pdf.GetInfo(path).PageCount : images.GetPageCount(path);
        return [.. Enumerable.Range(0, count).Select(i => new EditPage(path, i, new()))];
    }

    public RasterImage Load(EditPage page, bool full)
    {
        var key = (page.SourcePath, page.SourcePage, full);
        lock (gate)
            for (var n = cache.First; n is not null; n = n.Next)
                if (n.Value.Key == key)
                {
                    cache.Remove(n);
                    cache.AddFirst(n);
                    return n.Value.Image;
                }

        var image = IsPdf(page.SourcePath)
            ? pdf.RenderPage(page.SourcePath, page.SourcePage, PdfRenderDpi(page, full))
            : images.Load(page.SourcePath, page.SourcePage, full ? null : PreviewLongSide);

        lock (gate)
        {
            // 원본 크기는 수백 MB가 될 수 있어 하나만 남긴다
            for (var n = cache.First; n is not null;)
            {
                var next = n.Next;
                if (full && n.Value.Key.Full) cache.Remove(n);
                n = next;
            }
            cache.AddFirst((key, image));
            if (cache.Count > CacheSize) cache.RemoveLast();
        }
        return image;
    }

    /// <summary>쪽 목록에 보일 작은 그림. 캐시에 넣지 않아 편집 중인 큰 그림을 밀어내지 않는다.</summary>
    public RasterImage Thumbnail(EditPage page, int longSide, int number, int count)
    {
        RasterImage small;
        if (IsPdf(page.SourcePath))
        {
            var size = pdf.GetInfo(page.SourcePath).PageSizes[page.SourcePage];
            small = pdf.RenderPage(page.SourcePath, page.SourcePage, longSide * 25.4 / Math.Max(size.Width, size.Height));
        }
        else small = images.Load(page.SourcePath, page.SourcePage, longSide);
        return editor.Render(small, CoordinateMap.ForRender(page.Edits), number, count);
    }

    double PdfRenderDpi(EditPage page, bool full)
    {
        var size = pdf.GetInfo(page.SourcePath).PageSizes[page.SourcePage];
        double w = size.Width / 25.4, h = size.Height / 25.4;
        return full
            ? Math.Min(PdfDpi, Math.Sqrt(MaxPixels / (w * h)))
            : Math.Min(PdfDpi, PreviewLongSide / Math.Max(w, h));
    }

    /// <summary>모양만 바로잡은 화면("고치기 전"). 표시·가리기 좌표의 기준이다.</summary>
    public RasterImage Before(EditPage page, bool full) =>
        editor.RenderGeometry(Load(page, full), Shape(page.Edits));

    public RasterImage After(EditPage page, bool full, int number, int count, bool withLayout = true, IList<Issue>? issues = null)
    {
        var edits = CoordinateMap.ForRender(page.Edits);
        if (!withLayout) edits = edits with { Layout = null };
        return issues is not null && renderWithIssues is not null
            ? renderWithIssues(Load(page, full), edits, number, count, issues)
            : editor.Render(Load(page, full), edits, number, count);
    }

    /// <summary>자르기를 고르는 화면: 자르기 전까지만 적용</summary>
    public RasterImage Uncropped(EditPage page, bool full) =>
        editor.RenderGeometry(Load(page, full), Shape(page.Edits) with { Crop = null });

    /// <summary>끈 모양 바로잡기는 적용하지 않는다.</summary>
    static GeometryEdit Shape(PageEdits e) => e.Disabled.Contains(EditSummary.Geometry) ? new() : e.Geometry;
}
