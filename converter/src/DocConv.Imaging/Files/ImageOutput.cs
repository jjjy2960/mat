using DocConv.Core;
using ImageMagick;

namespace DocConv.Imaging;

/// <summary>압축 → 저장 → 확인을 묶은 것</summary>
static class ImageOutput
{
    public static void WriteOne(MagickImage image, string path, OutputFormat format, ConvertOptions options, CancellationToken ct) => Guard(() =>
    {
        // 흑백은 원래 색과 비교할 수 없으므로 크기만 본다.
        var sample = options.Color == ColorMode.BlackWhite ? null : ImageFileWriter.Sample(image);
        var bytes = ImageEncoder.Encode(image, format, options, ct);
        ct.ThrowIfCancellationRequested();
        ImageFileWriter.Write(bytes, path, ReadName(format), (int)image.Width, (int)image.Height, 1, sample);
    });

    public static void WriteMany(MagickImageCollection pages, string path, OutputFormat format, ConvertOptions options, CancellationToken ct) => Guard(() =>
    {
        var first = (MagickImage)pages[0];
        var (width, height) = ((int)first.Width, (int)first.Height);
        var sample = options.Color == ColorMode.BlackWhite ? null : ImageFileWriter.Sample(first);
        var bytes = ImageEncoder.EncodeMany(pages, format, options, ct);
        ct.ThrowIfCancellationRequested();
        ImageFileWriter.Write(bytes, path, ReadName(format), width, height, pages.Count, sample);
    });

    static MagickFormat ReadName(OutputFormat format) => format switch
    {
        OutputFormat.Jpg => MagickFormat.Jpeg,
        OutputFormat.Png => MagickFormat.Png,
        OutputFormat.Webp => MagickFormat.WebP,
        OutputFormat.Avif => MagickFormat.Avif,
        OutputFormat.Tiff => MagickFormat.Tiff,
        OutputFormat.Bmp => MagickFormat.Bmp,
        OutputFormat.Gif => MagickFormat.Gif,
        _ => MagickFormat.Jxl,
    };

    static void Guard(Action write)
    {
        try
        {
            write();
        }
        catch (MagickResourceLimitErrorException e)
        {
            throw new ImagingException("image-too-large", "이미지가 너무 크거나 메모리가 부족합니다.", e);
        }
        catch (MagickException e)
        {
            throw new ImagingException("cannot-write", "이미지를 저장하지 못했습니다.", e);
        }
    }
}
