namespace DocConv.Core;

/// <summary>입력 형식마다 확장자·이름·만들 수 있는 형식(설계서 4장).</summary>
public static class KindInfo
{
    private sealed record Entry(string Label, string[] Extensions);

    // 첫 확장자가 작업 사본에 쓰는 대표 확장자다.
    private static readonly Dictionary<FileKind, Entry> Table = new()
    {
        [FileKind.Hwp3] = new("한글 97 문서", ["hwp"]),
        [FileKind.Hwp5] = new("한글 문서(HWP)", ["hwp", "hwt"]),
        [FileKind.Hwpx] = new("한글 문서(HWPX)", ["hwpx", "hwtx"]),
        [FileKind.HwpMl] = new("한글 문서(HML)", ["hml"]),
        [FileKind.Doc] = new("워드 문서(DOC)", ["doc", "dot"]),
        [FileKind.Docx] = new("워드 문서(DOCX)", ["docx", "docm", "dotx", "dotm"]),
        [FileKind.Rtf] = new("서식 있는 텍스트(RTF)", ["rtf", "doc"]),
        [FileKind.Odt] = new("ODT 문서", ["odt", "ott"]),
        [FileKind.Txt] = new("텍스트", ["txt", "log", "md", "text"]),
        [FileKind.Html] = new("웹 문서(HTML)", ["html", "htm", "xhtml"]),
        [FileKind.Xls] = new("엑셀 문서(XLS)", ["xls", "xlt"]),
        [FileKind.Xlsx] = new("엑셀 문서(XLSX)", ["xlsx", "xlsm", "xlsb", "xltx", "xltm"]),
        [FileKind.Ods] = new("ODS 문서", ["ods", "ots"]),
        [FileKind.Csv] = new("CSV 표", ["csv", "tsv"]),
        [FileKind.Ppt] = new("파워포인트 문서(PPT)", ["ppt", "pps", "pot"]),
        [FileKind.Pptx] = new("파워포인트 문서(PPTX)", ["pptx", "pptm", "ppsx", "ppsm", "potx", "potm"]),
        [FileKind.Odp] = new("ODP 문서", ["odp", "otp"]),
        [FileKind.Pdf] = new("PDF", ["pdf"]),
        [FileKind.Jpg] = new("JPG 이미지", ["jpg", "jpeg", "jpe", "jfif"]),
        [FileKind.Png] = new("PNG 이미지", ["png", "apng"]),
        [FileKind.Webp] = new("WebP 이미지", ["webp"]),
        [FileKind.Avif] = new("AVIF 이미지", ["avif", "avifs"]),
        [FileKind.Heic] = new("HEIC 이미지", ["heic", "heif", "hif"]),
        [FileKind.Bmp] = new("BMP 이미지", ["bmp", "dib"]),
        [FileKind.Gif] = new("GIF 이미지", ["gif"]),
        [FileKind.Tiff] = new("TIFF 이미지", ["tif", "tiff"]),
        [FileKind.Jxl] = new("JPEG XL 이미지", ["jxl"]),
        [FileKind.Jp2] = new("JPEG 2000 이미지", ["jp2", "j2k", "jpf", "jpx", "j2c", "jpc"]),
        [FileKind.Psd] = new("포토샵 이미지(PSD)", ["psd", "psb"]),
        [FileKind.Svg] = new("SVG 그림", ["svg"]),
        [FileKind.Ico] = new("아이콘(ICO)", ["ico", "cur"]),
        [FileKind.Tga] = new("TGA 이미지", ["tga"]),
        [FileKind.Pcx] = new("PCX 이미지", ["pcx"]),
        [FileKind.Pnm] = new("PNM 이미지", ["pnm", "ppm", "pgm", "pbm", "pam", "pfm"]),
        [FileKind.Dds] = new("DDS 이미지", ["dds"]),
        [FileKind.Exr] = new("EXR 이미지", ["exr"]),
        [FileKind.Hdr] = new("HDR 이미지", ["hdr", "pic"]),
        [FileKind.Dicom] = new("의료 영상(DICOM)", ["dcm", "dicom"]),
        [FileKind.Raw] = new("카메라 원본(RAW)", ["dng", .. RawExtensions]),
        [FileKind.Emf] = new("EMF 그림", ["emf"]),
        [FileKind.Wmf] = new("WMF 그림", ["wmf"]),
        [FileKind.Dwg] = new("캐드 도면(DWG)", ["dwg", "dwt"]),
        [FileKind.Dxf] = new("캐드 도면(DXF)", ["dxf"]),
        [FileKind.Eps] = new("EPS 그림", ["eps", "ps", "epsf"]),
        [FileKind.Ai] = new("일러스트레이터 파일(AI)", ["ai"]),
        [FileKind.Djvu] = new("DjVu 문서", ["djvu", "djv"]),
        [FileKind.Archive] = new("압축 파일", ["zip", "7z", "rar", "gz", "alz", "egg", "tar", "jar", "cab"]),
    };

    internal static string[] RawExtensions =>
        ["cr2", "cr3", "nef", "nrw", "arw", "srf", "sr2", "orf", "rw2", "raf", "pef", "srw", "3fr", "fff", "iiq", "erf", "mef", "mos", "mrw", "x3f", "rwl", "kdc", "dcr"];

    private static readonly HashSet<string> KnownExtensions = [.. Table.Values.SelectMany(e => e.Extensions)];

    public static string Label(FileKind kind) => Table.TryGetValue(kind, out var e) ? e.Label : kind switch
    {
        FileKind.Empty => "빈 파일",
        FileKind.Drm => "문서 보안 파일",
        _ => "알 수 없는 형식",
    };

    /// <summary>점 없는 소문자 확장자 목록. 첫 번째가 대표.</summary>
    public static IReadOnlyList<string> Extensions(FileKind kind) => Table.TryGetValue(kind, out var e) ? e.Extensions : [];

    /// <summary>점 없는 소문자 확장자.</summary>
    public static string ExtensionOf(string path) => System.IO.Path.GetExtension(path).TrimStart('.').ToLowerInvariant();

    public static bool IsHwp(FileKind kind) => kind is FileKind.Hwp3 or FileKind.Hwp5 or FileKind.Hwpx or FileKind.HwpMl;
    public static bool IsText(FileKind kind) => kind is FileKind.Doc or FileKind.Docx or FileKind.Rtf or FileKind.Odt or FileKind.Txt or FileKind.Html;
    public static bool IsSheet(FileKind kind) => kind is FileKind.Xls or FileKind.Xlsx or FileKind.Ods or FileKind.Csv;
    public static bool IsSlides(FileKind kind) => kind is FileKind.Ppt or FileKind.Pptx or FileKind.Odp;
    /// <summary>PDF로 바꾼 뒤 쪽을 다룰 수 있는 문서(PDF 자신은 빼고, EMF·WMF 포함).</summary>
    public static bool IsDocument(FileKind kind) =>
        IsHwp(kind) || IsText(kind) || IsSheet(kind) || IsSlides(kind) || kind is FileKind.Emf or FileKind.Wmf;
    /// <summary>픽셀 이미지(SVG 포함, EMF·WMF 제외).</summary>
    public static bool IsImage(FileKind kind) => kind is >= FileKind.Jpg and <= FileKind.Raw;

    /// <summary>이 형식에서 만들 수 있다고 설계한 형식(설계서 4장). 실제 가능 여부는 설치된 엔진에 달려 있다.</summary>
    public static IReadOnlyList<OutputFormat> Targets(FileKind kind)
    {
        OutputFormat[] pictures = [OutputFormat.Jpg, OutputFormat.Png, OutputFormat.Tiff, OutputFormat.Webp, OutputFormat.Avif, OutputFormat.Bmp, OutputFormat.Gif, OutputFormat.Jxl];
        if (IsHwp(kind))
            return [OutputFormat.Pdf, .. pictures, OutputFormat.Txt, OutputFormat.Docx, OutputFormat.Odt, .. kind == FileKind.Hwpx ? Array.Empty<OutputFormat>() : [OutputFormat.Hwpx]];
        if (IsText(kind)) return [OutputFormat.Pdf, .. pictures, OutputFormat.Docx, OutputFormat.Odt, OutputFormat.Txt];
        if (IsSheet(kind)) return [OutputFormat.Pdf, .. pictures, OutputFormat.Xlsx, OutputFormat.Ods, OutputFormat.Csv];
        if (IsSlides(kind)) return [OutputFormat.Pdf, .. pictures, OutputFormat.Pptx, OutputFormat.Odp];
        if (kind == FileKind.Pdf) return [OutputFormat.Pdf, .. pictures, OutputFormat.Txt];
        if (kind is FileKind.Emf or FileKind.Wmf) return [OutputFormat.Pdf, .. pictures];
        if (IsImage(kind)) return [OutputFormat.Pdf, .. pictures];
        return [];
    }

    internal static bool IsExtensionMismatch(string path, FileKind kind)
    {
        if (kind is FileKind.Unknown or FileKind.Empty or FileKind.Drm) return false;
        var ext = ExtensionOf(path);
        if (Extensions(kind).Contains(ext)) return false;
        // 모르는 확장자의 텍스트(.ini, .json 등)는 흔한 일이라 알리지 않는다.
        return KnownExtensions.Contains(ext) || kind != FileKind.Txt;
    }
}
