namespace DocConv.Core;

/// <summary>한 품질 단계로 만든 결과.</summary>
/// <param name="Path">작업 폴더 안의 파일</param>
public sealed record SizedFile(string Path, long Bytes);

/// <param name="Name">화면에 보일 이름</param>
/// <param name="Levels">품질 단계 수. 0단계가 가장 좋다. 줄일 수 없는 파일은 1.</param>
public sealed record LadderItem(string Name, int Levels);

/// <summary>item을 level 품질로 만든다. 같은 (item, level)은 한 번만 부른다.</summary>
public delegate Task<SizedFile> MakeAtLevel(int item, int level, CancellationToken ct);

/// <param name="Files">성공했을 때만 채워진다. 실패하면 비어 있다(아무것도 저장하지 않는다).</param>
/// <param name="Levels">파일마다 고른 단계</param>
/// <param name="SmallestBytes">가장 작게 했을 때의 합계(실패 설명용)</param>
public sealed record LadderResult(bool Fits, IReadOnlyList<SizedFile> Files, IReadOnlyList<int> Levels, long TotalBytes, long SmallestBytes, IReadOnlyList<Issue> Issues);

/// <summary>
/// 용량 한도에 맞춘다. 가장 좋은 품질에서 시작해, 한 단계 낮추면 가장 많이 줄어드는 파일부터 낮춘다.
/// 끝까지 낮춰도 넘치면 무엇이 얼마나 큰지 알리고 실패로 끝낸다.
/// </summary>
public static class SizeLadder
{
    /// <summary>보통 쓰는 품질 단계(좋은 것부터).</summary>
    public static IReadOnlyList<ConvertOptions> DefaultSteps(ConvertOptions options) =>
        [.. new[] { QualityPreset.NearOriginal, QualityPreset.Normal, QualityPreset.Small }.Select(q => options with { Quality = q })];

    /// <param name="overhead">파일들을 묶었을 때(한 PDF, ZIP) 늘어나는 바이트를 실제로 재는 함수. 없으면 단순 합계로 본다.</param>
    public static async Task<LadderResult> FitAsync(IReadOnlyList<LadderItem> items, SizeLimits limits, MakeAtLevel make,
        Func<IReadOnlyList<SizedFile>, CancellationToken, Task<long>>? overhead = null, CancellationToken ct = default)
    {
        var climb = new Climb(items, make, ct);
        await climb.StartAsync().ConfigureAwait(false);

        for (var i = 0; i < items.Count; i++)
            while (climb.Size(i) > limits.PerFileTarget)
                if (!await climb.StepDownAsync(i).ConfigureAwait(false)) return await climb.FailAsync(limits, i, 0).ConfigureAwait(false);

        long extra = 0;
        while (true)
        {
            while (climb.Total + extra > limits.TotalTarget)
                if (!await climb.StepDownLargestSavingAsync().ConfigureAwait(false)) return await climb.FailAsync(limits, null, extra).ConfigureAwait(false);
            if (overhead is null || limits.TotalTarget is null) return climb.Done(extra);
            var measured = await overhead(climb.Files, ct).ConfigureAwait(false);
            if (climb.Total + measured <= limits.TotalTarget) return climb.Done(measured);
            extra = measured;
        }
    }

    private sealed class Climb(IReadOnlyList<LadderItem> items, MakeAtLevel make, CancellationToken ct)
    {
        private readonly Dictionary<(int, int), SizedFile> _made = [];
        private readonly int[] _levels = new int[items.Count];

        public IReadOnlyList<SizedFile> Files => [.. _levels.Select((level, i) => _made[(i, level)])];
        public long Size(int item) => _made[(item, _levels[item])].Bytes;
        public long Total => Enumerable.Range(0, items.Count).Sum(Size);

        public async Task StartAsync()
        {
            for (var i = 0; i < items.Count; i++) await MakeAsync(i, 0).ConfigureAwait(false);
        }

        private async Task<SizedFile> MakeAsync(int item, int level)
        {
            ct.ThrowIfCancellationRequested();
            if (!_made.TryGetValue((item, level), out var file)) _made[(item, level)] = file = await make(item, level, ct).ConfigureAwait(false);
            return file;
        }

        /// <summary>지금보다 작아지는 가장 가까운 단계. 더 낮은 품질이 오히려 커지는 파일이 있어 건너뛸 수 있다.</summary>
        private async Task<(int Level, long Saving)?> NextAsync(int item)
        {
            for (var level = _levels[item] + 1; level < items[item].Levels; level++)
            {
                var saving = Size(item) - (await MakeAsync(item, level).ConfigureAwait(false)).Bytes;
                if (saving > 0) return (level, saving);
            }
            return null;
        }

        public async Task<bool> StepDownAsync(int item)
        {
            if (await NextAsync(item).ConfigureAwait(false) is not { } next) return false;
            _levels[item] = next.Level;
            return true;
        }

        public async Task<bool> StepDownLargestSavingAsync()
        {
            (int Item, int Level, long Saving)? best = null;
            foreach (var item in Enumerable.Range(0, items.Count).OrderByDescending(Size))
            {
                // 자기 크기보다 많이 줄 수는 없으니, 이보다 작은 파일은 만들어 볼 필요가 없다.
                if (best is { } b && Size(item) <= b.Saving) break;
                if (await NextAsync(item).ConfigureAwait(false) is { } next && (best is null || next.Saving > best.Value.Saving)) best = (item, next.Level, next.Saving);
            }
            if (best is null) return false;
            _levels[best.Value.Item] = best.Value.Level;
            return true;
        }

        public LadderResult Done(long extra) => new(true, Files, [.. _levels], Total + extra, Total + extra, []);

        /// <param name="tooBig">파일당 한도에 걸린 파일</param>
        public async Task<LadderResult> FailAsync(SizeLimits limits, int? tooBig, long extra)
        {
            // 설명에 쓸 "가장 작은 크기"는 모든 파일을 바닥까지 내려야 안다.
            for (var i = 0; i < items.Count; i++)
                while (await StepDownAsync(i).ConfigureAwait(false)) { }
            var smallest = Total + extra;
            return new(false, [], [.. _levels], smallest, smallest, tooBig is { } item ? PerFileIssues(limits, item) : TotalIssues(limits, smallest));
        }

        private List<Issue> PerFileIssues(SizeLimits limits, int item) =>
        [
            new(IssueLevel.Error, "file-too-big", $"'{Privacy.Mask(items[item].Name)}'은 가장 작게 해도 {SizeText.Format(Size(item))}라 파일 하나의 한도 {SizeText.Format(limits.PerFile!.Value)}를 넘습니다. 저장하지 않았습니다."),
            new(IssueLevel.Info, "how-to-split", "쪽을 나누어 파일 여러 개로 내거나, 꼭 필요한 쪽만 남겨 주세요."),
        ];

        private List<Issue> TotalIssues(SizeLimits limits, long smallest)
        {
            var limit = limits.Total!.Value;
            var biggest = Enumerable.Range(0, items.Count).OrderByDescending(Size).Take(3).Select(i => $"'{Privacy.Mask(items[i].Name)}' {SizeText.Format(Size(i))}");
            var issues = new List<Issue>
            {
                new(IssueLevel.Error, "total-too-big", $"가장 작게 해도 모두 {SizeText.Format(smallest)}라 한도 {SizeText.Format(limit)}를 넘습니다. {SizeText.Format(smallest - limits.TotalTarget!.Value)} 넘게 더 줄여야 합니다. 저장하지 않았습니다."),
                new(IssueLevel.Info, "largest-files", "큰 파일: " + string.Join(", ", biggest)),
            };
            var bundles = Bundles(limits.TotalTarget.Value);
            issues.Add(new(IssueLevel.Info, "how-to-split", bundles is { } n
                ? $"{n}번에 나누어 내면 들어갑니다. 제출처가 나누어 내는 것을 받는지 확인해 주세요."
                : "가장 큰 파일을 쪽별로 나누거나, 꼭 필요한 쪽만 남겨 주세요."));
            return issues;
        }

        /// <summary>순서를 지키며 담을 때 필요한 묶음 수. 혼자서도 넘치는 파일이 있으면 null.</summary>
        private int? Bundles(long target)
        {
            var count = 1;
            long used = 0;
            for (var i = 0; i < items.Count; i++)
            {
                if (Size(i) > target) return null;
                if (used + Size(i) > target) (count, used) = (count + 1, 0);
                used += Size(i);
            }
            return count > 1 ? count : null;
        }
    }
}
