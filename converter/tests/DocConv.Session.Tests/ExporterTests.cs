using DocConv.Core;
using DocConv.Imaging;
using DocConv.Pdf;

namespace DocConv.Session.Tests;

/// <summary>실제 이미지·PDF 엔진으로 저장까지 해 본다.</summary>
public sealed class ExporterTests : IDisposable
{
    readonly string folder = Directory.CreateTempSubdirectory("docconv-export-").FullName;
    readonly ImageService images = new();
    readonly PdfService pdf;
    readonly PageRenderer renderer;
    readonly PageExporter exporter;

    public ExporterTests()
    {
        pdf = new(images);
        renderer = new(images, pdf, new PageEditor());
        exporter = new(renderer, images, pdf, PageEditor.MaskAreasInResult, new AppPaths(In("data"), In("common"), In("temp")));
    }

    public void Dispose() => Directory.Delete(folder, recursive: true);

    string In(string name) => Path.Combine(folder, name);

    /// <summary>흰 종이에 줄무늬가 있는 그림. 가린 곳이 정말 덮였는지 보려고 전체에 무늬를 둔다.</summary>
    string Paper(string name, int width = 850, int height = 1100)
    {
        var bgr = new byte[width * height * 3];
        for (int y = 0; y < height; y++)
            for (int x = 0; x < width; x++) bgr.AsSpan((y * width + x) * 3, 3).Fill((byte)(x / 5 % 2 == 0 && y % 20 < 10 ? 0 : 255));
        images.Save(new(width, height, bgr, 100), In(name), OutputFormat.Png, new());
        return In(name);
    }

    string VectorPdf(string name, int pages)
    {
        var body = new System.Text.StringBuilder("%PDF-1.4\n");
        var offsets = new List<int>();
        void Obj(string text) { offsets.Add(body.Length); body.Append($"{offsets.Count} 0 obj\n{text}\nendobj\n"); }
        Obj("<</Type/Catalog/Pages 2 0 R>>");
        Obj($"<</Type/Pages/Count {pages}/Kids[{string.Join(' ', Enumerable.Range(0, pages).Select(i => $"{4 + i * 2} 0 R"))}]>>");
        Obj("<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>");
        for (int i = 0; i < pages; i++)
        {
            Obj($"<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F 3 0 R>>>>/Contents {5 + i * 2} 0 R>>");
            string text = $"BT /F 24 Tf 72 700 Td (SECRET{i + 1} 900101) Tj ET";
            Obj($"<</Length {text.Length}>>stream\n{text}\nendstream");
        }
        int start = body.Length;
        body.Append($"xref\n0 {offsets.Count + 1}\n0000000000 65535 f \n");
        foreach (int o in offsets) body.Append($"{o:0000000000} 00000 n \n");
        body.Append($"trailer<</Size {offsets.Count + 1}/Root 1 0 R>>\nstartxref\n{start}\n%%EOF");
        File.WriteAllText(In(name), body.ToString(), System.Text.Encoding.ASCII);
        return In(name);
    }

    Task<ExportResult> Save(IReadOnlyList<EditPage> pages, OutputFormat format, ConvertOptions? options = null, string? password = null, string name = "결과") =>
        exporter.SaveAsync(new(pages, format, In("out"), name, options ?? new()) { Password = password });

    static void AssertSaved(ExportResult r) => Assert.True(r.Saved, string.Join(" / ", r.Issues.Select(i => $"{i.Code}: {i.Message}")));

    [Fact]
    public async Task Untouched_pdf_pages_keep_their_text_and_edited_pages_become_pictures()
    {
        var pages = renderer.OpenPages(VectorPdf("a.pdf", 3)).ToArray();
        pages[1] = pages[1] with { Edits = new() { Clean = new() } };
        pages[2] = pages[2] with { Edits = new() { Geometry = new() { QuarterTurns = 1 } } };
        Assert.Equal(1, exporter.PagesLosingText(pages, OutputFormat.Pdf));

        var r = await Save(pages, OutputFormat.Pdf);

        AssertSaved(r);
        Assert.Contains("SECRET1", pdf.ExtractText(r.Outputs[0], 0));
        Assert.DoesNotContain("SECRET", pdf.ExtractText(r.Outputs[0], 1));
        Assert.Contains("SECRET3", pdf.ExtractText(r.Outputs[0], 2));
        var sizes = pdf.GetInfo(r.Outputs[0]).PageSizes;
        Assert.True(sizes[2].Width > sizes[2].Height, "오른쪽으로 돌린 쪽은 가로여야 한다");
        Assert.Equal(sizes[0].Width, sizes[1].Width, 1.0);
    }

    [Fact]
    public async Task One_masked_page_makes_every_page_a_picture()
    {
        var pages = renderer.OpenPages(VectorPdf("a.pdf", 2)).ToArray();
        pages[0] = pages[0] with { Edits = new() { Masks = [new(new(0.1, 0.12, 0.5, 0.08))] } };
        Assert.Equal(2, exporter.PagesLosingText(pages, OutputFormat.Pdf));

        var r = await Save(pages, OutputFormat.Pdf);

        AssertSaved(r);
        Assert.Equal("", (pdf.ExtractText(r.Outputs[0], 0) + pdf.ExtractText(r.Outputs[0], 1)).Trim());
        Assert.True(PageExporter.IsFilled(pdf.RenderPage(r.Outputs[0], 0, 150), new(0.1, 0.12, 0.5, 0.08)));
    }

    [Theory]
    [InlineData(OutputFormat.Jpg)]
    [InlineData(OutputFormat.Png)]
    [InlineData(OutputFormat.Pdf)]
    public async Task Masks_stay_covered_when_the_page_is_placed_on_other_paper(OutputFormat format)
    {
        var area = new RectD(0.2, 0.3, 0.3, 0.1);
        var edits = new PageEdits { Masks = [new(area)], Layout = new(new(297, 210), 10) };
        var r = await Save([new(Paper("p.png"), 0, edits)], format);
        AssertSaved(r);
        var saved = format == OutputFormat.Pdf ? pdf.RenderPage(r.Outputs[0], 0, 100) : images.Load(r.Outputs[0]);
        var placed = PageEditor.MaskAreasInResult(images.Load(In("p.png")), edits)[0];
        Assert.NotEqual(area, placed);
        Assert.True(PageExporter.IsFilled(saved, placed));
        Assert.False(PageExporter.IsFilled(saved, new(placed.X, placed.Y + placed.Height + 0.02, placed.Width, placed.Height)));
    }

    [Fact]
    public async Task Pictures_are_numbered_and_never_replace_existing_files()
    {
        string source = Paper("p.png");
        byte[] before = File.ReadAllBytes(source);
        var pages = new EditPage[] { new(source, 0, new()), new(source, 0, new() { Geometry = new() { QuarterTurns = 1 } }) };
        var first = await Save(pages, OutputFormat.Jpg);
        var second = await Save(pages, OutputFormat.Jpg);
        AssertSaved(first);
        AssertSaved(second);
        Assert.Equal(["결과-01.jpg", "결과-02.jpg"], first.Outputs.Select(Path.GetFileName));
        Assert.Empty(first.Outputs.Intersect(second.Outputs));
        Assert.Equal(before, File.ReadAllBytes(source));
    }

    [Fact]
    public async Task Password_is_applied_to_the_saved_pdf()
    {
        var r = await Save([new(Paper("p.png"), 0, new())], OutputFormat.Pdf, password: "abc123");
        AssertSaved(r);
        Assert.Equal(0, pdf.GetInfo(r.Outputs[0]).PageCount);
        Assert.Equal(1, pdf.GetInfo(r.Outputs[0], "abc123").PageCount);
        Assert.DoesNotContain(r.Issues, i => i.Message.Contains("abc123"));
    }

    [Theory]
    [InlineData(OutputFormat.Jpg)]
    [InlineData(OutputFormat.Pdf)]
    public async Task Size_limit_that_cannot_be_met_saves_nothing(OutputFormat format)
    {
        var r = await Save([new(Paper("p.png"), 0, new())], format, new() { MaxBytes = 300 });
        Assert.False(r.Saved);
        Assert.True(r.Issues.Any(i => i.Level == IssueLevel.Error && (i.Message.Contains("제한") || i.Code == IssueCodes.OverLimit)), string.Join(" / ", r.Issues));
        Assert.False(Directory.Exists(In("out")) && Directory.EnumerateFiles(In("out")).Any());
    }

    [Fact]
    public void Filled_check_sees_a_leak()
    {
        var bgr = new byte[100 * 100 * 3];
        var image = new RasterImage(100, 100, bgr);
        Assert.True(PageExporter.IsFilled(image, new(0, 0, 1, 1)));
        bgr[(50 * 100 + 50) * 3] = 200;
        Assert.False(PageExporter.IsFilled(image, new(0, 0, 1, 1)));
    }
}
