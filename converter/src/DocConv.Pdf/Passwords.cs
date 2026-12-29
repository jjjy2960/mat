using System.Text;

namespace DocConv.Pdf;

/// <summary>같은 암호라도 만든 프로그램에 따라 바이트가 다르다. 흔한 표현을 차례로 시도한다.</summary>
internal static class Passwords
{
    /// <summary>0으로 끝나는 바이트들. 암호가 없으면 빈 암호 하나.</summary>
    public static IReadOnlyList<byte[]> Candidates(string? password)
    {
        if (string.IsNullOrEmpty(password)) return [[0]];
        var list = new List<byte[]> { Utf8(password), Utf8(Normalize(password)) };
        if (password.Any(c => c > 127))
            list.Add([.. CodePagesEncodingProvider.Instance.GetEncoding(949)!.GetBytes(password), 0]); // 옛 국산 프로그램
        return [.. list.DistinctBy(Convert.ToHexString)];
    }

    /// <summary>PDF 2.0이 정한 문자 정리(NFKC)를 거친 UTF-8.</summary>
    public static byte[] ForNewFile(string password)
    {
        var bytes = Utf8(Normalize(password));
        if (bytes.Length == 1) throw new PdfException("password-empty", "암호를 입력해 주세요.");
        if (bytes.Length > 128) throw new PdfException("password-long", "암호가 너무 깁니다. 영문 127자, 한글 42자까지 쓸 수 있습니다.");
        if (bytes.AsSpan(0, bytes.Length - 1).IndexOfAnyInRange((byte)0, (byte)31) >= 0) throw new PdfException("password-invalid", "암호에 쓸 수 없는 글자가 있습니다.");
        return bytes;
    }

    static string Normalize(string s) => s.Normalize(NormalizationForm.FormKC);
    static byte[] Utf8(string s) => [.. Encoding.UTF8.GetBytes(s), 0];
}
