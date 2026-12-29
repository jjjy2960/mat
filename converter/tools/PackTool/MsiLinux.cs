namespace PackTool;

sealed class MsiLinux(string msi, string temp) : IMsi
{
    public IReadOnlyList<string[]> Rows(string table, params string[] columns)
    {
        var lines = Run.Capture("msiinfo", ["export", msi, table]).Split('\n').Select(l => l.TrimEnd('\r').Split('\t')).ToList();
        var index = columns.Select(c => Array.IndexOf(lines[0], c)).ToArray();
        if (index.Contains(-1)) throw new PackException($"MSI의 {table} 표가 예상과 다릅니다.");
        return [.. lines.Skip(3).Where(r => r.Length == lines[0].Length).Select(r => index.Select(i => r[i]).ToArray())];
    }

    public void Extract(string cabName, IReadOnlyDictionary<string, string> targets)
    {
        var cab = Path.Combine(temp, cabName); var raw = Path.Combine(temp, "raw"); var list = Path.Combine(temp, "keys.txt");
        Directory.CreateDirectory(raw);
        Run.ToFile("msiinfo", ["extract", msi, cabName], cab);
        File.WriteAllLines(list, targets.Keys);
        Run.Quiet("7z", ["x", "-y", "-bd", $"-o{raw}", cab, "-scsUTF-8", $"@{list}"]);
        foreach (var (key, to) in targets)
        {
            Directory.CreateDirectory(Path.GetDirectoryName(to)!);
            File.Move(Path.Combine(raw, key), to);
        }
        File.Delete(cab);
    }
}
