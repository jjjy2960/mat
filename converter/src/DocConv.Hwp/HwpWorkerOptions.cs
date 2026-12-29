namespace DocConv.Hwp;

public sealed record HwpWorkerOptions
{
    /// <summary>앱과 함께 주는 글꼴 폴더. 먼저 적은 폴더가 우선이다.</summary>
    public IReadOnlyList<string> FontFolders { get; init; } = [];
    /// <summary>작업자가 켜질 때까지 기다리는 시간</summary>
    public TimeSpan StartTimeout { get; init; } = TimeSpan.FromSeconds(60);
    /// <summary>파일 하나의 제한 시간</summary>
    public TimeSpan FileTimeout { get; init; } = TimeSpan.FromMinutes(5);
}
