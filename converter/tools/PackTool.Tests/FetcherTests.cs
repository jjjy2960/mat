using System.Net;
using System.Security.Cryptography;
using System.Text;

namespace PackTool.Tests;

public class FetcherTests
{
    sealed class Server(Func<string, (HttpStatusCode, string)> reply) : HttpMessageHandler
    {
        public int Calls;
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage r, CancellationToken ct)
        {
            Calls++;
            var (code, body) = reply(r.RequestUri!.AbsolutePath);
            return Task.FromResult(new HttpResponseMessage(code) { Content = new StringContent(body) });
        }
    }

    static LockItem Item(string name, string body, bool optional = false) => new(name, "1", name + ".zip", $"https://e.org/{name}",
        Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(body))), optional, "");

    static Fetcher Make(Server s, StringWriter log) => new(s, log) { Wait = TimeSpan.Zero };

    [Fact]
    public async Task Downloads_checks_hash_and_reuses_cache()
    {
        using var t = new TempDir(); var s = new Server(_ => (HttpStatusCode.OK, "내용"));
        Assert.Empty(await Make(s, new()).RunAsync([Item("a", "내용")], t.Path));
        Assert.Empty(await Make(s, new()).RunAsync([Item("a", "내용")], t.Path));
        Assert.Equal(1, s.Calls);
        Assert.Equal(["a.zip"], t.Files());
    }

    [Fact]
    public async Task Wrong_hash_is_not_kept()
    {
        using var t = new TempDir(); var s = new Server(_ => (HttpStatusCode.OK, "바뀐 내용"));
        await Assert.ThrowsAsync<PackException>(() => Make(s, new()).RunAsync([Item("a", "내용")], t.Path));
        Assert.Empty(t.Files());
    }

    [Fact]
    public async Task Broken_cache_file_is_replaced()
    {
        using var t = new TempDir(); t.File("a.zip", "깨짐"); var s = new Server(_ => (HttpStatusCode.OK, "내용"));
        await Make(s, new()).RunAsync([Item("a", "내용")], t.Path);
        Assert.Equal("내용", File.ReadAllText(Path.Combine(t.Path, "a.zip")));
    }

    [Fact]
    public async Task Refused_optional_item_is_skipped_with_url_and_rest_continues()
    {
        using var t = new TempDir(); var log = new StringWriter();
        var s = new Server(p => p == "/rhwp" ? (HttpStatusCode.Forbidden, "") : (HttpStatusCode.OK, "내용"));
        var missing = await Make(s, log).RunAsync([Item("rhwp", "x", optional: true), Item("a", "내용")], t.Path);
        Assert.Equal(["rhwp"], missing);
        Assert.Equal(2, s.Calls); // 거절은 다시 시도하지 않는다
        Assert.Contains("https://e.org/rhwp", log.ToString());
        Assert.Equal(["a.zip"], t.Files());
    }

    [Fact]
    public async Task Server_error_is_retried()
    {
        using var t = new TempDir(); var n = 0;
        var s = new Server(_ => ++n < 3 ? (HttpStatusCode.BadGateway, "") : (HttpStatusCode.OK, "내용"));
        await Make(s, new()).RunAsync([Item("a", "내용")], t.Path);
        Assert.Equal(["a.zip"], t.Files());
    }
}
