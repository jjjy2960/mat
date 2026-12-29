using DocConv.Core;

namespace DocConv.Imaging;

/// <summary>얼룩 자리를 둘레의 종이색으로 채운다. 그림을 지어내지 않는다. 빨간 잉크(직인)가 있으면 하지 않는다.</summary>
static class StainFiller
{
    const int Parts = 8;

    public static RasterImage Fill(RasterImage image, IReadOnlyList<RectD> stains, IList<Issue>? issues)
    {
        var result = (byte[])image.Bgr.Clone();
        foreach (var stain in stains)
        {
            var box = PixelBox.From(stain, image.Width, image.Height);
            if (box.IsEmpty) continue;
            if (HasRedInk(image, box))
            {
                issues?.Add(new Issue(IssueLevel.Warning, "stain-red-ink", "빨간 도장이나 글씨가 들어 있어 얼룩을 지우지 않았습니다. 도장을 뺀 자리만 골라 주세요."));
                continue;
            }
            FillBox(image, result, box);
        }
        return new RasterImage(image.Width, image.Height, result, image.Dpi);
    }

    internal static bool HasRedInk(RasterImage image, PixelBox box)
    {
        var red = 0;
        for (var y = box.Top; y < box.Bottom; y++)
            for (var x = box.Left; x < box.Right; x++)
            {
                var i = (y * image.Width + x) * 3;
                var (b, g, r) = (image.Bgr[i], image.Bgr[i + 1], image.Bgr[i + 2]);
                var low = Math.Min(b, g);
                // 색상 약 -15~12도, 채도 0.3 이상. 갈색 얼룩(색상 20~40도)은 걸리지 않는다.
                if (r - low < 45 || r - low < r * 0.3 || r < Math.Max(b, g)) continue;
                if (g - b < (r - low) * 0.2 && b - g < (r - low) * 0.25) red++;
            }
        return red >= Math.Max(8, (long)box.Width * box.Height / 4000);
    }

    static void FillBox(RasterImage image, byte[] result, PixelBox box)
    {
        var band = Math.Max(4, Math.Max(image.Width, image.Height) / 150);
        double[][]? Side(Func<int, PixelBox> part)
        {
            var colors = Enumerable.Range(0, Parts).Select(i => PaperColor(image, part(i))).ToArray();
            if (colors.All(c => c is null)) return null;
            for (var i = 0; i < Parts; i++)
                colors[i] ??= colors[Enumerable.Range(0, Parts).Where(j => colors[j] is not null).MinBy(j => Math.Abs(i - j))];
            return colors!;
        }
        int X(int i) => box.Left + box.Width * i / Parts;
        int Y(int i) => box.Top + box.Height * i / Parts;
        var top = Side(i => Clip(X(i), box.Top - band, X(i + 1), box.Top));
        var bottom = Side(i => Clip(X(i), box.Bottom, X(i + 1), box.Bottom + band));
        var left = Side(i => Clip(box.Left - band, Y(i), box.Left, Y(i + 1)));
        var right = Side(i => Clip(box.Right, Y(i), box.Right + band, Y(i + 1)));
        PixelBox Clip(int l, int t, int r, int b) => new(Math.Max(0, l), Math.Max(0, t), Math.Min(image.Width, r), Math.Min(image.Height, b));

        // 네 변의 종이색을 거리에 반비례하게 섞는다.
        for (var y = box.Top; y < box.Bottom; y++)
            for (var x = box.Left; x < box.Right; x++)
            {
                var (u, v) = ((x + 0.5 - box.Left) / box.Width, (y + 0.5 - box.Top) / box.Height);
                for (var c = 0; c < 3; c++)
                {
                    double sum = 0, weight = 0;
                    void Add(double[][]? side, double along, double away)
                    {
                        if (side is null) return;
                        var f = Math.Clamp(along * Parts - 0.5, 0, Parts - 1);
                        var i = Math.Min((int)f, Parts - 2);
                        var w = 1 / (away + 0.02);
                        sum += (side[i][c] * (1 - (f - i)) + side[i + 1][c] * (f - i)) * w;
                        weight += w;
                    }
                    Add(top, u, v);
                    Add(bottom, u, 1 - v);
                    Add(left, v, u);
                    Add(right, v, 1 - u);
                    result[(y * image.Width + x) * 3 + c] = weight == 0 ? (byte)255 : (byte)Math.Clamp(Math.Round(sum / weight), 0, 255);
                }
            }
    }

    /// <summary>글자·선이 섞여 있어도 종이색이 나오게 밝은 쪽 70% 자리의 값을 쓴다.</summary>
    static double[]? PaperColor(RasterImage image, PixelBox box)
    {
        if (box.IsEmpty) return null;
        var color = new double[3];
        for (var c = 0; c < 3; c++)
        {
            var values = new List<byte>(box.Width * box.Height);
            for (var y = box.Top; y < box.Bottom; y++)
                for (var x = box.Left; x < box.Right; x++) values.Add(image.Bgr[(y * image.Width + x) * 3 + c]);
            values.Sort();
            color[c] = values[(int)(values.Count * 0.7)];
        }
        return color;
    }
}
