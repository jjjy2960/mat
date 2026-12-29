using System.Windows.Media;
using DocConv.Core;

namespace DocConv.App;

/// <param name="Value">고른 값</param>
public sealed record Choice<T>(string Name, T Value)
{
    public override string ToString() => Name;
}

/// <summary>화면에 보이는 이름</summary>
public static class Labels
{
    public static IReadOnlyList<Choice<QualityPreset>> Quality { get; } =
        [new("원본에 가깝게", QualityPreset.NearOriginal), new("보통", QualityPreset.Normal), new("작게", QualityPreset.Small)];

    public static IReadOnlyList<Choice<ContentType>> Content { get; } =
        [new("스캔·도면 (글자와 선을 지킴)", ContentType.Paper), new("풍경·인물 사진", ContentType.Photo)];

    public static IReadOnlyList<Choice<ColorMode>> Color { get; } =
        [new("원본 색 그대로", ColorMode.Color), new("회색", ColorMode.Gray), new("흑백 (빨간 도장도 검게 됨)", ColorMode.BlackWhite)];

    public static Choice<OutputFormat> Of(OutputFormat format) => new(OutputFormatInfo.Label(format), format);

    public static string Status(ResultStatus status) => status switch
    {
        ResultStatus.Ok => "정상",
        ResultStatus.NeedsCheck => "확인 필요",
        ResultStatus.Failed => "실패",
        _ => "취소",
    };

    public static Brush StatusBrush(ResultStatus? status) => (Brush)System.Windows.Application.Current.FindResource(status switch
    {
        ResultStatus.Ok => "Good",
        ResultStatus.NeedsCheck => "Check",
        ResultStatus.Failed => "Warn",
        _ => "Sub",
    });

    /// <summary>"5" → 5,000,000. 비었거나 숫자가 아니면 null.</summary>
    public static long? Megabytes(string text) =>
        double.TryParse(text.Trim(), System.Globalization.NumberStyles.AllowDecimalPoint, System.Globalization.CultureInfo.InvariantCulture, out double mb) && mb is > 0 and < 100_000
            ? (long)(mb * SubmissionProfile.Megabyte) : null;

    public static string Megabytes(long? bytes) => bytes is { } b ? (b / (double)SubmissionProfile.Megabyte).ToString("0.###", System.Globalization.CultureInfo.InvariantCulture) : "";
}
