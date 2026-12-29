using System.ComponentModel;
using System.Windows;
using DocConv.Core;

namespace DocConv.App;

public partial class MainWindow : Window
{
    readonly AppServices services;

    public MainWindow(AppServices services)
    {
        this.services = services;
        InitializeComponent();
        Editor.Attach(services.Renderer);
        Editor.SaveRequested += (session, _) =>
        {
            var dialog = new SaveDialog(services, session.ToProject().Pages) { Owner = this };
            dialog.ShowDialog();
            if (dialog.Saved) session.MarkSaved();
        };
        ConvertPage.Attach(services);
        SubmitPage.Attach(services);
        SettingsPage.Attach(services);
        TabConvert.IsChecked = true;
    }

    void OnTab(object sender, RoutedEventArgs e)
    {
        static Visibility When(bool? on) => on == true ? Visibility.Visible : Visibility.Collapsed;
        ConvertPage.Visibility = When(TabConvert.IsChecked);
        Editor.Visibility = When(TabEdit.IsChecked);
        SubmitPage.Visibility = When(TabSubmit.IsChecked);
        SettingsPage.Visibility = When(TabSettings.IsChecked);
    }

    /// <summary>탐색기 오른쪽 단추나 다른 창에서 넘어온 파일을 연다.</summary>
    public async Task OpenAsync(LaunchRequest request)
    {
        if (request.Files.Count == 0) return;
        if (request.Action == LaunchAction.Edit)
        {
            TabEdit.IsChecked = true;
            await Editor.AddFilesAsync(request.Files);
        }
        else
        {
            TabConvert.IsChecked = true;
            // 용량 줄이기는 형식을 바꾸는 일이 아니므로 받은 파일의 형식을 그대로 쓴다
            OutputFormat? target = request.Action switch
            {
                LaunchAction.Convert => request.Target,
                LaunchAction.Shrink => OutputFormatInfo.Parse(System.IO.Path.GetExtension(request.Files[0])) ?? OutputFormat.Jpg,
                _ => null,
            };
            await ConvertPage.AddAsync(request.Files, target, request.Action == LaunchAction.Shrink ? QualityPreset.Small : null);
        }
    }

    bool leaving;

    public bool HasUnfinishedWork => ConvertPage.IsRunning || SubmitPage.IsRunning || Editor.HasUnsavedEdits;

    protected override void OnClosing(CancelEventArgs e)
    {
        base.OnClosing(e);
        if (leaving) { e.Cancel = !stopped; return; }
        if ((ConvertPage.IsRunning || SubmitPage.IsRunning)
            && MessageBox.Show(this, "아직 바꾸는 중입니다. 멈추고 닫을까요?", "서류 변환", MessageBoxButton.YesNo, MessageBoxImage.Warning, MessageBoxResult.No) != MessageBoxResult.Yes) e.Cancel = true;
        else if (!Editor.ConfirmLeave()) e.Cancel = true;
        else if (ConvertPage.IsRunning || SubmitPage.IsRunning)
        {
            // 쓰다 만 파일이 남지 않도록 하던 일을 멈춘 뒤에 닫는다
            e.Cancel = leaving = true;
            IsEnabled = false;
            _ = StopThenCloseAsync();
        }
        else SubmitPage.DropPlan();
    }

    bool stopped;

    async Task StopThenCloseAsync()
    {
        Title += " - 멈추는 중";
        await System.Windows.Threading.Dispatcher.Yield();
        await Task.WhenAll(ConvertPage.StopAsync(), SubmitPage.StopAsync());
        SubmitPage.DropPlan();
        stopped = true;
        Close();
    }
}
