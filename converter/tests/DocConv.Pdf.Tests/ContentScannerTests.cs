using System.Text;

namespace DocConv.Pdf.Tests;

public class ContentScannerTests
{
    static List<string> Scan(string content)
    {
        var list = new List<string>();
        ContentScanner.Scan(Encoding.Latin1.GetBytes(content), (op, args) => list.Add(op + ":" + string.Join(',', args.Select(a => a ?? "-"))));
        return list;
    }

    [Fact]
    public void 명령과_값을_읽는다()
    {
        Assert.Equal(["cm:1,0,0,-1.5,0.5,10", "Do:/Im 1", "Q:"], Scan("1 0 0 -1.5 .5 +10 cm/Im#201 Do Q"));
        Assert.Equal(["Tj:-", "Do:/A"], Scan("(a \\) (Do) /X Do) Tj % /B Do\n/A Do"));
        Assert.Equal(["TJ:-,-,-120,-,-", "BDC:/OC,-,/K,-,-"], Scan("[(a)-120<41>]TJ /OC<</K true>>BDC"));
    }

    [Fact]
    public void 본문_이미지_자료_속의_EI에_속지_않는다() =>
        Assert.Equal(["BI:/W,2,/H,2", "Do:/A"], Scan("BI /W 2 /H 2 ID \x01 EI \x02\x03\x90\xFF /X Do \x01\nEI\nQ".Replace("Q", "/A Do")));

    [Theory]
    [InlineData("(abc"), InlineData("a ) b"), InlineData("<4142"), InlineData("BI /W 1 ID xxxx")]
    public void 망가진_내용은_예외로_알린다(string content) => Assert.Throws<FormatException>(() => Scan(content));
}
