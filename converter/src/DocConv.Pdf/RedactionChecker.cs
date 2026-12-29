using DocConv.Core;
using DocConv.Pdf.Coding;
using DocConv.Pdf.Native;

namespace DocConv.Pdf;

/// <summary>
/// 가린 뒤 저장한 PDF에 흔적이 남았는지 파일을 다시 열어 확인한다. 애매하면 남은 것으로 본다.
/// 메시지에는 찾은 글자를 넣지 않는다.
/// </summary>
internal sealed class RedactionChecker(string path)
{
    /// <summary>가장자리에서 떼고 보는 점 수(좌표 반올림 차이)</summary>
    const int Inset = 2;

    readonly List<Issue> issues = [];

    public IReadOnlyList<Issue> Check(IReadOnlyList<RedactedArea> areas)
    {
        try
        {
            var objects = CheckRevisions(File.ReadAllBytes(path));
            using (var structure = QpdfDocument.Open(path)) CheckStructure(structure, objects, areas);
            using var document = PdfiumDocument.Open(path);
            foreach (var area in areas) CheckArea(document, area);
            for (var i = 0; i < document.PageCount; i++)
                if (ResidentNumber.IsIn(document.Text(i))) Add("redact-id-number", $"{i + 1}쪽에 주민등록번호로 보이는 글자가 남아 있습니다.");
        }
        catch (Exception e) when (e is PdfException or IOException or FormatException or UnauthorizedAccessException)
        {
            Add("redact-unreadable", "저장한 PDF를 다시 읽을 수 없어 가려졌는지 확인하지 못했습니다.");
        }
        return issues;
    }

    void Add(string code, string message)
    {
        var issue = new Issue(IssueLevel.Error, code, message);
        if (!issues.Contains(issue)) issues.Add(issue);
    }

    /// <summary>덧붙여 저장한 PDF에는 이전 판이 통째로 남는다. 끝 표시나 같은 번호의 객체가 둘 이상이면 이전 판이 있는 것이다.</summary>
    HashSet<int> CheckRevisions(byte[] bytes)
    {
        const string message = "PDF 안에 고치기 전 내용(이전 판)이 남아 있습니다.";
        var objects = new HashSet<int>();
        int starts = 0, ends = 0;
        var tail = 0;
        ReadOnlySpan<byte> all = bytes;
        for (int p = 0, i; (i = all[p..].IndexOf("startxref"u8)) >= 0; p += i + 9) starts++;
        for (int p = 0, i; (i = all[p..].IndexOf("%%EOF"u8)) >= 0; p += i + 5) { ends++; tail = p + i + 5; }
        for (int p = 0, i; (i = all[p..].IndexOf(" obj"u8)) >= 0; p += i + 4)
            if (ObjectNumber(all[..(p + i)]) is { } number && !objects.Add(number)) Add("redact-revision", message);
        if (starts != 1 || ends != 1) Add("redact-revision", message);
        if (all[tail..].IndexOfAnyExcept("\r\n "u8) >= 0) Add("redact-revision", "PDF 끝에 다른 자료가 붙어 있습니다.");
        return objects;
    }

    /// <summary>"12 0" 다음에 " obj"가 오는 자리에서 12를 읽는다.</summary>
    static int? ObjectNumber(ReadOnlySpan<byte> before)
    {
        var end = before.Length;
        while (end > 0 && char.IsAsciiDigit((char)before[end - 1])) end--;
        if (end == before.Length || end == 0 || before[end - 1] != ' ') return null;
        var stop = --end;
        while (end > 0 && stop - end < 9 && char.IsAsciiDigit((char)before[end - 1])) end--;
        return end == stop ? null : int.Parse(before[end..stop]);
    }

    static readonly Dictionary<string, (string Code, string Message)> Forbidden = new()
    {
        ["/Metadata"] = ("redact-metadata", "문서 정보(메타데이터)가 남아 있습니다."),
        ["/PieceInfo"] = ("redact-metadata", "문서 정보(메타데이터)가 남아 있습니다."),
        ["/EmbeddedFiles"] = ("redact-attachment", "첨부 파일이 남아 있습니다."),
        ["/EmbeddedFile"] = ("redact-attachment", "첨부 파일이 남아 있습니다."),
        ["/EF"] = ("redact-attachment", "첨부 파일이 남아 있습니다."),
        ["/AF"] = ("redact-attachment", "첨부 파일이 남아 있습니다."),
        ["/Outlines"] = ("redact-outline", "책갈피가 남아 있습니다."),
        ["/Thumb"] = ("redact-thumbnail", "고치기 전 모습일 수 있는 작은 미리보기가 남아 있습니다."),
        ["/Annots"] = ("redact-annotation", "메모·링크 같은 주석이 남아 있습니다."),
        ["/AcroForm"] = ("redact-annotation", "입력 양식이 남아 있습니다."),
        ["/StructTreeRoot"] = ("redact-hidden", "화면에 보이지 않는 글자 정보가 남아 있을 수 있습니다."),
        ["/ActualText"] = ("redact-hidden", "화면에 보이지 않는 글자 정보가 남아 있을 수 있습니다."),
        ["/OCProperties"] = ("redact-hidden", "켜고 끄는 층이 남아 있습니다."),
        ["/Alternates"] = ("redact-hidden", "화면에 보이지 않는 다른 이미지가 남아 있습니다."),
        ["/JS"] = ("redact-hidden", "문서 안에 실행 명령이 남아 있습니다."),
        ["/OpenAction"] = ("redact-hidden", "문서 안에 실행 명령이 남아 있습니다."),
        ["/AA"] = ("redact-hidden", "문서 안에 실행 명령이 남아 있습니다."),
    };

    void CheckStructure(QpdfDocument document, HashSet<int> rawObjects, IReadOnlyList<RedactedArea> areas)
    {
        var trailer = document.Trailer;
        if (trailer["/Info"].Keys.Count > 0) Add("redact-metadata", "문서 정보(메타데이터)가 남아 있습니다.");
        if (trailer.Has("/Prev")) Add("redact-revision", "PDF 안에 고치기 전 내용(이전 판)이 남아 있습니다.");

        var reached = new HashSet<int>();
        var waiting = new Stack<QObj>([trailer]);
        while (waiting.TryPop(out var o))
        {
            if (o.IsIndirect && !reached.Add(o.Id.Number)) continue;
            if (o.IsArray) { foreach (var item in o.Items) waiting.Push(item); continue; }
            foreach (var key in o.Keys)
            {
                var value = o[key];
                if (Forbidden.TryGetValue(key, out var found) && !(value.IsArray && value.Count == 0)) Add(found.Code, found.Message);
                waiting.Push(value);
            }
            if (o.IsStream && o["/Subtype"].Name == "/Image") CheckImageData(document, o);
        }
        // 어디서도 쓰지 않는 조각은 화면에 안 보이지만 내용이 그대로 읽힌다.
        var last = (int)Math.Min(trailer["/Size"].Integer, 10_000_000);
        foreach (var id in Enumerable.Range(1, Math.Max(0, last - 1)).Union(rawObjects))
        {
            if (reached.Contains(id)) continue;
            using var _ = document.Scope();
            var orphan = document.ById(id, 0);
            var isPart = orphan["/Type"].Name is "/ObjStm" or "/XRef";
            if (!isPart && (!orphan.IsNull || rawObjects.Contains(id))) { Add("redact-orphan", "화면에 보이지 않는 조각이 PDF 안에 남아 있습니다."); break; }
        }
        foreach (var page in areas.Select(a => a.Page).Distinct().Where(p => p >= 0 && p < document.PageCount))
        {
            document.PushInherited();
            var xobjects = document.Page(page)["/Resources"]["/XObject"];
            foreach (var name in xobjects.Keys)
                if (xobjects[name] is var x && (x.Has("/SMask") || x.Has("/Mask") || x["/ImageMask"].IsTrue))
                    Add("redact-overlay", $"{page + 1}쪽의 가린 자리가 다른 그림으로 덮여 있을 뿐입니다.");
        }
    }

    /// <summary>JPEG 안의 EXIF에는 고치기 전의 작은 미리보기가 들어 있을 수 있다.</summary>
    void CheckImageData(QpdfDocument document, QObj image)
    {
        var filter = image["/Filter"];
        if (filter.Name != "/DCTDecode" && !(filter.Count == 1 && filter[0].Name == "/DCTDecode")) return;
        var data = document.StreamData(image, decode: false);
        if (data == null || JpegFile.Parse(data) is not { CanEmbed: true } jpeg || jpeg.WithoutMetadata().Length < data.Length - 2)
            Add("redact-metadata", "이미지 안에 촬영 정보나 작은 미리보기가 남아 있습니다.");
    }

    void CheckArea(PdfiumDocument document, RedactedArea redacted)
    {
        var page = redacted.Page;
        var where = $"{page + 1}쪽의 가린 자리";
        double x0 = Math.Max(0, redacted.Area.X), y0 = Math.Max(0, redacted.Area.Y);
        double x1 = Math.Min(1, redacted.Area.X + redacted.Area.Width), y1 = Math.Min(1, redacted.Area.Y + redacted.Area.Height);
        if (page < 0 || page >= document.PageCount || !(x1 > x0 && y1 > y0)) { Add("redact-area", "가린 자리를 확인할 수 없습니다."); return; }

        // 크기가 0인 상자(점, 빈칸)도 안에 있으면 걸리게 한다.
        bool Touches(RectD b) => b.X < x1 && b.X + b.Width > x0 && b.Y < y1 && b.Y + b.Height > y0 || b.X >= x0 && b.X <= x1 && b.Y >= y0 && b.Y <= y1;
        if (document.CharBoxes(page).Any(c => c.Char > 32 && Touches(c.Box))) Add("redact-text", $"{where}에 글자가 남아 있습니다.");

        var objects = document.Objects(page).Where(o => Touches(o.Box)).ToList();
        if (objects.Count > 1 || objects.Any(o => o.Type != Pdfium.ObjectImage)) Add("redact-overlay", $"{where}가 다른 그림으로 덮여 있을 뿐입니다.");

        var (w, h) = NativeSize(document, page, objects.Where(o => o.Type == Pdfium.ObjectImage).Select(o => (o.Width, o.Height)).FirstOrDefault());
        int left = (int)Math.Ceiling(x0 * w), top = (int)Math.Ceiling(y0 * h), right = (int)Math.Floor(x1 * w), bottom = (int)Math.Floor(y1 * h);
        // 아주 작은 자리는 가장자리를 떼면 볼 것이 없어진다.
        var inset = Math.Min(right - left, bottom - top) > Inset * 4 ? Inset : 0;
        left += inset; top += inset; right -= inset; bottom -= inset;
        if (right <= left || bottom <= top) { Add("redact-area", $"{where}가 너무 작아 확인할 수 없습니다."); return; }
        if (!FillChecker.IsSolid(document.RenderRegion(page, w, h, left, top, right - left, bottom - top), right - left, bottom - top, inset))
            Add("redact-stroke", $"{where}에 글씨나 선의 흔적이 남아 있습니다.");
    }

    /// <summary>쪽 이미지의 원래 화소 수로 그려야 줄이면서 흔적이 뭉개지지 않는다.</summary>
    static (int, int) NativeSize(PdfiumDocument document, int page, (int Width, int Height) image)
    {
        var (w, h) = document.PageSize(page);
        if (image.Width <= 0 || image.Height <= 0) return ((int)Math.Ceiling(w * 300 / 72), (int)Math.Ceiling(h * 300 / 72));
        var turned = image.Width > image.Height != w > h;
        return turned ? (image.Height, image.Width) : (image.Width, image.Height);
    }
}
