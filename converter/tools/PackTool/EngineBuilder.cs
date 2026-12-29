using System.IO.Compression;
using System.Text.Json;

namespace PackTool;

/// <summary>engine/cache의 파일로 engine/out을 만든다. 리눅스와 윈도우가 같은 순서를 쓴다.
/// 끝까지 되고 검사를 통과해야 out으로 이름을 바꾼다.</summary>
sealed class EngineBuilder(string engineDir, string cache, string output, TextWriter log)
{
    /// <summary>H2Orestart에 필요한 자바 모듈</summary>
    const string JavaModules = "java.base,java.desktop,java.logging,jdk.crypto.mscapi";

    readonly IReadOnlyList<LockItem> items = LockFile.Parse(File.ReadAllText(Path.Combine(engineDir, "versions.lock")));
    readonly string stage = output + ".building";
    readonly string temp = output + ".temp";
    string Office => Path.Combine(stage, "libreoffice");
    /// <summary>x64 Visual C++ 런타임 모음. 설치 파일을 만들 때 프로그램 폴더를 채우는 데도 쓴다(그대로 설치하지는 않는다).</summary>
    string Runtime => Path.Combine(stage, "vcruntime");

    public void Build()
    {
        Clean();
        Directory.CreateDirectory(stage); Directory.CreateDirectory(temp);
        try
        {
            Step("LibreOffice 꺼내기", ExtractOffice);
            Step("자바 실행 환경 만들기", BuildJre);
            Step("H2Orestart 넣기", AddH2Orestart);
            Step("글꼴 만들기", BuildFonts);
            Step("qpdf 꺼내기", ExtractQpdf);
            Step("rhwp 넣기", ExtractRhwp);
            Step("설정과 목록 쓰기", WriteSettings);
            Step("DLL 검사", Check);
            if (Directory.Exists(output)) Directory.Delete(output, true);
            Directory.Move(stage, output);
        }
        finally { Clean(); }
        log.WriteLine($"완성: {output} ({Size(output) / 1_000_000} MB)");
    }

    string Cached(string name)
    {
        var item = items.Single(i => i.Name == name); var path = Path.Combine(cache, item.File);
        if (!File.Exists(path)) throw new PackException($"{path}이(가) 없습니다. 먼저 fetch를 실행해 주세요.");
        if (Fetcher.HashAsync(path).Result != item.Sha256) throw new PackException($"{path}의 SHA-256이 versions.lock과 다릅니다.");
        return path;
    }

    void ExtractOffice()
    {
        var path = Cached("libreoffice");
        IMsi msi = OperatingSystem.IsWindows() ? new MsiWindows(path, temp) : new MsiLinux(path, temp);
        var plan = MsiPlan.Create(msi, TrimRules.Parse(File.ReadAllText(Path.Combine(engineDir, "trim.list"))));
        var targets = plan.Office.ToDictionary(p => p.Key, p => Path.Combine(Office, p.Value));
        foreach (var (key, name) in plan.Runtime) targets[key] = Path.Combine(Runtime, name);
        msi.Extract("libreoffice1.cab", targets);
        var added = PeCheck.Fill(Path.Combine(Office, "program"), Runtime);
        log.WriteLine($"  파일 {plan.Office.Count}개, Visual C++ 런타임: {string.Join(", ", added)}");
    }

    void BuildJre()
    {
        var jdk = Path.Combine(temp, "jdk");
        using (var zip = ZipFile.OpenRead(Cached("openjdk")))
            foreach (var e in zip.Entries.Where(e => e.Name.Length > 0))
            {
                var rel = e.FullName[(e.FullName.IndexOf('/') + 1)..];
                // 리눅스에서는 jlink를 이 PC 것으로 쓰므로 jmods만 있으면 된다
                if (!OperatingSystem.IsWindows() && !rel.StartsWith("jmods/", StringComparison.Ordinal)) continue;
                var to = Inside(jdk, rel);
                Directory.CreateDirectory(Path.GetDirectoryName(to)!);
                e.ExtractToFile(to);
            }
        var jlink = OperatingSystem.IsWindows() ? Path.Combine(jdk, "bin", "jlink.exe") : "jlink";
        // 설치 파일이 다시 압축하므로 여기서는 압축하지 않는다
        Run.Quiet(jlink, ["--module-path", Path.Combine(jdk, "jmods"), "--add-modules", JavaModules, "--strip-debug", "--no-header-files", "--no-man-pages", "--compress=zip-0", "--output", Path.Combine(stage, "jre")]);
        if (!File.Exists(Path.Combine(stage, "jre", "bin", "server", "jvm.dll"))) throw new PackException("자바 실행 환경에 jvm.dll이 없습니다.");
        Directory.Delete(jdk, true);
    }

    /// <summary>GPLv3라 같은 판의 소스를 함께 넣는다.</summary>
    void AddH2Orestart()
    {
        ZipFile.ExtractToDirectory(Cached("h2orestart"), Path.Combine(Office, "share", "extensions", "H2Orestart"));
        var source = Cached("h2orestart-src");
        var folder = Path.Combine(stage, "sources");
        Directory.CreateDirectory(folder);
        File.Copy(source, Path.Combine(folder, Path.GetFileName(source)));
    }

    void BuildFonts()
    {
        var venv = Path.Combine(cache, "venv-" + (OperatingSystem.IsWindows() ? "win" : "linux"));
        var python = OperatingSystem.IsWindows() ? Path.Combine(venv, "Scripts", "python.exe") : Path.Combine(venv, "bin", "python");
        var fonts = Path.Combine(engineDir, "fonts");
        if (!File.Exists(python)) Run.Quiet(Environment.GetEnvironmentVariable("PYTHON") ?? (OperatingSystem.IsWindows() ? "python" : "python3"), ["-m", "venv", venv]);
        Run.Quiet(python, ["-m", "pip", "install", "-q", "--disable-pip-version-check", "--only-binary", ":all:", "--require-hashes", "-r", Path.Combine(fonts, "requirements.txt")]);
        var target = Path.Combine(stage, "fonts");
        Directory.CreateDirectory(target);
        log.Write(Run.Capture(python, ["-I", "-X", "utf8", Path.Combine(fonts, "build_fonts.py"), target, Cached("fonts-nanum"), Cached("font-batang"), Cached("font-dotum"), Cached("font-gulim"), Cached("font-gungsuh")]));
        // LibreOffice는 자기 폴더의 글꼴만 따로 읽는다. 설치 파일에는 한 번만 들어간다(setup.iss).
        var own = Path.Combine(Office, "share", "fonts", "truetype");
        Directory.CreateDirectory(own);
        foreach (var f in Directory.EnumerateFiles(target)) File.Copy(f, Path.Combine(own, Path.GetFileName(f)));
    }

    void ExtractQpdf()
    {
        using var zip = ZipFile.OpenRead(Cached("pikepdf"));
        var dll = zip.Entries.Single(e => e.FullName.StartsWith("pikepdf.libs/qpdf30-", StringComparison.Ordinal));
        var folder = Path.Combine(stage, "qpdf");
        Directory.CreateDirectory(folder);
        dll.ExtractToFile(Path.Combine(folder, "qpdf30.dll"));
        // qpdf30.dll은 해시가 붙은 이름의 msvcp140을 찾는다. 이름을 바꾸면 안 된다.
        foreach (var e in zip.Entries.Where(e => e.FullName.StartsWith("pikepdf.libs/msvcp140-", StringComparison.Ordinal))) e.ExtractToFile(Path.Combine(folder, e.Name));
        PeCheck.Fill(folder, Runtime);
    }

    void ExtractRhwp()
    {
        if (!File.Exists(Path.Combine(cache, items.Single(i => i.Name == "rhwp").File))) { log.WriteLine("  넣지 않음 (선택 항목. DocConv.HwpWorker가 같은 엔진을 이미 갖고 있다)"); return; }
        using var zip = ZipFile.OpenRead(Cached("rhwp"));
        var exe = zip.Entries.FirstOrDefault(e => e.Name.Equals("rhwp.exe", StringComparison.OrdinalIgnoreCase)) ?? throw new PackException("rhwp 묶음에 rhwp.exe가 없습니다.");
        var root = exe.FullName[..^exe.Name.Length];
        foreach (var e in zip.Entries.Where(e => e.Name.Length > 0 && e.FullName.StartsWith(root, StringComparison.Ordinal)))
        {
            var to = Inside(Path.Combine(stage, "rhwp"), e.FullName[root.Length..]);
            Directory.CreateDirectory(Path.GetDirectoryName(to)!);
            e.ExtractToFile(to);
        }
        PeCheck.Fill(Path.Combine(stage, "rhwp"), Runtime);
    }

    void WriteSettings()
    {
        // 내장 자바를 LibreOffice에 고정한다. PC에 깔린 옛 자바가 끼어드는 것을 막는다.
        File.AppendAllText(Path.Combine(Office, "program", "jvmfwk3.ini"), "UNO_JAVA_JFW_JREHOME=${ORIGIN}/../../jre\r\n");
        var registry = Path.Combine(Office, "share", "registry", "main.xcd");
        File.WriteAllText(registry, NetworkOff.Apply(File.ReadAllText(registry)));
        File.Copy(Path.Combine(engineDir, "docconv.xcd"), Path.Combine(Office, "share", "registry", "docconv.xcd"));
        var versions = items.Where(i => i.Name is not ("innosetup" or "h2orestart-src") && (i.Name != "rhwp" || Directory.Exists(Path.Combine(stage, "rhwp")))).ToDictionary(i => i.Name, i => i.Version);
        File.WriteAllText(Path.Combine(stage, "engine.json"), JsonSerializer.Serialize(versions, new JsonSerializerOptions { WriteIndented = true }));
    }

    void Check()
    {
        var problems = PeCheck.Run(stage, SystemDlls.Load());
        foreach (var p in problems) log.WriteLine($"  {p.File}: {p.Message}");
        if (problems.Count > 0) throw new PackException($"DLL 문제 {problems.Count}건");
    }

    void Step(string name, Action work)
    {
        var t = System.Diagnostics.Stopwatch.StartNew();
        log.WriteLine($"[{name}]");
        work();
        log.WriteLine($"  {t.Elapsed.TotalSeconds:0.0}초");
    }

    void Clean() { foreach (var d in new[] { stage, temp }) if (Directory.Exists(d)) Directory.Delete(d, true); }

    /// <summary>묶음 안의 이름이 밖을 가리키면 거절한다.</summary>
    internal static string Inside(string root, string relative)
    {
        var full = Path.GetFullPath(Path.Combine(root, relative));
        return full.StartsWith(Path.GetFullPath(root) + Path.DirectorySeparatorChar, StringComparison.Ordinal) ? full : throw new PackException($"묶음 안의 경로가 이상합니다: {relative}");
    }

    static long Size(string dir) => new DirectoryInfo(dir).EnumerateFiles("*", SearchOption.AllDirectories).Sum(f => f.Length);
}
