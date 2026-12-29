namespace DocConv.Core;

/// <summary>결과 형식의 확장자·이름·짝이 되는 판별 형식.</summary>
public static class OutputFormatInfo
{
    /// <summary>점 없는 소문자 확장자.</summary>
    public static string Extension(OutputFormat format) => format.ToString().ToLowerInvariant() switch { "tiff" => "tif", var x => x };

    public static string Label(OutputFormat format) => format switch
    {
        OutputFormat.Webp => "WebP",
        _ => format.ToString().ToUpperInvariant(),
    };

    public static FileKind Kind(OutputFormat format) => format switch
    {
        OutputFormat.Pdf => FileKind.Pdf,
        OutputFormat.Jpg => FileKind.Jpg,
        OutputFormat.Png => FileKind.Png,
        OutputFormat.Webp => FileKind.Webp,
        OutputFormat.Avif => FileKind.Avif,
        OutputFormat.Tiff => FileKind.Tiff,
        OutputFormat.Bmp => FileKind.Bmp,
        OutputFormat.Gif => FileKind.Gif,
        OutputFormat.Jxl => FileKind.Jxl,
        OutputFormat.Docx => FileKind.Docx,
        OutputFormat.Odt => FileKind.Odt,
        OutputFormat.Txt => FileKind.Txt,
        OutputFormat.Hwpx => FileKind.Hwpx,
        OutputFormat.Xlsx => FileKind.Xlsx,
        OutputFormat.Ods => FileKind.Ods,
        OutputFormat.Csv => FileKind.Csv,
        OutputFormat.Pptx => FileKind.Pptx,
        OutputFormat.Odp => FileKind.Odp,
        _ => FileKind.Unknown,
    };

    public static bool IsImage(OutputFormat format) => KindInfo.IsImage(Kind(format));

    /// <summary>한 파일에 여러 쪽을 담을 수 있는 이미지 형식.</summary>
    public static bool IsMultiPageImage(OutputFormat format) => format is OutputFormat.Tiff or OutputFormat.Gif;

    /// <summary>"pdf", ".JPG", "jpeg" 같은 글자를 형식으로. 모르면 null.</summary>
    public static OutputFormat? Parse(string? text) => text?.Trim().TrimStart('.').ToLowerInvariant() switch
    {
        null or "" => null,
        "jpeg" => OutputFormat.Jpg,
        "tif" => OutputFormat.Tiff,
        var s when !char.IsAsciiDigit(s[0]) && Enum.TryParse<OutputFormat>(s, true, out var f) && Enum.IsDefined(f) => f,
        _ => null,
    };
}
