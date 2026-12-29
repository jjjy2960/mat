namespace DocConv.HwpWorker.Engine;

/// <summary>rhwp 0.9.3이 문서를 열 때 내는 말을 쉬운 말로 바꾼다. 원문은 문서 내용이 섞일 수 있어 보여 주지 않는다.</summary>
internal static class OpenError
{
    public static HwpException Explain(string raw, string? password)
    {
        bool Has(string text) => raw.Contains(text, StringComparison.Ordinal);
        if (Has("비밀번호가 필요한")) return new("password-required", "여는 암호가 걸린 문서입니다. 암호를 넣어 주세요.");
        if (Has("비밀번호가 일치하지 않")) return string.IsNullOrEmpty(password)
            ? new("password-required", "여는 암호가 걸린 문서입니다. 암호를 넣어 주세요.")
            : new("password-wrong", "암호가 맞지 않습니다. 다시 확인해 주세요.");
        if (Has("DISTRIBUTION") || Has("배포용")) return Distribution();
        if (Has("DRM")) return new("drm", "문서 보안(DRM)이 걸린 파일입니다. 보안을 푼 사본을 넣어 주세요.");
        if (Has("암호화")) return new("encryption-unsupported", "내장 엔진이 풀 수 없는 방식으로 암호가 걸린 문서입니다. 한글에서 암호를 풀고 저장한 뒤 넣어 주세요.");
        if (Has("0바이트") || Has("빈 파일")) return new("empty-file", "내용이 없는 빈 파일입니다.");
        return new("open-failed", "문서를 열 수 없습니다. 파일이 잘렸거나 한글 문서가 아닙니다.");
    }

    public static HwpException Distribution() => new("distribution",
        "배포용(읽기 전용) 문서입니다. 만든 사람이 복사나 인쇄를 막아 두었을 수 있어 바꾸지 않았습니다. 만든 곳에 일반 문서나 PDF를 요청해 주세요.");
}
