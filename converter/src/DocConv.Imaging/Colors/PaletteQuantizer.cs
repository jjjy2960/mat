using DocConv.Core;

namespace DocConv.Imaging;

/// <summary>색 번호 이미지. PaletteRgb는 R,G,B 차례.</summary>
/// <param name="ColorKept">0~1. 색 계열(빨강·파랑 등)마다 잰 유지율 가운데 가장 낮은 값</param>
/// <param name="MeanError">픽셀마다 RGB가 달라진 거리의 평균</param>
public sealed record PaletteImage(int Width, int Height, byte[] Indices, byte[] PaletteRgb, double ColorKept, double MeanError, double Dpi)
{
    public int ColorCount => PaletteRgb.Length / 3;
    /// <summary>false면 색이 많이 달라졌으므로 JPEG 등으로 저장한다.</summary>
    public bool Recommended => ColorKept >= 0.9 && MeanError <= 5;

    public RasterImage ToRaster()
    {
        var bgr = new byte[Indices.Length * 3];
        Parallel.For(0, Height, y =>
        {
            for (var i = y * Width; i < (y + 1) * Width; i++)
            {
                var c = Indices[i] * 3;
                (bgr[i * 3], bgr[i * 3 + 1], bgr[i * 3 + 2]) = (PaletteRgb[c + 2], PaletteRgb[c + 1], PaletteRgb[c]);
            }
        });
        return new RasterImage(Width, Height, bgr, Dpi);
    }
}

/// <summary>
/// 스캔·도면용 팔레트. 회색 단계와 실제로 쓰인 잉크 색을 고른다.
/// 면적이 아니라 색 차이를 크게 쳐서, 몇 픽셀뿐인 도장이나 빨간 선도 자기 색을 얻는다.
/// </summary>
public static class PaletteQuantizer
{
    const int Bits = 6, Shift = 8 - Bits, Bins = 1 << (3 * Bits);
    const int GrayChroma = 20;

    struct Bin { public int Key; public double Count, R, G, B; }

    public static PaletteImage Quantize(RasterImage image, int maxColors = 256)
    {
        if (maxColors is < 4 or > 256) throw new ArgumentOutOfRangeException(nameof(maxColors), "색 수는 4~256이어야 합니다.");
        var bins = Histogram(image);
        var palette = Refine(bins, Seed(bins, maxColors));
        var nearest = Assign(bins, palette);

        var map = new byte[Bins];
        for (var i = 0; i < bins.Length; i++) map[bins[i].Key] = (byte)nearest[i];
        var indices = new byte[image.Width * image.Height];
        Parallel.For(0, image.Height, y =>
        {
            var s = image.Bgr.AsSpan(y * image.Width * 3, image.Width * 3);
            var d = indices.AsSpan(y * image.Width, image.Width);
            for (int x = 0, i = 0; x < d.Length; x++, i += 3) d[x] = map[Key(s[i], s[i + 1], s[i + 2])];
        });
        var (kept, error) = Score(bins, palette, nearest);
        return new PaletteImage(image.Width, image.Height, indices, palette.SelectMany(c => new[] { ToByte(c.R), ToByte(c.G), ToByte(c.B) }).ToArray(), kept, error, image.Dpi);
    }

    static int Key(byte b, byte g, byte r) => (r >> Shift) << (2 * Bits) | (g >> Shift) << Bits | b >> Shift;

    static byte ToByte(double v) => (byte)Math.Clamp(Math.Round(v), 0, 255);

    static Bin[] Histogram(RasterImage image)
    {
        var total = new long[Bins * 4];
        var gate = new Lock();
        Parallel.For(0, image.Height, () => new long[Bins * 4], (y, _, local) =>
        {
            var s = image.Bgr.AsSpan(y * image.Width * 3, image.Width * 3);
            for (var i = 0; i < s.Length; i += 3)
            {
                var k = Key(s[i], s[i + 1], s[i + 2]) * 4;
                local[k]++;
                local[k + 1] += s[i + 2];
                local[k + 2] += s[i + 1];
                local[k + 3] += s[i];
            }
            return local;
        }, local => { lock (gate) for (var i = 0; i < total.Length; i++) total[i] += local[i]; });

        var bins = new List<Bin>();
        for (var k = 0; k < Bins; k++)
            if (total[k * 4] is > 0 and var n)
                bins.Add(new Bin { Key = k, Count = n, R = (double)total[k * 4 + 1] / n, G = (double)total[k * 4 + 2] / n, B = (double)total[k * 4 + 3] / n });
        return [.. bins];
    }

    static double Chroma(in Bin c) => Math.Max(c.R, Math.Max(c.G, c.B)) - Math.Min(c.R, Math.Min(c.G, c.B));

    static double Distance(in Bin a, in Bin b)
    {
        var (r, g, bl) = (a.R - b.R, a.G - b.G, a.B - b.B);
        return r * r * 0.9 + g * g * 1.4 + bl * bl * 0.7;
    }

    /// <summary>회색 단계를 깔고, 남은 자리는 (무게 × 거리)가 가장 큰 색을 하나씩 고른다.</summary>
    static Bin[] Seed(Bin[] bins, int maxColors)
    {
        var levels = maxColors <= 32 ? maxColors / 2 : 40;
        var used = bins.Where(b => Chroma(b) < GrayChroma).Select(b => (int)Math.Round((b.R + b.G + b.B) / 3 / 255 * (levels - 1))).ToHashSet();
        var palette = Enumerable.Range(0, levels).Where(used.Contains).Select(i => 255.0 * i / (levels - 1)).Select(v => new Bin { R = v, G = v, B = v }).ToList();
        if (palette.Count == 0) palette.Add(bins.MaxBy(b => b.Count));

        var gap = bins.Select(b => palette.Min(p => Distance(b, p))).ToArray();
        while (palette.Count < maxColors)
        {
            var (best, value) = (-1, 0.0);
            for (var i = 0; i < bins.Length; i++)
                if (gap[i] > 12 && Weight(bins[i]) * gap[i] is var v && v > value) (best, value) = (i, v);
            if (best < 0) break;
            palette.Add(bins[best]);
            for (var i = 0; i < bins.Length; i++) gap[i] = Math.Min(gap[i], Distance(bins[i], bins[best]));
        }
        return [.. palette];
    }

    static double Weight(in Bin b) => Math.Sqrt(b.Count);

    static Bin[] Refine(Bin[] bins, Bin[] palette)
    {
        for (var round = 0; round < 4; round++)
        {
            var nearest = Assign(bins, palette);
            var sum = new Bin[palette.Length];
            for (var i = 0; i < bins.Length; i++)
            {
                var w = Weight(bins[i]);
                ref var s = ref sum[nearest[i]];
                s.Count += w;
                s.R += bins[i].R * w;
                s.G += bins[i].G * w;
                s.B += bins[i].B * w;
            }
            for (var i = 0; i < palette.Length; i++)
                if (sum[i].Count > 0) palette[i] = new Bin { R = sum[i].R / sum[i].Count, G = sum[i].G / sum[i].Count, B = sum[i].B / sum[i].Count };
        }
        return [.. palette.Select(Snap)];
    }

    /// <summary>거의 회색이면 회색으로, 거의 흰색이면 흰색으로 맞춰 바탕에 색이 돌지 않게 한다.</summary>
    static Bin Snap(Bin c)
    {
        var v = (c.R + c.G + c.B) / 3;
        if (v >= 252) return new Bin { R = 255, G = 255, B = 255 };
        return Chroma(c) < 5 ? new Bin { R = v, G = v, B = v } : c;
    }

    static int[] Assign(Bin[] bins, Bin[] palette)
    {
        var nearest = new int[bins.Length];
        Parallel.For(0, (bins.Length + 1023) / 1024, block =>
        {
            for (var i = block * 1024; i < Math.Min(bins.Length, (block + 1) * 1024); i++)
            {
                var (best, value) = (0, double.MaxValue);
                for (var p = 0; p < palette.Length; p++)
                    if (Distance(bins[i], palette[p]) is var d && d < value) (best, value) = (p, d);
                nearest[i] = best;
            }
        });
        return nearest;
    }

    static (double Kept, double Error) Score(Bin[] bins, Bin[] palette, int[] nearest)
    {
        var total = bins.Sum(b => b.Count);
        var (all, kept) = (new double[12], new double[12]);
        double error = 0;
        for (var i = 0; i < bins.Length; i++)
        {
            var (from, to) = (bins[i], palette[nearest[i]]);
            var gap = Math.Sqrt((from.R - to.R) * (from.R - to.R) + (from.G - to.G) * (from.G - to.G) + (from.B - to.B) * (from.B - to.B));
            error += gap * from.Count;
            var chroma = Chroma(from);
            if (chroma < 40) continue;
            var sector = Hue(from) / 30 % 12;
            all[sector] += from.Count;
            if (gap <= 32 && Chroma(to) >= chroma * 0.65 && HueGap(Hue(from), Hue(to)) <= 25) kept[sector] += from.Count;
        }
        var least = Math.Max(30, total * 2e-6);
        var score = Enumerable.Range(0, 12).Where(s => all[s] >= least).Select(s => kept[s] / all[s]).DefaultIfEmpty(1).Min();
        return (score, error / total);
    }

    static int HueGap(int a, int b) => Math.Min(Math.Abs(a - b), 360 - Math.Abs(a - b));

    static int Hue(in Bin c)
    {
        var (max, chroma) = (Math.Max(c.R, Math.Max(c.G, c.B)), Chroma(c));
        if (chroma < 1) return 0;
        var h = max == c.R ? (c.G - c.B) / chroma : max == c.G ? 2 + (c.B - c.R) / chroma : 4 + (c.R - c.G) / chroma;
        return (int)((h * 60 + 360) % 360);
    }
}
