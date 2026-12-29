namespace DocConv.Imaging;

/// <summary>
/// 글자 표시에 쓸 한글 글꼴 파일. 차례: 프로그램 fonts 폴더의 나눔고딕 → 그 폴더의 다른 TTF → 윈도우 맑은 고딕 → 리눅스 나눔고딕.
/// 하나도 없으면 네모로 그리는 대신 오류로 알린다.
/// </summary>
public static class FontStore
{
    public const string BundledName = "NanumGothic.ttf";

    public static string Find() => Find(ImagingRuntime.FontDirectory,
    [
        Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Fonts), "malgun.ttf"),
        "/usr/share/fonts/truetype/nanum/NanumGothic.ttf",
    ]);

    internal static string Find(string folder, IEnumerable<string> system)
    {
        var bundled = Path.Combine(folder, BundledName);
        if (File.Exists(bundled)) return bundled;
        var other = Directory.Exists(folder) ? Directory.EnumerateFiles(folder, "*.ttf").Order(StringComparer.Ordinal).FirstOrDefault() : null;
        return other ?? system.FirstOrDefault(File.Exists)
            ?? throw new ImagingException("font-missing", "한글 글꼴 파일을 찾지 못했습니다. 프로그램을 다시 설치해 주세요.");
    }
}
