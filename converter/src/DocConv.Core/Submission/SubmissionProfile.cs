namespace DocConv.Core;

/// <summary>제출처의 조건. 사용자가 고칠 수 있고, 미리 넣어 둔 것은 확인이 필요한 예시다.</summary>
public sealed record SubmissionProfile(string Name)
{
    /// <summary>제출처의 1MB는 1,000,000바이트로 본다. 1,048,576으로 세는 곳에서도 넘지 않는다.</summary>
    public const long Megabyte = 1_000_000;

    /// <summary>받는 형식. 비어 있으면 제한 없음.</summary>
    public IReadOnlyList<OutputFormat> AllowedFormats { get; init; } = [];
    public long? MaxBytesPerFile { get; init; }
    public long? MaxTotalBytes { get; init; }
    public int? MaxFiles { get; init; }
    /// <summary>파일 이름 길이(확장자 포함)</summary>
    public int? MaxNameLength { get; init; }
    /// <summary>이름에 한글·영문·숫자·빈칸·- _ . ( ) 말고 다른 글자가 있으면 알린다.</summary>
    public bool WarnSpecialCharacters { get; init; } = true;
    /// <summary>결과 이름 규칙. 예: "{n}_{name}"</summary>
    public string NameTemplate { get; init; } = "{name}";
    /// <summary>값을 어디서 보았는지(문서 이름)</summary>
    public string Source { get; init; } = "";
    public string? SourceUrl { get; init; }
    public DateOnly? CheckedDate { get; init; }
    public string Note { get; init; } = "";
    /// <summary>미리 넣어 둔 예시. 화면에 "예시 — 공고를 확인하세요"를 붙인다.</summary>
    public bool IsExample { get; init; }

    public SizeLimits Limits => new(MaxBytesPerFile, MaxTotalBytes);

    public static IReadOnlyList<SubmissionProfile> BuiltIn { get; } =
    [
        new("직접 정하기"),
        new("나라장터 제안서 (예시)")
        {
            AllowedFormats = [OutputFormat.Pdf],
            MaxTotalBytes = 300 * Megabyte,
            Source = "조달청 협상에 의한 계약 제안서평가 세부기준",
            CheckedDate = new(2026, 12, 29),
            Note = "제안서 전체 300MB까지로 알려진 값입니다. 입찰 공고에 적힌 조건이 먼저이니 공고를 확인하세요.",
            IsExample = true,
        },
        new("문서24 일반 첨부 (예시)")
        {
            MaxTotalBytes = 20 * Megabyte,
            Source = "문서24 이용안내", SourceUrl = "https://docu.gdoc.go.kr/cmm/info/useinfoContent4.do",
            CheckedDate = new(2026, 12, 29),
            Note = "합계 20MB를 넘으면 대용량 첨부로 넘어간다는 안내입니다. 받는 기관이 더 작게 정했을 수 있으니 문서24 화면의 안내를 확인하세요.",
            IsExample = true,
        },
        new("문서24 대용량 첨부 (예시)")
        {
            MaxTotalBytes = 500 * Megabyte,
            Source = "문서24 이용안내", SourceUrl = "https://docu.gdoc.go.kr/cmm/info/useinfoContent4.do",
            CheckedDate = new(2026, 12, 29),
            Note = "받는 기관에 따라 대용량 첨부를 쓸 수 없을 수 있습니다. 문서24 화면의 안내를 확인하세요.",
            IsExample = true,
        },
        new("건축물 생애이력 (예시)")
        {
            MaxBytesPerFile = 30 * Megabyte,
            MaxFiles = 10,
            Source = "건축물 생애이력 관리시스템 게시글",
            SourceUrl = "https://blcm.go.kr/cop/bbs/selectBoardArticle.do?bbsId=BBSMSTR_AAAAAAAAAAAA&nttId=895",
            CheckedDate = new(2026, 12, 29),
            Note = "파일 하나 30MB, 10개까지라는 안내입니다. 올리는 화면의 안내를 확인하세요.",
            IsExample = true,
        },
    ];
}

/// <summary>용량 한도. 실제로는 2% 여유를 두고 맞춘다.</summary>
public sealed record SizeLimits(long? PerFile, long? Total)
{
    public long? PerFileTarget => WithMargin(PerFile);
    public long? TotalTarget => WithMargin(Total);
    private static long? WithMargin(long? limit) => limit is { } n ? n - (n + 49) / 50 : null;
}
