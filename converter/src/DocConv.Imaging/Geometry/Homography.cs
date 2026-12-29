using DocConv.Core;

namespace DocConv.Imaging;

/// <summary>3×3 투영 변환. 좌표는 픽셀 모서리 기준(첫 픽셀의 가운데가 0.5).</summary>
sealed class Homography(double[] m)
{
    public double[] M { get; } = m;

    public static Homography Identity => new([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    public static Homography Translate(double x, double y) => new([1, 0, x, 0, 1, y, 0, 0, 1]);

    /// <summary>먼저 this, 그다음 next</summary>
    public Homography Then(Homography next)
    {
        var (a, b, r) = (next.M, M, new double[9]);
        for (var i = 0; i < 3; i++)
            for (var j = 0; j < 3; j++)
                r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
        return new Homography(r);
    }

    public PointD Map(PointD p)
    {
        var w = M[6] * p.X + M[7] * p.Y + M[8];
        return new PointD((M[0] * p.X + M[1] * p.Y + M[2]) / w, (M[3] * p.X + M[4] * p.Y + M[5]) / w);
    }

    /// <summary>(0,0)-(width,height) 네모를 quad로 보내는 변환의 역, 곧 quad를 네모로 펴는 변환</summary>
    public static Homography Flatten(Quad q, double width, double height) => FromRect(q, width, height).Inverse();

    static Homography FromRect(Quad q, double w, double h)
    {
        // 단위 정사각형 → 사각형의 닫힌 해(Heckbert)
        var (dx1, dx2, dx3) = (q.B.X - q.C.X, q.D.X - q.C.X, q.A.X - q.B.X + q.C.X - q.D.X);
        var (dy1, dy2, dy3) = (q.B.Y - q.C.Y, q.D.Y - q.C.Y, q.A.Y - q.B.Y + q.C.Y - q.D.Y);
        var det = dx1 * dy2 - dx2 * dy1;
        if (Math.Abs(det) < 1e-9) throw new ImagingException("bad-corners", "모서리 네 점이 한 줄로 놓여 있습니다. 모서리를 다시 잡아 주세요.");
        var (g, k) = ((dx3 * dy2 - dx2 * dy3) / det, (dx1 * dy3 - dx3 * dy1) / det);
        return new Homography([
            (q.B.X - q.A.X + g * q.B.X) / w, (q.D.X - q.A.X + k * q.D.X) / h, q.A.X,
            (q.B.Y - q.A.Y + g * q.B.Y) / w, (q.D.Y - q.A.Y + k * q.D.Y) / h, q.A.Y,
            g / w, k / h, 1]);
    }

    public Homography Inverse()
    {
        var m = M;
        var (a, b, c) = (m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4]);
        var det = m[0] * a + m[3] * b + m[6] * c;
        double[] r =
        [
            a, b, c,
            m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5],
            m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3],
        ];
        return new Homography([.. r.Select(v => v / det)]);
    }
}
