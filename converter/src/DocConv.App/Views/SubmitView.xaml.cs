using System.Collections.ObjectModel;
using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Media;
using DocConv.Core;
using DocConv.Session;
using Microsoft.Win32;

namespace DocConv.App.Views;

public sealed record SubmitFile(int Order, string Path)
{
    public string Name => System.IO.Path.GetFileName(Path);
    public string Size { get; } = File.Exists(Path) ? SizeText.Format(new FileInfo(Path).Length) : "";
}

/// <summary>제출처 기준에 맞춰 만들고, 검사 결과를 보여 준 뒤 저장한다.</summary>
public partial class SubmitView : UserControl
{
    static readonly OutputFormat[] Formats = [OutputFormat.Pdf, OutputFormat.Jpg, OutputFormat.Png, OutputFormat.Tiff, OutputFormat.Hwpx, OutputFormat.Docx, OutputFormat.Xlsx];

    readonly ObservableCollection<SubmitFile> files = [];
    AppServices services = null!;
    SubmissionPlan? plan;
    CancellationTokenSource? running;
    bool showing;

    public SubmitView()
    {
        InitializeComponent();
        Files.ItemsSource = files;
        foreach (var f in Formats) FormatPick.Children.Add(new CheckBox { Content = OutputFormatInfo.Label(f), Tag = f, Margin = new(0, 0, 14, 0) });
        Unloaded += (_, _) => DropPlan();
        // 기준을 고치면 앞서 만든 결과는 그 기준으로 검사한 것이 아니다
        Options.AddHandler(TextBoxBase.TextChangedEvent, new TextChangedEventHandler(OnCriteria));
        Options.AddHandler(ToggleButton.CheckedEvent, new RoutedEventHandler(OnCriteria));
        Options.AddHandler(ToggleButton.UncheckedEvent, new RoutedEventHandler(OnCriteria));
    }

    void OnCriteria(object sender, RoutedEventArgs e)
    {
        if (e.OriginalSource is TextBox or CheckBox or RadioButton) DropPlan();
    }

    public bool IsRunning => running is not null;

    public void Attach(AppServices app)
    {
        services = app;
        ShowProfiles(app.Settings.LastProfile);
        Refresh();
    }

    void ShowProfiles(string? select)
    {
        showing = true;
        ProfileBox.ItemsSource = services.Settings.Profiles;
        showing = false;
        ProfileBox.SelectedItem = services.Settings.Profiles.FirstOrDefault(p => p.Name == select) ?? services.Settings.Profiles.FirstOrDefault();
    }

    void OnProfile(object sender, SelectionChangedEventArgs e)
    {
        if (showing || ProfileBox.SelectedItem is not SubmissionProfile p) return;
        services.Update(s => s with { LastProfile = p.Name });
        foreach (CheckBox c in FormatPick.Children) c.IsChecked = p.AllowedFormats.Contains((OutputFormat)c.Tag);
        TotalBox.Text = Labels.Megabytes(p.MaxTotalBytes);
        EachBox.Text = Labels.Megabytes(p.MaxBytesPerFile);
        CountBox.Text = p.MaxFiles?.ToString() ?? "";
        NameLengthBox.Text = p.MaxNameLength?.ToString() ?? "";
        ExampleBox.Visibility = p.IsExample ? Visibility.Visible : Visibility.Collapsed;
        ExampleText.Text = p.IsExample ? $"예시입니다. {p.Note}\n출처: {p.Source} ({p.CheckedDate:yyyy-MM-dd} 확인)" : "";
        DropPlan();
    }

    /// <summary>화면에 적힌 기준. 잘못 적은 칸이 있으면 알리고 null.</summary>
    SubmissionProfile? ReadProfile()
    {
        bool bad = false;
        void Complain(TextBox box, string text)
        {
            if (bad) return;
            bad = true;
            Say(text);
            box.Focus();
        }
        long? Size(TextBox box)
        {
            var value = Labels.Megabytes(box.Text);
            if (value is null && box.Text.Trim().Length > 0) Complain(box, "용량은 숫자로 적어 주세요. 예: 5");
            return value;
        }
        int? Number(TextBox box, string text)
        {
            int? value = int.TryParse(box.Text.Trim(), out int n) && n > 0 ? n : null;
            if (value is null && box.Text.Trim().Length > 0) Complain(box, text);
            return value;
        }
        var chosen = ProfileBox.SelectedItem as SubmissionProfile ?? new("직접 정하기");
        var profile = chosen with
        {
            AllowedFormats = [.. FormatPick.Children.OfType<CheckBox>().Where(c => c.IsChecked == true).Select(c => (OutputFormat)c.Tag)],
            MaxTotalBytes = Size(TotalBox),
            MaxBytesPerFile = Size(EachBox),
            MaxFiles = Number(CountBox, "파일 수는 1 이상의 숫자로 적어 주세요."),
            MaxNameLength = Number(NameLengthBox, "이름 글자 수는 1 이상의 숫자로 적어 주세요."),
        };
        return bad ? null : profile;
    }

    void OnKeepProfile(object sender, RoutedEventArgs e)
    {
        if (ReadProfile() is not { } p) return;
        var dialog = new NameDialog("이 기준의 이름", p.IsExample ? p.Name.Replace(" (예시)", "") : p.Name) { Owner = Window.GetWindow(this) };
        if (dialog.ShowDialog() != true) return;
        p = p with { Name = dialog.Value, IsExample = false, Source = "직접 적음", SourceUrl = null, CheckedDate = DateOnly.FromDateTime(DateTime.Now), Note = "" };
        var list = services.Settings.Profiles.ToList();
        int at = list.FindIndex(x => x.Name == p.Name);
        if (at >= 0) list[at] = p; else list.Add(p);
        if (services.Update(s => s with { Profiles = list, LastProfile = p.Name }) is { } problem) Say(problem);
        ShowProfiles(p.Name);
    }

    void OnDeleteProfile(object sender, RoutedEventArgs e)
    {
        if (ProfileBox.SelectedItem is not SubmissionProfile p || services.Settings.Profiles.Count < 2) return;
        if (MessageBox.Show(Window.GetWindow(this), $"'{p.Name}' 기준을 지울까요?", "서류 변환", MessageBoxButton.YesNo, MessageBoxImage.Question, MessageBoxResult.No) != MessageBoxResult.Yes) return;
        services.Update(s => s with { Profiles = [.. s.Profiles.Where(x => x.Name != p.Name)] });
        ShowProfiles(null);
    }

    public void AddFiles(IEnumerable<string> paths)
    {
        foreach (string p in paths.Where(File.Exists)) files.Add(new(files.Count + 1, Path.GetFullPath(p)));
        Changed();
    }

    void OnAdd(object sender, RoutedEventArgs e)
    {
        var d = new OpenFileDialog { Multiselect = true, Title = "낼 서류 고르기", Filter = "모든 파일|*.*" };
        if (d.ShowDialog() == true) AddFiles(d.FileNames);
    }

    void OnDrop(object sender, DragEventArgs e)
    {
        if (!IsRunning && e.Data.GetData(DataFormats.FileDrop) is string[] dropped) AddFiles(dropped.Order(NaturalOrder.Instance));
    }

    void OnUp(object sender, RoutedEventArgs e) => Move(-1);
    void OnDown(object sender, RoutedEventArgs e) => Move(1);

    void Move(int by)
    {
        int at = Files.SelectedIndex, to = at + by;
        if (at < 0 || to < 0 || to >= files.Count) return;
        files.Move(at, to);
        Changed();
        Files.SelectedIndex = to;
    }

    void OnRemove(object sender, RoutedEventArgs e)
    {
        int at = Files.SelectedIndex;
        if (at < 0) return;
        files.RemoveAt(at);
        Changed();
        Files.SelectedIndex = Math.Min(at, files.Count - 1);
    }

    void OnSelect(object sender, SelectionChangedEventArgs e) => Refresh();

    void Changed()
    {
        for (int i = 0; i < files.Count; i++) if (files[i].Order != i + 1) files[i] = files[i] with { Order = i + 1 };
        DropPlan();
        Refresh();
    }

    async void OnRun(object sender, RoutedEventArgs e)
    {
        if (running is { } now) { now.Cancel(); RunButton.IsEnabled = false; return; }
        await PrepareAsync();
    }

    Task current = Task.CompletedTask;

    public Task PrepareAsync() => IsRunning ? Task.CompletedTask : current = PrepareCoreAsync();

    /// <summary>하던 일을 멈추고 끝날 때까지 기다린다.</summary>
    public async Task StopAsync()
    {
        running?.Cancel();
        try { await current; }
        catch (Exception) { /* 닫는 중이라 알릴 곳이 없다 */ }
    }

    async Task PrepareCoreAsync()
    {
        if (files.Count == 0 || ReadProfile() is not { } profile) return;
        DropPlan();
        var mode = ModePdf.IsChecked == true ? BundleMode.OnePdf : ModeZip.IsChecked == true ? BundleMode.Zip : BundleMode.Separate;
        string name = BundleBox.Text.Trim();
        var request = new SubmissionRequest([.. files.Select(f => f.Path)], profile, mode, services.Settings.ToConvertOptions(), name.Length > 0 ? name : "제출서류");
        using var cancel = new CancellationTokenSource();
        running = cancel;
        Progress.Value = 0;
        Refresh();
        try
        {
            var progress = new Progress<double>(v => Progress.Value = v); // 화면 스레드에서 만들어야 알림이 화면 스레드로 온다
            var made = await Task.Run(() => services.Planner.PrepareAsync(request, progress, cancel.Token));
            plan = made;
            ShowPlan(made, profile);
        }
        catch (OperationCanceledException) { }
        catch (Exception ex) { Say("만들지 못했습니다. " + EngineMessage.Of(ex)); }
        finally { running = null; Refresh(); }
    }

    void ShowPlan(SubmissionPlan p, SubmissionProfile profile)
    {
        ResultBox.Visibility = Visibility.Visible;
        bool errors = p.Issues.Any(i => i.Issue.Level == IssueLevel.Error), checks = p.Issues.Any(i => i.Issue.Level == IssueLevel.Warning);
        ResultTitle.Text = !p.Ready ? "만들지 못했습니다" : errors ? "이대로 내면 반려될 수 있습니다" : checks ? "확인할 것이 있습니다" : "검사를 통과했습니다";
        ResultTitle.Foreground = (Brush)FindResource(!p.Ready || errors ? "Warn" : checks ? "Check" : "Good");
        ResultSize.Text = !p.Ready ? "" : profile.MaxTotalBytes is { } max ? $"합계 {SizeText.Format(p.TotalBytes)} / {SizeText.Format(max)}" : $"합계 {SizeText.Format(p.TotalBytes)}";
        SaveButton.Visibility = p.Ready ? Visibility.Visible : Visibility.Collapsed;
        ResultLines.Children.Clear();
        void Line(string text, string brush, Thickness margin) => ResultLines.Children.Add(new TextBlock { Text = text, Foreground = (Brush)FindResource(brush), Margin = margin });
        void Issues(IEnumerable<SubmissionIssue> list)
        {
            foreach (var i in list.OrderByDescending(i => i.Issue.Level))
                Line(i.Issue.Message, i.Issue.Level switch { IssueLevel.Error => "Warn", IssueLevel.Warning => "Check", _ => "Sub" }, new(16, 2, 0, 0));
        }
        foreach (string f in p.Files)
        {
            Line($"{Path.GetFileName(f)}   {SizeText.Format(new FileInfo(f).Length)}", "Ink", new(0, 6, 0, 0));
            Issues(p.Issues.Where(i => i.Path == f));
        }
        foreach (var group in p.Issues.Where(i => i.Path is null || !p.Files.Contains(i.Path)).GroupBy(i => i.Path))
        {
            if (group.Key is { } path) Line(Path.GetFileName(path), "Ink", new(0, 6, 0, 0));
            Issues(group);
        }
    }

    void OnSave(object sender, RoutedEventArgs e)
    {
        if (plan is not { Ready: true } p) return;
        if (p.Issues.Any(i => i.Issue.Level == IssueLevel.Error) && MessageBox.Show(Window.GetWindow(this), "기준에 맞지 않는 것이 있습니다. 그래도 저장할까요?", "서류 변환", MessageBoxButton.YesNo, MessageBoxImage.Warning, MessageBoxResult.No) != MessageBoxResult.Yes) return;
        var d = new OpenFolderDialog { Title = "제출 서류를 저장할 폴더" };
        if (d.ShowDialog() != true) return;
        try
        {
            var saved = p.Save(d.FolderName);
            ResultTitle.Text = $"{saved.Count}개를 저장했습니다";
            ResultTitle.Foreground = (Brush)FindResource("Good");
        }
        catch (PublishException ex) { Say(ex.Message); }
    }

    /// <summary>만든 결과를 버리고 작업 폴더를 지운다.</summary>
    public void DropPlan()
    {
        plan?.Dispose();
        plan = null;
        ResultBox.Visibility = Visibility.Collapsed;
    }

    void Say(string text) => MessageBox.Show(Window.GetWindow(this), text, "서류 변환", MessageBoxButton.OK, MessageBoxImage.Information);

    void Refresh()
    {
        bool busy = IsRunning;
        EmptyState.Visibility = files.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
        Options.IsEnabled = Files.IsEnabled = AddButton.IsEnabled = !busy;
        int at = Files.SelectedIndex;
        UpButton.IsEnabled = !busy && at > 0;
        DownButton.IsEnabled = !busy && at >= 0 && at < files.Count - 1;
        RemoveButton.IsEnabled = !busy && at >= 0;
        RunButton.Content = busy ? "멈추기" : "만들고 검사하기";
        RunButton.IsEnabled = busy || files.Count > 0;
        Progress.Visibility = busy ? Visibility.Visible : Visibility.Collapsed;
    }
}
