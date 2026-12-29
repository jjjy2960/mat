using System.Runtime.InteropServices;
using DocConv.Core;
using OpenCvSharp;

namespace DocConv.Imaging;

static class GeometryRenderer
{
    /// <summary>OpenCV 투영 변환이 다룰 수 있는 가장 긴 변</summary>
    const int WarpLimit = 32_766;

    public static RasterImage Render(RasterImage source, GeometryEdit edit)
    {
        var plan = GeometryPlan.Create(source, edit);
        if (!plan.IsExact) return Warp(source, plan);
        if (plan.Turns == 0 && plan.Width == source.Width && plan.Height == source.Height)
            return plan.Dpi == source.Dpi ? source : new RasterImage(source.Width, source.Height, source.Bgr, plan.Dpi);
        return Copy(source, plan);
    }

    /// <summary>90° 회전과 자르기: 픽셀 값을 바꾸지 않는다.</summary>
    static RasterImage Copy(RasterImage source, GeometryPlan plan)
    {
        var result = new byte[(long)plan.Width * plan.Height * 3];
        var (sw, sh) = (source.Width, source.Height);
        Parallel.For(0, plan.Height, row =>
        {
            var s = MemoryMarshal.Cast<byte, Pixel>(source.Bgr.AsSpan());
            var d = MemoryMarshal.Cast<byte, Pixel>(result.AsSpan()).Slice(row * plan.Width, plan.Width);
            var y = row + plan.Offset.Y;
            for (var i = 0; i < d.Length; i++)
            {
                var x = i + plan.Offset.X;
                var (sx, sy) = plan.Turns switch { 1 => (y, sh - 1 - x), 2 => (sw - 1 - x, sh - 1 - y), 3 => (sw - 1 - y, x), _ => (x, y) };
                d[i] = s[sy * sw + sx];
            }
        });
        return new RasterImage(plan.Width, plan.Height, result, plan.Dpi);
    }

    static RasterImage Warp(RasterImage source, GeometryPlan plan)
    {
        ImagingRuntime.RequireOpenCv();
        if (Math.Max(Math.Max(source.Width, source.Height), Math.Max(plan.Width, plan.Height)) > WarpLimit)
            throw new ImagingException("image-too-large", $"한 변이 {WarpLimit:N0}픽셀을 넘는 이미지는 기울기를 바로잡을 수 없습니다.");
        var result = new byte[(long)plan.Width * plan.Height * 3];
        using var from = source.AsMat();
        using var to = Pixels.AsMat(result, plan.Width, plan.Height);
        // OpenCV는 정수 좌표를 픽셀 가운데로 본다.
        var map = Homography.Translate(0.5, 0.5).Then(plan.Map).Then(Homography.Translate(-0.5, -0.5)).M;
        using var matrix = Mat.FromPixelData(3, 3, MatType.CV_64FC1, map);
        Cv2.WarpPerspective(from, to, matrix, new Size(plan.Width, plan.Height), InterpolationFlags.Cubic, BorderTypes.Replicate);
        FillOutside(to, plan.Page);
        return new RasterImage(plan.Width, plan.Height, result, plan.Dpi);
    }

    /// <summary>수평을 맞추면서 생긴 종이 밖 세모를 종이 가장자리 색으로 채운다.</summary>
    static void FillOutside(Mat image, Quad page)
    {
        var corners = Quad.Rect(image.Width, image.Height);
        if (Enumerable.Range(0, 4).All(i => Math.Abs(page[i].X - corners[i].X) < 0.6 && Math.Abs(page[i].Y - corners[i].Y) < 0.6)) return;
        const int shift = 8;
        Point[] Points(double inset)
        {
            var (cx, cy) = (Enumerable.Range(0, 4).Average(i => page[i].X), Enumerable.Range(0, 4).Average(i => page[i].Y));
            return [.. Enumerable.Range(0, 4).Select(i => new PointD(page[i].X + Math.Sign(cx - page[i].X) * inset, page[i].Y + Math.Sign(cy - page[i].Y) * inset))
                .Select(p => new Point((p.X - 0.5) * (1 << shift), (p.Y - 0.5) * (1 << shift)))];
        }
        using var outside = new Mat(image.Size(), MatType.CV_8UC1, Scalar.All(255));
        Cv2.FillConvexPoly(outside, Points(0), Scalar.All(0), LineTypes.Link8, shift);
        if (Cv2.CountNonZero(outside) == 0) return;

        var band = Math.Max(3, Math.Max(image.Width, image.Height) / 150.0);
        using var ring = new Mat(image.Size(), MatType.CV_8UC1, Scalar.All(0));
        Cv2.FillConvexPoly(ring, Points(band * 0.3), Scalar.All(255), LineTypes.Link8, shift);
        Cv2.FillConvexPoly(ring, Points(band * 1.3), Scalar.All(0), LineTypes.Link8, shift);
        image.SetTo(Pixels.Median(image, ring) ?? Scalar.All(255), outside);
    }

    [StructLayout(LayoutKind.Sequential, Pack = 1)]
    readonly struct Pixel { readonly byte _b, _g, _r; }
}
