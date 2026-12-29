namespace DocConv.Session;

/// <summary>엔진이 던진 예외를 사용자에게 보일 글로 바꾼다. 우리 엔진의 예외만 글을 그대로 쓰고, 나머지는 경로 등이 섞일 수 있어 종류만 적는다.</summary>
public static class EngineMessage
{
    public static string Of(Exception e) => e switch
    {
        _ when e.GetType().Namespace?.StartsWith("DocConv", StringComparison.Ordinal) == true => e.Message,
        OutOfMemoryException => "메모리가 모자랍니다. 다른 프로그램을 닫고 다시 해 주세요.",
        FileNotFoundException or DirectoryNotFoundException => "원본 파일을 찾을 수 없습니다. 옮기거나 지웠는지 확인해 주세요.",
        UnauthorizedAccessException => "파일을 읽거나 쓸 권한이 없습니다.",
        IOException => "파일을 읽거나 쓰지 못했습니다. 다른 프로그램이 쓰고 있는지, 디스크 공간이 있는지 확인해 주세요.",
        _ => $"예상하지 못한 오류가 났습니다({e.GetType().Name}).",
    };
}
