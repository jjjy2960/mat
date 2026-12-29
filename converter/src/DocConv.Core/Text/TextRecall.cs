using System.Globalization;
using System.Text;

namespace DocConv.Core;

/// <summary>원본 글자가 결과에 얼마나 남았는지. 이어진 두 글자의 묶음을 견줘 줄바꿈·표 순서 차이에 흔들리지 않는다.</summary>
public static class TextRecall
{
    private const int MinimumPairs = 20;

    /// <summary>0~1. 원본 글자가 너무 적어 잴 수 없으면 null.</summary>
    public static double? Measure(string source, string result)
    {
        // 원본은 문단 안에서만 잇는다. 표의 칸 순서는 PDF에서 달라지기 때문이다. 결과는 줄이 어디서든 바뀔 수 있어 줄을 넘어 잇는다.
        var wanted = Pairs(source, breakAtLines: true, out var total);
        if (total < MinimumPairs) return null;
        var found = Pairs(result, breakAtLines: false, out _);
        long kept = 0;
        foreach (var (pair, count) in wanted) kept += Math.Min(count, found.GetValueOrDefault(pair));
        return (double)kept / total;
    }

    private static Dictionary<int, int> Pairs(string text, bool breakAtLines, out int total)
    {
        var pairs = new Dictionary<int, int>();
        total = 0;
        var previous = '\0';
        // 글머리표·따옴표는 엔진마다 다른 글자로 바뀌므로 글자와 숫자만 본다. "모두 대문자" 서식도 있어 소문자로 맞춘다.
        foreach (var c in Normalize(text))
        {
            if (breakAtLines && c == '\n') previous = '\0';
            if (!char.IsLetterOrDigit(c)) continue;
            var letter = char.ToLowerInvariant(c);
            if (previous != '\0')
            {
                var pair = previous << 16 | letter;
                pairs[pair] = pairs.GetValueOrDefault(pair) + 1;
                total++;
            }
            previous = letter;
        }
        return pairs;
    }

    private static string Normalize(string text)
    {
        try { return text.Normalize(NormalizationForm.FormKC); }
        catch (ArgumentException) { return text; }
    }

    /// <summary>
    /// 이진 파일을 글자로 잘못 읽은 결과인지. LibreOffice는 HWP 필터가 빠지면 이런 PDF를 만들고 성공으로 끝낸다.
    /// </summary>
    public static bool LooksGarbled(string text)
    {
        int seen = 0, letters = 0, odd = 0;
        foreach (var c in text)
        {
            // 차례의 점선이나 밑줄 칸은 정상 문서에도 아주 많아 세지 않는다.
            if (char.IsWhiteSpace(c) || LeaderCharacters.Contains(c) || c is >= '\u2500' and <= '\u257F') continue;
            seen++;
            if (char.IsLetterOrDigit(c)) letters++;
            // 라틴 확장 글자와 떨어진 발음 부호(˙ ˇ ţ ÿ)는 이진 값을 글자로 읽을 때 쏟아진다.
            if (c is '\uFFFD' or (>= '\u0080' and <= '\u02FF') || CharUnicodeInfo.GetUnicodeCategory(c) is UnicodeCategory.Control or UnicodeCategory.OtherNotAssigned) odd++;
        }
        return seen >= 200 && (odd > seen * 0.3 || letters < seen * 0.3);
    }

    private const string LeaderCharacters = "._-=*~·․‥…—―";
}
