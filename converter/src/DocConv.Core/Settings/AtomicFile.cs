namespace DocConv.Core;

internal static class AtomicFile
{
    /// <summary>옆에 다 쓴 뒤 바꿔 끼운다. 쓰는 중에 꺼져도 예전 내용이 남는다. 우리가 만든 설정·편집 파일에만 쓴다.</summary>
    public static void Write(string path, Action<Stream> write)
    {
        var folder = Path.GetDirectoryName(Path.GetFullPath(path))!;
        Directory.CreateDirectory(folder);
        var temporary = Path.Combine(folder, $".docconv-{Guid.NewGuid():N}.tmp");
        try
        {
            using (var stream = new FileStream(temporary, FileMode.CreateNew, FileAccess.Write, FileShare.None))
            {
                write(stream);
                stream.Flush(flushToDisk: true);
            }
            for (var i = 1; ; i++)
            {
                try
                {
                    File.Move(temporary, path, overwrite: true);
                    return;
                }
                catch (Exception e) when (i < 5 && OperatingSystem.IsWindows() && e is IOException or UnauthorizedAccessException) { Thread.Sleep(40 << i); }
            }
        }
        finally { if (File.Exists(temporary)) File.Delete(temporary); }
    }
}
