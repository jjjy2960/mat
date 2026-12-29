using System.Buffers.Binary;
using System.IO.Compression;

namespace DocConv.Imaging;

/// <summary>팔레트 이미지를 PNG로 쓴다. 색 수에 맞는 가장 작은 비트(1·2·4·8)를 쓴다.</summary>
static class PalettePng
{
    static readonly uint[] CrcTable = [.. Enumerable.Range(0, 256).Select(n =>
    {
        var c = (uint)n;
        for (var k = 0; k < 8; k++) c = (c & 1) != 0 ? 0xEDB88320 ^ c >> 1 : c >> 1;
        return c;
    })];

    public static byte[] Encode(PaletteImage image)
    {
        var bits = image.ColorCount switch { <= 2 => 1, <= 4 => 2, <= 16 => 4, _ => 8 };
        using var output = new MemoryStream();
        output.Write([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);

        var header = new byte[13];
        BinaryPrimitives.WriteInt32BigEndian(header, image.Width);
        BinaryPrimitives.WriteInt32BigEndian(header.AsSpan(4), image.Height);
        (header[8], header[9]) = ((byte)bits, 3);
        Chunk(output, "IHDR"u8, header);
        Chunk(output, "PLTE"u8, image.PaletteRgb);
        if (image.Dpi > 0)
        {
            var density = new byte[9];
            var perMetre = (int)Math.Round(image.Dpi / 0.0254);
            BinaryPrimitives.WriteInt32BigEndian(density, perMetre);
            BinaryPrimitives.WriteInt32BigEndian(density.AsSpan(4), perMetre);
            density[8] = 1;
            Chunk(output, "pHYs"u8, density);
        }
        Chunk(output, "IDAT"u8, Pack(image, bits));
        Chunk(output, "IEND"u8, []);
        return output.ToArray();
    }

    static byte[] Pack(PaletteImage image, int bits)
    {
        using var packed = new MemoryStream();
        using (var zlib = new ZLibStream(packed, CompressionLevel.SmallestSize, leaveOpen: true))
        {
            var row = new byte[1 + (image.Width * bits + 7) / 8];
            for (var y = 0; y < image.Height; y++)
            {
                Array.Clear(row);
                var line = image.Indices.AsSpan(y * image.Width, image.Width);
                for (var x = 0; x < line.Length; x++)
                {
                    var bit = x * bits;
                    row[1 + bit / 8] |= (byte)(line[x] << (8 - bits - bit % 8));
                }
                zlib.Write(row);
            }
        }
        return packed.ToArray();
    }

    static void Chunk(Stream output, ReadOnlySpan<byte> name, ReadOnlySpan<byte> data)
    {
        Span<byte> number = stackalloc byte[4];
        BinaryPrimitives.WriteInt32BigEndian(number, data.Length);
        output.Write(number);
        output.Write(name);
        output.Write(data);
        BinaryPrimitives.WriteUInt32BigEndian(number, ~Crc(Crc(uint.MaxValue, name), data));
        output.Write(number);
    }

    static uint Crc(uint crc, ReadOnlySpan<byte> data)
    {
        foreach (var b in data) crc = CrcTable[(crc ^ b) & 0xFF] ^ crc >> 8;
        return crc;
    }
}
