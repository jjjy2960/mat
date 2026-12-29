namespace DocConv.Pdf;

/// <summary>줄이기 전후의 PDF가 같은지: 쪽수, 크기, 글자, 그리고 모든 쪽을 그린 모습.</summary>
internal static class PdfComparer
{
    const int Block = 8;

    /// <summary>모습이 달라진 쪽(0부터). 쪽수·크기·글자처럼 바뀌면 안 되는 것이 다르면 null.</summary>
    public static List<int>? ChangedPages(PdfiumDocument a, PdfiumDocument b, CancellationToken ct)
    {
        if (a.PageCount != b.PageCount) return null;
        var changed = new List<int>();
        for (var i = 0; i < a.PageCount; i++)
        {
            ct.ThrowIfCancellationRequested();
            var size = a.PageSize(i);
            if (size != b.PageSize(i) || a.Text(i) != b.Text(i)) return null;
            if (!LooksSame(a, b, i, size)) changed.Add(i);
        }
        return changed;
    }

    static bool LooksSame(PdfiumDocument a, PdfiumDocument b, int page, (double Width, double Height) size)
    {
        // 100dpi, 큰 도면은 긴 변 2400점까지
        var scale = Math.Min(100 / 72d, 2400 / Math.Max(size.Width, size.Height));
        int w = Math.Max(Block, (int)(size.Width * scale)), h = Math.Max(Block, (int)(size.Height * scale));
        return BlocksMatch(a.RenderRegion(page, w, h, 0, 0, w, h), b.RenderRegion(page, w, h, 0, 0, w, h), w, h);
    }

    /// <summary>압축으로 생기는 잡티와 흐려짐은 봐주고, 8×8점 칸의 평균색이 달라지면 다르다고 본다.</summary>
    internal static bool BlocksMatch(byte[] a, byte[] b, int width, int height)
    {
        int blocks = 0, off = 0;
        for (var y = 0; y + Block <= height; y += Block)
            for (var x = 0; x + Block <= width; x += Block)
            {
                int db = 0, dg = 0, dr = 0;
                for (var v = y; v < y + Block; v++)
                    for (int k = (v * width + x) * 3, end = k + Block * 3; k < end; k += 3) { db += a[k] - b[k]; dg += a[k + 1] - b[k + 1]; dr += a[k + 2] - b[k + 2]; }
                var worst = Math.Max(Math.Abs(db), Math.Max(Math.Abs(dg), Math.Abs(dr))) / (Block * Block);
                blocks++;
                if (worst > 40) return false;
                if (worst > 14) off++;
            }
        return off * 200 <= blocks;
    }
}
