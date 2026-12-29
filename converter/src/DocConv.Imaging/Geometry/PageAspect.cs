using DocConv.Core;

namespace DocConv.Imaging;

/// <summary>비스듬히 찍은 네 모서리에서 종이의 실제 너비/높이를 구한다(Zhang·He 화이트보드 방식, 사진 가운데를 광축으로 봄).</summary>
static class PageAspect
{
    /// <summary>휴대폰 기본 카메라의 초점거리/긴 변</summary>
    const double TypicalFocal = 0.75;

    public static double Estimate(Quad q, double width, double height)
    {
        var sides = BySides(q);
        var ratio = ByGeometry(q, width, height);
        // 기하 계산이 변 길이와 크게 다르면 모서리가 틀렸거나 잘라 낸 사진이다.
        return double.IsFinite(ratio) && Math.Abs(Math.Log(ratio / sides)) < 0.45 ? ratio : sides;
    }

    /// <summary>√2 용지와 거의 같으면 맞춘다. 추정 오차가 1~2%라 그대로 두면 A4가 조금 찌그러진다.</summary>
    public static double SnapToPaper(double ratio)
    {
        foreach (var a in new[] { Math.Sqrt(2), 1 / Math.Sqrt(2) })
            if (Math.Abs(ratio / a - 1) < 0.025) return a;
        return ratio;
    }

    public static double BySides(Quad q) => (q.Side(0) + q.Side(2)) / (q.Side(1) + q.Side(3));

    static double ByGeometry(Quad q, double width, double height)
    {
        // 숫자가 안정되도록 긴 변을 1로 맞춘다.
        var unit = Math.Max(width, height);
        double[] V(PointD p) => [(p.X - width / 2) / unit, (p.Y - height / 2) / unit, 1];
        var (m1, m2, m3, m4) = (V(q.A), V(q.B), V(q.D), V(q.C));
        var k2 = Dot(Cross(m1, m4), m3) / Dot(Cross(m2, m4), m3);
        var k3 = Dot(Cross(m1, m4), m2) / Dot(Cross(m3, m4), m2);
        var n2 = Sub(k2, m2, m1);
        var n3 = Sub(k3, m3, m1);
        var focal = TypicalFocal;
        // 두 방향 모두 뚜렷이 기울었을 때만 초점거리를 직접 구한다. 정면에 가까우면 0/0에 가까워 값이 튄다.
        if (Math.Abs(n2[2]) > 0.04 && Math.Abs(n3[2]) > 0.04)
        {
            var squared = -(n2[0] * n3[0] + n2[1] * n3[1]) / (n2[2] * n3[2]);
            if (squared is > 0.25 and < 6) focal = Math.Sqrt(squared);
        }
        double Length(double[] n) => (n[0] * n[0] + n[1] * n[1]) / (focal * focal) + n[2] * n[2];
        return Math.Sqrt(Length(n2) / Length(n3));
    }

    static double[] Cross(double[] a, double[] b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    static double Dot(double[] a, double[] b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    static double[] Sub(double k, double[] a, double[] b) => [k * a[0] - b[0], k * a[1] - b[1], k * a[2] - b[2]];
}
