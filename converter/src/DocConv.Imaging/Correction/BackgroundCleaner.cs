using DocConv.Core;

namespace DocConv.Imaging;

/// <summary>배경 정리. 픽셀을 그 자리의 종이색으로 나누는 한 단계뿐이라 칠한 곳·직인·펜 색의 비율이 그대로 남는다.</summary>
static class BackgroundCleaner
{
    const int Steps = 2048;
    const double Range = 1.6;

    public static RasterImage Clean(RasterImage image, CleanEdit edit, IList<Issue>? issues)
    {
        ImagingRuntime.RequireOpenCv();
        using var mat = image.AsMat();
        if (edit.InvertBlueprint)
        {
            if (BlueprintInverter.IsBlueprint(mat)) return BlueprintInverter.Invert(image);
            issues?.Add(new Issue(IssueLevel.Warning, "blueprint-refused", "바탕이 밝은 도면이라 청사진 뒤집기를 하지 않았습니다."));
        }
        var strength = Math.Clamp(edit.Strength, 0, 100);
        if (strength == 0) return image;
        if (PaperMap.Build(mat) is not { } map)
        {
            issues?.Add(new Issue(IssueLevel.Warning, "paper-not-found", "종이 바탕을 찾지 못해 배경 정리를 하지 않았습니다."));
            return image;
        }
        if (map.AssumedShadow > 0.02)
            issues?.Add(new Issue(IssueLevel.Info, "shadow-lightened", "가장자리의 어두운 곳을 그림자로 보고 밝게 했습니다. 원래 회색으로 칠한 곳인지 확인해 주세요."));
        return Apply(image, map, strength);
    }

    static RasterImage Apply(RasterImage image, PaperMap map, int strength)
    {
        var (w, h) = (image.Width, image.Height);
        var amount = Math.Min(1, strength / 40.0);
        // 어두운 바탕(청사진)은 하얗게 만들지 않고 얼룩만 고르게 한다.
        double[] white = map.DarkGround ? [map.Ground.Item0, map.Ground.Item1, map.Ground.Item2] : [255, 255, 255];
        var gain = new float[map.Paper.Length];
        for (var i = 0; i < gain.Length; i++) gain[i] = (float)Math.Pow(white[i % 3] / map.Paper[i], amount);
        var curve = Curve(map.DarkGround ? 0 : strength);

        var result = new byte[image.Bgr.Length];
        var (sx, sy) = ((double)map.Width / w, (double)map.Height / h);
        Parallel.For(0, h, y =>
        {
            var row = new float[w * 3];
            Row(gain, map.Width, map.Height, (y + 0.5) * sy - 0.5, sx, row);
            var s = image.Bgr.AsSpan(y * w * 3, w * 3);
            var d = result.AsSpan(y * w * 3, w * 3);
            for (var i = 0; i < s.Length; i++) d[i] = curve[Math.Min(Steps - 1, (int)(s[i] * row[i]))];
        });
        return new RasterImage(w, h, result, image.Dpi);
    }

    /// <summary>작은 지도에서 한 줄을 이중선형으로 뽑아, 바로 표 번호가 되게 배율을 곱해 둔다.</summary>
    static void Row(float[] gain, int gw, int gh, double fy, double sx, float[] row)
    {
        const float unit = (float)(Steps / Range / 255);
        fy = Math.Clamp(fy, 0, gh - 1);
        var (y0, y1) = ((int)fy, Math.Min((int)fy + 1, gh - 1));
        var ty = (float)(fy - y0);
        for (var x = 0; x < row.Length / 3; x++)
        {
            var fx = Math.Clamp((x + 0.5) * sx - 0.5, 0, gw - 1);
            var (x0, x1) = ((int)fx, Math.Min((int)fx + 1, gw - 1));
            var tx = (float)(fx - x0);
            for (var c = 0; c < 3; c++)
            {
                var top = gain[(y0 * gw + x0) * 3 + c] * (1 - tx) + gain[(y0 * gw + x1) * 3 + c] * tx;
                var low = gain[(y1 * gw + x0) * 3 + c] * (1 - tx) + gain[(y1 * gw + x1) * 3 + c] * tx;
                row[x * 3 + c] = (top * (1 - ty) + low * ty) * unit;
            }
        }
    }

    /// <summary>
    /// 종이 대비 밝기 → 결과. 종이와 거의 같은 값만 흰색으로 올리고(잡티 제거), 옅은 칠·연한 선이 있는 아래쪽은 거의 그대로 둔다.
    /// </summary>
    internal static byte[] Curve(int strength)
    {
        var s = strength / 100.0;
        var (white, knee, black) = (1 - 0.065 * s, 1 - 0.13 * s, 0.1 * s);
        double Map(double r)
        {
            if (r >= white) return 1;
            var low = Math.Max(0, (r - black) / (1 - black));
            if (r <= knee) return low;
            var start = (knee - black) / (1 - black);
            return start + (1 - start) * (r - knee) / (white - knee);
        }
        return [.. Enumerable.Range(0, Steps).Select(i => (byte)Math.Round(255 * (strength == 0 ? Math.Min(1, i * Range / Steps) : Map(i * Range / Steps))))];
    }
}
