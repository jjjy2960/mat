using System.Globalization;
using Microsoft.ClearScript;
using Microsoft.ClearScript.JavaScript;

namespace DocConv.HwpWorker.Engine;

/// <summary>열어 둔 문서 하나. 엔진은 한 번에 한 문서만 연다.</summary>
internal sealed class RhwpDocument(ScriptObject api) : IDisposable
{
    public int PageCount { get; } = Number(api.InvokeMethod("pageCount"));

    /// <summary>
    /// 배포용 문서인지. rhwp에는 묻는 기능이 따로 없어 보호를 푸는 기능의 답으로 알아낸다.
    /// true이면 이 문서는 버려야 한다(풀린 사본을 쓰지 않는다).
    /// </summary>
    public bool CheckDistribution() => (bool)api.InvokeMethod("isDistribution");

    /// <summary>파일 밖에 따로 있어 읽지 못한 그림 수</summary>
    public int MissingImages => Number(api.InvokeMethod("missingImages"));

    public string Text => (string)api.InvokeMethod("text");

    public string RenderSvg(int page)
    {
        var svg = (string)api.InvokeMethod("pageSvg", page);
        api.InvokeMethod("releasePage", page);
        return svg;
    }

    public (byte[] Bytes, int Losses) SaveHwpx()
    {
        var saved = (ScriptObject)api.InvokeMethod("hwpx");
        return (((ITypedArray<byte>)saved["bytes"]).ToArray(), Number(saved["losses"]));
    }

    static int Number(object value) => Convert.ToInt32(value, CultureInfo.InvariantCulture);

    public void Dispose()
    {
        try { api.InvokeMethod("close"); }
        // 엔진이 망가진 뒤의 정리. 부른 쪽이 엔진을 버리므로 원래 오류를 가리지 않는다.
        catch (ScriptEngineException) { }
    }
}
