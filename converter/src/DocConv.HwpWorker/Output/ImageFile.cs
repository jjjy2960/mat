using System.Buffers.Binary;
using SkiaSharp;

namespace DocConv.HwpWorker.Output;

/// <summary>PNG·JPG 저장. 인쇄 크기가 맞도록 해상도(dpi)를 적는다. Skia는 적어 주지 않는다.</summary>
internal static class ImageFile
{
    public static void Write(SKBitmap bitmap, string path, Job job, double dpi)
    {
        using var gray = job.Color is "gray" or "bw" ? Gray(bitmap, job.Color == "bw") : null;
        using var pixels = (gray ?? bitmap).PeekPixels();
        var jpeg = job.Target == "jpg";
        using var data = jpeg
            ? pixels.Encode(new SKJpegEncoderOptions(Math.Clamp(job.JpegQuality, 1, 100), job.JpegQuality >= 90 ? SKJpegEncoderDownsample.Downsample444 : SKJpegEncoderDownsample.Downsample420, SKJpegEncoderAlphaOption.Ignore))
            : pixels.Encode(SKPngEncoderOptions.Default);
        if (data is null) throw new HwpException("render-error", "그림 파일을 만들지 못했습니다.");
        using var file = File.Create(path);
        if (jpeg) WriteJpeg(file, data.AsSpan(), dpi);
        else WritePng(file, data.AsSpan(), dpi);
    }

    static SKBitmap Gray(SKBitmap source, bool blackWhite)
    {
        var gray = new SKBitmap(new SKImageInfo(source.Width, source.Height, SKColorType.Gray8, SKAlphaType.Opaque));
        for (var y = 0; y < source.Height; y++)
        {
            var from = source.GetPixelSpan().Slice(y * source.RowBytes, source.Width * 4);
            var to = gray.GetPixelSpan().Slice(y * gray.RowBytes, source.Width);
            for (var x = 0; x < to.Length; x++)
            {
                var light = (from[4 * x] * 114 + from[4 * x + 1] * 587 + from[4 * x + 2] * 299 + 500) / 1000;
                to[x] = (byte)(blackWhite ? light < 160 ? 0 : 255 : light);
            }
        }
        return gray;
    }

    static void WriteJpeg(Stream file, ReadOnlySpan<byte> jpeg, double dpi)
    {
        // SOI(2) + APP0(2) + 길이(2) + "JFIF\0"(5) + 판(2) 다음이 단위(1=인치)와 가로·세로 해상도다.
        if (jpeg.Length > 18 && jpeg[2] == 0xFF && jpeg[3] == 0xE0 && jpeg.Slice(6, 5).SequenceEqual("JFIF\0"u8))
        {
            Span<byte> density = stackalloc byte[5];
            density[0] = 1;
            BinaryPrimitives.WriteUInt16BigEndian(density[1..], (ushort)Math.Round(dpi));
            BinaryPrimitives.WriteUInt16BigEndian(density[3..], (ushort)Math.Round(dpi));
            file.Write(jpeg[..13]);
            file.Write(density);
            file.Write(jpeg[18..]);
        }
        else file.Write(jpeg);
    }

    static void WritePng(Stream file, ReadOnlySpan<byte> png, double dpi)
    {
        const int afterHeader = 8 + 25;
        Span<byte> chunk = stackalloc byte[21];
        BinaryPrimitives.WriteUInt32BigEndian(chunk, 9);
        "pHYs"u8.CopyTo(chunk[4..]);
        var perMeter = (uint)Math.Round(dpi / 0.0254);
        BinaryPrimitives.WriteUInt32BigEndian(chunk[8..], perMeter);
        BinaryPrimitives.WriteUInt32BigEndian(chunk[12..], perMeter);
        chunk[16] = 1;
        BinaryPrimitives.WriteUInt32BigEndian(chunk[17..], Crc(chunk[4..17]));
        file.Write(png[..afterHeader]);
        file.Write(chunk);
        file.Write(png[afterHeader..]);
    }

    static uint Crc(ReadOnlySpan<byte> data)
    {
        var crc = uint.MaxValue;
        foreach (var b in data)
        {
            crc ^= b;
            for (var i = 0; i < 8; i++) crc = (crc & 1) != 0 ? crc >> 1 ^ 0xEDB88320 : crc >> 1;
        }
        return ~crc;
    }
}
