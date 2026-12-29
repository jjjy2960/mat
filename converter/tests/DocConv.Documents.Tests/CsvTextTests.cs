namespace DocConv.Documents.Tests;

public sealed class CsvTextTests
{
    private static string Shape(string text, bool isTsv = false) =>
        string.Join("\n", CsvText.Rows(CsvText.Read(text, isTsv).Csv, ',').Select(r => string.Join("|", r)));

    [Theory]
    [InlineData("이름\t번호\r\n홍 길동\t1,000\r\n", false, "이름|번호\n홍 길동|1,000")]
    [InlineData("시,도\t값\n가\t1", true, "시,도|값\n가|1")]
    [InlineData("시,도\t값\n가\t1", false, "시,도|값\n가|1")]
    [InlineData("이름,번호\n가\t나,1", false, "이름|번호\n가\t나|1")]
    [InlineData("2024년 현황\n이름\t주소\n홍\t서울, 종로", true, "2024년 현황\n이름|주소\n홍|서울, 종로")]
    [InlineData("이름;전화\n홍;010\n", false, "이름|전화\n홍|010")]
    [InlineData("홍, \"서울, 종로\", 010", false, "홍|서울, 종로| 010")]
    [InlineData("\"그는 \"네, 맞아요\" 했다\",010", false, "그는 \"네, 맞아요\" 했다|010")]
    [InlineData("\"가 \"\"나\"\"\" ,\"\",끝", false, "가 \"나\"||끝")]
    [InlineData("가,\"\"", false, "가|")]
    public void 칸을_나눈다(string text, bool isTsv, string expected) => Assert.Equal(expected, Shape(text, isTsv));

    [Fact]
    public void 숫자로_읽으면_달라지는_열을_찾는다()
    {
        const string text = "전화,금액,\"주소, 상세\",계좌,나라,호수,소수\r\n01012345678,1000,\"서울,\n06236\",1234567890123456,+8210,3E10,0.5\r\n,0,,12,1,2,-1.5";

        Assert.Equal([1, 4, 5, 6], CsvText.Read(text, false).TextColumns);
        Assert.Empty(CsvText.Read("0,0.5,-0.1,1e,10,\"1,234,567\"\n", false).TextColumns);
        Assert.Equal([1, 2, 3], CsvText.Read("1.5E10,123456789.12345678,01.5\n", false).TextColumns);
        Assert.Empty(CsvText.Read("", false).TextColumns);
    }

    [Fact]
    public void 월_이름이_든_금액_열은_숫자로_둔다() =>
        Assert.Empty(CsvText.Read("부서,01월,02월\n총무과,1200,1300\n02 재무과,900,700", false).TextColumns);

    [Fact]
    public void 끝의_0이_사라질_열과_시트보다_큰_표를_안다()
    {
        Assert.Equal([1, 3], CsvText.Read("1.10,1.1,3.00,100\n", false).ZeroColumns);
        Assert.True(CsvText.Read("가\n나", false).FitsSheet);
        Assert.False(CsvText.Read(string.Concat(Enumerable.Repeat("1\n", 1_048_577)), false).FitsSheet);
    }
}
