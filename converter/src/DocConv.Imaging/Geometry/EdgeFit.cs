using DocConv.Core;
using OpenCvSharp;

namespace DocConv.Imaging;

/// <summary>Lab 이미지에서 네모의 변을 재고, 변마다 경계에 곡선을 맞춰 모서리를 픽셀보다 자세히 구한다.</summary>
sealed class EdgeFit
{
    readonly int _width, _height;
    readonly Vec3b[] _calm, _fine;

    public EdgeFit(Mat lab)
    {
        (_width, _height) = (lab.Width, lab.Height);
        using var calm = new Mat();
        using var fine = new Mat();
        Cv2.MedianBlur(lab, calm, 5);
        Cv2.GaussianBlur(lab, fine, new Size(0, 0), 1);
        calm.GetArray(out _calm);
        fine.GetArray(out _fine);
    }

    /// <summary>변마다, 안팎의 색이 한 방향으로 뚜렷이 다른 자리의 비율(0~1)</summary>
    public double[] SideSupport(Quad q, int reach = 6)
    {
        const int samples = 60;
        var result = new double[4];
        for (var side = 0; side < 4; side++)
        {
            var (start, dir, normal, length) = Side(q, side);
            var (strong, brighter) = (0, 0);
            for (var i = 0; i < samples; i++)
            {
                var t = (0.04 + 0.92 * i / (samples - 1)) * length;
                var (x, y) = (start.X + dir.X * t, start.Y + dir.Y * t);
                if (x <= 3 || x >= _width - 4 || y <= 3 || y >= _height - 4) continue;
                double gap = 0;
                for (var c = 0; c < 3; c++)
                {
                    var d = MedianAlong(x, y, normal, -1, reach, c) - MedianAlong(x, y, normal, 1, reach, c);
                    if (Math.Abs(d) > Math.Abs(gap)) gap = d;
                }
                if (Math.Abs(gap) <= 6) continue;
                strong++;
                if (gap > 0) brighter++;
            }
            result[side] = strong == 0 ? 0 : (double)strong / samples * Math.Max(brighter, strong - brighter) / strong;
        }
        return result;
    }

    /// <summary>
    /// 도면의 선이 변을 가로질러 바깥까지 이어지는지. 그러면 종이 끝이 아니라 접힌 자국이나 도면 테두리다.
    /// </summary>
    public bool InkCrosses(Quad q)
    {
        const int away = 9, least = 3;
        for (var side = 0; side < 4; side++)
        {
            var (start, dir, normal, length) = Side(q, side);
            bool[] Strokes(int offset)
            {
                var line = Enumerable.Range(0, (int)(length * 0.94)).Select(i => Sample(_fine, start.X + dir.X * (i + 0.03 * length) + normal.X * offset, start.Y + dir.Y * (i + 0.03 * length) + normal.Y * offset, 0)).ToArray();
                return [.. line.Select((v, i) => i >= 5 && i < line.Length - 5 && line[i - 5] - v > 9 && line[i + 5] - v > 9)];
            }
            var (inside, outside) = (Strokes(-away), Strokes(away));
            var crossings = 0;
            for (var i = 4; i < outside.Length - 4; i++)
                if (outside[i] && !outside[i - 1] && Enumerable.Range(i - 4, 9).Any(j => inside[j])) crossings++;
            if (crossings >= least) return true;
        }
        return false;
    }

    double MedianAlong(double x, double y, PointD n, int sign, int reach, int channel)
    {
        Span<double> v = stackalloc double[reach - 1];
        for (var o = 2; o <= reach; o++) v[o - 2] = Sample(_calm, x + sign * n.X * o, y + sign * n.Y * o, channel);
        v.Sort();
        return v.Length % 2 == 1 ? v[v.Length / 2] : (v[v.Length / 2] + v[v.Length / 2 - 1]) / 2;
    }

    public sealed record Refined(Quad Quad, double[] Support);

    /// <summary>경계에서 색이 가장 크게 바뀌는 점들에 포물선을 맞추고 이웃 변과 만나는 점을 모서리로 삼는다.</summary>
    public Refined? Refine(Quad q)
    {
        var curves = new Curve[4];
        var support = new double[4];
        for (var side = 0; side < 4; side++)
        {
            if (FitSide(q, side) is not { } fit) return null;
            (curves[side], support[side]) = fit;
        }
        var corners = new PointD[4];
        for (var i = 0; i < 4; i++)
        {
            if (Curve.Meet(curves[(i + 3) % 4], curves[i], q[i]) is not { } p) return null;
            corners[i] = p;
        }
        return new Refined(new Quad(corners[0], corners[1], corners[2], corners[3]), support);
    }

    (Curve, double)? FitSide(Quad q, int side)
    {
        const int samples = 80;
        const double radius = 9, step = 0.5;
        var (start, dir, normal, length) = Side(q, side);
        var points = new List<(PointD P, double Strength)>();
        var steps = (int)(2 * radius / step) + 1;
        var line = new double[steps * 3];
        for (var i = 0; i < samples; i++)
        {
            var t = (0.03 + 0.94 * i / (samples - 1)) * length;
            var (x, y) = (start.X + dir.X * t, start.Y + dir.Y * t);
            for (var k = 0; k < steps; k++)
                for (var c = 0; c < 3; c++)
                {
                    var o = -radius + k * step;
                    line[k * 3 + c] = Sample(_fine, x + normal.X * o, y + normal.Y * o, c);
                }
            var (best, value) = (0, -1.0);
            for (var k = 0; k + 4 < steps; k++)
            {
                double jump = 0;
                for (var c = 0; c < 3; c++) jump += Math.Abs(line[(k + 4) * 3 + c] - line[k * 3 + c]);
                if (jump > value) (best, value) = (k, jump);
            }
            var at = -radius + (best + 2) * step;
            points.Add((new PointD(x + normal.X * at, y + normal.Y * at), value));
        }
        var middle = points.Select(p => p.Strength).Order().ElementAt(samples / 2);
        var kept = points.Where(p => p.Strength > Math.Max(8, 0.35 * middle)).Select(p => p.P).ToList();
        return kept.Count < 12 ? null : Curve.Fit(kept, dir, length, samples);
    }

    double Sample(Vec3b[] image, double x, double y, int channel)
    {
        x = Math.Clamp(x, 0, _width - 1.001);
        y = Math.Clamp(y, 0, _height - 1.001);
        var (x0, y0) = ((int)x, (int)y);
        var (fx, fy) = (x - x0, y - y0);
        var i = y0 * _width + x0;
        double top = image[i][channel] * (1 - fx) + image[i + 1][channel] * fx;
        double low = image[i + _width][channel] * (1 - fx) + image[i + _width + 1][channel] * fx;
        return top * (1 - fy) + low * fy;
    }

    static (PointD Start, PointD Dir, PointD Normal, double Length) Side(Quad q, int side)
    {
        var length = q.Side(side) + 1e-9;
        var dir = new PointD((q[side + 1].X - q[side].X) / length, (q[side + 1].Y - q[side].Y) / length);
        return (q[side], dir, new PointD(dir.Y, -dir.X), length); // 시계 방향이라 법선은 바깥쪽
    }
}
