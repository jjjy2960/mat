namespace DocConv.Core;

/// <summary>이 모듈이 붙이는 Issue.Code. 시험과 보고서가 기대므로 바꾸지 않는다.</summary>
public static class IssueCodes
{
    public const string Refused = "refused";
    public const string ReadFailed = "read-failed";
    public const string NoEngine = "no-engine";
    public const string Unsupported = "unsupported-target";
    public const string EngineCrashed = "engine-crashed";
    public const string NoOutput = "no-output";
    public const string OutputOutside = "output-outside-work";
    public const string OutputDamaged = "output-damaged";
    public const string OutputWrongKind = "output-wrong-kind";
    public const string TextMissing = "text-missing";
    public const string Garbled = "garbled-text";
    public const string PagesMissing = "pages-missing";
    public const string TooManyPages = "too-many-pages";
    public const string PageCountDiffers = "page-count-differs";
    public const string BlankPages = "blank-pages";
    public const string AllBlank = "all-pages-blank";
    public const string LandscapeHwp = "hwp-landscape";
    public const string Simplified = "simplified-conversion";
    public const string EngineFallback = "engine-fallback";
    public const string ExtensionMismatch = "extension-mismatch";
    public const string PdfPassword = "pdf-password";
    public const string OverLimit = "over-size-limit";
    public const string QualityLowered = "quality-lowered";
    public const string MetadataKept = "metadata-kept";
    public const string SaveFailed = "save-failed";
    public const string Canceled = "canceled";
    public const string Unexpected = "unexpected-error";
}
