using System.Buffers.Binary;

namespace DocConv.Pdf.Coding;

/// <summary>
/// JPEG을 풀지 않고 구조만 읽는다. 다시 압축하지 않고 PDF에 넣을 때 필요한 값과,
/// 메타데이터(EXIF·위치·미리보기·뒤에 붙은 동영상)를 뺀 바이트를 준다.
/// </summary>
internal sealed class JpegFile
{
    public int Width { get; private set; }
    public int Height { get; private set; }
    public int Channels { get; private set; }
    public int Bits { get; private set; }
    /// <summary>파일에 적힌 dpi. 없으면 0.</summary>
    public double Dpi { get; private set; }
    /// <summary>EXIF 방향 1~8</summary>
    public int Orientation { get; private set; } = 1;
    public byte[]? IccProfile { get; private set; }
    public bool HasAdobeMarker { get; private set; }
    /// <summary>PDF의 DCTDecode가 읽는 방식(기본·확장·점진, 8비트)이고 끝까지 온전한지</summary>
    public bool CanEmbed { get; private set; }

    /// <summary>EXIF·위치·메모나 뒤에 붙은 자료처럼 WithoutMetadata가 빼는 것이 있는지. 색 프로필은 숨은 정보로 보지 않는다.</summary>
    public bool HasMetadata { get; private set; }

    readonly byte[] data;
    readonly List<(int Start, int End)> kept = [];
    readonly SortedDictionary<int, byte[]> iccParts = [];
    int end;

    JpegFile(byte[] data) => this.data = data;

    public static JpegFile? Read(string path) => Parse(File.ReadAllBytes(path));

    /// <summary>JPEG이 아니거나 크기를 알 수 없으면 null.</summary>
    public static JpegFile? Parse(byte[] data)
    {
        if (data.Length < 4 || data[0] != 0xFF || data[1] != 0xD8) return null;
        var jpeg = new JpegFile(data);
        var complete = jpeg.ReadSegments();
        jpeg.CanEmbed &= complete;
        return jpeg.Width > 0 && jpeg.Height > 0 ? jpeg : null;
    }

    bool ReadSegments()
    {
        var p = 2;
        var frames = 0;
        while (p + 4 <= data.Length)
        {
            if (data[p] != 0xFF) return false;
            var marker = data[p + 1];
            if (marker == 0xFF) { p++; continue; }
            if (marker == 0xD9) return Finish(p + 2, frames);
            var length = BinaryPrimitives.ReadUInt16BigEndian(data.AsSpan(p + 2));
            var next = p + 2 + length;
            if (length < 2 || next > data.Length) return false;
            var body = data.AsSpan(p + 4, length - 2);
            var keep = true;
            switch (marker)
            {
                case 0xE0: ReadJfif(body); break;
                case 0xE1: ReadExif(body); HasMetadata = true; keep = false; break;
                case 0xE2: ReadIcc(body); HasMetadata |= !body.StartsWith("ICC_PROFILE\0"u8); keep = false; break;
                case 0xEE: HasAdobeMarker |= body.StartsWith("Adobe"u8); break;
                case >= 0xE3 and <= 0xEF or 0xFE: HasMetadata = true; keep = false; break;
                case >= 0xC0 and <= 0xCF and not (0xC4 or 0xC8 or 0xCC):
                    frames++;
                    if (body.Length < 6) return false;
                    Bits = body[0]; Channels = body[5];
                    Height = BinaryPrimitives.ReadUInt16BigEndian(body[1..]);
                    Width = BinaryPrimitives.ReadUInt16BigEndian(body[3..]);
                    CanEmbed = marker <= 0xC2 && Bits == 8 && Channels is 1 or 3 or 4;
                    break;
            }
            if (marker == 0xDA)
            {
                // 압축 자료: 0xFF 뒤가 0이나 RST(D0~D7)가 아니면 다음 구역이다.
                while (true)
                {
                    var found = next < data.Length ? data.AsSpan(next).IndexOf((byte)0xFF) : -1;
                    if (found < 0 || next + found + 1 >= data.Length) return false;
                    next += found;
                    if (data[next + 1] is not (0 or >= 0xD0 and <= 0xD7)) break;
                    next += 2;
                }
            }
            if (keep) kept.Add((p, next));
            p = next;
        }
        return p + 2 <= data.Length && data[p] == 0xFF && data[p + 1] == 0xD9 && Finish(p + 2, frames);
    }

    bool Finish(int position, int frames)
    {
        end = position;
        HasMetadata |= data.AsSpan(end).IndexOfAnyExcept("\0\r\n "u8) >= 0;
        if (iccParts.Count > 0) IccProfile = [.. iccParts.Values.SelectMany(b => b)];
        return frames == 1;
    }

    /// <summary>화소 자료는 그대로 두고 메타데이터만 뺀 JPEG.</summary>
    public byte[] WithoutMetadata()
    {
        using var output = new MemoryStream(end);
        output.Write([0xFF, 0xD8]);
        foreach (var (start, stop) in kept) output.Write(data, start, stop - start);
        output.Write([0xFF, 0xD9]);
        return output.ToArray();
    }

    void ReadJfif(ReadOnlySpan<byte> b)
    {
        if (b.Length < 12 || !b.StartsWith("JFIF\0"u8)) return;
        double x = BinaryPrimitives.ReadUInt16BigEndian(b[8..]);
        Dpi = b[7] switch { 1 => x, 2 => x * 2.54, _ => Dpi };
    }

    void ReadIcc(ReadOnlySpan<byte> b)
    {
        if (b.Length > 14 && b.StartsWith("ICC_PROFILE\0"u8)) iccParts[b[12]] = b[14..].ToArray();
    }

    void ReadExif(ReadOnlySpan<byte> b)
    {
        if (b.Length < 14 || !b.StartsWith("Exif\0\0"u8)) return;
        b = b[6..];
        var little = b[0] == 'I';
        uint U16(ReadOnlySpan<byte> s) => little ? BinaryPrimitives.ReadUInt16LittleEndian(s) : BinaryPrimitives.ReadUInt16BigEndian(s);
        uint U32(ReadOnlySpan<byte> s) => little ? BinaryPrimitives.ReadUInt32LittleEndian(s) : BinaryPrimitives.ReadUInt32BigEndian(s);
        var directory = U32(b[4..]);
        if (directory + 2 > b.Length) return;
        double resolution = 0;
        uint unit = 2;
        for (int i = 0, n = (int)U16(b[(int)directory..]); i < n; i++)
        {
            var at = (int)directory + 2 + i * 12;
            if (at + 12 > b.Length) break;
            var entry = b.Slice(at, 12);
            switch (U16(entry))
            {
                case 0x0112 when U16(entry[8..]) is >= 1 and <= 8 and var o: Orientation = (int)o; break;
                case 0x011A when U32(entry[8..]) is var offset && offset + 8 <= b.Length:
                    resolution = U32(b[(int)offset..]) / (double)Math.Max(1, U32(b[((int)offset + 4)..]));
                    break;
                case 0x0128: unit = U16(entry[8..]); break;
            }
        }
        if (resolution > 0 && unit is 2 or 3) Dpi = unit == 3 ? resolution * 2.54 : resolution;
    }

    /// <summary>sRGB와 같게 봐도 되는지. 프로필이 없으면 sRGB로 본다.</summary>
    public bool IsSrgb
    {
        get
        {
            if (IccProfile is not { } icc) return true;
            if (Channels == 1) return false; // 회색 프로필은 감마가 제각각이다.
            // 흔한 프로필 이름은 desc 태그에 ASCII 또는 UTF-16으로 들어 있다.
            return Contains(icc, "sRGB", false) || Contains(icc, "sRGB", true);
        }
    }

    static bool Contains(ReadOnlySpan<byte> data, string text, bool wide) =>
        data.IndexOf(wide ? System.Text.Encoding.BigEndianUnicode.GetBytes(text) : System.Text.Encoding.ASCII.GetBytes(text)) >= 0;
}
