using System.Globalization;
using System.Text;

namespace DocConv.Pdf;

/// <summary>PDF 내용 스트림을 읽어 명령마다 피연산자(숫자는 double, 이름은 "/이름", 나머지는 null)를 알려 준다.</summary>
internal static class ContentScanner
{
    public static void Scan(ReadOnlySpan<byte> s, Action<string, IReadOnlyList<object?>> onOperator)
    {
        var operands = new List<object?>();
        for (var p = 0; ;)
        {
            p = SkipSpace(s, p);
            if (p >= s.Length) return;
            var c = s[p];
            switch (c)
            {
                case (byte)'/': operands.Add(ReadName(s, ref p)); continue;
                case (byte)'(': p = SkipString(s, p); operands.Add(null); continue;
                case (byte)'[' or (byte)']' or (byte)'{' or (byte)'}': p++; operands.Add(null); continue;
                case (byte)'<':
                    if (p + 1 < s.Length && s[p + 1] == '<') p += 2;
                    else p = After(s, p, (byte)'>');
                    operands.Add(null);
                    continue;
                case (byte)'>': p += p + 1 < s.Length && s[p + 1] == '>' ? 2 : 1; operands.Add(null); continue;
                case (byte)')': throw new FormatException("짝이 없는 괄호");
            }
            var start = p;
            while (p < s.Length && !IsSpace(s[p]) && !IsDelimiter(s[p])) p++;
            var word = s[start..p];
            if (c is >= (byte)'0' and <= (byte)'9' or (byte)'+' or (byte)'-' or (byte)'.') { operands.Add(ReadNumber(word)); continue; }
            var name = Encoding.Latin1.GetString(word);
            if (name is "true" or "false" or "null") { operands.Add(null); continue; }
            if (name == "ID") { p = SkipInlineImage(s, p); name = "BI"; }
            else if (name == "BI") { operands.Clear(); continue; }
            onOperator(name, operands);
            operands.Clear();
        }
    }

    static object? ReadNumber(ReadOnlySpan<byte> word) =>
        double.TryParse(word, NumberStyles.AllowLeadingSign | NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture, out var v) ? v : null;

    static string ReadName(ReadOnlySpan<byte> s, ref int p)
    {
        var name = new List<byte> { (byte)'/' };
        for (p++; p < s.Length && !IsSpace(s[p]) && !IsDelimiter(s[p]); p++)
        {
            if (s[p] == '#' && p + 2 < s.Length && Hex(s[p + 1]) is var h and >= 0 && Hex(s[p + 2]) is var l and >= 0) { name.Add((byte)(h << 4 | l)); p += 2; }
            else name.Add(s[p]);
        }
        return Encoding.UTF8.GetString([.. name]);
    }

    static int Hex(byte b) => char.IsAsciiHexDigit((char)b) ? Convert.ToInt32(((char)b).ToString(), 16) : -1;

    static int SkipString(ReadOnlySpan<byte> s, int p)
    {
        for (var depth = 0; p < s.Length; p++)
        {
            if (s[p] == '\\') p++;
            else if (s[p] == '(') depth++;
            else if (s[p] == ')' && --depth == 0) return p + 1;
        }
        throw new FormatException("끝나지 않은 글자열");
    }

    /// <summary>본문 이미지(BI…ID…EI)의 끝을 찾는다. 자료 안에 우연히 든 "EI"는 뒤가 글자로 이어지는지 보고 거른다.</summary>
    static int SkipInlineImage(ReadOnlySpan<byte> s, int p)
    {
        for (p++; p + 1 < s.Length; p++)
        {
            if (s[p] != 'E' || s[p + 1] != 'I' || !IsSpace(s[p - 1])) continue;
            if (p + 2 < s.Length && !IsSpace(s[p + 2])) continue;
            var tail = s[(p + 2)..Math.Min(s.Length, p + 22)];
            if (tail.IndexOfAnyExceptInRange((byte)32, (byte)126) is var bad && (bad < 0 || IsAllText(tail))) return p + 2;
        }
        throw new FormatException("끝나지 않은 본문 이미지");
    }

    static bool IsAllText(ReadOnlySpan<byte> s)
    {
        foreach (var b in s) if (b is not (>= 32 and <= 126) && !IsSpace(b) || b == 0) return false;
        return true;
    }

    static int SkipSpace(ReadOnlySpan<byte> s, int p)
    {
        while (p < s.Length)
        {
            if (s[p] == '%') { while (p < s.Length && s[p] is not ((byte)'\r' or (byte)'\n')) p++; }
            else if (IsSpace(s[p])) p++;
            else break;
        }
        return p;
    }

    static int After(ReadOnlySpan<byte> s, int p, byte end)
    {
        var i = s[p..].IndexOf(end);
        return i < 0 ? throw new FormatException("끝나지 않은 값") : p + i + 1;
    }

    static bool IsSpace(byte b) => b is 0 or 9 or 10 or 12 or 13 or 32;
    static bool IsDelimiter(byte b) => b is (byte)'(' or (byte)')' or (byte)'<' or (byte)'>' or (byte)'[' or (byte)']' or (byte)'{' or (byte)'}' or (byte)'/' or (byte)'%';
}
