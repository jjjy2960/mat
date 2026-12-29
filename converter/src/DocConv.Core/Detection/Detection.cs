namespace DocConv.Core;

/// <summary>판별기들이 돌려주는 중간 결과. 경로·길이는 FileDetector가 붙인다.</summary>
internal sealed record Detection(FileKind Kind)
{
    public bool Encrypted { get; init; }
    public bool Distribution { get; init; }
    public bool Signed { get; init; }
    public string? Reason { get; init; }

    public static Detection Unknown(string reason) => new(FileKind.Unknown) { Reason = reason };
    public static implicit operator Detection(FileKind kind) => new(kind);
}

internal static class Reasons
{
    public const string Empty = "빈 파일(0바이트)입니다. 원본을 다시 받아 주세요.";
    public const string Unknown = "알 수 없는 형식입니다.";
    public const string Damaged = "파일이 손상되어 읽을 수 없습니다. 원본을 다시 받아 주세요.";
    public const string NotWhatNameSays = "확장자와 달리 내용이 글자뿐입니다. 받는 중에 깨졌을 수 있으니 원본을 다시 받아 주세요.";
    public const string Bomb = "압축을 풀면 지나치게 커지는 파일이라 열지 않습니다.";
    public const string Drm = "문서 보안(DRM)이 걸린 파일입니다. 회사 보안 프로그램에서 보안을 푼 파일을 넣어 주세요.";
    public const string Cad = "캐드 도면은 치수나 선이 빠질 수 있어 바꾸지 않습니다. 캐드에서 PDF로 저장한 뒤 넣어 주세요.";
    public const string Eps = "EPS 그림은 바꾸지 못합니다. 만든 프로그램에서 PDF나 PNG로 저장한 뒤 넣어 주세요.";
    public const string Ai = "일러스트레이터 파일은 바꾸지 못합니다. 일러스트레이터에서 PDF로 저장한 뒤 넣어 주세요.";
    public const string Djvu = "DjVu 문서는 바꾸지 못합니다. PDF로 저장한 뒤 넣어 주세요.";
    public const string Archive = "압축 파일입니다. 먼저 압축을 푼 뒤 안의 파일을 넣어 주세요.";
    public const string HwpPassword = "암호가 걸린 한글 문서입니다. 한글에서 암호를 없앤 뒤 다시 넣어 주세요.";
    public const string HwpDistribution = "배포용 한글 문서라 바꾸지 못합니다. 보낸 곳에 원본이나 PDF를 요청해 주세요.";
    public const string HwpCertificate = "인증서로 암호화한 한글 문서입니다. 한글에서 암호화를 푼 뒤 다시 넣어 주세요.";
    public const string OfficePassword = "암호가 걸린 문서입니다. 만든 프로그램에서 암호를 없앤 뒤 다시 넣어 주세요.";
    public const string OfficeTemp = "오피스가 문서를 열어 둔 동안 만드는 임시 파일입니다. 원래 문서를 넣어 주세요.";
    public const string Mail = "메일 파일입니다. 메일 프로그램에서 PDF로 저장하거나 첨부 파일을 꺼내 넣어 주세요.";

    /// <summary>바꾸지 않기로 한 형식의 이유. 바꿀 수 있는 형식이면 null.</summary>
    public static string? For(FileKind kind) => kind switch
    {
        FileKind.Unknown => Unknown,
        FileKind.Empty => Empty,
        FileKind.Drm => Drm,
        FileKind.Dwg or FileKind.Dxf => Cad,
        FileKind.Eps => Eps,
        FileKind.Ai => Ai,
        FileKind.Djvu => Djvu,
        FileKind.Archive => Archive,
        _ => null,
    };
}
