using System.Xml;
using DocConv.Core;

namespace DocConv.Documents.HwpText;

/// <summary>결과에 글자가 빠졌는지 볼 수 있게 HWP 5·HWPX 원본의 글자를 뽑는다.</summary>
public sealed class HwpTextProvider
{
    /// <returns>뽑을 수 없으면(암호·배포용·HWP 3·손상) null</returns>
    public string? TryExtract(DetectedFile source)
    {
        try
        {
            switch (source.Kind)
            {
                case FileKind.Hwp5: return new Hwp5File(CompoundFile.Open(source.Path)).ExtractText();
                case FileKind.Hwpx:
                    using (var file = new HwpxFile(source.Path)) return file.ExtractText();
                default: return null;
            }
        }
        catch (Exception e) when (IsBadFile(e)) { return null; }
    }

    internal static bool IsBadFile(Exception e) =>
        e is IOException or InvalidDataException or UnauthorizedAccessException or XmlException or ArgumentException or OutOfMemoryException;
}

/// <summary>한글로 바꾸기 전에 알아야 할 문서 설정</summary>
internal sealed record HwpTraits(bool Landscape, bool PrintsSeveralPagesPerSheet, bool HasScript)
{
    public static HwpTraits Read(DetectedFile source)
    {
        try
        {
            switch (source.Kind)
            {
                case FileKind.Hwp5:
                    var hwp = new Hwp5File(CompoundFile.Open(source.Path));
                    return new HwpTraits(hwp.HasLandscapePage(), hwp.PrintMethod() >= 4, IsRealScript(hwp.Script()));
                case FileKind.Hwpx:
                    using (var hwpx = new HwpxFile(source.Path))
                        return new HwpTraits(hwpx.HasLandscapePage(), hwpx.PrintMethod() >= 4, IsRealScript(hwpx.Script()));
            }
        }
        catch (Exception e) when (HwpTextProvider.IsBadFile(e)) { } // 손상된 파일은 엔진이 판단한다
        return new HwpTraits(false, false, false);
    }

    /// <summary>한글은 빈 문서에도 기본 틀(변수 두 줄과 빈 함수)을 넣는다. 주석을 빼고 그 밖의 것이 있으면 매크로다.</summary>
    internal static bool IsRealScript(string script)
    {
        var code = System.Text.RegularExpressions.Regex.Replace(script, @"//[^\r\n]*|/\*.*?\*/", "", System.Text.RegularExpressions.RegexOptions.Singleline);
        code = string.Concat(code.Where(c => !char.IsWhiteSpace(c) && c is not ('\0' or '\uFFFF' or '\uFEFF')));
        code = code.Replace("varDocuments=XHwpDocuments;", "").Replace("varDocument=Documents.Active_XHwpDocument;", "");
        code = System.Text.RegularExpressions.Regex.Replace(code, @"function\w+\(\)\{\}", "");
        return code.Length > 0;
    }
}
