namespace DocConv.Pdf.Coding;

/// <summary>
/// 가린 자리가 한 가지 색으로만 칠해졌는지 본다. JPEG은 가장자리 16점 안에 옅은 물결을 남기므로 안쪽과 가장자리의 기준이 다르다.
/// 기준값 근거: 품질 70~90 시험에서 제대로 칠한 곳은 평균 차이 0.9 이하, 5%만 비쳐도 2.8 이상.
/// </summary>
internal static class FillChecker
{
    const double MaxAverage = 1.6;
    static int Limit(int fromEdge) => fromEdge < 8 ? 90 : fromEdge < 16 ? 20 : 4;

    /// <param name="edge">바깥에서 이미 떼어 낸 점 수</param>
    public static bool IsSolid(ReadOnlySpan<byte> bgr, int width, int height, int edge)
    {
        if (width <= 0 || height <= 0) return false;
        Span<int> middle = [Median(bgr, 0), Median(bgr, 1), Median(bgr, 2)];
        double sum = 0;
        for (int y = 0, i = 0; y < height; y++)
            for (var x = 0; x < width; x++, i += 3)
            {
                var d = Math.Max(Math.Abs(bgr[i] - middle[0]), Math.Max(Math.Abs(bgr[i + 1] - middle[1]), Math.Abs(bgr[i + 2] - middle[2])));
                if (d > Limit(edge + Math.Min(Math.Min(y, height - 1 - y), Math.Min(x, width - 1 - x)))) return false;
                sum += d;
            }
        return sum <= MaxAverage * width * height;
    }

    static int Median(ReadOnlySpan<byte> p, int channel)
    {
        var histogram = new int[256];
        for (var i = channel; i < p.Length; i += 3) histogram[p[i]]++;
        int seen = 0, v = 0;
        while ((seen += histogram[v]) * 2L < p.Length / 3) v++;
        return v;
    }
}
