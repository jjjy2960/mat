using DocConv.Core;
using DocConv.Pdf.Tests.Kit;

namespace DocConv.Pdf.Tests;

public class ShrinkTests : Workspace
{
    // 4.13×2.76인치에 놓인 1200×800 사진 = 290dpi
    const string Placed = "q 297.6 0 0 198.4 100 400 cm /I Do Q BT /F1 20 Tf 50 100 Td (Hello 12345) Tj ET";
    static readonly RasterImage Photo = Pictures.Photo(1200, 800);

    (string Input, string Output) Files(SamplePdf pdf) => (pdf.Save(At("원본 문서.pdf")), At("줄인 문서.pdf"));

    IReadOnlyList<Issue> Shrink(SamplePdf pdf, ConvertOptions? options = null)
    {
        var (input, output) = Files(pdf);
        var before = File.ReadAllBytes(input);
        var issues = Service.Shrink(input, output, options ?? Options(content: ContentType.Photo), default);
        Assert.Equal(before, File.ReadAllBytes(input));
        AssertNoLeftovers();
        return issues;
    }

    void AssertShrunk(SamplePdf pdf, double ratio = 0.8, params string[] codes)
    {
        Assert.Equal(codes, Codes(Shrink(pdf)));
        var (input, output) = (At("원본 문서.pdf"), At("줄인 문서.pdf"));
        Assert.True(new FileInfo(output).Length < new FileInfo(input).Length * ratio, $"{new FileInfo(input).Length} → {new FileInfo(output).Length}");
        AssertValid(output);
        for (var i = 0; i < Service.GetInfo(input).PageCount; i++)
        {
            Assert.Equal(Service.ExtractText(input, i), Service.ExtractText(output, i));
            Assert.InRange(Pictures.AverageError(Service.RenderPage(input, i, 72), Service.RenderPage(output, i, 72)), 0, 3);
        }
    }

    void AssertUntouched(SamplePdf pdf, params string[] codes)
    {
        Assert.Equal(codes, Codes(Shrink(pdf)));
        Assert.Equal(File.ReadAllBytes(At("원본 문서.pdf")), File.ReadAllBytes(At("줄인 문서.pdf")));
    }

    static (int W, int H, string Space) ImageOf(string path, int page = 0)
    {
        using var d = QpdfDocument.Open(path);
        d.PushInherited();
        var i = d.Page(page)["/Resources"]["/XObject"]["/I"];
        return ((int)i["/Width"].Integer, (int)i["/Height"].Integer, i["/ColorSpace"].Unparse());
    }

    [Fact]
    public void 글자를_살리고_이미지만_줄인다()
    {
        var pdf = new SamplePdf();
        pdf.Page(Placed, $"/I {pdf.Jpeg(Photo)} 0 R");
        AssertShrunk(pdf);
        // 290dpi는 200의 1.3배를 넘으므로 200dpi로
        var (w, h, _) = ImageOf(At("줄인 문서.pdf"));
        Assert.InRange(w, 825, 828);
        Assert.InRange(h, 550, 552);
    }

    [Fact]
    public void 회색_이미지가_사라지지_않는다()
    {
        foreach (var alwaysColor in (bool[])[false, true])
        {
            Images.AlwaysColorJpeg = alwaysColor;
            var pdf = new SamplePdf();
            pdf.Page(Placed, $"/I {pdf.Jpeg(Photo, gray: true)} 0 R");
            AssertShrunk(pdf);
            Assert.Equal(alwaysColor ? "/DeviceRGB" : "/DeviceGray", ImageOf(At("줄인 문서.pdf")).Space);
            File.Delete(At("줄인 문서.pdf"));
        }
    }

    [Fact]
    public void 여러_번_쓴_이미지는_가장_크게_놓인_곳에_맞춘다()
    {
        var pdf = new SamplePdf();
        var image = pdf.Jpeg(Photo);
        pdf.Page("q 60 0 0 40 0 0 cm /I Do Q", $"/I {image} 0 R");
        pdf.Page(Placed, $"/I {image} 0 R");
        AssertShrunk(pdf);
        Assert.InRange(ImageOf(At("줄인 문서.pdf")).W, 825, 828);
    }

    [Fact]
    public void 돌려_놓은_이미지와_양식_안의_이미지_크기를_바르게_잰다()
    {
        var pdf = new SamplePdf();
        var image = pdf.Jpeg(Photo);
        // 0.5배 양식 안에 90도 돌린 595.2×396.8 → 종이 위에서 297.6×198.4
        var form = pdf.Stream($"/Type/XObject/Subtype/Form/BBox[0 0 1000 1000]/Matrix[.5 0 0 .5 0 0]/Resources<</XObject<</I {image} 0 R>>>>", "q 0 595.2 -396.8 0 700 100 cm /I Do Q");
        pdf.Page("q 1 0 0 1 20 30 cm /F Do Q", $"/F {form} 0 R/I {image} 0 R");
        AssertShrunk(pdf);
        Assert.InRange(ImageOf(At("줄인 문서.pdf")).W, 825, 828);
    }

    [Fact]
    public void UserUnit을_셈에_넣는다()
    {
        var pdf = new SamplePdf();
        // 단위가 4배라 72dpi뿐이다. 화소를 줄이면 안 된다.
        pdf.Page(Placed, $"/I {pdf.Jpeg(Photo, 98)} 0 R", "/UserUnit 4");
        Shrink(pdf);
        Assert.Equal(1200, ImageOf(At("줄인 문서.pdf")).W);
    }

    [Fact]
    public void 목표의_1점3배까지는_화소를_줄이지_않는다()
    {
        var pdf = new SamplePdf();
        // 1200점 / 4.8인치 = 250dpi < 260
        pdf.Page("q 345.6 0 0 230.4 0 0 cm /I Do Q", $"/I {pdf.Jpeg(Photo, 98)} 0 R");
        AssertShrunk(pdf);
        Assert.Equal(1200, ImageOf(At("줄인 문서.pdf")).W);
    }

    [Theory]
    [InlineData("/DeviceRGB", true), InlineData("[/CalRGB<</WhitePoint[.95 1 1.09]/Gamma[2.2 2.2 2.2]>>]", false)]
    public void 손실_없는_스캔을_색_공간을_지키며_줄인다(string given, bool palette)
    {
        var scan = Pictures.Scan(noise: 3);
        var rgb = new byte[scan.Bgr.Length];
        for (var i = 0; i < rgb.Length; i += 3) (rgb[i], rgb[i + 1], rgb[i + 2]) = (scan.Bgr[i + 2], scan.Bgr[i + 1], scan.Bgr[i]);
        var pdf = new SamplePdf();
        pdf.Page("q 595 0 0 842 0 0 cm /I Do Q", $"/I {pdf.Raw(scan.Width, scan.Height, 8, given, rgb)} 0 R");
        Assert.Empty(Shrink(pdf, Options()));
        var space = ImageOf(At("줄인 문서.pdf")).Space;
        Assert.Equal(palette, space.Contains("/Indexed"));
        Assert.Equal(!palette, space.Contains("/CalRGB"));
        AssertValid(At("줄인 문서.pdf"));
        Assert.InRange(Pictures.AverageError(Service.RenderPage(At("원본 문서.pdf"), 0, 100), Service.RenderPage(At("줄인 문서.pdf"), 0, 100)), 0, 4);
    }

    [Fact]
    public void 투명_마스크가_있는_이미지도_모습이_같다()
    {
        var pdf = new SamplePdf();
        var mask = pdf.Raw(2, 1, 8, "/DeviceGray", [0, 255]);
        pdf.Page("0 .6 0 rg 0 300 595 400 re f " + Placed, $"/I {pdf.Jpeg(Photo, extra: $"/SMask {mask} 0 R")} 0 R");
        AssertShrunk(pdf);
    }

    public static TheoryData<string> Unsure => ["matte", "cmyk", "decode", "indexed", "bilevel", "colorkey", "separation", "icc4", "jpx", "shortdata", "mask", "transform"];

    [Theory, MemberData(nameof(Unsure))]
    public void 확실하지_않은_이미지는_건드리지_않는다(string kind)
    {
        var pdf = new SamplePdf();
        var bytes = new byte[400 * 300 * 4];
        new Random(1).NextBytes(bytes);
        // 잘 줄어드는 자료여야 "건드리면 줄었을 텐데 두었다"가 된다.
        for (var i = 0; i < bytes.Length; i++) bytes[i] &= 0x1F;
        byte[] Part(int n) => bytes[..n];
        var id = kind switch
        {
            "matte" => pdf.Jpeg(Photo, extra: $"/SMask {pdf.Raw(1200, 800, 8, "/DeviceGray", new byte[960000], "/Matte[0 0 0]")} 0 R"),
            "cmyk" => pdf.Raw(400, 300, 8, "/DeviceCMYK", Part(480000)),
            "decode" => pdf.Jpeg(Photo, extra: "/Decode[1 0 1 0 1 0]"),
            "indexed" => pdf.Raw(400, 300, 8, "[/Indexed/DeviceRGB 31<" + Convert.ToHexString(Part(96)) + ">]", Part(120000)),
            "bilevel" => pdf.Raw(800, 300, 1, "/DeviceGray", Part(30000)),
            "colorkey" => pdf.Jpeg(Photo, extra: "/Mask[0 10 0 10 0 10]"),
            "separation" => pdf.Raw(400, 300, 8, "[/Separation/Spot/DeviceGray<</FunctionType 2/Domain[0 1]/C0[1]/C1[0]/N 1>>]", Part(120000)),
            "icc4" => pdf.Raw(400, 300, 8, $"[/ICCBased {pdf.Stream("/N 4/Alternate/DeviceCMYK", "xx")} 0 R]", Part(480000)),
            "jpx" => pdf.Stream("/Type/XObject/Subtype/Image/Width 400/Height 300/Filter/JPXDecode", Part(50000)),
            "shortdata" => pdf.Raw(400, 300, 8, "/DeviceRGB", Part(200000)),
            "mask" => pdf.Raw(800, 300, 1, "/DeviceGray", Part(30000), "/ImageMask true"),
            _ => pdf.Jpeg(Photo, extra: "/DecodeParms<</ColorTransform 0>>"),
        };
        pdf.Page(Placed, $"/I {id} 0 R");
        AssertUntouched(pdf, "no-gain");
    }

    [Fact]
    public void 무늬_안에서도_쓰는_이미지는_두고_다른_것만_줄인다()
    {
        var pdf = new SamplePdf();
        int shared = pdf.Jpeg(Photo), plain = pdf.Jpeg(Pictures.Photo(1500, 1000));
        var pattern = pdf.Stream($"/Type/Pattern/PatternType 1/PaintType 1/TilingType 1/BBox[0 0 200 200]/XStep 200/YStep 200/Resources<</XObject<</I {shared} 0 R>>>>", "q 200 0 0 200 0 0 cm /I Do Q");
        pdf.Page("/Pattern cs /P scn 0 0 595 300 re f q 100 0 0 60 10 700 cm /S Do Q q 297.6 0 0 198.4 100 400 cm /I Do Q", $"/S {shared} 0 R/I {plain} 0 R", resources: $"/Pattern<</P {pattern} 0 R>>");
        AssertShrunk(pdf);
        using var d = QpdfDocument.Open(At("줄인 문서.pdf"));
        Assert.Equal(1200, d.Page(0)["/Resources"]["/XObject"]["/S"]["/Width"].Integer);
        Assert.True(d.Page(0)["/Resources"]["/XObject"]["/I"]["/Width"].Integer < 1000);
    }

    [Fact]
    public void 서명된_PDF는_그대로_둔다()
    {
        var pdf = new SamplePdf();
        var field = pdf.Add("<</Type/Annot/Subtype/Widget/FT/Sig/T(s)/Rect[0 0 0 0]/V<</Type/Sig/Filter/Adobe.PPKLite/ByteRange[0 1 2 3]/Contents<3003020101>>>>>");
        pdf.CatalogExtra = $"/AcroForm<</SigFlags 3/Fields[{field} 0 R]>>";
        pdf.Page(Placed, $"/I {pdf.Jpeg(Photo)} 0 R");
        AssertUntouched(pdf, "signed", "metadata-kept");
    }

    [Fact]
    public void 암호와_편집_제한_PDF는_그대로_둔다()
    {
        var pdf = new SamplePdf();
        pdf.Page(Placed, $"/I {pdf.Jpeg(Photo)} 0 R");
        var source = pdf.Save(At("s.pdf"));
        Service.SetPassword(source, At("잠금.pdf"), "pw");
        Restricted.Save(source, At("제한.pdf"), allowPrint: true);
        foreach (var (name, code) in (ReadOnlySpan<(string, string)>)[("잠금.pdf", "encrypted"), ("제한.pdf", "restricted")])
        {
            Assert.Equal([code, "metadata-kept"], Codes(Service.Shrink(At(name), At("o" + name), Options(), default)));
            Assert.Equal(File.ReadAllBytes(At(name)), File.ReadAllBytes(At("o" + name)));
        }
    }

    [Fact]
    public void 압축기가_엉뚱한_그림을_주면_원본을_쓴다()
    {
        var broken = new PdfService(new WrongImages());
        var pdf = new SamplePdf();
        pdf.Page(Placed, $"/I {pdf.Jpeg(Photo)} 0 R");
        var (input, output) = Files(pdf);
        Assert.Equal(["shrink-mismatch"], Codes(broken.Shrink(input, output, Options(content: ContentType.Photo), default)));
        Assert.Equal(File.ReadAllBytes(input), File.ReadAllBytes(output));
    }

    [Fact]
    public void 모습이_달라진_쪽만_빼고_나머지는_줄인다()
    {
        var pdf = new SamplePdf();
        pdf.Page(Placed, $"/I {pdf.Jpeg(Photo)} 0 R");
        pdf.Page(Placed, $"/I {pdf.Jpeg(Pictures.Photo(1500, 1000))} 0 R");
        var (input, output) = Files(pdf);
        Assert.Empty(new PdfService(new WrongImages(first: true)).Shrink(input, output, Options(content: ContentType.Photo), default));
        Assert.Equal(1200, ImageOf(output).W);
        Assert.InRange(ImageOf(output, 1).W, 825, 828);
        AssertValid(output);
    }

    [Fact]
    public void 글자만_있는_PDF와_망가진_내용은_그대로_둔다()
    {
        var text = new SamplePdf();
        text.Page("BT /F1 20 Tf 50 100 Td (Hello) Tj ET");
        AssertUntouched(text, "no-gain");
        File.Delete(At("줄인 문서.pdf"));
        var odd = new SamplePdf();
        odd.Page(Placed + " ) (", $"/I {odd.Jpeg(Photo)} 0 R");
        AssertUntouched(odd, "shrink-failed");
    }

    [Fact]
    public void PDFA는_객체_묶음을_새로_만들지_않는다()
    {
        var pdf = new SamplePdf();
        pdf.CatalogExtra = $"/Metadata {pdf.Stream("/Type/Metadata/Subtype/XML", "<x xmlns:pdfaid='a'><pdfaid:part>1</pdfaid:part></x>")} 0 R";
        pdf.Page(Placed, $"/I {pdf.Jpeg(Photo)} 0 R");
        AssertShrunk(pdf, codes: "metadata-kept");
        Assert.True(File.ReadAllBytes(At("줄인 문서.pdf")).AsSpan().IndexOf("/ObjStm"u8) < 0);
    }

    [Fact]
    public void 색_바꿈은_하지_않는다고_알리고_취소하면_멈춘다()
    {
        var pdf = new SamplePdf();
        pdf.Page(Placed, $"/I {pdf.Jpeg(Photo)} 0 R");
        Assert.Contains("color-kept", Codes(Shrink(pdf, Options(color: ColorMode.Gray))));
        Assert.ThrowsAny<OperationCanceledException>(() => Service.Shrink(At("원본 문서.pdf"), At("취소.pdf"), Options(), new CancellationToken(true)));
        Assert.False(File.Exists(At("취소.pdf")));
        AssertNoLeftovers();
    }
}
