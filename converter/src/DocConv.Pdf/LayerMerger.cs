namespace DocConv.Pdf;

/// <summary>도면의 켜고 끄는 층(OCG)을 옮긴다. 빠뜨리면 꺼 둔 층이 모두 나타난다.</summary>
internal sealed class LayerMerger(QpdfDocument target)
{
    readonly HashSet<QpdfDocument> added = [];

    public void Add(QpdfDocument source)
    {
        if (!added.Add(source)) return;
        var properties = source.Root["/OCProperties"];
        if (!properties.IsDictionary) return;
        var all = properties["/OCGs"].Items.ToList();
        var settings = properties["/D"];
        var off = settings["/OFF"].Items.ToList();
        if (settings["/BaseState"].Name == "/OFF")
        {
            var on = settings["/ON"].Items.Select(o => o.Id).ToHashSet();
            off = [.. all.Where(o => !on.Contains(o.Id))];
        }
        var root = target.Root;
        if (!root.Has("/OCProperties"))
        {
            var empty = target.NewDictionary();
            empty.Set("/D", target.NewDictionary());
            root.Set("/OCProperties", empty);
        }
        var merged = target.Root["/OCProperties"];
        Append(merged, "/OCGs", all);
        foreach (var key in (string[])["/Order", "/AS", "/RBGroups", "/Locked"]) Append(merged["/D"], key, settings[key].Items);
        Append(merged["/D"], "/OFF", off);
    }

    void Append(QObj owner, string key, IEnumerable<QObj> items)
    {
        if (!owner.Has(key)) owner.Set(key, target.NewArray());
        var list = owner[key];
        foreach (var item in items) list.Add(Copy(item));
    }

    /// <summary>qpdf는 간접 객체만 다른 문서에서 옮겨 준다. 목록과 사전은 풀어서 옮긴다.</summary>
    QObj Copy(QObj item)
    {
        if (item.IsIndirect) return target.CopyFrom(item);
        if (item.IsArray)
        {
            var array = target.NewArray();
            foreach (var child in item.Items) array.Add(Copy(child));
            return array;
        }
        if (item.IsDictionary)
        {
            var dictionary = target.NewDictionary();
            foreach (var key in item.Keys) dictionary.Set(key, Copy(item[key]));
            return dictionary;
        }
        return target.Parse(item.Unparse());
    }
}
