using System.Buffers.Binary;

namespace DocConv.Core;

/// <summary>OLE 복합 파일이 한글인지 옛 오피스인지 안의 스트림으로 가린다.</summary>
internal static class OleDetector
{
    public static Detection Detect(Stream stream, string extension)
    {
        var file = CompoundFile.TryOpen(stream);
        if (file is null) return Detection.Unknown(Reasons.Damaged);

        if (IsHwp5Header(file.Read("FileHeader", 256), out var flags)) return Hwp5(flags);
        if (file.HasStream("EncryptedPackage")) return EncryptedOoxml(file, extension);
        var signed = file.Find("_signatures") is not null || file.Find("_xmlsignatures") is not null;
        if (file.HasStream("WordDocument")) return Office(FileKind.Doc, WordEncrypted(file), signed);
        if (file.HasStream("PowerPoint Document")) return Office(FileKind.Ppt, PowerPointEncrypted(file), signed);
        if (file.HasStream("Workbook") || file.HasStream("Book")) return Office(FileKind.Xls, ExcelEncrypted(file), signed);
        if (file.HasStream("__properties_version1.0")) return Detection.Unknown(Reasons.Mail);
        if (file.HasStream("VisioDocument")) return Detection.Unknown("비지오 문서는 바꾸지 못합니다. 비지오에서 PDF로 저장한 뒤 넣어 주세요.");
        // 문서 확장자인데 본문 스트림이 없으면 받다가 잘린 파일이다.
        return Detection.Unknown(extension is "hwp" or "doc" or "xls" or "ppt" ? Reasons.Damaged : Reasons.Unknown);
    }

    internal static bool IsHwp5Header(ReadOnlySpan<byte> header, out uint flags)
    {
        flags = 0;
        if (header.Length < 40 || !header.StartsWith("HWP Document File"u8)) return false;
        flags = BinaryPrimitives.ReadUInt32LittleEndian(header[36..]);
        return true;
    }

    private static Detection Hwp5(uint flags)
    {
        bool Bit(int n) => (flags >> n & 1) != 0;
        var password = Bit(1);
        var distribution = Bit(2);
        var drm = Bit(4) || Bit(10);
        var certificate = Bit(8);
        return new(FileKind.Hwp5)
        {
            Encrypted = password || drm || certificate,
            Distribution = distribution,
            Signed = Bit(7),
            Reason = drm ? Reasons.Drm
                : certificate ? Reasons.HwpCertificate
                : password ? Reasons.HwpPassword
                : distribution ? Reasons.HwpDistribution
                : null,
        };
    }

    private static Detection EncryptedOoxml(CompoundFile file, string extension)
    {
        // 권한 관리(IRM)는 암호가 아니라 회사 계정으로만 열린다.
        if (file.Entries.Any(e => e.Path.Contains("DRMEncryptedTransform", StringComparison.OrdinalIgnoreCase))) return new(FileKind.Drm) { Encrypted = true };
        var kind = KindInfo.Extensions(FileKind.Xlsx).Contains(extension) ? FileKind.Xlsx
            : KindInfo.Extensions(FileKind.Pptx).Contains(extension) ? FileKind.Pptx
            : FileKind.Docx;
        return new(kind) { Encrypted = true, Reason = Reasons.OfficePassword };
    }

    private static Detection Office(FileKind kind, bool encrypted, bool signed) =>
        new(kind) { Encrypted = encrypted, Signed = signed, Reason = encrypted ? Reasons.OfficePassword : null };

    // FIB의 fEncrypted 비트([MS-DOC] FibBase)
    private static bool WordEncrypted(CompoundFile file)
    {
        var fib = file.Read("WordDocument", 32);
        return fib.Length >= 12 && (fib[11] & 0x01) != 0;
    }

    // CurrentUserAtom.headerToken([MS-PPT])
    private static bool PowerPointEncrypted(CompoundFile file)
    {
        var user = file.Read("Current User", 32);
        return user.Length >= 16 && BinaryPrimitives.ReadUInt32LittleEndian(user.AsSpan(12)) == 0xF3D1C4DF;
    }

    // BOF 바로 뒤쪽에 FILEPASS 레코드(0x2F)가 있으면 암호 문서([MS-XLS])
    private static bool ExcelEncrypted(CompoundFile file)
    {
        var book = file.HasStream("Workbook") ? file.Read("Workbook", 8192) : file.Read("Book", 8192);
        for (var at = 0; at + 4 <= book.Length;)
        {
            var type = BinaryPrimitives.ReadUInt16LittleEndian(book.AsSpan(at));
            if (type == 0x2F) return true;
            if (type == 0x0A) return false;
            at += 4 + BinaryPrimitives.ReadUInt16LittleEndian(book.AsSpan(at + 2));
        }
        return false;
    }
}
