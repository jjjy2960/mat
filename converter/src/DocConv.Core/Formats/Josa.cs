namespace DocConv.Core;

/// <summary>앞말의 받침에 맞는 조사를 붙인다. 화면에 "을(를)"이 나오지 않게 한다.</summary>
public static class Josa
{
    public static string Object(string word) => word + (Final(word) == 0 ? "를" : "을");
    public static string Topic(string word) => word + (Final(word) == 0 ? "는" : "은");
    /// <summary>"로 / 으로". ㄹ받침 뒤에는 "로"다.</summary>
    public static string To(string word) => word + (Final(word) is 0 or 8 ? "로" : "으로");

    /// <summary>받침 번호(0이면 없음, 8이면 ㄹ). 로마자와 숫자는 한국어로 읽는 소리를 따른다.</summary>
    private static int Final(string word)
    {
        var last = word.LastOrDefault(char.IsLetterOrDigit);
        if (last is >= '가' and <= '힣') return (last - '가') % 28;
        return char.ToLowerInvariant(last) switch
        {
            'l' or 'r' or '1' or '7' or '8' => 8,
            'm' or 'n' or '0' or '3' or '6' => 1,
            _ => 0,
        };
    }
}
