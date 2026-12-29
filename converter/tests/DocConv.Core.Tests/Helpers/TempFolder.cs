using System.IO.Compression;
using System.Text;

namespace DocConv.Core.Tests;

/// <summary>한글과 빈칸이 든 시험 폴더. 끝나면 지운다.</summary>
public sealed class TempFolder : IDisposable
{
    public string Path { get; } = Directory.CreateDirectory(System.IO.Path.Combine(System.IO.Path.GetTempPath(), "서류 변환 시험 " + Guid.NewGuid().ToString("N")[..8])).FullName;

    public string File(string name) => System.IO.Path.Combine(Path, name);
    public string Sub(string name) => Directory.CreateDirectory(File(name)).FullName;

    public string Write(string name, byte[] data)
    {
        System.IO.File.WriteAllBytes(File(name), data);
        return File(name);
    }

    public string Write(string name, string text) => Write(name, Encoding.UTF8.GetBytes(text));

    public string Zip(string name, params (string Entry, string Text)[] entries) => Write(name, ZipBytes(entries));

    public static byte[] ZipBytes(params (string Entry, string Text)[] entries)
    {
        using var stream = new MemoryStream();
        using (var zip = new ZipArchive(stream, ZipArchiveMode.Create, true))
            foreach (var (entry, text) in entries)
            {
                using var writer = zip.CreateEntry(entry).Open();
                writer.Write(Encoding.UTF8.GetBytes(text));
            }
        return stream.ToArray();
    }

    /// <summary>이 폴더 아래에 설정·작업 폴더를 두는 AppPaths.</summary>
    public AppPaths AppPaths()
    {
        // 작업 폴더는 영문이어야 하므로 따로 만든다.
        _work ??= Directory.CreateTempSubdirectory("docconv-test-").FullName;
        return new(_work, _work, _work);
    }

    private string? _work;

    public void Dispose()
    {
        Directory.Delete(Path, true);
        if (_work is not null) Directory.Delete(_work, true);
    }
}
