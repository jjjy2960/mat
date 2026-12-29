namespace DocConv.Documents.Tests;

public sealed class CsvTextTests
{
    [Theory]
    [InlineData("이름\t번호\r\n홍 길동\t1,000\r\n", false, "\"이름\",\"번호\"\r\n\"홍 길동\",\"1,000\"\r\n")]
    [InlineData("큰 \"말\"\t\"둘\n줄\"", false, "\"큰 \"\"말\"\"\",\"둘\n줄\"\r\n")]
    [InlineData("시,도\t값\n가\t1", true, "\"시,도\",\"값\"\r\n\"가\",\"1\"\r\n")]
    [InlineData("시,도\t값\n가\t1", false, "시,도\t값\n가\t1")] // 쉼표 CSV 안의 탭일 수 있다
    [InlineData("이름,번호\n가\t나,1", false, "이름,번호\n가\t나,1")]
    public void 탭으로_나눈_글만_쉼표로_바꾼다(string text, bool isTsv, string expected) => Assert.Equal(expected, CsvText.ToCommas(text, isTsv));

    [Fact]
    public void 숫자로_읽으면_달라지는_열을_찾는다()
    {
        const string text = "전화,금액,\"주소, 상세\",계좌,나라,호수,소수\r\n01012345678,1000,\"서울,\n06236\",1234567890123456,+8210,3E10,0.5\r\n,0,,12,1,2,-1.5";

        Assert.Equal([1, 4, 5, 6], CsvText.TextColumns(text));
        Assert.Empty(CsvText.TextColumns("0,0.5,-0.1,1e,10\n"));
        Assert.Empty(CsvText.TextColumns(""));
    }
}
