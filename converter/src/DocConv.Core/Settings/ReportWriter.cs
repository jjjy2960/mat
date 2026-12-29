using System.Globalization;
using System.Net;
using System.Text;

namespace DocConv.Core;

/// <summary>변환 보고서(CSV, HTML). 파일 이름의 주민등록번호 뒷자리는 가리고, 암호는 받지도 적지도 않는다.</summary>
public static class ReportWriter
{
    private static readonly string[] Headers = ["원본", "원본 폴더", "형식", "상태", "엔진", "결과", "원본 바이트", "결과 바이트", "걸린 시간(초)", "알림"];

    public static string StatusText(ResultStatus status) => status switch
    {
        ResultStatus.Ok => "정상",
        ResultStatus.NeedsCheck => "확인 필요",
        ResultStatus.Failed => "실패",
        _ => "취소",
    };

    /// <summary>엑셀에서 바로 열리도록 UTF-8 BOM을 붙인다.</summary>
    public static string ToCsv(IEnumerable<JobResult> results)
    {
        var text = new StringBuilder("\uFEFF").AppendJoin(',', Headers).Append("\r\n");
        foreach (var result in results) text.AppendJoin(',', Row(result).Select(CsvCell)).Append("\r\n");
        return text.ToString();
    }

    public static string ToHtml(IReadOnlyCollection<JobResult> results, DateTime when)
    {
        var text = new StringBuilder("""
            <!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>변환 보고서</title>
            <style>body{font-family:'맑은 고딕',sans-serif;margin:24px;color:#222}table{border-collapse:collapse;width:100%}
            th,td{border:1px solid #ccc;padding:6px 8px;text-align:left;vertical-align:top;font-size:13px;overflow-wrap:anywhere}
            th{background:#f3f3f3}.warn{background:#fff6dd}.bad{background:#fde8e8}</style></head><body><h1>변환 보고서</h1>

            """);
        int Count(ResultStatus s) => results.Count(r => r.Status == s);
        text.Append(CultureInfo.InvariantCulture, $"<p>{when:yyyy-MM-dd HH:mm} · 모두 {results.Count}개 · 정상 {Count(ResultStatus.Ok)} · 확인 필요 {Count(ResultStatus.NeedsCheck)} · 실패 {Count(ResultStatus.Failed)} · 취소 {Count(ResultStatus.Canceled)}</p>\n<table><tr>");
        foreach (var header in Headers) text.Append("<th>").Append(header).Append("</th>");
        text.Append("</tr>\n");
        foreach (var result in results)
        {
            text.Append(result.Status switch { ResultStatus.NeedsCheck => "<tr class=\"warn\">", ResultStatus.Ok => "<tr>", _ => "<tr class=\"bad\">" });
            foreach (var cell in Row(result)) text.Append("<td>").Append(WebUtility.HtmlEncode(cell)).Append("</td>");
            text.Append("</tr>\n");
        }
        return text.Append("</table></body></html>\n").ToString();
    }

    /// <summary>"변환 보고서 20261229.csv"와 ".html"로 저장한다. 덮어쓰지 않는다.</summary>
    /// <returns>저장한 두 경로</returns>
    public static IReadOnlyList<string> Save(IReadOnlyCollection<JobResult> results, string folder, DateTime when, AppPaths? paths = null)
    {
        using var work = (paths ?? AppPaths.Default).CreateWorkFolder();
        string csv = Path.Combine(work.Path, "r.csv"), html = Path.Combine(work.Path, "r.html");
        // ToCsv가 BOM을 이미 붙였다.
        File.WriteAllText(csv, ToCsv(results), new UTF8Encoding(false));
        File.WriteAllText(html, ToHtml(results, when), new UTF8Encoding(false));
        var name = string.Create(CultureInfo.InvariantCulture, $"변환 보고서 {when:yyyyMMdd}");
        return OutputPublisher.PublishAll([(csv, name + ".csv"), (html, name + ".html")], folder, []);
    }

    private static string[] Row(JobResult r) =>
    [
        Privacy.Mask(Path.GetFileName(r.SourcePath)),
        Privacy.Mask(Path.GetDirectoryName(r.SourcePath) ?? ""),
        OutputFormatInfo.Label(r.Target),
        StatusText(r.Status),
        r.Engine,
        Privacy.Mask(Outputs(r.Outputs)),
        r.BytesBefore.ToString(CultureInfo.InvariantCulture),
        r.BytesAfter.ToString(CultureInfo.InvariantCulture),
        r.Duration.TotalSeconds.ToString("0.0", CultureInfo.InvariantCulture),
        Privacy.Mask(string.Join(" / ", r.Issues.OrderByDescending(i => i.Level).Select(i => i.Message))),
    ];

    private static string Outputs(IReadOnlyList<string> outputs) => outputs.Count switch
    {
        0 => "",
        1 => Path.GetFileName(outputs[0]),
        _ => $"{Path.GetFileName(outputs[0])} 외 {outputs.Count - 1}개",
    };

    private static string CsvCell(string value)
    {
        // "=1+1.pdf" 같은 이름을 엑셀이 수식으로 실행하지 않게 한다.
        if (value.Length > 0 && value[0] is '=' or '+' or '-' or '@' or '\t' or '\r') value = "'" + value;
        return value.AsSpan().ContainsAny(",\"\r\n") ? "\"" + value.Replace("\"", "\"\"") + "\"" : value;
    }
}
