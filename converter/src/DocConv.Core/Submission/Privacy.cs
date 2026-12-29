using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace DocConv.Core;

/// <summary>주민등록번호·외국인등록번호 모양을 찾고 가린다. 날짜가 맞는 것만 본다(2020년 뒤 번호에는 검증 숫자가 없다).</summary>
public static partial class Privacy
{
    /// <summary>주민등록번호 모양의 개수.</summary>
    public static int CountResidentNumbers(string text) => ResidentNumber().Matches(Fold(text)).Count(IsDate);

    public static bool HasResidentNumber(string text) => CountResidentNumbers(text) > 0;

    /// <summary>기록·보고서에 쓰기 전에 뒷자리를 가린다. 예: 900101-1******</summary>
    public static string Mask(string text)
    {
        // Fold는 글자 수를 바꾸지 않아 찾은 자리를 원래 글에 그대로 쓸 수 있다.
        var result = new StringBuilder(text);
        foreach (Match match in ResidentNumber().Matches(Fold(text)))
        {
            if (!IsDate(match)) continue;
            var back = match.Groups["back"];
            for (var i = back.Index; i < back.Index + back.Length; i++) result[i] = '*';
        }
        return result.ToString();
    }

    private static bool IsDate(Match m) => DateTime.TryParseExact(
        (m.Groups["kind"].Value is "3" or "4" or "7" or "8" ? "20" : "19") + m.Groups["front"].Value, "yyyyMMdd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _);

    /// <summary>전각 숫자와 여러 모양의 줄표를 보통 글자로. 한 글자를 한 글자로만 바꾼다.</summary>
    private static string Fold(string text) => string.Create(text.Length, text, static (span, source) =>
    {
        for (var i = 0; i < span.Length; i++)
            span[i] = source[i] switch
            {
                >= '０' and <= '９' and var c => (char)(c - '０' + '0'),
                '‐' or '‑' or '‒' or '–' or '—' or '―' or '−' or '－' or '_' or '~' => '-',
                '\u00A0' or '\u3000' => ' ',
                var c => c,
            };
    });

    [GeneratedRegex(@"(?<![0-9])(?<front>[0-9]{6}) ?-? ?(?<kind>[1-8])(?<back>[0-9]{6})(?![0-9])")]
    private static partial Regex ResidentNumber();
}
