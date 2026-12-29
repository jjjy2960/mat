namespace PackTool;

/// <summary>MSI에서 꺼내는 방법. 리눅스는 msitools+7z, 윈도우는 msi.dll·setupapi.dll.</summary>
interface IMsi
{
    /// <summary>표의 줄들. 첫 칸부터 이름 순서대로.</summary>
    IReadOnlyList<string[]> Rows(string table, params string[] columns);
    /// <summary>안에 든 cab에서 고른 파일만 꺼낸다. 키(File 표의 첫 칸) → 저장할 전체 경로.</summary>
    void Extract(string cabName, IReadOnlyDictionary<string, string> targets);
}

/// <summary>LibreOffice MSI의 표를 읽어 어떤 파일을 어디에 둘지 정한다.
/// 이 MSI에는 이름이 같은 x86·x64·ARM64용 Visual C++ 런타임이 함께 들어 있어, 풀어 놓은 이름만 보고 고르면 틀린다.</summary>
sealed record MsiPlan(IReadOnlyDictionary<string, string> Office, IReadOnlyDictionary<string, string> Runtime)
{
    const string OfficeRoot = "INSTALLLOCATION";

    public static MsiPlan Create(IMsi msi, TrimRules trim)
    {
        var dirs = msi.Rows("Directory", "Directory", "Directory_Parent", "DefaultDir").ToDictionary(r => r[0], r => (Parent: r[1], Name: LongName(r[2])));
        var componentDir = msi.Rows("Component", "Component", "Directory_").ToDictionary(r => r[0], r => r[1]);
        var office = new Dictionary<string, string>(); var runtime = new Dictionary<string, string>();
        foreach (var row in msi.Rows("File", "File", "Component_", "FileName"))
        {
            var (key, name, dir) = (row[0], LongName(row[2]), componentDir[row[1]]);
            if (OfficePath(dirs, dir) is { } folder)
            {
                var path = folder + name;
                if (trim.Keeps(path)) office[key] = path;
            }
            else if (key.Contains("_amd64.", StringComparison.Ordinal)) runtime[key] = name;
        }
        if (!office.ContainsValue("program/soffice.bin")) throw new PackException("LibreOffice MSI에서 soffice.bin을 찾지 못했습니다.");
        if (!runtime.Values.Contains("vcruntime140.dll", StringComparer.OrdinalIgnoreCase)) throw new PackException("LibreOffice MSI에서 x64 Visual C++ 런타임을 찾지 못했습니다.");
        return new(office, runtime);
    }

    static string? OfficePath(Dictionary<string, (string Parent, string Name)> dirs, string dir)
    {
        var path = "";
        while (dir != OfficeRoot)
        {
            if (!dirs.TryGetValue(dir, out var d) || d.Parent.Length == 0 || d.Parent == dir) return null;
            if (d.Name != ".") path = d.Name + "/" + path;
            dir = d.Parent;
        }
        return path;
    }

    /// <summary>"짧은이름|긴 이름"에서 긴 이름. 폴더는 "대상:원본"이면 대상.</summary>
    static string LongName(string s)
    {
        var target = s.Split(':')[0];
        return target[(target.IndexOf('|') + 1)..];
    }
}
