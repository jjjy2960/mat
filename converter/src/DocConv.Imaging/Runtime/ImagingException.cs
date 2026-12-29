namespace DocConv.Imaging;

/// <summary>사용자에게 그대로 보여 줄 수 있는 한국어 메시지를 가진 오류. Code는 바뀌지 않는 이름.</summary>
public sealed class ImagingException(string code, string message, Exception? inner = null) : Exception(message, inner), DocConv.Core.ICodedError
{
    public string Code { get; } = code;
}
