using System.Text;
using DocConv.Core;
using DocConv.Pdf.Tests.Kit;

namespace DocConv.Pdf.Tests;

public class AssembleTests : Workspace
{
    /// <summary>쪽마다 "이름-번호" 글자가 있는 PDF</summary>
    string Numbered(string name, int pages)
    {
        var pdf = new SamplePdf { CatalogExtra = "/Outlines<</Type/Outlines/Title(OLD-OUTLINE)>>", TrailerExtra = "/Info<</Title(OLD-TITLE)>>" };
        for (var i = 1; i <= pages; i++) pdf.Page($"BT /F1 30 Tf 50 700 Td ({name}-{i}) Tj ET");
        return pdf.Save(At(name + " 문서.pdf"));
    }

    string[] Texts(string path) => [.. Enumerable.Range(0, Service.GetInfo(path).PageCount).Select(i => Service.ExtractText(path, i).Trim())];
    string Plain(string path)
    {
        // 객체 묶음을 풀어 안의 글자까지 본다.
        using var d = QpdfDocument.Open(path);
        var s = new StringBuilder();
        for (var id = 1; id < d.Trailer["/Size"].Integer; id++) { var o = d.ById(id, 0); s.Append(o.Dict.Unparse()); if (o.IsDictionary || o.IsStream) foreach (var k in o.Keys) s.Append(k).Append(o[k].Unparse()); }
        return s.ToString();
    }

    [Fact]
    public void 합치기_순서_빼기_돌리기를_한_번에_한다()
    {
        string a = Numbered("A", 3), b = Numbered("B", 2);
        Service.Assemble([new(b, 1), new(a, 2, 90), new(a, 0), new(a, 0, 180), new(b, 0, -90)], At("묶음 결과.pdf"));
        AssertValid(At("묶음 결과.pdf"));
        Assert.Equal(["B-2", "A-3", "A-1", "A-1", "B-1"], Texts(At("묶음 결과.pdf")));
        var sizes = Service.GetInfo(At("묶음 결과.pdf")).PageSizes;
        Assert.Equal([false, true, false, false, true], sizes.Select(s => s.Width > s.Height));
        var plain = Plain(At("묶음 결과.pdf"));
        Assert.DoesNotContain("OLD-", plain);
        AssertNoLeftovers();
    }

    [Fact]
    public void 이미_돌아간_쪽에_회전을_더한다()
    {
        var pdf = new SamplePdf();
        var image = pdf.Jpeg(Pictures.Corners());
        pdf.Page("q 595 0 0 842 0 0 cm /I Do Q", $"/I {image} 0 R", "/Rotate 270");
        Service.Assemble([new(pdf.Save(At("r.pdf")), 0, 180)], At("o.pdf"));
        Assert.Equal("BRGK", Pictures.ReadCorners(Service.RenderPage(At("o.pdf"), 0, 50)));
    }

    [Fact]
    public void 나눈_쪽에_다른_쪽의_이미지가_남지_않는다()
    {
        var pdf = new SamplePdf();
        int one = pdf.Jpeg(Pictures.Photo(300, 200)), two = pdf.Jpeg(Pictures.Photo(500, 400));
        var shared = $"/A {one} 0 R/B {two} 0 R"; // 스캐너가 만든 PDF처럼 자원 목록을 함께 쓴다.
        pdf.Page("q 500 0 0 300 0 0 cm /A Do Q", shared);
        pdf.Page("q 500 0 0 300 0 0 cm /B Do Q", shared);
        var source = pdf.Save(At("s.pdf"));
        Service.Assemble([new(source, 0)], At("one.pdf"));
        Assert.DoesNotContain("/Width 500", Encoding.Latin1.GetString(File.ReadAllBytes(At("one.pdf"))));
        Assert.Contains("/Width 300", Encoding.Latin1.GetString(File.ReadAllBytes(At("one.pdf"))));
        Assert.Equal(Service.RenderPage(source, 0, 50).Bgr, Service.RenderPage(At("one.pdf"), 0, 50).Bgr);
    }

    [Fact]
    public void 양식은_모습만_남고_다른_쪽의_입력값은_따라오지_않는다()
    {
        var pdf = new SamplePdf();
        var look = pdf.Stream("/Type/XObject/Subtype/Form/BBox[0 0 100 100]", "1 0 0 rg 0 0 100 100 re f");
        int field = pdf.Add("null"), first = field + 1, second = field + 2;
        pdf.Add($"<</Type/Annot/Subtype/Widget/Parent {field} 0 R/Rect[100 100 200 200]/F 4/AP<</N {look} 0 R>>>>");
        pdf.Add($"<</Type/Annot/Subtype/Widget/Parent {field} 0 R/Rect[100 100 200 200]/F 4/AP<</N {look} 0 R>>/MK<</CA(SECRET-OTHER)>>>>");
        pdf.Page("", extra: $"/Annots[{first} 0 R]");
        pdf.Page("", extra: $"/Annots[{second} 0 R]");
        pdf.CatalogExtra = $"/AcroForm<</Fields[{field} 0 R]>>";
        var bytes = Encoding.Latin1.GetString(pdf.Build()).Replace($"{field} 0 obj\nnull", $"{field} 0 obj\n<</FT/Tx/T(id)/V(SECRET-VALUE)/Kids[{first} 0 R {second} 0 R]>>");
        // 글자 길이가 바뀌어 xref가 어긋나지만 qpdf와 PDFium이 고쳐 읽는다.
        var source = Write("f.pdf", Encoding.Latin1.GetBytes(bytes));
        Service.Assemble([new(source, 0)], At("o.pdf"));
        AssertValid(At("o.pdf"));
        Assert.DoesNotContain("SECRET", Plain(At("o.pdf")));
        Assert.Equal(Service.RenderPage(source, 0, 72).Bgr, Service.RenderPage(At("o.pdf"), 0, 72).Bgr);
    }

    [Fact]
    public void 모습이_없는_양식_값은_조용히_잃지_않고_거절한다()
    {
        var pdf = new SamplePdf { CatalogExtra = "/AcroForm<</NeedAppearances true/Fields[3 0 R]>>" };
        pdf.Add("<</Type/Annot/Subtype/Widget/FT/Tx/T(a)/V(hello)/DA(/Helv 12 Tf)/Rect[100 100 300 130]/F 4>>");
        pdf.Page("", extra: "/Annots[3 0 R]");
        Assert.Equal("form-no-look", Assert.Throws<PdfException>(() => Service.Assemble([new(pdf.Save(At("n.pdf")), 0)], At("o.pdf"))).Code);
    }

    [Theory]
    [InlineData("/FT/Tx/T(a)/MK<</BC[0 0 0]>>/Rect[100 100 300 130]", false)]
    [InlineData("/FT/Tx/T(a)/MK<</BC[0 0 0]>>/Rect[100 100 300 130]/F 2", true)]
    [InlineData("/FT/Tx/T(a)/Rect[100 100 300 130]", true)]
    [InlineData("/FT/Sig/T(s)/Rect[0 0 0 0]/V<</Type/Sig/Filter/Adobe.PPKLite/ByteRange[0 1 2 3]/Contents<3003020101>>>", true)]
    public void 모습이_없는_칸은_보여야_할_때만_거절한다(string field, bool works)
    {
        var pdf = new SamplePdf { CatalogExtra = "/AcroForm<</Fields[3 0 R]>>" };
        pdf.Add($"<</Type/Annot/Subtype/Widget{field}>>");
        pdf.Page("BT /F1 30 Tf 50 700 Td (kept) Tj ET", extra: "/Annots[3 0 R]");
        var source = pdf.Save(At("n.pdf"));
        if (!works) { Assert.Equal("form-no-look", Assert.Throws<PdfException>(() => Service.Assemble([new(source, 0)], At("o.pdf"))).Code); return; }
        Service.Assemble([new(source, 0)], At("o.pdf"));
        Assert.Equal(["kept"], Texts(At("o.pdf")));
    }

    [Theory]
    [InlineData("/OFF[{0} 0 R]"), InlineData("/BaseState/OFF/ON[]")]
    public void 꺼_둔_도면_층이_다시_나타나지_않는다(string hidden)
    {
        string Layered(string name)
        {
            var pdf = new SamplePdf();
            var layer = pdf.Add("<</Type/OCG/Name(hidden)>>");
            pdf.CatalogExtra = $"/OCProperties<</OCGs[{layer} 0 R]/D<</Order[(Layers)[{layer} 0 R]]{string.Format(hidden, layer)}>>>>";
            pdf.Page("0 0 1 rg 0 0 50 50 re f /OC /L BDC 1 0 0 rg 100 100 300 300 re f EMC", resources: $"/Properties<</L {layer} 0 R>>");
            return pdf.Save(At(name));
        }
        string a = Layered("a.pdf"), b = Layered("b.pdf"), plain = Numbered("P", 1);
        Service.Assemble([new(plain, 0), new(a, 0), new(b, 0)], At("o.pdf"));
        AssertValid(At("o.pdf"));
        var expected = Service.RenderPage(a, 0, 40).Bgr;
        Assert.DoesNotContain(Enumerable.Range(0, expected.Length / 3), i => expected[i * 3 + 2] > 200 && expected[i * 3] < 50);
        Assert.Equal(expected, Service.RenderPage(At("o.pdf"), 1, 40).Bgr);
        Assert.Equal(expected, Service.RenderPage(At("o.pdf"), 2, 40).Bgr);
    }

    [Fact]
    public void 암호와_편집_제한을_지킨다()
    {
        var a = Numbered("A", 2);
        Service.SetPassword(a, At("잠금.pdf"), "pw");
        Assert.Equal("pdf-password", Assert.Throws<PdfException>(() => Service.Assemble([new(At("잠금.pdf"), 0)], At("o.pdf"))).Code);
        Service.Assemble([new(At("잠금.pdf"), 1, Password: "pw")], At("o.pdf"));
        Assert.Equal(["A-2"], Texts(At("o.pdf")));
        Restricted.Save(a, At("제한.pdf"));
        Assert.Equal("restricted", Assert.Throws<PdfException>(() => Service.Assemble([new(At("제한.pdf"), 0)], At("p.pdf"))).Code);
        Assert.False(File.Exists(At("p.pdf")));
    }

    [Theory]
    [InlineData(false, false), InlineData(true, false), InlineData(false, true)]
    public void 인쇄나_복사만_막은_PDF도_나누면서_제한을_풀지_않는다(bool print, bool copy)
    {
        Restricted.Save(Numbered("A", 2), At("제한.pdf"), allowPrint: print, allowCopy: copy, allowAssemble: true);
        Assert.Equal("restricted", Assert.Throws<PdfException>(() => Service.Assemble([new(At("제한.pdf"), 0)], At("o.pdf"))).Code);
        Assert.False(File.Exists(At("o.pdf")));
        Service.Assemble([new(At("제한.pdf"), 1, Password: "owner")], At("o.pdf"));
        Assert.Equal(["A-2"], Texts(At("o.pdf")));
    }

    [Fact]
    public void 잘못된_요청을_알린다()
    {
        var a = Numbered("A", 1);
        Assert.Equal("pdf-empty", Assert.Throws<PdfException>(() => Service.Assemble([], At("o.pdf"))).Code);
        Assert.Equal("pdf-page-range", Assert.Throws<PdfException>(() => Service.Assemble([new(a, 1)], At("o.pdf"))).Code);
        Assert.Equal("output-exists", Assert.Throws<PdfException>(() => Service.Assemble([new(a, 0)], a)).Code);
        Assert.Throws<ArgumentException>(() => Service.Assemble([new(a, 0, 45)], At("o.pdf")));
        Assert.Equal(["A-1"], Texts(a));
        AssertNoLeftovers();
    }
}
