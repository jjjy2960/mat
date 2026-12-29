using System.Globalization;

namespace DocConv.Core;

/// <summary>용량을 사람이 읽는 글로. 제출처의 "MB"와 같게 1MB = 1,000,000바이트로 센다.</summary>
public static class SizeText
{
    public static string Format(long bytes) => bytes switch
    {
        < 1_000 => $"{bytes}바이트",
        < 1_000_000 => string.Create(CultureInfo.InvariantCulture, $"{bytes / 1e3:0.#}KB"),
        < 1_000_000_000 => string.Create(CultureInfo.InvariantCulture, $"{bytes / 1e6:0.#}MB"),
        _ => string.Create(CultureInfo.InvariantCulture, $"{bytes / 1e9:0.##}GB"),
    };
}
