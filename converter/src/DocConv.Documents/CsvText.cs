using System.Text;
using System.Text.RegularExpressions;

namespace DocConv.Documents;

/// <param name="Csv">모든 칸을 따옴표로 감싼 쉼표 CSV. LibreOffice가 우리와 다르게 칸을 나눌 일이 없다.</param>
/// <param name="TextColumns">숫자로 읽으면 값이 달라지는 열. 1부터 센다.</param>
/// <param name="ZeroColumns">1.10처럼 숫자로 읽으면 끝의 0이 보이지 않는 열</param>
internal sealed record CsvTable(string Csv, IReadOnlyList<int> TextColumns, IReadOnlyList<int> ZeroColumns, int Rows, int Columns)
{
    /// <summary>엑셀과 LibreOffice의 시트 하나에 들어가는 크기</summary>
    public bool FitsSheet => Rows <= 1_048_576 && Columns <= 16_384;
}

/// <summary>쉼표·탭·세미콜론으로 나눈 글을 읽는다.</summary>
internal static partial class CsvText
{
    public static CsvTable Read(string text, bool isTsv)
    {
        var csv = new StringBuilder(text.Length + text.Length / 4);
        SortedSet<int> asText = [], zeros = [];
        int rows = 0, columns = 0;
        foreach (var row in Rows(text, Separator(text, isTsv)))
        {
            rows++;
            columns = Math.Max(columns, row.Count);
            for (var i = 0; i < row.Count; i++)
            {
                if (ChangesAsNumber().IsMatch(row[i])) asText.Add(i + 1);
                else if (EndsWithZero().IsMatch(row[i])) zeros.Add(i + 1);
                csv.Append(i == 0 ? "\"" : ",\"").Append(row[i].Replace("\"", "\"\"")).Append('"');
            }
            csv.Append("\r\n");
        }
        return new(csv.ToString(), [.. asText], [.. zeros.Except(asText)], rows, columns);
    }

    /// <summary>앞의 스무 줄을 가장 많이 나누는 것. 같으면 쉼표, 탭, 세미콜론 순서다.</summary>
    private static char Separator(string text, bool isTsv) =>
        isTsv && text.Contains('\t') ? '\t' : new[] { ',', '\t', ';' }.MaxBy(c => Rows(text, c).Take(20).Count(r => r.Count > 1));

    // 01012345678·-05·01.5, +82101234, 3E10(호수·부품 번호), 숫자가 16자리 이상(계좌·카드 번호). "01월"은 숫자로 읽히지 않으니 괜찮다.
    [GeneratedRegex(@"^\s*(?:[+-]?0[0-9]+(?:\.[0-9]*)?|\+[0-9.,]+|[+-]?[0-9.]+[eE][+-]?[0-9]+|[+-]?(?=(?:[.,]*[0-9]){16})[0-9.,]+)\s*$")] private static partial Regex ChangesAsNumber();
    [GeneratedRegex(@"^\s*[+-]?[0-9][0-9,]*\.[0-9]*0\s*$")] private static partial Regex EndsWithZero();

    /// <summary>따옴표 안의 구분자와 줄바꿈은 값으로 본다. 뒤에 구분자나 줄 끝이 오지 않는 따옴표는 글자다.</summary>
    internal static IEnumerable<List<string>> Rows(string text, char separator)
    {
        List<string> row = [];
        var value = new StringBuilder();
        bool quoted = false, blank = true; // blank: 이 칸에 아직 빈칸만 있음
        for (var i = 0; i < text.Length; i++)
        {
            var c = text[i];
            if (quoted)
            {
                if (c != '"') value.Append(c);
                else if (i + 1 < text.Length && text[i + 1] == '"') { value.Append(c); i++; }
                else if (EndOfValue(text, i + 1, separator) is { } end) { quoted = false; i = end - 1; }
                else value.Append(c);
            }
            else if (c == '"' && blank) { quoted = true; blank = false; value.Clear(); }
            else if (c == separator || c is '\r' or '\n')
            {
                row.Add(value.ToString());
                value.Clear();
                blank = true;
                if (c == separator) continue;
                if (c == '\r' && i + 1 < text.Length && text[i + 1] == '\n') i++;
                yield return row;
                row = [];
            }
            else
            {
                value.Append(c);
                blank &= c == ' ';
            }
        }
        if (value.Length == 0 && row.Count == 0 && blank) yield break;
        row.Add(value.ToString());
        yield return row;
    }

    /// <summary>닫는 따옴표 뒤가 빈칸뿐이고 칸이 끝나면 그 자리, 아니면 null</summary>
    private static int? EndOfValue(string text, int at, char separator)
    {
        while (at < text.Length && text[at] == ' ') at++;
        return at == text.Length || text[at] == separator || text[at] is '\r' or '\n' ? at : null;
    }
}
