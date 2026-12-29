using DocConv.Core;

namespace DocConv.Imaging.Tests;

public sealed class GeometryTests
{
    readonly PageEditor _editor = new();
    static readonly SizeMm A3 = new(420, 297);

    [Fact]
    public void Quarter_turns_and_crop_copy_pixels_exactly()
    {
        var page = Samples.Page(60, 40, dpi: 200).Fill(5, 5, 10, 6, Samples.Red);
        var turned = _editor.RenderGeometry(page, new GeometryEdit { QuarterTurns = 1 });
        Assert.Equal((40, 60, 200.0), (turned.Width, turned.Height, turned.Dpi));
        Assert.Equal((200, 30, 30), turned.At(39 - 5, 5));
        Assert.Equal((255, 255, 255), turned.At(5, 5));
        var back = _editor.RenderGeometry(turned, new GeometryEdit { QuarterTurns = 3 });
        Assert.Equal(page.Bgr, back.Bgr);
        var cut = _editor.RenderGeometry(page, new GeometryEdit { Crop = new RectD(5 / 60.0, 5 / 40.0, 10 / 60.0, 6 / 40.0) });
        Assert.Equal((10, 6), (cut.Width, cut.Height));
        Assert.All(Enumerable.Range(0, 60), i => Assert.Equal((200, 30, 30), cut.At(i % 10, i / 10)));
    }

    [Fact]
    public void Angle_keeps_the_whole_page()
    {
        var page = Samples.Drawing();
        var turned = _editor.RenderGeometry(page, new GeometryEdit { Angle = 5 });
        Assert.True(turned.Width > page.Width && turned.Height > page.Height);
        Assert.True(turned.Mean(0, 0, 20, 20).Light() > 250); // 바깥은 종이색
        Assert.Equal(-5, _editor.SuggestStraighten(turned)!.Value, 0.15);
    }

    [Theory]
    [InlineData(-7), InlineData(-1.3), InlineData(0), InlineData(0.6), InlineData(4)]
    public void Straighten_finds_the_applied_angle(double angle)
    {
        var turned = _editor.RenderGeometry(Samples.Drawing().Lit(0.8), new GeometryEdit { Angle = angle });
        Assert.Equal(-angle, _editor.SuggestStraighten(turned)!.Value, 0.15);
    }

    [Fact]
    public void Straighten_says_nothing_without_agreement()
    {
        Assert.Null(_editor.SuggestStraighten(Samples.Page(800, 600)));
        var random = new Random(2);
        var bgr = new byte[800 * 600 * 3];
        random.NextBytes(bgr);
        Assert.Null(_editor.SuggestStraighten(new RasterImage(800, 600, bgr)));
    }

    [Fact]
    public void Corners_flatten_the_photo_to_the_true_ratio()
    {
        var (photo, corners) = Samples.Photograph(Samples.Drawing(), (90, 60, 40));
        var found = _editor.SuggestCorners(photo)!;
        Assert.True(found.Confident);
        for (var i = 0; i < 4; i++)
        {
            Assert.Equal(corners[i].X * photo.Width, found.Corners[i].X * photo.Width, 4.0);
            Assert.Equal(corners[i].Y * photo.Height, found.Corners[i].Y * photo.Height, 4.0);
        }
        var flat = _editor.RenderGeometry(photo, new GeometryEdit { Corners = found.Corners, Paper = A3 });
        Assert.Equal(420.0 / 297, (double)flat.Width / flat.Height, 0.005);
        Assert.Equal(flat.Width / (420 / 25.4), flat.Dpi, 1.0);
        Assert.True(flat.Mean(flat.Width * 880 / 1200, flat.Height * 110 / 848, 40, 30).B < 150); // 노란 칸이 제자리에
        Assert.True((long)flat.Width * flat.Height <= (long)photo.Width * photo.Height); // 부풀리지 않는다
    }

    [Fact]
    public void Portrait_paper_size_also_fits_a_landscape_page()
    {
        var (photo, corners) = Samples.Photograph(Samples.Drawing(), (90, 60, 40));
        var flat = _editor.RenderGeometry(photo, new GeometryEdit { Corners = corners, Paper = new SizeMm(297, 420) });
        Assert.True(flat.Width > flat.Height);
    }

    [Fact]
    public void Corners_turn_angle_and_crop_work_together()
    {
        var (photo, corners) = Samples.Photograph(Samples.Drawing(), (90, 60, 40));
        var whole = _editor.RenderGeometry(photo, new GeometryEdit { Corners = corners, Paper = A3, QuarterTurns = 2 });
        var part = _editor.RenderGeometry(photo, new GeometryEdit { Corners = corners, Paper = A3, QuarterTurns = 2, Crop = new RectD(0.25, 0.25, 0.5, 0.5) });
        Assert.Equal(whole.Width / 2.0, part.Width, 1.0);
        var (a, b) = (whole.Mean(whole.Width / 4 + 50, whole.Height / 4 + 50, 100, 100), part.Mean(50, 50, 100, 100));
        Assert.Equal(a.Light(), b.Light(), 3.0);
        Assert.True(whole.Mean(whole.Width * 240 / 1200, whole.Height * 700 / 848, 40, 30).B < 150); // 180° 돌아간 노란 칸
    }

    [Fact]
    public void White_table_or_plain_picture_is_not_confident()
    {
        Assert.False(_editor.SuggestCorners(Samples.Page(900, 700))?.Confident ?? false);
        Assert.False(_editor.SuggestCorners(Samples.Drawing())?.Confident ?? false);
    }

    [Fact]
    public void Broken_values_are_refused_in_korean()
    {
        var page = Samples.Page(100, 80);
        foreach (var bad in new GeometryEdit[]
        {
            new() { Corners = [new(0, 0), new(1, 0), new(1, 1)] },
            new() { Corners = [new(0, 0), new(0, 0), new(0, 0), new(0, 0)] },
            new() { Crop = new RectD(0.5, 0.5, 0, 0) },
            new() { Crop = new RectD(double.NaN, 0, 1, 1) },
        }) Assert.Matches("[가-힣]", Assert.Throws<ImagingException>(() => _editor.RenderGeometry(page, bad)).Message);
    }

    [Fact]
    public void Effective_dpi_warns_when_low()
    {
        Assert.Equal(200, EffectiveDpi.Of(3307, 2339, A3), 1.0);
        Assert.Null(EffectiveDpi.Check(210));
        Assert.Equal("dpi-low", EffectiveDpi.Check(170)!.Code);
        Assert.Equal("dpi-very-low", EffectiveDpi.Check(120)!.Code);
    }
}
