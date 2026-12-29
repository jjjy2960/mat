using DocConv.Core;
using ImageMagick;

namespace DocConv.Imaging;

/// <summary>RasterImage와 MagickImage 사이의 변환</summary>
static class RasterMagick
{
    public static RasterImage ToRaster(MagickImage image)
    {
        if (image.ColorSpace != ColorSpace.sRGB) image.ColorSpace = ColorSpace.sRGB;
        using var pixels = image.GetPixelsUnsafe();
        var bgr = pixels.ToByteArray(PixelMapping.BGR) ?? throw new ImagingException("cannot-read", "이미지의 픽셀을 읽지 못했습니다.");
        return new RasterImage((int)image.Width, (int)image.Height, bgr, EffectiveDpi.FromMetadata(image));
    }

    public static MagickImage ToMagick(RasterImage raster)
    {
        MagickSetup.Ensure();
        var image = new MagickImage();
        try
        {
            image.ReadPixels(raster.Bgr, new PixelReadSettings((uint)raster.Width, (uint)raster.Height, StorageType.Char, PixelMapping.BGR));
            image.Depth = 8;
            image.Density = raster.Dpi > 0 ? new Density(raster.Dpi, DensityUnit.PixelsPerInch) : new Density(0, DensityUnit.Undefined);
            return image;
        }
        catch
        {
            image.Dispose();
            throw;
        }
    }

    /// <summary>픽셀마다 0 또는 255인 값으로 1비트 이미지를 만든다.</summary>
    public static MagickImage ToBilevel(byte[] blackWhite, int width, int height, Density density)
    {
        var image = new MagickImage();
        image.ReadPixels(blackWhite, new PixelReadSettings((uint)width, (uint)height, StorageType.Char, "I"));
        image.ColorType = ColorType.Bilevel;
        image.Depth = 1;
        image.Density = density;
        return image;
    }
}
