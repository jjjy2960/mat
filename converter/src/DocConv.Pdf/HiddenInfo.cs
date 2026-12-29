using DocConv.Core;
using DocConv.Pdf.Coding;

namespace DocConv.Pdf;

/// <summary>
/// PDF에서 만든이·제목·촬영 위치 같은 숨은 정보를 지운다. 사진은 다시 압축하지 않는다.
/// 첨부 파일은 숨은 정보가 아니라 내용이므로 그대로 둔다.
/// </summary>
internal static class HiddenInfo
{
    /// <summary>지울 것이 있으면 지운 사본을 output에 쓰고 true. 지울 것이 없거나 지울 수 없으면 false이고, output은 쓸 수 없다.</summary>
    public static bool TryRemove(string input, string output, List<Issue> issues, CancellationToken ct)
    {
        try
        {
            using var original = PdfiumDocument.Open(input);
            if (original.HasSecurity) return Keep(issues, IssueLevel.Info, "암호나 제한이 걸린 PDF라 지우지 않아");
            bool repaired;
            using (var document = QpdfDocument.Open(input))
            {
                if (original.IsSigned || document.Root["/Perms"].Keys.Count > 0) return Keep(issues, IssueLevel.Info, "전자서명이 깨지지 않도록 지우지 않아");
                // 고쳐 저장한 PDF에는 예전 내용이 뒤에 남아 있다. 다시 쓰면 빠진다.
                if (!Remove(document, issues, ct) && !HasOldRevision(input)) return false;
                document.Write(output, objectStreams: false);
                repaired = document.HasWarnings;
            }
            using var result = PdfiumDocument.Open(output);
            // 고장 난 파일은 qpdf가 다르게 고쳐 읽었을 수 있어 모습까지 견준다.
            if (repaired ? PdfComparer.ChangedPages(original, result, ct) is { Count: 0 } : original.PageCount == result.PageCount) return true;
        }
        catch (PdfException e) when (e.Code == "pdf-password") { return Keep(issues, IssueLevel.Info, "암호나 제한이 걸린 PDF라 지우지 않아"); }
        catch (PdfException) { }
        return Keep(issues, IssueLevel.Warning, "PDF를 안전하게 고칠 수 없어");
    }

    static bool HasOldRevision(string path)
    {
        ReadOnlySpan<byte> data = File.ReadAllBytes(path);
        var first = data.IndexOf("startxref"u8);
        return first >= 0 && data[(first + 9)..].IndexOf("startxref"u8) >= 0;
    }

    static bool Keep(List<Issue> issues, IssueLevel level, string why)
    {
        issues.Add(new(level, "metadata-kept", $"{why} 만든이나 촬영 위치 같은 숨은 정보가 남아 있을 수 있습니다."));
        return false;
    }

    /// <summary>연 문서에서 지운다. 바뀐 것이 있으면 true. 남긴 것은 issues에 적는다.</summary>
    public static bool Remove(QpdfDocument document, List<Issue> issues, CancellationToken ct)
    {
        using var all = document.Scope();
        QObj trailer = document.Trailer, root = document.Root;
        var catalog = root.Id;
        var archive = PdfShrinker.IsArchive(document, root);
        var removed = trailer.Has("/Info");
        var photoKept = false;
        trailer.Remove("/Info");
        var seen = new HashSet<(int, int)>();
        var waiting = new Stack<(int Number, int Generation)>();
        Visit(trailer);
        while (waiting.TryPop(out var id))
        {
            ct.ThrowIfCancellationRequested();
            using var one = document.Scope();
            Visit(document.ById(id.Number, id.Generation));
        }
        // PDF/A는 이 정보가 없으면 규격에 어긋난다.
        if (archive) Keep(issues, IssueLevel.Info, "장기 보존용(PDF/A) 파일의 문서 정보는 지우지 않아");
        if (photoKept) Keep(issues, IssueLevel.Info, "PDF 안의 일부 사진은 고칠 수 없는 방식이라");
        return removed;

        void Visit(QObj o)
        {
            if (o.IsArray) { foreach (var item in o.Items) Next(item); return; }
            if (!o.IsDictionary && !o.IsStream) return;
            if (o["/Metadata"] is { IsStream: true } xmp && (xmp["/Type"].Name == "/Metadata" || xmp["/Subtype"].Name == "/XML") && !(archive && o.Id == catalog))
            {
                o.Remove("/Metadata");
                removed = true;
            }
            if (o.Has("/PieceInfo")) { o.Remove("/PieceInfo"); removed = true; }
            if (o.IsStream && o["/Subtype"].Name == "/Image") CleanPhoto(o);
            foreach (var key in o.Keys) Next(o[key]);
        }

        void Next(QObj o)
        {
            if (!o.IsIndirect) Visit(o);
            else if (seen.Add(o.Id)) waiting.Push(o.Id);
        }

        void CleanPhoto(QObj image)
        {
            var filter = image["/Filter"];
            var last = (filter.IsArray && filter.Count > 0 ? filter[filter.Count - 1] : filter).Name;
            if (last == "/JPXDecode") photoKept |= document.StreamData(image, decode: false) is not { } wavelet || wavelet.AsSpan().IndexOf("uuid"u8) >= 0 || wavelet.AsSpan().IndexOf("xml "u8) >= 0;
            if (last is not ("/DCTDecode" or "/DCT")) return;
            if (filter.Count > 1) { photoKept = true; return; }
            if (document.StreamData(image, decode: false) is not { } raw) { photoKept = true; return; }
            if (JpegFile.Parse(raw) is not { CanEmbed: true } jpeg) { photoKept |= raw.AsSpan().IndexOf("Exif\0\0"u8) >= 0 || raw.AsSpan().IndexOf("ns.adobe.com/xap"u8) >= 0; return; }
            if (!jpeg.HasMetadata) return;
            document.ReplaceStream(image, jpeg.WithoutMetadata(), filter, image["/DecodeParms"]);
            removed = true;
        }
    }
}
