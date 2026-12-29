using System.Collections.ObjectModel;
using System.ComponentModel;
using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using DocConv.Core;
using DocConv.Session;
using Microsoft.Win32;

namespace DocConv.App.Views;

/// <summary>변환 목록의 한 줄</summary>
public sealed class FileRow(DetectedFile file) : INotifyPropertyChanged
{
    OutputFormat target;
    bool possible = true;
    double? running;
    JobResult? result;

    public DetectedFile File { get; } = file;
    /// <summary>용량만 줄일 파일이면 그 파일의 형식. 화면에서 고른 형식 대신 쓴다.</summary>
    public OutputFormat? Own { get; set; }
    public string Path => File.Path;
    public string Name { get; } = System.IO.Path.GetFileName(file.Path);
    public JobResult? Result => result;
    public bool Possible => possible;
    public string Route => $"{KindInfo.Label(File.Kind)} → {OutputFormatInfo.Label(target)}";

    public string Size => result is { Outputs.Count: > 0 } r
        ? $"{SizeText.Format(r.BytesBefore)} → {SizeText.Format(r.BytesAfter)}{Change(r)}" : SizeText.Format(File.Length);

    public string State => result is { } r ? Labels.Status(r.Status) : running is { } p ? (p > 0 ? $"{p:P0}" : "하는 중") : possible ? "" : "못 바꿈";
    public Brush StateBrush => result is null && !possible ? Labels.StatusBrush(ResultStatus.Failed) : Labels.StatusBrush(result?.Status);

    public string Note => result is { } r
        ? r.Reason + (r.Engine.Length > 0 && r.Status != ResultStatus.Failed ? (r.Reason.Length > 0 ? " · " : "") + r.Engine : "")
        : File.RefusalReason ?? (possible ? File.Encrypted ? "여는 암호가 걸려 있습니다. 오른쪽에 암호를 적어 주세요." : "" : "이 PC에서는 이 형식으로 바꿀 수 없습니다.");

    public Brush NoteBrush => (Brush)Application.Current.FindResource(result?.Status == ResultStatus.Failed || result is null && !possible ? "Warn" : result?.Status == ResultStatus.NeedsCheck ? "Check" : "Sub");
    public Visibility NoteVisible => Note.Length > 0 ? Visibility.Visible : Visibility.Collapsed;
    public string Spoken => $"{Name}, {Route}, {State} {Note}";

    static string Change(JobResult r) => r.BytesBefore == 0 ? "" : ((double)r.BytesAfter / r.BytesBefore - 1) is var d && Math.Abs(d) >= 0.005 ? $" ({(d > 0 ? "+" : "−")}{Math.Abs(d):P0})" : "";

    public void SetTarget(OutputFormat to, bool canConvert)
    {
        if (target != to) result = null;
        (target, possible) = (to, canConvert);
        Notify();
    }

    public void SetRunning(double? progress) { running = progress; if (progress is not null) result = null; Notify(); }
    public void SetResult(JobResult? value) { (result, running) = (value, null); Notify(); }

    void Notify() => PropertyChanged?.Invoke(this, new(null));
    public event PropertyChangedEventHandler? PropertyChanged;
}

public partial class ConvertView : UserControl
{
    readonly ObservableCollection<FileRow> rows = [];
    AppServices services = null!;
    CancellationTokenSource? running;
    bool ready, adding;

    public ConvertView()
    {
        InitializeComponent();
        Rows.ItemsSource = rows;
        rows.CollectionChanged += (_, _) => Refresh();
    }

    public bool IsRunning => running is not null;

    public void Attach(AppServices app)
    {
        services = app;
        var s = app.Settings;
        TargetBox.ItemsSource = Enum.GetValues<OutputFormat>().Select(Labels.Of).ToArray();
        TargetBox.SelectedItem = Labels.Of(s.Target);
        ContentBox.ItemsSource = Labels.Content;
        ContentBox.SelectedItem = Labels.Content.First(c => c.Value == s.Content);
        ColorBox.ItemsSource = Labels.Color;
        ColorBox.SelectedIndex = 0;
        foreach (var q in Labels.Quality)
        {
            var b = new RadioButton { Content = q.Name, Tag = q.Value, GroupName = "quality", Style = (Style)FindResource("Segment"), IsChecked = q.Value == s.Quality };
            b.Checked += OnOption;
            QualityPick.Children.Add(b);
        }
        StripBox.IsChecked = s.StripMetadata;
        app.SettingsChanged += () => { ShowFolder(); Retarget(); };
        ready = true;
        ShowFolder();
        Refresh();
    }

    QualityPreset Quality => (QualityPreset)QualityPick.Children.OfType<RadioButton>().First(b => b.IsChecked == true).Tag;
    OutputFormat Target => ((Choice<OutputFormat>)TargetBox.SelectedItem).Value;

    public async Task AddAsync(IEnumerable<string> paths, OutputFormat? target = null, QualityPreset? quality = null, bool keepFormat = false)
    {
        adding = true;
        if (target is { } t) TargetBox.SelectedItem = Labels.Of(t);
        if (quality is { } q) QualityPick.Children.OfType<RadioButton>().First(b => (QualityPreset)b.Tag == q).IsChecked = true;
        adding = false;
        paths = [.. paths];
        var known = rows.Select(r => r.Path).ToHashSet(StringComparer.OrdinalIgnoreCase);
        var files = await Task.Run(() => Expand(paths).Where(known.Add).Select(FileDetector.Detect).ToArray());
        foreach (var f in files) rows.Add(new(f));
        if (keepFormat)
        {
            var asked = await Task.Run(() => Expand(paths).ToHashSet(StringComparer.OrdinalIgnoreCase));
            foreach (var r in rows.Where(r => asked.Contains(r.Path))) r.Own = SameFormat(r.File.Kind);
        }
        Retarget();
    }

    /// <summary>용량 줄이기는 형식을 바꾸는 일이 아니다. BMP는 줄지 않아 PNG로, 쓰지 못하는 형식은 JPG로 한다.</summary>
    static OutputFormat SameFormat(FileKind kind) =>
        kind == FileKind.Bmp ? OutputFormat.Png : Enum.GetValues<OutputFormat>().Cast<OutputFormat?>().FirstOrDefault(f => OutputFormatInfo.Kind(f!.Value) == kind) ?? OutputFormat.Jpg;

    static IEnumerable<string> Expand(IEnumerable<string> paths)
    {
        foreach (string p in paths)
            if (Directory.Exists(p))
                foreach (string f in Directory.EnumerateFiles(p, "*", new EnumerationOptions { RecurseSubdirectories = true, IgnoreInaccessible = true, AttributesToSkip = FileAttributes.Hidden | FileAttributes.System })
                             .Where(f => !Path.GetFileName(f).StartsWith("~$")).Order(NaturalOrder.Instance)) yield return f;
            else yield return Path.GetFullPath(p);
    }

    /// <param name="keepFinished">방금 끝난 결과는 그대로 두고 새로 들어온 파일만 다시 본다</param>
    void Retarget(bool keepFinished = false)
    {
        if (!ready || IsRunning) return;
        foreach (var r in rows.Where(r => r.Result is null || !keepFinished)) r.SetTarget(r.Own ?? Target, services.Conversion.CanConvert(r.File, r.Own ?? Target));
        Refresh();
    }

    void OnOption(object sender, RoutedEventArgs e)
    {
        if (!ready) return;
        // 사용자가 형식을 직접 고르면 모든 파일에 쓴다
        if (sender == TargetBox && !adding) foreach (var r in rows) r.Own = null;
        services.Update(s => s with { Target = Target, Quality = Quality, Content = ((Choice<ContentType>)ContentBox.SelectedItem).Value, StripMetadata = StripBox.IsChecked == true });
        Retarget();
    }

    void ShowFolder()
    {
        FolderText.Text = services.Settings.OutputFolder ?? "원본 파일과 같은 폴더";
        SameFolderButton.IsEnabled = services.Settings.OutputFolder is not null;
    }

    void OnPickFolder(object sender, RoutedEventArgs e)
    {
        var d = new OpenFolderDialog { Title = "결과를 저장할 폴더" };
        if (d.ShowDialog() == true) services.Update(s => s with { OutputFolder = d.FolderName });
    }

    void OnSameFolder(object sender, RoutedEventArgs e) => services.Update(s => s with { OutputFolder = null });

    async void OnAddFiles(object sender, RoutedEventArgs e)
    {
        var d = new OpenFileDialog { Multiselect = true, Title = "바꿀 파일 고르기", Filter = "모든 파일|*.*" };
        if (d.ShowDialog() == true) await AddAsync(d.FileNames);
    }

    async void OnAddFolder(object sender, RoutedEventArgs e)
    {
        var d = new OpenFolderDialog { Title = "안의 파일을 모두 넣을 폴더", Multiselect = true };
        if (d.ShowDialog() == true) await AddAsync(d.FolderNames);
    }

    async void OnDrop(object sender, DragEventArgs e)
    {
        if (!IsRunning && e.Data.GetData(DataFormats.FileDrop) is string[] files) await AddAsync(files);
    }

    void OnRowsKey(object sender, KeyEventArgs e)
    {
        if (e.Key == Key.Delete && !IsRunning) OnRemove(sender, e);
    }

    void OnRemove(object sender, RoutedEventArgs e)
    {
        foreach (var r in Rows.SelectedItems.Cast<FileRow>().ToArray()) rows.Remove(r);
    }

    void OnClear(object sender, RoutedEventArgs e) => rows.Clear();

    ConvertOptions? ReadOptions()
    {
        long? limit = Labels.Megabytes(LimitBox.Text);
        if (limit is null && LimitBox.Text.Trim().Length > 0) { Warn("용량은 숫자로 적어 주세요. 예: 5", LimitBox); return null; }
        int? side = int.TryParse(LongSideBox.Text.Trim(), out int px) && px is >= 16 and <= 100_000 ? px : null;
        if (side is null && LongSideBox.Text.Trim().Length > 0) { Warn("그림 긴 변은 16 이상의 숫자로 적어 주세요. 예: 2000", LongSideBox); return null; }
        return services.Settings.ToConvertOptions() with
        {
            Quality = Quality,
            Color = ((Choice<ColorMode>)ColorBox.SelectedItem).Value,
            MaxBytes = limit,
            MaxLongSide = side,
            SplitPages = SplitBox.IsChecked == true,
            Password = PasswordInput.Password.Length > 0 ? PasswordInput.Password : null,
        };
    }

    void Warn(string text, Control focus)
    {
        MessageBox.Show(Window.GetWindow(this), text, "서류 변환", MessageBoxButton.OK, MessageBoxImage.Information);
        focus.Focus();
    }

    async void OnRun(object sender, RoutedEventArgs e)
    {
        if (running is { } now) { now.Cancel(); RunButton.IsEnabled = false; return; }
        await RunAsync([.. rows.Where(r => r.Possible)]);
    }

    async void OnRetry(object sender, RoutedEventArgs e) =>
        await RunAsync([.. rows.Where(r => r.Possible && r.Result?.Status is ResultStatus.Failed or ResultStatus.Canceled)]);

    Task current = Task.CompletedTask;

    public Task RunAsync(IReadOnlyList<FileRow> work) => IsRunning ? Task.CompletedTask : current = RunCoreAsync(work);

    /// <summary>하던 일을 멈추고 끝날 때까지 기다린다.</summary>
    public async Task StopAsync()
    {
        running?.Cancel();
        try { await current; }
        catch (Exception) { /* 닫는 중이라 알릴 곳이 없다 */ }
    }

    async Task RunCoreAsync(IReadOnlyList<FileRow> work)
    {
        if (work.Count == 0 || IsRunning || ReadOptions() is not { } options) return;
        var s = services.Settings;
        var jobs = work.Select((r, i) => new ConversionJob(r.Path, r.Own ?? Target, options, s.OutputFolder) { Naming = new(s.NameTemplate), Number = i + 1 }).ToArray();
        using var cancel = new CancellationTokenSource();
        running = cancel;
        foreach (var r in work) { r.SetTarget(r.Own ?? Target, true); r.SetResult(null); }
        Refresh();
        int done = 0;
        var progress = new Progress<BatchProgress>(p =>
        {
            if (running is null) return;
            if (p.Result is { } result) { work[p.Index].SetResult(result); done++; }
            else if (work[p.Index].Result is null) work[p.Index].SetRunning(p.ItemProgress);
            Progress.Value = p.Overall;
            SummaryText.Text = $"{p.Total}개 중 {done}개를 마쳤습니다.";
        });
        try
        {
            var results = await Task.Run(() => new BatchRunner(services.Conversion, s.Parallel).RunAsync(jobs, progress, cancel.Token));
            for (int i = 0; i < work.Count; i++) work[i].SetResult(results[i]);
        }
        finally { running = null; }
        Retarget(keepFinished: true);
    }

    void OnReport(object sender, RoutedEventArgs e)
    {
        var d = new OpenFolderDialog { Title = "결과표를 저장할 폴더" };
        if (d.ShowDialog() != true) return;
        try
        {
            var files = ReportWriter.Save([.. rows.Select(r => r.Result).OfType<JobResult>()], d.FolderName, DateTime.Now, services.Paths);
            SummaryText.Text = $"결과표를 저장했습니다: {string.Join(", ", files.Select(Path.GetFileName))}";
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) { Warn("결과표를 저장하지 못했습니다. " + EngineMessage.Of(ex), ReportButton); }
    }

    void Refresh()
    {
        if (!ready) return;
        bool busy = IsRunning;
        EmptyState.Visibility = rows.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
        CountText.Text = rows.Count == 0 ? "" : $"파일 {rows.Count}개 · {SizeText.Format(rows.Sum(r => r.File.Length))}";
        foreach (var b in (Control[])[AddButton, AddFolderButton]) b.IsEnabled = !busy;
        RemoveButton.IsEnabled = ClearButton.IsEnabled = !busy && rows.Count > 0;
        Options.IsEnabled = !busy;
        int possible = rows.Count(r => r.Possible);
        RunButton.Content = busy ? "멈추기" : possible == 0 ? "바꾸기" : rows.All(r => !r.Possible || r.Result is not null) ? "모두 다시 바꾸기" : $"{possible}개 바꾸기";
        RunButton.IsEnabled = busy || possible > 0;
        var results = rows.Select(r => r.Result).OfType<JobResult>().ToArray();
        ProgressBox.Visibility = busy || results.Length > 0 ? Visibility.Visible : Visibility.Collapsed;
        Progress.Visibility = busy ? Visibility.Visible : Visibility.Collapsed;
        DoneButtons.Visibility = busy ? Visibility.Collapsed : Visibility.Visible;
        if (busy) { Progress.Value = 0; SummaryText.Text = "준비하고 있습니다."; return; }
        int Count(ResultStatus status) => results.Count(r => r.Status == status);
        var parts = Enum.GetValues<ResultStatus>().Where(x => Count(x) > 0).Select(x => $"{Labels.Status(x)} {Count(x)}개");
        SummaryText.Text = string.Join(" · ", parts) + (Count(ResultStatus.NeedsCheck) > 0 ? ". 확인 필요한 파일은 열어서 원본과 견주어 보세요." : "");
        RetryButton.Visibility = Count(ResultStatus.Failed) + Count(ResultStatus.Canceled) > 0 ? Visibility.Visible : Visibility.Collapsed;
    }
}
