namespace PackTool;

sealed record PeProblem(string File, string Message);

/// <summary>설치할 폴더의 실행 파일이 모두 x64이고, 필요한 DLL이 옆이나 윈도우에 있는지 본다.</summary>
static class PeCheck
{
    static readonly string[] Extensions = [".dll", ".exe", ".bin", ".com", ".pyd"];

    public static IReadOnlyList<PeProblem> Run(string root, ISet<string> system, IEnumerable<string>? allowX86 = null)
    {
        var x86 = (allowX86 ?? []).Select(TrimRules.Glob).ToList();
        var problems = new List<PeProblem>();
        foreach (var path in Files(root, SearchOption.AllDirectories))
        {
            if (PeFile.Read(path) is not { } pe) continue;
            var rel = Path.GetRelativePath(root, path).Replace('\\', '/');
            if (pe.Machine is not ("x64" or "any") && !(pe.Machine == "x86" && x86.Any(g => g.IsMatch(rel))))
                problems.Add(new(rel, $"x64가 아닙니다 ({pe.Machine})"));
            var folder = Path.GetDirectoryName(path)!;
            // 자바는 bin/server/jvm.dll을 먼저 불러온 뒤 bin의 DLL을 쓰므로 윗폴더와 server 폴더에서도 찾는다
            string[] places = [folder, .. folder.Length > root.Length ? [Path.GetDirectoryName(folder)!] : (string[])[], Path.Combine(folder, "server")];
            var near = places.Where(Directory.Exists).SelectMany(Names).ToHashSet(StringComparer.OrdinalIgnoreCase);
            foreach (var dll in pe.Imports.Where(d => !near.Contains(d) && !IsSystem(d, system)))
                problems.Add(new(rel, $"필요한 {dll}이(가) 없습니다"));
        }
        return problems;
    }

    /// <summary>target 폴더의 실행 파일이 찾는 DLL이 source에 있으면 옮겨 온다(Visual C++ 런타임).</summary>
    public static IReadOnlyList<string> Fill(string target, string source)
    {
        var available = Directory.EnumerateFiles(source, "*.dll").ToDictionary(f => Path.GetFileName(f), StringComparer.OrdinalIgnoreCase);
        var added = new List<string>();
        var queue = new Queue<string>(Files(target, SearchOption.TopDirectoryOnly));
        var present = Names(target).ToHashSet(StringComparer.OrdinalIgnoreCase);
        while (queue.TryDequeue(out var path))
            foreach (var dll in PeFile.Read(path) is { } pe ? pe.Imports.Concat(pe.DelayImports) : [])
                if (!present.Contains(dll) && available.TryGetValue(dll, out var from))
                {
                    var to = Path.Combine(target, Path.GetFileName(from));
                    File.Copy(from, to);
                    present.Add(dll); added.Add(Path.GetFileName(from)); queue.Enqueue(to);
                }
        return added;
    }

    static bool IsSystem(string dll, ISet<string> system) =>
        system.Contains(dll) || dll.StartsWith("api-ms-win-", StringComparison.OrdinalIgnoreCase) || dll.StartsWith("ext-ms-win-", StringComparison.OrdinalIgnoreCase);

    static IEnumerable<string> Files(string root, SearchOption o) => Directory.EnumerateFiles(root, "*", o)
        .Where(f => Extensions.Contains(Path.GetExtension(f).ToLowerInvariant())).Order(StringComparer.Ordinal).ToList();

    static IEnumerable<string> Names(string folder) => Directory.EnumerateFiles(folder).Select(f => Path.GetFileName(f));
}
