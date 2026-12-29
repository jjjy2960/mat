using System.Text;

namespace DocConv.Core;

/// <summary>한국에서 쓰는 텍스트 파일의 글자 인코딩(UTF-8, UTF-16, CP949)을 가린다.</summary>
public static class TextEncoding
{
    private static readonly Encoding Korean = Strict(CodePagesEncodingProvider.Instance.GetEncoding(949)!);

    private static Encoding Strict(Encoding e)
    {
        var copy = (Encoding)e.Clone();
        copy.DecoderFallback = DecoderFallback.ExceptionFallback;
        return copy;
    }

    /// <summary>텍스트가 아니면 null. 앞부분만 줄 때는 isWhole을 false로 해 잘린 마지막 글자를 봐준다.</summary>
    public static Encoding? Detect(ReadOnlySpan<byte> data, bool isWhole = true) => TryDecode(data, isWhole)?.Encoding;

    /// <summary>파일 전체를 글자로 읽는다. 텍스트가 아니면 null.</summary>
    public static string? ReadAllText(string path, int maxBytes = 64 << 20)
    {
        using var stream = FileDetector.OpenShared(path);
        var data = Bounded.Read(stream, maxBytes);
        return TryDecode(data, stream.Length <= maxBytes)?.Text;
    }

    internal static (Encoding Encoding, string Text)? TryDecode(ReadOnlySpan<byte> data, bool isWhole)
    {
        if (data.StartsWith((ReadOnlySpan<byte>)[0xEF, 0xBB, 0xBF])) return Try(new UTF8Encoding(true, true), data[3..], isWhole);
        if (data.StartsWith((ReadOnlySpan<byte>)[0xFF, 0xFE])) return Try(new UnicodeEncoding(false, true, true), data[2..], isWhole);
        if (data.StartsWith((ReadOnlySpan<byte>)[0xFE, 0xFF])) return Try(new UnicodeEncoding(true, true, true), data[2..], isWhole);
        if (data.Contains((byte)0))
            return TryUtf16(new UnicodeEncoding(false, false, true), data, isWhole) ?? TryUtf16(new UnicodeEncoding(true, false, true), data, isWhole);
        return Try(new UTF8Encoding(false, true), data, isWhole) ?? Try(Korean, data, isWhole);
    }

    private static (Encoding, string)? Try(Encoding encoding, ReadOnlySpan<byte> data, bool isWhole)
    {
        string text;
        try
        {
            var chars = new char[encoding.GetMaxCharCount(data.Length)];
            // 앞부분만 받았을 때는 flush하지 않아 끝에서 잘린 글자가 오류가 되지 않는다.
            var count = encoding.GetDecoder().GetChars(data, chars, isWhole);
            text = new string(chars, 0, count);
        }
        catch (DecoderFallbackException) { return null; }
        return LooksLikeText(text) ? (encoding, text) : null;
    }

    // BOM이 없는 UTF-16은 우연히 맞는 이진 파일이 많아 한국어 문서에 나오는 글자 범위로 확인한다.
    private static (Encoding, string)? TryUtf16(Encoding encoding, ReadOnlySpan<byte> data, bool isWhole)
    {
        if (data.Length < 4 || isWhole && data.Length % 2 != 0) return null;
        if (Try(encoding, data[..(data.Length & ~1)], false) is not { } result) return null;
        var usual = result.Item2.Count(c => c is >= ' ' and < '\u007F' or '\r' or '\n' or '\t' or >= '가' and <= '힣' or >= '一' and <= '鿿' or >= '\u2010' and <= '\u33FF');
        return usual >= result.Item2.Length * 0.95 ? result : null;
    }

    private static bool LooksLikeText(string text)
    {
        var control = 0;
        foreach (var c in text)
        {
            if (c == '\0') return false;
            if (c < ' ' && c is not ('\r' or '\n' or '\t' or '\f' or '\x1A' or '\x1B') || c is >= '\u007F' and < '\u00A0') control++;
        }
        return control <= text.Length / 200;
    }
}
