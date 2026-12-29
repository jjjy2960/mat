using System.Globalization;
using System.Text;

namespace DocConv.Core;

/// <summary>
/// 결과 파일 이름. 쓸 수 있는 표시: {name} 원본 이름, {n} 순번(두 자리), {date} 오늘(20261229).
/// 윈도우에서 쓸 수 없는 글자·예약 이름은 바꾸고, 맥에서 온 풀어쓴 한글(NFD)은 모아쓴다.
/// </summary>
public sealed record NamingRule(string Template = "{name}")
{
    // 윈도우 이름 한도는 255자. "(2)", 쪽 번호, 확장자 자리를 남긴다.
    private const int MaxStemLength = 200;
    private const string Illegal = "\\/:*?\"<>|";

    public static NamingRule Default { get; } = new();

    /// <param name="number">배치 안의 순번(1부터)</param>
    /// <param name="page">쪽마다 나눈 결과면 쪽 번호(1부터). 이름 뒤에 "-01"처럼 붙는다.</param>
    /// <param name="extension">점 없는 확장자</param>
    public string Build(string sourcePath, string extension, DateTime date, int number = 1, int? page = null, int pageCount = 1)
    {
        var template = string.IsNullOrWhiteSpace(Template) ? "{name}" : Template;
        // 한 번에 훑어 바꾼다. 원본 이름에 "{date}"가 들어 있어도 다시 바뀌지 않는다.
        var stem = System.Text.RegularExpressions.Regex.Replace(template, @"\{(name|n|date)\}", m => m.Groups[1].Value switch
        {
            "name" => Path.GetFileNameWithoutExtension(sourcePath),
            "n" => number.ToString("00", CultureInfo.InvariantCulture),
            _ => date.ToString("yyyyMMdd", CultureInfo.InvariantCulture),
        });
        stem = CleanStem(stem);
        if (page is { } p) stem += "-" + p.ToString(new string('0', Math.Max(2, pageCount.ToString(CultureInfo.InvariantCulture).Length)), CultureInfo.InvariantCulture);
        return $"{stem}.{extension}";
    }

    /// <summary>확장자를 뺀 이름을 윈도우에서 안전한 이름으로. 이미 안전하면 그대로.</summary>
    public static string CleanStem(string stem)
    {
        var text = new StringBuilder(stem.Length);
        foreach (var rune in Compose(stem).EnumerateRunes())
        {
            // 방향을 뒤집는 글자 등 보이지 않는 글자는 확장자를 속이는 데 쓰인다.
            var category = Rune.GetUnicodeCategory(rune);
            if (category is UnicodeCategory.Format or UnicodeCategory.LineSeparator or UnicodeCategory.ParagraphSeparator) continue;
            if (category == UnicodeCategory.Control || rune == Rune.ReplacementChar || rune.IsAscii && Illegal.Contains((char)rune.Value)) text.Append('_');
            else text.Append(rune.ToString());
        }
        var clean = Shorten(text.ToString().Trim(), MaxStemLength).TrimEnd('.', ' ');
        if (clean.Length == 0) clean = "결과";
        return IsReserved(clean) ? "_" + clean : clean;
    }

    /// <summary>CON, NUL.txt, COM1 같은 이름. 확장자가 붙어도 예약 이름이다.</summary>
    public static bool IsReserved(string name)
    {
        var head = name.Split('.')[0].TrimEnd(' ').ToUpperInvariant();
        return head is "CON" or "PRN" or "AUX" or "NUL" or "CONIN$" or "CONOUT$"
            || head.Length == 4 && head[..3] is ("COM" or "LPT") && head[3] is (>= '1' and <= '9') or '¹' or '²' or '³';
    }

    private static string Compose(string text)
    {
        try { return text.Normalize(NormalizationForm.FormC); }
        catch (ArgumentException) { return text; }
    }

    private static string Shorten(string text, int max)
    {
        if (text.Length <= max) return text;
        return text[..(char.IsHighSurrogate(text[max - 1]) ? max - 1 : max)];
    }
}
