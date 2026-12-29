using System.Text;
using DocConv.Core;
using DocConv.Pdf.Tests.Kit;
using ImageMagick;

namespace DocConv.Pdf.Tests;

public class WriteImagesTests : Workspace
{
    IReadOnlyList<Issue> Make(string output, ConvertOptions options, params PdfImagePage[] pages) => Service.WriteImages(pages, output, options, default);
    static PdfImagePage Page(RasterImage image, SizeMm? size = null) => new(image, null, size);
    string Text(string path) => Encoding.Latin1.GetString(File.ReadAllBytes(path));

    [Fact]
    public void 실제_크기로_쓰고_메타데이터가_없다()
    {
        var scan = Pictures.Scan(1654, 2339, 200);
        var output = At("스캔 결과.pdf");
        Assert.Empty(Make(output, Options(), Page(scan), Page(Pictures.Photo())));
        AssertValid(output);
        var info = Service.GetInfo(output);
        Assert.Equal(1654 / 200.0 * 25.4, info.PageSizes[0].Width, 1);
        Assert.Equal(2339 / 200.0 * 25.4, info.PageSizes[0].Height, 1);
        Assert.Equal(800 / 200.0 * 25.4, info.PageSizes[1].Width, 1);
        foreach (var word in (string[])["/Info", "/Metadata", "Producer", "Creator", "CreationDate"]) Assert.DoesNotContain(word, Text(output));
        Assert.InRange(Pictures.AverageError(scan, Service.RenderPage(output, 0, 200)), 0, 4);
        AssertNoLeftovers();
    }

    [Fact]
    public void 깨끗한_스캔은_팔레트_사진은_JPEG으로_쓴다()
    {
        Make(At("a.pdf"), Options(), Page(Pictures.Scan(noise: 4)));
        Make(At("b.pdf"), Options(), Page(Pictures.Photo()));
        Make(At("c.pdf"), Options(content: ContentType.Photo), Page(Pictures.Scan(noise: 4)));
        Make(At("d.pdf"), Options(QualityPreset.NearOriginal), Page(Pictures.Scan(noise: 4)));
        Assert.Contains("/Indexed", Text(At("a.pdf")));
        Assert.Contains("/DCTDecode", Text(At("b.pdf")));
        Assert.Contains("/DCTDecode", Text(At("c.pdf")));
        Assert.Contains("/DCTDecode", Text(At("d.pdf")));
        Assert.True(new FileInfo(At("a.pdf")).Length < new FileInfo(At("c.pdf")).Length);
    }

    [Theory]
    [InlineData(ColorMode.Gray), InlineData(ColorMode.BlackWhite)]
    public void 회색과_흑백으로_쓴다(ColorMode color)
    {
        var scan = Pictures.Scan(noise: 3);
        var issues = Make(At("x.pdf"), Options(color: color), Page(scan), Page(Pictures.Photo()));
        AssertValid(At("x.pdf"));
        Assert.DoesNotContain("/DeviceRGB", Text(At("x.pdf")));
        var page = Service.RenderPage(At("x.pdf"), 0, 150);
        Assert.True(Pdf.Coding.Raster.IsNeutral(page));
        // 글씨가 남고 종이가 하얗다.
        Assert.InRange(page.Bgr.Count(b => b < 90) / (double)page.Bgr.Length, 0.01, 0.3);
        Assert.Equal(color == ColorMode.BlackWhite, Codes(issues).Contains("ink-blackened"));
        if (color == ColorMode.BlackWhite) Assert.Contains("/CCITTFaxDecode", Text(At("x.pdf")));
    }

    [Fact]
    public void 회색_그림이_하얗게_사라지지_않는다()
    {
        var gray = Pdf.Coding.Raster.ToGray(Pictures.Photo());
        Make(At("g.pdf"), Options(), Page(gray));
        Assert.Contains("/DeviceGray", Text(At("g.pdf")));
        Assert.InRange(Pictures.AverageError(gray, Service.RenderPage(At("g.pdf"), 0, 200)), 0, 6);
        // 회색을 부탁했는데 3채널로 압축해 주는 구현이어도 색 공간을 실제 자료에 맞춘다.
        Images.AlwaysColorJpeg = true;
        Make(At("h.pdf"), Options(), Page(gray));
        Assert.Contains("/DeviceRGB", Text(At("h.pdf")));
        Assert.InRange(Pictures.AverageError(gray, Service.RenderPage(At("h.pdf"), 0, 200)), 0, 6);
    }

    [Theory]
    [InlineData(1), InlineData(2), InlineData(3), InlineData(4), InlineData(5), InlineData(6), InlineData(7), InlineData(8)]
    public void JPEG은_다시_압축하지_않고_방향만_돌린다(int orientation)
    {
        var jpeg = FakeImages.Jpeg(Pictures.Corners(400, 200), edit: m =>
        {
            var exif = new ExifProfile();
            exif.SetValue(ExifTag.Orientation, (ushort)orientation);
            exif.SetValue(ExifTag.Artist, "SECRET");
            m.SetProfile(exif);
            m.Orientation = (Orientation)orientation;
        });
        var path = Write("사진 원본.jpg", jpeg);
        Make(At("j.pdf"), Options(), new PdfImagePage(null, path, null));
        AssertValid(At("j.pdf"));
        Assert.Equal(0, Images.Saves);
        var scan = jpeg.AsSpan(jpeg.AsSpan().LastIndexOf([(byte)0xFF, (byte)0xDA])).ToArray();
        Assert.True(File.ReadAllBytes(At("j.pdf")).AsSpan().IndexOf(scan) > 0, "압축 자료가 그대로 들어 있어야 한다");
        Assert.DoesNotContain("SECRET", Text(At("j.pdf")));
        var expected = Images.Load(path); // 방향을 적용해 읽은 그림
        var actual = Service.RenderPage(At("j.pdf"), 0, 200);
        Assert.Equal(orientation >= 5 ? (200, 400) : (400, 200), (expected.Width, expected.Height));
        Assert.Equal((expected.Width, expected.Height), (actual.Width, actual.Height));
        Assert.Equal(Pictures.ReadCorners(expected), Pictures.ReadCorners(actual));
        Assert.InRange(Pictures.AverageError(expected, actual), 0, 3);
    }

    [Fact]
    public void 방향_적용을_끄면_그대로_둔다()
    {
        var path = Write("o.jpg", FakeImages.Jpeg(Pictures.Corners(400, 200), edit: Turn));
        Make(At("o.pdf"), Options() with { AutoOrient = false }, new PdfImagePage(null, path, null));
        Assert.Equal("RGKB", Pictures.ReadCorners(Service.RenderPage(At("o.pdf"), 0, 100)));
    }

    static void Turn(MagickImage m)
    {
        var exif = new ExifProfile();
        exif.SetValue(ExifTag.Orientation, (ushort)6);
        m.SetProfile(exif);
        m.Orientation = Orientation.RightTop;
    }

    [Fact]
    public void CMYK_JPEG의_색이_뒤집히지_않는다()
    {
        var path = Write("k.jpg", FakeImages.Jpeg(Pictures.Corners(400, 200), edit: m => m.ColorSpace = ColorSpace.CMYK));
        Assert.Equal(4, Pdf.Coding.JpegFile.Read(path)!.Channels);
        Make(At("k.pdf"), Options(), new PdfImagePage(null, path, null));
        AssertValid(At("k.pdf"));
        var page = Service.RenderPage(At("k.pdf"), 0, 200);
        var middle = (page.Height / 2 * page.Width + page.Width / 2) * 3;
        Assert.True(page.Bgr[middle] > 240, "가운데는 흰색이어야 한다");
        Assert.True(page.Bgr[page.Bgr.Length - 30] < 80, "오른쪽 아래는 검정이어야 한다");
    }

    [Fact]
    public void 해상도를_모르면_정한_값을_쓰고_알린다()
    {
        var issues = Make(At("a.pdf"), Options() with { AssumedDpi = 300 }, Page(Pictures.Scan(1200, 900, 0)), Page(Pictures.Scan(1200, 900, 72)), Page(Pictures.Scan(1200, 900, 300)));
        Assert.All(Service.GetInfo(At("a.pdf")).PageSizes, s => Assert.Equal(101.6, s.Width, 1));
        var issue = Assert.Single(issues, i => i.Code == "dpi-assumed");
        Assert.Contains("1, 2쪽", issue.Message);
    }

    [Fact]
    public void 정해_준_종이_크기와_낮은_해상도_경고()
    {
        var a4 = new SizeMm(210, 297);
        var issues = Make(At("a.pdf"), Options(), Page(Pictures.Scan(827, 1169, 200), a4), Page(Pictures.Scan(1488, 2105, 200), a4), Page(Pictures.Scan(1654, 2339, 200), a4));
        Assert.Equal(["dpi-very-low", "dpi-low"], Codes(issues));
        Assert.Equal(IssueLevel.Warning, issues[0].Level);
        Assert.All(Service.GetInfo(At("a.pdf")).PageSizes, s => Assert.Equal(210, s.Width, 1));
    }

    [Fact]
    public void 긴_도면은_배율을_넣어_실제_크기를_지킨다()
    {
        Make(At("long.pdf"), Options(), Page(Pictures.Corners(3000, 300), new SizeMm(12_000, 1_200)));
        AssertValid(At("long.pdf"));
        Assert.Contains("/UserUnit 3", Text(At("long.pdf")));
        Assert.Equal(12_000, Service.GetInfo(At("long.pdf")).PageSizes[0].Width, 0);
        Assert.Equal("RGKB", Pictures.ReadCorners(Service.RenderPage(At("long.pdf"), 0, 5)));
    }

    [Fact]
    public void 사진은_목표_해상도로_줄이고_종이는_줄이지_않는다()
    {
        var size = new SizeMm(101.6, 76.2); // 4×3인치 → 1600점은 400dpi
        Make(At("photo.pdf"), Options(content: ContentType.Photo), Page(Pictures.Photo(1600, 1200), size));
        Assert.Contains("/Width 800/Height 600", Text(At("photo.pdf")));
        Make(At("paper.pdf"), Options(), Page(Pictures.Photo(1600, 1200), size));
        Assert.Contains("/Width 1600/Height 1200", Text(At("paper.pdf")));
        Make(At("max.pdf"), Options() with { MaxLongSide = 1000 }, Page(Pictures.Photo(1600, 1200), size));
        Assert.Contains("/Width 1000/Height 750", Text(At("max.pdf")));
        Assert.Equal(101.6, Service.GetInfo(At("max.pdf")).PageSizes[0].Width, 1);
    }

    [Fact]
    public void 취소하면_아무것도_남기지_않는다()
    {
        using var cancel = new CancellationTokenSource();
        IEnumerable<PdfImagePage> Pages()
        {
            yield return Page(Pictures.Scan(400, 400));
            cancel.Cancel();
            yield return Page(Pictures.Scan(400, 400));
        }
        Assert.ThrowsAny<OperationCanceledException>(() => Service.WriteImages(Pages(), At("c.pdf"), Options(), cancel.Token));
        Assert.Empty(Directory.GetFiles(Folder));
    }

    [Fact]
    public void 덮어쓰지_않고_빈_목록과_깨진_JPEG을_거절한다()
    {
        Write("있음.pdf", [1, 2, 3]);
        Assert.Equal("output-exists", Assert.Throws<PdfException>(() => Make(At("있음.pdf"), Options(), Page(Pictures.Corners()))).Code);
        Assert.Equal(3, new FileInfo(At("있음.pdf")).Length);
        Assert.Equal("pdf-empty", Assert.Throws<PdfException>(() => Make(At("e.pdf"), Options())).Code);
        var broken = Write("깨짐.jpg", FakeImages.Jpeg(Pictures.Photo())[..5000]);
        Assert.Equal("jpeg-embed", Assert.Throws<PdfException>(() => Make(At("e.pdf"), Options(), new PdfImagePage(null, broken, null))).Code);
        Assert.False(File.Exists(At("e.pdf")));
        AssertNoLeftovers();
    }

    [Fact]
    public void 만든_PDF가_원본과_다르면_저장하지_않는다()
    {
        var broken = new PdfService(new WrongImages());
        Assert.Equal("pdf-verify", Assert.Throws<PdfException>(() => broken.WriteImages([Page(Pictures.Photo())], At("w.pdf"), Options(), default)).Code);
        Assert.Empty(Directory.GetFiles(Folder));
    }

    [Fact]
    public void 용량_한도를_넘으면_알린다() =>
        Assert.Contains(IssueCodes.OverLimit, Codes(Make(At("big.pdf"), Options() with { MaxBytes = 1000 }, Page(Pictures.Photo()))));

    [Fact, Trait("Category", "Slow")]
    public void A0_도면을_메모리_폭발_없이_쓴다()
    {
        // A0 200dpi: 원본 화소만 186MB. 새로 잡는 관리 메모리의 합이 원본 화소보다 적어야 한다(다른 시험이 함께 돌아 최고치는 잴 수 없다).
        var image = Pictures.Scan(6622, 9362, 200, noise: 2);
        var pixels = image.Bgr.LongLength;
        var before = GC.GetAllocatedBytesForCurrentThread();
        Make(At("A0.pdf"), Options(), Page(image));
        var used = GC.GetAllocatedBytesForCurrentThread() - before;
        Assert.True(used < pixels, $"{used / 1e6:0}MB");
        Assert.Equal(841, Service.GetInfo(At("A0.pdf")).PageSizes[0].Width, 0);
        AssertValid(At("A0.pdf"));
    }
}
