using SkiaSharp;

namespace DocConv.HwpWorker.Typefaces;

/// <summary>글꼴 하나. PDF를 만들 때는 쓰인 글자만 남긴 사본으로 바꿔 그린다.</summary>
internal sealed class FontFace(SKTypeface typeface, bool bold) : IDisposable
{
    readonly SKTypeface full = typeface;
    readonly HashSet<int> used = [];
    readonly SKFont probe = new(typeface);
    SKTypeface? subset;
    Shaper? shaper;

    public SKTypeface Typeface => subset ?? full;
    /// <summary>굵은 글꼴 파일인지(아니면 굵게를 흉내 내야 한다)</summary>
    public bool Bold { get; } = bold;

    public bool Has(int codePoint) => probe.GetGlyph(codePoint) != 0;
    public void Use(string text)
    {
        foreach (var rune in text.EnumerateRunes()) used.Add(rune.Value);
    }

    /// <summary>쓰인 글자만 남긴 사본으로 바꾼다. Skia는 글꼴을 통째로 넣기 때문에 하지 않으면 PDF가 수십 MB가 된다.</summary>
    public void Shrink()
    {
        if (used.Count == 0 || Table("fvar")) return;
        var (data, index) = FileData(full);
        if (FontSubset.Create(data, index, used) is not { } small) return;
        subset = SKTypeface.FromData(SKData.CreateCopy(small));
        DropShaper();
    }

    public void Reset()
    {
        used.Clear();
        DropShaper();
        subset?.Dispose();
        subset = null;
    }

    void DropShaper()
    {
        shaper?.Dispose();
        shaper = null;
    }

    public (ushort[] Glyphs, uint[] Clusters, float[] Advances) Shape(string text, float size)
    {
        if (shaper is null)
        {
            var (data, index) = FileData(Typeface);
            shaper = new Shaper(data, index);
        }
        return shaper.Shape(text, size);
    }

    static (byte[] Data, int Index) FileData(SKTypeface typeface)
    {
        using var stream = typeface.OpenStream(out var index);
        var data = new byte[stream.Length];
        stream.Read(data, data.Length);
        return (data, index);
    }

    /// <summary>자모를 모아 그리는 기능이 있는지. GSUB 안의 기능 이름만 찾는다.</summary>
    public bool ComposesOldHangul => composes ??= Has(0x119E) && full.TryGetTableData(Tag("GSUB"), out var gsub) && gsub.AsSpan().IndexOf("vjmo"u8) >= 0;
    bool? composes;

    bool Table(string tag) => full.GetTableSize(Tag(tag)) > 0;

    /// <summary>글꼴 만든 곳이 문서에 넣는 것을 금지했는지(OS/2 fsType 2)</summary>
    public static bool ForbidsEmbedding(SKTypeface typeface) =>
        typeface.TryGetTableData(Tag("OS/2"), out var os2) && os2.Length >= 10 && (os2[9] & 0x0F) == 2;

    static uint Tag(string t) => (uint)(t[0] << 24 | t[1] << 16 | t[2] << 8 | t[3]);

    public void Dispose()
    {
        Reset();
        probe.Dispose();
        full.Dispose();
    }
}
