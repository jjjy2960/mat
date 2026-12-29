using DocConv.Core;
using ImageMagick;
using PointD = DocConv.Core.PointD;

namespace DocConv.Imaging.Tests;

public sealed class MarkTests : IDisposable
{
    readonly TempFolder _temp = new();
    readonly PageEditor _editor = new();
    public void Dispose() => _temp.Dispose();

    static (int Left, int Top, int Right, int Bottom) Bounds(RasterImage image, Func<(int R, int G, int B), bool> on)
    {
        var (l, t, r, b) = (int.MaxValue, int.MaxValue, -1, -1);
        for (var y = 0; y < image.Height; y++)
            for (var x = 0; x < image.Width; x++)
                if (on(image.At(x, y))) (l, t, r, b) = (Math.Min(l, x), Math.Min(t, y), Math.Max(r, x), Math.Max(b, y));
        return (l, t, r, b);
    }

    [Fact]
    public void Korean_text_is_drawn_where_asked()
    {
        var page = Samples.Page(1000, 700);
        RasterImage With(string text) => _editor.Render(page, new PageEdits { Marks = [new TextMark(new PointD(0.2, 0.3), text, 0.05, "#C81E1E")] });
        var box = Bounds(With("위치 확인"), c => c.G < 200);
        Assert.InRange(box.Left, 200, 215);
        Assert.InRange(box.Top, 210, 225);
        Assert.InRange(box.Bottom - box.Top, 22, 45);
        Assert.InRange(box.Right - box.Left, 100, 170);
        Assert.NotEqual(With("가").Bgr, With("나").Bgr); // 없는 글자의 네모가 아니다
        Assert.True(Bounds(With("한 줄\n두 줄"), c => c.G < 200).Bottom > box.Bottom + 25);
        Assert.Equal(page.Bgr, With("  ").Bgr);
    }

    [Theory]
    [InlineData("@비밀.txt"), InlineData("100%% 완료 %f"), InlineData("'따옴표\" \\ 끝")]
    public void Special_characters_are_only_text(string text)
    {
        var result = _editor.Render(Samples.Page(600, 300), new PageEdits { Marks = [new TextMark(new PointD(0.1, 0.1), text, 0.1, "#000000")] });
        Assert.True(result.Darkest(60, 30, 200, 40) < 60);
    }

    [Fact]
    public void Text_outside_the_page_is_cut_without_error() =>
        _editor.Render(Samples.Page(200, 100), new PageEdits { Marks = [new TextMark(new PointD(0.95, 0.95), "밖으로 나가는 긴 글", 0.2, "#000000"), new TextMark(new PointD(-0.1, -0.1), "가", 0.3, "#000000")] });

    [Fact]
    public void Arrow_and_box_use_the_long_side_for_thickness()
    {
        var result = _editor.Render(Samples.Page(1000, 600), new PageEdits
        {
            Marks = [new ArrowMark(new PointD(0.1, 0.5), new PointD(0.4, 0.5), 0.004, "#0000FF"), new BoxMark(new RectD(0.5, 0.2, 0.3, 0.4), 0.004, "#FF0000")],
        });
        var arrow = Bounds(result, c => c.R < 120);
        Assert.InRange(arrow.Left, 95, 102);
        Assert.InRange(arrow.Right, 396, 401);
        Assert.InRange(arrow.Bottom - arrow.Top, 12, 26); // 화살촉
        Assert.Equal((255, 0, 0), result.At(650, 120));
        Assert.Equal((255, 255, 255), result.At(650, 240));
    }

    [Fact]
    public void Stamp_keeps_ratio_and_transparency()
    {
        using (var stamp = new MagickImage(MagickColors.Transparent, 200, 100))
        {
            using var ink = new MagickImage(MagickColor.FromRgb(200, 30, 30), 100, 100);
            stamp.Composite(ink, 0, 0, CompositeOperator.Over);
            stamp.Write(_temp["내 도장.png"], MagickFormat.Png);
        }
        var page = Samples.Page(400, 400, 220, 220, 220);
        var result = _editor.Render(page, new PageEdits { Marks = [new ImageMark(new RectD(0.25, 0.25, 0.5, 0.5), _temp["내 도장.png"])] });
        Assert.Equal((200, 30, 30), result.At(150, 200));
        Assert.Equal((220, 220, 220), result.At(250, 200)); // 투명한 절반
        Assert.Equal((220, 220, 220), result.At(150, 120)); // 비율을 지켜 남은 위쪽
    }

    [Fact]
    public void Stamp_scanned_on_white_does_not_cover_text()
    {
        using (var stamp = Samples.Page(100, 100).Fill(30, 30, 40, 40, Samples.Red).ToMagick()) stamp.Write(_temp["스캔 도장.jpg"], MagickFormat.Jpeg);
        var page = Samples.Page(400, 400).Fill(100, 110, 200, 4, (0, 0, 0));
        var result = _editor.Render(page, new PageEdits { Marks = [new ImageMark(new RectD(0.25, 0.25, 0.5, 0.5), _temp["스캔 도장.jpg"])] });
        Assert.True(result.At(150, 111).R < 10);
        Assert.True(result.At(200, 200).G < 60);
        Assert.Equal("stamp-missing", Assert.Throws<ImagingException>(() => _editor.Render(page, new PageEdits { Marks = [new ImageMark(new RectD(0, 0, 1, 1), _temp["없음.png"])] })).Code);
    }

    [Fact]
    public void Page_number_and_date()
    {
        Assert.Equal("3 / 12 (2026. 1. 5.)", PageNumberDrawer.Text("{n} / {N} ({date})", 3, 12, new DateTime(2026, 1, 5)));
        var page = Samples.Page(700, 1000);
        RasterImage At(NumberPosition where, int n) => _editor.Render(page, new PageEdits { Number = new PageNumberEdit("- {n} -", where) }, n, 9);
        var center = Bounds(At(NumberPosition.BottomCenter, 1), c => c.R < 128);
        Assert.Equal(350, (center.Left + center.Right) / 2.0, 4.0);
        Assert.InRange(center.Bottom, 955, 980);
        Assert.InRange(Bounds(At(NumberPosition.BottomRight, 1), c => c.R < 128).Right, 660, 680);
        Assert.InRange(Bounds(At(NumberPosition.TopRight, 1), c => c.R < 128).Top, 20, 40);
        Assert.NotEqual(At(NumberPosition.BottomCenter, 1).Bgr, At(NumberPosition.BottomCenter, 2).Bgr);
    }

    [Fact]
    public void Layout_centers_without_resampling()
    {
        var page = Samples.Drawing();
        var result = _editor.Render(page, new PageEdits { Layout = new LayoutEdit(new SizeMm(297, 210), 15) });
        Assert.Equal(297.0 / 210, (double)result.Width / result.Height, 0.003);
        Assert.Equal(result.Width / 297.0 * 25.4, result.Dpi, 0.5);
        var (left, top) = ((result.Width - page.Width) / 2, (result.Height - page.Height) / 2);
        Assert.True(Math.Min(left, top) >= 15 * result.Dpi / 25.4 - 1);
        for (var x = 0; x < page.Width; x += 7) Assert.Equal(page.At(x, 141), result.At(x + left, 141 + top));
        Assert.Equal((255, 255, 255), result.At(3, 3));
    }

    [Fact]
    public void Masks_leave_no_trace_and_come_last()
    {
        var page = Samples.Drawing();
        var area = new RectD(0.1003, 0.1007, 0.3001, 0.2003);
        var edits = new PageEdits
        {
            Marks = [new TextMark(new PointD(0.12, 0.12), "주민등록번호", 0.05, "#0000FF")], Number = new PageNumberEdit("{n}", NumberPosition.BottomCenter),
            Tone = new ToneEdit { Brightness = 30 }, Layout = new LayoutEdit(new SizeMm(297, 210), 10), Masks = [new MaskArea(area), new MaskArea(new RectD(0.7, 0.1, 0.2, 0.2), true)],
        };
        var result = _editor.Render(page, edits);
        var (left, top) = ((result.Width - page.Width) / 2, (result.Height - page.Height) / 2);
        for (var y = (int)(area.Y * page.Height); y < (area.Y + area.Height) * page.Height; y++)
            for (var x = (int)(area.X * page.Width); x < (area.X + area.Width) * page.Width; x++) Assert.Equal((0, 0, 0), result.At(x + left, y + top));
        Assert.Equal((255, 255, 255), result.At(left + 900, top + 120));

        var place = PageEditor.MaskAreasInResult(page, edits)[0];
        Assert.Equal((0, 0, 0), result.At((int)Math.Round(place.X * result.Width), (int)Math.Round(place.Y * result.Height)));
        Assert.Equal((0, 0, 0), result.At((int)Math.Round((place.X + place.Width) * result.Width) - 1, (int)Math.Round((place.Y + place.Height) * result.Height) - 1));
    }

    [Fact]
    public void Backwards_or_outside_mask_still_covers()
    {
        var result = _editor.Render(Samples.Page(100, 100), new PageEdits { Masks = [new MaskArea(new RectD(0.5, 0.5, -0.4, -0.4)), new MaskArea(new RectD(0.9, 0.9, 5, 5))] });
        Assert.Equal((0, 0, 0), result.At(20, 20));
        Assert.Equal((0, 0, 0), result.At(99, 99));
        Assert.Throws<ImagingException>(() => _editor.Render(Samples.Page(10, 10), new PageEdits { Masks = [new MaskArea(new RectD(double.NaN, 0, 1, 1))] }));
    }

    [Fact]
    public void Font_falls_back_in_the_documented_order()
    {
        Assert.Equal(FontStore.BundledName, Path.GetFileName(FontStore.Find()));
        var folder = _temp.New("글꼴 폴더");
        Assert.Equal("font-missing", Assert.Throws<ImagingException>(() => FontStore.Find(folder, [])).Code);
        File.WriteAllText(_temp["맑은.ttf"], "");
        Assert.Equal(_temp["맑은.ttf"], FontStore.Find(folder, [_temp["없음.ttf"], _temp["맑은.ttf"]]));
        File.WriteAllText(Path.Combine(folder, "다른.ttf"), "");
        Assert.EndsWith("다른.ttf", FontStore.Find(folder, [_temp["맑은.ttf"]]), StringComparison.Ordinal);
    }
}
