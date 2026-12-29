using System.Text;
using DocConv.Core;
using ImageMagick;

namespace DocConv.Imaging;

/// <summary>파일 내용으로 ImageMagick 형식을 정한다. ImageMagick의 자동 판별에 맡기지 않는다(뜻밖의 해석기가 열리는 것을 막음).</summary>
static class ImageFormats
{
    static readonly HashSet<string> RawExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".dng", ".cr2", ".cr3", ".crw", ".nef", ".nrw", ".arw", ".sr2", ".srf", ".orf", ".raf", ".rw2", ".pef",
        ".srw", ".x3f", ".3fr", ".erf", ".kdc", ".dcr", ".mrw", ".raw", ".iiq", ".mef", ".mos", ".rwl",
    };

    public static MagickFormat? FromKind(FileKind kind) => kind switch
    {
        FileKind.Jpg => MagickFormat.Jpeg,
        FileKind.Png => MagickFormat.Png,
        FileKind.Webp => MagickFormat.WebP,
        FileKind.Avif => MagickFormat.Avif,
        FileKind.Heic => MagickFormat.Heic,
        FileKind.Bmp => MagickFormat.Bmp,
        FileKind.Gif => MagickFormat.Gif,
        FileKind.Tiff => MagickFormat.Tiff,
        FileKind.Jxl => MagickFormat.Jxl,
        FileKind.Jp2 => MagickFormat.Jp2,
        FileKind.Psd => MagickFormat.Psd,
        FileKind.Svg => MagickFormat.Svg,
        FileKind.Ico => MagickFormat.Ico,
        FileKind.Tga => MagickFormat.Tga,
        FileKind.Pcx => MagickFormat.Pcx,
        FileKind.Pnm => MagickFormat.Pnm,
        FileKind.Dds => MagickFormat.Dds,
        FileKind.Exr => MagickFormat.Exr,
        FileKind.Hdr => MagickFormat.Hdr,
        FileKind.Dicom => MagickFormat.Dcm,
        FileKind.Raw => MagickFormat.Dng,
        _ => null,
    };

    /// <summary>모르면 null</summary>
    public static MagickFormat? Detect(Stream stream, string extension)
    {
        var buffer = new byte[4096];
        stream.Position = 0;
        var head = buffer.AsSpan(0, stream.ReadAtLeast(buffer, buffer.Length, throwOnEndOfStream: false));
        stream.Position = 0;
        return FromContent(head, extension);
    }

    internal static MagickFormat? FromContent(ReadOnlySpan<byte> h, string extension)
    {
        var raw = RawExtensions.Contains(extension);
        if (h.StartsWith((ReadOnlySpan<byte>)[0xFF, 0xD8, 0xFF])) return MagickFormat.Jpeg;
        if (h.StartsWith((ReadOnlySpan<byte>)[0x89, 0x50, 0x4E, 0x47])) return MagickFormat.Png;
        if (h.StartsWith("GIF8"u8)) return MagickFormat.Gif;
        if (h.StartsWith("RIFF"u8) && At(h, 8, "WEBP"u8)) return MagickFormat.WebP;
        if (h.StartsWith("II*\0"u8) || h.StartsWith("MM\0*"u8) || h.StartsWith("II+\0"u8) || h.StartsWith("MM\0+"u8))
            return raw ? MagickFormat.Dng : MagickFormat.Tiff;
        if (At(h, 4, "ftyp"u8)) return Brand(h, raw);
        if (h.StartsWith("BM"u8)) return MagickFormat.Bmp;
        if (h.StartsWith((ReadOnlySpan<byte>)[0xFF, 0x0A]) || At(h, 4, "JXL "u8)) return MagickFormat.Jxl;
        if (At(h, 4, "jP  "u8)) return MagickFormat.Jp2;
        if (h.StartsWith((ReadOnlySpan<byte>)[0xFF, 0x4F, 0xFF, 0x51])) return MagickFormat.J2k;
        if (h.StartsWith("8BPS"u8)) return MagickFormat.Psd;
        if (h.StartsWith("DDS "u8)) return MagickFormat.Dds;
        if (h.StartsWith((ReadOnlySpan<byte>)[0x76, 0x2F, 0x31, 0x01])) return MagickFormat.Exr;
        if (h.StartsWith("#?RADIANCE"u8) || h.StartsWith("#?RGBE"u8)) return MagickFormat.Hdr;
        if (At(h, 128, "DICM"u8)) return MagickFormat.Dcm;
        if (raw) return MagickFormat.Dng;
        if (h.StartsWith((ReadOnlySpan<byte>)[0, 0, 1, 0])) return MagickFormat.Ico;
        if (h.Length > 3 && h[0] == 0x0A && h[1] <= 5 && h[2] == 1) return MagickFormat.Pcx;
        if (h.Length > 2 && h[0] == 'P' && h[1] is >= (byte)'1' and <= (byte)'7' && h[2] is 9 or 10 or 13 or 32) return MagickFormat.Pnm;
        if (LooksSvg(h)) return MagickFormat.Svg;
        // TGA는 표시가 없어 확장자와 머리말 모양을 함께 본다.
        if (extension.Equals(".tga", StringComparison.OrdinalIgnoreCase) && h.Length > 18 && h[1] <= 1 && h[2] is 1 or 2 or 3 or 9 or 10 or 11)
            return MagickFormat.Tga;
        return null;
    }

    static MagickFormat? Brand(ReadOnlySpan<byte> h, bool raw)
    {
        var size = Math.Min(h.Length, h[3] + (h[2] << 8));
        var brands = Encoding.ASCII.GetString(h[8..Math.Max(8, size)]);
        if (raw || brands.StartsWith("crx", StringComparison.Ordinal)) return MagickFormat.Dng;
        if (brands.Contains("avif", StringComparison.Ordinal) || brands.Contains("avis", StringComparison.Ordinal)) return MagickFormat.Avif;
        foreach (var b in new[] { "heic", "heix", "hevc", "heim", "heis", "mif1", "msf1" })
            if (brands.Contains(b, StringComparison.Ordinal)) return MagickFormat.Heic;
        return null;
    }

    static bool LooksSvg(ReadOnlySpan<byte> h)
    {
        var text = Encoding.UTF8.GetString(h).TrimStart('\uFEFF', ' ', '\r', '\n', '\t');
        return text.StartsWith('<') && text.Contains("<svg", StringComparison.OrdinalIgnoreCase) && !text.Contains("<html", StringComparison.OrdinalIgnoreCase);
    }

    static bool At(ReadOnlySpan<byte> h, int offset, ReadOnlySpan<byte> sign) => h.Length >= offset + sign.Length && h[offset..].StartsWith(sign);

    /// <summary>장마다 앞 장에 덧그리는 형식. 낱장을 꺼내려면 처음부터 겹쳐야 한다.</summary>
    public static bool IsAnimation(MagickFormat f) => f is MagickFormat.Gif or MagickFormat.WebP or MagickFormat.Jxl;

    /// <summary>안에 여러 장이 있어도 하나의 그림으로 본다(PSD 층, 아이콘 크기별 그림, JPEG·RAW의 작은 그림).</summary>
    public static bool IsSingle(MagickFormat f) =>
        f is not (MagickFormat.Gif or MagickFormat.WebP or MagickFormat.Jxl or MagickFormat.Tiff or MagickFormat.Dcm or MagickFormat.Heic or MagickFormat.Avif or MagickFormat.Pnm);

    public static string Extension(OutputFormat f) => f switch
    {
        OutputFormat.Jpg => ".jpg",
        OutputFormat.Png => ".png",
        OutputFormat.Webp => ".webp",
        OutputFormat.Avif => ".avif",
        OutputFormat.Tiff => ".tif",
        OutputFormat.Bmp => ".bmp",
        OutputFormat.Gif => ".gif",
        OutputFormat.Jxl => ".jxl",
        _ => throw new ImagingException("format-not-image", "이미지로 저장할 수 없는 형식입니다."),
    };

    public static bool CanWrite(OutputFormat f) =>
        f is OutputFormat.Jpg or OutputFormat.Png or OutputFormat.Webp or OutputFormat.Avif or OutputFormat.Tiff or OutputFormat.Bmp or OutputFormat.Gif or OutputFormat.Jxl;
}
