using System.Buffers.Binary;

namespace DocConv.Core;

/// <summary>이미지·도면의 앞부분 서명. 확장자는 서명만으로 못 가리는 것(RAW, TGA)에만 쓴다.</summary>
internal static class ImageSignatures
{
    public static Detection? Detect(ReadOnlySpan<byte> h, string extension, Stream stream)
    {
        if (h.StartsWith((ReadOnlySpan<byte>)[0xFF, 0xD8, 0xFF])) return FileKind.Jpg;
        if (h.StartsWith((ReadOnlySpan<byte>)[0x89, (byte)'P', (byte)'N', (byte)'G', 13, 10, 26, 10])) return FileKind.Png;
        if (h.StartsWith("GIF87a"u8) || h.StartsWith("GIF89a"u8)) return FileKind.Gif;
        if (At(h, 0, "RIFF"u8) && At(h, 8, "WEBP"u8)) return FileKind.Webp;
        if (At(h, 4, "ftyp"u8)) return IsoMedia(h);
        if (h.StartsWith((ReadOnlySpan<byte>)[0xFF, 0x0A]) || At(h, 4, "JXL \r\n"u8)) return FileKind.Jxl;
        if (h.StartsWith((ReadOnlySpan<byte>)[0xFF, 0x4F, 0xFF, 0x51]) || At(h, 4, "jP  \r\n"u8)) return FileKind.Jp2;
        if (IsBmp(h)) return FileKind.Bmp;
        if (h.StartsWith("8BPS"u8)) return FileKind.Psd;
        if (h.StartsWith("DDS "u8)) return FileKind.Dds;
        if (h.StartsWith((ReadOnlySpan<byte>)[0x76, 0x2F, 0x31, 0x01])) return FileKind.Exr;
        if (h.StartsWith("#?RADIANCE"u8) || h.StartsWith("#?RGBE"u8)) return FileKind.Hdr;
        if (At(h, 128, "DICM"u8)) return FileKind.Dicom;
        if (IsRaw(h, extension, stream)) return FileKind.Raw;
        if (IsTiff(h)) return FileKind.Tiff;
        if (h.StartsWith((ReadOnlySpan<byte>)[1, 0, 0, 0]) && At(h, 40, " EMF"u8)) return FileKind.Emf;
        if (IsWmf(h)) return FileKind.Wmf;
        if (IsIcon(h)) return FileKind.Ico;
        if (IsPnm(h)) return FileKind.Pnm;
        if (h.StartsWith("AT&TFORM"u8)) return FileKind.Djvu;
        if (h.Length >= 6 && h[0] == 'A' && h[1] == 'C' && !h[2..6].ContainsAnyExceptInRange((byte)'0', (byte)'9')) return FileKind.Dwg;
        if (h.StartsWith("AutoCAD Binary DXF"u8)) return FileKind.Dxf;
        if (h.StartsWith((ReadOnlySpan<byte>)[0xC5, 0xD0, 0xD3, 0xC6])) return FileKind.Eps;
        if (IsPcx(h)) return FileKind.Pcx;
        if (IsTga(h, extension, stream)) return FileKind.Tga;
        return null;
    }

    private static bool At(ReadOnlySpan<byte> h, int at, ReadOnlySpan<byte> mark) => h.Length >= at + mark.Length && h[at..].StartsWith(mark);

    /// <summary>ftyp의 대표·호환 상표로 HEIC, AVIF, 캐논 CR3, 동영상을 가린다.</summary>
    private static Detection IsoMedia(ReadOnlySpan<byte> h)
    {
        var size = (int)Math.Min(BinaryPrimitives.ReadUInt32BigEndian(h), (uint)h.Length);
        var brands = new List<string>();
        for (var at = 8; at + 4 <= size && brands.Count < 64; at += 4)
            if (at != 12) brands.Add(System.Text.Encoding.ASCII.GetString(h.Slice(at, 4)));
        if (brands.Contains("crx ")) return FileKind.Raw;
        if (brands.Any(b => b is "avif" or "avis")) return FileKind.Avif;
        if (brands.Any(b => b is "heic" or "heix" or "heim" or "heis" or "hevc" or "hevx" or "hevm" or "hevs")) return FileKind.Heic;
        if (brands.Any(b => b is "mif1" or "msf1" or "miaf"))
        {
            // 공통 상표만 적은 파일은 안에 든 코덱 이름으로 가린다.
            if (h.IndexOf("av01"u8) >= 0) return FileKind.Avif;
            if (h.IndexOf("hvc1"u8) >= 0) return FileKind.Heic;
        }
        return Detection.Unknown("동영상이나 알 수 없는 이미지 형식입니다.");
    }

    private static bool IsBmp(ReadOnlySpan<byte> h) =>
        h.Length >= 26 && h.StartsWith("BM"u8) && BinaryPrimitives.ReadUInt32LittleEndian(h[14..]) is 12 or 16 or 40 or 52 or 56 or 64 or 108 or 124;

    private static bool IsTiff(ReadOnlySpan<byte> h) =>
        h.StartsWith((ReadOnlySpan<byte>)[0x49, 0x49, 0x2A, 0]) || h.StartsWith((ReadOnlySpan<byte>)[0x4D, 0x4D, 0, 0x2A])
        || h.StartsWith((ReadOnlySpan<byte>)[0x49, 0x49, 0x2B, 0]) || h.StartsWith((ReadOnlySpan<byte>)[0x4D, 0x4D, 0, 0x2B]);

    private static bool IsRaw(ReadOnlySpan<byte> h, string extension, Stream stream)
    {
        if (h.StartsWith("FUJIFILMCCD-RAW"u8) || h.StartsWith("IIRO"u8) || h.StartsWith("IIRS"u8) || h.StartsWith("MMOR"u8)
            || h.StartsWith("FOVb"u8) || h.StartsWith("\0MRM"u8) || h.StartsWith((ReadOnlySpan<byte>)[0x49, 0x49, 0x55, 0])) return true;
        if (!IsTiff(h)) return false;
        // 대부분의 RAW는 TIFF 모양이라 확장자나 DNG 표시(50706)로 가린다.
        return At(h, 8, "CR"u8) || KindInfo.Extensions(FileKind.Raw).Contains(extension) || HasDngTag(h, stream);
    }

    private static bool HasDngTag(ReadOnlySpan<byte> h, Stream stream)
    {
        var little = h[0] == 0x49;
        ushort U16(ReadOnlySpan<byte> s) => little ? BinaryPrimitives.ReadUInt16LittleEndian(s) : BinaryPrimitives.ReadUInt16BigEndian(s);
        if (h.Length < 8 || U16(h[2..]) != 42) return false;
        long ifd = little ? BinaryPrimitives.ReadUInt32LittleEndian(h[4..]) : BinaryPrimitives.ReadUInt32BigEndian(h[4..]);
        if (ifd < 8 || ifd > stream.Length - 2) return false;
        stream.Position = ifd;
        var buffer = new byte[2 + 512 * 12];
        var read = stream.ReadAtLeast(buffer, buffer.Length, false);
        if (read < 2) return false;
        var count = Math.Min((int)U16(buffer), (read - 2) / 12);
        for (var i = 0; i < count; i++)
            if (U16(buffer.AsSpan(2 + i * 12)) == 50706) return true;
        return false;
    }

    private static bool IsWmf(ReadOnlySpan<byte> h)
    {
        if (h.StartsWith((ReadOnlySpan<byte>)[0xD7, 0xCD, 0xC6, 0x9A])) return true;
        // 머리글 크기 9워드, 판 0x0100 또는 0x0300
        return h.Length >= 18 && h[0] is 1 or 2 && h[1..5].SequenceEqual((ReadOnlySpan<byte>)[0, 9, 0, 0]) && h[5] is 1 or 3;
    }

    private static bool IsIcon(ReadOnlySpan<byte> h)
    {
        if (h.Length < 22 || h[0] != 0 || h[1] != 0 || h[2] is not (1 or 2) || h[3] != 0) return false;
        var count = BinaryPrimitives.ReadUInt16LittleEndian(h[4..]);
        return count is > 0 and <= 1024 && h[9] == 0 && BinaryPrimitives.ReadUInt32LittleEndian(h[18..]) >= 6 + count * 16u
            && BinaryPrimitives.ReadUInt32LittleEndian(h[14..]) > 0;
    }

    private static bool IsPnm(ReadOnlySpan<byte> h)
    {
        if (h.Length < 8 || h[0] != 'P') return false;
        if (h.StartsWith("P7\nWIDTH"u8) || h.StartsWith("P7\n#"u8) || h.StartsWith("PF\n"u8) || h.StartsWith("Pf\n"u8)) return true;
        if (h[1] is < (byte)'1' or > (byte)'6' || h[2] is not ((byte)' ' or (byte)'\n' or (byte)'\r' or (byte)'\t')) return false;
        var rest = h[2..].TrimStart(" \r\n\t"u8);
        return rest.Length > 0 && (rest[0] == '#' || char.IsAsciiDigit((char)rest[0]));
    }

    private static bool IsPcx(ReadOnlySpan<byte> h)
    {
        if (h.Length < 128 || h[0] != 0x0A || h[1] is 1 or > 5 || h[2] != 1 || h[3] is not (1 or 2 or 4 or 8)) return false;
        return BinaryPrimitives.ReadUInt16LittleEndian(h[8..]) >= BinaryPrimitives.ReadUInt16LittleEndian(h[4..])
            && BinaryPrimitives.ReadUInt16LittleEndian(h[10..]) >= BinaryPrimitives.ReadUInt16LittleEndian(h[6..]);
    }

    private static bool IsTga(ReadOnlySpan<byte> h, string extension, Stream stream)
    {
        if (stream.Length > 44)
        {
            var footer = new byte[18];
            stream.Position = stream.Length - 18;
            if (stream.ReadAtLeast(footer, 18, false) == 18 && footer.AsSpan().StartsWith("TRUEVISION-XFILE."u8)) return true;
        }
        // 1판 TGA에는 서명이 없다. 확장자와 머리글이 모두 맞을 때만 믿는다.
        return extension == "tga" && h.Length >= 18 && h[1] <= 1 && h[2] is 1 or 2 or 3 or 9 or 10 or 11 && h[16] is 8 or 15 or 16 or 24 or 32
            && BinaryPrimitives.ReadUInt16LittleEndian(h[12..]) > 0 && BinaryPrimitives.ReadUInt16LittleEndian(h[14..]) > 0;
    }
}
