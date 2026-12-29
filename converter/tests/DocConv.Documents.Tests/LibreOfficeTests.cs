using System.IO.Compression;
using System.Net;
using System.Net.Sockets;
using System.Text;
using DocConv.Core;
using DocConv.Documents.LibreOffice;
using DocConv.Documents.Tests.Support;

namespace DocConv.Documents.Tests;

/// <summary>실제 LibreOffice로 하는 시험. 프로필을 함께 쓰려고 변환기 하나를 나눠 쓴다.</summary>
public sealed class LibreOfficeFixture : IDisposable
{
    internal readonly TempFolder Temp = new();
    internal readonly LibreOfficeConverter Converter;

    public LibreOfficeFixture() =>
        Converter = new LibreOfficeConverter(TestEngine.Location with { StateDir = Temp.Folder("상태 폴더") }, TestPdf.CountPages);

    public void Dispose()
    {
        Converter.Dispose();
        Temp.Dispose();
    }
}

public sealed class LibreOfficeTests(LibreOfficeFixture fixture) : IClassFixture<LibreOfficeFixture>
{
    private TempFolder Temp => fixture.Temp;

    private async Task<EngineResult> Convert(string path, FileKind kind, OutputFormat target, LibreOfficeConverter? converter = null) =>
        await (converter ?? fixture.Converter).ConvertAsync(Requests.For(path, kind, target, Temp.Folder("작업 " + Guid.NewGuid().ToString("N")[..6])), null, CancellationToken.None);

    private async Task<string> ConvertOk(string path, FileKind kind, OutputFormat target)
    {
        var result = await Convert(path, kind, target);
        Assert.True(result.Success, result.Describe());
        return Assert.Single(result.Files);
    }

    private string Hwpx(string name = "한글 서식 (최종).hwpx")
    {
        var path = Temp.File(Guid.NewGuid().ToString("N")[..6] + name);
        SampleHwpx.Write(path, "첫째 문단 견본입니다.", "둘째 문단 123.");
        return path;
    }

    [EngineFact]
    public async Task Hwpx_becomes_pdf_txt_docx_and_odt_with_its_text()
    {
        var source = Hwpx();
        var before = File.ReadAllBytes(source);

        Assert.Equal(1, TestPdf.CountPages(await ConvertOk(source, FileKind.Hwpx, OutputFormat.Pdf)));
        Assert.Contains("첫째 문단 견본입니다.", File.ReadAllText(await ConvertOk(source, FileKind.Hwpx, OutputFormat.Txt)));
        Assert.Contains("둘째 문단 123.", ZipPart(await ConvertOk(source, FileKind.Hwpx, OutputFormat.Docx), "word/document.xml"));
        Assert.Contains("둘째 문단 123.", ZipPart(await ConvertOk(source, FileKind.Hwpx, OutputFormat.Odt), "content.xml"));
        Assert.Equal(before, File.ReadAllBytes(source));
    }

    [EngineFact]
    public async Task Built_in_hwp_result_is_always_marked()
    {
        var result = await Convert(Hwpx(), FileKind.Hwpx, OutputFormat.Pdf);

        Assert.Contains(result.Issues, i => i is { Code: "BuiltInHwp", Level: IssueLevel.Warning });
    }

    /// <summary>필터가 없으면 LibreOffice는 HWP를 글자로 읽어 쓰레기 PDF를 만들고 0을 돌려준다. 이 함정이 막혀 있어야 한다.</summary>
    [EngineFact]
    public async Task Broken_java_never_produces_garbage()
    {
        using var broken = new LibreOfficeConverter(TestEngine.Location with { StateDir = Temp.Folder("고장"), JreDir = Temp.Folder("빈 자바") }, TestPdf.CountPages);

        var result = await Convert(Hwpx(), FileKind.Hwpx, OutputFormat.Pdf, broken);

        Assert.False(result.Success);
        Assert.Empty(result.Files);
        Assert.Equal("HwpFilterBroken", result.Issues[0].Code);
        Assert.False(broken.CanConvert(Requests.Detected("a.hwp", FileKind.Hwp5), OutputFormat.Pdf));
        Assert.True(broken.CanConvert(Requests.Detected("a.docx", FileKind.Docx), OutputFormat.Pdf));
    }

    [EngineFact]
    public async Task Files_that_are_not_what_they_claim_fail_instead_of_becoming_text()
    {
        var fake = Temp.Write("가짜.hwp", "이것은 HWP가 아니라 글자입니다.");

        Assert.Equal("ConvertFailed", (await Convert(fake, FileKind.Hwp5, OutputFormat.Pdf)).Issues[0].Code);
        Assert.Equal("ConvertFailed", (await Convert(fake, FileKind.Xlsx, OutputFormat.Pdf)).Issues[0].Code);
    }

    [EngineFact]
    public async Task Cp949_text_and_html_keep_their_korean()
    {
        var cp949 = CodePagesEncodingProvider.Instance.GetEncoding(949)!;
        var txt = Temp.File("옛 글.txt");
        File.WriteAllBytes(txt, cp949.GetBytes("가나다 똠방각하\r\n둘째 줄"));
        var html = Temp.File("옛 화면.html");
        File.WriteAllBytes(html, cp949.GetBytes("<html><head><meta charset=\"euc-kr\"><title>제목</title></head><body><p>한글 본문 똠방</p></body></html>"));

        Assert.Contains("가나다 똠방각하", ZipPart(await ConvertOk(txt, FileKind.Txt, OutputFormat.Docx), "word/document.xml"));
        Assert.Contains("한글 본문 똠방", ZipPart(await ConvertOk(html, FileKind.Html, OutputFormat.Docx), "word/document.xml"));
        Assert.Equal(1, TestPdf.CountPages(await ConvertOk(txt, FileKind.Txt, OutputFormat.Pdf)));
        Assert.Equal(1, TestPdf.CountPages(await ConvertOk(html, FileKind.Html, OutputFormat.Pdf)));
    }

    [EngineFact]
    public async Task Word_family_round_trip()
    {
        var docx = await ConvertOk(Temp.Write("글.txt", "왕복 시험 글"), FileKind.Txt, OutputFormat.Docx);
        var odt = await ConvertOk(docx, FileKind.Docx, OutputFormat.Odt);
        var txt = await ConvertOk(odt, FileKind.Odt, OutputFormat.Txt);

        Assert.Contains("왕복 시험 글", File.ReadAllText(txt));
        Assert.Equal(1, TestPdf.CountPages(await ConvertOk(docx, FileKind.Docx, OutputFormat.Pdf)));
        Assert.Equal(1, TestPdf.CountPages(await ConvertOk(Temp.Write("a.rtf", @"{\rtf1\ansi Hello\par}"), FileKind.Rtf, OutputFormat.Pdf)));
    }

    [EngineFact]
    public async Task Spreadsheet_family_round_trip_and_every_sheet_becomes_a_csv()
    {
        var csv = Temp.File("표.csv");
        File.WriteAllBytes(csv, CodePagesEncodingProvider.Instance.GetEncoding(949)!.GetBytes("이름,수량\r\n종이,3\r\n"));
        var xlsx = await ConvertOk(csv, FileKind.Csv, OutputFormat.Xlsx);
        var ods = await ConvertOk(xlsx, FileKind.Xlsx, OutputFormat.Ods);
        var back = await ConvertOk(ods, FileKind.Ods, OutputFormat.Csv);
        Assert.Contains("종이,3", File.ReadAllText(back));
        Assert.Equal((byte[])[0xEF, 0xBB, 0xBF], File.ReadAllBytes(back)[..3]);
        Assert.Equal(1, TestPdf.CountPages(await ConvertOk(xlsx, FileKind.Xlsx, OutputFormat.Pdf)));

        var two = Temp.File("두 시트.ods");
        TestOffice.WriteOds(two, ("첫째", "가"), ("둘째", "나"));
        var result = await Convert(two, FileKind.Ods, OutputFormat.Csv);
        Assert.Equal(["가", "나"], result.Files.Select(f => File.ReadAllText(f).Trim()));
        Assert.Contains(result.Issues, i => i.Code == "SeveralSheets");
    }

    /// <summary>전화번호·우편번호·계좌번호·지번은 적힌 그대로 남아야 한다.</summary>
    [EngineFact]
    public async Task CSV의_번호와_지번을_숫자나_날짜로_바꾸지_않는다()
    {
        const string rows = "이름,전화,우편번호,번호,지번,날짜,금액\n\"홍, 길동\",01012345678,06236,12345678901234567890,1-2,2024-01-05,1000\n김,0212345678,12345,1,3/4,2024-02-05,2000";
        var csv = Temp.Write("명부.csv", rows);
        var tsv = Temp.Write("명부.tsv", rows.Replace("\"홍, 길동\"", "홍; 길동").Replace(',', '\t').Replace(';', ','));

        foreach (var source in (string[])[csv, tsv])
        {
            var xlsx = await ConvertOk(source, FileKind.Csv, OutputFormat.Xlsx);
            var back = File.ReadAllText(await ConvertOk(xlsx, FileKind.Xlsx, OutputFormat.Csv)).ReplaceLineEndings("\n").Trim();
            Assert.Equal(rows, back);
            // 날짜와 금액은 글자가 아니라 값으로 남아 계산할 수 있다
            Assert.Contains("<c r=\"G2\" s=\"0\"><v>1000</v>", ZipRaw(xlsx, "xl/worksheets/sheet1.xml").Replace(" t=\"n\"", ""));
        }
    }

    [EngineFact]
    public async Task CSV는_적힌_그대로_찍히고_없던_머리말이_붙지_않는다()
    {
        var csv = Temp.Write("조항.csv", "조항,점수,01월\n1.10,4.50,1200\n3.20,3.00,900");
        var ods = await ConvertOk(csv, FileKind.Csv, OutputFormat.Ods);
        Assert.DoesNotContain("<style:header>", ZipRaw(ods, "styles.xml"));

        var xlsx = await Convert(csv, FileKind.Csv, OutputFormat.Xlsx);
        Assert.Contains(xlsx.Issues, i => i.Code == "TrailingZeros");
        Assert.Contains("<v>1200</v>", ZipRaw(xlsx.Files[0], "xl/worksheets/sheet1.xml"));
        Assert.Contains("name=\"Sheet1\"", ZipRaw(xlsx.Files[0], "xl/workbook.xml"));

        var pdf = await ConvertOk(csv, FileKind.Csv, OutputFormat.Pdf);
        using var tool = System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo("pdftotext", ["-layout", pdf, "-"]) { RedirectStandardOutput = true })!;
        var text = await tool.StandardOutput.ReadToEndAsync();
        Assert.Contains("1.10", text);
        Assert.Contains("4.50", text);
        Assert.DoesNotContain("Page", text);
        Assert.DoesNotContain("Sheet1", text);
    }

    [EngineFact]
    public async Task Presentation_and_metafile_routes()
    {
        var odp = Temp.File("발표.odp");
        TestOffice.WriteOdp(odp, "첫 장", "둘째 장");
        Assert.Equal(2, TestPdf.CountPages(await ConvertOk(odp, FileKind.Odp, OutputFormat.Pdf)));
        var pptx = await ConvertOk(odp, FileKind.Odp, OutputFormat.Pptx);
        Assert.Equal(2, TestPdf.CountPages(await ConvertOk(pptx, FileKind.Pptx, OutputFormat.Pdf)));
        Assert.EndsWith(".odp", await ConvertOk(pptx, FileKind.Pptx, OutputFormat.Odp));

        var wmf = Temp.File("그림.wmf");
        File.WriteAllBytes(wmf, TestOffice.Wmf());
        Assert.Equal(1, TestPdf.CountPages(await ConvertOk(wmf, FileKind.Wmf, OutputFormat.Pdf)));
        Assert.EndsWith(".png", await ConvertOk(wmf, FileKind.Wmf, OutputFormat.Png));
    }

    /// <summary>LibreOffice 26.8은 막지 않아도 명령줄 변환에서 원격 그림을 받지 않았다. 판을 바꿀 때 달라지지 않았는지 본다.</summary>
    [EngineFact]
    public async Task Linked_pictures_do_not_reach_the_network()
    {
        using var listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        var url = $"http://127.0.0.1:{((IPEndPoint)listener.LocalEndpoint).Port}/x.png";

        await ConvertOk(Temp.Write("링크.html", $"<html><body><p>글</p><img src=\"{url}\" width=\"50\" height=\"50\"></body></html>"), FileKind.Html, OutputFormat.Pdf);
        var odt = Temp.File("링크.odt");
        TestOffice.WriteOdtWithLinkedPicture(odt, url);
        await ConvertOk(odt, FileKind.Odt, OutputFormat.Pdf);

        Assert.False(listener.Pending());
    }

    /// <summary>LibreOffice는 명령줄 변환에서 원래 매크로를 돌리지 않는다. 판을 바꿀 때 달라지지 않았는지 보는 시험이다.</summary>
    [EngineFact]
    public async Task Document_macros_do_not_run()
    {
        var proof = Temp.File("매크로가 돌았음.txt");
        var odt = Temp.File("매크로.odt");
        TestOffice.WriteOdtWithOpenMacro(odt, proof);

        await ConvertOk(odt, FileKind.Odt, OutputFormat.Pdf);

        Assert.False(File.Exists(proof));
    }

    [EngineFact]
    public async Task No_trace_of_the_document_stays_in_the_profile()
    {
        await ConvertOk(Hwpx(), FileKind.Hwpx, OutputFormat.Pdf);

        Assert.DoesNotContain(Directory.EnumerateFiles(Temp.File("상태 폴더"), "*.log", SearchOption.AllDirectories), _ => true);
        Assert.False(Directory.Exists(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), ".H2Orestart")));
    }

    [EngineFact]
    public async Task Cancel_stops_the_engine()
    {
        using var cancel = new CancellationTokenSource(TimeSpan.FromMilliseconds(150));
        var request = Requests.For(Hwpx(), FileKind.Hwpx, OutputFormat.Pdf, Temp.Folder("취소"));

        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => fixture.Converter.ConvertAsync(request, null, cancel.Token));
    }

    // 한글과 숫자는 따로 꾸며져 조각나므로 태그를 빼고 이어 붙인다.
    private static string ZipPart(string path, string name) => System.Text.RegularExpressions.Regex.Replace(ZipRaw(path, name), "<[^>]*>", "");

    private static string ZipRaw(string path, string name)
    {
        using var zip = ZipFile.OpenRead(path);
        using var reader = new StreamReader(zip.GetEntry(name)!.Open());
        return reader.ReadToEnd();
    }
}
