using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace DocConv.Core;

/// <param name="Project">열지 못했으면 null이고 Error에 이유가 있다.</param>
/// <param name="MissingSources">찾을 수 없는 원본. 화면에서 다시 고르게 한다.</param>
public sealed record EditProjectFile(EditProject? Project, string? Error, IReadOnlyList<string> MissingSources);

/// <summary>편집 묶음(.dcedit) 저장·열기. 원본은 경로만 적으므로 원본이 옮겨지면 같은 폴더에서 이름으로 찾아본다.</summary>
public static class EditProjectStore
{
    public const string Extension = ".dcedit";
    private const int CurrentVersion = 1;
    private const long MaxFileBytes = 64 << 20;
    private const int MaxPages = 10_000;

    private static readonly JsonSerializerOptions Json = new()
    {
        WriteIndented = true,
        AllowOutOfOrderMetadataProperties = true,
        RespectNullableAnnotations = true,
        RespectRequiredConstructorParameters = true,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
        Converters = { new JsonStringEnumConverter(allowIntegerValues: false) },
    };

    /// <summary>같은 이름의 편집 파일은 덮어쓴다(원본 이미지·문서가 아니다). 실패하면 IOException.</summary>
    public static void Save(EditProject project, string path)
    {
        // 확장자를 잘못 고르면 원본 그림을 덮어쓸 수 있어 막는다.
        if (!path.EndsWith(Extension, StringComparison.OrdinalIgnoreCase)) throw new ArgumentException($"편집 파일의 확장자는 {Extension}이어야 합니다.", nameof(path));
        AtomicFile.Write(path, stream => JsonSerializer.Serialize(stream, project with { Version = CurrentVersion }, Json));
    }

    public static EditProjectFile Load(string path)
    {
        EditProject? project;
        try
        {
            using var stream = FileDetector.OpenShared(path);
            if (stream.Length > MaxFileBytes) return Fail("편집 파일이 너무 큽니다.");
            project = JsonSerializer.Deserialize<EditProject>(stream, Json);
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { return Fail(FileDetector.IoReason(e)); }
        catch (Exception e) when (e is JsonException or NotSupportedException or ArgumentException) { return Fail("편집 파일이 손상되어 열 수 없습니다."); }

        if (project is null || project.Pages.Count > MaxPages) return Fail("편집 파일이 손상되어 열 수 없습니다.");
        if (project.Version > CurrentVersion) return Fail("더 새로운 판에서 만든 편집 파일입니다. 프로그램을 새 판으로 바꿔 주세요.");
        if (project.Pages.Any(p => p.SourcePage < 0 || !IsSane(p.Edits))) return Fail("편집 파일의 값이 올바르지 않습니다.");

        var folder = Path.GetDirectoryName(Path.GetFullPath(path))!;
        var pages = project.Pages.Select(p => p with { SourcePath = Locate(p.SourcePath, folder) }).ToArray();
        return new(project with { Pages = pages }, null, [.. pages.Select(p => p.SourcePath).Distinct().Where(p => !File.Exists(p))]);
    }

    private static string Locate(string source, string folder)
    {
        if (File.Exists(source)) return source;
        // 다른 PC(윈도우)에서 적은 경로도 이름을 꺼낼 수 있게 두 구분자를 모두 본다.
        var beside = Path.Combine(folder, source[(source.LastIndexOfAny(['\\', '/']) + 1)..]);
        return File.Exists(beside) ? beside : source;
    }

    private static bool IsSane(PageEdits e)
    {
        var g = e.Geometry;
        return g.Corners is null or { Count: 4 } && (g.Corners?.All(p => double.IsFinite(p.X) && double.IsFinite(p.Y)) ?? true)
            && g.QuarterTurns is >= 0 and <= 3 && Math.Abs(g.Angle) <= 360 && (g.Crop is not { } crop || IsArea(crop))
            && (g.Paper is not { } paper || paper is { Width: > 0 and < 10_000, Height: > 0 and < 10_000 })
            && e.Stains.All(IsPlaced) && e.Masks.All(m => IsPlaced(m.Area));
    }

    private static bool IsArea(RectD r) => r is { Width: > 0 and <= 2, Height: > 0 and <= 2, X: >= -1 and <= 2, Y: >= -1 and <= 2 };

    /// <summary>자르기 밖으로 나간 얼룩·가림은 0~1을 크게 벗어날 수 있다. 숫자가 아닌 것만 거른다.</summary>
    private static bool IsPlaced(RectD r) => r is { Width: > 0 and < 1e6, Height: > 0 and < 1e6, X: > -1e6 and < 1e6, Y: > -1e6 and < 1e6 };

    private static EditProjectFile Fail(string error) => new(null, error, []);
}
