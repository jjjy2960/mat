using System.IO;
using System.Reflection;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using DocConv.Core;
using DocConv.Session;

namespace DocConv.App.Views;

public partial class SettingsView : UserControl
{
    const string HancomNotice =
        "한글 연동은 이 PC에 깔린 한컴오피스 한글을 자동으로 움직여 변환합니다.\n\n" +
        "한컴 개발자 안내에 따르면 한글 자동화는 개인이 비상업적으로 쓸 때만 무료이고, 상업적으로 쓰려면 한컴의 승인과 별도 라이선스가 필요합니다. " +
        "회사나 기관의 업무에 쓴다면 먼저 한컴에 확인해 주세요.\n\n" +
        "안내: https://developer.hancom.com/hwpautomation\n\n" +
        "이 내용을 읽었고, 내 사용 조건에 맞으면 '예'를 누르세요.";

    AppServices services = null!;

    public SettingsView() => InitializeComponent();

    public void Attach(AppServices app)
    {
        services = app;
        var s = app.Settings;
        HancomBox.IsChecked = s.HancomEnabled;
        OfficeBox.IsChecked = s.OfficeEnabled;
        StopBox.IsChecked = s.StopInsteadOfFallback;
        KeepBox.IsChecked = s.KeepIncompleteResult;
        NameBox.Text = s.NameTemplate;
        VersionText.Text = "서류 변환 " + Assembly.GetExecutingAssembly().GetName().Version?.ToString(3);
        ShowName();
        IsVisibleChanged += (_, _) => { if (IsVisible) ShowEngines(); };
    }

    void ShowEngines()
    {
        Engines.Children.Clear();
        foreach (var e in services.Engines.Status())
        {
            var line = new DockPanel { Margin = new(0, 5, 0, 5) };
            var state = new TextBlock { Text = e.Available ? "쓸 수 있음" : "쓸 수 없음", Width = 90, FontWeight = FontWeights.Bold, Foreground = (Brush)FindResource(e.Available ? "Good" : "Sub") };
            line.Children.Add(state);
            line.Children.Add(new TextBlock { Text = $"{e.Name} · {e.For}" + (e.Note.Length > 0 ? $"\n{e.Note}" : "") });
            Engines.Children.Add(line);
        }
    }

    void OnHancom(object sender, RoutedEventArgs e)
    {
        if (HancomBox.IsChecked == true
            && MessageBox.Show(Window.GetWindow(this), HancomNotice, "한글 연동 켜기", MessageBoxButton.YesNo, MessageBoxImage.Information, MessageBoxResult.No) != MessageBoxResult.Yes)
            HancomBox.IsChecked = false;
        OnOption(sender, e);
    }

    void OnOption(object sender, RoutedEventArgs e) => Apply(s => s with
    {
        HancomEnabled = HancomBox.IsChecked == true,
        OfficeEnabled = OfficeBox.IsChecked == true,
        StopInsteadOfFallback = StopBox.IsChecked == true,
        KeepIncompleteResult = KeepBox.IsChecked == true,
    });

    void Apply(Func<AppSettings, AppSettings> change)
    {
        if (services.Update(change) is { } problem) MessageBox.Show(Window.GetWindow(this), problem, "서류 변환", MessageBoxButton.OK, MessageBoxImage.Warning);
        ShowEngines();
    }

    void OnName(object sender, RoutedEventArgs e)
    {
        Apply(s => s with { NameTemplate = NameBox.Text.Trim() is { Length: > 0 } t ? t : "{name}" });
        NameBox.Text = services.Settings.NameTemplate;
        ShowName();
    }

    void ShowName() => NameExample.Text = "예: 신청서.hwp → " + new NamingRule(services.Settings.NameTemplate).Build("신청서.hwp", "pdf", DateTime.Now);

    async void OnTest(object sender, RoutedEventArgs e)
    {
        TestButton.IsEnabled = false;
        TestText.Text = "견본 문서를 바꿔 보고 있습니다. 1~2분 걸릴 수 있습니다.";
        TestText.Foreground = (Brush)FindResource("Sub");
        IReadOnlyList<string> problems;
        try { problems = await Task.Run(() => services.Engines.SelfTestAsync()); }
        catch (Exception ex) { problems = [EngineMessage.Of(ex)]; }
        TestText.Text = problems.Count == 0 ? "견본 문서가 제대로 바뀌었습니다." : string.Join("\n", problems);
        TestText.Foreground = (Brush)FindResource(problems.Count == 0 ? "Good" : "Warn");
        TestButton.IsEnabled = true;
        ShowEngines();
    }

    void OnLicenses(object sender, RoutedEventArgs e)
    {
        string folder = Path.Combine(AppContext.BaseDirectory, "licenses");
        try { System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo("explorer.exe") { ArgumentList = { folder } }); }
        catch (System.ComponentModel.Win32Exception) { MessageBox.Show(Window.GetWindow(this), "폴더를 열지 못했습니다. " + folder, "서류 변환"); }
    }
}
