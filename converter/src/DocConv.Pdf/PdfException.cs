namespace DocConv.Pdf;

/// <summary>PDF 작업 실패. Message는 사용자에게 그대로 보여 줄 수 있는 한국어, Code는 바뀌지 않는 이름.</summary>
public sealed class PdfException(string code, string message, Exception? inner = null) : Exception(message, inner)
{
    public string Code { get; } = code;

    internal static PdfException Damaged() => new("pdf-damaged", "PDF가 손상되어 열 수 없습니다.");
    internal static PdfException NeedsPassword() => new("pdf-password", "여는 암호가 걸린 PDF입니다. 암호를 입력해 주세요.");
    internal static PdfException WrongPassword() => new("pdf-password-wrong", "PDF 암호가 맞지 않습니다.");
    internal static PdfException NoPages() => new("pdf-empty", "PDF에 쪽이 없습니다.");
    internal static PdfException Missing() => new("pdf-missing", "PDF 파일을 찾을 수 없습니다.");
}
