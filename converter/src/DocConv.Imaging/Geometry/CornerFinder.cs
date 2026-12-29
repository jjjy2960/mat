using DocConv.Core;
using OpenCvSharp;

namespace DocConv.Imaging;

/// <summary>사진에서 종이 네 모서리를 찾는다. 어디까지나 제안이다: 다른 종이가 겹쳐 있으면 확신이 높아도 틀릴 수 있다.</summary>
static class CornerFinder
{
    const int WorkSize = 1200;

    internal sealed record Found(Quad Quad, double Score, bool Confident);

    public static CornerSuggestion? Suggest(RasterImage source)
    {
        if (Math.Min(source.Width, source.Height) < 40) return null;
        ImagingRuntime.RequireOpenCv();
        using var full = source.AsMat();
        var (small, scale) = Pixels.Reduce(full, WorkSize);
        using (small)
        {
            if (Find(small) is not { } found) return null;
            var quad = found.Quad.Scale(1 / scale);
            double Unit(double v, double size) => Math.Clamp(v / size, 0, 1);
            var ratio = Enumerable.Range(0, 4).Select(i => new PointD(Unit(quad[i].X, source.Width), Unit(quad[i].Y, source.Height))).ToArray();
            var aspect = PageAspect.SnapToPaper(PageAspect.Estimate(quad, source.Width, source.Height));
            return new CornerSuggestion(ratio, found.Confident, aspect);
        }
    }

    internal static Found? Find(Mat bgr)
    {
        var (w, h) = (bgr.Width, bgr.Height);
        using var lab = new Mat();
        Cv2.CvtColor(bgr, lab, ColorConversionCodes.BGR2Lab);
        var edges = new EdgeFit(lab);

        var seen = new List<Quad>();
        foreach (var q in CornerCues.Candidates(bgr, lab))
            if (q.IsPlausible(w, h) && seen.All(s => Far(s, q) >= 6)) seen.Add(q);

        Found? best = null;
        foreach (var q in seen.OrderByDescending(q => edges.SideSupport(q, 9).Average() + 0.3 * Math.Min(1, q.Area / (w * h) / 0.35)).Take(6))
        {
            var refined = edges.Refine(q);
            var used = refined is not null && Far(refined.Quad, q) < 0.05 * w && refined.Quad.IsPlausible(w, h) ? refined.Quad : q;
            var sides = edges.SideSupport(used);
            var score = (sides.Min() * 0.6 + sides.Average() * 0.4) * (0.75 + 0.25 * Math.Min(1, used.Area / (w * h) / 0.35));
            if (score <= (best?.Score ?? 0)) continue;
            var inside = Enumerable.Range(0, 4).All(i => used[i].X >= 4 && used[i].X <= w - 5 && used[i].Y >= 4 && used[i].Y <= h - 5);
            best = new Found(used, score, inside && sides.Min() >= 0.85 && refined is not null && refined.Support.Min() >= 0.8 && !edges.InkCrosses(used));
        }
        return best is { Score: > 0.25 } ? best : null;
    }

    static double Far(Quad a, Quad b) => Enumerable.Range(0, 4).Max(i => Math.Max(Math.Abs(a[i].X - b[i].X), Math.Abs(a[i].Y - b[i].Y)));
}
