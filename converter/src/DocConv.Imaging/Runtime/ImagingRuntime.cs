using OpenCvSharp;

namespace DocConv.Imaging;

/// <summary>네이티브 부품의 준비 상태. 시작할 때 한 번 확인하고 화면에 알린다.</summary>
public static class ImagingRuntime
{
    const string OpenCvMissing =
        "이미지 보정 기능을 쓸 수 없습니다. 윈도우 N·KN판이면 설정의 '선택적 기능'에서 '미디어 기능 팩'을 설치한 뒤 다시 실행해 주세요. 형식 변환은 그대로 쓸 수 있습니다.";

    static readonly Lazy<(bool Ok, string Message)> OpenCv = new(() => Probe(() =>
    {
        using var a = new Mat(4, 4, MatType.CV_8UC1, Scalar.All(1));
        if (Cv2.CountNonZero(a) != 16) throw new InvalidOperationException("OpenCV 자가 시험 실패");
    }));

    /// <summary>보정(OpenCV)을 쓸 수 있는지. 없으면 message에 이유와 할 일을 담고 false. 예외를 던지지 않는다.</summary>
    public static bool CheckOpenCv(out string message)
    {
        message = OpenCv.Value.Message;
        return OpenCv.Value.Ok;
    }

    /// <summary>글꼴 폴더. 기본은 실행 파일 옆 fonts.</summary>
    public static string FontDirectory { get; set; } = Path.Combine(AppContext.BaseDirectory, "fonts");

    internal static (bool Ok, string Message) Probe(Action use)
    {
        try
        {
            use();
            return (true, "");
        }
        catch (Exception e) when (e is not OutOfMemoryException)
        {
            return (false, OpenCvMissing);
        }
    }

    internal static void RequireOpenCv()
    {
        if (!CheckOpenCv(out var message)) throw new ImagingException("opencv-missing", message);
    }
}
