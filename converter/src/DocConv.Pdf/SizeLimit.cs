using DocConv.Core;

namespace DocConv.Pdf;

internal static class SizeLimit
{
    public static Issue? Check(long length, ConvertOptions options) => options.MaxBytes is { } max && length > max
        ? new Issue(IssueLevel.Warning, IssueCodes.OverLimit, $"결과가 {Megabytes(length)}MB로 한도 {Megabytes(max)}MB보다 큽니다.")
        : null;

    static string Megabytes(long bytes) => (bytes / 1_000_000d).ToString("0.##", System.Globalization.CultureInfo.InvariantCulture);
}
