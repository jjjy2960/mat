using DocConv.Core;
using DocConv.Session;

namespace DocConv.Session.Tests;

public class HelpersTests
{
    [Fact]
    public void 파일_이름은_숫자_크기대로()
    {
        string[] names = ["도면10.jpg", "도면2.jpg", "도면 1.jpg", "도면02a.jpg", "a.jpg"];
        Assert.Equal(["a.jpg", "도면 1.jpg", "도면2.jpg", "도면02a.jpg", "도면10.jpg"], names.Order(NaturalOrder.Instance));
    }

    [Fact]
    public void 표시를_옮기면_크기는_그대로()
    {
        var arrow = new ArrowMark(new(0.5, 0.6), new(0.2, 0.1), 0.002, "#000000");
        var b = MarkBounds.Of(arrow, 1.4);
        var moved = (ArrowMark)MarkBounds.MoveTo(arrow, b with { X = b.X + 0.1 }, 1.4);
        Assert.Equal(0.6, moved.From.X, 9);
        Assert.Equal(0.3, moved.To.X, 9);
        Assert.Equal(0.1, moved.To.Y, 9);
    }
}
