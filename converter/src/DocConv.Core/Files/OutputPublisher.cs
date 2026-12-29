namespace DocConv.Core;

/// <summary>결과를 저장하지 못했을 때. Message는 사용자에게 보일 한국어다.</summary>
public sealed class PublishException(string message, Exception? inner = null) : IOException(message, inner);

/// <summary>
/// 작업 폴더의 결과를 사용자가 고른 폴더로 옮긴다. 있던 파일은 절대 덮어쓰지 않고 "이름 (2).pdf"로 비켜 간다.
/// 같은 폴더에 임시 이름으로 다 쓴 뒤 이름만 바꾸므로, 중간에 꺼져도 반쪽 파일이 정상 이름으로 남지 않는다.
/// </summary>
public static class OutputPublisher
{
    private const int MaxCandidates = 10_000;
    private const int MaxRetries = 8;
    private static readonly Lock Naming = new();

    /// <summary>모두 저장하거나, 하나라도 실패하면 저장한 것을 지우고 PublishException을 던진다.</summary>
    /// <param name="sources">절대 건드리지 않을 원본 경로</param>
    public static IReadOnlyList<string> PublishAll(IReadOnlyList<(string File, string Name)> files, string folder, IReadOnlyCollection<string> sources, CancellationToken ct = default)
    {
        var done = new List<string>(files.Count);
        try
        {
            foreach (var (file, name) in files)
            {
                ct.ThrowIfCancellationRequested();
                done.Add(Publish(file, folder, name, sources));
            }
            return done;
        }
        catch
        {
            foreach (var path in done) TryDelete(path);
            throw;
        }
    }

    /// <returns>실제로 저장한 경로</returns>
    public static string Publish(string file, string folder, string name, IReadOnlyCollection<string> sources)
    {
        string? temporary = null;
        try
        {
            Directory.CreateDirectory(folder);
            temporary = Path.Combine(folder, $".docconv-{Guid.NewGuid():N}.tmp");
            CopyDurably(file, temporary);
            return MoveToFreeName(temporary, folder, name, sources);
        }
        catch (Exception e) when (e is IOException and not PublishException or UnauthorizedAccessException or NotSupportedException or ArgumentException)
        {
            throw new PublishException(Explain(e), e);
        }
        finally
        {
            if (temporary is not null) TryDelete(temporary);
        }
    }

    // 옮기지 않고 복사한다. 작업 폴더의 권한(본인만)이 결과 파일에 따라가면 공유 폴더에서 남이 열지 못한다.
    private static void CopyDurably(string from, string to)
    {
        using var input = FileDetector.OpenShared(from);
        using var output = new FileStream(to, FileMode.CreateNew, FileAccess.Write, FileShare.None, 1 << 20);
        input.CopyTo(output, 1 << 20);
        output.Flush(flushToDisk: true);
        if (output.Length != input.Length) throw new IOException("size");
    }

    private static string MoveToFreeName(string temporary, string folder, string name, IReadOnlyCollection<string> sources)
    {
        var stem = Path.GetFileNameWithoutExtension(name);
        var extension = Path.GetExtension(name);
        var retries = 0;
        for (var i = 1; i <= MaxCandidates;)
        {
            var target = Path.Combine(folder, i == 1 ? name : $"{stem} ({i}){extension}");
            if (Path.Exists(target) || sources.Any(s => SamePath(s, target)))
            {
                i++;
                continue;
            }
            try
            {
                // 윈도우의 이름 바꾸기는 한 번에 끝나지만, 리눅스의 .NET은 있는지 보고 나서 바꿔 그 사이에 덮어쓸 수 있다.
                lock (Naming)
                {
                    if (Path.Exists(target)) continue;
                    File.Move(temporary, target, overwrite: false);
                }
                return target;
            }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException)
            {
                // 그 사이 다른 작업이 같은 이름을 썼으면 다음 이름으로 간다.
                if (Path.Exists(target)) continue;
                // 백신이 막 쓴 파일을 잠시 잡는 일이 흔하다.
                if (!IsTransient(e) || ++retries > MaxRetries) throw;
                Thread.Sleep(Math.Min(1000, 30 << retries));
            }
        }
        throw new PublishException("같은 이름의 파일이 너무 많습니다. 다른 폴더를 골라 주세요.");
    }

    private static bool IsTransient(Exception e) => OperatingSystem.IsWindows() && (e.HResult & 0xFFFF) is 5 or 32 or 33;

    internal static bool SamePath(string a, string b) =>
        string.Equals(Path.GetFullPath(a), Path.GetFullPath(b), OperatingSystem.IsLinux() ? StringComparison.Ordinal : StringComparison.OrdinalIgnoreCase);

    private static string Explain(Exception e)
    {
        var code = e.HResult & 0xFFFF;
        if (OperatingSystem.IsWindows() ? code is 112 or 39 : code is 28) return "디스크 공간이 모자라 저장하지 못했습니다.";
        return e switch
        {
            UnauthorizedAccessException => "결과 폴더에 저장할 권한이 없습니다. 다른 폴더를 골라 주세요.",
            DirectoryNotFoundException => "결과 폴더를 찾을 수 없습니다. 드라이브가 연결되어 있는지 확인해 주세요.",
            PathTooLongException => "결과 폴더 경로가 너무 깁니다. 짧은 폴더를 골라 주세요.",
            _ => "결과를 저장하지 못했습니다. 결과 폴더를 확인해 주세요.",
        };
    }

    private static void TryDelete(string path)
    {
        try { File.Delete(path); }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
    }
}
