using DocConv.Core;

namespace DocConv.Imaging;

/// <summary>픽셀 좌표의 네 모서리. 왼위·오른위·오른아래·왼아래.</summary>
readonly record struct Quad(PointD A, PointD B, PointD C, PointD D)
{
    public PointD this[int i] => (i & 3) switch { 0 => A, 1 => B, 2 => C, _ => D };

    public static Quad FromRatio(IReadOnlyList<PointD> p, int width, int height)
    {
        if (p.Count != 4) throw new ImagingException("bad-corners", "모서리는 네 개여야 합니다.");
        PointD At(int i) => new(p[i].X * width, p[i].Y * height);
        return new Quad(At(0), At(1), At(2), At(3));
    }

    public static Quad Rect(double width, double height) => new(new(0, 0), new(width, 0), new(width, height), new(0, height));

    public Quad Scale(double s) => Map(p => new PointD(p.X * s, p.Y * s));
    public Quad Map(Func<PointD, PointD> f) => new(f(A), f(B), f(C), f(D));

    public double SignedArea
    {
        get
        {
            double sum = 0;
            for (var i = 0; i < 4; i++) sum += this[i].X * this[i + 1].Y - this[i + 1].X * this[i].Y;
            return sum / 2;
        }
    }

    public double Area => Math.Abs(SignedArea);
    public double Side(int i) => Math.Sqrt(Math.Pow(this[i + 1].X - this[i].X, 2) + Math.Pow(this[i + 1].Y - this[i].Y, 2));

    /// <summary>볼록하고, 각이 50~130도이고, 너무 작지 않은지</summary>
    public bool IsPlausible(double width, double height)
    {
        if (Area < 0.08 * width * height) return false;
        for (var i = 0; i < 4; i++)
        {
            var (ux, uy) = (this[i + 3].X - this[i].X, this[i + 3].Y - this[i].Y);
            var (vx, vy) = (this[i + 1].X - this[i].X, this[i + 1].Y - this[i].Y);
            if (vx * uy - vy * ux <= 0) return false; // 시계 방향으로 볼록해야 한다
            if (Math.Abs(ux * vx + uy * vy) / (Math.Sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy)) + 1e-9) > 0.64) return false;
        }
        return true;
    }

    /// <summary>아무 순서의 네 점을 왼위부터 시계 방향으로 놓는다.</summary>
    public static Quad Order(IReadOnlyList<PointD> p)
    {
        var (cx, cy) = (p.Average(q => q.X), p.Average(q => q.Y));
        var s = p.OrderBy(q => Math.Atan2(q.Y - cy, q.X - cx)).ToArray();
        var first = Enumerable.Range(0, 4).MinBy(i => s[i].X + s[i].Y);
        return new Quad(s[first], s[(first + 1) % 4], s[(first + 2) % 4], s[(first + 3) % 4]);
    }
}
