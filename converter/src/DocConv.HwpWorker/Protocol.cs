using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace DocConv.HwpWorker;

/// <summary>표준 입력 한 줄. 암호는 여기로만 받고 어디에도 적지 않는다.</summary>
internal sealed record Job
{
    public required string Id { get; init; }
    public required string Input { get; init; }
    public required string OutDir { get; init; }
    /// <summary>pdf, png, jpg, txt, hwpx는 OutDir에 저장한다. text는 파일을 만들지 않고 답에 글을 담는다.</summary>
    public required string Target { get; init; }
    public string? Password { get; init; }
    public int Dpi { get; init; } = 200;
    /// <summary>1부터. 없으면 모든 쪽.</summary>
    public int[]? Pages { get; init; }
    public int JpegQuality { get; init; } = 90;
    /// <summary>color, gray, bw (png·jpg에만)</summary>
    public string Color { get; init; } = "color";
    /// <summary>png·jpg의 긴 변 최대 픽셀</summary>
    public int? MaxLongSide { get; init; }
}

/// <summary>표준 출력 한 줄. Type은 ready, progress, result.</summary>
internal sealed record Reply(string Type)
{
    public string? Id { get; init; }
    public int? Done { get; init; }
    public int? Total { get; init; }

    public bool? Ok { get; init; }
    public IReadOnlyList<string>? Files { get; init; }
    public int? PageCount { get; init; }
    public IReadOnlyList<string>? MissingGlyphs { get; init; }
    public IReadOnlyList<WorkerWarning>? Warnings { get; init; }
    /// <summary>Target이 text일 때</summary>
    public string? Text { get; init; }
    public string? ErrorCode { get; init; }
    public string? Message { get; init; }
}

internal sealed record WorkerWarning(string Code, string Message);

/// <summary>사용자에게 그대로 보여 줄 수 있는 실패</summary>
internal sealed class HwpException(string code, string message) : Exception(message)
{
    public string Code { get; } = code;
}

[JsonSerializable(typeof(Job))]
[JsonSerializable(typeof(Reply))]
[JsonSourceGenerationOptions(PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase, DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull)]
internal sealed partial class WireJson : JsonSerializerContext;

internal static class Wire
{
    /// <summary>한글을 \u로 바꾸지 않는다. 결과는 HTML에 넣지 않으므로 안전하다.</summary>
    public static readonly WireJson Json = new(new JsonSerializerOptions(WireJson.Default.Options) { Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping });
}
