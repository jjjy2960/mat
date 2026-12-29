using System.Windows.Media;
using System.Windows.Media.Imaging;
using DocConv.Core;

namespace DocConv.App;

public static class Bitmaps
{
    /// <summary>어느 스레드에서 만들어도 화면에서 쓸 수 있는 그림</summary>
    public static BitmapSource From(RasterImage image)
    {
        // Bgr24는 줄 길이를 4바이트로 맞추지 않아도 받아들인다
        var b = BitmapSource.Create(image.Width, image.Height, 96, 96, PixelFormats.Bgr24, null, image.Bgr, image.Width * 3);
        b.Freeze();
        return b;
    }
}
