using System.Text;
using System.Text.RegularExpressions;

namespace PackTool;

/// <summary>"- 지울 것", "+ 남길 것" 목록. 마지막에 맞은 줄이 이긴다. *는 폴더를 넘지 않고 **는 넘는다.</summary>
sealed class TrimRules
{
    readonly List<(bool Keep, Regex Pattern)> rules = [];

    public static TrimRules Parse(string text)
    {
        var r = new TrimRules();
        foreach (var raw in text.Split('\n'))
        {
            var line = raw.Trim();
            if (line.Length == 0 || line[0] == '#') continue;
            if (line.Length < 3 || line[0] is not ('+' or '-') || line[1] != ' ') throw new PackException($"trim.list: 알 수 없는 줄입니다: {line}");
            r.rules.Add((line[0] == '+', Glob(line[2..].Trim())));
        }
        return r;
    }

    public bool Keeps(string relativePath)
    {
        var p = relativePath.Replace('\\', '/');
        for (var i = rules.Count - 1; i >= 0; i--)
            if (rules[i].Pattern.IsMatch(p)) return rules[i].Keep;
        return true;
    }

    /// <returns>지운 파일 수</returns>
    public int Apply(string root)
    {
        var n = 0;
        foreach (var f in Directory.EnumerateFiles(root, "*", SearchOption.AllDirectories).ToList())
            if (!Keeps(Path.GetRelativePath(root, f))) { File.Delete(f); n++; }
        foreach (var d in Directory.EnumerateDirectories(root, "*", SearchOption.AllDirectories).OrderByDescending(d => d.Length).ToList())
            if (!Directory.EnumerateFileSystemEntries(d).Any()) Directory.Delete(d);
        return n;
    }

    public static Regex Glob(string glob)
    {
        var s = new StringBuilder("^");
        for (var i = 0; i < glob.Length; i++)
        {
            var c = glob[i];
            if (c == '*' && i + 1 < glob.Length && glob[i + 1] == '*') { s.Append(".*"); i++; }
            else s.Append(c switch { '*' => "[^/]*", '?' => "[^/]", '{' => "(?:", '}' => ")", ',' => "|", _ => Regex.Escape(c.ToString()) });
        }
        return new Regex(s.Append('$').ToString(), RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
    }
}
