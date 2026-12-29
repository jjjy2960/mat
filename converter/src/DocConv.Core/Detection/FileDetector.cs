namespace DocConv.Core;

/// <summary>
/// 확장자가 아니라 내용으로 형식을 판별한다. 읽기만 하고 다른 프로그램의 사용을 막지 않는다.
/// 예외를 던지지 않고, 읽을 수 없으면 RefusalReason에 이유를 담는다.
/// </summary>
public static class FileDetector
{
    private const int HeadBytes = 64 << 10;

    public static DetectedFile Detect(string path)
    {
        long length = 0;
        try
        {
            if (Directory.Exists(path)) return Refused(path, "폴더입니다. 파일을 넣어 주세요.");
            using var stream = OpenShared(path);
            length = stream.Length;
            var found = length == 0 ? FileKind.Empty : Inspect(stream, path);
            return new(path, found.Kind, length)
            {
                Encrypted = found.Encrypted,
                Distribution = found.Distribution,
                Signed = found.Signed,
                ExtensionMismatch = KindInfo.IsExtensionMismatch(path, found.Kind),
                RefusalReason = found.Reason ?? Reasons.For(found.Kind),
            };
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException or ArgumentException or NotSupportedException or System.Security.SecurityException)
        {
            return Refused(path, IoReason(e), length);
        }
    }

    internal static FileStream OpenShared(string path) =>
        new(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete, 64 << 10);

    private static Detection Inspect(Stream stream, string path)
    {
        var name = Path.GetFileName(path);
        var extension = KindInfo.ExtensionOf(path);
        var buffer = new byte[(int)Math.Min(HeadBytes, stream.Length)];
        stream.ReadExactly(buffer);
        ReadOnlySpan<byte> head = buffer;

        if (IsDrm(head)) return new Detection(FileKind.Drm) { Encrypted = true };
        if ((name.StartsWith("~$", StringComparison.Ordinal) || name.StartsWith(".~lock.", StringComparison.Ordinal)) && stream.Length < 1024) return Detection.Unknown(Reasons.OfficeTemp);
        if (head.StartsWith("PK\x03\x04"u8) || head.StartsWith("PK\x05\x06"u8)) return ZipDetector.Detect(stream);
        if (CompoundFile.HasSignature(head)) return OleDetector.Detect(stream, extension);
        if (head.StartsWith("HWP Document File V3.00"u8)) return Hwp3(head);
        if (head.StartsWith("HWP Document File V"u8)) return Detection.Unknown("너무 오래된 한글 문서입니다. 한글에서 새 형식으로 저장한 뒤 넣어 주세요.");
        if (IsPdf(head, extension)) return extension == "ai" ? FileKind.Ai : PdfHints.Detect(stream);
        if (head.StartsWith("%!PS"u8)) return IsIllustrator(head, extension) ? FileKind.Ai : FileKind.Eps;
        if (head.StartsWith("{\\rtf"u8)) return FileKind.Rtf;
        if (ImageSignatures.Detect(head, extension, stream) is { } image) return image;
        if (IsArchive(head)) return FileKind.Archive;
        if (TextDetector.Detect(head, stream.Length <= head.Length, extension) is { } text)
            // 이름은 .xlsx인데 글자뿐이면 받다가 깨졌거나 오류 화면이 저장된 것이다. 글로 바꾸면 엉뚱한 결과가 정상처럼 보인다.
            return text.Kind is FileKind.Txt && KindInfo.IsExtensionMismatch(path, FileKind.Txt) ? Detection.Unknown(Reasons.NotWhatNameSays) : text;
        return HasDrmMark(head) ? new Detection(FileKind.Drm) { Encrypted = true } : FileKind.Unknown;
    }

    // 파수, 소프트캠프, 마크애니, NASCA
    private static bool IsDrm(ReadOnlySpan<byte> h) =>
        h.StartsWith((ReadOnlySpan<byte>)[0x9B, .. " DRMONE"u8]) || h.StartsWith("SCDSA"u8) || h.StartsWith("SCD000"u8)
        || h.StartsWith("<DOCUMENT SAFER"u8) || h.StartsWith("Document SAFER"u8) || h.StartsWith("<## NASCA DRM"u8);

    // 다른 형식이 아니라고 확인된 이진 파일에서만 쓴다. 제품 이름을 적은 보통 문서를 잡지 않기 위해서다.
    private static bool HasDrmMark(ReadOnlySpan<byte> h)
    {
        var front = System.Text.Encoding.Latin1.GetString(h[..Math.Min(h.Length, 4096)]);
        return front.Contains("fasoo", StringComparison.OrdinalIgnoreCase) || front.Contains("Document SAFER", StringComparison.OrdinalIgnoreCase)
            || front.Contains("MarkAny", StringComparison.OrdinalIgnoreCase);
    }

    private static Detection Hwp3(ReadOnlySpan<byte> h)
    {
        // 서명 30바이트 + 문서 정보 96바이트 뒤가 암호 여부
        var password = h.Length >= 128 && (h[126] | h[127]) != 0;
        return new(FileKind.Hwp3) { Encrypted = password, Reason = password ? Reasons.HwpPassword : null };
    }

    private static bool IsPdf(ReadOnlySpan<byte> h, string extension)
    {
        if (h.StartsWith("%PDF-"u8)) return true;
        // 앞에 쓰레기가 조금 붙은 PDF도 열린다. 본문에 "%PDF-"를 적은 글과 헷갈리지 않게 확장자도 본다.
        return extension == "pdf" && h[..Math.Min(h.Length, 1024)].IndexOf("%PDF-"u8) >= 0;
    }

    private static bool IsIllustrator(ReadOnlySpan<byte> h, string extension) =>
        extension == "ai" || extension is not ("eps" or "ps" or "epsf") && h[..Math.Min(h.Length, 2048)].IndexOf("%%Creator: Adobe Illustrator"u8) >= 0;

    private static bool IsArchive(ReadOnlySpan<byte> h) =>
        h.StartsWith("Rar!\x1A\x07"u8) || h.StartsWith((ReadOnlySpan<byte>)[0x37, 0x7A, 0xBC, 0xAF, 0x27, 0x1C]) || h.StartsWith((ReadOnlySpan<byte>)[0x1F, 0x8B, 8])
        || h.StartsWith("ALZ\x01"u8) || h.StartsWith("EGGA"u8) || h.StartsWith("MSCF\0"u8) || h.StartsWith("BZh"u8) || h.StartsWith("PK00PK"u8)
        || h.Length > 262 && h[257..].StartsWith("ustar"u8);

    private static DetectedFile Refused(string path, string reason, long length = 0) => new(path, FileKind.Unknown, length) { RefusalReason = reason };

    internal static string IoReason(Exception e) => e switch
    {
        FileNotFoundException or DirectoryNotFoundException => "파일을 찾을 수 없습니다. 옮기거나 지웠는지 확인해 주세요.",
        UnauthorizedAccessException or System.Security.SecurityException => "파일을 읽을 권한이 없습니다.",
        PathTooLongException => "파일 경로가 너무 깁니다. 짧은 폴더로 옮긴 뒤 다시 넣어 주세요.",
        ArgumentException or NotSupportedException => "파일 경로가 올바르지 않습니다.",
        IOException io when (io.HResult & 0xFFFF) is 32 or 33 => "다른 프로그램이 파일을 쓰고 있습니다. 닫은 뒤 다시 해 주세요.",
        IOException io when OperatingSystem.IsWindows() && (io.HResult & 0xFFFF) is 112 or 39 => "디스크 공간이 모자랍니다.",
        _ => "파일을 읽는 중에 오류가 났습니다. 드라이브 연결을 확인해 주세요.",
    };
}
