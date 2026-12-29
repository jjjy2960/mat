using System.Buffers.Binary;
using System.IO.Compression;
using System.Text;
using System.Text.RegularExpressions;

namespace DocConv.Core;

/// <summary>ZIP으로 된 문서(OOXML, ODF, HWPX)를 안의 항목으로 가린다. 항목 내용은 정해진 만큼만 푼다.</summary>
internal static partial class ZipDetector
{
    private const int MaxDirectoryBytes = 64 << 20;
    private const int MaxPartBytes = 512 << 10;

    public static Detection Detect(Stream stream)
    {
        if (DirectorySize(stream) is not { } size) return Detection.Unknown(Reasons.Damaged);
        if (size > MaxDirectoryBytes) return FileKind.Archive;
        try
        {
            stream.Position = 0;
            using var zip = new ZipArchive(stream, ZipArchiveMode.Read, leaveOpen: true);
            var found = Classify(zip);
            return found.Reason is null && found.Kind != FileKind.Archive && LooksLikeBomb(zip) ? found with { Reason = Reasons.Bomb } : found;
        }
        catch (Exception e) when (e is InvalidDataException or NotSupportedException or ArgumentException or OverflowException or EndOfStreamException)
        {
            return Detection.Unknown(Reasons.Damaged);
        }
    }

    private static Detection Classify(ZipArchive zip)
    {
        var mime = ReadText(zip, "mimetype").Trim();
        if (mime.StartsWith("application/hwp+zip", StringComparison.Ordinal) || Has(zip, "Contents/content.hpf")) return Hwpx(zip);
        if (mime.StartsWith("application/vnd.oasis.opendocument.", StringComparison.Ordinal)) return Odf(zip, mime);
        if (mime == "application/epub+zip") return Detection.Unknown("전자책(EPUB)은 바꾸지 못합니다.");
        if (Has(zip, "Index/Document.iwa") || Has(zip, "Index.zip"))
            return Detection.Unknown("애플 문서(Pages·Numbers·Keynote)는 바꾸지 못합니다. PDF로 내보낸 뒤 넣어 주세요.");
        return Has(zip, "[Content_Types].xml") ? Ooxml(zip) : FileKind.Archive;
    }

    private static Detection Hwpx(ZipArchive zip)
    {
        var encrypted = ReadText(zip, "META-INF/manifest.xml").Contains("encryption-data", StringComparison.Ordinal);
        var distribution = DistributionPackage().IsMatch(ReadText(zip, "Contents/content.hpf"));
        return new(FileKind.Hwpx)
        {
            Encrypted = encrypted && !distribution,
            Distribution = distribution,
            Reason = distribution ? Reasons.HwpDistribution : encrypted ? Reasons.HwpPassword : null,
        };
    }

    private static Detection Odf(ZipArchive zip, string mime)
    {
        var name = mime["application/vnd.oasis.opendocument.".Length..];
        FileKind? kind = name.Split('-')[0] switch
        {
            "text" => FileKind.Odt,
            "spreadsheet" => FileKind.Ods,
            "presentation" => FileKind.Odp,
            _ => null,
        };
        if (kind is null) return Detection.Unknown("이 오픈도큐먼트 형식은 바꾸지 못합니다. PDF로 저장한 뒤 넣어 주세요.");
        var encrypted = ReadText(zip, "META-INF/manifest.xml").Contains("encryption-data", StringComparison.Ordinal);
        return new(kind.Value)
        {
            Encrypted = encrypted,
            Signed = Has(zip, "META-INF/documentsignatures.xml"),
            Reason = encrypted ? Reasons.OfficePassword : null,
        };
    }

    private static Detection Ooxml(ZipArchive zip)
    {
        var types = ReadText(zip, "[Content_Types].xml");
        bool Main(string part, params string[] marks) =>
            Has(zip, part) || marks.Any(m => types.Contains(m, StringComparison.OrdinalIgnoreCase));

        FileKind? kind =
            Main("word/document.xml", "wordprocessingml.document.main", "wordprocessingml.template.main", "ms-word.document.macroEnabled.main") ? FileKind.Docx
            : Main("xl/workbook.xml", "spreadsheetml.sheet.main", "spreadsheetml.template.main", "ms-excel.sheet.") || Has(zip, "xl/workbook.bin") ? FileKind.Xlsx
            : Main("ppt/presentation.xml", "presentationml.presentation.main", "presentationml.slideshow.main") ? FileKind.Pptx
            : null;
        if (kind is null) return Detection.Unknown(Reasons.Unknown);
        return new(kind.Value) { Signed = zip.Entries.Any(e => e.FullName.StartsWith("_xmlsignatures/", StringComparison.OrdinalIgnoreCase)) };
    }

    private static bool LooksLikeBomb(ZipArchive zip)
    {
        long packed = 1, unpacked = 0;
        foreach (var e in zip.Entries)
        {
            packed += Math.Max(0, e.CompressedLength);
            unpacked = Math.Min(long.MaxValue / 2, unpacked + Math.Max(0, Math.Min(e.Length, 1L << 50)));
        }
        return unpacked > 4L << 30 || unpacked > 1L << 30 && unpacked / packed > 200;
    }

    private static bool Has(ZipArchive zip, string name) => Find(zip, name) is not null;

    // 역슬래시로 저장하는 프로그램이 있어 함께 본다.
    private static ZipArchiveEntry? Find(ZipArchive zip, string name) =>
        zip.GetEntry(name) ?? zip.Entries.FirstOrDefault(e => string.Equals(e.FullName.Replace('\\', '/').TrimStart('/'), name, StringComparison.OrdinalIgnoreCase));

    private static string ReadText(ZipArchive zip, string name)
    {
        if (Find(zip, name) is not { } entry) return "";
        try { return Encoding.UTF8.GetString(ReadEntry(entry, MaxPartBytes)); }
        catch (Exception e) when (e is InvalidDataException or NotSupportedException or IOException) { return ""; }
    }

    internal static byte[] ReadEntry(ZipArchiveEntry entry, int maxBytes)
    {
        using var input = entry.Open();
        return Bounded.Read(input, maxBytes);
    }

    /// <summary>항목 목록의 크기. 끝에 있어야 할 표가 없으면 null(잘린 파일).</summary>
    private static long? DirectorySize(Stream stream)
    {
        var tail = new byte[(int)Math.Min(stream.Length, 65_557)];
        stream.Position = stream.Length - tail.Length;
        stream.ReadExactly(tail);
        var at = tail.AsSpan().LastIndexOf("PK\x05\x06"u8);
        if (at < 0 || at + 22 > tail.Length) return null;
        var size = BinaryPrimitives.ReadUInt32LittleEndian(tail.AsSpan(at + 12));
        if (size != uint.MaxValue) return size;
        // ZIP64: 바로 앞 20바이트가 진짜 표의 위치를 가리킨다.
        if (at < 20 || !tail.AsSpan(at - 20).StartsWith("PK\x06\x07"u8)) return null;
        var where = BinaryPrimitives.ReadInt64LittleEndian(tail.AsSpan(at - 12));
        if (where < 0 || where > stream.Length - 56) return null;
        var record = new byte[56];
        stream.Position = where;
        stream.ReadExactly(record);
        return record.AsSpan().StartsWith("PK\x06\x06"u8) ? (long)Math.Min(long.MaxValue, BinaryPrimitives.ReadUInt64LittleEndian(record.AsSpan(40))) : null;
    }

    [GeneratedRegex("""<(?:\w+:)?package\b[^>]*\bdistribution\s*=\s*["']1["']""")]
    private static partial Regex DistributionPackage();
}

internal static class Bounded
{
    /// <summary>압축을 푼 크기를 믿지 않고 maxBytes에서 멈춘다.</summary>
    public static byte[] Read(Stream input, int maxBytes)
    {
        using var output = new MemoryStream();
        var buffer = new byte[16 << 10];
        while (output.Length < maxBytes)
        {
            var read = input.Read(buffer, 0, (int)Math.Min(buffer.Length, maxBytes - output.Length));
            if (read == 0) break;
            output.Write(buffer, 0, read);
        }
        return output.ToArray();
    }
}
