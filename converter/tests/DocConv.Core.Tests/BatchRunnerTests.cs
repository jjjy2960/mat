namespace DocConv.Core.Tests;

public sealed class BatchRunnerTests
{
    private static ConversionJob[] Jobs(int n) => [.. Enumerable.Range(0, n).Select(i => new ConversionJob($"{i}.hwp", OutputFormat.Pdf, new()))];
    private static JobResult Result(ConversionJob job, ResultStatus status) => new(job.SourcePath, job.Target, [], status, "", [], 1, 1, TimeSpan.Zero);

    private sealed class Log : IProgress<BatchProgress>
    {
        public readonly List<BatchProgress> Items = [];
        public void Report(BatchProgress value) { lock (Items) Items.Add(value); }
    }

    [Fact]
    public async Task 한_파일이_터져도_나머지를_끝낸다()
    {
        var log = new Log();
        var results = await new BatchRunner((job, _, _) => job.SourcePath == "3.hwp" ? throw new InvalidOperationException() : Task.FromResult(Result(job, ResultStatus.Ok)), 3).RunAsync(Jobs(10), log);
        Assert.Equal(9, results.Count(r => r.Status == ResultStatus.Ok));
        Assert.Equal(ResultStatus.Failed, results[3].Status);
        Assert.Equal(Enumerable.Range(0, 10).Select(i => $"{i}.hwp"), results.Select(r => r.SourcePath));
        Assert.Equal(10, log.Items.Count(p => p.Result is not null));
        Assert.Equal(1, log.Items.Max(p => p.Overall));
    }

    [Fact]
    public async Task 실패한_것만_다시_한다()
    {
        var jobs = Jobs(5);
        var calls = new List<string>();
        var broken = true;
        var runner = new BatchRunner((job, _, _) =>
        {
            lock (calls) calls.Add(job.SourcePath);
            return Task.FromResult(Result(job, broken && job.SourcePath is "1.hwp" or "4.hwp" ? ResultStatus.Failed : job.SourcePath == "2.hwp" ? ResultStatus.NeedsCheck : ResultStatus.Ok));
        });
        var first = await runner.RunAsync(jobs);
        calls.Clear();
        broken = false;
        var log = new Log();
        var second = await runner.RetryFailedAsync(jobs, first, log);
        Assert.Equal(["1.hwp", "4.hwp"], calls.Order());
        Assert.Equal([ResultStatus.Ok, ResultStatus.Ok, ResultStatus.NeedsCheck, ResultStatus.Ok, ResultStatus.Ok], second.Select(r => r.Status));
        Assert.Equal(2, log.Items.Max(p => p.Total));
        Assert.Equal(ResultStatus.Failed, first[1].Status);
    }

    [Fact]
    public async Task 취소하면_남은_것은_취소로_채운다()
    {
        using var stop = new CancellationTokenSource();
        var results = await new BatchRunner((job, _, _) =>
        {
            if (job.SourcePath == "1.hwp") stop.Cancel();
            return Task.FromResult(Result(job, ResultStatus.Ok));
        }, 1).RunAsync(Jobs(4), null, stop.Token);
        Assert.Equal([ResultStatus.Ok, ResultStatus.Ok, ResultStatus.Canceled, ResultStatus.Canceled], results.Select(r => r.Status));
    }

    [Fact]
    public async Task 빈_목록() => Assert.Empty(await new BatchRunner((_, _, _) => throw new InvalidOperationException()).RunAsync([]));
}
