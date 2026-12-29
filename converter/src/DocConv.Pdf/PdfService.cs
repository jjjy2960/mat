using DocConv.Core;

namespace DocConv.Pdf;

/// <summary>PDF 읽기·쓰기. 쪽 번호는 모두 0부터다. 실패하면 한국어 메시지가 든 <see cref="PdfException"/>을 던진다.</summary>
/// <param name="images">PDF에 넣을 JPEG을 만들 때 쓴다.</param>
public sealed class PdfService(IImageService images) : IPdfService
{
    /// <summary>
    /// 여는 암호가 걸렸는데 암호를 주지 않으면 쪽수 0, Encrypted=true로 답한다. 준 암호가 틀리면 예외.
    /// Encrypted는 여는 암호가 있다는 뜻이다(편집 제한만 있는 PDF는 false).
    /// </summary>
    public PdfInfo GetInfo(string path, string? password = null)
    {
        PdfiumDocument document;
        try { document = PdfiumDocument.Open(path, password); }
        catch (PdfException e) when (e.Code == "pdf-password") { return new PdfInfo(0, [], true, false, false); }
        using (document)
        {
            var pages = Enumerable.Range(0, document.PageCount);
            return new PdfInfo(document.PageCount, [.. pages.Select(document.PageSizeMm)],
                document.HasSecurity && !string.IsNullOrEmpty(password) && !OpensWithoutPassword(path),
                document.IsSigned, pages.Any(document.HasText)) { CanPrint = document.CanPrint, CanCopyText = document.CanCopyText };
        }
    }

    static bool OpensWithoutPassword(string path)
    {
        try { using var _ = PdfiumDocument.Open(path); return true; }
        catch (PdfException) { return false; }
    }

    public RasterImage RenderPage(string path, int page, double dpi, string? password = null)
    {
        using var document = PdfiumDocument.Open(path, password);
        return document.Render(page, dpi);
    }

    public string ExtractText(string path, int page, string? password = null)
    {
        using var document = PdfiumDocument.Open(path, password);
        return document.Text(page);
    }

    public void Assemble(IReadOnlyList<PdfPageRef> pages, string output) => PdfAssembler.Assemble(pages, output);

    public IReadOnlyList<Issue> Shrink(string input, string output, ConvertOptions options, CancellationToken ct) =>
        new PdfShrinker(images, options, ct).Shrink(input, output);

    public IReadOnlyList<Issue> WriteImages(IEnumerable<PdfImagePage> pages, string output, ConvertOptions options, CancellationToken ct) =>
        new ImagePdfBuilder(images, options).Build(pages, output, ct);

    public void SetPassword(string input, string output, string userPassword)
    {
        var password = Passwords.ForNewFile(userPassword);
        int pages;
        using (var document = PdfiumDocument.Open(input))
        {
            if (document.HasSecurity) throw new PdfException("restricted", "이미 암호나 편집 제한이 있는 PDF라 암호를 새로 걸 수 없습니다.");
            if (document.IsSigned) throw new PdfException("signed", "전자서명이 있는 PDF에 암호를 걸면 서명이 깨집니다. 원본을 그대로 쓰세요.");
            pages = document.PageCount;
        }
        OutputFile.Create(output, temporary =>
        {
            using (var document = QpdfDocument.Open(input)) document.Write(temporary, userPassword: password);
            using var check = PdfiumDocument.Open(temporary, userPassword);
            if (check.PageCount != pages || OpensWithoutPassword(temporary)) throw new PdfException("pdf-verify", "암호가 제대로 걸리지 않아 저장하지 않았습니다.");
            return true;
        });
    }

    public IReadOnlyList<Issue> RemoveHiddenInfo(string input, string output, CancellationToken ct) => OutputFile.Create(output, temporary =>
    {
        var issues = new List<Issue>();
        if (!HiddenInfo.TryRemove(input, temporary, issues, ct)) File.Copy(input, temporary, overwrite: true);
        return issues;
    });

    public IReadOnlyList<Issue> CheckRedaction(string output, IReadOnlyList<RedactedArea> areas) => new RedactionChecker(output).Check(areas);
}
