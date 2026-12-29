using System.IO.Compression;
using DocConv.Core;

namespace DocConv.Pdf.Coding;

internal enum Coding { Flate, Jpeg, G4 }

/// <summary>PDF 이미지 하나의 압축 결과.</summary>
/// <param name="Bits">점 하나의 한 채널 비트 수</param>
/// <param name="Channels">1 회색, 3 RGB, 4 CMYK. 팔레트면 기준 색의 채널 수</param>
/// <param name="Palette">팔레트 색(채널 순서대로). 없으면 null</param>
/// <param name="Predictor">PNG 예측을 썼는지</param>
internal sealed record EncodedImage(byte[] Data, Coding Coding, int Width, int Height, int Bits, int Channels, byte[]? Palette = null, bool Predictor = false);

/// <summary>내용을 보고 팔레트·JPEG·1비트 가운데 고른다.</summary>
internal sealed class ImageEncoder(IImageService images, string workDir)
{
    /// <summary>팔레트가 선을 더 잘 지키므로 JPEG보다 이만큼 커도 고른다.</summary>
    const double PaletteAllowance = 1.2;

    /// <param name="palette">false면 팔레트를 쓰지 않는다.</param>
    public EncodedImage Encode(RasterImage image, ConvertOptions options, bool palette = true)
    {
        if (options.Color == ColorMode.BlackWhite) return Bilevel(image, Raster.Threshold(image));
        var neutral = Raster.IsNeutral(image);
        if (options.Color == ColorMode.Gray && !neutral) { image = Raster.ToGray(image); neutral = true; }

        var distinct = Raster.DistinctColors(image);
        if (distinct is { Count: <= 2 } && distinct.Keys.All(c => c is 0 or 0xFFFFFF)) return Bilevel(image, 127);

        var best = Jpeg(image, options, neutral);
        if (!palette) return best;
        if (distinct != null) best = Better(best, Indexed(image, distinct, neutral));
        else if ((long)image.Width * image.Height <= 20_000) best = Better(best, TrueColor(image));
        if (options.Content == ContentType.Paper && options.Quality != QualityPreset.NearOriginal && distinct is not { Count: <= 16 }
            && InkPalette.TryBuild(image) is { } p)
            best = Better(best, Indexed(image.Width, image.Height, p.Colors, p.Indexes, neutral));
        return best;
    }

    static EncodedImage Better(EncodedImage current, EncodedImage exact) =>
        exact.Data.Length <= current.Data.Length * (current.Coding == Coding.Jpeg ? PaletteAllowance : 1) ? exact : current;

    public EncodedImage Jpeg(RasterImage image, ConvertOptions options, bool gray)
    {
        var path = Path.Combine(workDir, $"dc-{Guid.NewGuid():N}.jpg");
        try
        {
            images.Save(image, path, OutputFormat.Jpg, options with { MaxLongSide = null, MaxBytes = null, Color = gray ? ColorMode.Gray : ColorMode.Color });
            var jpeg = JpegFile.Read(path);
            if (jpeg is not { CanEmbed: true } || jpeg.Width != image.Width || jpeg.Height != image.Height || jpeg.Channels == 4)
                throw new PdfException("jpeg-encode", "이미지를 압축하지 못했습니다.");
            return new EncodedImage(jpeg.WithoutMetadata(), Coding.Jpeg, jpeg.Width, jpeg.Height, 8, jpeg.Channels);
        }
        finally { File.Delete(path); }
    }

    /// <summary>검정·흰색만 남긴다. G4와 Flate 가운데 작은 쪽.</summary>
    static EncodedImage Bilevel(RasterImage image, int threshold)
    {
        int w = image.Width, h = image.Height, stride = (w + 7) / 8;
        using var g4 = new MemoryStream();
        using var flate = new MemoryStream();
        var encoder = new CcittG4Encoder(g4, w);
        var row = new byte[stride];
        var p = image.Bgr;
        using (var z = new ZLibStream(flate, CompressionLevel.Optimal, true))
        {
            for (int y = 0, i = 0; y < h; y++)
            {
                Array.Clear(row);
                for (var x = 0; x < w; x++, i += 3)
                    if (Raster.Luma(p, i) <= threshold) row[x >> 3] |= (byte)(0x80 >> (x & 7));
                encoder.WriteRow(row);
                for (var k = 0; k < stride; k++) row[k] ^= 0xFF; // PDF 회색은 1이 흰색
                z.Write(row);
            }
        }
        encoder.Finish();
        return g4.Length <= flate.Length
            ? new EncodedImage(g4.ToArray(), Coding.G4, w, h, 1, 1)
            : new EncodedImage(flate.ToArray(), Coding.Flate, w, h, 1, 1);
    }

    static EncodedImage Indexed(RasterImage image, Dictionary<int, byte> distinct, bool gray)
    {
        var colors = new int[distinct.Count];
        foreach (var (color, i) in distinct) colors[i] = color;
        var p = image.Bgr;
        var indexes = GC.AllocateUninitializedArray<byte>(image.Width * image.Height);
        int last = -1;
        byte index = 0;
        for (int i = 0, k = 0; k < indexes.Length; i += 3, k++)
        {
            var c = p[i + 2] << 16 | p[i + 1] << 8 | p[i];
            if (c != last) { last = c; index = distinct[c]; }
            indexes[k] = index;
        }
        return Indexed(image.Width, image.Height, colors, indexes, gray);
    }

    static EncodedImage Indexed(int width, int height, int[] colors, byte[] indexes, bool gray)
    {
        var bits = colors.Length switch { <= 2 => 1, <= 4 => 2, <= 16 => 4, _ => 8 };
        var stride = (width * bits + 7) / 8;
        using var output = new MemoryStream();
        using (var z = new ZLibStream(output, CompressionLevel.Optimal, true))
        {
            var row = new byte[stride];
            for (var y = 0; y < height; y++)
            {
                var source = indexes.AsSpan(y * width, width);
                if (bits == 8) { z.Write(source); continue; }
                Array.Clear(row);
                for (var x = 0; x < width; x++) row[x * bits >> 3] |= (byte)(source[x] << (8 - bits - (x * bits & 7)));
                z.Write(row);
            }
        }
        byte[] palette = gray ? [.. colors.Select(c => (byte)c)] : [.. colors.SelectMany(c => new[] { (byte)(c >> 16), (byte)(c >> 8), (byte)c })];
        return new EncodedImage(output.ToArray(), Coding.Flate, width, height, bits, gray ? 1 : 3, palette);
    }

    /// <summary>작은 그림(도장 조각 등)은 JPEG보다 손실 없는 편이 작을 때가 있다.</summary>
    static EncodedImage TrueColor(RasterImage image)
    {
        int stride = image.Width * 3;
        using var output = new MemoryStream();
        using (var z = new ZLibStream(output, CompressionLevel.Optimal, true))
        {
            var row = new byte[stride + 1];
            row[0] = 1; // PNG Sub
            for (var y = 0; y < image.Height; y++)
            {
                var s = image.Bgr.AsSpan(y * stride, stride);
                for (var i = 0; i < stride; i++)
                {
                    var value = s[i - i % 3 + 2 - i % 3]; // BGR → RGB
                    var before = i < 3 ? 0 : s[i - 3 - i % 3 + 2 - i % 3];
                    row[i + 1] = (byte)(value - before);
                }
                z.Write(row);
            }
        }
        return new EncodedImage(output.ToArray(), Coding.Flate, image.Width, image.Height, 8, 3, Predictor: true);
    }
}
