using System.Text;
using System.Text.RegularExpressions;

namespace DocConv.Documents;

/// <summary>CSV·TSV를 읽어 쉼표 CSV로 맞추고, 숫자로 읽으면 내용이 바뀌는 열을 찾는다.</summary>
internal static partial class CsvText
{
    /// <summary>탭으로 나눈 글은 쉼표 CSV로 바꾸고, 나머지는 그대로 둔다.</summary>
    public static string ToCommas(string text, bool isTsv)
    {
        var end = text.AsSpan().IndexOfAny('\r', '\n');
        var first = end < 0 ? text : text[..end];
        if (!first.Contains('\t') || (!isTsv && first.Contains(','))) return text;
        var result = new StringBuilder(text.Length + text.Length / 4);
        foreach (var row in Rows(text, '\t'))
            result.AppendJoin(',', row.Select(v => '"' + v.Replace("\"", "\"\"") + '"')).Append("\r\n");
        return result.ToString();
    }

    /// <summary>앞자리 0(전화번호·우편번호), 16자리 이상(계좌·카드 번호)처럼 숫자로 읽으면 달라지는 값이 든 열. 1부터 센다.</summary>
    public static IReadOnlyList<int> TextColumns(string text)
    {
        var columns = new SortedSet<int>();
        foreach (var row in Rows(text, ','))
            for (var i = 0; i < row.Count; i++)
                if (ChangesAsNumber().IsMatch(row[i])) columns.Add(i + 1);
        return [.. columns];
    }

    // 01012345678, -05, +82101234, 3E10(호수·부품 번호), 12345678901234567890
    [GeneratedRegex(@"^\s*[+-]?0[0-9]|^\s*\+[0-9]|^\s*[0-9]+[eE][+-]?[0-9]+\s*$|[0-9]{16}")] private static partial Regex ChangesAsNumber();

    /// <summary>따옴표 안의 구분자와 줄바꿈은 값으로 본다.</summary>
    internal static IEnumerable<List<string>> Rows(string text, char separator)
    {
        List<string> row = [];
        var value = new StringBuilder();
        var quoted = false;
        for (var i = 0; i < text.Length; i++)
        {
            var c = text[i];
            if (quoted)
            {
                if (c != '"') value.Append(c);
                else if (i + 1 < text.Length && text[i + 1] == '"') { value.Append(c); i++; }
                else quoted = false;
            }
            else if (c == '"' && value.Length == 0) quoted = true;
            else if (c == separator || c is '\r' or '\n')
            {
                row.Add(value.ToString());
                value.Clear();
                if (c == separator) continue;
                if (c == '\r' && i + 1 < text.Length && text[i + 1] == '\n') i++;
                yield return row;
                row = [];
            }
            else value.Append(c);
        }
        if (value.Length == 0 && row.Count == 0) yield break;
        row.Add(value.ToString());
        yield return row;
    }
}
