using DocConv.Core;
using DocConv.Pdf.Tests.Kit;

namespace DocConv.Pdf.Tests;

public class ReadingTests : Workspace
{
    string Letter(string extra = "")
    {
        var pdf = new SamplePdf();
        var image = pdf.Jpeg(Pictures.Corners());
        pdf.Page($"BT /K1 20 Tf 60 700 Td {SamplePdf.Hangul("홍길동 신청서")} Tj ET", extra: extra);
        pdf.Page("q 595 0 0 842 0 0 cm /I Do Q", $"/I {image} 0 R");
        pdf.Page("");
        return pdf.Save(At("신청 서류.pdf"));
    }

    [Fact]
    public void 쪽수와_크기와_글자_유무를_읽는다()
    {
        var info = Service.GetInfo(Letter());
        Assert.Equal((3, false, false, true), (info.PageCount, info.Encrypted, info.Signed, info.HasText));
        Assert.Equal(209.9, info.PageSizes[0].Width, 1);
        Assert.Equal(297.0, info.PageSizes[0].Height, 1);
    }

    [Fact]
    public void 한글을_뽑는다()
    {
        Assert.Equal("홍길동 신청서", Service.ExtractText(Letter(), 0).Trim());
        Assert.Equal("", Service.ExtractText(At("신청 서류.pdf"), 1));
    }

    [Theory]
    [InlineData(0, 1654, 2339, "RGKB"), InlineData(90, 2339, 1654, "BRGK"), InlineData(180, 1654, 2339, "KBRG"), InlineData(270, 2339, 1654, "GKBR")]
    public void 쪽_회전을_적용해_그린다(int rotate, int width, int height, string corners)
    {
        var pdf = new SamplePdf();
        var image = pdf.Jpeg(Pictures.Corners());
        pdf.Page("q 595.2 0 0 841.9 0 0 cm /I Do Q", $"/I {image} 0 R", $"/Rotate {rotate}", "0 0 595.2 841.9");
        var page = Service.RenderPage(pdf.Save(At("회전.pdf")), 0, 200);
        Assert.InRange(page.Width, width - 1, width + 1);
        Assert.InRange(page.Height, height - 1, height + 1);
        Assert.Equal(200, page.Dpi);
        Assert.Equal(corners, Pictures.ReadCorners(page));
    }

    [Fact]
    public void 큰_도면의_UserUnit을_실제_크기로_읽는다()
    {
        var pdf = new SamplePdf();
        pdf.Page("0 0 0 rg 0 0 500 500 re f", extra: "/UserUnit 2", box: "0 0 1000 1000");
        var path = pdf.Save(At("도면.pdf"));
        Assert.Equal(1000 * 2 / 72.0 * 25.4, Service.GetInfo(path).PageSizes[0].Width, 1);
        Assert.Equal(1000, Service.RenderPage(path, 0, 36).Width);
    }

    [Fact]
    public void 주석과_양식_칸도_그린다()
    {
        var pdf = new SamplePdf();
        var look = pdf.Stream("/Type/XObject/Subtype/Form/BBox[0 0 100 100]", "1 0 0 rg 0 0 100 100 re f");
        var field = pdf.Add($"<</Type/Annot/Subtype/Widget/FT/Tx/T(a)/V(x)/Rect[100 100 200 200]/F 4/AP<</N {look} 0 R>>>>");
        pdf.CatalogExtra = $"/AcroForm<</Fields[{field} 0 R]>>";
        pdf.Page("", extra: $"/Annots[{field} 0 R]");
        var page = Service.RenderPage(pdf.Save(At("양식.pdf")), 0, 72);
        var i = ((842 - 150) * page.Width + 150) * 3;
        Assert.Equal((0, 0, 255), (page.Bgr[i], page.Bgr[i + 1], page.Bgr[i + 2]));
    }

    [Fact]
    public void 열_수_없는_파일은_이유를_한국어로_알린다()
    {
        string Code(string path, string? password = null) => Assert.Throws<PdfException>(() => Service.RenderPage(path, 0, 72, password)).Code;
        Assert.Equal("pdf-missing", Code(At("없음.pdf")));
        Assert.Equal("pdf-zero", Code(Write("빈.pdf", [])));
        Assert.Equal("pdf-damaged", Code(Write("쓰레기.pdf", [.. Enumerable.Range(0, 5000).Select(i => (byte)(i * 31))])));
        Assert.Equal("pdf-damaged", Code(Write("앞부분만.pdf", File.ReadAllBytes(Letter())[..40])));
        Assert.Equal("pdf-page-range", Assert.Throws<PdfException>(() => Service.RenderPage(Letter(), 3, 72)).Code);
        Assert.Equal("page-too-large", Assert.Throws<PdfException>(() => Service.RenderPage(Letter(), 0, 4000)).Code);
        Assert.Matches("[가-힣]", Assert.Throws<PdfException>(() => Service.GetInfo(At("쓰레기.pdf"))).Message);
    }

    [Fact]
    public void 쪽이_없는_PDF도_죽지_않는다()
    {
        var path = new SamplePdf().Save(At("영쪽.pdf"));
        try { Assert.Equal(0, Service.GetInfo(path).PageCount); }
        catch (PdfException e) { Assert.Equal("pdf-damaged", e.Code); }
    }

    [Fact]
    public void 암호를_걸고_연다()
    {
        var source = Letter();
        const string password = "비밀 암호#1";
        Service.SetPassword(source, At("잠금.pdf"), password);

        var closed = Service.GetInfo(At("잠금.pdf"));
        Assert.Equal((0, true), (closed.PageCount, closed.Encrypted));
        Assert.Equal("pdf-password", Assert.Throws<PdfException>(() => Service.ExtractText(At("잠금.pdf"), 0)).Code);
        Assert.Equal("pdf-password-wrong", Assert.Throws<PdfException>(() => Service.GetInfo(At("잠금.pdf"), "틀림")).Code);
        var info = Service.GetInfo(At("잠금.pdf"), password);
        Assert.Equal((3, true), (info.PageCount, info.Encrypted));
        Assert.Equal("홍길동 신청서", Service.ExtractText(At("잠금.pdf"), 0, password).Trim());
        if (Tool("qpdf", "--password=" + password, "--show-encryption", At("잠금.pdf")) is { } q) Assert.Contains("AESv3", q.Output);

        Assert.Equal("password-empty", Assert.Throws<PdfException>(() => Service.SetPassword(source, At("x.pdf"), "")).Code);
        Assert.Equal("password-long", Assert.Throws<PdfException>(() => Service.SetPassword(source, At("x.pdf"), new string('가', 50))).Code);
        Assert.Equal("pdf-password", Assert.Throws<PdfException>(() => Service.SetPassword(At("잠금.pdf"), At("x.pdf"), "a")).Code);
        Assert.False(File.Exists(At("x.pdf")));
        AssertNoLeftovers();
    }

    [Theory]
    [InlineData(false, false), InlineData(true, false), InlineData(false, true)]
    public void 인쇄와_복사를_막은_것을_알린다(bool print, bool copy)
    {
        Restricted.Save(Letter(), At("제한.pdf"), allowPrint: print, allowCopy: copy);
        var info = Service.GetInfo(At("제한.pdf"));
        Assert.Equal((3, print, copy), (info.PageCount, info.CanPrint, info.CanCopyText));
        var owner = Service.GetInfo(At("제한.pdf"), "owner");
        Assert.True(owner.CanPrint && owner.CanCopyText);
        var free = Service.GetInfo(Letter());
        Assert.True(free.CanPrint && free.CanCopyText);
    }

    [Fact]
    public void 서명란과_실제_서명을_구분한다()
    {
        string Signed(string value)
        {
            var pdf = new SamplePdf { CatalogExtra = "/AcroForm<</SigFlags 3/Fields[3 0 R]>>" };
            pdf.Add($"<</Type/Annot/Subtype/Widget/FT/Sig/T(s)/Rect[0 0 0 0]{value}>>");
            pdf.Page("");
            return pdf.Save(At(Guid.NewGuid() + ".pdf"));
        }
        Assert.False(Service.GetInfo(Signed("")).Signed);
        Assert.True(Service.GetInfo(Signed("/V<</Type/Sig/Filter/Adobe.PPKLite/SubFilter/adbe.pkcs7.detached/ByteRange[0 1 2 3]/Contents<3003020101>>>")).Signed);
    }

    [Fact]
    public void 여러_스레드가_함께_그려도_안전하다()
    {
        var path = Letter();
        var expected = Service.RenderPage(path, 1, 60).Bgr;
        Parallel.For(0, 24, new ParallelOptions { MaxDegreeOfParallelism = 8 }, i =>
        {
            Assert.Equal(expected, Service.RenderPage(path, 1, 60).Bgr);
            Assert.Contains("홍길동", Service.ExtractText(path, 0));
        });
    }

    [Fact]
    public void 다른_프로그램이_열어_둔_파일도_읽고_원본은_바뀌지_않는다()
    {
        var path = Letter();
        var before = File.ReadAllBytes(path);
        using (new FileStream(path, FileMode.Open, FileAccess.ReadWrite, FileShare.ReadWrite)) Assert.Equal(3, Service.GetInfo(path).PageCount);
        Assert.Equal(before, File.ReadAllBytes(path));
    }
}
