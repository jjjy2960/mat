using DocConv.Core;

namespace DocConv.Pdf.Coding;

/// <summary>PDF에 넣기 전에 필요한 간단한 화소 처리.</summary>
internal static class Raster
{
    /// <summary>모든 점이 회색(B=G=R)인지</summary>
    public static bool IsNeutral(RasterImage image)
    {
        var p = image.Bgr;
        for (var i = 0; i < p.Length; i += 3)
            if (p[i] != p[i + 1] || p[i] != p[i + 2]) return false;
        return true;
    }

    /// <summary>서로 다른 색의 목록(0xRRGGBB). limit보다 많으면 null.</summary>
    public static Dictionary<int, byte>? DistinctColors(RasterImage image, int limit = 256)
    {
        var p = image.Bgr;
        var colors = new Dictionary<int, byte>();
        var last = -1;
        for (var i = 0; i < p.Length; i += 3)
        {
            var c = p[i + 2] << 16 | p[i + 1] << 8 | p[i];
            if (c == last) continue;
            last = c;
            if (colors.ContainsKey(c)) continue;
            if (colors.Count == limit) return null;
            colors.Add(c, (byte)colors.Count);
        }
        return colors;
    }

    public static RasterImage ToGray(RasterImage image)
    {
        var p = image.Bgr;
        var o = GC.AllocateUninitializedArray<byte>(p.Length);
        for (var i = 0; i < p.Length; i += 3) o[i] = o[i + 1] = o[i + 2] = Luma(p, i);
        return new RasterImage(image.Width, image.Height, o, image.Dpi);
    }

    public static byte Luma(byte[] p, int i) => (byte)((p[i] * 29 + p[i + 1] * 150 + p[i + 2] * 77 + 128) >> 8);

    /// <summary>글씨와 종이를 가장 잘 나누는 밝기(오츠).</summary>
    public static int Threshold(RasterImage image)
    {
        var histogram = new long[256];
        var p = image.Bgr;
        for (var i = 0; i < p.Length; i += 3) histogram[Luma(p, i)]++;
        double total = (double)image.Width * image.Height, sum = 0;
        for (var v = 0; v < 256; v++) sum += (double)v * histogram[v];
        double below = 0, belowSum = 0, best = 0;
        int first = 127, last = 127;
        for (var v = 0; v < 255; v++)
        {
            below += histogram[v];
            belowSum += (double)v * histogram[v];
            if (below == 0 || below == total) continue;
            var d = sum * below / total - belowSum;
            var score = d * d / (below * (total - below));
            if (score > best * (1 + 1e-12)) { best = score; first = last = v; }
            else if (score >= best * (1 - 1e-12)) last = v;
        }
        // 빈 쪽의 옅은 잡티나 비침이 검게 살아나지 않게 범위를 묶는다.
        return Math.Clamp((first + last) / 2, 60, 215);
    }

    /// <summary>눈에 띄는 색(도장·색 선)이 있는지. 압축 잡티는 세지 않는다.</summary>
    public static bool HasColorInk(RasterImage image)
    {
        var p = image.Bgr;
        long count = 0, need = Math.Max(30, (long)image.Width * image.Height / 100_000);
        for (var i = 0; i < p.Length; i += 3)
        {
            int b = p[i], g = p[i + 1], r = p[i + 2];
            if (Math.Max(b, Math.Max(g, r)) - Math.Min(b, Math.Min(g, r)) > 70 && ++count >= need) return true;
        }
        return false;
    }

    /// <summary>넓이 평균으로 줄인다. 가는 선이 빠지지 않고 옅어지기만 한다. 늘리지는 않는다.</summary>
    public static RasterImage Shrink(RasterImage image, int width, int height)
    {
        if (width >= image.Width && height >= image.Height) return image;
        var columns = Spans(image.Width, width);
        var rows = Spans(image.Height, height);
        var output = GC.AllocateUninitializedArray<byte>(checked(width * height * 3));
        var source = image.Bgr;
        var sourceWidth = image.Width;
        Parallel.For(0, height, y =>
        {
            var line = new float[width * 3];
            var weightY = 0f;
            foreach (var (sy, wy) in rows[y])
            {
                weightY += wy;
                var row = source.AsSpan(sy * sourceWidth * 3, sourceWidth * 3);
                for (var x = 0; x < width; x++)
                {
                    float b = 0, g = 0, r = 0, w = 0;
                    foreach (var (sx, wx) in columns[x])
                    {
                        var i = sx * 3;
                        b += row[i] * wx; g += row[i + 1] * wx; r += row[i + 2] * wx; w += wx;
                    }
                    line[x * 3] += b / w * wy; line[x * 3 + 1] += g / w * wy; line[x * 3 + 2] += r / w * wy;
                }
            }
            var o = output.AsSpan(y * width * 3, width * 3);
            for (var i = 0; i < o.Length; i++) o[i] = (byte)Math.Clamp(line[i] / weightY + 0.5f, 0, 255);
        });
        return new RasterImage(width, height, output, image.Dpi * width / image.Width);
    }

    static (int Index, float Weight)[][] Spans(int from, int to)
    {
        var spans = new (int, float)[to][];
        var step = from / (double)to;
        for (var i = 0; i < to; i++)
        {
            double start = i * step, end = Math.Min(from, (i + 1) * step);
            var list = new List<(int, float)>();
            for (var s = (int)start; s < Math.Ceiling(end - 1e-9) && s < from; s++)
                list.Add((s, (float)(Math.Min(end, s + 1) - Math.Max(start, s))));
            spans[i] = [.. list];
        }
        return spans;
    }

    public static RasterImage LimitLongSide(RasterImage image, int? maxLongSide)
    {
        var longSide = Math.Max(image.Width, image.Height);
        return maxLongSide is not > 0 || longSide <= maxLongSide ? image : Scale(image, maxLongSide.Value / (double)longSide);
    }

    public static RasterImage Scale(RasterImage image, double factor) => factor >= 1 ? image :
        Shrink(image, Math.Max(1, (int)Math.Round(image.Width * factor)), Math.Max(1, (int)Math.Round(image.Height * factor)));
}
