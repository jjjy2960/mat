using DocConv.Core;
using ImageMagick;
using PointD = DocConv.Core.PointD;

namespace DocConv.Imaging;

/// <summary>종이 위에서의 실제 해상도. 화면 표시와 경고에 쓴다.</summary>
public static class EffectiveDpi
{
    public const double Low = 200, VeryLow = 150;

    /// <summary>이 픽셀을 이 종이에 꽉 차게 놓을 때의 dpi. 종이의 가로·세로는 이미지에 맞춰 돌려 본다.</summary>
    public static double Of(int width, int height, SizeMm paper)
    {
        var p = Orient(paper, (double)width / height);
        return Math.Min(width / p.Width, height / p.Height) * 25.4;
    }

    /// <summary>모서리 안쪽이 이 종이일 때의 dpi. 사진에서 종이가 차지한 화소 수로 잰다.</summary>
    public static double OfCorners(int width, int height, IReadOnlyList<PointD> corners, SizeMm paper) =>
        Math.Sqrt(Quad.FromRatio(corners, width, height).Area / (paper.Width * paper.Height)) * 25.4;

    /// <summary>낮으면 사용자에게 보여 줄 주의. 충분하면 null.</summary>
    public static Issue? Check(double dpi) => dpi switch
    {
        <= 0 => null,
        < VeryLow => new Issue(IssueLevel.Warning, "dpi-very-low", $"해상도가 {dpi:0}dpi로 매우 낮습니다. 작은 글자와 가는 선을 읽기 어려우니 더 가까이에서 다시 찍어 주세요."),
        < Low => new Issue(IssueLevel.Info, "dpi-low", $"해상도가 {dpi:0}dpi입니다. 200dpi 이상을 권합니다."),
        _ => null,
    };

    /// <summary>종이 방향을 이미지의 가로세로 비율에 맞춘다.</summary>
    internal static SizeMm Orient(SizeMm paper, double aspect) =>
        paper.Width > paper.Height != aspect > 1 && Math.Abs(aspect - 1) > 0.02 ? new SizeMm(paper.Height, paper.Width) : paper;

    /// <summary>파일에 적힌 dpi. 모르면 0. 72·96은 카메라와 화면이 습관적으로 적는 값이라 믿지 않는다.</summary>
    internal static double FromMetadata(MagickImage image)
    {
        var d = image.Density;
        var scale = d.Units switch { DensityUnit.PixelsPerInch => 1.0, DensityUnit.PixelsPerCentimeter => 2.54, _ => 0 };
        var dpi = Math.Min(d.X, d.Y) * scale;
        if (dpi is < 30 or > 5000 || Math.Abs(dpi - 72) < 0.6 || Math.Abs(dpi - 96) < 0.6) return 0;
        return Math.Abs(dpi - Math.Round(dpi)) < 0.02 ? Math.Round(dpi) : dpi;
    }
}
