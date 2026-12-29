namespace PackTool;

/// <summary>따로 만든 실행 파일들(self-contained)을 한 폴더로 합친다. 앞에 적은 폴더가 이긴다.
/// 셋이 같은 닷넷을 쓰므로 대부분 같은 파일이다. 우리 DLL이 서로 다르면 섞인 것이라 멈춘다.</summary>
static class PublishMerge
{
    /// <returns>내용이 달라 앞의 것을 쓴 파일</returns>
    public static IReadOnlyList<string> Run(string target, IReadOnlyList<string> sources)
    {
        var differ = new List<string>();
        foreach (var source in sources)
            foreach (var file in Directory.EnumerateFiles(source, "*", SearchOption.AllDirectories).Order(StringComparer.Ordinal))
            {
                var rel = Path.GetRelativePath(source, file).Replace('\\', '/');
                if (rel.EndsWith(".pdb", StringComparison.OrdinalIgnoreCase)) continue;
                var to = Path.Combine(target, rel);
                if (!File.Exists(to))
                {
                    Directory.CreateDirectory(Path.GetDirectoryName(to)!);
                    File.Copy(file, to);
                }
                else if (!Same(file, to))
                {
                    if (Path.GetFileName(rel).StartsWith("DocConv.", StringComparison.Ordinal)) throw new PackException($"{rel}이(가) 프로젝트마다 다릅니다. bin·obj를 지우고 다시 만들어 주세요.");
                    differ.Add(rel);
                }
            }
        return differ;
    }

    static bool Same(string a, string b) => new FileInfo(a).Length == new FileInfo(b).Length && File.ReadAllBytes(a).AsSpan().SequenceEqual(File.ReadAllBytes(b));
}
