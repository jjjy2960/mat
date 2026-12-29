using DocConv.Core;

namespace DocConv.Documents;

/// <summary>엔진들이 함께 쓰는 알림. Code는 바꾸지 않는다.</summary>
internal static class EngineIssues
{
    public static readonly Issue BuiltInHwp = new(IssueLevel.Warning, "BuiltInHwp", "내장 엔진으로 한 간이 변환입니다. 한글에서 보는 모양과 다를 수 있으니 확인해 주세요.");
    public static readonly Issue EditableHwp = new(IssueLevel.Warning, "EditableHwp", "편집용 파일입니다. 모양이 달라질 수 있습니다.");
    public static readonly Issue SeveralSheets = new(IssueLevel.Info, "SeveralSheets", "시트마다 파일을 하나씩 만들었습니다.");
    public static readonly Issue HtmlResources = new(IssueLevel.Info, "HtmlResources", "HTML이 따로 가리키는 그림은 들어가지 않을 수 있습니다.");
    public static readonly Issue PageCountDiffers = new(IssueLevel.Warning, "PageCountDiffers", "원본과 결과의 쪽수가 다릅니다. 확인해 주세요.");
}

/// <summary>만든 파일을 열어 본다. 종료 코드나 파일이 있다는 것만으로 성공이라고 하지 않는다.</summary>
internal static class OutputCheck
{
    /// <returns>문제가 있으면 한국어 이유, 없으면 null</returns>
    public static string? Verify(string path, OutputFormat format, Func<string, int> pdfPageCount)
    {
        try
        {
            var info = new FileInfo(path);
            if (!info.Exists) return "결과 파일이 만들어지지 않았습니다.";
            if (info.Length == 0 && format is not (OutputFormat.Csv or OutputFormat.Txt)) return "결과 파일이 비어 있습니다.";
            return format switch
            {
                OutputFormat.Pdf => VerifyPdf(path, pdfPageCount),
                OutputFormat.Docx => VerifyZip(path, "word/document.xml"),
                OutputFormat.Xlsx => VerifyZip(path, "xl/workbook.xml"),
                OutputFormat.Pptx => VerifyZip(path, "ppt/presentation.xml"),
                OutputFormat.Odt or OutputFormat.Ods or OutputFormat.Odp => VerifyZip(path, "content.xml"),
                OutputFormat.Hwpx => VerifyZip(path, "Contents/header.xml"),
                OutputFormat.Png => StartsWith(path, [0x89, 0x50, 0x4E, 0x47]) ? null : "PNG 파일이 아닙니다.",
                _ => null,
            };
        }
        catch (Exception e) when (e is IOException or InvalidDataException or UnauthorizedAccessException)
        {
            return "결과 파일을 읽을 수 없습니다.";
        }
    }

    private static string? VerifyPdf(string path, Func<string, int> pdfPageCount)
    {
        if (!StartsWith(path, "%PDF-"u8)) return "PDF 파일이 아닙니다.";
        try { return pdfPageCount(path) > 0 ? null : "PDF에 쪽이 없습니다."; }
        // 쪽수를 세는 모듈의 예외 종류를 모르므로 무엇이든 "열리지 않음"으로 본다.
        catch (Exception e) when (e is not OperationCanceledException) { return "PDF가 열리지 않습니다."; }
    }

    private static string? VerifyZip(string path, string part)
    {
        using var zip = System.IO.Compression.ZipFile.OpenRead(path);
        return zip.GetEntry(part) is { Length: > 0 } ? null : "결과 파일의 내용이 빠졌습니다.";
    }

    private static bool StartsWith(string path, ReadOnlySpan<byte> expected)
    {
        using var file = File.OpenRead(path);
        Span<byte> head = stackalloc byte[expected.Length];
        return file.ReadAtLeast(head, head.Length, throwOnEndOfStream: false) == head.Length && head.SequenceEqual(expected);
    }
}
