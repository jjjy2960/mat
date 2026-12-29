using DocConv.Core;
using ImageMagick;

namespace DocConv.Imaging;

/// <summary>이미지 읽기·쓰기. 실패는 한국어 메시지를 가진 <see cref="ImagingException"/>으로 알린다. 여러 스레드에서 함께 써도 된다.</summary>
public sealed class ImageService : IImageService
{
    public int GetPageCount(string path)
    {
        using var reader = new ImageReader(path);
        return reader.PageCount;
    }

    public RasterImage Load(string path, int page = 0, int? maxLongSide = null) => Load(path, page, maxLongSide, null);

    /// <param name="issues">손상된 파일처럼 결과를 확인해야 할 일을 담는다.</param>
    public RasterImage Load(string path, int page, int? maxLongSide, IList<Issue>? issues, CancellationToken ct = default)
    {
        using var reader = new ImageReader(path, issues: issues);
        using var image = reader.Read(page, new ReadOptions { MaxLongSide = maxLongSide, StripMetadata = false }, ct);
        // 카메라가 적은 dpi는 종이 크기와 관계가 없다.
        var fromCamera = image.GetExifProfile()?.GetValue(ExifTag.FNumber) is not null;
        var raster = RasterMagick.ToRaster(image);
        return fromCamera ? new RasterImage(raster.Width, raster.Height, raster.Bgr) : raster;
    }

    /// <summary>이미 있는 파일은 덮어쓰지 않는다(IOException). 저장한 뒤 다시 열어 확인한다.</summary>
    public void Save(RasterImage image, string path, OutputFormat format, ConvertOptions options)
    {
        _ = ImageFormats.Extension(format);
        using var magick = RasterMagick.ToMagick(image);
        if (options.MaxLongSide is { } side) ImageReader.Shrink(magick, side);
        ImageOutput.WriteOne(magick, path, format, options, default);
    }
}
