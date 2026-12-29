namespace DocConv.Documents.Tests.Support;

/// <summary>한글과 빈칸이 든 임시 폴더. 모든 시험이 이런 경로에서 돌게 한다.</summary>
internal sealed class TempFolder : IDisposable
{
    public string Path { get; } = Directory.CreateTempSubdirectory("서류 변환 #시험 ").FullName;

    public string File(string name) => System.IO.Path.Combine(Path, name);
    public string Folder(string name) => Directory.CreateDirectory(File(name)).FullName;

    public string Write(string name, string text)
    {
        System.IO.File.WriteAllText(File(name), text);
        return File(name);
    }

    /// <summary>가짜 엔진으로 쓸 bash 스크립트</summary>
    public string Script(string name, string body)
    {
        var path = Write(name, "#!/bin/bash\n" + body.ReplaceLineEndings("\n"));
        if (!OperatingSystem.IsWindows()) System.IO.File.SetUnixFileMode(path, (UnixFileMode)0b111_101_101);
        return path;
    }

    public void Dispose() => Directory.Delete(Path, recursive: true);
}
