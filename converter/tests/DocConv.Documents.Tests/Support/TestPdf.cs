using System.Text;
using System.Text.RegularExpressions;

namespace DocConv.Documents.Tests.Support;

/// <summary>시험용 PDF. 실제 프로그램은 DocConv.Pdf로 쪽수를 센다.</summary>
internal static partial class TestPdf
{
    [GeneratedRegex(@"/Type\s*/Page[^s]")] private static partial Regex Page();

    public static int CountPages(string path)
    {
        var text = Encoding.Latin1.GetString(File.ReadAllBytes(path));
        return text.StartsWith("%PDF-", StringComparison.Ordinal) ? Page().Count(text) : throw new InvalidDataException("PDF가 아님");
    }

    public static string Text(int pages) =>
        "%PDF-1.4\n" + string.Concat(Enumerable.Range(1, pages).Select(i => $"{i} 0 obj<</Type /Page >>endobj\n")) + "%%EOF\n";
}
