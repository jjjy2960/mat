using System.Text;
using SkiaSharp;

namespace DocConv.HwpWorker.Typefaces;

/// <summary>
/// 문서가 바라는 글꼴 이름을 실제 글꼴로 바꾼다. 순서: 함께 주는 글꼴 → PC에 깔린 글꼴 → 비슷한 글꼴 → 대체 글꼴.
/// 함초롬 같은 한컴 글꼴은 PC에 깔려 있을 때만 쓴다.
/// </summary>
internal sealed class FontBook : IDisposable
{
    /// <summary>글자가 없을 때 찾아보는 순서. 뒤의 셋은 이 작업자와 함께 있는 대체 글꼴이다.</summary>
    static readonly string[] FallbackOrder =
        [FontNames.Batang, FontNames.Dotum, FontNames.Sans, "DocConv-Fallback-Korean", "DocConv-Fallback-Symbols", "DocConv-Fallback-Math"];

    readonly Dictionary<string, FontFace> files = new(StringComparer.OrdinalIgnoreCase);
    readonly Dictionary<(string, bool), FontFace?> installed = [];
    readonly Dictionary<(string, bool), FontFace> picked = [];
    readonly Dictionary<int, FontFace?> byCharacter = [];
    readonly List<FontFace> fallbacks;

    public FontBook(IEnumerable<string> folders)
    {
        foreach (var file in folders.Where(Directory.Exists).SelectMany(d => Directory.EnumerateFiles(d, "*.ttf").Order(StringComparer.Ordinal)))
        {
            var name = Path.GetFileNameWithoutExtension(file);
            if (files.ContainsKey(name) || SKTypeface.FromFile(file) is not { } typeface) continue;
            files[name] = new FontFace(typeface, name.EndsWith("Bold", StringComparison.Ordinal));
        }
        fallbacks = [.. FallbackOrder.Select(files.GetValueOrDefault).OfType<FontFace>()];
    }

    /// <param name="family">CSS font-family 목록</param>
    public FontFace Pick(string family, bool bold)
    {
        if (picked.TryGetValue((family, bold), out var known)) return known;
        var face = Named(family, bold) ?? Similar(family, bold) ?? Installed("Malgun Gothic", bold) ?? fallbacks.FirstOrDefault() ?? Default(bold);
        return picked[(family, bold)] = face;
    }

    /// <summary>첫 글꼴에 없는 글자를 그릴 수 있는 글꼴. 어디에도 없으면 null.</summary>
    public FontFace? For(int codePoint)
    {
        if (byCharacter.TryGetValue(codePoint, out var known)) return known;
        var face = fallbacks.FirstOrDefault(f => f.Has(codePoint));
        // 사용자 정의 영역은 글꼴마다 뜻이 달라 PC 글꼴에서 찾으면 엉뚱한 글자가 나온다.
        if (face is null && Rune.GetUnicodeCategory(new Rune(codePoint)) != System.Globalization.UnicodeCategory.PrivateUse
            && SKFontManager.Default.MatchCharacter(codePoint) is { } system && !FontFace.ForbidsEmbedding(system)
            && Remember("character:" + codePoint, false, system) is var candidate && candidate.Has(codePoint))
            face = candidate;
        return byCharacter[codePoint] = face;
    }

    /// <summary>옛한글은 자모를 모아 그리는 표(GSUB)가 있는 글꼴이라야 한다.</summary>
    public FontFace ForOldHangul(FontFace wanted) =>
        wanted.ComposesOldHangul ? wanted : fallbacks.FirstOrDefault(f => f.ComposesOldHangul) ?? wanted;

    FontFace? Named(string family, bool bold)
    {
        var names = family.Split(',').Select(part => part.Trim(' ', '\'', '"')).ToArray();
        for (var i = 0; i < names.Length; i++)
        {
            var name = names[i];
            if (FontNames.IsGeneric(name) || i > 0 && FontNames.IsLastResort(name)) continue;
            if (FontNames.BundledFor(name) is { } file && Bundled(file, bold) is { } bundled) return bundled;
            if (Installed(name, bold) is { } found) return found;
        }
        return null;
    }

    FontFace? Similar(string family, bool bold) => Bundled(FontNames.IsSerif(family) ? FontNames.Serif : FontNames.Sans, bold);

    FontFace? Bundled(string file, bool bold) =>
        bold && FontNames.BoldOf(file) is { } heavy && files.TryGetValue(heavy, out var face) ? face : files.GetValueOrDefault(file);

    FontFace? Installed(string name, bool bold)
    {
        if (installed.TryGetValue((name, bold), out var known)) return known;
        var typeface = SKFontManager.Default.MatchFamily(name, bold ? SKFontStyle.Bold : SKFontStyle.Normal);
        if (typeface is null || typeface.GlyphCount == 0 || FontFace.ForbidsEmbedding(typeface)) return installed[(name, bold)] = null;
        return Remember(name, bold, typeface);
    }

    FontFace Remember(string name, bool bold, SKTypeface typeface)
    {
        var face = new FontFace(typeface, typeface.IsBold);
        installed[(name, bold)] = face;
        return face;
    }

    FontFace Default(bool bold) => Remember("", bold, SKTypeface.Default);

    /// <summary>글자 폭(px). rhwp가 표에 없는 글꼴의 줄을 나눌 때 묻는다. font는 CSS 줄임꼴("bold 16px 바탕").</summary>
    public double Measure(string font, string text)
    {
        var at = font.IndexOf("px", StringComparison.Ordinal);
        if (at <= 0) return text.Length * 16;
        var start = font.LastIndexOf(' ', at) + 1;
        if (!float.TryParse(font.AsSpan(start, at - start), System.Globalization.CultureInfo.InvariantCulture, out var size)) size = 16;
        var head = font[..start];
        var bold = head.Contains("bold", StringComparison.Ordinal) || head.Contains("700", StringComparison.Ordinal);
        using var f = new SKFont(Pick(font[(at + 2)..], bold).Typeface, size) { LinearMetrics = true, Hinting = SKFontHinting.None };
        return f.MeasureText(text);
    }

    IEnumerable<FontFace> All => files.Values.Concat(installed.Values.OfType<FontFace>()).Distinct();
    public void Shrink() { foreach (var f in All) f.Shrink(); }
    public void Reset() { foreach (var f in All) f.Reset(); }
    public void Dispose() { foreach (var f in All) f.Dispose(); }
}
