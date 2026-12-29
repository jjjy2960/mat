using DocConv.Core;

namespace DocConv.Pdf;

/// <summary>
/// 고른 쪽만 새 PDF로 옮긴다. 책갈피·첨부·제목·이전 판은 옮기지 않으므로 뺀 쪽의 흔적이 남지 않는다.
/// 입력 양식과 서명란은 보이는 모습만 남기고 고칠 수 없게 굳힌다.
/// </summary>
internal static class PdfAssembler
{
    /// <param name="stripMetadata">사진 속 촬영 위치 같은 숨은 정보도 지운다.</param>
    public static IReadOnlyList<Issue> Assemble(IReadOnlyList<PdfPageRef> pages, string output, bool stripMetadata = false, CancellationToken ct = default)
    {
        var issues = new List<Issue>();
        if (pages.Count == 0) throw PdfException.NoPages();
        var sources = new Dictionary<(string, string?), QpdfDocument>();
        try
        {
            using var target = QpdfDocument.CreateEmpty();
            var sizes = new List<SizeMm>();
            foreach (var group in pages.GroupBy(p => (Path.GetFullPath(p.Path), p.Password)))
                sources[group.Key] = OpenSource(group.Key.Item1, group.Key.Password, group);

            var layers = new LayerMerger(target);
            var prepared = new HashSet<(QpdfDocument, int)>();
            foreach (var p in pages)
            {
                if (p.Rotate % 90 != 0) throw new ArgumentException("회전은 90도 단위여야 합니다.", nameof(pages));
                var source = sources[(Path.GetFullPath(p.Path), p.Password)];
                using var a = source.Scope();
                using var b = target.Scope();
                var page = source.Page(p.Page);
                if (prepared.Add((source, p.Page))) Prepare(source, page);
                var added = target.AddPage(page);
                layers.Add(source);
                if (p.Rotate % 360 != 0)
                    added.Set("/Rotate", target.NewInt(((added["/Rotate"].Integer + p.Rotate) % 360 + 360) % 360));
            }
            if (stripMetadata) HiddenInfo.Remove(target, issues, ct);
            return OutputFile.Create(output, temporary =>
            {
                target.Write(temporary, sources: [.. sources.Values]);
                Verify(pages, temporary);
                return issues;
            });
        }
        finally { foreach (var source in sources.Values) source.Dispose(); }
    }

    /// <summary>쪽수·크기·글자·모습이 원본 쪽과 같은지 본다. 고장 난 파일을 두 엔진이 다르게 고쳐 읽는 경우를 잡는다.</summary>
    static void Verify(IReadOnlyList<PdfPageRef> pages, string output)
    {
        using var result = PdfiumDocument.Open(output);
        var same = result.PageCount == pages.Count;
        foreach (var group in pages.Select((p, i) => (Page: p, Index: i)).GroupBy(x => (Path.GetFullPath(x.Page.Path), x.Page.Password)))
        {
            using var source = PdfiumDocument.Open(group.Key.Item1, group.Key.Password);
            foreach (var (p, i) in group) same = same && SamePage(source, p, result, i);
        }
        if (!same) throw new PdfException("pdf-verify", "옮긴 쪽이 원본과 달라 저장하지 않았습니다. 만든 프로그램에서 'PDF로 인쇄'한 파일을 넣어 주세요.");
    }

    static bool SamePage(PdfiumDocument source, PdfPageRef p, PdfiumDocument result, int index)
    {
        SizeMm before = source.PageSizeMm(p.Page), after = result.PageSizeMm(index);
        if (p.Rotate % 180 != 0) before = new SizeMm(before.Height, before.Width);
        if (Math.Abs(before.Width - after.Width) > 0.5 || Math.Abs(before.Height - after.Height) > 0.5) return false;
        return p.Rotate % 360 != 0 || source.Text(p.Page) == result.Text(index)
            && PageThumbprint.Matches(PageThumbprint.Of(before, source, p.Page), PageThumbprint.Of(after, result, index), ColorMode.Color);
    }

    static QpdfDocument OpenSource(string path, string? password, IEnumerable<PdfPageRef> pages)
    {
        using (var look = PdfiumDocument.Open(path, password))
        {
            // 새 파일에는 제한이 남지 않으므로 인쇄나 복사만 막은 파일도 옮기지 않는다.
            if (look.HasSecurity && !(look.CanAssemble && look.CanPrint && look.CanCopyText))
                throw new PdfException("restricted", $"'{Path.GetFileName(path)}'은(는) 편집·인쇄·복사가 제한된 PDF라 쪽을 옮길 수 없습니다.");
            foreach (var p in pages)
                if (p.Page < 0 || p.Page >= look.PageCount) throw new PdfException("pdf-page-range", $"'{Path.GetFileName(path)}'에 {p.Page + 1}쪽이 없습니다(전체 {look.PageCount}쪽).");
        }
        var source = QpdfDocument.Open(path, password);
        try { source.PushInherited(); return source; }
        catch { source.Dispose(); throw; }
    }

    /// <summary>메모리에서만 고친다. 원본 파일은 바뀌지 않는다.</summary>
    static void Prepare(QpdfDocument source, QObj page)
    {
        page.Remove("/Thumb", "/Metadata", "/PieceInfo", "/LastModified", "/B", "/AA", "/StructParents", "/Tabs");
        foreach (var annotation in page["/Annots"].Items)
        {
            annotation.Remove("/P", "/StructParent");
            if (annotation["/Subtype"].Name == "/Widget") Harden(source, annotation);
        }
        ResourcePruner.Prune(source, page);
    }

    /// <summary>양식 칸을 모습만 있는 표시로 바꾼다. 그대로 옮기면 다른 쪽의 입력값까지 딸려 온다.</summary>
    static void Harden(QpdfDocument source, QObj widget)
    {
        if (!widget["/AP"].Has("/N") && ShouldBeSeen(widget))
            throw new PdfException("form-no-look", "입력한 값이 화면 모습 없이 저장된 양식 PDF입니다. 만든 프로그램에서 'PDF로 인쇄'한 파일을 넣어 주세요.");
        widget.Remove("/Parent", "/Kids", "/FT", "/T", "/TU", "/TM", "/V", "/DV", "/A", "/AA", "/MK", "/DA", "/DR", "/Q", "/Ff", "/H", "/Opt", "/MaxLen", "/I", "/TI", "/Lock", "/SV", "/RV", "/DS", "/BS");
        widget.Set("/Subtype", source.NewName("/Stamp"));
        // 읽기 전용 64 + 잠금 128 + 내용 잠금 512
        widget.Set("/F", source.NewInt(widget["/F"].Integer | 64 | 128 | 512));
        if (widget["/AP"] is var look && look.IsDictionary) look.Remove("/D", "/R");
    }

    /// <summary>모습이 저장되지 않았는데 화면에는 보여야 하는 칸인지. 안 보이는 전자서명(크기 0)은 아니다.</summary>
    static bool ShouldBeSeen(QObj widget)
    {
        const int invisible = 1 | 2 | 32; // 안 보임, 숨김, 화면에서 숨김
        var r = widget["/Rect"];
        if (r.Count != 4 || r[0].Number == r[2].Number || r[1].Number == r[3].Number || (widget["/F"].Integer & invisible) != 0) return false;
        var look = widget["/MK"];
        return look["/BC"].Count > 0 || look["/BG"].Count > 0 || look.Has("/CA") || HasValue(widget);
    }

    static bool HasValue(QObj field)
    {
        for (var depth = 0; depth < 20 && field.IsDictionary; depth++, field = field["/Parent"])
            if (field["/V"] is var value && !value.IsNull) return value.Name != "/Off" && value.Unparse() is not ("()" or "<>");
        return false;
    }
}
