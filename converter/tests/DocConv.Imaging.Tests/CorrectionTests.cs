using DocConv.Core;

namespace DocConv.Imaging.Tests;

public sealed class CorrectionTests
{
    readonly PageEditor _editor = new();
    static readonly PageEdits Clean = new() { Clean = new CleanEdit() };

    [Theory]
    [InlineData(1.0), InlineData(0.6), InlineData(0.4)]
    public void Cleaning_whitens_paper_but_keeps_every_fill_and_ink(double darkest)
    {
        var result = _editor.Render(Samples.Drawing().Lit(darkest), Clean);
        foreach (var (x, y) in new[] { (60, 60), (500, 700), (1130, 780), (840, 560) }) Assert.True(result.Mean(x, y, 15, 15).Light() > 252);

        // 색칠한 칸: 노랑, 분홍, 하늘, 옅은 회색
        void Near((double R, double G, double B) want, (double R, double G, double B) got, double by)
        {
            Assert.Equal(want.R, got.R, by);
            Assert.Equal(want.G, got.G, by);
            Assert.Equal(want.B, got.B, by);
        }
        Near((255, 245, 120), result.Mean(880, 110, 80, 50), 14);
        Near((252, 226, 226), result.Mean(1020, 110, 80, 50), 14);
        Near((222, 234, 250), result.Mean(880, 220, 80, 50), 14);
        Near((236, 236, 236), result.Mean(1020, 220, 80, 50), 12);
        // 검게 칠한 표제란과 그 안의 흰 글자
        Assert.True(result.Mean(1040, 330, 60, 60).Light() < 30);
        Assert.True(result.Mean(920, 353, 80, 6).Light() > 235);
        // 직인, 파란 펜, 가는 회색 선
        var seal = result.Mean(1010, 641, 70, 4);
        Assert.True(seal.R > 185 && seal.G < 50);
        var pen = result.Mean(870, 431, 200, 1);
        Assert.True(pen.B > pen.R + 100);
        Assert.InRange(result.Mean(870, 450, 200, 1).Light(), 80, 150);
    }

    [Fact]
    public void Strength_zero_changes_nothing_and_source_is_untouched()
    {
        var page = Samples.Drawing().Lit();
        var copy = (byte[])page.Bgr.Clone();
        Assert.Equal(copy, _editor.Render(page, new PageEdits { Clean = new CleanEdit { Strength = 0 } }).Bgr);
        var result = _editor.Render(page, Clean);
        Assert.NotEqual(copy, result.Bgr);
        Assert.Equal(copy, page.Bgr);
        Assert.NotSame(page.Bgr, _editor.Render(page, new PageEdits()).Bgr);
    }

    static RasterImage Blueprint()
    {
        var page = Samples.Page(1000, 700, 45, 80, 150);
        for (var i = 1; i < 10; i++) page.Fill(i * 100, 50, 3, 600, (225, 235, 245)).Fill(50, i * 65, 900, 3, (225, 235, 245));
        return page.Lit(0.7);
    }

    [Fact]
    public void Blueprint_becomes_dark_lines_on_white()
    {
        var issues = new List<Issue>();
        var result = _editor.Render(Blueprint(), new PageEdits { Clean = new CleanEdit { InvertBlueprint = true } }, 1, 1, issues);
        Assert.Empty(issues);
        Assert.True(result.Mean(130, 80, 40, 30).Light() > 245);
        Assert.True(result.Darkest(95, 300, 12, 5) < 60);
        Assert.True(result.Darkest(895, 600, 12, 5) < 60);
    }

    [Fact]
    public void Blueprint_inversion_refuses_a_light_print()
    {
        var issues = new List<Issue>();
        var page = Samples.Drawing().Lit(0.45); // 어둡게 찍혔어도 선이 바탕보다 어두운 도면
        var result = _editor.Render(page, new PageEdits { Clean = new CleanEdit { InvertBlueprint = true } }, 1, 1, issues);
        Assert.Contains(issues, i => i.Code == "blueprint-refused");
        Assert.True(result.Mean(500, 700, 20, 20).Light() > 250);
    }

    [Fact]
    public void Cleaning_a_blueprint_does_not_whiten_it()
    {
        var result = _editor.Render(Blueprint(), Clean);
        Assert.True(result.Mean(130, 80, 40, 30).Light() < 130);
    }

    [Fact]
    public void Stain_is_filled_with_paper_color_and_red_ink_is_refused()
    {
        var page = Samples.Page(600, 400, 240, 235, 220).Fill(100, 100, 80, 60, (170, 120, 70)).Fill(300, 100, 80, 60, Samples.Red);
        var issues = new List<Issue>();
        var result = _editor.Render(page, new PageEdits { Stains = [new RectD(0.15, 0.22, 0.17, 0.2), new RectD(0.48, 0.22, 0.17, 0.2)] }, 1, 1, issues);
        var filled = result.Mean(100, 100, 80, 60);
        Assert.Equal(240, filled.R, 1.0);
        Assert.Equal(220, filled.B, 1.0);
        Assert.Equal((200, 30, 30), result.At(340, 130));
        Assert.Single(issues, i => i.Code == "stain-red-ink");
    }

    [Fact]
    public void Tone_keeps_black_and_white()
    {
        var page = Samples.Page(300, 200).Fill(0, 0, 100, 200, (0, 0, 0)).Fill(100, 0, 100, 200, (128, 128, 128));
        var bright = _editor.Render(page, new PageEdits { Tone = new ToneEdit { Brightness = 50 } });
        Assert.Equal((0, 0, 0), bright.At(50, 100));
        Assert.True(bright.At(150, 100).R > 160);
        Assert.Equal((255, 255, 255), bright.At(250, 100));
        var gray = _editor.Render(Samples.Drawing(), new PageEdits { Tone = new ToneEdit { Color = ColorMode.Gray } });
        Assert.All(Enumerable.Range(0, 1200), x => Assert.Equal(gray.At(x, 700).R, gray.At(x, 700).B));
        var sharp = _editor.Render(Samples.Drawing(), new PageEdits { Tone = new ToneEdit { Sharpen = 60 } });
        Assert.True(sharp.At(500, 450 + 0).R is >= 0 and <= 255);
        Assert.True(sharp.At(900, 450).R < Samples.Drawing().At(900, 450).R);
    }

    [Fact]
    public void Black_white_survives_a_deep_shadow_and_keeps_solid_blocks()
    {
        var result = _editor.Render(Samples.Drawing().Lit(0.35), new PageEdits { Tone = new ToneEdit { Color = ColorMode.BlackWhite } });
        Assert.All(result.Bgr, v => Assert.True(v is 0 or 255));
        Assert.True(result.Mean(1040, 330, 60, 60).Light() < 3);
        Assert.True(result.Mean(500, 700, 200, 60).Light() > 252);
        Assert.True(result.Mean(860, 90, 260, 200).Light() > 245); // 옅은 칠은 테두리도 남기지 않는다
        Assert.True(result.Mean(110, 142, 600, 2).Light() < 40);
        Assert.True(result.Mean(870, 431, 200, 1).Light() < 40);
    }

    [Fact]
    public void Blank_pages()
    {
        Assert.True(_editor.LooksBlank(Samples.Page(1240, 1754).Lit(0.85)));
        var scan = Samples.Page(1240, 1754).Fill(0, 0, 30, 1754, Samples.Black);
        Assert.True(_editor.LooksBlank(scan)); // 스캐너의 검은 테두리
        Assert.False(_editor.LooksBlank(Samples.Page(1240, 1754).Fill(600, 800, 20, 3, Samples.Black).Fill(608, 790, 3, 24, Samples.Black)));
        Assert.False(_editor.LooksBlank(Samples.Page(1240, 1754).Fill(600, 800, 40, 40, (255, 190, 190)))); // 흐린 도장
        Assert.False(_editor.LooksBlank(Samples.Drawing()));
    }

    [Fact]
    public void Disabled_edits_are_skipped()
    {
        var page = Samples.Page(200, 100);
        var edits = new PageEdits
        {
            Geometry = new GeometryEdit { QuarterTurns = 1 }, Masks = [new MaskArea(new RectD(0, 0, 1, 1))],
            Layout = new LayoutEdit(new SizeMm(210, 297), 10), Tone = new ToneEdit { Brightness = -50 },
            Disabled = ["geometry", "masks", "layout", "tone"],
        };
        Assert.Equal(page.Bgr, _editor.Render(page, edits).Bgr);
    }
}
