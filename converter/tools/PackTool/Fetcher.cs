using System.Security.Cryptography;

namespace PackTool;

/// <summary>고정한 파일을 내려받고 SHA-256을 맞춰 본다. 만드는 도구에서만 쓴다(프로그램에는 들어가지 않는다).</summary>
sealed class Fetcher(HttpMessageHandler handler, TextWriter log)
{
    public int Attempts { get; init; } = 3;
    public TimeSpan Wait { get; init; } = TimeSpan.FromSeconds(2);

    /// <returns>받지 못한 선택 항목의 이름</returns>
    public async Task<IReadOnlyList<string>> RunAsync(IEnumerable<LockItem> items, string cache, CancellationToken ct = default)
    {
        Directory.CreateDirectory(cache);
        using var http = new HttpClient(handler, disposeHandler: false) { Timeout = TimeSpan.FromMinutes(30) };
        http.DefaultRequestHeaders.UserAgent.ParseAdd("Mozilla/5.0 (compatible; build-fetch)");
        var missing = new List<string>(); var failed = new List<string>();
        foreach (var item in items)
        {
            var target = Path.Combine(cache, item.File);
            if (File.Exists(target))
            {
                if (await HashAsync(target, ct) == item.Sha256) { log.WriteLine($"있음  {item.Name} {item.Version}"); continue; }
                log.WriteLine($"해시가 달라 다시 받습니다: {item.File}");
                File.Delete(target);
            }
            var error = await DownloadAsync(http, item, target, ct);
            if (error is null) { log.WriteLine($"받음  {item.Name} {item.Version}"); continue; }
            log.WriteLine($"{(item.Optional ? "건너뜀(선택)" : "실패")}  {item.Name}: {error}");
            log.WriteLine($"      직접 받으려면: {item.Url}");
            log.WriteLine($"      넣을 곳: {target}");
            (item.Optional ? missing : failed).Add(item.Name);
        }
        if (failed.Count > 0) throw new PackException($"꼭 필요한 파일을 받지 못했습니다: {string.Join(", ", failed)}");
        return missing;
    }

    async Task<string?> DownloadAsync(HttpClient http, LockItem item, string target, CancellationToken ct)
    {
        var part = target + ".part";
        var error = "";
        for (var i = 1; i <= Attempts; i++)
        {
            try
            {
                using var r = await http.GetAsync(item.Url, HttpCompletionOption.ResponseHeadersRead, ct);
                if (!r.IsSuccessStatusCode)
                {
                    error = $"서버가 거절했습니다 (HTTP {(int)r.StatusCode})";
                    if ((int)r.StatusCode is >= 400 and < 500) break; // 다시 해도 같다
                }
                else
                {
                    await using (var f = File.Create(part)) await r.Content.CopyToAsync(f, ct);
                    var sha = await HashAsync(part, ct);
                    if (sha == item.Sha256) { File.Move(part, target); return null; }
                    error = $"SHA-256이 다릅니다 (받은 값 {sha})";
                    break;
                }
            }
            catch (HttpRequestException e) { error = e.Message; }
            catch (IOException e) { error = e.Message; }
            if (i < Attempts) await Task.Delay(Wait, ct);
        }
        File.Delete(part);
        return error;
    }

    public static async Task<string> HashAsync(string path, CancellationToken ct = default)
    {
        await using var s = File.OpenRead(path);
        return Convert.ToHexStringLower(await SHA256.HashDataAsync(s, ct));
    }
}
