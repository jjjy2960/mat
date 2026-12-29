using System.Buffers.Binary;

namespace DocConv.Core;

/// <summary>이미지 파일의 촬영 위치·만든이 같은 숨은 정보를 찾고, 화소는 그대로 둔 채 지운다. 알 수 없으면 있다고 답한다.</summary>
internal static class HiddenInfo
{
    // 문서 이름, 설명, 제조사, 기종, 쪽 이름, 프로그램, 날짜, 만든이, 컴퓨터, 잉크 대상, XMP, 저작권, IPTC, 포토샵, EXIF, GPS
    private static readonly HashSet<ushort> TiffTags = [269, 270, 271, 272, 285, 305, 306, 315, 316, 337, 700, 33432, 33723, 34377, 34665, 34853];
    private static readonly HashSet<string> PngPicture = ["cHRM", "gAMA", "iCCP", "sBIT", "sRGB", "bKGD", "hIST", "tRNS", "pHYs", "sPLT", "acTL", "fcTL", "fdAT", "cICP", "mDCV", "cLLI"];

    public static bool MayExist(string path, FileKind kind)
    {
        try
        {
            var data = File.ReadAllBytes(path);
            return kind switch
            {
                FileKind.Jpg or FileKind.Png or FileKind.Tiff => Remove(data, kind) is not { } clean || !clean.AsSpan().SequenceEqual(data),
                FileKind.Gif => Gif(data),
                FileKind.Bmp => false,
                _ => new[] { "Exif", "EXIF", "XMP ", "xpacket", "ns.adobe.com" }.Any(m => data.AsSpan().IndexOf(System.Text.Encoding.ASCII.GetBytes(m)) >= 0),
            };
        }
        catch (Exception e) when (IsBadFile(e)) { return true; }
    }

    /// <summary>화소를 다시 압축하지 않고 숨은 정보만 뺀 파일을 쓴다. 할 수 없으면 false.</summary>
    public static bool TryRemove(string path, FileKind kind, string output)
    {
        try
        {
            if (Remove(File.ReadAllBytes(path), kind) is not { } clean) return false;
            File.WriteAllBytes(output, clean);
            return true;
        }
        catch (Exception e) when (IsBadFile(e)) { return false; }
    }

    private static bool IsBadFile(Exception e) => e is IOException or ArgumentException or IndexOutOfRangeException or OverflowException;

    private static byte[]? Remove(byte[] data, FileKind kind) => kind switch
    {
        FileKind.Jpg => Jpg(data),
        FileKind.Png => Png(data),
        FileKind.Tiff => Tiff([.. data]),
        _ => null,
    };

    private static byte[]? Jpg(ReadOnlySpan<byte> data)
    {
        using var output = new MemoryStream(data.Length);
        output.Write(data[..2]);
        for (var at = 2; ;)
        {
            if (data[at] != 0xFF) return null;
            var marker = data[at + 1];
            if (marker == 0xFF) { at++; continue; }
            if (marker == 0xD9)
            {
                output.Write(data.Slice(at, 2)); // 뒤에 붙은 동영상이나 다른 사진은 버린다
                return output.ToArray();
            }
            var next = at + 2 + BinaryPrimitives.ReadUInt16BigEndian(data[(at + 2)..]);
            var body = data[(at + 4)..next];
            if (marker == 0xDA)
                // 압축 자료: 0xFF 뒤가 0이나 RST(D0~D7)가 아니면 다음 구역이다
                while (data[next] != 0xFF || data[next + 1] is 0 or >= 0xD0 and <= 0xD7) next++;
            var picture = marker switch
            {
                0xE0 => body.StartsWith("JFIF\0"u8),
                0xE2 => body.StartsWith("ICC_PROFILE\0"u8),
                0xEE => body.StartsWith("Adobe"u8),
                >= 0xE1 and <= 0xEF or 0xFE => false,
                _ => true,
            };
            if (picture) output.Write(data[at..next]);
            else if (marker == 0xE1 && body.StartsWith("Exif\0\0"u8)) output.Write(Shape(body[6..]));
            at = next;
        }
    }

    /// <summary>사진이 눕지 않도록 방향과 해상도만 남긴 EXIF. 남길 것이 없으면 빈 값.</summary>
    private static byte[] Shape(ReadOnlySpan<byte> exif)
    {
        var tiff = new TiffBytes(exif[0] == 'I');
        ushort turn = 1, unit = 2;
        uint[]? x = null, y = null;
        var at = tiff.U32(exif, 4);
        for (int i = 0, count = tiff.U16(exif, at); i < count; i++)
        {
            var entry = exif.Slice(at + 2 + i * 12, 12);
            uint[] Ratio(ReadOnlySpan<byte> all, ReadOnlySpan<byte> e) => [(uint)tiff.U32(all, tiff.U32(e, 8)), (uint)tiff.U32(all, tiff.U32(e, 8) + 4)];
            switch (tiff.U16(entry, 0))
            {
                case 274: turn = tiff.U16(entry, 8); break;
                case 282: x = Ratio(exif, entry); break;
                case 283: y = Ratio(exif, entry); break;
                case 296: unit = tiff.U16(entry, 8); break;
            }
        }
        if (turn is < 2 or > 8 && (x is null || y is null)) return [];
        x ??= [72, 1];
        y ??= [72, 1];
        using var output = new MemoryStream();
        void Put16(int v) => output.Write([(byte)(v >> 8), (byte)v]);
        void Put32(uint v) { Put16((int)(v >> 16)); Put16((int)(v & 0xFFFF)); }
        void Entry(int tag, int type, uint value) { Put16(tag); Put16(type); Put32(1); Put32(value); }
        output.Write([0xFF, 0xE1]);
        Put16(2 + 6 + 8 + 2 + 4 * 12 + 4 + 16);
        output.Write("Exif\0\0MM"u8);
        Put16(42); Put32(8); Put16(4);
        Entry(274, 3, (uint)(turn is >= 1 and <= 8 ? turn : 1) << 16);
        Entry(282, 5, 62); Entry(283, 5, 70);
        Entry(296, 3, (uint)unit << 16);
        Put32(0); Put32(x[0]); Put32(x[1]); Put32(y[0]); Put32(y[1]);
        return output.ToArray();
    }

    private static byte[]? Png(ReadOnlySpan<byte> data)
    {
        using var output = new MemoryStream(data.Length);
        output.Write(data[..8]);
        for (var at = 8; ;)
        {
            var type = System.Text.Encoding.ASCII.GetString(data.Slice(at + 4, 4));
            var next = checked(at + 12 + (int)BinaryPrimitives.ReadUInt32BigEndian(data[at..]));
            if (type == "eXIf" && Shape(data[(at + 8)..(next - 4)]) is { Length: > 0 } shape && shape[29] != 1) return null; // 돌려 놓은 그림은 다시 저장해야 한다
            if (char.IsAsciiLetterUpper(type[0]) || PngPicture.Contains(type)) output.Write(data[at..next]);
            if (type == "IEND") return output.ToArray();
            at = next;
        }
    }

    private readonly record struct TiffBytes(bool Little)
    {
        public ushort U16(ReadOnlySpan<byte> d, int at) => Little ? BinaryPrimitives.ReadUInt16LittleEndian(d[at..]) : BinaryPrimitives.ReadUInt16BigEndian(d[at..]);
        public int U32(ReadOnlySpan<byte> d, int at) => checked((int)(Little ? BinaryPrimitives.ReadUInt32LittleEndian(d[at..]) : BinaryPrimitives.ReadUInt32BigEndian(d[at..])));
        public void Put16(Span<byte> d, int at, ushort v) { if (Little) BinaryPrimitives.WriteUInt16LittleEndian(d[at..], v); else BinaryPrimitives.WriteUInt16BigEndian(d[at..], v); }
    }

    /// <summary>data를 고친다. 값을 0으로 지우고 목록에서 뺀다. 화소의 자리는 옮기지 않는다.</summary>
    private static byte[]? Tiff(byte[] data)
    {
        var tiff = new TiffBytes(data[0] == 'I');
        if (tiff.U16(data, 2) != 42) return null; // BigTIFF
        var seen = new HashSet<int>();
        for (var at = tiff.U32(data, 4); at != 0;)
            if (Directory(at, all: false) is { } next) at = next;
            else return null;
        return data;

        // 다음 쪽의 자리. 고리가 있으면 null
        int? Directory(int at, bool all)
        {
            if (!seen.Add(at) || seen.Count > 10_000) return null;
            int count = tiff.U16(data, at), kept = 0;
            var next = tiff.U32(data, at + 2 + count * 12);
            for (var i = 0; i < count; i++)
            {
                var entry = at + 2 + i * 12;
                var tag = tiff.U16(data, entry);
                var size = Size(tiff.U16(data, entry + 2));
                var length = checked(size * tiff.U32(data, entry + 4));
                var value = length <= 4 ? entry + 8 : tiff.U32(data, entry + 8);
                if (tag is 330 or 34665 or 34853 or 40965)
                    for (var n = 0; n < length / 4; n++)
                        if (Directory(tiff.U32(data, value + n * 4), all || tag != 330) is null) return null;
                if (all || TiffTags.Contains(tag)) { data.AsSpan(value, length).Clear(); continue; }
                data.AsSpan(entry, 12).CopyTo(data.AsSpan(at + 2 + kept++ * 12));
            }
            if (kept == count) return next;
            data.AsSpan(at + 2 + count * 12, 4).CopyTo(data.AsSpan(at + 2 + kept * 12));
            data.AsSpan(at + 6 + kept * 12, (count - kept) * 12).Clear();
            tiff.Put16(data, at, (ushort)kept);
            return next;
        }

        static int Size(int type) => type switch { 3 or 8 => 2, 4 or 9 or 11 or 13 => 4, 5 or 10 or 12 => 8, _ => 1 };
    }

    /// <summary>주석이나, 되풀이 횟수가 아닌 프로그램 정보가 있는지</summary>
    private static bool Gif(ReadOnlySpan<byte> data)
    {
        static int Table(byte flags) => (flags & 0x80) == 0 ? 0 : 3 << ((flags & 7) + 1);
        for (var at = 13 + Table(data[10]); ;)
        {
            if (data[at] == 0x3B) return data.Length > at + 1;
            if (data[at] == 0x21)
            {
                if (data[at + 1] is 0xFE or 0x01 || data[at + 1] == 0xFF && !data[(at + 3)..].StartsWith("NETSCAPE2.0"u8) && !data[(at + 3)..].StartsWith("ANIMEXTS1.0"u8)) return true;
                at += 2;
            }
            else if (data[at] == 0x2C) at += 11 + Table(data[at + 9]);
            else return true;
            while (data[at] != 0) at += 1 + data[at];
            at++;
        }
    }
}
