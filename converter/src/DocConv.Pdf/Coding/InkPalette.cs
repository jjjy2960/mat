using DocConv.Core;

namespace DocConv.Pdf.Coding;

/// <summary>
/// 스캔·도면용 16색 팔레트. 종이색과 먹색 사이의 회색 단계에, 그림에서 찾은 실제 잉크 색(도장·색 선)을 더한다.
/// JPEG처럼 가는 선 둘레가 번지지 않는다. 그림을 제대로 나타내지 못하면 쓰지 않는다.
/// </summary>
internal static class InkPalette
{
    const int MaxInks = 3, MaxFills = 3;
    // 종이색에 가까운 쪽을 촘촘히 두어 연필처럼 옅은 선을 살린다. 0은 먹색, 1은 종이색.
    static readonly double[] Ramp7 = [0, .25, .5, .7, .84, .93, 1];
    static readonly double[] Ramp13 = [0, .12, .24, .36, .47, .57, .66, .74, .81, .87, .92, .96, 1];

    /// <summary>팔레트 색 목록과 점마다의 번호. 맞지 않는 그림이면 null.</summary>
    public static (int[] Colors, byte[] Indexes)? TryBuild(RasterImage image)
    {
        var histogram = Histogram(image);
        var paper = Paper(histogram, out var paperShare);
        if (paperShare < 0.5) return null; // 종이보다 다른 것이 많다: 사진

        var colors = FindColors(histogram, paper, (long)image.Width * image.Height);
        var lookup = Lookup(colors);
        var p = image.Bgr;
        var indexes = GC.AllocateUninitializedArray<byte>(image.Width * image.Height);
        for (int i = 0, k = 0; k < indexes.Length; i += 3, k++) indexes[k] = lookup[Bin(p, i)];
        return KeepsPicture(image, colors, indexes) ? (colors, indexes) : null;
    }

    static int Bin(byte[] p, int i) => p[i + 2] >> 2 << 12 | p[i + 1] >> 2 << 6 | p[i] >> 2;
    static (int R, int G, int B) Center(int bin) => ((bin >> 12) * 4 + 2, (bin >> 6 & 63) * 4 + 2, (bin & 63) * 4 + 2);

    static int[] Histogram(RasterImage image)
    {
        var h = new int[1 << 18];
        var p = image.Bgr;
        for (var i = 0; i < p.Length; i += 3) h[Bin(p, i)]++;
        return h;
    }

    static (double R, double G, double B) Paper(int[] h, out double share)
    {
        var top = Array.IndexOf(h, h.Max());
        var (r, g, b) = Center(top);
        // 종이의 잡티까지 묶어 평균을 낸다.
        double sr = 0, sg = 0, sb = 0, n = 0, total = 0, near = 0;
        for (var i = 0; i < h.Length; i++)
        {
            if (h[i] == 0) continue;
            total += h[i];
            var (x, y, z) = Center(i);
            var d = Math.Max(Math.Abs(x - r), Math.Max(Math.Abs(y - g), Math.Abs(z - b)));
            if (d <= 16) near += h[i];
            if (d <= 6) { sr += (double)x * h[i]; sg += (double)y * h[i]; sb += (double)z * h[i]; n += h[i]; }
        }
        share = near / total;
        // 칸 가운데 값이라 순백이 254가 된다. 거의 흰 종이는 흰색으로 둔다.
        double Snap(double v) => v >= 252 ? 255 : v;
        return (Snap(sr / n), Snap(sg / n), Snap(sb / n));
    }

    static int[] FindColors(int[] h, (double R, double G, double B) paper, long pixels)
    {
        // 먹색: 가장 어두운 0.02%의 경계
        var luma = new long[256];
        var hues = new (long Count, double R, double G, double B)[36];
        for (var i = 0; i < h.Length; i++)
        {
            if (h[i] == 0) continue;
            var (r, g, b) = Center(i);
            luma[(r * 77 + g * 150 + b * 29) >> 8] += h[i];
            int max = Math.Max(r, Math.Max(g, b)), min = Math.Min(r, Math.Min(g, b));
            if (max - min <= 80) continue;
            ref var bin = ref hues[Hue(r, g, b, max, min)];
            bin.Count += h[i]; bin.R += (double)r * h[i]; bin.G += (double)g * h[i]; bin.B += (double)b * h[i];
        }
        long seen = 0;
        var dark = 0;
        while (dark < 200 && (seen += luma[dark]) < pixels / 5000) dark++;
        if (dark <= 6) dark = 0;

        var colors = new List<int>();
        var inks = Inks(hues, Math.Max(50, pixels / 50_000));
        foreach (var ink in inks)
            foreach (var t in (double[])[0, .4, .72]) colors.Add(Mix(ink, paper, t));
        foreach (var t in inks.Count == 0 ? Ramp13 : Ramp7) colors.Add(Mix((dark, dark, dark), paper, t));
        AddFills(h, colors, pixels);
        return [.. colors.Distinct().Take(16)];
    }

    static int Hue(int r, int g, int b, int max, int min)
    {
        double d = max - min, hue = max == r ? (g - b) / d + 6 : max == g ? (b - r) / d + 2 : (r - g) / d + 4;
        return (int)(hue % 6 * 6);
    }

    static List<(double R, double G, double B)> Inks((long Count, double R, double G, double B)[] hues, long least)
    {
        var inks = new List<(double, double, double)>();
        while (inks.Count < MaxInks)
        {
            var best = 0;
            for (var i = 1; i < 36; i++) if (hues[i].Count > hues[best].Count) best = i;
            long n = 0; double r = 0, g = 0, b = 0;
            for (var d = -2; d <= 2; d++)
            {
                ref var bin = ref hues[(best + d + 36) % 36];
                n += bin.Count; r += bin.R; g += bin.G; b += bin.B;
                bin = default;
            }
            if (n < least) break;
            inks.Add((r / n, g / n, b / n));
        }
        return inks;
    }

    /// <summary>표 머리글 바탕처럼 넓게 칠한 옅은 색을 더한다.</summary>
    static void AddFills(int[] h, List<int> colors, long pixels)
    {
        for (var added = 0; added < MaxFills; added++)
        {
            int best = -1, count = (int)Math.Min(int.MaxValue, pixels / 300);
            for (var i = 0; i < h.Length; i++)
            {
                if (h[i] <= count) continue;
                var (r, g, b) = Center(i);
                if (colors.TrueForAll(c => Distance(c, r, g, b) > 14 * 14)) { best = i; count = h[i]; }
            }
            if (best < 0) return;
            var (x, y, z) = Center(best);
            colors.Insert(0, x << 16 | y << 8 | z);
        }
    }

    static int Mix((double R, double G, double B) ink, (double R, double G, double B) paper, double t)
    {
        static int C(double a, double b, double t) => (int)Math.Clamp(Math.Round(a + (b - a) * t), 0, 255);
        return C(ink.R, paper.R, t) << 16 | C(ink.G, paper.G, t) << 8 | C(ink.B, paper.B, t);
    }

    static int Distance(int color, int r, int g, int b)
    {
        int dr = (color >> 16) - r, dg = (color >> 8 & 255) - g, db = (color & 255) - b;
        return dr * dr + dg * dg + db * db;
    }

    static byte[] Lookup(int[] colors)
    {
        var map = new byte[1 << 18];
        Parallel.For(0, 64, red =>
        {
            for (var i = red << 12; i < red + 1 << 12; i++)
            {
                var (r, g, b) = Center(i);
                int best = 0, distance = int.MaxValue;
                for (var c = 0; c < colors.Length; c++)
                {
                    var d = Distance(colors[c], r, g, b);
                    if (d < distance) { distance = d; best = c; }
                }
                map[i] = (byte)best;
            }
        });
        return map;
    }

    /// <summary>
    /// 8×8 칸의 평균색이 원본과 같은지 본다. 그늘이 계단처럼 갈라지거나 색이 회색으로 바뀌면 걸린다.
    /// 색 있는 점은 따로 세어 색이 남았는지 본다.
    /// </summary>
    static bool KeepsPicture(RasterImage image, int[] colors, byte[] indexes)
    {
        const int size = 8;
        int bw = image.Width / size, bh = image.Height / size;
        if (bw == 0 || bh == 0) return false;
        long bad = 0, colored = 0, kept = 0;
        Parallel.For(0, bh, () => (Bad: 0L, Colored: 0L, Kept: 0L), (by, _, sum) =>
        {
            var p = image.Bgr;
            for (var bx = 0; bx < bw; bx++)
            {
                int dr = 0, dg = 0, db = 0;
                for (var y = by * size; y < (by + 1) * size; y++)
                    for (int x = bx * size, k = y * image.Width + x, i = k * 3; x < (bx + 1) * size; x++, k++, i += 3)
                    {
                        var c = colors[indexes[k]];
                        int r = p[i + 2], g = p[i + 1], b = p[i], cr = c >> 16, cg = c >> 8 & 255, cb = c & 255;
                        dr += r - cr; dg += g - cg; db += b - cb;
                        if (Math.Max(r, Math.Max(g, b)) - Math.Min(r, Math.Min(g, b)) <= 60) continue;
                        sum.Colored++;
                        // 무채색 성분을 뺀 색 방향이 같고 세기가 45% 이상 남았는지
                        int m = (r + g + b) / 3, cm = (cr + cg + cb) / 3;
                        long same = (long)(r - m) * (cr - cm) + (g - m) * (cg - cm) + (b - m) * (cb - cm);
                        long own = (long)(r - m) * (r - m) + (g - m) * (g - m) + (b - m) * (b - m);
                        if (same * 100 >= own * 45) sum.Kept++;
                    }
                if (Math.Max(Math.Abs(dr), Math.Max(Math.Abs(dg), Math.Abs(db))) > 9 * size * size) sum.Bad++;
            }
            return sum;
        }, sum =>
        {
            Interlocked.Add(ref bad, sum.Bad); Interlocked.Add(ref colored, sum.Colored); Interlocked.Add(ref kept, sum.Kept);
        });
        return bad * 200 <= (long)bw * bh && (colored < 100 || kept * 100 >= colored * 93);
    }
}
