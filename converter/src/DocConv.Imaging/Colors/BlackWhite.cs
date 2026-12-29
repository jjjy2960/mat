using DocConv.Core;

namespace DocConv.Imaging;

/// <summary>
/// 1비트 흑백. 가는 선이 남도록 주변 종이 밝기와 비교한다.
/// 검게 칠한 곳은 주변도 어두워 하얗게 뒤집히기 쉬우므로 종이 밝기에 하한을 둔다.
/// </summary>
static class BlackWhite
{
    const double InkRatio = 0.84;
    /// <summary>쪽 전체 종이 밝기의 이 비율보다 어두우면 칠한 곳이든 획이든 잉크로 본다.</summary>
    const double DarkFloor = 0.5;

    /// <summary>픽셀마다 0(검정) 또는 255(흰색). 짙은 그림자는 먼저 편다. OpenCV가 없으면 그 단계만 건너뛴다.</summary>
    public static byte[] FromPage(RasterImage page)
    {
        if (ImagingRuntime.CheckOpenCv(out _)) page = BackgroundCleaner.Clean(page, new CleanEdit { Strength = 40 }, null);
        return FromBgr(page.Bgr, page.Width, page.Height);
    }

    public static byte[] FromBgr(byte[] bgr, int width, int height) => FromGray(Gray(bgr, width, height), width, height);

    public static byte[] Gray(byte[] bgr, int width, int height)
    {
        var gray = new byte[width * height];
        Parallel.For(0, height, y =>
        {
            var s = bgr.AsSpan(y * width * 3, width * 3);
            var d = gray.AsSpan(y * width, width);
            for (int x = 0, i = 0; x < width; x++, i += 3) d[x] = (byte)((s[i] * 29 + s[i + 1] * 150 + s[i + 2] * 77 + 128) >> 8);
        });
        return gray;
    }

    public static byte[] FromGray(byte[] gray, int width, int height)
    {
        var cell = Math.Max(8, Math.Max(width, height) / 130);
        var (gw, gh) = ((width + cell - 1) / cell, (height + cell - 1) / cell);
        var paper = PaperGrid(gray, width, height, cell, gw, gh, out var floor);
        var closed = Closing.Apply(gray, width, height, 2 * cell);
        var result = new byte[gray.Length];
        Parallel.For(0, height, y =>
        {
            var fy = Math.Clamp((y + 0.5) / cell - 0.5, 0, gh - 1);
            var (y0, y1) = ((int)fy, Math.Min((int)fy + 1, gh - 1));
            var ty = fy - y0;
            for (var x = 0; x < width; x++)
            {
                var fx = Math.Clamp((x + 0.5) / cell - 0.5, 0, gw - 1);
                var (x0, x1) = ((int)fx, Math.Min((int)fx + 1, gw - 1));
                var tx = fx - x0;
                var p = (paper[y0 * gw + x0] * (1 - tx) + paper[y0 * gw + x1] * tx) * (1 - ty)
                      + (paper[y1 * gw + x0] * (1 - tx) + paper[y1 * gw + x1] * tx) * ty;
                var i = y * width + x;
                // 획보다 넓은 중간 밝기의 칠은 흰색으로 둔다. 아니면 칠한 곳의 테두리만 검게 남는다.
                var ink = gray[i] < floor * 0.9 || (gray[i] < p * InkRatio && gray[i] < closed[i] * 0.92);
                result[i] = ink ? (byte)0 : (byte)255;
            }
        });
        return result;
    }

    /// <summary>칸마다 밝은 쪽 값을 종이로 보고, 옆 칸의 최댓값으로 글자·칠한 곳을 메운다.</summary>
    static double[] PaperGrid(byte[] gray, int width, int height, int cell, int gw, int gh, out double floor)
    {
        var bright = new double[gw * gh];
        Parallel.For(0, gh, cy =>
        {
            var hist = new int[256];
            for (var cx = 0; cx < gw; cx++)
            {
                Array.Clear(hist);
                var (x1, y1) = (Math.Min(width, (cx + 1) * cell), Math.Min(height, (cy + 1) * cell));
                for (var y = cy * cell; y < y1; y++)
                    foreach (var v in gray.AsSpan(y * width + cx * cell, x1 - cx * cell)) hist[v]++;
                var left = (x1 - cx * cell) * (y1 - cy * cell) * 0.15;
                var level = 255;
                while (level > 0 && (left -= hist[level]) > 0) level--;
                bright[cy * gw + cx] = level;
            }
        });
        var sorted = (double[])bright.Clone();
        Array.Sort(sorted);
        floor = sorted[(int)(sorted.Length * 0.9)] * DarkFloor;
        var paper = new double[bright.Length];
        for (var y = 0; y < gh; y++)
            for (var x = 0; x < gw; x++)
            {
                var max = floor;
                for (var v = Math.Max(0, y - 1); v <= Math.Min(gh - 1, y + 1); v++)
                    for (var u = Math.Max(0, x - 1); u <= Math.Min(gw - 1, x + 1); u++)
                        max = Math.Max(max, bright[v * gw + u]);
                paper[y * gw + x] = max;
            }
        return paper;
    }
}
