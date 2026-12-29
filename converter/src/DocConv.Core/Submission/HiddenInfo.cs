using System.Buffers.Binary;

namespace DocConv.Core;

/// <summary>
/// 이미지 파일에 촬영 위치·만든이 같은 숨은 정보가 있는지 빠르게 본다.
/// 다시 저장하면 화질이 조금 떨어지므로, 지울 것이 있는 파일만 다시 저장하려고 쓴다. 알 수 없으면 있다고 답한다.
/// </summary>
internal static class HiddenInfo
{
    // 설명, 제조사, 기종, 프로그램, 날짜, 만든이, 컴퓨터, XMP, 저작권, IPTC, 포토샵, EXIF, GPS
    private static readonly HashSet<ushort> TiffTags = [270, 271, 272, 305, 306, 315, 316, 700, 33432, 33723, 34377, 34665, 34853];

    public static bool MayExist(string path, FileKind kind)
    {
        try
        {
            var data = File.ReadAllBytes(path);
            return kind switch
            {
                FileKind.Jpg => Jpg(data),
                FileKind.Png => Png(data),
                FileKind.Tiff => Tiff(data),
                FileKind.Bmp => false,
                _ => new[] { "Exif", "EXIF", "XMP ", "xpacket", "ns.adobe.com" }.Any(m => data.AsSpan().IndexOf(System.Text.Encoding.ASCII.GetBytes(m)) >= 0),
            };
        }
        catch (Exception e) when (e is IOException or ArgumentException or IndexOutOfRangeException or OverflowException) { return true; }
    }

    private static bool Jpg(ReadOnlySpan<byte> data)
    {
        for (var at = 2; ;)
        {
            if (data[at] != 0xFF) return true;
            var marker = data[at + 1];
            if (marker == 0xFF) { at++; continue; }
            if (marker is 0xDA or 0xD9) return false;
            // APP1(EXIF·XMP), APP13(IPTC), 주석. APP2의 여러 장 정보(MPF)는 뒤에 다른 사진이 붙어 있다는 뜻이다.
            if (marker is 0xE1 or 0xED or 0xFE || marker == 0xE2 && data.Slice(at + 4, 3).SequenceEqual("MPF"u8)) return true;
            at += 2 + BinaryPrimitives.ReadUInt16BigEndian(data[(at + 2)..]);
        }
    }

    private static bool Png(ReadOnlySpan<byte> data)
    {
        for (var at = 8; at < data.Length;)
        {
            var type = data.Slice(at + 4, 4);
            if (type.SequenceEqual("IEND"u8)) return false;
            if (type.SequenceEqual("eXIf"u8) || type.SequenceEqual("tEXt"u8) || type.SequenceEqual("iTXt"u8) || type.SequenceEqual("zTXt"u8)) return true;
            at = checked(at + 12 + (int)BinaryPrimitives.ReadUInt32BigEndian(data[at..]));
        }
        return true;
    }

    private static bool Tiff(ReadOnlySpan<byte> data)
    {
        var little = data[0] == 'I';
        ushort U16(ReadOnlySpan<byte> d, int at) => little ? BinaryPrimitives.ReadUInt16LittleEndian(d[at..]) : BinaryPrimitives.ReadUInt16BigEndian(d[at..]);
        int U32(ReadOnlySpan<byte> d, int at) => checked((int)(little ? BinaryPrimitives.ReadUInt32LittleEndian(d[at..]) : BinaryPrimitives.ReadUInt32BigEndian(d[at..])));
        if (U16(data, 2) != 42) return true; // BigTIFF
        var pages = 0;
        for (var at = U32(data, 4); at != 0; pages++)
        {
            if (pages > 10_000) return true;
            var count = U16(data, at);
            for (var i = 0; i < count; i++)
                if (TiffTags.Contains(U16(data, at + 2 + i * 12))) return true;
            at = U32(data, at + 2 + count * 12);
        }
        return false;
    }
}
