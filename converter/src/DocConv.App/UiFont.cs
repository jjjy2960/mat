using System.Windows.Media;

namespace DocConv.App;

public static class UiFont
{
    /// <summary>
    /// 맑은 고딕, 없으면 함께 설치한 나눔고딕.
    /// XAML에 pack 주소로 적으면 주소 속 쉼표가 글꼴 구분자로 읽혀 WPF가 멈춘다.
    /// </summary>
    public static readonly FontFamily Family = new(new Uri(AppContext.BaseDirectory), "Malgun Gothic, ./fonts/#NanumGothic");
}
