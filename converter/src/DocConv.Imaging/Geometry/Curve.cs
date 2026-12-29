using DocConv.Core;

namespace DocConv.Imaging;

/// <summary>직선에서 조금 휜 변: 원점 + 방향·t + 법선·(at²+bt+c)</summary>
readonly record struct Curve(PointD Origin, PointD Dir, double A2, double A1, double A0)
{
    PointD Normal => new(-Dir.Y, Dir.X);
    double Bend(double t) => (A2 * t + A1) * t + A0;
    PointD At(double t) => new(Origin.X + Dir.X * t + Normal.X * Bend(t), Origin.Y + Dir.Y * t + Normal.Y * Bend(t));
    double Along(PointD p) => (p.X - Origin.X) * Dir.X + (p.Y - Origin.Y) * Dir.Y;

    /// <summary>튀는 점(손가락, 겹친 종이)을 빼고 맞춘다. 둘째 값은 맞은 점의 비율.</summary>
    public static (Curve, double)? Fit(List<PointD> points, PointD direction, double length, int samples)
    {
        var random = new Random(0);
        List<PointD> best = [];
        for (var i = 0; i < 120; i++)
        {
            var (a, b) = (points[random.Next(points.Count)], points[random.Next(points.Count)]);
            var (dx, dy) = (b.X - a.X, b.Y - a.Y);
            var l = Math.Sqrt(dx * dx + dy * dy);
            if (l <= length * 0.15) continue;
            var inside = points.Where(p => Math.Abs(dx * (p.Y - a.Y) - dy * (p.X - a.X)) / l < 1.5).ToList();
            if (inside.Count > best.Count) best = inside;
        }
        if (best.Count < 2) return null;
        var (origin, dir) = Line(best);
        if (dir.X * direction.X + dir.Y * direction.Y < 0) dir = new PointD(-dir.X, -dir.Y);

        var local = points.Select(p => (T: (p.X - origin.X) * dir.X + (p.Y - origin.Y) * dir.Y, R: -(p.X - origin.X) * dir.Y + (p.Y - origin.Y) * dir.X)).ToList();
        var keep = local.Where(p => Math.Abs(p.R) < Math.Max(3, 0.012 * length)).ToList();
        var c = (A2: 0.0, A1: 0.0, A0: 0.0);
        for (var round = 0; round < 4 && keep.Count >= 10; round++)
        {
            c = Parabola(keep, length);
            double Error((double T, double R) p) => Math.Abs(p.R - ((c.A2 * p.T + c.A1) * p.T + c.A0));
            var median = keep.Select(Error).Order().ElementAt(keep.Count / 2);
            keep = [.. local.Where(p => Error(p) < Math.Max(1, 2.5 * median))];
        }
        return (new Curve(origin, dir, c.A2, c.A1, c.A0), Math.Min(1, (double)Math.Max(best.Count, keep.Count) / samples));
    }

    /// <summary>수직 거리의 최소제곱 직선</summary>
    static (PointD, PointD) Line(List<PointD> p)
    {
        var (mx, my) = (p.Average(q => q.X), p.Average(q => q.Y));
        var xx = p.Sum(q => (q.X - mx) * (q.X - mx));
        var yy = p.Sum(q => (q.Y - my) * (q.Y - my));
        var xy = p.Sum(q => (q.X - mx) * (q.Y - my));
        var (sin, cos) = Math.SinCos(0.5 * Math.Atan2(2 * xy, xx - yy));
        return (new PointD(mx, my), new PointD(cos, sin));
    }

    static (double, double, double) Parabola(List<(double T, double R)> p, double length)
    {
        // t를 길이로 나눠 정규방정식이 안정되게 한다.
        double s0 = p.Count, s1 = 0, s2 = 0, s3 = 0, s4 = 0, r0 = 0, r1 = 0, r2 = 0;
        foreach (var (raw, r) in p)
        {
            var t = raw / length;
            var tt = t * t;
            (s1, s2, s3, s4) = (s1 + t, s2 + tt, s3 + tt * t, s4 + tt * tt);
            (r0, r1, r2) = (r0 + r, r1 + r * t, r2 + r * tt);
        }
        double Det(double a, double b, double c, double d, double e, double f, double g, double h, double i) => a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
        var det = Det(s4, s3, s2, s3, s2, s1, s2, s1, s0);
        if (Math.Abs(det) < 1e-12) return (0, 0, r0 / s0);
        var a2 = Det(r2, s3, s2, r1, s2, s1, r0, s1, s0) / det;
        var a1 = Det(s4, r2, s2, s3, r1, s1, s2, r0, s0) / det;
        var a0 = Det(s4, s3, r2, s3, s2, r1, s2, s1, r0) / det;
        return (a2 / (length * length), a1 / length, a0);
    }

    /// <summary>두 변이 near 근처에서 만나는 점(뉴턴법)</summary>
    public static PointD? Meet(Curve a, Curve b, PointD near)
    {
        var (s, t) = (a.Along(near), b.Along(near));
        for (var i = 0; i < 8; i++)
        {
            var (p, q) = (a.At(s), b.At(t));
            var (sa, sb) = (2 * a.A2 * s + a.A1, 2 * b.A2 * t + b.A1);
            var (ax, ay) = (a.Dir.X + a.Normal.X * sa, a.Dir.Y + a.Normal.Y * sa);
            var (bx, by) = (-(b.Dir.X + b.Normal.X * sb), -(b.Dir.Y + b.Normal.Y * sb));
            var det = ax * by - bx * ay;
            if (Math.Abs(det) < 1e-6) return null;
            var (ex, ey) = (q.X - p.X, q.Y - p.Y);
            s += (ex * by - bx * ey) / det;
            t += (ax * ey - ex * ay) / det;
        }
        return a.At(s);
    }
}
