using DocConv.Core;

namespace DocConv.Imaging;

/// <summary>
/// 편집 목록을 픽셀로 그린다. 순서는 고정: 모서리·회전·자르기 → 배경 정리 → 얼룩 → 색조 → 표시 → 쪽 번호 → 용지 → 가리기.
/// 원본 배열은 바꾸지 않는다. 여러 스레드에서 함께 써도 된다.
/// </summary>
public sealed class PageEditor(TimeProvider? clock = null) : IPageEditor
{
    readonly TimeProvider _clock = clock ?? TimeProvider.System;

    public RasterImage Render(RasterImage source, PageEdits edits, int pageNumber = 1, int pageCount = 1) => Render(source, edits, pageNumber, pageCount, null);

    /// <param name="issues">하지 않은 편집(빨간 잉크 위의 얼룩, 밝은 도면 뒤집기 등)과 확인할 일을 담는다. 화면은 이쪽을 쓴다.</param>
    public RasterImage Render(RasterImage source, PageEdits edits, int pageNumber, int pageCount, IList<Issue>? issues, CancellationToken ct = default)
    {
        bool On(string name) => !edits.Disabled.Contains(name, StringComparer.Ordinal);

        var image = On("geometry") ? GeometryRenderer.Render(source, edits.Geometry) : source;
        ct.ThrowIfCancellationRequested();
        if (edits.Clean is { } clean && On("clean")) image = BackgroundCleaner.Clean(image, clean, issues);
        ct.ThrowIfCancellationRequested();
        if (edits.Stains.Count > 0 && On("stains")) image = StainFiller.Fill(image, edits.Stains, issues);
        if (edits.Tone is { } tone && On("tone")) image = ToneAdjuster.Apply(image, tone);
        ct.ThrowIfCancellationRequested();
        image = Draw(image, edits, On("marks"), On("number"), pageNumber, pageCount);

        var layout = edits.Layout is { } l && On("layout") ? PageLayout.Create(image.Width, image.Height, l) : null;
        var (width, height) = (image.Width, image.Height);
        if (layout is not null) image = layout.Place(image);
        if (edits.Masks.Count > 0 && On("masks")) image = Mask(image, edits.Masks, width, height, layout);
        // 원본을 그대로 돌려주면 받은 쪽에서 고칠 때 원본까지 바뀐다.
        return ReferenceEquals(image.Bgr, source.Bgr) ? new RasterImage(image.Width, image.Height, (byte[])image.Bgr.Clone(), image.Dpi) : image;
    }

    public RasterImage RenderGeometry(RasterImage source, GeometryEdit geometry) => GeometryRenderer.Render(source, geometry);

    public CornerSuggestion? SuggestCorners(RasterImage source) => CornerFinder.Suggest(source);

    public double? SuggestStraighten(RasterImage image) => StraightenFinder.Suggest(image);

    public bool LooksBlank(RasterImage image) => BlankFinder.LooksBlank(image);

    /// <summary>
    /// 가린 자리가 최종 결과에서 차지하는 네모(0~1). 용지에 놓으면 자리가 옮겨지므로 저장 후 유출 검사(RedactedArea)에는 이 값을 쓴다.
    /// </summary>
    public static IReadOnlyList<RectD> MaskAreasInResult(RasterImage source, PageEdits edits)
    {
        bool On(string name) => !edits.Disabled.Contains(name, StringComparer.Ordinal);
        if (edits.Masks.Count == 0 || !On("masks")) return [];
        var (width, height) = (source.Width, source.Height);
        if (On("geometry")) (width, height) = GeometryPlan.Create(source, edits.Geometry) is var plan ? (plan.Width, plan.Height) : default;
        var layout = edits.Layout is { } l && On("layout") ? PageLayout.Create(width, height, l) : new PageLayout(width, height, 0, 0, 0);
        return [.. edits.Masks.Select(m => PixelBox.From(m.Area, width, height)).Where(b => !b.IsEmpty).Select(b => new RectD(
            (double)(b.Left + layout.Left) / layout.Width, (double)(b.Top + layout.Top) / layout.Height, (double)b.Width / layout.Width, (double)b.Height / layout.Height))];
    }

    RasterImage Draw(RasterImage image, PageEdits edits, bool marks, bool number, int page, int count)
    {
        var numbering = number ? edits.Number : null;
        if (numbering is null && (!marks || edits.Marks.Count == 0)) return image;
        var bgr = (byte[])image.Bgr.Clone();
        if (marks)
            foreach (var mark in edits.Marks)
                switch (mark)
                {
                    case TextMark t:
                        TextDrawer.Draw(image, bgr, t.Text, Math.Max(4, t.HeightRatio * image.Height), t.Color, (int)Math.Round(t.At.X * image.Width), (int)Math.Round(t.At.Y * image.Height));
                        break;
                    case ArrowMark a: ShapeDrawer.Arrow(image, bgr, a); break;
                    case BoxMark b: ShapeDrawer.Box(image, bgr, b); break;
                    case ImageMark i: StampDrawer.Draw(image, bgr, i); break;
                }
        if (numbering is not null) PageNumberDrawer.Draw(image, bgr, numbering, page, count, _clock.GetLocalNow().DateTime);
        return new RasterImage(image.Width, image.Height, bgr, image.Dpi);
    }

    /// <summary>불투명한 단색으로 덮는다. 섞기·흐림을 쓰지 않아 아래 픽셀이 조금도 남지 않는다.</summary>
    static RasterImage Mask(RasterImage image, IReadOnlyList<MaskArea> masks, int width, int height, PageLayout? layout)
    {
        var bgr = (byte[])image.Bgr.Clone();
        foreach (var mask in masks)
        {
            var box = PixelBox.From(mask.Area, width, height);
            for (var y = box.Top; y < box.Bottom; y++)
                Array.Fill(bgr, mask.White ? (byte)255 : (byte)0, ((y + (layout?.Top ?? 0)) * image.Width + box.Left + (layout?.Left ?? 0)) * 3, box.Width * 3);
        }
        return new RasterImage(image.Width, image.Height, bgr, image.Dpi);
    }
}
