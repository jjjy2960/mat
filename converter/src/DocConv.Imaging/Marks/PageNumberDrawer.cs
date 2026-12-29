using System.Globalization;
using DocConv.Core;

namespace DocConv.Imaging;

/// <summary>쪽 번호와 날짜. 위치는 가장자리에서 쪽 높이의 2.5% 안쪽.</summary>
static class PageNumberDrawer
{
    const double Margin = 0.025;

    public static string Text(string format, int page, int count, DateTime today) => format
        .Replace("{n}", page.ToString(CultureInfo.InvariantCulture), StringComparison.Ordinal)
        .Replace("{N}", count.ToString(CultureInfo.InvariantCulture), StringComparison.Ordinal)
        .Replace("{date}", today.ToString("yyyy. M. d.", CultureInfo.InvariantCulture), StringComparison.Ordinal);

    public static void Draw(RasterImage image, byte[] target, PageNumberEdit edit, int page, int count, DateTime today)
    {
        var text = Text(edit.Format, page, count, today);
        if (string.IsNullOrWhiteSpace(text)) return;
        var size = Math.Max(6, edit.HeightRatio * image.Height);
        var (w, h) = TextDrawer.Measure(text, size);
        var margin = (int)Math.Round(image.Height * Margin);
        var left = edit.Position == NumberPosition.BottomCenter ? (image.Width - w) / 2 : image.Width - w - margin;
        var top = edit.Position == NumberPosition.TopRight ? margin : image.Height - h - margin;
        TextDrawer.Draw(image, target, text, size, "#000000", left, top);
    }
}
