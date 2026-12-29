using System.Text;
using DocConv.Core;
using DocConv.Pdf.Tests.Kit;

namespace DocConv.Pdf.Tests;

public class RedactionTests : Workspace
{
    static readonly RectD Area = new(0.25, 0.1, 0.3, 0.05);

    IEnumerable<string> Check(string path, params RedactedArea[] areas) => Codes(Service.CheckRedaction(path, areas.Length == 0 ? [new RedactedArea(0, Area)] : areas));

    /// <summary>스캔 그림의 자리를 칠한다. leak은 비쳐 보이는 정도(0이면 완전히 가림).</summary>
    static RasterImage Masked(RasterImage image, bool white = false, double leak = 0, double height = 1)
    {
        int x0 = (int)(Area.X * image.Width), y0 = (int)(Area.Y * image.Height), x1 = (int)((Area.X + Area.Width) * image.Width), y1 = y0 + (int)(Area.Height * height * image.Height);
        for (var y = y0; y <= y1; y++)
            for (var i = (y * image.Width + x0) * 3; i < (y * image.Width + x1 + 1) * 3; i++)
                image.Bgr[i] = (byte)(image.Bgr[i] * leak + (white ? 255 : 0) * (1 - leak));
        return image;
    }

    string Written(RasterImage image, ConvertOptions? options = null)
    {
        var output = At(Guid.NewGuid() + ".pdf");
        Service.WriteImages([new PdfImagePage(image, null, null)], output, options ?? Options(), default);
        return output;
    }

    [Theory]
    [InlineData(QualityPreset.NearOriginal, ContentType.Photo, false), InlineData(QualityPreset.Normal, ContentType.Photo, true)]
    [InlineData(QualityPreset.Small, ContentType.Photo, false), InlineData(QualityPreset.Small, ContentType.Photo, true), InlineData(QualityPreset.Normal, ContentType.Paper, false)]
    public void 제대로_가린_결과는_통과한다(QualityPreset quality, ContentType content, bool white)
    {
        Assert.Empty(Check(Written(Masked(Pictures.Scan(noise: 5), white), Options(quality, content))));
        Assert.Empty(Check(Written(Masked(Pictures.Scan(1654, 2339, 200, 5), white), Options(quality, content, ColorMode.Gray))));
        Assert.Empty(Check(Written(Masked(Pictures.Scan(1654, 2339, 200, 5), white), Options(quality, content, ColorMode.BlackWhite))));
    }

    [Theory]
    [InlineData(0.05, 1), InlineData(0.12, 1), InlineData(1, 1), InlineData(0, 0.7)]
    public void 비치거나_덜_가린_그림을_잡아낸다(double leak, double height)
    {
        foreach (var content in (ContentType[])[ContentType.Photo, ContentType.Paper])
            Assert.Contains("redact-stroke", Check(Written(Masked(Pictures.Scan(1654, 2339, 200), leak: leak, height: height), Options(QualityPreset.Small, content))));
    }

    [Fact]
    public void 글자_위에_검은_상자만_덮으면_잡아낸다()
    {
        var pdf = new SamplePdf();
        // Area = 왼쪽 149~327, 위에서 84~126 → 아래 기준 716~758
        pdf.Page("BT /F1 14 Tf 160 730 Td (900101-1234567) Tj ET 0 g 140 710 200 60 re f");
        var codes = Check(pdf.Save(At("덮기만.pdf"))).ToList();
        Assert.Contains("redact-text", codes);
        Assert.Contains("redact-overlay", codes);
        Assert.Contains("redact-id-number", codes);
        Assert.All(Service.CheckRedaction(At("덮기만.pdf"), [new(0, Area)]), i => Assert.DoesNotContain("900101", i.Message));
    }

    [Fact]
    public void 안_보이는_글자와_덮은_그림도_잡아낸다()
    {
        var pdf = new SamplePdf();
        var scan = pdf.Jpeg(Pictures.Scan(620, 877));
        pdf.Page("q 595 0 0 842 0 0 cm /I Do Q 0 g 140 710 200 60 re f", $"/I {scan} 0 R");
        Assert.Equal(["redact-overlay"], Check(pdf.Save(At("그림 위 상자.pdf"))));
        var hidden = new SamplePdf();
        var black = hidden.Jpeg(Masked(Pictures.Scan(620, 877)));
        hidden.Page("q 595 0 0 842 0 0 cm /I Do Q BT 3 Tr /F1 10 Tf 160 730 Td (hidden) Tj ET", $"/I {black} 0 R");
        Assert.Contains("redact-text", Check(hidden.Save(At("숨은 글자.pdf"))));
        var masked = new SamplePdf();
        var smask = masked.Raw(1, 1, 8, "/DeviceGray", [255]);
        masked.Page("q 595 0 0 842 0 0 cm /I Do Q", $"/I {masked.Jpeg(Masked(Pictures.Scan(620, 877)), extra: $"/SMask {smask} 0 R")} 0 R");
        Assert.Contains("redact-overlay", Check(masked.Save(At("마스크.pdf"))));
    }

    [Fact]
    public void 이전_판이_남은_파일을_잡아낸다()
    {
        var pdf = new SamplePdf();
        var image = pdf.Jpeg(Masked(Pictures.Scan(620, 877)));
        pdf.Page("q 595 0 0 842 0 0 cm /I Do Q", $"/I {image} 0 R");
        Assert.Empty(Check(Write("깨끗.pdf", pdf.Build())));
        var updated = SamplePdf.Update(pdf.Build(), 1, "<</Type/Catalog/Pages 2 0 R/Lang(ko)>>");
        Assert.Contains("redact-revision", Check(Write("덧붙임.pdf", updated)));
        Assert.Contains("redact-revision", Check(Write("뒤에 붙음.pdf", [.. pdf.Build(), .. "PK-hidden-zip"u8])));
    }

    [Theory]
    [InlineData("/Metadata {0} 0 R", "", "", "redact-metadata")]
    [InlineData("", "/Info<</Title(secret)>>", "", "redact-metadata")]
    [InlineData("/Names<</EmbeddedFiles<</Names[(a){0} 0 R]>>>>", "", "", "redact-attachment")]
    [InlineData("/Outlines<</Type/Outlines/First {0} 0 R>>", "", "", "redact-outline")]
    [InlineData("", "", "/Thumb {0} 0 R", "redact-thumbnail")]
    [InlineData("", "", "/Annots[<</Type/Annot/Subtype/Text/Rect[0 0 9 9]/Contents(secret)>>]", "redact-annotation")]
    [InlineData("/StructTreeRoot<</Type/StructTreeRoot>>", "", "", "redact-hidden")]
    [InlineData("/OpenAction<</S/JavaScript/JS(x)>>", "", "", "redact-hidden")]
    [InlineData("", "", "", "redact-orphan")]
    public void 문서에_딸린_흔적을_잡아낸다(string catalog, string trailer, string page, string code)
    {
        var pdf = new SamplePdf();
        var extra = pdf.Stream("", "secret");
        pdf.CatalogExtra = string.Format(catalog, extra);
        pdf.TrailerExtra = trailer;
        var image = pdf.Jpeg(Masked(Pictures.Scan(620, 877)));
        pdf.Page("q 595 0 0 842 0 0 cm /I Do Q", $"/I {image} 0 R", string.Format(page, extra));
        Assert.Contains(code, Check(pdf.Save(At("흔적.pdf"))));
    }

    [Fact]
    public void 이미지_속_EXIF_미리보기를_잡아낸다()
    {
        var pdf = new SamplePdf();
        var jpeg = FakeImages.Jpeg(Masked(Pictures.Scan(620, 877)));
        byte[] exif = [0xFF, 0xD8, 0xFF, 0xE1, 0, 20, .. "Exif\0\0old-preview!"u8, .. jpeg.AsSpan(2)];
        var image = pdf.Stream("/Type/XObject/Subtype/Image/Width 620/Height 877/BitsPerComponent 8/ColorSpace/DeviceRGB/Filter/DCTDecode", exif);
        pdf.Page("q 595 0 0 842 0 0 cm /I Do Q", $"/I {image} 0 R");
        Assert.Equal(["redact-metadata"], Check(pdf.Save(At("exif.pdf"))));
    }

    [Fact]
    public void 가린_자리_밖의_주민번호와_확인할_수_없는_파일()
    {
        var pdf = new SamplePdf();
        pdf.Page("");
        pdf.Page("BT /F1 14 Tf 50 100 Td (ID 800215 - 2345678 end) Tj ET");
        Assert.Equal(["redact-id-number"], Codes(Service.CheckRedaction(pdf.Save(At("밖.pdf")), [])));
        Assert.Equal(["redact-unreadable"], Check(Write("깨짐.pdf", Encoding.ASCII.GetBytes("startxref %%EOF"))));
        Assert.Equal(["redact-unreadable"], Check(At("없음.pdf")));
        Assert.Contains("redact-area", Check(At("밖.pdf"), new RedactedArea(5, Area)));
        Assert.Contains("redact-area", Check(At("밖.pdf"), new RedactedArea(0, new RectD(1.2, 0, .1, .1))));
    }

    [Theory]
    [InlineData("900101-1234567", true), InlineData("주민번호:9001011234567.", true), InlineData("９００１０１－２３４５６７８", true), InlineData("900101 – 5 2 3 4 5 6 7", true)]
    [InlineData("900101-1******", false), InlineData("901301-1234567", false), InlineData("010-1234-5678", false), InlineData("20900101-12345678", false), InlineData("900101-9234567", false), InlineData("", false)]
    public void 주민등록번호_모양(string text, bool expected) => Assert.Equal(expected, ResidentNumber.IsIn(text));
}
