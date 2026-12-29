using System.Text.RegularExpressions;

namespace PackTool;

/// <summary>LibreOffice가 http, https, 웹 저장소 주소를 열 때 쓰는 부품을 목록(main.xcd)에서 뺀다.
/// 문서나 수식(WEBSERVICE 등)이 무엇을 가리키든 접속할 길이 없다. 부품 등록(services.rdb)까지 지우면 LibreOffice가 시작하다 죽는다.</summary>
static partial class NetworkOff
{
    static readonly string[] Services = ["com.sun.star.ucb.WebDAVContentProvider", "com.sun.star.ucb.CmisContentProvider"];

    [GeneratedRegex("""<node oor:name="[^"]*" oor:op="replace"><prop oor:name="ServiceName"><value>com\.sun\.star\.ucb\.(WebDAV|Cmis)ContentProvider</value></prop>(<prop [^>]*>(<value/>|<value>[^<]*</value>)</prop>)*</node>""")]
    private static partial Regex Provider();

    public static string Apply(string xcd)
    {
        var result = Provider().Replace(xcd, "");
        if (Services.Any(s => !xcd.Contains(s, StringComparison.Ordinal) || result.Contains(s, StringComparison.Ordinal)))
            throw new PackException("LibreOffice의 네트워크 부품 목록이 예상과 다릅니다. 판이 바뀌었으면 NetworkOff.cs를 고쳐 주세요.");
        return result;
    }
}
