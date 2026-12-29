using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace DocConv.Hwp;

// 작업자의 Protocol.cs와 짝이다. 한쪽을 고치면 다른 쪽도 고친다.

internal sealed record WorkerJob(string Id, string Input, string OutDir, string Target)
{
    public string? Password { get; init; }
    public int Dpi { get; init; }
    public int JpegQuality { get; init; }
    public string Color { get; init; } = "color";
    public int? MaxLongSide { get; init; }

    /// <summary>암호가 기록이나 오류 문구에 섞이지 않게 한다.</summary>
    public override string ToString() => $"{Id} {Target}";
}

internal sealed record WorkerReply(string Type)
{
    public string? Id { get; init; }
    public int Done { get; init; }
    public int Total { get; init; }
    public bool Ok { get; init; }
    public IReadOnlyList<string> Files { get; init; } = [];
    public IReadOnlyList<string> MissingGlyphs { get; init; } = [];
    public IReadOnlyList<WorkerWarning> Warnings { get; init; } = [];
    public string? Text { get; init; }
    public string? ErrorCode { get; init; }
    public string? Message { get; init; }
}

internal sealed record WorkerWarning(string Code, string Message);

[JsonSerializable(typeof(WorkerJob))]
[JsonSerializable(typeof(WorkerReply))]
[JsonSourceGenerationOptions(PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase, DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull)]
internal sealed partial class WorkerJson : JsonSerializerContext;

internal static class Wire
{
    public static readonly WorkerJson Json = new(new JsonSerializerOptions(WorkerJson.Default.Options) { Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping });
}
