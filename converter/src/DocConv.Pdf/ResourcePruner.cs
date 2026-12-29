namespace DocConv.Pdf;

/// <summary>쪽이 실제로 쓰지 않는 이미지·글꼴을 뺀다. 여러 쪽이 자원 목록을 함께 쓰는 스캔 PDF에서 뺀 쪽의 이미지가 남지 않게 한다.</summary>
internal static class ResourcePruner
{
    public static void Prune(QpdfDocument document, QObj page)
    {
        var resources = page["/Resources"];
        var xobjects = resources["/XObject"];
        if (xobjects.Keys.Count == 0) return;
        var used = new HashSet<string>();
        try
        {
            ContentScanner.Scan(document.PageContent(page), (op, args) => { if (op == "Do" && args.Count > 0 && args[^1] is string name) used.Add(name); });
        }
        catch (FormatException) { return; }
        // 자기 자원 목록이 없는 옛 양식은 쪽의 목록을 빌려 쓰므로 무엇을 쓰는지 알 수 없다.
        if (used.Any(name => xobjects[name] is var x && x["/Subtype"].Name == "/Form" && !x.Has("/Resources"))) return;
        if (xobjects.Keys.TrueForAll(used.Contains)) return;

        var kept = document.NewDictionary();
        foreach (var name in xobjects.Keys.Where(used.Contains)) kept.Set(name, xobjects[name]);
        var own = document.NewDictionary();
        foreach (var key in resources.Keys) own.Set(key, key == "/XObject" ? kept : resources[key]);
        page.Set("/Resources", own);
    }
}
