using System.IO.Compression;
using System.Security;
using System.Text;

namespace DocConv.Hwp.Tests;

/// <summary>시험용 작은 HWPX를 직접 만든다. 남의 문서를 저장소에 넣지 않기 위해서다.</summary>
internal static class SampleHwpx
{
    public const string Title = "시험용 공문", Body = "가나다라 마바사 아자차카 타파하 2026년", Wide = "가로로 놓인 쪽의 글";
    const string Namespaces = """
        xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" xmlns:hs="http://www.hancom.co.kr/hwpml/2011/section" xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core" xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head" xmlns:opf="http://www.idpf.org/2007/opf/"
        """;
    static readonly string[] Languages = ["hangul", "latin", "hanja", "japanese", "other", "symbol", "user"];

    /// <summary>A4 세로 한 쪽(표 포함)과 A4 가로 한 쪽</summary>
    public static byte[] Create(string extra = "") => Package(
        Section(landscape: false, Paragraph(Title, 1), Paragraph(Body, 0), Paragraph(extra, 0), Table("이름", "홍길동")),
        Section(landscape: true, Paragraph(Wide, 0)));

    static byte[] Package(params string[] sections)
    {
        var buffer = new MemoryStream();
        using (var zip = new ZipArchive(buffer, ZipArchiveMode.Create, leaveOpen: true))
        {
            Add(zip, "mimetype", "application/hwp+zip", CompressionLevel.NoCompression);
            Add(zip, "version.xml", """<hv:HCFVersion xmlns:hv="http://www.hancom.co.kr/hwpml/2011/version" tagetApplication="WORDPROCESSOR" major="5" minor="1" micro="0" buildNumber="1" xmlVersion="1.31"/>""");
            Add(zip, "META-INF/container.xml", """<ocf:container xmlns:ocf="urn:oasis:names:tc:opendocument:xmlns:container"><ocf:rootfiles><ocf:rootfile full-path="Contents/content.hpf" media-type="application/hwpml-package+xml"/></ocf:rootfiles></ocf:container>""");
            var numbers = Enumerable.Range(0, sections.Length).ToArray();
            Add(zip, "Contents/content.hpf", $"""
                <opf:package {Namespaces}><opf:metadata><opf:language>ko</opf:language></opf:metadata><opf:manifest><opf:item id="header" href="Contents/header.xml" media-type="application/xml"/>{string.Concat(numbers.Select(i => $"""<opf:item id="section{i}" href="Contents/section{i}.xml" media-type="application/xml"/>"""))}</opf:manifest><opf:spine><opf:itemref idref="header" linear="no"/>{string.Concat(numbers.Select(i => $"""<opf:itemref idref="section{i}" linear="yes"/>"""))}</opf:spine></opf:package>
                """.Trim());
            Add(zip, "Contents/header.xml", Header(sections.Length));
            foreach (var i in numbers) Add(zip, $"Contents/section{i}.xml", sections[i]);
        }
        return buffer.ToArray();
    }

    static void Add(ZipArchive zip, string name, string text, CompressionLevel level = CompressionLevel.Optimal)
    {
        using var stream = zip.CreateEntry(name, level).Open();
        if (name.EndsWith("xml", StringComparison.Ordinal) || name.EndsWith("hpf", StringComparison.Ordinal)) text = """<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>""" + text;
        stream.Write(Encoding.UTF8.GetBytes(text));
    }

    static string Header(int sections)
    {
        static string All(string name, string value) => $"<hh:{name} {string.Join(' ', Languages.Select(l => $"{l}=\"{value}\""))}/>";
        static string CharShape(int id, int height, string extra) => $"""<hh:charPr id="{id}" height="{height}" textColor="#000000" shadeColor="none" useFontSpace="0" useKerning="0" symMark="NONE" borderFillIDRef="1">{All("fontRef", "0")}{All("ratio", "100")}{All("spacing", "0")}{All("relSz", "100")}{All("offset", "0")}{extra}</hh:charPr>""";
        static string Border(int id, string type) => $"""<hh:borderFill id="{id}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0">{string.Concat(new[] { "left", "right", "top", "bottom" }.Select(s => $"""<hh:{s}Border type="{type}" width="0.12 mm" color="#000000"/>"""))}</hh:borderFill>""";
        return $"""
            <hh:head {Namespaces} version="1.31" secCnt="{sections}"><hh:beginNum page="1" footnote="1" endnote="1" pic="1" tbl="1" equation="1"/><hh:refList><hh:fontfaces itemCnt="7">{string.Concat(Languages.Select(l => $"""<hh:fontface lang="{l.ToUpperInvariant()}" fontCnt="1"><hh:font id="0" face="바탕" type="TTF" isEmbedded="0"/></hh:fontface>"""))}</hh:fontfaces><hh:borderFills itemCnt="2">{Border(1, "NONE")}{Border(2, "SOLID")}</hh:borderFills><hh:charProperties itemCnt="2">{CharShape(0, 1000, "")}{CharShape(1, 2000, "<hh:bold/>")}</hh:charProperties><hh:tabProperties itemCnt="1"><hh:tabPr id="0" autoTabLeft="0" autoTabRight="0"/></hh:tabProperties><hh:paraProperties itemCnt="1"><hh:paraPr id="0" tabPrIDRef="0" condense="0"><hh:align horizontal="LEFT" vertical="BASELINE"/><hh:heading type="NONE" idRef="0" level="0"/><hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="KEEP_WORD" widowOrphan="0" keepWithNext="0" keepLines="0" pageBreakBefore="0" lineWrap="BREAK"/><hh:margin><hc:intent value="0" unit="HWPUNIT"/><hc:left value="0" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/><hc:prev value="0" unit="HWPUNIT"/><hc:next value="0" unit="HWPUNIT"/></hh:margin><hh:lineSpacing type="PERCENT" value="160" unit="HWPUNIT"/><hh:border borderFillIDRef="1" offsetLeft="0" offsetRight="0" offsetTop="0" offsetBottom="0" connect="0" ignoreMargin="0"/></hh:paraPr></hh:paraProperties><hh:styles itemCnt="1"><hh:style id="0" type="PARA" name="바탕글" engName="Normal" paraPrIDRef="0" charPrIDRef="0" nextStyleIDRef="0" langID="1042" lockForm="0"/></hh:styles></hh:refList></hh:head>
            """.Trim();
    }

    static string Section(bool landscape, params string[] paragraphs)
    {
        // 한글은 가로 쪽도 너비·높이를 세로 그대로 적고 landscape만 NARROWLY로 바꾼다.
        var page = $"""<hp:p id="0" paraPrIDRef="0" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="0"><hp:secPr id="" textDirection="HORIZONTAL" spaceColumns="1134" tabStop="8000" outlineShapeIDRef="0" memoShapeIDRef="0" textVerticalWidthHead="0" masterPageCnt="0"><hp:pagePr landscape="{(landscape ? "NARROWLY" : "WIDELY")}" width="59528" height="84188" gutterType="LEFT_ONLY"><hp:margin header="4252" footer="4252" gutter="0" left="8504" right="8504" top="5668" bottom="4252"/></hp:pagePr></hp:secPr><hp:ctrl><hp:colPr id="" type="NEWSPAPER" layout="LEFT" colCount="1" sameSz="1" sameGap="0"/></hp:ctrl></hp:run></hp:p>""";
        return $"<hs:sec {Namespaces}>{page}{string.Concat(paragraphs)}</hs:sec>";
    }

    static string Paragraph(string text, int shape) =>
        $"""<hp:p id="0" paraPrIDRef="0" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="{shape}"><hp:t>{SecurityElement.Escape(text)}</hp:t></hp:run></hp:p>""";

    static string Table(params string[] cells) => $"""
        <hp:p id="0" paraPrIDRef="0" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="0"><hp:tbl id="1" zOrder="0" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" pageBreak="CELL" repeatHeader="0" rowCnt="1" colCnt="{cells.Length}" cellSpacing="0" borderFillIDRef="2" noAdjust="0"><hp:sz width="{cells.Length * 12000}" widthRelTo="ABSOLUTE" height="2000" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="COLUMN" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/><hp:outMargin left="0" right="0" top="0" bottom="0"/><hp:inMargin left="510" right="510" top="141" bottom="141"/><hp:tr>{string.Concat(cells.Select((c, i) => $"""<hp:tc name="" header="0" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="2"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="CENTER" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">{Paragraph(c, 0)}</hp:subList><hp:cellAddr colAddr="{i}" rowAddr="0"/><hp:cellSpan colSpan="1" rowSpan="1"/><hp:cellSz width="12000" height="2000"/><hp:cellMargin left="510" right="510" top="141" bottom="141"/></hp:tc>"""))}</hp:tr></hp:tbl></hp:run></hp:p>
        """.Trim();

    /// <summary>한 문단짜리 HWPML 2.91</summary>
    public static byte[] CreateHwpMl() => Encoding.UTF8.GetBytes($"""
        <?xml version="1.0" encoding="UTF-8" standalone="no" ?>
        <HWPML Style="embed" SubVersion="9.1.0.0" Version="2.91"><HEAD SecCnt="1"><DOCSUMMARY/><DOCSETTING><BEGINNUMBER Endnote="1" Equation="1" Footnote="1" Page="1" Picture="1" Table="1"/></DOCSETTING><MAPPINGTABLE><FACENAMELIST>{string.Concat(Languages.Select(l => $"""<FONTFACE Count="1" Lang="{char.ToUpperInvariant(l[0])}{l[1..]}"><FONT Id="0" Name="바탕" Type="ttf"/></FONTFACE>"""))}</FACENAMELIST><CHARSHAPELIST Count="1"><CHARSHAPE Id="0" Height="1000" TextColor="0" ShadeColor="4294967295"/></CHARSHAPELIST><PARASHAPELIST Count="1"><PARASHAPE Id="0" Align="Left"><PARAMARGIN LineSpacing="160" LineSpacingType="Percent"/></PARASHAPE></PARASHAPELIST><STYLELIST Count="1"><STYLE CharShape="0" Id="0" Name="바탕글" NextStyle="0" ParaShape="0" Type="Para"/></STYLELIST></MAPPINGTABLE></HEAD><BODY><SECTION Id="0"><P ParaShape="0" Style="0"><TEXT CharShape="0"><SECDEF CharGrid="0" LineGrid="0"><PAGEDEF GutterType="LeftOnly" Height="84188" Landscape="0" Width="59528"><PAGEMARGIN Bottom="4252" Footer="4252" Gutter="0" Header="4252" Left="8504" Right="8504" Top="5668"/></PAGEDEF></SECDEF><CHAR>{Body}</CHAR></TEXT></P></SECTION></BODY><TAIL/></HWPML>
        """);
}
