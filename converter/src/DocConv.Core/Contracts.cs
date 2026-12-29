using System.Text.Json.Serialization;

namespace DocConv.Core;

/// <summary>내용으로 판별한 입력 형식.</summary>
public enum FileKind
{
    Unknown, Empty,
    // 문서
    Hwp3, Hwp5, Hwpx, HwpMl, Doc, Docx, Rtf, Odt, Txt, Html, Xls, Xlsx, Ods, Csv, Ppt, Pptx, Odp, Pdf,
    // 이미지
    Jpg, Png, Webp, Avif, Heic, Bmp, Gif, Tiff, Jxl, Jp2, Psd, Svg, Ico, Tga, Pcx, Pnm, Dds, Exr, Hdr, Dicom, Raw, Emf, Wmf,
    // 알아보지만 바꾸지 않는 것
    Dwg, Dxf, Eps, Ai, Djvu, Drm, Archive,
}

public enum OutputFormat { Pdf, Jpg, Png, Webp, Avif, Tiff, Bmp, Gif, Jxl, Docx, Odt, Txt, Hwpx, Xlsx, Ods, Csv, Pptx, Odp }

/// <summary>원본에 가깝게 / 보통 / 작게</summary>
public enum QualityPreset { NearOriginal, Normal, Small }

/// <summary>기본은 Paper(스캔·도면: 픽셀을 줄이지 않음). Photo는 사용자가 골랐을 때만.</summary>
public enum ContentType { Paper, Photo }

public enum ColorMode { Color, Gray, BlackWhite }

public enum ResultStatus { Ok, NeedsCheck, Failed, Canceled }

public enum IssueLevel { Info, Warning, Error }

/// <summary>사용자에게 보여 줄 한국어 메시지. Code는 시험·보고서용으로 바뀌지 않는 이름.</summary>
public sealed record Issue(IssueLevel Level, string Code, string Message);

/// <summary>형식 판별 결과. 파일을 바꾸거나 잠그지 않고 앞부분과 필요한 스트림만 읽는다.</summary>
public sealed record DetectedFile(string Path, FileKind Kind, long Length)
{
    /// <summary>열기 암호가 있음</summary>
    public bool Encrypted { get; init; }
    /// <summary>한글 배포용 문서</summary>
    public bool Distribution { get; init; }
    /// <summary>전자서명이 있는 PDF·문서</summary>
    public bool Signed { get; init; }
    /// <summary>확장자와 내용이 다름</summary>
    public bool ExtensionMismatch { get; init; }
    /// <summary>바꿀 수 없을 때의 한국어 이유. null이면 바꿀 수 있음.</summary>
    public string? RefusalReason { get; init; }
}

public sealed record ConvertOptions
{
    public QualityPreset Quality { get; init; } = QualityPreset.Normal;
    public ContentType Content { get; init; } = ContentType.Paper;
    public ColorMode Color { get; init; } = ColorMode.Color;
    /// <summary>긴 변 최대 픽셀. null이면 줄이지 않음.</summary>
    public int? MaxLongSide { get; init; }
    /// <summary>파일 하나의 최대 바이트. null이면 제한 없음.</summary>
    public long? MaxBytes { get; init; }
    /// <summary>EXIF·위치정보를 지운다.</summary>
    public bool StripMetadata { get; init; } = true;
    public bool AutoOrient { get; init; } = true;
    /// <summary>PDF 쪽을 이미지로 만들 때의 dpi</summary>
    public int RenderDpi { get; init; } = 200;
    /// <summary>원본에 dpi 정보가 없을 때 PDF 실제 크기를 정할 값</summary>
    public int AssumedDpi { get; init; } = 200;
    /// <summary>여러 쪽이면 한 파일(TIFF·PDF·GIF)로 둘지, 쪽마다 나눌지</summary>
    public bool SplitPages { get; init; }
    /// <summary>여는 암호. 기록·보고서에 남기지 않는다.</summary>
    [JsonIgnore] public string? Password { get; init; }
}

/// <param name="WorkDir">이 작업만 쓰는 빈 폴더. 엔진은 결과를 이 안에만 쓴다.</param>
public sealed record ConvertRequest(DetectedFile Source, OutputFormat Target, string WorkDir, ConvertOptions Options);

public sealed record EngineResult(bool Success, IReadOnlyList<string> Files, string Engine, IReadOnlyList<Issue> Issues)
{
    public static EngineResult Fail(string engine, string code, string message) =>
        new(false, [], engine, [new Issue(IssueLevel.Error, code, message)]);
}

/// <summary>엔진 하나. 예외 대신 EngineResult로 실패를 알린다(취소는 OperationCanceledException).</summary>
public interface IConverter
{
    string Id { get; }
    /// <summary>화면에 보이는 이름. 예: "한컴 한글", "내장 엔진"</summary>
    string DisplayName { get; }
    /// <summary>작을수록 먼저. 한글·오피스 10, rhwp 20, LibreOffice 30, 이미지·PDF 10</summary>
    int Priority { get; }
    /// <summary>이 PC에서 지금 쓸 수 있는지. 빠르게 답한다(결과를 캐시).</summary>
    bool IsAvailable { get; }
    bool CanConvert(DetectedFile source, OutputFormat target);
    Task<EngineResult> ConvertAsync(ConvertRequest request, IProgress<double>? progress, CancellationToken ct);
}

/// <summary>붙어 있는 BGR 24비트 픽셀(여백 없음, 위에서 아래). sRGB.</summary>
public sealed class RasterImage(int width, int height, byte[] bgr, double dpi = 0)
{
    public int Width { get; } = width;
    public int Height { get; } = height;
    public byte[] Bgr { get; } = bgr.LongLength == (long)width * height * 3 ? bgr : throw new ArgumentException("픽셀 수가 맞지 않습니다.", nameof(bgr));
    /// <summary>0이면 모름</summary>
    public double Dpi { get; } = dpi;
}

public readonly record struct PointD(double X, double Y);
public readonly record struct RectD(double X, double Y, double Width, double Height);
public readonly record struct SizeMm(double Width, double Height);

/// <summary>이유를 구별할 이름이 있는 오류. 크기 제한(<see cref="TooLarge"/>)과 손상을 나눠 알리는 데 쓴다.</summary>
public interface ICodedError
{
    const string TooLarge = "image-too-large";
    string Code { get; }
}

/// <summary>이미지 읽기·쓰기·바꾸기 (DocConv.Imaging)</summary>
public interface IImageService
{
    int GetPageCount(string path);
    /// <summary>방향·sRGB·흰 바탕을 적용한 픽셀. maxLongSide를 주면 미리보기 크기로 줄여 읽는다.</summary>
    RasterImage Load(string path, int page = 0, int? maxLongSide = null);
    /// <summary>위와 같고, 파일이 손상됐거나 색을 바꾼 것을 issues에 적는다.</summary>
    RasterImage Load(string path, int page, int? maxLongSide, IList<Issue>? issues, CancellationToken ct = default) => Load(path, page, maxLongSide);
    void Save(RasterImage image, string path, OutputFormat format, ConvertOptions options);
}

/// <summary>편집 목록 → 픽셀, 자동 제안 (DocConv.Imaging)</summary>
public interface IPageEditor
{
    /// <summary>편집을 모두 적용한다. 순서는 PageEdits의 설명을 따른다. pageNumber는 1부터.</summary>
    RasterImage Render(RasterImage source, PageEdits edits, int pageNumber = 1, int pageCount = 1);
    /// <summary>모서리·회전·수평·자르기까지만 적용한다(얼룩·표시·가리기 좌표의 기준 화면).</summary>
    RasterImage RenderGeometry(RasterImage source, GeometryEdit geometry);
    CornerSuggestion? SuggestCorners(RasterImage source);
    /// <summary>수평 맞춤 제안 각도(도). 믿을 수 없으면 null.</summary>
    double? SuggestStraighten(RasterImage image);
    bool LooksBlank(RasterImage image);
}

/// <param name="Corners">원본 기준 0~1, 왼위·오른위·오른아래·왼아래</param>
/// <param name="Confident">높아도 틀릴 수 있다. 반드시 사용자가 확인한다.</param>
/// <param name="AspectRatio">편 뒤의 너비/높이 추정</param>
public sealed record CornerSuggestion(IReadOnlyList<PointD> Corners, bool Confident, double AspectRatio);

/// <summary>PDF (DocConv.Pdf)</summary>
public interface IPdfService
{
    PdfInfo GetInfo(string path, string? password = null);
    RasterImage RenderPage(string path, int page, double dpi, string? password = null);
    string ExtractText(string path, int page, string? password = null);
    /// <summary>쪽을 고르고 돌려 새 PDF로 만든다(합치기·나누기·순서·빼기를 모두 이것으로).</summary>
    void Assemble(IReadOnlyList<PdfPageRef> pages, string output);
    /// <summary>글자를 살리고 안의 이미지만 줄인다. 검사에 걸리거나 이득이 없으면 원본을 그대로 복사하고 이유를 돌려준다.</summary>
    IReadOnlyList<Issue> Shrink(string input, string output, ConvertOptions options, CancellationToken ct);
    /// <summary>이미지 쪽들로 새 PDF를 처음부터 쓴다. 메타데이터를 넣지 않는다.</summary>
    IReadOnlyList<Issue> WriteImages(IEnumerable<PdfImagePage> pages, string output, ConvertOptions options, CancellationToken ct);
    void SetPassword(string input, string output, string userPassword);
    /// <summary>
    /// 만든이·제목·촬영 위치 같은 숨은 정보를 뺀 사본을 만든다. 글자와 모양은 그대로다.
    /// 서명·암호·권한 제한이 있는 파일은 그대로 복사하고 이유를 돌려준다.
    /// </summary>
    IReadOnlyList<Issue> RemoveHiddenInfo(string input, string output, CancellationToken ct) { File.Copy(input, output); return []; }
    /// <summary>가린 곳에 글자·획·메타데이터·이전 판이 남았는지 저장된 파일에서 확인한다. 빈 목록이면 안전.</summary>
    IReadOnlyList<Issue> CheckRedaction(string output, IReadOnlyList<RedactedArea> areas);
}

public sealed record PdfInfo(int PageCount, IReadOnlyList<SizeMm> PageSizes, bool Encrypted, bool Signed, bool HasText)
{
    /// <summary>만든 사람이 인쇄(그림으로 바꾸기)를 허락했는지</summary>
    public bool CanPrint { get; init; } = true;
    /// <summary>만든 사람이 글자 복사를 허락했는지</summary>
    public bool CanCopyText { get; init; } = true;
}
/// <param name="Rotate">더할 회전(0·90·180·270)</param>
public sealed record PdfPageRef(string Path, int Page, int Rotate = 0, string? Password = null);
/// <summary>JpegPath가 있으면 다시 압축하지 않고 그대로 넣는다. 없으면 Image를 옵션에 맞게 압축한다.</summary>
public sealed record PdfImagePage(RasterImage? Image, string? JpegPath, SizeMm? PageSize);
/// <param name="Area">쪽 기준 0~1</param>
public sealed record RedactedArea(int Page, RectD Area);
