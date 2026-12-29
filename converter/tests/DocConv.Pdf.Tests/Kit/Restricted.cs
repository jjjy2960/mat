using DocConv.Pdf.Native;

namespace DocConv.Pdf.Tests.Kit;

internal static class Restricted
{
    /// <summary>암호 없이 열리지만 인쇄·복사·편집이 모두 금지된 PDF를 만든다. 소유자 암호는 owner.</summary>
    public static unsafe void Save(string input, string output, bool allowPrint = false, bool allowCopy = false, bool allowAssemble = false)
    {
        using var document = QpdfDocument.Open(input);
        document.Check(Qpdf.qpdf_init_write(document.Handle, output));
        fixed (byte* user = (byte[])[0])
        fixed (byte* owner = "owner\0"u8)
            Qpdf.qpdf_set_r6_encryption_parameters2(document.Handle, user, owner, 1, allowCopy ? 1 : 0, allowAssemble ? 1 : 0, 0, 0, 0, allowPrint ? 0 : 2, 1);
        document.Check(Qpdf.qpdf_write(document.Handle));
    }
}
