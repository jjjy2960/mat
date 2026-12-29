using System.IO.Compression;
using System.Security;
using System.Text;

namespace DocConv.Documents.LibreOffice;

/// <summary>자가 시험용 가장 작은 HWPX. 공개된 형식 설명대로 직접 만든다.</summary>
internal static class SampleHwpx
{
    private const string Ns = "xmlns:hh=\"http://www.hancom.co.kr/hwpml/2011/head\" xmlns:hp=\"http://www.hancom.co.kr/hwpml/2011/paragraph\" "
        + "xmlns:hs=\"http://www.hancom.co.kr/hwpml/2011/section\" xmlns:hc=\"http://www.hancom.co.kr/hwpml/2011/core\"";
    private const string Head = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>";
    private static readonly string[] Languages = ["HANGUL", "LATIN", "HANJA", "JAPANESE", "OTHER", "SYMBOL", "USER"];

    /// <param name="paragraphs">문단마다 글자. XML 조각이 아니라 일반 글자다.</param>
    public static void Write(string path, params string[] paragraphs) => WriteRaw(path, paragraphs.Select(SecurityElement.Escape).ToArray()!);

    /// <param name="landscape">가로 쪽</param>
    /// <param name="printMethod">0이 아니면 모아찍기</param>
    internal static void WriteRaw(string path, string?[] textXml, bool landscape = false, int? printMethod = null)
    {
        using var zip = ZipFile.Open(path, ZipArchiveMode.Create);
        Add(zip, "mimetype", "application/hwp+zip", CompressionLevel.NoCompression);
        Add(zip, "version.xml", Head + "<hv:HCFVersion xmlns:hv=\"http://www.hancom.co.kr/hwpml/2011/version\" tagetApplication=\"WORDPROCESSOR\" major=\"5\" minor=\"1\" micro=\"0\" buildNumber=\"1\" xmlVersion=\"1.31\"/>");
        Add(zip, "META-INF/container.xml", Head + "<ocf:container xmlns:ocf=\"urn:oasis:names:tc:opendocument:xmlns:container\"><ocf:rootfiles><ocf:rootfile full-path=\"Contents/content.hpf\" media-type=\"application/hwpml-package+xml\"/></ocf:rootfiles></ocf:container>");
        Add(zip, "Contents/content.hpf", Head + "<opf:package xmlns:opf=\"http://www.idpf.org/2007/opf/\"><opf:metadata><opf:title/><opf:language>ko</opf:language></opf:metadata><opf:manifest>"
            + "<opf:item id=\"header\" href=\"Contents/header.xml\" media-type=\"application/xml\"/><opf:item id=\"section0\" href=\"Contents/section0.xml\" media-type=\"application/xml\"/><opf:item id=\"settings\" href=\"settings.xml\" media-type=\"application/xml\"/>"
            + "</opf:manifest><opf:spine><opf:itemref idref=\"header\" linear=\"no\"/><opf:itemref idref=\"section0\" linear=\"yes\"/></opf:spine></opf:package>");
        var print = printMethod is { } method ? $"<config:config-item-set name=\"PrintInfo\"><config:config-item name=\"PrintMethod\" type=\"short\">{method}</config:config-item></config:config-item-set>" : "";
        Add(zip, "settings.xml", Head + "<ha:HWPApplicationSetting xmlns:ha=\"http://www.hancom.co.kr/hwpml/2011/app\" xmlns:config=\"urn:oasis:names:tc:opendocument:xmlns:config:1.0\"><ha:CaretPosition listIDRef=\"0\" paraIDRef=\"0\" pos=\"0\"/>" + print + "</ha:HWPApplicationSetting>");
        Add(zip, "Contents/header.xml", Header());
        Add(zip, "Contents/section0.xml", Section(textXml, landscape));
    }

    private static void Add(ZipArchive zip, string name, string text, CompressionLevel level = CompressionLevel.Optimal)
    {
        using var stream = zip.CreateEntry(name, level).Open();
        stream.Write(Encoding.UTF8.GetBytes(text));
    }

    private static string PerLanguage(string value) =>
        string.Concat(Languages.Select(l => $" {l.ToLowerInvariant()}=\"{value}\""));

    private static string Header()
    {
        var fonts = string.Concat(Languages.Select(l => $"<hh:fontface lang=\"{l}\" fontCnt=\"1\"><hh:font id=\"0\" face=\"맑은 고딕\" type=\"TTF\" isEmbedded=\"0\"/></hh:fontface>"));
        var borders = string.Concat(((string[])["leftBorder", "rightBorder", "topBorder", "bottomBorder"]).Select(b => $"<hh:{b} type=\"NONE\" width=\"0.1 mm\" color=\"#000000\"/>"));
        return Head + $"<hh:head {Ns} version=\"1.31\" secCnt=\"1\"><hh:beginNum page=\"1\" footnote=\"1\" endnote=\"1\" pic=\"1\" tbl=\"1\" equation=\"1\"/><hh:refList>"
            + $"<hh:fontfaces itemCnt=\"7\">{fonts}</hh:fontfaces>"
            + $"<hh:borderFills itemCnt=\"1\"><hh:borderFill id=\"1\" threeD=\"0\" shadow=\"0\" centerLine=\"NONE\" breakCellSeparateLine=\"0\"><hh:slash type=\"NONE\" Crooked=\"0\" isCounter=\"0\"/><hh:backSlash type=\"NONE\" Crooked=\"0\" isCounter=\"0\"/>{borders}</hh:borderFill></hh:borderFills>"
            + "<hh:charProperties itemCnt=\"1\"><hh:charPr id=\"0\" height=\"1000\" textColor=\"#000000\" shadeColor=\"none\" useFontSpace=\"0\" useKerning=\"0\" symMark=\"NONE\" borderFillIDRef=\"1\">"
            + $"<hh:fontRef{PerLanguage("0")}/><hh:ratio{PerLanguage("100")}/><hh:spacing{PerLanguage("0")}/><hh:relSz{PerLanguage("100")}/><hh:offset{PerLanguage("0")}/></hh:charPr></hh:charProperties>"
            + "<hh:tabProperties itemCnt=\"1\"><hh:tabPr id=\"0\" autoTabLeft=\"0\" autoTabRight=\"0\"/></hh:tabProperties>"
            + "<hh:paraProperties itemCnt=\"1\"><hh:paraPr id=\"0\" tabPrIDRef=\"0\" condense=\"0\" fontLineHeight=\"0\" snapToGrid=\"1\" suppressLineNumbers=\"0\" checked=\"0\"><hh:align horizontal=\"JUSTIFY\" vertical=\"BASELINE\"/><hh:heading type=\"NONE\" idRef=\"0\" level=\"0\"/>"
            + "<hh:breakSetting breakLatinWord=\"KEEP_WORD\" breakNonLatinWord=\"KEEP_WORD\" widowOrphan=\"0\" keepWithNext=\"0\" keepLines=\"0\" pageBreakBefore=\"0\" lineWrap=\"BREAK\"/><hh:autoSpacing eAsianEng=\"0\" eAsianNum=\"0\"/>"
            + "<hh:margin><hc:intent value=\"0\" unit=\"HWPUNIT\"/><hc:left value=\"0\" unit=\"HWPUNIT\"/><hc:right value=\"0\" unit=\"HWPUNIT\"/><hc:prev value=\"0\" unit=\"HWPUNIT\"/><hc:next value=\"0\" unit=\"HWPUNIT\"/></hh:margin><hh:lineSpacing type=\"PERCENT\" value=\"160\" unit=\"HWPUNIT\"/>"
            + "<hh:border borderFillIDRef=\"1\" offsetLeft=\"0\" offsetRight=\"0\" offsetTop=\"0\" offsetBottom=\"0\" connect=\"0\" ignoreMargin=\"0\"/></hh:paraPr></hh:paraProperties>"
            + "<hh:styles itemCnt=\"1\"><hh:style id=\"0\" type=\"PARA\" name=\"바탕글\" engName=\"Normal\" paraPrIDRef=\"0\" charPrIDRef=\"0\" nextStyleIDRef=\"0\" langID=\"1042\" lockForm=\"0\"/></hh:styles>"
            + "</hh:refList><hh:compatibleDocument targetProgram=\"HWP201X\"/></hh:head>";
    }

    private static string Section(string?[] textXml, bool landscape)
    {
        var section = "<hp:secPr id=\"\" textDirection=\"HORIZONTAL\" spaceColumns=\"1134\" tabStop=\"8000\" outlineShapeIDRef=\"0\" memoShapeIDRef=\"0\" textVerticalWidthHead=\"0\" masterPageCnt=\"0\">"
            + "<hp:grid lineGrid=\"0\" charGrid=\"0\" wonggojiFormat=\"0\"/><hp:startNum pageStartsOn=\"BOTH\" page=\"0\" pic=\"0\" tbl=\"0\" equation=\"0\"/>"
            + "<hp:visibility hideFirstHeader=\"0\" hideFirstFooter=\"0\" hideFirstMasterPage=\"0\" border=\"SHOW_ALL\" fill=\"SHOW_ALL\" hideFirstPageNum=\"0\" hideFirstEmptyLine=\"0\" showLineNumber=\"0\"/>"
            + $"<hp:pagePr landscape=\"{(landscape ? "NARROWLY" : "WIDELY")}\" width=\"59528\" height=\"84186\" gutterType=\"LEFT_ONLY\"><hp:margin header=\"4252\" footer=\"4252\" gutter=\"0\" left=\"8504\" right=\"8504\" top=\"5668\" bottom=\"4252\"/></hp:pagePr></hp:secPr>"
            + "<hp:ctrl><hp:colPr id=\"\" type=\"NEWSPAPER\" layout=\"LEFT\" colCount=\"1\" sameSz=\"1\" sameGap=\"0\"/></hp:ctrl>";
        var body = string.Concat(textXml.Select((text, i) =>
            $"<hp:p id=\"{i + 1}\" paraPrIDRef=\"0\" styleIDRef=\"0\" pageBreak=\"0\" columnBreak=\"0\" merged=\"0\">{(i == 0 ? $"<hp:run charPrIDRef=\"0\">{section}</hp:run>" : "")}<hp:run charPrIDRef=\"0\"><hp:t>{text}</hp:t></hp:run></hp:p>"));
        return Head + $"<hs:sec {Ns}>{body}</hs:sec>";
    }
}
