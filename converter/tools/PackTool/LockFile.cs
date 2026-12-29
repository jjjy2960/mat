using System.Text.RegularExpressions;

namespace PackTool;

sealed record LockItem(string Name, string Version, string File, string Url, string Sha256, bool Optional, string Note);

/// <summary>engine/versions.lock 읽기. [이름] 아래에 "값이름 = 값"을 적는 단순한 형식.</summary>
static partial class LockFile
{
    [GeneratedRegex("^[0-9a-f]{64}$")] private static partial Regex Sha();
    [GeneratedRegex(@"^[A-Za-z0-9][A-Za-z0-9._+-]*$")] private static partial Regex SafeName();

    public static IReadOnlyList<LockItem> Parse(string text)
    {
        var sections = new List<(string Name, Dictionary<string, string> Values)>();
        foreach (var raw in text.Split('\n'))
        {
            var line = raw.Trim();
            if (line.Length == 0 || line[0] == '#') continue;
            if (line[0] == '[' && line[^1] == ']') { sections.Add((line[1..^1].Trim(), [])); continue; }
            var eq = line.IndexOf('=');
            if (eq <= 0 || sections.Count == 0) throw new PackException($"versions.lock: 알 수 없는 줄입니다: {line}");
            var key = line[..eq].Trim();
            if (key is not ("version" or "file" or "url" or "sha256" or "optional" or "note")) throw new PackException($"versions.lock: 모르는 항목입니다: {key}");
            sections[^1].Values[key] = line[(eq + 1)..].Trim();
        }
        return [.. sections.Select(s => Item(s.Name, s.Values))];
    }

    /// <summary>받을 것 고르기. 선택 항목은 이름을 적었을 때만 받는다.</summary>
    public static IReadOnlyList<LockItem> Select(IReadOnlyList<LockItem> items, IReadOnlyList<string> names)
    {
        if (names.Except(items.Select(i => i.Name)).FirstOrDefault() is { } unknown) throw new PackException($"versions.lock에 없는 이름입니다: {unknown}");
        return [.. items.Where(i => names.Count == 0 ? !i.Optional : names.Contains(i.Name))];
    }

    static LockItem Item(string name, Dictionary<string, string> v)
    {
        string Need(string key) => v.TryGetValue(key, out var x) && x.Length > 0 ? x : throw new PackException($"versions.lock [{name}]: {key} 값이 없습니다.");
        var file = Need("file"); var url = Need("url"); var sha = Need("sha256").ToLowerInvariant();
        if (!SafeName().IsMatch(file)) throw new PackException($"versions.lock [{name}]: file 이름이 잘못되었습니다: {file}");
        if (!url.StartsWith("https://", StringComparison.Ordinal)) throw new PackException($"versions.lock [{name}]: url은 https여야 합니다.");
        if (!Sha().IsMatch(sha)) throw new PackException($"versions.lock [{name}]: sha256 값이 잘못되었습니다.");
        return new(name, Need("version"), file, url, sha, v.GetValueOrDefault("optional") == "yes", v.GetValueOrDefault("note") ?? "");
    }
}
