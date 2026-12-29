using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.Json.Serialization;

namespace DocConv.Core;

/// <summary>사용자 설정. 암호는 저장하지 않는다.</summary>
public sealed record AppSettings
{
    public int Version { get; init; } = 1;

    /// <summary>한컴 한글 쓰기. 라이선스 안내를 읽고 직접 켜야 한다.</summary>
    public bool HancomEnabled { get; init; }
    /// <summary>MS 오피스 쓰기</summary>
    public bool OfficeEnabled { get; init; } = true;
    /// <summary>첫 엔진이 실패하면 다른 엔진으로 넘어가지 않는다.</summary>
    public bool StopInsteadOfFallback { get; init; }
    /// <summary>글자가 덜 나온 결과라도 "확인 필요"로 남긴다.</summary>
    public bool KeepIncompleteResult { get; init; } = true;

    /// <summary>결과 폴더. null이면 원본과 같은 폴더.</summary>
    public string? OutputFolder { get; init; }
    public string NameTemplate { get; init; } = "{name}";
    public OutputFormat Target { get; init; } = OutputFormat.Pdf;
    public QualityPreset Quality { get; init; } = QualityPreset.Normal;
    public ContentType Content { get; init; } = ContentType.Paper;
    public bool StripMetadata { get; init; } = true;
    /// <summary>함께 처리할 파일 수. 0이면 자동.</summary>
    public int Parallel { get; init; }

    /// <summary>제출처 목록. 처음에는 예시가 들어 있고 사용자가 고친다.</summary>
    public IReadOnlyList<SubmissionProfile> Profiles { get; init; } = SubmissionProfile.BuiltIn;
    /// <summary>마지막으로 고른 제출처 이름</summary>
    public string? LastProfile { get; init; }

    public ConversionSettings ToConversionSettings() => new() { StopInsteadOfFallback = StopInsteadOfFallback, KeepIncompleteResult = KeepIncompleteResult };
    public ConvertOptions ToConvertOptions() => new() { Quality = Quality, Content = Content, StripMetadata = StripMetadata };

    private static readonly JsonSerializerOptions Json = new()
    {
        WriteIndented = true,
        PropertyNameCaseInsensitive = true,
        AllowTrailingCommas = true,
        ReadCommentHandling = JsonCommentHandling.Skip,
        RespectNullableAnnotations = true,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        Converters = { new JsonStringEnumConverter(allowIntegerValues: false) },
    };

    /// <summary>없거나 망가져도 던지지 않는다. 잘못된 항목만 기본값으로 두고 나머지는 살린다.</summary>
    public static AppSettings Load(string path) => Load(path, out _);

    /// <param name="unreadable">파일이 있는데 다른 프로그램이 잡고 있어 읽지 못했는지. 이때 저장하면 원래 설정이 지워진다.</param>
    public static AppSettings Load(string path, out bool unreadable)
    {
        unreadable = false;
        for (var attempt = 0; ; attempt++)
        {
            try { return Parse(File.ReadAllText(path)) ?? KeepBroken(path); }
            catch (Exception e) when (e is FileNotFoundException or DirectoryNotFoundException) { return new(); }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException)
            {
                if (attempt < 5) { Thread.Sleep(100); continue; }
                unreadable = true;
                return new();
            }
        }
    }

    internal static AppSettings? Parse(string text)
    {
        JsonObject? saved;
        try { saved = JsonNode.Parse(text, documentOptions: new() { AllowTrailingCommas = true, CommentHandling = JsonCommentHandling.Skip }) as JsonObject; }
        catch (JsonException) { return null; }
        if (saved is null) return null;

        var good = new JsonObject();
        var settings = new AppSettings();
        try
        {
            foreach (var (name, value) in saved.ToArray())
            {
                good[name] = value?.DeepClone();
                try { settings = good.Deserialize<AppSettings>(Json) ?? settings; }
                catch (Exception e) when (e is JsonException or NotSupportedException or InvalidOperationException) { good.Remove(name); }
            }
        }
        // 같은 이름이 두 번 나오는 JSON
        catch (ArgumentException) { return null; }
        return settings.Sane();
    }

    private AppSettings Sane() => this with
    {
        NameTemplate = string.IsNullOrWhiteSpace(NameTemplate) ? "{name}" : NameTemplate,
        OutputFolder = string.IsNullOrWhiteSpace(OutputFolder) ? null : OutputFolder,
        Parallel = Math.Clamp(Parallel, 0, 16),
        Profiles = Profiles.Count == 0 ? SubmissionProfile.BuiltIn : Profiles,
    };

    // 읽을 수 없는 파일은 다음 저장 때 사라지므로 한 벌 남긴다.
    private static AppSettings KeepBroken(string path)
    {
        try { File.Copy(path, Path.ChangeExtension(path, ".broken.json"), overwrite: true); }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
        return new();
    }

    public void Save(string path) => AtomicFile.Write(path, stream => JsonSerializer.Serialize(stream, this, Json));
}
