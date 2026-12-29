namespace DocConv.Core;

/// <summary>배치 진행 알림. Result가 있으면 그 항목이 끝난 것이다.</summary>
/// <param name="Index">jobs 목록에서의 위치(0부터)</param>
/// <param name="ItemProgress">그 항목의 진행 0~1</param>
public sealed record BatchProgress(int Index, double ItemProgress, int Completed, int Total, JobResult? Result = null)
{
    /// <summary>전체 진행 0~1. 끝난 항목 수만 센다.</summary>
    public double Overall => Total == 0 ? 1 : (double)Completed / Total;
}

/// <summary>
/// 여러 파일을 차례로 바꾼다. 한 파일의 실패나 예외가 나머지를 멈추지 않는다.
/// 취소하면 끝난 것은 그대로 두고 나머지를 "취소"로 채워 돌려준다(예외를 던지지 않는다).
/// </summary>
public sealed class BatchRunner
{
    private readonly Func<ConversionJob, IProgress<double>?, CancellationToken, Task<JobResult>> _convert;
    private readonly int _parallel;

    /// <param name="parallel">함께 처리할 파일 수. 0이면 코어 수에 맞춘다. 엔진별 한도는 ConversionService가 따로 지킨다.</param>
    public BatchRunner(ConversionService service, int parallel = 0) : this(service.ConvertAsync, parallel) { }

    public BatchRunner(Func<ConversionJob, IProgress<double>?, CancellationToken, Task<JobResult>> convert, int parallel = 0)
    {
        _convert = convert;
        _parallel = parallel > 0 ? parallel : Math.Clamp(Environment.ProcessorCount, 1, 4);
    }

    /// <returns>jobs와 같은 순서의 결과</returns>
    public Task<IReadOnlyList<JobResult>> RunAsync(IReadOnlyList<ConversionJob> jobs, IProgress<BatchProgress>? progress = null, CancellationToken ct = default) =>
        RunSomeAsync(jobs, [.. Enumerable.Range(0, jobs.Count)], new JobResult[jobs.Count], progress, ct);

    /// <summary>실패·취소한 것만 다시 한다. 성공과 "확인 필요"는 그대로 둔다.</summary>
    /// <param name="previous">앞서 같은 jobs로 받은 결과</param>
    public Task<IReadOnlyList<JobResult>> RetryFailedAsync(IReadOnlyList<ConversionJob> jobs, IReadOnlyList<JobResult> previous, IProgress<BatchProgress>? progress = null, CancellationToken ct = default)
    {
        if (jobs.Count != previous.Count) throw new ArgumentException("작업과 결과의 수가 다릅니다.", nameof(previous));
        int[] again = [.. Enumerable.Range(0, jobs.Count).Where(i => previous[i].Status is ResultStatus.Failed or ResultStatus.Canceled)];
        return RunSomeAsync(jobs, again, [.. previous], progress, ct);
    }

    private async Task<IReadOnlyList<JobResult>> RunSomeAsync(IReadOnlyList<ConversionJob> jobs, int[] indexes, JobResult[] results, IProgress<BatchProgress>? progress, CancellationToken ct)
    {
        var completed = 0;
        // 취소해도 남은 항목마다 "취소" 결과를 채워야 하므로 취소 신호는 안에서만 본다.
        await Parallel.ForEachAsync(indexes, new ParallelOptions { MaxDegreeOfParallelism = _parallel }, async (index, _) =>
        {
            var item = new Item(value => progress?.Report(new(index, value, Volatile.Read(ref completed), indexes.Length)));
            results[index] = await RunOneAsync(jobs[index], item, ct).ConfigureAwait(false);
            progress?.Report(new(index, 1, Interlocked.Increment(ref completed), indexes.Length, results[index]));
        }).ConfigureAwait(false);
        return results;
    }

    private async Task<JobResult> RunOneAsync(ConversionJob job, IProgress<double> progress, CancellationToken ct)
    {
        JobResult Stopped(ResultStatus status, Issue issue) => new(job.SourcePath, job.Target, [], status, "", [issue], 0, 0, TimeSpan.Zero);
        if (ct.IsCancellationRequested) return Stopped(ResultStatus.Canceled, new(IssueLevel.Info, IssueCodes.Canceled, "취소했습니다."));
        try { return await _convert(job, progress, ct).ConfigureAwait(false); }
        catch (OperationCanceledException) when (ct.IsCancellationRequested) { return Stopped(ResultStatus.Canceled, new(IssueLevel.Info, IssueCodes.Canceled, "취소했습니다.")); }
        catch (Exception e) { return Stopped(ResultStatus.Failed, new(IssueLevel.Error, IssueCodes.Unexpected, $"예상하지 못한 오류가 났습니다({e.GetType().Name}).")); }
    }

    // Progress<T>는 순서를 섞어 전하므로 바로 부른다.
    private sealed class Item(Action<double> report) : IProgress<double>
    {
        public void Report(double value) => report(value);
    }
}
