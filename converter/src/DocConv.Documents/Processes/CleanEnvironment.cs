using System.Collections;

namespace DocConv.Documents.Processes;

/// <summary>엔진에 줄 환경. PC의 자바·LibreOffice·프록시 설정이 결과를 바꾸지 못하게 뺀다.</summary>
internal static class CleanEnvironment
{
    private static readonly string[] Names =
        ["CLASSPATH", "JAVA_HOME", "JRE_HOME", "JAVA_TOOL_OPTIONS", "_JAVA_OPTIONS", "JDK_JAVA_OPTIONS", "JAVA_OPTS", "PYTHONPATH", "PYTHONHOME", "LD_PRELOAD"];
    private static readonly string[] Prefixes = ["SAL_", "UNO_", "URE_", "OOO_", "RHWP_", "BUNDLED_EXTENSIONS"];

    public static Dictionary<string, string> Create()
    {
        var result = new Dictionary<string, string>(OperatingSystem.IsWindows() ? StringComparer.OrdinalIgnoreCase : StringComparer.Ordinal);
        foreach (DictionaryEntry item in Environment.GetEnvironmentVariables())
        {
            var key = (string)item.Key;
            if (Names.Contains(key, StringComparer.OrdinalIgnoreCase) || key.EndsWith("_PROXY", StringComparison.OrdinalIgnoreCase)
                || Prefixes.Any(p => key.StartsWith(p, StringComparison.OrdinalIgnoreCase)))
                continue;
            result[key] = (string?)item.Value ?? "";
        }
        return result;
    }

    /// <summary>
    /// 인터넷에 나가지 못하게 닫힌 포트를 프록시로 준다. 프록시를 지우기만 하면 직접 연결이 되기 때문이다.
    /// 엔진이 환경 변수를 따를 때만 통하는 보조 장치다.
    /// </summary>
    public static void BlockNetwork(IDictionary<string, string> environment)
    {
        foreach (var name in (string[])["HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "http_proxy", "https_proxy", "all_proxy"])
            environment[name] = "http://127.0.0.1:9";
        environment["NO_PROXY"] = "";
    }
}
