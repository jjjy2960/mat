using DocConv.Core;

namespace DocConv.Documents.LibreOffice;

/// <summary>프로필 종류. 읽기 필터를 잘못 고르면 쓰레기 문서가 "성공"으로 나오므로 종류마다 허용하는 읽기를 다르게 한다.</summary>
internal enum ProfileKind
{
    /// <summary>워드·엑셀·파워포인트·그림. 확장을 끄고 "일반 글자로 읽기"를 막는다.</summary>
    Office,
    /// <summary>HWP. 확장을 켜고 "일반 글자로 읽기"를 막는다.</summary>
    Hwp,
    /// <summary>TXT·CSV·HTML</summary>
    Text,
}

/// <param name="Extension">작업 사본에 붙일 확장자</param>
/// <param name="ImportFilter">꼭 이 필터로 읽어야 할 때</param>
/// <param name="ExportFilter">--convert-to에 줄 값</param>
internal sealed record Route(ProfileKind Profile, string Extension, string? ImportFilter, string ExportFilter);

internal static class LibreOfficeRoutes
{
    // 구분자 쉼표(44), 따옴표(34), UTF-8(76). 마지막 -1은 시트마다 파일 하나씩.
    private const string CsvExport = "csv:Text - txt - csv (StarCalc):44,34,76,1,,0,false,true,false,false,false,-1";

    private static readonly Dictionary<FileKind, (string App, string Extension)> Sources = new()
    {
        [FileKind.Hwp3] = ("writer", "hwp"), [FileKind.Hwp5] = ("writer", "hwp"), [FileKind.Hwpx] = ("writer", "hwpx"),
        [FileKind.Doc] = ("writer", "doc"), [FileKind.Docx] = ("writer", "docx"), [FileKind.Rtf] = ("writer", "rtf"),
        [FileKind.Odt] = ("writer", "odt"), [FileKind.Txt] = ("writer", "txt"), [FileKind.Html] = ("writer", "html"),
        [FileKind.Xls] = ("calc", "xls"), [FileKind.Xlsx] = ("calc", "xlsx"), [FileKind.Ods] = ("calc", "ods"), [FileKind.Csv] = ("calc", "csv"),
        [FileKind.Ppt] = ("impress", "ppt"), [FileKind.Pptx] = ("impress", "pptx"), [FileKind.Odp] = ("impress", "odp"),
        [FileKind.Emf] = ("draw", "emf"), [FileKind.Wmf] = ("draw", "wmf"),
    };

    private static readonly Dictionary<(string App, OutputFormat Target), string> Exports = new()
    {
        [("writer", OutputFormat.Pdf)] = "pdf:writer_pdf_Export",
        [("writer", OutputFormat.Docx)] = "docx:MS Word 2007 XML",
        [("writer", OutputFormat.Odt)] = "odt:writer8",
        [("writer", OutputFormat.Txt)] = "txt:Text (encoded):UTF8",
        [("calc", OutputFormat.Pdf)] = "pdf:calc_pdf_Export",
        [("calc", OutputFormat.Xlsx)] = "xlsx:Calc MS Excel 2007 XML",
        [("calc", OutputFormat.Ods)] = "ods:calc8",
        [("calc", OutputFormat.Csv)] = CsvExport,
        [("impress", OutputFormat.Pdf)] = "pdf:impress_pdf_Export",
        [("impress", OutputFormat.Pptx)] = "pptx:Impress MS PowerPoint 2007 XML",
        [("impress", OutputFormat.Odp)] = "odp:impress8",
        [("draw", OutputFormat.Pdf)] = "pdf:draw_pdf_Export",
        [("draw", OutputFormat.Png)] = "png:draw_png_Export",
    };

    /// <summary>열/2는 그 열을 글자로 읽으라는 뜻. 마지막 false는 지번 1-2, 분수 3/4을 날짜로 바꾸지 않게 한다(2024-01-05는 그대로 날짜).</summary>
    public static string CsvImport(IEnumerable<int> textColumns) =>
        $"Text - txt - csv (StarCalc):44,34,76,1,{string.Join('/', textColumns.Select(c => $"{c}/2"))},1042,false,false";

    public static Route? Find(FileKind kind, OutputFormat target)
    {
        if (!Sources.TryGetValue(kind, out var source) || !Exports.TryGetValue((source.App, target), out var export)) return null;
        if (source.Extension.Equals(target.ToString(), StringComparison.OrdinalIgnoreCase)) return null;
        var profile = kind switch
        {
            FileKind.Hwp3 or FileKind.Hwp5 or FileKind.Hwpx => ProfileKind.Hwp,
            FileKind.Txt or FileKind.Csv or FileKind.Html => ProfileKind.Text,
            _ => ProfileKind.Office,
        };
        var import = kind switch
        {
            FileKind.Txt => "Text (encoded):UTF8",
            FileKind.Csv => CsvImport([]), // 글자로 읽을 열은 파일을 보고 정한다
            FileKind.Html => "HTML (StarWriter)",
            _ => null,
        };
        return new Route(profile, source.Extension, import, export);
    }

    public static bool IsHwp(FileKind kind) => kind is FileKind.Hwp3 or FileKind.Hwp5 or FileKind.Hwpx or FileKind.HwpMl;
}
