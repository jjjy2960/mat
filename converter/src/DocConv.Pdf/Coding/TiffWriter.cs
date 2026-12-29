using System.Buffers.Binary;
using DocConv.Core;

namespace DocConv.Pdf.Coding;

/// <summary>
/// 여러 쪽 TIFF를 쪽마다 바로 쓴다. 손실 없음: 흑백은 G4, 나머지는 LZW(오래된 프로그램도 읽는 방식).
/// </summary>
internal sealed class TiffWriter : IDisposable
{
    readonly Stream output;
    long nextPointer = 4; // 다음 쪽 목록의 자리를 적어 둘 곳
    int pages;

    public TiffWriter(Stream output)
    {
        this.output = output;
        output.Write([(byte)'I', (byte)'I', 42, 0, 0, 0, 0, 0]);
    }

    public void AddPage(RasterImage image, ColorMode color)
    {
        if (color == ColorMode.Gray) image = Raster.ToGray(image);
        var bilevel = color == ColorMode.BlackWhite;
        var channels = bilevel || Raster.IsNeutral(image) ? 1 : 3;
        int stride = image.Width * channels, rows = bilevel ? image.Height : Math.Max(1, 65536 / stride);
        List<uint> offsets = [], lengths = [];
        for (var y = 0; y < image.Height; y += rows)
        {
            var start = output.Position;
            if (bilevel) WriteG4(image);
            else new LzwEncoder(output).Encode(Strip(image, y, Math.Min(rows, image.Height - y), channels));
            offsets.Add(checked((uint)start));
            lengths.Add((uint)(output.Position - start));
        }
        WriteDirectory(image, bilevel ? 1 : 8, channels, bilevel ? 4 : 5, rows, offsets, lengths);
        pages++;
    }

    void WriteG4(RasterImage image)
    {
        var threshold = Raster.Threshold(image);
        var encoder = new CcittG4Encoder(output, image.Width);
        var row = new byte[(image.Width + 7) / 8];
        for (int y = 0, i = 0; y < image.Height; y++)
        {
            Array.Clear(row);
            for (var x = 0; x < image.Width; x++, i += 3)
                if (Raster.Luma(image.Bgr, i) <= threshold) row[x >> 3] |= (byte)(0x80 >> (x & 7));
            encoder.WriteRow(row);
        }
        encoder.Finish();
    }

    /// <summary>왼쪽 점과의 차이(예측 2)로 바꾼 줄들</summary>
    static byte[] Strip(RasterImage image, int first, int rows, int channels)
    {
        var data = new byte[image.Width * channels * rows];
        var k = 0;
        for (var y = first; y < first + rows; y++)
        {
            int r = 0, g = 0, b = 0;
            for (int x = 0, i = y * image.Width * 3; x < image.Width; x++, i += 3)
            {
                if (channels == 1) { data[k++] = (byte)(image.Bgr[i] - b); b = image.Bgr[i]; continue; }
                data[k++] = (byte)(image.Bgr[i + 2] - r); data[k++] = (byte)(image.Bgr[i + 1] - g); data[k++] = (byte)(image.Bgr[i] - b);
                r = image.Bgr[i + 2]; g = image.Bgr[i + 1]; b = image.Bgr[i];
            }
        }
        return data;
    }

    void WriteDirectory(RasterImage image, int bits, int channels, int compression, int rows, List<uint> offsets, List<uint> lengths)
    {
        var dpi = (uint)Math.Round((image.Dpi > 0 ? image.Dpi : 200) * 1000);
        var bitsAt = channels == 3 ? Append(Shorts(8, 8, 8)) : 0;
        var dpiAt = Append(Longs(dpi, 1000));
        var offsetsAt = offsets.Count > 1 ? Append(Longs([.. offsets])) : offsets[0];
        var lengthsAt = lengths.Count > 1 ? Append(Longs([.. lengths])) : lengths[0];
        const int Short = 3, Long = 4, Rational = 5;
        List<(int Tag, int Type, int Count, uint Value)> tags =
        [
            (254, Long, 1, 2), (256, Long, 1, (uint)image.Width), (257, Long, 1, (uint)image.Height),
            (258, Short, channels, channels == 3 ? bitsAt : (uint)bits), (259, Short, 1, (uint)compression),
            (262, Short, 1, bits == 1 ? 0u : channels == 3 ? 2u : 1u), (273, Long, offsets.Count, offsetsAt),
            (277, Short, 1, (uint)channels), (278, Long, 1, (uint)rows), (279, Long, lengths.Count, lengthsAt),
            (282, Rational, 1, dpiAt), (283, Rational, 1, dpiAt), (296, Short, 1, 2),
        ];
        if (bits == 8) tags.Add((317, Short, 1, 2));
        var directory = new byte[2 + tags.Count * 12 + 4];
        BinaryPrimitives.WriteUInt16LittleEndian(directory, (ushort)tags.Count);
        for (var i = 0; i < tags.Count; i++)
        {
            var entry = directory.AsSpan(2 + i * 12);
            BinaryPrimitives.WriteUInt16LittleEndian(entry, (ushort)tags[i].Tag);
            BinaryPrimitives.WriteUInt16LittleEndian(entry[2..], (ushort)tags[i].Type);
            BinaryPrimitives.WriteInt32LittleEndian(entry[4..], tags[i].Count);
            BinaryPrimitives.WriteUInt32LittleEndian(entry[8..], tags[i].Value);
        }
        var at = Append(directory);
        output.Position = nextPointer;
        output.Write(Longs(at));
        output.Position = output.Length;
        nextPointer = at + directory.Length - 4;
    }

    /// <summary>짝수 자리에 붙이고 그 자리를 돌려준다.</summary>
    uint Append(byte[] data)
    {
        if ((output.Position & 1) != 0) output.WriteByte(0);
        var at = checked((uint)output.Position);
        output.Write(data);
        return at;
    }

    static byte[] Longs(params uint[] values) { var b = new byte[values.Length * 4]; for (var i = 0; i < values.Length; i++) BinaryPrimitives.WriteUInt32LittleEndian(b.AsSpan(i * 4), values[i]); return b; }
    static byte[] Shorts(params ushort[] values) { var b = new byte[values.Length * 2]; for (var i = 0; i < values.Length; i++) BinaryPrimitives.WriteUInt16LittleEndian(b.AsSpan(i * 2), values[i]); return b; }

    public void Dispose() => output.Dispose();
}
