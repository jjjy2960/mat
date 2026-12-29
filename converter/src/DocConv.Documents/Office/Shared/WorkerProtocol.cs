using System.Text.Json;
using System.Text.Json.Serialization;

namespace DocConv.Documents.Office;

/// <summary>본 프로그램 → 오피스 작업자. 한 줄에 JSON 하나. 작업자 프로젝트도 이 파일을 함께 컴파일한다.</summary>
/// <param name="Op">start, convert, selftest, quit</param>
/// <param name="App">start: hangul, word, excel, powerpoint</param>
/// <param name="Folder">selftest: 견본을 만들 폴더</param>
internal sealed record WorkerCommand(string Op, int Id = 0, string? App = null, string? GateName = null, string? Source = null,
    string? Output = null, string? Format = null, string? Password = null, string? Folder = null);

/// <summary>오피스 작업자 → 본 프로그램</summary>
/// <param name="Type">ready, done, error, bye</param>
/// <param name="ServerPid">한글·워드 등의 프로세스 번호. 모르면 0</param>
/// <param name="Pages">프로그램이 알려 준 원본 쪽수. 모르면 0</param>
/// <param name="Fatal">true면 작업자를 새로 띄워야 한다</param>
/// <param name="LeftRunning">bye: 사용자가 쓰고 있어 프로그램을 끄지 않았다</param>
internal sealed record WorkerReply(string Type, int Id = 0, int ServerPid = 0, string? Version = null, int Pages = 0,
    IReadOnlyList<string>? Files = null, string? Code = null, string? Message = null, bool Fatal = false, bool LeftRunning = false);

internal static class WorkerJson
{
    // 기본 설정은 한글을 \uXXXX로 적어 콘솔 글자 코드의 영향을 받지 않는다.
    private static readonly JsonSerializerOptions Options = new() { DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingDefault };

    public static string Write<T>(T message) => JsonSerializer.Serialize(message, Options);

    public static T? TryRead<T>(string line) where T : class
    {
        try { return JsonSerializer.Deserialize<T>(line, Options); }
        catch (JsonException) { return null; }
    }
}

/// <summary>error의 Code 가운데 본 프로그램이 따로 다루는 것</summary>
internal static class WorkerErrors
{
    /// <summary>한글·파워포인트가 이미 켜져 있음</summary>
    public const string AppRunning = "AppRunning";
    /// <summary>사용자가 우리가 띄운 프로그램에서 문서를 열었음</summary>
    public const string UserTookOver = "UserTookOver";
    /// <summary>만들어 보니 사용자가 쓰던 프로그램임</summary>
    public const string NotOurs = "NotOurs";
    public const string NotInstalled = "NotInstalled";
    /// <summary>매크로를 막지 못함</summary>
    public const string MacroBlockFailed = "MacroBlockFailed";
    /// <summary>한글이 승인 DLL을 받아들이지 않음</summary>
    public const string GateRefused = "GateRefused";
    public const string ServerDied = "ServerDied";
    public const string OpenFailed = "OpenFailed";
    public const string SaveFailed = "SaveFailed";
}
