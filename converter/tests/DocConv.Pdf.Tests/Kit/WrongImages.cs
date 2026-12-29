using DocConv.Core;

namespace DocConv.Pdf.Tests.Kit;

/// <summary>하얀 그림을 돌려주는 고장 난 압축기. first면 처음 한 번만 그런다.</summary>
internal sealed class WrongImages(bool first = false) : IImageService
{
    readonly FakeImages good = new();
    int calls;
    public int GetPageCount(string path) => 1;
    public RasterImage Load(string path, int page = 0, int? maxLongSide = null) => throw new NotSupportedException();
    public void Save(RasterImage image, string path, OutputFormat format, ConvertOptions options) =>
        good.Save(first && ++calls > 1 ? image : Pictures.Solid(image.Width, image.Height, 0xFFFFFF), path, format, options);
}
