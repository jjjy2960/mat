namespace DocConv.Documents.Office;

/// <summary>프로그램 이름 뒤의 조사를 받침에 맞춘다(한글이·워드가).</summary>
internal static class Josa
{
    public static string Subject(string name) => name + (Final(name) == 0 ? "가" : "이");
    public static string Object(string name) => name + (Final(name) == 0 ? "를" : "을");
    public static string With(string name) => name + (Final(name) is 0 or 8 ? "로" : "으로"); // 8 = ㄹ

    private static int Final(string name) => name[^1] is >= '가' and <= '힣' ? (name[^1] - '가') % 28 : 0;
}
