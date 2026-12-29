namespace DocConv.Core;

/// <summary>
/// PDF의 암호·전자서명 흔적. 구조를 풀지 않고 정해진 만큼만 훑는 힌트이며, 확정은 IPdfService.GetInfo가 한다.
/// Encrypted는 열기 암호뿐 아니라 인쇄·복사 제한만 걸린 PDF에서도 참이다.
/// </summary>
internal static class PdfHints
{
    private const int Chunk = 1 << 20;
    private const long SignatureScanLimit = 64L << 20;

    public static Detection Detect(Stream stream) =>
        new(FileKind.Pdf) { Encrypted = HasEncrypt(stream), Signed = HasSignature(stream) };

    private static bool HasEncrypt(Stream stream)
    {
        // 트레일러와 상호참조 스트림의 사전은 압축되지 않으며 파일 끝이나 앞(웹 최적화 PDF)에 있다.
        var tail = ReadAt(stream, Math.Max(0, stream.Length - Chunk), Chunk);
        if (HasEncryptEntry(tail) || HasEncryptEntry(ReadAt(stream, 0, Chunk))) return true;
        return LastStartXref(tail) is { } at && at < stream.Length && HasEncryptEntry(ReadAt(stream, at, 64 << 10));
    }

    private static bool HasEncryptEntry(ReadOnlySpan<byte> data)
    {
        while (true)
        {
            var at = data.IndexOf("/Encrypt"u8);
            if (at < 0) return false;
            data = data[(at + 8)..];
            var rest = SkipSpace(data);
            // "/Encrypt 12 0 R" 또는 "/Encrypt<<...". "/EncryptMetadata"는 글자가 이어지므로 걸리지 않는다.
            if (rest.StartsWith("<<"u8) || rest.Length < data.Length && rest.Length > 0 && char.IsAsciiDigit((char)rest[0])) return true;
        }
    }

    private static bool HasSignature(Stream stream)
    {
        // 서명은 중간에 있을 수 있다. 큰 파일은 앞뒤 절반씩만 본다.
        if (stream.Length <= SignatureScanLimit) return ScanSignature(stream, 0, stream.Length);
        const long half = SignatureScanLimit / 2;
        return ScanSignature(stream, stream.Length - half, half) || ScanSignature(stream, 0, half);
    }

    private static bool ScanSignature(Stream stream, long from, long length)
    {
        const int overlap = 64;
        for (var at = from; at < from + length; at += Chunk - overlap)
        {
            ReadOnlySpan<byte> data = ReadAt(stream, at, Chunk);
            while (data.IndexOf("/ByteRange"u8) is >= 0 and var hit)
            {
                data = data[(hit + 10)..];
                if (SkipSpace(data).StartsWith("["u8)) return true;
            }
        }
        return false;
    }

    private static long? LastStartXref(ReadOnlySpan<byte> tail)
    {
        var at = tail.LastIndexOf("startxref"u8);
        if (at < 0) return null;
        long value = 0;
        var digits = 0;
        foreach (var b in SkipSpace(tail[(at + 9)..]))
        {
            if (!char.IsAsciiDigit((char)b) || ++digits > 15) break;
            value = value * 10 + b - '0';
        }
        return digits is > 0 and <= 15 ? value : null;
    }

    private static ReadOnlySpan<byte> SkipSpace(ReadOnlySpan<byte> data) => data.TrimStart(" \r\n\t\f\0"u8);

    private static byte[] ReadAt(Stream stream, long at, int max)
    {
        stream.Position = at;
        var buffer = new byte[(int)Math.Clamp(stream.Length - at, 0, max)];
        var read = stream.ReadAtLeast(buffer, buffer.Length, false);
        return read == buffer.Length ? buffer : buffer[..read];
    }
}
