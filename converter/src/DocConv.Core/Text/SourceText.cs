namespace DocConv.Core;

/// <param name="Text">본문 글자. 숨은 설명·메모처럼 인쇄되지 않는 것은 뺀다.</param>
/// <param name="PageCount">파일에 적힌 쪽수. 없거나 믿을 수 없으면 null.</param>
public sealed record SourceText(string Text, int? PageCount);

/// <summary>결과 검사에 쓸 원본 글자를 뽑는다. 뽑을 수 없는 형식이면 null. 예외를 던지지 않는다.</summary>
public interface ISourceTextProvider
{
    SourceText? Read(DetectedFile file);
}

/// <summary>
/// 내장 글자 추출: HWP5, HWPX, DOCX, PPTX, ODT, TXT.
/// 표 계산 문서는 칸에서 잘리거나 ###로 나와 원본 글자와 견줄 수 없으므로 다루지 않는다.
/// </summary>
public sealed class SourceTextReader : ISourceTextProvider
{
    public SourceText? Read(DetectedFile file)
    {
        if (file.RefusalReason is not null || file.Encrypted) return null;
        try
        {
            return file.Kind switch
            {
                FileKind.Txt => TextEncoding.ReadAllText(file.Path) is { } text ? new(text, null) : null,
                FileKind.Hwp5 => Hwp5Text.Read(file.Path),
                FileKind.Hwpx or FileKind.Docx or FileKind.Pptx or FileKind.Odt => PackageText.Read(file.Path, file.Kind),
                _ => null,
            };
        }
        catch (Exception e) when (e is IOException or InvalidDataException or UnauthorizedAccessException or System.Xml.XmlException or NotSupportedException or ArgumentException or FormatException)
        {
            return null;
        }
    }
}
