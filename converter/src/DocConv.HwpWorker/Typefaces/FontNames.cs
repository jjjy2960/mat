namespace DocConv.HwpWorker.Typefaces;

/// <summary>한국 문서에서 흔한 글꼴 이름 → 함께 주는 글꼴 파일 이름(확장자 없이)</summary>
internal static class FontNames
{
    public const string Serif = "NanumMyeongjo", Sans = "NanumGothic", Batang = "batang", Dotum = "dotum", Gulim = "gulim", Gungsuh = "gungsuh";

    static readonly Dictionary<string, string> Bundled = new(StringComparer.OrdinalIgnoreCase);

    static FontNames()
    {
        Add(Batang, "바탕", "바탕체", "Batang", "BatangChe");
        Add(Gulim, "굴림", "굴림체", "Gulim", "GulimChe", "새굴림", "New Gulim");
        Add(Dotum, "돋움", "돋움체", "Dotum", "DotumChe");
        Add(Gungsuh, "궁서", "궁서체", "Gungsuh", "GungsuhChe", "한양궁서", "신명 궁서", "휴먼옛체");
        Add(Sans, "나눔고딕", "NanumGothic", "Nanum Gothic");
        Add(Serif, "나눔명조", "NanumMyeongjo", "Nanum Myeongjo");
    }

    static void Add(string file, params string[] names)
    {
        foreach (var name in names) Bundled[name] = file;
    }

    public static string? BundledFor(string name) => Bundled.GetValueOrDefault(name);

    /// <summary>글꼴 이름이 아닌 것. RHWP로 시작하는 것은 rhwp가 웹에서 쓰려고 지은 이름이다.</summary>
    public static bool IsGeneric(string name) => name is "" or "serif" or "sans-serif" || name.StartsWith("RHWP", StringComparison.Ordinal);

    /// <summary>
    /// rhwp가 "없는 글자를 찾을 때"를 위해 모든 목록 끝에 붙이는 글꼴. 이것을 본문 글꼴로 고르면
    /// 돋움 문서가 바탕이나 그림 문자로 바뀐다.
    /// </summary>
    public static bool IsLastResort(string name) =>
        name.Contains("Emoji", StringComparison.Ordinal) || name.StartsWith("HCR Batang", StringComparison.Ordinal) || name.StartsWith("함초롬바탕", StringComparison.Ordinal);

    /// <summary>굵은 글꼴이 따로 있는 비슷한 글꼴. 바탕·돋움·굴림에는 굵은 파일이 없다.</summary>
    public static string? BoldOf(string file) => file switch
    {
        Batang or Serif => Serif + "Bold",
        Dotum or Gulim or Sans => Sans + "Bold",
        _ => null,
    };

    /// <summary>모르는 글꼴일 때 명조 계열인지. rhwp가 대체 순서 끝에 serif·sans-serif를 붙여 준다.</summary>
    public static bool IsSerif(string family) =>
        family.Contains("serif", StringComparison.OrdinalIgnoreCase) && !family.Contains("sans-serif", StringComparison.OrdinalIgnoreCase)
        || family.Contains("명조", StringComparison.Ordinal) && !family.Contains("고딕", StringComparison.Ordinal) && !family.Contains("sans-serif", StringComparison.OrdinalIgnoreCase);
}
