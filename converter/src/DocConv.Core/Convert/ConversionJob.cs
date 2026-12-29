namespace DocConv.Core;

/// <summary>파일 하나를 바꾸는 일.</summary>
/// <param name="OutputFolder">결과를 둘 폴더. null이면 원본과 같은 폴더.</param>
public sealed record ConversionJob(string SourcePath, OutputFormat Target, ConvertOptions Options, string? OutputFolder = null)
{
    public NamingRule Naming { get; init; } = NamingRule.Default;
    /// <summary>배치 안의 순번(1부터). 이름의 {n}에 쓴다.</summary>
    public int Number { get; init; } = 1;
}

/// <summary>파일 하나의 결과. 보고서와 화면 목록의 한 줄.</summary>
/// <param name="Engine">쓴 엔진 이름. 실패했으면 마지막에 시도한 엔진이거나 빈 글자.</param>
public sealed record JobResult(
    string SourcePath, OutputFormat Target, IReadOnlyList<string> Outputs, ResultStatus Status, string Engine,
    IReadOnlyList<Issue> Issues, long BytesBefore, long BytesAfter, TimeSpan Duration)
{
    /// <summary>목록에 보일 한 줄 이유. 가장 심각한 것 하나.</summary>
    public string Reason => Issues.OrderByDescending(i => i.Level).FirstOrDefault()?.Message ?? "";
}

public sealed record ConversionSettings
{
    /// <summary>첫 엔진이 실패하면 다른 엔진으로 넘어가지 않고 멈춘다.</summary>
    public bool StopInsteadOfFallback { get; init; }
    /// <summary>
    /// 모든 엔진이 "글자가 덜 나옴"으로만 실패했을 때, 가장 온전한 결과를 "확인 필요"로 남긴다. 끄면 저장하지 않는다.
    /// </summary>
    public bool KeepIncompleteResult { get; init; } = true;
    /// <summary>엔진 Id → 동시에 돌릴 수. 없으면 문서 엔진은 1, 이미지·PDF 엔진은 코어 수의 절반.</summary>
    public IReadOnlyDictionary<string, int> EngineLimits { get; init; } = new Dictionary<string, int>();
}
