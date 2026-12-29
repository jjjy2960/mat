using System.Buffers.Binary;
using System.IO.Compression;
using DocConv.Core;
using DocConv.Documents.HwpText;

namespace DocConv.Documents.Office;

/// <summary>엑셀 4.0 매크로 시트가 있는지 본다. 깨져서 읽지 못하면 있다고 본다.</summary>
internal static class ExcelMacroSheets
{
    private const int BoundSheet = 0x0085, FilePass = 0x002F, EndOfFile = 0x000A;

    public static bool Exist(DetectedFile source)
    {
        try
        {
            switch (source.Kind)
            {
                case FileKind.Xls: return InBiff(source.Path);
                // 암호가 걸린 XLSX는 zip이 아니라 안을 볼 수 없다.
                case FileKind.Xlsx when source.Encrypted: return false;
                case FileKind.Xlsx:
                    using (var zip = ZipFile.OpenRead(source.Path))
                        return zip.Entries.Any(e => e.FullName.StartsWith("xl/macrosheets/", StringComparison.OrdinalIgnoreCase));
                default: return false;
            }
        }
        catch (Exception e) when (HwpTextProvider.IsBadFile(e)) { return true; }
    }

    private static bool InBiff(string path)
    {
        var file = CompoundFile.Open(path);
        if ((file.Read("Workbook") ?? file.Read("Book")) is not { } book) return true;
        for (var at = 0; at + 4 <= book.Length;)
        {
            var id = BinaryPrimitives.ReadUInt16LittleEndian(book.AsSpan(at));
            var size = BinaryPrimitives.ReadUInt16LittleEndian(book.AsSpan(at + 2));
            at += 4;
            // 시트 종류: 0 표, 1 매크로, 2 차트, 6 VBA. 암호가 걸린 파일에서는 가려져 있어 알 수 없다(열 때 저절로 돌지는 않는다).
            if (id == FilePass) return false;
            if (id == BoundSheet && at + 6 <= book.Length && book[at + 5] == 1) return true;
            if (id == EndOfFile) return false; // 목록은 첫 묶음에 모두 있다
            at += size;
        }
        return false;
    }
}
