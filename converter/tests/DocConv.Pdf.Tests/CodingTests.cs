using DocConv.Core;
using DocConv.Pdf.Coding;
using DocConv.Pdf.Tests.Kit;
using ImageMagick;

namespace DocConv.Pdf.Tests;

public class CodingTests : Workspace
{
    /// <summary>흑백 그림을 여러 쪽 TIFF로 써서 libtiff(Magick)로 되읽는다.</summary>
    static void RoundTripG4(RasterImage image, string path)
    {
        using (var writer = new TiffWriter(new FileStream(path, FileMode.Create, FileAccess.ReadWrite))) writer.AddPage(image, ColorMode.BlackWhite);
        var back = new FakeImages().Load(path);
        Assert.Equal((image.Width, image.Height), (back.Width, back.Height));
        Assert.True(image.Bgr.AsSpan().SequenceEqual(back.Bgr));
    }

    [Fact]
    public void G4는_모든_길이의_검은_줄과_흰_줄을_되살린다()
    {
        // 2560 + 64 + 63을 넘는 길이까지: 코드표의 모든 칸을 지난다.
        const int width = 6000;
        var image = Pictures.Solid(width, 2700, 0xFFFFFF);
        for (var y = 0; y < image.Height; y++) Pictures.Fill(image, y % 3 == 0 ? y : 5, y, y, 1, 0);
        RoundTripG4(image, At("긴 줄.tif"));
    }

    [Theory]
    [InlineData(1), InlineData(7), InlineData(8), InlineData(9), InlineData(31), InlineData(333), InlineData(1025)]
    public void G4는_무작위_점도_손실이_없다(int width)
    {
        var random = new Random(width);
        foreach (var density in (double[])[0.5, 0.05, 0.95])
        {
            var image = Pictures.Solid(width, 120, 0xFFFFFF);
            for (var i = 0; i < image.Bgr.Length; i += 3)
                if (random.NextDouble() < density) image.Bgr[i] = image.Bgr[i + 1] = image.Bgr[i + 2] = 0;
            RoundTripG4(image, At("점.tif"));
        }
    }

    [Fact]
    public void 여러_쪽_TIFF를_색과_회색으로_손실_없이_쓴다()
    {
        var path = At("여러 쪽.tif");
        // 사진은 LZW 표가 여러 번 가득 찬다.
        RasterImage[] pages = [Pictures.Photo(701, 433), Raster.ToGray(Pictures.Photo(333, 444)), Pictures.Scan(), Pictures.Solid(5, 3, 0x102030)];
        using (var writer = new TiffWriter(new FileStream(path, FileMode.Create, FileAccess.ReadWrite)))
            foreach (var p in pages) writer.AddPage(p, ColorMode.Color);
        Assert.Equal(pages.Length, Images.GetPageCount(path));
        for (var i = 0; i < pages.Length; i++) Assert.Equal(pages[i].Bgr, Images.Load(path, i).Bgr);
        Assert.Equal(200, Images.Load(path, 0).Dpi, 1);
        if (Tool("tiffinfo", path) is { } info) Assert.DoesNotContain("Warning", info.Output);
    }

    [Fact]
    public void JPEG에서_메타데이터만_빼고_화소는_그대로다()
    {
        var jpeg = FakeImages.Jpeg(Pictures.Photo(300, 200), edit: m =>
        {
            var exif = new ExifProfile();
            exif.SetValue(ExifTag.Orientation, (ushort)6);
            exif.SetValue(ExifTag.GPSLatitudeRef, "N");
            exif.SetValue(ExifTag.Copyright, "SECRET-OWNER");
            m.SetProfile(exif);
            m.Orientation = Orientation.RightTop;
            m.Comment = "SECRET-COMMENT";
        });
        byte[] withTrailer = [.. jpeg, .. "SECRET-VIDEO"u8];
        var file = JpegFile.Parse(withTrailer)!;
        Assert.Equal((300, 200, 3, 6, true), (file.Width, file.Height, file.Channels, file.Orientation, file.CanEmbed));
        var clean = file.WithoutMetadata();
        Assert.True(clean.AsSpan().IndexOf("SECRET"u8) < 0);
        using var a = new MagickImage(jpeg);
        using var b = new MagickImage(clean);
        Assert.Equal(0, a.Compare(b, ErrorMetric.RootMeanSquared));
    }

    [Fact]
    public void 잘린_JPEG과_점진_JPEG을_구분한다()
    {
        var progressive = FakeImages.Jpeg(Pictures.Photo(), edit: m => m.Settings.Interlace = Interlace.Jpeg);
        Assert.True(JpegFile.Parse(progressive)!.CanEmbed);
        Assert.False(JpegFile.Parse(progressive[..(progressive.Length / 2)])!.CanEmbed);
        Assert.Null(JpegFile.Parse([1, 2, 3, 4, 5]));
        for (var n = 0; n < 700; n++) JpegFile.Parse(progressive[..n]); // 어디서 잘려도 예외가 없어야 한다.
    }

    [Fact]
    public void 팔레트는_종이와_실제_잉크_색을_지킨다()
    {
        var scan = Pictures.Scan(noise: 5);
        var result = InkPalette.TryBuild(scan);
        Assert.NotNull(result);
        var (colors, indexes) = result.Value;
        Assert.InRange(colors.Length, 4, 16);
        int At(int x, int y) => colors[indexes[y * scan.Width + x]];
        var seal = At(scan.Width * 7 / 10 + 40, scan.Height * 8 / 10 + 3);
        Assert.True((seal >> 16) > 170 && (seal & 255) < 90, seal.ToString("X6"));
        var line = At(scan.Width / 10 + 40, scan.Height * 85 / 100 + 1);
        Assert.True((line & 255) > 140 && (line >> 16) < 90, line.ToString("X6"));
    }

    [Fact]
    public void 사진과_그늘진_종이는_팔레트를_쓰지_않는다()
    {
        Assert.Null(InkPalette.TryBuild(Pictures.Photo()));
        var shaded = Pictures.Scan();
        for (int y = 0, i = 0; y < shaded.Height; y++)
            for (var x = 0; x < shaded.Width; x++)
                for (var c = 0; c < 3; c++, i++) shaded.Bgr[i] = (byte)(shaded.Bgr[i] * (1 - 0.45 * x / shaded.Width));
        Assert.Null(InkPalette.TryBuild(shaded));
    }

    [Fact]
    public void 줄이기는_가는_선을_없애지_않는다()
    {
        var image = Pictures.Solid(900, 900, 0xFFFFFF);
        for (var x = 7; x < 900; x += 37) Pictures.Fill(image, x, 0, 1, 900, 0);
        var small = Raster.Shrink(image, 390, 390);
        // 검정 1점은 줄어든 폭만큼 옅어질 뿐, 선 25개의 먹 총량은 그대로다.
        var ink = Enumerable.Range(0, 390).Sum(x => 255 - small.Bgr[x * 3]);
        Assert.InRange(ink, 25 * 255 * 390 / 900 * 0.97, 25 * 255 * 390 / 900 * 1.03);
        Assert.Equal(200 * 390 / 900.0, small.Dpi, 3);
    }

    [Fact]
    public void 빈_종이를_흑백으로_바꿔도_잡티가_살아나지_않는다()
    {
        var blank = Pictures.Solid(400, 400, 0xF0F0F0);
        var random = new Random(1);
        for (var i = 0; i < blank.Bgr.Length; i += 3) blank.Bgr[i] = blank.Bgr[i + 1] = blank.Bgr[i + 2] = (byte)random.Next(232, 250);
        Assert.True(Raster.Threshold(blank) <= 215);
    }
}
