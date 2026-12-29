using DocConv.Core;

namespace DocConv.Hwp.Tests;

/// <summary>한글과 빈칸이 든 경로의 임시 폴더. 시험이 끝나면 지운다.</summary>
public abstract class Workspace : IDisposable
{
    protected string Folder { get; } = Directory.CreateDirectory(Path.Combine(Path.GetTempPath(), "한글 시험 " + Guid.NewGuid().ToString("N")[..8])).FullName;

    protected DetectedFile Save(string name, byte[] data, FileKind kind = FileKind.Hwpx)
    {
        var path = Path.Combine(Folder, name);
        File.WriteAllBytes(path, data);
        return new DetectedFile(path, kind, data.Length);
    }

    protected ConvertRequest Request(DetectedFile source, OutputFormat target, ConvertOptions? options = null) =>
        new(source, target, Directory.CreateDirectory(Path.Combine(Folder, "작업 " + Guid.NewGuid().ToString("N")[..8])).FullName, options ?? new ConvertOptions());

    public virtual void Dispose()
    {
        Directory.Delete(Folder, recursive: true);
        GC.SuppressFinalize(this);
    }
}
