using DocConv.Core;
using DocConv.Session;

namespace DocConv.Session.Tests;

public class EditorSessionTests
{
    static EditorSession Open(int pages)
    {
        var s = new EditorSession();
        s.Load(new EditProject { Pages = [.. Enumerable.Range(0, pages).Select(i => new EditPage("원본.pdf", i, new()))] });
        return s;
    }

    static int[] Order(EditorSession s) => [.. s.Pages.Select(p => p.Page.SourcePage)];
    static PageEdits Masked(double x, double y, double w, double h) => new() { Masks = [new(new(x, y, w, h))] };

    static void Near(RectD a, RectD b)
    {
        Assert.Equal(a.X, b.X, 9); Assert.Equal(a.Y, b.Y, 9);
        Assert.Equal(a.Width, b.Width, 9); Assert.Equal(a.Height, b.Height, 9);
    }

    [Fact]
    public void 오른쪽으로_돌리면_가림도_같은_내용을_따라간다()
    {
        // 왼쪽 위에 있던 것은 오른쪽 위로 간다
        var e = CoordinateMap.TurnRight(Masked(0.1, 0.2, 0.3, 0.05));
        Near(new(0.75, 0.1, 0.05, 0.3), e.Masks[0].Area);
        Assert.Equal(1, e.Geometry.QuarterTurns);
    }

    [Fact]
    public void 왼쪽_오른쪽으로_돌리면_제자리()
    {
        var start = Masked(0.1, 0.2, 0.3, 0.05) with { Geometry = new() { Crop = new(0.1, 0.1, 0.5, 0.6) } };
        var e = CoordinateMap.TurnLeft(CoordinateMap.TurnRight(start));
        Near(start.Masks[0].Area, e.Masks[0].Area);
        Near(start.Geometry.Crop!.Value, e.Geometry.Crop!.Value);
        Assert.Equal(0, e.Geometry.QuarterTurns);
    }

    [Fact]
    public void 자르면_가림_위치를_다시_계산하고_풀면_돌아온다()
    {
        var start = Masked(0.5, 0.5, 0.1, 0.1);
        var cropped = CoordinateMap.Crop(start, new(0.4, 0.4, 0.5, 0.5));
        Near(new(0.2, 0.2, 0.2, 0.2), cropped.Masks[0].Area);
        Near(start.Masks[0].Area, CoordinateMap.Crop(cropped, null).Masks[0].Area);
    }

    [Fact]
    public void 일부만_잘린_가림은_남은_부분을_계속_가린다()
    {
        var e = CoordinateMap.Crop(Masked(0.4, 0.0, 0.2, 1.0), new(0.5, 0, 0.5, 1));
        Near(new(0, 0, 0.2, 1), CoordinateMap.ForRender(e).Masks[0].Area);
    }

    [Fact]
    public void 잘라냈다가_풀어도_가림이_사라지지_않는다()
    {
        var start = Masked(0.4, 0.0, 0.2, 0.3);
        var outside = CoordinateMap.Crop(start, new(0.7, 0, 0.3, 1));
        Assert.Empty(CoordinateMap.ForRender(outside).Masks);
        Near(start.Masks[0].Area, CoordinateMap.Crop(outside, null).Masks[0].Area);
    }

    [Fact]
    public void 두_쪽으로_나누면_가림은_해당하는_쪽에만_보인다()
    {
        var s = Open(1);
        s.Edit(_ => Masked(0.6, 0.1, 0.2, 0.1));
        s.SplitCurrent();
        Assert.Equal(2, s.Pages.Count);
        Assert.Empty(CoordinateMap.ForRender(s.Pages[0].Edits).Masks);
        Near(new(0.2, 0.1, 0.4, 0.1), CoordinateMap.ForRender(s.Pages[1].Edits).Masks[0].Area);
        s.Undo();
        Assert.Single(s.Pages);
    }

    [Fact]
    public void 모서리를_바꾸면_어긋난_가림을_남기지_않는다()
    {
        PointD[] corners = [new(0.1, 0.1), new(0.9, 0.1), new(0.9, 0.9), new(0.1, 0.9)];
        var e = Masked(0.1, 0.1, 0.1, 0.1);
        Assert.True(EditorSession.GeometryWouldDropMarks(e, corners, 0, null));
        Assert.Empty(EditorSession.SetShape(e, corners, 0, null).Masks);

        // 종이 크기만 바꾸는 것은 위치와 관계없다
        var fixedShape = Masked(0.1, 0.1, 0.1, 0.1) with { Geometry = new() { Corners = corners } };
        Assert.False(EditorSession.GeometryWouldDropMarks(fixedShape, [.. corners], 0, new SizeMm(210, 297)));
        var tilted = fixedShape with { Geometry = fixedShape.Geometry with { Angle = 5 } };
        Assert.True(EditorSession.GeometryWouldDropMarks(tilted, [.. corners], 5, new SizeMm(210, 297)));
        Assert.Single(EditorSession.SetShape(fixedShape, [.. corners], 0, new(297, 420)).Masks);
    }

    [Fact]
    public void 가림이_있으면_모양_바로잡기를_끌_수_없다()
    {
        var s = Open(1);
        s.Edit(e => Masked(0, 0, 0.1, 0.1) with { Geometry = new() { Angle = 2 } });
        Assert.False(s.SetEnabled(EditSummary.Geometry, false));
        Assert.True(s.SetEnabled(EditSummary.Masks, false));
        Assert.Contains(EditSummary.Masks, s.Current!.Edits.Disabled);
    }

    [Fact]
    public void 되돌리기와_다시_실행()
    {
        var s = Open(3);
        s.Move(0, 2);
        Assert.Equal([1, 2, 0], Order(s));
        s.Undo();
        Assert.Equal([0, 1, 2], Order(s));
        s.Redo();
        Assert.Equal([1, 2, 0], Order(s));
        s.Undo();
        s.Edit(e => e with { Clean = new() });
        Assert.False(s.CanRedo);
    }

    [Fact]
    public void 슬라이더를_끄는_동안은_한_단계로_묶는다()
    {
        var s = Open(1);
        for (int i = 1; i <= 20; i++) s.Edit(e => e with { Tone = new() { Brightness = i } }, "brightness");
        s.EndGesture();
        s.Edit(e => e with { Tone = new() { Brightness = 50 } }, "brightness");
        s.Undo();
        Assert.Equal(20, s.Current!.Edits.Tone!.Brightness);
        s.Undo();
        Assert.Null(s.Current!.Edits.Tone);
        Assert.False(s.CanUndo);
    }

    [Fact]
    public void 되돌리기는_백_단계까지()
    {
        var s = Open(1);
        for (int i = 1; i <= 130; i++) s.Edit(e => e with { Clean = new() { Strength = i } });
        int steps = 0;
        while (s.CanUndo) { s.Undo(); steps++; }
        Assert.Equal(EditorSession.MaxUndo, steps);
    }

    [Fact]
    public void 여러_쪽_적용은_쪽마다_다른_편집을_옮기지_않는다()
    {
        var s = Open(3);
        s.Edit(_ => Masked(0, 0, 0.1, 0.1) with { Clean = new() { Strength = 80 }, Geometry = new() { Angle = 1 }, Marks = [new TextMark(new(0, 0), "글", 0.02, "#000000")] });
        s.Checked.Add(s.Pages[0].Id);
        s.Checked.Add(s.Pages[2].Id);
        Assert.Equal(1, s.ApplyToChecked());
        Assert.Null(s.Pages[1].Edits.Clean);
        var e = s.Pages[2].Edits;
        Assert.Equal(80, e.Clean!.Strength);
        Assert.Empty(e.Masks);
        Assert.Empty(e.Marks);
        Assert.Equal(0, e.Geometry.Angle);
    }

    [Fact]
    public void 쪽을_빼도_고른_위치가_유지되고_모두_빼도_멈추지_않는다()
    {
        var s = Open(4);
        s.Select(2);
        s.Checked.Add(s.Pages[0].Id);
        s.RemovePages();
        Assert.Equal([1, 2, 3], Order(s));
        Assert.Equal(1, s.CurrentIndex);
        foreach (var p in s.Pages) s.Checked.Add(p.Id);
        s.RemovePages();
        Assert.Null(s.Current);
        s.Undo();
        Assert.Equal(3, s.Pages.Count);
    }

    [Fact]
    public void 추가한_쪽은_지금_쪽_다음에_들어간다()
    {
        var s = Open(2);
        s.AddPages([new("새.jpg", 7, new())]);
        Assert.Equal([0, 7, 1], Order(s));
        Assert.Equal(1, s.CurrentIndex);
    }

    [Fact]
    public void 편집_목록_설명()
    {
        var rows = EditSummary.Rows(Masked(0, 0, 1, 1) with
        {
            Geometry = new() { Corners = [new(0, 0), new(1, 0), new(1, 1), new(0, 1)], Paper = new(420, 297) },
            Tone = new() { Color = ColorMode.Gray, Contrast = -5 },
            Disabled = ["tone"],
        });
        Assert.Equal(["모서리 A3 가로", "회색, 대비 -5", "1곳, 저장 때 확정"], rows.Select(r => r.Detail));
        Assert.Equal([true, false, true], rows.Select(r => r.Enabled));
    }

    [Fact]
    public void 꺼_둔_모양을_새로_정하면_다시_켜고_표시가_지워진다고_알린다()
    {
        var off = Masked(0.1, 0.1, 0.1, 0.1) with { Geometry = new() { Angle = 3 }, Disabled = [EditSummary.Geometry] };
        Assert.True(EditorSession.GeometryWouldDropMarks(off, null, 3, null));
        var e = EditorSession.SetShape(off, null, 5, null);
        Assert.Empty(e.Disabled);
        Assert.Empty(e.Masks);
    }

    [Fact]
    public void 똑바른_화살표는_시작점이_잘려도_남는다()
    {
        var e = new PageEdits { Marks = [new ArrowMark(new(-0.4, 0.5), new(0.6, 0.5), 0.01, "#000000")] };
        Assert.Single(CoordinateMap.ForRender(e).Marks);
        Assert.Empty(CoordinateMap.ForRender(e with { Marks = [new ArrowMark(new(-0.4, 0.5), new(-0.1, 0.5), 0.01, "#000000")] }).Marks);
    }
}
