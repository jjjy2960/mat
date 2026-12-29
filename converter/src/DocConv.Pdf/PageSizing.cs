using DocConv.Core;

namespace DocConv.Pdf;

/// <summary>화소 수와 dpi로 종이의 실제 크기를 정한다.</summary>
internal static class PageSizing
{
    /// <summary>72·96은 카메라와 화면 프로그램이 습관처럼 적는 값이라 실제 크기로 믿지 않는다.</summary>
    const double LeastCredibleDpi = 100;

    public static bool IsKnown(double dpi) => dpi is >= LeastCredibleDpi and <= 4800;

    public static SizeMm FromPixels(int width, int height, double dpi, int assumedDpi)
    {
        var d = IsKnown(dpi) ? dpi : Math.Max(1, assumedDpi);
        return new SizeMm(width / d * 25.4, height / d * 25.4);
    }

    /// <summary>가로·세로 가운데 낮은 쪽 dpi</summary>
    public static double EffectiveDpi(int width, int height, SizeMm size) => Math.Min(width / size.Width, height / size.Height) * 25.4;

    /// <summary>미리 정한 PDF 이미지 해상도: 원본에 가깝게 300, 보통 200, 작게 150</summary>
    public static int TargetDpi(QualityPreset quality) => quality switch { QualityPreset.NearOriginal => 300, QualityPreset.Small => 150, _ => 200 };

    /// <summary>목표의 1.3배를 넘을 때만 줄인다. 줄이지 않으면 1.</summary>
    public static double ScaleTo(double dpi, int target) => dpi > target * 1.3 ? target / dpi : 1;
}
