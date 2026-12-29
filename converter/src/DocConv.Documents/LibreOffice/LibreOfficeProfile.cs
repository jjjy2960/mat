using System.Text;
using DocConv.Documents.Processes;

namespace DocConv.Documents.LibreOffice;

/// <summary>이 프로그램만 쓰는 LibreOffice 프로필. 처음 만들 때 안전 설정을 넣고, 다음 파일부터 다시 써서 시작 시간을 줄인다.</summary>
internal sealed class LibreOfficeProfile(string directory, ProfileKind kind, EngineLocation engine)
{
    private const string Common = "/org.openoffice.Office.Common";

    public string Directory { get; } = directory;
    public SemaphoreSlim Gate { get; } = new(1, 1);

    private string Marker => Path.Combine(Directory, "user", "registrymodifications.xcu");
    private string JavaHome => Path.Combine(Directory, "java");
    private string Temp => Path.Combine(Directory, "tmp");

    public void Prepare()
    {
        foreach (var dir in (string[])[Path.Combine(Directory, "user"), JavaHome, Temp, EmptyExtensions])
            System.IO.Directory.CreateDirectory(dir);
        if (!File.Exists(Marker)) File.WriteAllText(Marker, Settings(), new UTF8Encoding(false));
    }

    public void Delete()
    {
        try { if (System.IO.Directory.Exists(Directory)) System.IO.Directory.Delete(Directory, recursive: true); }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { } // 다음 시작 때 다시 지운다
    }

    /// <summary>HWP 확장이 문서 이름을 적는 기록을 지운다.</summary>
    public void DeleteLogs()
    {
        try
        {
            foreach (var root in (string[])[JavaHome, Temp])
                if (System.IO.Directory.Exists(root)) System.IO.Directory.Delete(root, recursive: true);
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
    }

    private string EmptyExtensions => Path.Combine(Directory, "no-extensions");

    /// <summary>-env: 값은 PC의 자바나 다른 LibreOffice보다 먼저 쓰인다.</summary>
    public IEnumerable<string> StartArgs()
    {
        yield return "-env:UserInstallation=" + FileUrl(Directory);
        if (kind != ProfileKind.Hwp) yield return "-env:BUNDLED_EXTENSIONS=" + FileUrl(EmptyExtensions);
        else if (engine.JreDir is { } jre) yield return "-env:UNO_JAVA_JFW_JREHOME=" + FileUrl(jre);
        yield return "--headless";
        yield return "--norestore";
        yield return "--nolockcheck";
    }

    public Dictionary<string, string> CreateEnvironment()
    {
        var env = CleanEnvironment.Create();
        CleanEnvironment.BlockNetwork(env);
        env["SAL_DISABLESKIA"] = "1";
        if (kind == ProfileKind.Hwp && engine.JreDir is { } jre)
        {
            env["JAVA_HOME"] = jre;
            env["UNO_JAVA_JFW_JREHOME"] = FileUrl(jre);
        }
        // 확장의 기록 폴더(문서 이름이 남음)를 프로필 안으로 돌린다.
        env["JAVA_TOOL_OPTIONS"] = $"\"-Duser.home={JavaHome}\"";
        if (OperatingSystem.IsWindows())
        {
            env["TEMP"] = env["TMP"] = Temp;
        }
        else
        {
            env["TMPDIR"] = Temp;
            env["XDG_CACHE_HOME"] = JavaHome;
            env["LC_ALL"] = "C.UTF-8";
        }
        return env;
    }

    private string Settings()
    {
        var items = new StringBuilder();
        void Set(string path, string name, string value) =>
            items.Append($"<item oor:path=\"{path}\"><prop oor:name=\"{name}\" oor:op=\"fuse\"><value>{value}</value></prop></item>\n");

        Set(Common + "/Security/Scripting", "DisableMacrosExecution", "true");
        Set(Common + "/Security/Scripting", "DisableActiveContent", "true");
        Set(Common + "/Security/Scripting", "BlockUntrustedRefererLinks", "true");
        Set(Common + "/Misc", "FirstRun", "false");
        Set(Common + "/Misc", "CrashReport", "false");
        // 연결된 파일을 다시 읽지 않는다.
        Set("/org.openoffice.Office.Writer/Content/Update", "Link", "0");
        Set("/org.openoffice.Office.Calc/Content/Update", "Link", "1");
        Set("/org.openoffice.Setup/L10N", "ooSetupSystemLocale", "ko-KR");
        Set("/org.openoffice.Setup/L10N", "ooLocale", "ko");
        Set("/org.openoffice.Office.Linguistic/General", "DefaultLocale_CJK", "ko-KR");
        // 인터넷에 나가지 못하게 닫힌 포트를 프록시로 준다.
        Set("/org.openoffice.Inet/Settings", "ooInetProxyType", "2");
        foreach (var protocol in (string[])["HTTP", "HTTPS"])
        {
            Set("/org.openoffice.Inet/Settings", $"ooInet{protocol}ProxyName", "127.0.0.1");
            Set("/org.openoffice.Inet/Settings", $"ooInet{protocol}ProxyPort", "9");
        }
        if (kind != ProfileKind.Text)
        {
            // 알아보지 못한 파일을 "글자 파일"로 읽어 쓰레기 문서를 만들고 0을 돌려주는 일을 막는다. 저장에는 필요해서 읽기만 뺀다.
            const string filters = "/org.openoffice.TypeDetection.Filter/Filters";
            items.Append($"<item oor:path=\"{filters}\"><node oor:name=\"Text\" oor:op=\"remove\"/></item>\n");
            foreach (var name in (string[])["Text (encoded)", "Text - txt - csv (StarCalc)"])
                Set($"{filters}/org.openoffice.TypeDetection.Filter:Filter['{name}']", "Flags", "EXPORT ALIEN");
        }
        return "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<oor:items xmlns:oor=\"http://openoffice.org/2001/registry\" xmlns:xs=\"http://www.w3.org/2001/XMLSchema\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\">\n"
            + items + "</oor:items>\n";
    }

    internal static string FileUrl(string path) => new Uri(Path.GetFullPath(path)).AbsoluteUri;
}
