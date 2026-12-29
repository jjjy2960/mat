using System.Text;
using DocConv.Core;
using DocConv.Pdf.Tests.Kit;
using ImageMagick;

namespace DocConv.Pdf.Tests;

public class ConverterTests : Workspace
{
    readonly string work;

    public ConverterTests() => work = Directory.CreateDirectory(At("작업 폴더")).FullName;

    PdfConverter FromPdf => new(Images);
    ImageToPdfConverter ToPdf => new(Images, Service);

    ConvertRequest Request(string path, FileKind kind, OutputFormat target, ConvertOptions? options = null) =>
        new(new DetectedFile(path, kind, 1), target, work, options ?? Options() with { RenderDpi = 100 });

    string TwoPages()
    {
        var pdf = new SamplePdf();
        pdf.Page($"BT /K1 20 Tf 60 700 Td {SamplePdf.Hangul("첫째 쪽")} Tj ET 1 0 0 rg 0 0 50 50 re f");
        pdf.Page($"BT /K1 20 Tf 60 700 Td {SamplePdf.Hangul("둘째 쪽")} Tj ET");
        return pdf.Save(At("문서 원본.pdf"));
    }

    [Theory]
    [InlineData(OutputFormat.Jpg), InlineData(OutputFormat.Png), InlineData(OutputFormat.Webp), InlineData(OutputFormat.Avif), InlineData(OutputFormat.Bmp)]
    public async Task PDF를_쪽마다_이미지로_바꾼다(OutputFormat target)
    {
        var source = TwoPages();
        var seen = new List<double>();
        var result = await FromPdf.ConvertAsync(Request(source, FileKind.Pdf, target), new Watcher(seen.Add), default);
        Assert.True(result.Success, string.Join(' ', result.Issues));
        Assert.Equal(2, result.Files.Count);
        Assert.Equal([0.5, 1], seen);
        Assert.All(result.Files, f => { Assert.Equal(work, Path.GetDirectoryName(f)); Assert.InRange(Images.Load(f).Width, 826, 828); });
    }

    sealed class Watcher(Action<double> action) : IProgress<double> { public void Report(double value) => action(value); }

    [Fact]
    public async Task TIFF는_한_파일로_모으고_나누기를_고르면_나눈다()
    {
        var source = TwoPages();
        var one = await FromPdf.ConvertAsync(Request(source, FileKind.Pdf, OutputFormat.Tiff, Options(color: ColorMode.BlackWhite) with { MaxLongSide = 800 }), null, default);
        Assert.Equal(2, Images.GetPageCount(Assert.Single(one.Files)));
        Assert.Equal(800, Images.Load(one.Files[0], 1).Height);
        File.Delete(one.Files[0]);
        var split = await FromPdf.ConvertAsync(Request(source, FileKind.Pdf, OutputFormat.Tiff, Options() with { SplitPages = true, RenderDpi = 50 }), null, default);
        Assert.Equal(2, split.Files.Count);
    }

    [Fact]
    public async Task 글자를_텍스트_파일로_쓴다()
    {
        var result = await FromPdf.ConvertAsync(Request(TwoPages(), FileKind.Pdf, OutputFormat.Txt), null, default);
        var bytes = File.ReadAllBytes(Assert.Single(result.Files));
        Assert.Equal([0xEF, 0xBB, 0xBF], bytes[..3]);
        Assert.Equal("첫째 쪽\r\n\r\n둘째 쪽\r\n", Encoding.UTF8.GetString(bytes[3..]));
        Assert.Empty(result.Issues);
        var scan = new SamplePdf();
        scan.Page("");
        var none = await FromPdf.ConvertAsync(Request(scan.Save(At("스캔.pdf")), FileKind.Pdf, OutputFormat.Txt), null, default);
        Assert.Equal((false, "no-text"), (none.Success, none.Issues[0].Code));
    }

    [Fact]
    public async Task PDF를_줄이거나_쪽마다_나눈다()
    {
        var pdf = new SamplePdf();
        pdf.Page("q 297.6 0 0 198.4 100 400 cm /I Do Q", $"/I {pdf.Jpeg(Pictures.Photo(1200, 800))} 0 R");
        pdf.Page("BT /F1 20 Tf 60 700 Td (two) Tj ET");
        var source = pdf.Save(At("큰 문서.pdf"));
        var small = await FromPdf.ConvertAsync(Request(source, FileKind.Pdf, OutputFormat.Pdf), null, default);
        Assert.True(new FileInfo(Assert.Single(small.Files)).Length < new FileInfo(source).Length);
        File.Delete(small.Files[0]);
        var split = await FromPdf.ConvertAsync(Request(source, FileKind.Pdf, OutputFormat.Pdf, Options() with { SplitPages = true }), null, default);
        Assert.Equal(["result-001.pdf", "result-002.pdf"], split.Files.Select(f => Path.GetFileName(f)!));
        Assert.Equal("two", Service.ExtractText(split.Files[1], 0).Trim());
    }

    [Fact]
    public async Task 실패는_예외가_아니라_한국어_이유로_돌아온다()
    {
        async Task<string> Fail(string path, OutputFormat target)
        {
            var r = await FromPdf.ConvertAsync(Request(path, FileKind.Pdf, target), null, default);
            Assert.False(r.Success);
            Assert.Empty(r.Files);
            Assert.Matches("[가-힣]", r.Issues[0].Message);
            Assert.Empty(Directory.GetFiles(work));
            return r.Issues[0].Code;
        }
        var source = TwoPages();
        Service.SetPassword(source, At("잠금.pdf"), "pw");
        Restricted.Save(source, At("제한.pdf"));
        Restricted.Save(source, At("인쇄만.pdf"), allowPrint: true);
        Assert.Equal("pdf-password", await Fail(At("잠금.pdf"), OutputFormat.Jpg));
        Assert.Equal("restricted", await Fail(At("제한.pdf"), OutputFormat.Jpg));
        Assert.Equal("restricted", await Fail(At("인쇄만.pdf"), OutputFormat.Txt));
        Assert.Equal("restricted", await Fail(At("제한.pdf"), OutputFormat.Tiff));
        Assert.Equal("pdf-damaged", await Fail(Write("깨짐.pdf", new byte[300]), OutputFormat.Png));
        Images.FailSave = new InvalidOperationException("secret detail");
        Assert.Equal("engine-error", await Fail(source, OutputFormat.Jpg));
        Images.FailSave = null;
        var open = await FromPdf.ConvertAsync(Request(At("잠금.pdf"), FileKind.Pdf, OutputFormat.Jpg, Options() with { Password = "pw", RenderDpi = 50 }), null, default);
        Assert.True(open.Success);
    }

    [Fact]
    public async Task 취소하면_만들다_만_파일을_지운다()
    {
        using var cancel = new CancellationTokenSource();
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => FromPdf.ConvertAsync(Request(TwoPages(), FileKind.Pdf, OutputFormat.Png), new Watcher(_ => cancel.Cancel()), cancel.Token));
        Assert.Empty(Directory.GetFiles(work));
    }

    [Fact]
    public void 맡을_수_있는_형식만_받는다()
    {
        DetectedFile File(FileKind kind, string? refusal = null) => new("a", kind, 1) { RefusalReason = refusal };
        Assert.True(FromPdf.IsAvailable && ToPdf.IsAvailable);
        Assert.True(FromPdf.CanConvert(File(FileKind.Pdf), OutputFormat.Pdf));
        Assert.False(FromPdf.CanConvert(File(FileKind.Pdf), OutputFormat.Docx));
        Assert.False(FromPdf.CanConvert(File(FileKind.Pdf, "보안"), OutputFormat.Jpg));
        Assert.All((FileKind[])[FileKind.Jpg, FileKind.Heic, FileKind.Svg, FileKind.Dicom, FileKind.Raw], k => Assert.True(ToPdf.CanConvert(File(k), OutputFormat.Pdf)));
        Assert.All((FileKind[])[FileKind.Emf, FileKind.Wmf, FileKind.Dwg, FileKind.Pdf, FileKind.Docx], k => Assert.False(ToPdf.CanConvert(File(k), OutputFormat.Pdf)));
        Assert.False(ToPdf.CanConvert(File(FileKind.Jpg), OutputFormat.Png));
    }

    [Fact]
    public async Task 여러_쪽_TIFF의_모든_쪽을_PDF로_만든다()
    {
        var path = At("여러 쪽 스캔.tif");
        using (var all = new MagickImageCollection())
        {
            for (var i = 0; i < 3; i++) all.Add(FakeImages.ToMagick(Pictures.Corners(400 + i * 100, 200, 200)));
            all.Write(path);
        }
        var result = await ToPdf.ConvertAsync(Request(path, FileKind.Tiff, OutputFormat.Pdf, Options()), null, default);
        var info = Service.GetInfo(Assert.Single(result.Files));
        Assert.Equal([50.8, 63.5, 76.2], info.PageSizes.Select(s => Math.Round(s.Width, 1)));
        File.Delete(result.Files[0]);
        var split = await ToPdf.ConvertAsync(Request(path, FileKind.Tiff, OutputFormat.Pdf, Options() with { SplitPages = true }), null, default);
        Assert.Equal(3, split.Files.Count);
        Assert.All(split.Files, f => Assert.Equal(1, Service.GetInfo(f).PageCount));
    }

    [Fact]
    public async Task 고칠_것이_없는_JPEG만_그대로_넣는다()
    {
        var path = Write("사진.jpg", FakeImages.Jpeg(Pictures.Photo(), 95));
        var kept = false;
        async Task<int> Loads(ConvertOptions options, string? file = null)
        {
            Images.Loads = 0;
            var r = await ToPdf.ConvertAsync(Request(file ?? path, FileKind.Jpg, OutputFormat.Pdf, options), null, default);
            Assert.True(r.Success, string.Join(' ', r.Issues));
            AssertValid(r.Files[0]);
            kept = File.ReadAllBytes(r.Files[0]).AsSpan().IndexOf(Scan(File.ReadAllBytes(file ?? path))) > 0;
            File.Delete(r.Files[0]);
            return Images.Loads;
        }
        var best = Options(QualityPreset.NearOriginal);
        // 그대로 넣어도 손상을 알아보려고 한 번은 읽는다.
        Assert.Equal((1, true), (await Loads(best), kept));
        Assert.Equal((1, true), (await Loads(best with { MaxLongSide = 5000 }), kept));
        Assert.Equal((1, false), (await Loads(best with { MaxLongSide = 500 }), kept));
        Assert.Equal((1, false), (await Loads(best with { Color = ColorMode.Gray }), kept));
        Assert.Equal((1, false), (await Loads(Options(QualityPreset.Small)), kept));
        Assert.Equal((1, false), (await Loads(best, Write("cmyk.jpg", FakeImages.Jpeg(Pictures.Photo(), edit: m => m.ColorSpace = ColorSpace.CMYK))), kept));
        Assert.Equal((1, false), (await Loads(best, Write("p3.jpg", FakeImages.Jpeg(Pictures.Photo(), edit: m => m.SetProfile(ColorProfiles.AdobeRGB1998)))), kept));
        Assert.Equal((1, true), (await Loads(best, Write("srgb.jpg", FakeImages.Jpeg(Pictures.Photo(), edit: m => m.SetProfile(ColorProfiles.SRGB)))), kept));
    }

    /// <summary>JPEG의 화소 자료. 다시 압축하지 않았으면 결과에도 그대로 있다.</summary>
    static byte[] Scan(byte[] jpeg) => jpeg[jpeg.AsSpan().LastIndexOf([(byte)0xFF, (byte)0xDA])..];

    [Theory]
    [InlineData(QualityPreset.NearOriginal, 95u), InlineData(QualityPreset.Normal, 95u), InlineData(QualityPreset.Normal, 60u), InlineData(QualityPreset.Small, 95u)]
    public async Task 손상된_사진으로_만든_PDF는_확인하라고_알린다(QualityPreset quality, uint jpegQuality)
    {
        var path = Write("사진.jpg", FakeImages.Jpeg(Pictures.Photo(), jpegQuality));
        foreach (var damaged in (bool[])[true, false])
        {
            Images.Damaged = damaged;
            var r = await ToPdf.ConvertAsync(Request(path, FileKind.Jpg, OutputFormat.Pdf, Options(quality)), null, default);
            Assert.Equal(damaged ? 1 : 0, r.Issues.Count(i => i is { Code: "damaged", Level: IssueLevel.Warning }));
            File.Delete(Assert.Single(r.Files));
        }
    }

    [Fact]
    public async Task 여러_쪽을_나눠도_손상을_한_번만_알린다()
    {
        var path = At("스캔.tif");
        using (var all = new MagickImageCollection([FakeImages.ToMagick(Pictures.Corners()), FakeImages.ToMagick(Pictures.Corners())])) all.Write(path);
        Images.Damaged = true;
        var r = await ToPdf.ConvertAsync(Request(path, FileKind.Tiff, OutputFormat.Pdf, Options() with { SplitPages = true }), null, default);
        Assert.Equal((2, 1), (r.Files.Count, r.Issues.Count(i => i.Code == "damaged")));
    }

    [Theory]
    [InlineData(95, false), InlineData(60, true)]
    public async Task 보통_품질은_JPEG이_많이_작아질_때만_다시_압축한다(uint quality, bool same)
    {
        var jpeg = FakeImages.Jpeg(Pictures.Photo(), quality);
        var r = await ToPdf.ConvertAsync(Request(Write("사진.jpg", jpeg), FileKind.Jpg, OutputFormat.Pdf, Options()), null, default);
        var pdf = File.ReadAllBytes(Assert.Single(r.Files));
        Assert.Equal(same, pdf.AsSpan().IndexOf(Scan(jpeg)) > 0);
        Assert.True(pdf.Length < jpeg.Length + 2000);
        Assert.Single(Directory.GetFiles(work));
    }
}
