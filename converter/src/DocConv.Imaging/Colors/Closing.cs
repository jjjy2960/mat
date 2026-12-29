using System.Numerics;

namespace DocConv.Imaging;

/// <summary>size보다 가는 어두운 획을 주변 밝기로 메운 그림(회색조 닫기). 흑백 변환이 OpenCV 없이도 되도록 직접 계산한다.</summary>
static class Closing
{
    public static byte[] Apply(byte[] gray, int width, int height, int size)
    {
        var image = (byte[])gray.Clone();
        // 창 크기를 1, 2, 4…로 늘리며 최댓값(앞쪽 창)을 구하고, 같은 방식으로 최솟값(뒤쪽 창)을 구한다.
        foreach (var step in Steps(size)) Parallel.For(0, height, y => Raise(image.AsSpan(y * width, width), step));
        foreach (var step in Steps(size)) Raise(image, step * width);
        foreach (var step in Steps(size)) Parallel.For(0, height, y => Lower(image.AsSpan(y * width, width), step));
        foreach (var step in Steps(size)) Lower(image, step * width);
        return image;
    }

    static IEnumerable<int> Steps(int size)
    {
        for (var reached = 1; reached < size;)
        {
            var step = Math.Min(reached, size - reached);
            yield return step;
            reached += step;
        }
    }

    static void Raise(Span<byte> a, int step)
    {
        var (i, last, wide) = (0, a.Length - step, Vector<byte>.Count);
        for (; i <= last - wide; i += wide) Vector.Max(new Vector<byte>(a[i..]), new Vector<byte>(a[(i + step)..])).CopyTo(a[i..]);
        for (; i < last; i++) a[i] = Math.Max(a[i], a[i + step]);
    }

    static void Lower(Span<byte> a, int step)
    {
        var (i, wide) = (a.Length, Vector<byte>.Count);
        for (; i - wide >= step; i -= wide) Vector.Min(new Vector<byte>(a[(i - wide)..]), new Vector<byte>(a[(i - wide - step)..])).CopyTo(a[(i - wide)..]);
        for (i--; i >= step; i--) a[i] = Math.Min(a[i], a[i - step]);
    }
}
