using System.Buffers.Binary;
using DocConv.Core;
using DocConv.Documents.HwpText;
using DocConv.Documents.LibreOffice;
using DocConv.Documents.Tests.Support;
using static DocConv.Documents.Tests.Support.Hwp5Writer;

namespace DocConv.Documents.Tests;

public sealed class HwpTextTests : IDisposable
{
    private readonly TempFolder _temp = new();
    private readonly HwpTextProvider _provider = new();

    public void Dispose() => _temp.Dispose();

    private string? Extract(byte[] file, FileKind kind = FileKind.Hwp5)
    {
        var path = _temp.File("견본 문서.hwp");
        File.WriteAllBytes(path, file);
        return _provider.TryExtract(new DetectedFile(path, kind, file.Length));
    }

    [Theory]
    [InlineData(0u)]
    [InlineData(1u)] // 압축
    public void Hwp5_reads_every_section_in_order(uint flags)
    {
        var text = Extract(Hwp5Writer.Hwp(flags, [], [ParaText("첫 구역\r"), ParaText("둘째 구역\r")]));

        Assert.Equal(["첫 구역", "둘째 구역"], Lines(text));
    }

    [Fact]
    public void Hwp5_skips_control_payload_but_keeps_text_around_it()
    {
        // 11=표·그림, 9=탭, 24=하이픈, 31=고정폭 빈칸
        var text = Extract(Hwp5Writer.Hwp(1, [], [ParaText("앞" + Control(11) + "뒤" + Control(9) + "탭" + (char)24 + "끝" + (char)31 + "말\r")]));

        Assert.Equal(["앞뒤\t탭-끝 말"], Lines(text));
    }

    [Fact]
    public void Hwp5_reads_streams_bigger_than_the_mini_cutoff_and_long_records()
    {
        var longText = string.Concat(Enumerable.Range(0, 9000).Select(i => (char)('가' + i % 11000)));

        Assert.Equal([longText], Lines(Extract(Hwp5Writer.Hwp(0, [], [ParaText(longText + "\r")]))));
    }

    [Fact]
    public void Hwp5_leaves_out_hidden_comments_and_memos()
    {
        byte[] section =
        [
            .. ParaText("본문\r"),
            .. Record(71, 1, [0x74, 0x6D, 0x63, 0x74]), .. ParaText("숨은 설명\r", 3), // 'tcmt'
            .. ParaText("다음 문단\r"),
            .. Record(93, 1, new byte[4]), .. ParaText("메모\r", 2),
        ];

        Assert.Equal(["본문", "다음 문단"], Lines(Extract(Hwp5Writer.Hwp(1, [], [section]))));
    }

    [Theory]
    [InlineData(2u)] // 암호
    [InlineData(4u)] // 배포용
    public void Hwp5_protected_files_are_not_read(uint flags) => Assert.Null(Extract(Hwp5Writer.Hwp(flags | 1, [], [ParaText("비밀\r")])));

    [Fact]
    public void Broken_files_give_null_instead_of_throwing()
    {
        var good = Hwp5Writer.Hwp(1, [], [ParaText("본문\r")]);
        Assert.Null(Extract([]));
        Assert.Null(Extract(good[..700]));
        Assert.Null(Extract("그냥 글자"u8.ToArray(), FileKind.Hwpx));
        var random = new Random(1);
        for (var i = 0; i < 300; i++)
        {
            var bad = good.ToArray();
            for (var k = 0; k < 20; k++) bad[random.Next(bad.Length)] = (byte)random.Next(256);
            Extract(bad); // 예외나 끝없는 반복이 없으면 된다
        }
    }

    [Fact]
    public void Hwpx_reads_text_with_tabs_breaks_and_escapes_but_not_memos()
    {
        var path = _temp.File("한글 문서.hwpx");
        SampleHwpx.WriteRaw(path, ["가&amp;나<hp:tab width=\"1\"/>다<hp:lineBreak/>라", "보임</hp:t><hp:ctrl><hp:fieldBegin type=\"MEMO\"><hp:subList><hp:p><hp:run><hp:t>메모</hp:t></hp:run></hp:p></hp:subList></hp:fieldBegin></hp:ctrl><hp:t>끝"]);

        Assert.Equal(["가&나\t다", "라", "보임끝"], Lines(_provider.TryExtract(Requests.Detected(path, FileKind.Hwpx))));
    }

    [Fact]
    public void Traits_find_landscape_and_imposition()
    {
        var page = new byte[40];
        page[36] = 1;
        var print = new byte[8];
        BinaryPrimitives.WriteUInt32LittleEndian(print, 0x0006_4006);
        print[4] = 4;
        var hwp = _temp.File("a.hwp");
        File.WriteAllBytes(hwp, Hwp5Writer.Hwp(1, Record(27, 0, print), [Record(73, 2, page)]));
        var hwpx = _temp.File("a.hwpx");
        SampleHwpx.WriteRaw(hwpx, ["글"], landscape: true, printMethod: 5);
        var plain = _temp.File("b.hwpx");
        SampleHwpx.WriteRaw(plain, ["글"], printMethod: 1);

        Assert.Equal(new HwpTraits(true, true, false), HwpTraits.Read(Requests.Detected(hwp, FileKind.Hwp5)));
        Assert.Equal(new HwpTraits(true, true, false), HwpTraits.Read(Requests.Detected(hwpx, FileKind.Hwpx)));
        Assert.Equal(new HwpTraits(false, false, false), HwpTraits.Read(Requests.Detected(plain, FileKind.Hwpx)));
    }

    [Theory]
    [InlineData("var Documents = XHwpDocuments;\r\nvar Document = Documents.Active_XHwpDocument;\r\nfunction OnDocument_New()\r\n{\r\n\t//todo : \r\n}\r\n", false)]
    [InlineData("", false)]
    [InlineData("function OnDocument_Open()\r\n{\r\n\tDocument.Close();\r\n}\r\n", true)]
    public void Only_scripts_that_do_something_count_as_macros(string script, bool expected)
    {
        var path = _temp.File("m.hwp");
        File.WriteAllBytes(path, Hwp5Writer.Hwp(1, [], [ParaText("글\r")], script));

        Assert.Equal(expected, HwpTraits.Read(Requests.Detected(path, FileKind.Hwp5)).HasScript);
    }

    private static string[] Lines(string? text) => (text ?? "없음").Split('\n', StringSplitOptions.RemoveEmptyEntries);
}
