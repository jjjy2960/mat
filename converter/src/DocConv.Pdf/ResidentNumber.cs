using System.Text;

namespace DocConv.Pdf;

/// <summary>주민등록번호·외국인등록번호처럼 보이는 숫자 찾기. 찾은 값은 밖으로 내보내지 않는다.</summary>
internal static class ResidentNumber
{
    public static bool IsIn(string text)
    {
        // 전각 숫자를 반각으로 바꾸고, 숫자 사이의 빈칸과 붙임표는 있어도 없는 것으로 본다.
        var s = text.Normalize(NormalizationForm.FormKC);
        for (var i = 0; i < s.Length; i++)
            if (char.IsAsciiDigit(s[i]) && (i == 0 || !char.IsAsciiDigit(s[i - 1])) && StartsHere(s, i)) return true;
        return false;
    }

    static bool StartsHere(string s, int start)
    {
        Span<int> d = stackalloc int[13];
        var n = 0;
        var gap = 0;
        var i = start;
        for (; i < s.Length && n < 13; i++)
        {
            if (char.IsAsciiDigit(s[i])) { d[n++] = s[i] - '0'; gap = 0; }
            else if (n > 0 && IsGap(s[i]) && ++gap <= 3) { }
            else return false;
        }
        if (n < 13 || i < s.Length && char.IsAsciiDigit(s[i])) return false;
        int month = d[2] * 10 + d[3], day = d[4] * 10 + d[5];
        return month is >= 1 and <= 12 && day is >= 1 and <= 31 && d[6] is >= 1 and <= 8;
    }

    static bool IsGap(char c) => char.IsWhiteSpace(c) || c is '-' or '\u2010' or '\u2011' or '\u2012' or '\u2013' or '\u2014' or '\u2212' or '\u00AD' or '.' or '\u00B7';
}
