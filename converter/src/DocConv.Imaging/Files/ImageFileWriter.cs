using ImageMagick;

namespace DocConv.Imaging;

/// <summary>저장하고, 저장한 파일을 다시 열어 크기·장 수·내용을 확인한다. 어긋나면 지우고 실패로 알린다.</summary>
static class ImageFileWriter
{
    const uint Grid = 96;

    /// <summary>비교용 작은 표본. 저장하기 전에 원본 픽셀에서 만든다.</summary>
    public static byte[] Sample(MagickImage image)
    {
        using var small = (MagickImage)image.Clone();
        small.Sample(new MagickGeometry(Grid, Grid) { IgnoreAspectRatio = true });
        return BlackWhite.Gray(RasterMagick.ToRaster(small).Bgr, (int)Grid, (int)Grid);
    }

    public static void Write(byte[] bytes, string path, MagickFormat format, int width, int height, int pages, byte[]? sample)
    {
        // 있던 파일은 덮어쓰지 않는다.
        using (var output = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None)) output.Write(bytes);
        try
        {
            Verify(path, format, width, height, pages, sample);
        }
        catch
        {
            File.Delete(path);
            throw;
        }
    }

    internal static void Verify(string path, MagickFormat format, int width, int height, int pages, byte[]? sample)
    {
        try
        {
            using var stream = File.OpenRead(path);
            var infos = MagickImageInfo.ReadCollection(stream, new MagickReadSettings { Format = format }).ToList();
            if (infos.Count != pages || infos[0].Width != width || infos[0].Height != height)
                throw new ImagingException("verify-failed", "저장한 이미지의 크기나 장 수가 원본과 달라 지웠습니다.");
            stream.Position = 0;
            using var back = new MagickImage(stream, new MagickReadSettings { Format = format, FrameIndex = 0, FrameCount = 1 });
            if (sample is null) return;
            var again = Sample(back);
            var difference = sample.Zip(again, (a, b) => Math.Abs(a - b)).Average();
            if (difference > 12) throw new ImagingException("verify-failed", "저장한 이미지의 내용이 원본과 달라 지웠습니다.");
        }
        catch (MagickException e)
        {
            throw new ImagingException("verify-failed", "저장한 이미지를 다시 열지 못해 지웠습니다.", e);
        }
    }
}
