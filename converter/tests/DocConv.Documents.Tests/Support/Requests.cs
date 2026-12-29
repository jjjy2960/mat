using DocConv.Core;

namespace DocConv.Documents.Tests.Support;

internal static class Requests
{
    public static ConvertRequest For(string path, FileKind kind, OutputFormat target, string workDir, ConvertOptions? options = null) =>
        new(Detected(path, kind), target, workDir, options ?? new ConvertOptions());

    public static DetectedFile Detected(string path, FileKind kind) => new(path, kind, File.Exists(path) ? new FileInfo(path).Length : 0);

    public static string Describe(this EngineResult result) => string.Join(" | ", result.Issues.Select(i => $"{i.Code}: {i.Message}"));
}
