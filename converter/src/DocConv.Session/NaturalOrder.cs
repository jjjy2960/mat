namespace DocConv.Session;

/// <summary>"2.jpg"가 "10.jpg"보다 먼저 오게 한다. 탐색기와 같은 순서.</summary>
public sealed class NaturalOrder : IComparer<string>
{
    public static readonly NaturalOrder Instance = new();

    public int Compare(string? x, string? y)
    {
        x ??= ""; y ??= "";
        int i = 0, j = 0;
        while (i < x.Length && j < y.Length)
        {
            if (char.IsAsciiDigit(x[i]) && char.IsAsciiDigit(y[j]))
            {
                var a = Digits(x, ref i);
                var b = Digits(y, ref j);
                int c = a.Length != b.Length ? a.Length - b.Length : a.SequenceCompareTo(b);
                if (c != 0) return c;
                continue;
            }
            int d = string.Compare(x, i, y, j, 1, StringComparison.CurrentCultureIgnoreCase);
            if (d != 0) return d;
            i++; j++;
        }
        int rest = (x.Length - i) - (y.Length - j);
        return rest != 0 ? rest : string.CompareOrdinal(x, y);
    }

    static ReadOnlySpan<char> Digits(string s, ref int i)
    {
        int start = i;
        while (i < s.Length && char.IsAsciiDigit(s[i])) i++;
        return s.AsSpan(start, i - start).TrimStart('0');
    }
}
