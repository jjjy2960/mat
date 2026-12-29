namespace DocConv.Pdf;

/// <summary>PDF 안의 이미지마다 종이 위에서 가장 크게 놓인 크기(인치)를 찾는다. 자리를 확실히 알 수 없는 이미지는 뺀다.</summary>
internal sealed class ImageUsage
{
    /// <param name="Pages">그려지는 쪽(0부터)</param>
    public sealed record Place(double Width, double Height, HashSet<int> Pages);

    readonly record struct Matrix(double A, double B, double C, double D)
    {
        public static readonly Matrix Identity = new(1, 0, 0, 1);
        // 이동은 크기와 관계없어 다루지 않는다.
        public Matrix Before(Matrix outer) => new(
            A * outer.A + B * outer.C, A * outer.B + B * outer.D,
            C * outer.A + D * outer.C, C * outer.B + D * outer.D);
    }

    readonly QpdfDocument document;
    readonly Dictionary<(int, int), Place> drawn = [];
    /// <summary>무늬·글꼴·투명 마스크·주석처럼 크기를 따지지 않는 곳에서도 쓰인 이미지</summary>
    readonly HashSet<(int, int)> elsewhere = [];
    readonly HashSet<(int, int)> visited = [];
    int current;

    ImageUsage(QpdfDocument document) => this.document = document;

    /// <summary>객체 번호 → 가장 크게 놓인 크기(인치)와 쪽. PushInherited를 먼저 불러 두어야 한다.</summary>
    public static Dictionary<(int Number, int Generation), Place> Find(QpdfDocument document, CancellationToken ct)
    {
        var usage = new ImageUsage(document);
        for (int i = 0, n = document.PageCount; i < n; i++)
        {
            ct.ThrowIfCancellationRequested();
            usage.current = i;
            using var _ = document.Scope();
            var page = document.Page(i);
            var unit = page["/UserUnit"] is { IsNumber: true, Number: > 0 } u ? u.Number : 1;
            var scale = unit / 72;
            usage.Walk(document.PageContent(page), page["/Resources"], new Matrix(scale, 0, 0, scale), 0);
            usage.MarkResources(page["/Resources"]);
            foreach (var annotation in page["/Annots"].Items) usage.MarkImages(annotation["/AP"], 0);
        }
        foreach (var id in usage.elsewhere) usage.drawn.Remove(id);
        return usage.drawn;
    }

    void Walk(byte[] content, QObj resources, Matrix ctm, int depth)
    {
        var xobjects = resources["/XObject"];
        var stack = new Stack<Matrix>();
        ContentScanner.Scan(content, (op, args) =>
        {
            switch (op)
            {
                case "q": stack.Push(ctm); break;
                case "Q": if (stack.Count > 0) ctm = stack.Pop(); break;
                case "cm" when args.Count >= 6 && args.All(a => a is double):
                    ctm = new Matrix((double)args[0]!, (double)args[1]!, (double)args[2]!, (double)args[3]!).Before(ctm);
                    break;
                case "Do" when args.Count >= 1 && args[^1] is string name: Draw(xobjects[name], resources, ctm, depth); break;
            }
        });
    }

    void Draw(QObj x, QObj resources, Matrix ctm, int depth)
    {
        if (!x.IsStream) return;
        if (x["/Subtype"].Name == "/Image")
        {
            var (w, h) = (Math.Sqrt(ctm.A * ctm.A + ctm.B * ctm.B), Math.Sqrt(ctm.C * ctm.C + ctm.D * ctm.D));
            var before = drawn.GetValueOrDefault(x.Id) ?? new Place(0, 0, []);
            before.Pages.Add(current);
            drawn[x.Id] = before with { Width = Math.Max(before.Width, w), Height = Math.Max(before.Height, h) };
        }
        else if (x["/Subtype"].Name == "/Form")
        {
            if (depth > 12) { MarkImages(x, 0); return; }
            var m = x["/Matrix"];
            if (m.Count == 6) ctm = new Matrix(m[0].Number, m[1].Number, m[2].Number, m[3].Number).Before(ctm);
            if (document.StreamData(x, decode: true) is not { } content) throw new FormatException("읽을 수 없는 양식");
            var own = x["/Resources"];
            Walk(content, own.IsDictionary ? own : resources, ctm, depth + 1);
            if (own.IsDictionary) MarkResources(own);
        }
    }

    /// <summary>무늬, 글꼴(Type3), 투명 마스크 안의 이미지는 건드리지 않게 표시한다.</summary>
    void MarkResources(QObj resources)
    {
        if (resources.IsIndirect && !visited.Add(resources.Id)) return;
        foreach (var key in resources["/Pattern"].Keys) MarkImages(resources["/Pattern"][key], 0);
        foreach (var key in resources["/Font"].Keys)
            if (resources["/Font"][key] is var font && font["/Subtype"].Name == "/Type3") MarkImages(font["/Resources"], 0);
        foreach (var key in resources["/ExtGState"].Keys) MarkImages(resources["/ExtGState"][key]["/SMask"], 0);
    }

    void MarkImages(QObj o, int depth)
    {
        if (depth > 40) throw new FormatException("너무 깊은 구조");
        if (o.IsIndirect && !visited.Add((-o.Id.Number, o.Id.Generation))) return;
        if (o.IsArray) { foreach (var item in o.Items) MarkImages(item, depth + 1); return; }
        if (!o.IsStream && !o.IsDictionary) return;
        if (o.IsStream && o["/Subtype"].Name == "/Image") { elsewhere.Add(o.Id); return; }
        foreach (var key in o.Keys)
            if (key is not ("/Parent" or "/P" or "/OC" or "/StructParent")) MarkImages(o[key], depth + 1);
    }
}
