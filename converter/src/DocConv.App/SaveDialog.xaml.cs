using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using DocConv.Core;
using DocConv.Session;
using Microsoft.Win32;

namespace DocConv.App;

/// <summary>편집한 쪽을 새 파일로 저장하는 창. 저장이 끝나면 결과를 보여 준다.</summary>
public partial class SaveDialog : Window
{
    readonly AppServices services;
    readonly IReadOnlyList<EditPage> pages;
    CancellationTokenSource? running;
    IReadOnlyList<string> saved = [];

    public bool IsRunning => running is not null;
    public bool Saved => saved.Count > 0;

    public SaveDialog(AppServices services, IReadOnlyList<EditPage> pages)
    {
        (this.services, this.pages) = (services, pages);
        InitializeComponent();
        Heading.Text = $"{pages.Count}쪽을 새 파일로 저장";
        QualityBox.ItemsSource = Labels.Quality;
        QualityBox.SelectedItem = Labels.Quality.First(q => q.Value == services.Settings.Quality);
        string first = pages[0].SourcePath;
        NameBox.Text = Path.GetFileNameWithoutExtension(first) + " 정리";
        FolderBox.Text = services.Settings.OutputFolder ?? Path.GetDirectoryName(first) ?? "";
        FormatBox.ItemsSource = PageExporter.Formats.Select(Labels.Of).ToArray();
        FormatBox.SelectedIndex = 0;
    }

    OutputFormat Format => ((Choice<OutputFormat>)FormatBox.SelectedItem).Value;

    void OnFormat(object sender, SelectionChangedEventArgs e)
    {
        PasswordPart.Visibility = Format == OutputFormat.Pdf ? Visibility.Visible : Visibility.Hidden;
        int lost = 0;
        try { lost = services.Exporter.PagesLosingText(pages, Format); }
        catch (Exception) { /* 원본을 읽지 못하면 저장할 때 이유를 알린다 */ }
        LossText.Text = lost > 0 ? $"{lost}쪽이 그림으로 바뀌어 글자를 찾거나 복사할 수 없게 됩니다." + (pages.Any(p => p.Edits.Masks.Count > 0) ? " 가린 내용이 남지 않도록 모든 쪽을 새로 그립니다." : "")
            : Format != OutputFormat.Pdf && pages.Count > 1 ? $"쪽마다 파일 하나씩, 모두 {pages.Count}개가 만들어집니다." : "";
        LossBox.Visibility = LossText.Text.Length > 0 ? Visibility.Visible : Visibility.Collapsed;
    }

    void OnPickFolder(object sender, RoutedEventArgs e)
    {
        var d = new OpenFolderDialog { Title = "저장할 폴더", InitialDirectory = Directory.Exists(FolderBox.Text) ? FolderBox.Text : "" };
        if (d.ShowDialog(this) == true) FolderBox.Text = d.FolderName;
    }

    async void OnSave(object sender, RoutedEventArgs e) => await SaveAsync();

    public async Task SaveAsync()
    {
        long? limit = Labels.Megabytes(LimitBox.Text);
        if (limit is null && LimitBox.Text.Trim().Length > 0) { Show("용량은 숫자로 적어 주세요. 예: 5", "Warn"); LimitBox.Focus(); return; }
        if (NameBox.Text.Trim().Length == 0) { Show("파일 이름을 적어 주세요.", "Warn"); NameBox.Focus(); return; }
        if (!Path.IsPathFullyQualified(FolderBox.Text.Trim())) { Show("저장할 폴더를 골라 주세요.", "Warn"); return; }

        if (Privacy.HasResidentNumber(NameBox.Text) && MessageBox.Show(this, "파일 이름에 주민등록번호처럼 보이는 숫자가 있습니다. 이대로 저장할까요?", "서류 변환", MessageBoxButton.YesNo, MessageBoxImage.Warning, MessageBoxResult.No) != MessageBoxResult.Yes) { NameBox.Focus(); return; }

        var options = services.Settings.ToConvertOptions() with { Quality = ((Choice<QualityPreset>)QualityBox.SelectedItem).Value, MaxBytes = limit };
        var request = new ExportRequest(pages, Format, FolderBox.Text.Trim(), NameBox.Text.Trim(), options)
        {
            Password = Format == OutputFormat.Pdf && PasswordInput.Password.Length > 0 ? PasswordInput.Password : null,
        };
        using var cancel = new CancellationTokenSource();
        running = cancel;
        Busy(true);
        try
        {
            var result = await services.Exporter.SaveAsync(request, new Progress<double>(v => Progress.Value = v), cancel.Token);
            saved = result.Outputs;
            string notes = string.Concat(result.Issues.Where(i => !result.Saved || i.Level != IssueLevel.Info || i.Code == "quality-lowered").Select(i => "\n" + i.Message));
            if (result.Saved) Show($"저장했습니다. {Path.GetFileName(saved[0])}{(saved.Count > 1 ? $" 등 {saved.Count}개" : "")}, {SizeText.Format(result.Bytes)}{notes}", notes.Length > 0 ? "Check" : "Good");
            else Show("저장하지 않았습니다." + notes, "Warn");
        }
        catch (OperationCanceledException) { Show("저장을 멈췄습니다. 만들어진 파일은 없습니다.", "Sub"); }
        finally { running = null; Busy(false); }
    }

    void Busy(bool on)
    {
        Fields.IsEnabled = !on && !Saved;
        SaveButton.Visibility = Saved ? Visibility.Collapsed : Visibility.Visible;
        SaveButton.IsEnabled = !on;
        OpenButton.Visibility = Saved ? Visibility.Visible : Visibility.Collapsed;
        CloseButton.Content = on ? "멈추기" : Saved ? "닫기" : "취소";
        Progress.Visibility = on ? Visibility.Visible : Visibility.Collapsed;
        if (on) Message.Visibility = Visibility.Collapsed;
    }

    void Show(string text, string brush)
    {
        (Message.Text, Message.Foreground, Message.Visibility) = (text, (Brush)FindResource(brush), Visibility.Visible);
    }

    void OnClose(object sender, RoutedEventArgs e)
    {
        if (running is { } r) r.Cancel();
        else Close();
    }

    void OnClosing(object sender, CancelEventArgs e)
    {
        if (running is not { } r) return;
        r.Cancel();
        e.Cancel = true;
    }

    void OnOpenFolder(object sender, RoutedEventArgs e)
    {
        try { Process.Start(new ProcessStartInfo("explorer.exe") { ArgumentList = { "/select,", saved[0] } }); }
        catch (Win32Exception) { Show("폴더를 열지 못했습니다. " + Path.GetDirectoryName(saved[0]), "Warn"); }
    }
}
