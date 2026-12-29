using DocConv.Core;

namespace DocConv.Pdf;

/// <summary>쪽을 칸으로 나눈 평균색. 저장한 쪽이 하얗게 비거나 뒤집히거나 색이 바뀌었는지 싸게 확인한다.</summary>
internal static class PageThumbprint
{
    const int LongSide = 480, Cell = 20;

    static (int Width, int Height) Pixels(SizeMm size)
    {
        var scale = LongSide / Math.Max(size.Width, size.Height);
        return (Math.Max(1, (int)(size.Width * scale)), Math.Max(1, (int)(size.Height * scale)));
    }

    /// <param name="size">놓일 종이 크기. 칸 수를 정한다(좁고 긴 도면은 짧은 쪽 칸이 적다).</param>
    public static float[] Of(SizeMm size, int width, int height, ReadOnlySpan<byte> bgr)
    {
        var (pw, ph) = Pixels(size);
        int columns = Math.Max(1, pw / Cell), rows = Math.Max(1, ph / Cell);
        var sum = new double[columns * rows * 3];
        var count = new int[columns * rows];
        // 큰 그림은 건너뛰며 읽는다.
        int stepX = Math.Max(1, width / 1200), stepY = Math.Max(1, height / 1200);
        for (var y = 0; y < height; y += stepY)
            for (var x = 0; x < width; x += stepX)
            {
                var cell = (int)((long)y * rows / height) * columns + (int)((long)x * columns / width);
                var i = (y * width + x) * 3;
                sum[cell * 3] += bgr[i]; sum[cell * 3 + 1] += bgr[i + 1]; sum[cell * 3 + 2] += bgr[i + 2];
                count[cell]++;
            }
        var result = new float[sum.Length];
        for (var i = 0; i < sum.Length; i++) result[i] = count[i / 3] == 0 ? -1 : (float)(sum[i] / count[i / 3]);
        return result;
    }

    public static float[] Of(SizeMm size, PdfiumDocument document, int page)
    {
        var (width, height) = Pixels(size);
        return Of(size, width, height, document.RenderRegion(page, width, height, 0, 0, width, height));
    }

    public static bool Matches(float[] a, float[] b, ColorMode color)
    {
        int bad = 0, total = 0;
        for (var i = 0; i < a.Length; i += 3)
        {
            if (a[i] < 0 || b[i] < 0) continue;
            total++;
            var d = color == ColorMode.Color
                ? Math.Max(Math.Abs(a[i] - b[i]), Math.Max(Math.Abs(a[i + 1] - b[i + 1]), Math.Abs(a[i + 2] - b[i + 2])))
                : Math.Abs(Luma(a, i) - Luma(b, i));
            if (d > 24) bad++;
        }
        return bad <= total / 33;
    }

    static float Luma(float[] p, int i) => (p[i] * 29 + p[i + 1] * 150 + p[i + 2] * 77) / 256;
}
