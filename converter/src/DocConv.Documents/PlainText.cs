using System.Text;

namespace DocConv.Documents;

/// <summary>TXT·CSV·HTML의 글자 코드를 알아낸다. 한국 문서는 UTF-8이 아니면 거의 CP949다.</summary>
internal static class PlainText
{
    private static readonly Encoding Cp949 = CodePagesEncodingProvider.Instance.GetEncoding(949)!;
    private static readonly UTF8Encoding StrictUtf8 = new(false, throwOnInvalidBytes: true);

    public static string Decode(ReadOnlySpan<byte> bytes)
    {
        if (bytes.StartsWith((byte[])[0xEF, 0xBB, 0xBF])) return Encoding.UTF8.GetString(bytes[3..]);
        if (bytes.StartsWith((byte[])[0xFF, 0xFE])) return Encoding.Unicode.GetString(bytes[2..]);
        if (bytes.StartsWith((byte[])[0xFE, 0xFF])) return Encoding.BigEndianUnicode.GetString(bytes[2..]);
        try { return StrictUtf8.GetString(bytes); }
        catch (DecoderFallbackException) { return Cp949.GetString(bytes); }
    }

    public static string Read(string path) => Decode(File.ReadAllBytes(path));

    /// <summary>엑셀·메모장이 한글을 알아보도록 BOM을 붙인 UTF-8로 쓴다.</summary>
    public static void WriteUtf8Bom(string path, string text) => File.WriteAllText(path, text, new UTF8Encoding(true));
}
