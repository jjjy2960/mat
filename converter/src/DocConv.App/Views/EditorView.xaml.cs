using System.Collections.ObjectModel;
using System.ComponentModel;
using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Input;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using DocConv.App.Controls;
using DocConv.Core;
using DocConv.Session;
using Microsoft.Win32;

namespace DocConv.App.Views;

public enum EditorTool { Corner, Crop, Clean, Stain, Mask, Mark, Sign, Number, Layout }

/// <summary>쪽 목록 한 줄</summary>
public sealed class PageRow(EditorSession session, SessionPage page, int index) : INotifyPropertyChanged
{
    BitmapSource? thumb;

    public SessionPage Page { get; } = page;
    public string Title { get; } = $"{index + 1}쪽";
    public string Name { get; } = $"{index + 1}쪽 {Path.GetFileName(page.Page.SourcePath)}";
    public string CheckName { get; } = $"{index + 1}쪽 선택";
    public string Note { get; } = EditSummary.Rows(page.Edits) is { Count: > 0 } r ? $"편집 {r.Count}" : "편집 없음";

    public bool IsChecked
    {
        get => session.Checked.Contains(Page.Id);
        set
        {
            if (value) session.Checked.Add(Page.Id); else session.Checked.Remove(Page.Id);
            CheckedChanged?.Invoke();
        }
    }

    public BitmapSource? Thumb
    {
        get => thumb;
        set { thumb = value; PropertyChanged?.Invoke(this, new(nameof(Thumb))); }
    }

    public event Action? CheckedChanged;
    public event PropertyChangedEventHandler? PropertyChanged;
}

public partial class EditorView : UserControl
{
    readonly EditorSession session = new();
    readonly ObservableCollection<PageRow> rows = [];
    readonly Dictionary<int, (PageEdits Edits, BitmapSource Image)> thumbs = [];
    readonly DispatcherTimer renderDelay = new() { Interval = TimeSpan.FromMilliseconds(40) };

    PageRenderer renderer = null!;
    IPageEditor pageEditor = null!;
    EditorTool tool = EditorTool.Clean;
    bool ready, updating, fullSize;
    int renderVersion, shownPage = -1;
    CancellationTokenSource thumbCancel = new();
    string? signImage, projectPath;
    Point pressAt;
    PageRow? pressRow;

    /// <summary>저장 창을 여는 일은 바깥(주 창)이 한다.</summary>
    public event Action<EditorSession, PageRenderer>? SaveRequested;

    public EditorSession Session => session;

    public EditorView()
    {
        InitializeComponent();
        PageList.ItemsSource = rows;
        updating = true;
        PaperBox.Items.Add(new ComboBoxItem { Content = "모름, 비율만 맞춤" });
        LayoutPaper.Items.Add(new ComboBoxItem { Content = "바꾸지 않음" });
        foreach (var (name, size) in PaperSizes.All)
            foreach (var (label, s) in new[] { ($"{name} 세로", size), ($"{name} 가로", PaperSizes.Landscape(size)) })
            {
                string text = $"{label} ({s.Width:0} × {s.Height:0} mm)";
                PaperBox.Items.Add(new ComboBoxItem { Content = text, Tag = s });
                LayoutPaper.Items.Add(new ComboBoxItem { Content = text, Tag = s });
            }
        PaperBox.SelectedIndex = LayoutPaper.SelectedIndex = 0;
        updating = false;

        session.Changed += Refresh;
        renderDelay.Tick += (_, _) => { renderDelay.Stop(); _ = RenderAsync(); };
        Canvas.QuadChanged += _ => { };
        Canvas.CropChanged += crop => session.Edit(e => CoordinateMap.Crop(e, IsFull(crop) ? null : crop));
        Canvas.Drawn += OnDrawn;
        Canvas.Placed += OnPlaced;
        Canvas.ItemChanged += OnItemChanged;
        Canvas.ItemDeleted += OnItemDeleted;
        Canvas.ItemSelected += SyncMaskColor;
        Canvas.ZoomChanged += () => ZoomText.Text = session.Current is null ? "" : $"{Canvas.Scale * 100 * (fullSize ? 1 : previewRatio):0}%";
        foreach (var s in (Slider[])[AngleSlider, CleanSlider, BrightnessSlider, ContrastSlider, SharpenSlider])
        {
            s.LostMouseCapture += (_, _) => session.EndGesture();
            s.LostKeyboardFocus += (_, _) => session.EndGesture();
            s.PreviewMouseLeftButtonUp += (_, _) => session.EndGesture();
        }
        Drop += (_, e) => { if (e.Data.GetData(DataFormats.FileDrop) is string[] files) _ = AddFilesAsync(files); };
        PreviewKeyDown += OnKey;
    }

    /// <summary>미리보기 크기 / 원본 크기. 원본을 아직 읽지 않았으면 1.</summary>
    double previewRatio = 1;

    public void Attach(PageRenderer pageRenderer)
    {
        renderer = pageRenderer;
        pageEditor = pageRenderer.Editor;
        ready = true;
        Tools.Children.OfType<RadioButton>().First(b => (string)b.Tag == nameof(EditorTool.Clean)).IsChecked = true;
        Refresh();
    }

    static bool IsFull(RectD r) => r is { X: < 0.002, Y: < 0.002, Width: > 0.996, Height: > 0.996 };

    // ---------- 파일 ----------

    async void OnAdd(object sender, RoutedEventArgs e)
    {
        var d = new OpenFileDialog
        {
            Multiselect = true,
            Title = "편집할 파일 고르기",
            Filter = "이미지·PDF|*.pdf;*.jpg;*.jpeg;*.png;*.tif;*.tiff;*.heic;*.heif;*.webp;*.avif;*.bmp;*.gif;*.jp2;*.jxl;*.psd;*.svg|모든 파일|*.*",
        };
        if (d.ShowDialog() == true) await AddFilesAsync(d.FileNames);
    }

    public async Task AddFilesAsync(IEnumerable<string> files)
    {
        var problems = new List<string>();
        var pages = new List<EditPage>();
        BusyTag.Visibility = Visibility.Visible;
        foreach (string file in files.Order(NaturalOrder.Instance))
        {
            try { pages.AddRange(await Task.Run(() => renderer.OpenPages(file))); }
            catch (Exception ex) { problems.Add($"{Path.GetFileName(file)}: {ex.Message}"); }
        }
        BusyTag.Visibility = Visibility.Collapsed;
        session.AddPages(pages);
        if (problems.Count > 0)
            MessageBox.Show(Window.GetWindow(this), "열지 못한 파일이 있습니다.\n\n" + string.Join("\n", problems.Take(10)), "서류 변환", MessageBoxButton.OK, MessageBoxImage.Warning);
    }

    void OnOpenProject(object sender, RoutedEventArgs e)
    {
        if (!ConfirmLeave()) return;
        var d = new OpenFileDialog { Filter = "보관한 편집|*.dcedit" };
        if (d.ShowDialog() != true) return;
        var file = EditProjectStore.Load(d.FileName);
        if (file.Project is null) { Warn($"편집을 불러오지 못했습니다. {file.Error}"); return; }
        if (file.MissingSources.Count > 0)
        {
            Warn("원본 파일을 찾을 수 없습니다. 아래 파일을 원래 자리나 편집 파일과 같은 폴더에 두고 다시 열어 주세요.\n\n" + string.Join("\n", file.MissingSources.Take(10)));
            return;
        }
        session.Load(file.Project);
        projectPath = d.FileName;
    }

    void OnSaveProject(object sender, RoutedEventArgs e)
    {
        var d = new SaveFileDialog { Filter = "보관한 편집|*.dcedit", FileName = projectPath is null ? "편집 보관.dcedit" : Path.GetFileName(projectPath) };
        if (d.ShowDialog() != true) return;
        try
        {
            EditProjectStore.Save(session.ToProject(), d.FileName);
            projectPath = d.FileName;
            session.MarkSaved();
            StatusMessage.Text = "편집을 보관했습니다. 원본 파일을 옮기면 불러올 수 없습니다.";
        }
        catch (Exception ex) { Warn($"편집을 보관하지 못했습니다. {ex.Message}"); }
    }

    /// <summary>보관하지 않은 편집이 있으면 묻는다. 계속해도 되면 true.</summary>
    public bool HasUnsavedEdits => session.IsDirty && session.Pages.Count > 0;

    public bool ConfirmLeave() => !HasUnsavedEdits
        || MessageBox.Show(Window.GetWindow(this), "저장하지 않은 편집이 있습니다. 버리고 계속할까요?", "서류 변환", MessageBoxButton.YesNo, MessageBoxImage.Warning, MessageBoxResult.No) == MessageBoxResult.Yes;

    void OnSave(object sender, RoutedEventArgs e)
    {
        if (session.Pages.Count > 0) SaveRequested?.Invoke(session, renderer);
    }

    void Warn(string text) => MessageBox.Show(Window.GetWindow(this), text, "서류 변환", MessageBoxButton.OK, MessageBoxImage.Warning);

    // ---------- 화면 맞추기 ----------

    void Refresh()
    {
        if (!ready) return;
        updating = true;
        bool any = session.Current is not null;
        EmptyState.Visibility = any ? Visibility.Collapsed : Visibility.Visible;
        foreach (var b in (Control[])[SaveButton, LeftButton, RightButton, KeepButton, SplitButton, RemoveButton, BlankButton]) b.IsEnabled = any;
        Side.IsEnabled = Tools.IsEnabled = any;
        UndoButton.IsEnabled = session.CanUndo;
        RedoButton.IsEnabled = session.CanRedo;

        SyncRows();
        PageCountText.Text = $"쪽 {session.Pages.Count}";
        SyncChecked();

        var e = session.Current?.Edits ?? new();
        if (shownPage != (session.Current?.Id ?? -1))
        {
            shownPage = session.Current?.Id ?? -1;
            fullSize = false;
            Canvas.SetZoom(0);
            Canvas.SetQuad(e.Geometry.Corners ?? DefaultQuad);
            CornerNote.Text = "";
        }
        else if (e.Geometry.Corners is { } corners) Canvas.SetQuad(corners);

        SyncPanels(e);
        SyncItems(e);
        var list = EditSummary.Rows(e);
        EditRows.ItemsSource = list;
        NoEdits.Visibility = list.Count == 0 ? Visibility.Visible : Visibility.Collapsed;
        StatusPage.Text = any ? $"{session.CurrentIndex + 1} / {session.Pages.Count}쪽" : "";
        updating = false;

        renderDelay.Stop();
        renderDelay.Start();
    }

    static readonly PointD[] DefaultQuad = [new(0.05, 0.05), new(0.95, 0.05), new(0.95, 0.95), new(0.05, 0.95)];

    void SyncRows()
    {
        for (int i = 0; i < session.Pages.Count; i++)
        {
            var page = session.Pages[i];
            if (i < rows.Count && ReferenceEquals(rows[i].Page, page)) continue;
            var row = new PageRow(session, page, i);
            row.CheckedChanged += SyncChecked;
            if (thumbs.TryGetValue(page.Id, out var t)) row.Thumb = t.Image;
            if (i < rows.Count) rows[i] = row; else rows.Add(row);
        }
        while (rows.Count > session.Pages.Count) rows.RemoveAt(rows.Count - 1);
        PageList.SelectedIndex = session.CurrentIndex;
        if (PageList.SelectedItem is { } item) PageList.ScrollIntoView(item);
        thumbCancel.Cancel();
        thumbCancel = new();
        _ = LoadThumbsAsync(thumbCancel.Token);
    }

    async Task LoadThumbsAsync(CancellationToken ct)
    {
        // 슬라이더를 끄는 동안에는 다시 그리지 않는다
        try { await Task.Delay(250, ct); } catch (OperationCanceledException) { return; }
        int count = session.Pages.Count;
        for (int i = 0; i < rows.Count && !ct.IsCancellationRequested; i++)
        {
            var row = rows[i];
            if (thumbs.TryGetValue(row.Page.Id, out var have) && have.Edits == row.Page.Edits) continue;
            int number = i + 1;
            try
            {
                var bitmap = await Task.Run(() => Bitmaps.From(renderer.Thumbnail(row.Page.Page, 240, number, count)), ct);
                thumbs[row.Page.Id] = (row.Page.Edits, bitmap);
                row.Thumb = bitmap;
            }
            catch (OperationCanceledException) { return; }
            catch (Exception) { /* 작은 그림이 없어도 편집은 할 수 있다. 큰 화면에서 이유를 알린다. */ }
        }
    }

    void SyncChecked()
    {
        int n = session.Checked.Count;
        CheckedText.Text = n > 0 ? $"{n}쪽 선택함" : "";
        int others = session.Pages.Count(p => session.Checked.Contains(p.Id) && p.Id != session.Current?.Id);
        ApplyAllButton.Content = others > 0 ? $"선택한 {others}쪽에 같은 편집 적용" : "왼쪽에서 쪽을 선택하면 함께 적용합니다";
        ApplyAllButton.IsEnabled = others > 0;
        ApplyAllButton.Visibility = tool is EditorTool.Clean or EditorTool.Number or EditorTool.Layout ? Visibility.Visible : Visibility.Collapsed;
    }

    void SyncPanels(PageEdits e)
    {
        foreach (var (panel, t) in new[] { (PanelCorner, EditorTool.Corner), (PanelCrop, EditorTool.Crop), (PanelClean, EditorTool.Clean), (PanelStain, EditorTool.Stain), (PanelMask, EditorTool.Mask), (PanelMark, EditorTool.Mark), (PanelSign, EditorTool.Sign), (PanelNumber, EditorTool.Number), (PanelLayout, EditorTool.Layout) })
            panel.Visibility = t == tool ? Visibility.Visible : Visibility.Collapsed;
        ViewBar.Visibility = tool is EditorTool.Corner or EditorTool.Crop or EditorTool.Layout || session.Current is null ? Visibility.Collapsed : Visibility.Visible;

        SelectTag(PaperBox, e.Geometry.Paper);
        ClearCornersButton.IsEnabled = e.Geometry.Corners is not null;
        AngleSlider.Value = e.Geometry.Angle;
        AngleText.Text = $"{e.Geometry.Angle:0.0}°";
        AngleNote.Text = "";
        CleanBox.IsChecked = e.Clean is not null;
        if (e.Clean is { } c) { CleanSlider.Value = c.Strength; BlueprintBox.IsChecked = c.InvertBlueprint; }
        else BlueprintBox.IsChecked = false;
        var tone = e.Tone ?? new();
        foreach (RadioButton b in ColorPick.Children) b.IsChecked = (string)b.Tag == tone.Color.ToString();
        ColorNote.Visibility = tone.Color == ColorMode.BlackWhite ? Visibility.Visible : Visibility.Collapsed;
        BrightnessSlider.Value = tone.Brightness;
        ContrastSlider.Value = tone.Contrast;
        SharpenSlider.Value = tone.Sharpen;
        BrightnessText.Text = tone.Brightness.ToString("+0;-0;0");
        ContrastText.Text = tone.Contrast.ToString("+0;-0;0");
        SharpenText.Text = tone.Sharpen.ToString();
        int masks = CoordinateMap.ForRender(e).Masks.Count;
        MaskNote.Text = "가릴 곳을 끌어서 표시하세요. " + (masks > 0 ? $"이 쪽에 {masks}곳 표시했습니다." : "아직 표시한 곳이 없습니다.");
        SelectTag(NumberFormat, e.Number?.Format ?? "");
        if (e.Number is { } n) SelectTag(NumberPlace, n.Position.ToString());
        SelectTag(LayoutPaper, e.Layout?.Paper);
        if (e.Layout is { } l) SelectTag(LayoutMargin, l.MarginMm.ToString("0"));
        MarkTextFields.Visibility = MarkText.IsChecked == true ? Visibility.Visible : Visibility.Collapsed;
        MarkNote.Text = MarkText.IsChecked == true ? "글자를 쓰고, 넣을 자리를 누르세요." : MarkArrow.IsChecked == true ? "화살표가 시작될 곳에서 가리킬 곳까지 끄세요." : "상자를 그릴 자리를 끄세요.";
        SignNote.Text = signImage is null ? "" : $"{Path.GetFileName(signImage)} — 놓을 자리를 끌어 주세요.";
    }

    static void SelectTag(ComboBox box, object? tag)
    {
        foreach (ComboBoxItem item in box.Items)
            if (Equals(item.Tag, tag)) { box.SelectedItem = item; return; }
        box.SelectedIndex = 0;
    }

    static T? TagValue<T>(ComboBox box) where T : struct => (box.SelectedItem as ComboBoxItem)?.Tag is T t ? t : null;
    static string TagText(ComboBox box) => (box.SelectedItem as ComboBoxItem)?.Tag as string ?? "";

    void SyncItems(PageEdits e) => Canvas.SetItems(tool switch
    {
        EditorTool.Stain => [.. e.Stains.Select(r => new CanvasItem(r, true))],
        EditorTool.Mask => [.. e.Masks.Select(m => new CanvasItem(m.Area, true, true))],
        EditorTool.Mark or EditorTool.Sign => [.. e.Marks.Select(m => new CanvasItem(MarkBounds.Of(m, Aspect), m is BoxMark or ImageMark))],
        _ => [],
    });

    double Aspect { get; set; } = 1;

    // ---------- 그리기 ----------

    async Task RenderAsync()
    {
        int version = ++renderVersion;
        if (session.Current is not { } page) { Canvas.SetImages(null, null); return; }
        int number = session.CurrentIndex + 1, count = session.Pages.Count;
        var now = tool;
        bool full = fullSize;
        var notes = new List<Issue>();
        var busy = Task.Delay(300);
        var work = Task.Run(() =>
        {
            if (now == EditorTool.Corner) return (Bitmaps.From(renderer.Load(page.Page, full)), null, (RasterImage?)null);
            if (now == EditorTool.Crop) return (Bitmaps.From(renderer.Uncropped(page.Page, full)), null, null);
            var before = renderer.Before(page.Page, full);
            var after = renderer.After(page.Page, full, number, count, withLayout: now == EditorTool.Layout, notes);
            return ((BitmapSource?)Bitmaps.From(before), (BitmapSource?)Bitmaps.From(after), (RasterImage?)after);
        });
        if (await Task.WhenAny(work, busy) == busy && version == renderVersion) BusyTag.Visibility = Visibility.Visible;
        try
        {
            var (before, after, raster) = await work;
            if (version != renderVersion) return;
            Canvas.SetImages(before, after);
            if (raster is not null)
            {
                Aspect = (double)raster.Width / raster.Height;
                SyncItems(page.Edits);
            }
            StatusMessage.Text = string.Join(" ", notes.Select(n => n.Message).Distinct());
            _ = ShowResolutionAsync(page, version);
        }
        catch (Exception ex)
        {
            if (version != renderVersion) return;
            Canvas.SetImages(null, null);
            StatusMessage.Text = $"이 쪽을 그리지 못했습니다. {ex.Message}";
        }
        finally { if (version == renderVersion) BusyTag.Visibility = Visibility.Collapsed; }
    }

    /// <summary>미리보기가 아니라 원본 픽셀로 잰 실제 해상도</summary>
    async Task ShowResolutionAsync(SessionPage page, int version)
    {
        try
        {
            var (ratio, w, h, dpi) = await Task.Run(() =>
            {
                var original = renderer.Load(page.Page, true);
                var preview = renderer.Load(page.Page, false);
                double r = (double)preview.Width / original.Width;
                var shaped = renderer.Before(page.Page, false);
                return (r, shaped.Width / r, shaped.Height / r, shaped.Dpi / r);
            });
            if (version != renderVersion) return;
            previewRatio = ratio;
            if (page.Edits.Geometry.Paper is { } paper)
            {
                bool wide = w >= h;
                var p = wide ? PaperSizes.Landscape(paper) : PaperSizes.Portrait(paper);
                if (page.Edits.Geometry.Crop is null) dpi = Math.Min(w / p.Width, h / p.Height) * 25.4;
            }
            bool known = dpi > 0;
            StatusSize.Text = $"{w:0} × {h:0} 픽셀" + (known ? $", 실제 해상도 약 {dpi:0} dpi" : "");
            DpiText.Text = known ? $"약 {dpi:0} dpi" : "종이 크기를 고르세요";
            DpiNote.Text = !known ? "" : dpi < 150 ? "150 dpi보다 낮아 작은 글자가 뭉개질 수 있습니다. 가까이에서 다시 찍는 것이 좋습니다."
                : dpi < 200 ? "200 dpi보다 조금 낮습니다. 작은 글자가 읽히는지 100%로 확인하세요." : "제출용으로 충분합니다.";
            DpiNote.Foreground = (System.Windows.Media.Brush)FindResource(known && dpi < 150 ? "Warn" : "Sub");
            Canvas.SetZoom(Canvas.IsFit ? 0 : Canvas.Scale);
        }
        catch (Exception) { StatusSize.Text = ""; }
    }

    // ---------- 도구 ----------

    void OnTool(object sender, RoutedEventArgs e)
    {
        tool = Enum.Parse<EditorTool>((string)((RadioButton)sender).Tag);
        Canvas.SetMode(tool switch
        {
            EditorTool.Corner => CanvasMode.Corners,
            EditorTool.Crop => CanvasMode.Crop,
            EditorTool.Stain or EditorTool.Mask => CanvasMode.DrawRect,
            EditorTool.Mark => MarkCanvasMode,
            EditorTool.Sign => signImage is null ? CanvasMode.Look : CanvasMode.DrawRect,
            _ => CanvasMode.Look,
        });
        Canvas.SetCrop(session.Current?.Edits.Geometry.Crop ?? CoordinateMap.Full);
        if (tool is EditorTool.Mask or EditorTool.Mark or EditorTool.Sign or EditorTool.Number or EditorTool.Layout) ViewAfter.IsChecked = true;
        if (!ready) return;
        Refresh();
        if (tool == EditorTool.Corner) SuggestCornersIfNew();
    }

    /// <summary>모서리 도구를 열었을 때 아직 펴지 않은 쪽이면 바로 찾아 제안한다. 적용은 사용자가 누를 때만 한다.</summary>
    void SuggestCornersIfNew()
    {
        if (session.Current is { } p && p.Edits.Geometry.Corners is null && CornerNote.Text == "") OnFindCorners(this, new());
    }

    CanvasMode MarkCanvasMode => MarkText.IsChecked == true ? CanvasMode.PlacePoint : MarkArrow.IsChecked == true ? CanvasMode.DrawLine : CanvasMode.DrawRect;

    void OnMarkKind(object sender, RoutedEventArgs e)
    {
        if (!ready) return;
        Canvas.SetMode(MarkCanvasMode);
        SyncPanelsOnly();
    }

    void SyncPanelsOnly()
    {
        updating = true;
        SyncPanels(session.Current?.Edits ?? new());
        updating = false;
    }

    void OnViewChanged(object sender, RoutedEventArgs e)
    {
        if (IsInitialized) Canvas.SetView(Enum.Parse<CanvasView>((string)((RadioButton)sender).Tag));
    }

    async void OnFindCorners(object sender, RoutedEventArgs e)
    {
        if (session.Current is not { } page) return;
        CornerNote.Text = "찾는 중…";
        CornerSuggestion? found = null;
        try { found = await Task.Run(() => pageEditor.SuggestCorners(renderer.Load(page.Page, false))); }
        catch (Exception ex) { CornerNote.Text = ex.Message; return; }
        if (session.Current?.Id != page.Id) return;
        if (found is null) { CornerNote.Text = "종이를 찾지 못했습니다. 점을 직접 맞춰 주세요."; return; }
        Canvas.SetQuad(found.Corners);
        CornerNote.Text = found.Confident ? "찾았습니다. 네 점이 종이 모서리에 맞는지 확인하세요." : "확실하지 않습니다. 네 점을 꼭 확인하고 맞춰 주세요.";
    }

    void OnApplyCorners(object sender, RoutedEventArgs e) => ApplyShape(Canvas.Quad, session.Current?.Edits.Geometry.Angle ?? 0, TagValue<SizeMm>(PaperBox));
    void OnClearCorners(object sender, RoutedEventArgs e) => ApplyShape(null, session.Current?.Edits.Geometry.Angle ?? 0, null);

    void ApplyShape(IReadOnlyList<PointD>? corners, double angle, SizeMm? paper, string? gesture = null)
    {
        if (session.Current is not { } page) return;
        if (EditorSession.GeometryWouldDropMarks(page.Edits, corners, angle, paper)
            && MessageBox.Show(Window.GetWindow(this), "모양을 바꾸면 이미 표시한 가림·얼룩·글자의 위치가 맞지 않습니다.\n표시를 모두 지우고 모양을 바꿀까요?", "서류 변환", MessageBoxButton.YesNo, MessageBoxImage.Warning, MessageBoxResult.No) != MessageBoxResult.Yes)
        {
            Refresh();
            return;
        }
        session.Edit(x => EditorSession.SetShape(x, corners, angle, paper), gesture);
    }

    void OnClearCrop(object sender, RoutedEventArgs e)
    {
        session.Edit(x => CoordinateMap.Crop(x, null));
        Canvas.SetCrop(CoordinateMap.Full);
    }

    void OnAngle(object sender, RoutedPropertyChangedEventArgs<double> e)
    {
        if (updating || !ready || session.Current is not { } page) return;
        ApplyShape(page.Edits.Geometry.Corners, Math.Round(e.NewValue, 1), page.Edits.Geometry.Paper, "angle");
    }

    async void OnAutoAngle(object sender, RoutedEventArgs e)
    {
        if (session.Current is not { } page) return;
        double? angle = null;
        try
        {
            var level = page.Page with { Edits = page.Edits with { Geometry = page.Edits.Geometry with { Angle = 0, Crop = null } } };
            angle = await Task.Run(() => pageEditor.SuggestStraighten(renderer.Before(level, false)));
        }
        catch (Exception) { }
        if (session.Current?.Id != page.Id) return;
        if (angle is { } a) ApplyShape(page.Edits.Geometry.Corners, Math.Round(a, 1), page.Edits.Geometry.Paper);
        AngleNote.Text = angle is null ? "기준이 될 선을 찾지 못했습니다. 직접 맞춰 주세요." : "맞췄습니다. 눈으로 확인하세요.";
    }

    void OnClean(object sender, RoutedEventArgs e)
    {
        if (updating) return;
        bool on = CleanBox.IsChecked == true || (ReferenceEquals(sender, BlueprintBox) && BlueprintBox.IsChecked == true);
        session.Edit(x => x with { Clean = on ? new() { Strength = (int)CleanSlider.Value, InvertBlueprint = BlueprintBox.IsChecked == true } : null });
    }

    void OnCleanSlider(object sender, RoutedPropertyChangedEventArgs<double> e)
    {
        if (updating || !ready) return;
        session.Edit(x => x with { Clean = (x.Clean ?? new()) with { Strength = (int)e.NewValue } }, "clean");
    }

    void OnColor(object sender, RoutedEventArgs e) =>
        SetTone(t => t with { Color = Enum.Parse<ColorMode>((string)((RadioButton)sender).Tag) }, null);

    void OnTone(object sender, RoutedPropertyChangedEventArgs<double> e)
    {
        if (updating || !ready) return;
        int v = (int)e.NewValue;
        SetTone(t => ReferenceEquals(sender, BrightnessSlider) ? t with { Brightness = v } : ReferenceEquals(sender, ContrastSlider) ? t with { Contrast = v } : t with { Sharpen = v }, ((Slider)sender).Name);
    }

    void SetTone(Func<ToneEdit, ToneEdit> change, string? gesture) =>
        session.Edit(x => change(x.Tone ?? new()) is var t && t == new ToneEdit() ? x with { Tone = null } : x with { Tone = t }, gesture);

    void OnDrawn(PointD a, PointD b)
    {
        var r = CoordinateMap.Bounds(a, b);
        if (tool != EditorTool.Mark || MarkArrow.IsChecked != true)
            if (r.Width < 0.002 || r.Height < 0.002) return;
        string color = TagText(MarkColor);
        session.Edit(e => tool switch
        {
            EditorTool.Stain => e with { Stains = [.. e.Stains, r] },
            EditorTool.Mask => e with { Masks = [.. e.Masks, new(r, MaskWhite.IsChecked == true)] },
            EditorTool.Mark when MarkArrow.IsChecked == true => e with { Marks = [.. e.Marks, new ArrowMark(a, b, 0.0025, color)] },
            EditorTool.Mark => e with { Marks = [.. e.Marks, new BoxMark(r, 0.002, color)] },
            EditorTool.Sign when signImage is not null => e with { Marks = [.. e.Marks, new ImageMark(r, signImage)] },
            _ => e,
        });
    }

    void OnPlaced(PointD p)
    {
        if (tool != EditorTool.Mark) return;
        if (string.IsNullOrWhiteSpace(MarkInput.Text))
        {
            MarkNote.Text = "먼저 쓸 글자를 적어 주세요.";
            MarkInput.Focus();
            return;
        }
        double size = double.Parse(TagText(MarkSize), System.Globalization.CultureInfo.InvariantCulture);
        session.Edit(e => e with { Marks = [.. e.Marks, new TextMark(p, MarkInput.Text.Trim(), size, TagText(MarkColor))] });
    }

    void OnItemChanged(int index, RectD area) => session.Edit(e => tool switch
    {
        EditorTool.Stain => e with { Stains = Set(e.Stains, index, area) },
        EditorTool.Mask => e with { Masks = Set(e.Masks, index, e.Masks[index] with { Area = area }) },
        _ => e with { Marks = Set(e.Marks, index, MarkBounds.MoveTo(e.Marks[index], area, Aspect)) },
    });

    void OnItemDeleted(int index) => session.Edit(e => tool switch
    {
        EditorTool.Stain => e with { Stains = Without(e.Stains, index) },
        EditorTool.Mask => e with { Masks = Without(e.Masks, index) },
        _ => e with { Marks = Without(e.Marks, index) },
    });

    static IReadOnlyList<T> Set<T>(IReadOnlyList<T> list, int index, T value) => [.. list.Select((x, i) => i == index ? value : x)];
    static IReadOnlyList<T> Without<T>(IReadOnlyList<T> list, int index) => [.. list.Where((_, i) => i != index)];

    void SyncMaskColor()
    {
        if (tool != EditorTool.Mask || Canvas.SelectedItem < 0 || session.Current is not { } p) return;
        (p.Edits.Masks[Canvas.SelectedItem].White ? MaskWhite : MaskBlack).IsChecked = true;
    }

    void OnMaskColor(object sender, RoutedEventArgs e)
    {
        int i = Canvas.SelectedItem;
        if (i >= 0) session.Edit(x => x with { Masks = Set(x.Masks, i, x.Masks[i] with { White = MaskWhite.IsChecked == true }) });
    }

    void OnPickSign(object sender, RoutedEventArgs e)
    {
        var d = new OpenFileDialog { Title = "내 서명·도장 그림 고르기", Filter = "그림|*.png;*.jpg;*.jpeg;*.bmp;*.tif;*.tiff;*.webp" };
        if (d.ShowDialog() != true) return;
        signImage = d.FileName;
        Canvas.SetMode(CanvasMode.DrawRect);
        SyncPanelsOnly();
    }

    void OnNumber(object sender, SelectionChangedEventArgs e)
    {
        if (updating || !ready) return;
        string format = TagText(NumberFormat);
        session.Edit(x => x with { Number = format == "" ? null : new(format, Enum.Parse<NumberPosition>(TagText(NumberPlace))) });
    }

    void OnLayout(object sender, SelectionChangedEventArgs e)
    {
        if (updating || !ready) return;
        var paper = TagValue<SizeMm>(LayoutPaper);
        double margin = double.Parse(TagText(LayoutMargin), System.Globalization.CultureInfo.InvariantCulture);
        session.Edit(x => x with { Layout = paper is { } p ? new(p, margin) : null });
    }

    void OnApplyAll(object sender, RoutedEventArgs e)
    {
        int n = session.ApplyToChecked();
        StatusMessage.Text = $"{n}쪽에 배경·색·쪽번호·여백을 똑같이 적용했습니다.";
    }

    void OnToggleEdit(object sender, RoutedEventArgs e)
    {
        var box = (CheckBox)sender;
        if (session.SetEnabled((string)box.Tag, box.IsChecked == true)) return;
        bool wanted = box.IsChecked == true;
        box.IsChecked = !wanted;
        StatusMessage.Text = $"표시한 가림·얼룩·글자의 기준이라 {(wanted ? "켤" : "끌")} 수 없습니다. 표시를 먼저 지워 주세요.";
    }

    // ---------- 쪽 목록 ----------

    void OnPageSelected(object sender, SelectionChangedEventArgs e)
    {
        if (!updating && PageList.SelectedIndex >= 0) session.Select(PageList.SelectedIndex);
        Canvas.SetCrop(session.Current?.Edits.Geometry.Crop ?? CoordinateMap.Full);
        if (!updating && tool == EditorTool.Corner) SuggestCornersIfNew();
    }

    void OnPagePress(object sender, MouseButtonEventArgs e)
    {
        pressAt = e.GetPosition(PageList);
        pressRow = (e.OriginalSource as FrameworkElement)?.DataContext as PageRow;
    }

    void OnPageDrag(object sender, MouseEventArgs e)
    {
        if (e.LeftButton != MouseButtonState.Pressed || pressRow is null) return;
        if (Math.Abs((e.GetPosition(PageList) - pressAt).Y) < SystemParameters.MinimumVerticalDragDistance * 2) return;
        var row = pressRow;
        pressRow = null;
        DragDrop.DoDragDrop(PageList, new DataObject(typeof(PageRow), row), DragDropEffects.Move);
    }

    void OnPageDrop(object sender, DragEventArgs e)
    {
        if (e.Data.GetData(typeof(PageRow)) is not PageRow row) return;
        e.Handled = true;
        int from = rows.IndexOf(row);
        int to = (e.OriginalSource as FrameworkElement)?.DataContext is PageRow target ? rows.IndexOf(target) : rows.Count - 1;
        session.Move(from, to);
    }

    void OnSplit(object sender, RoutedEventArgs e) => session.SplitCurrent();
    void OnRemove(object sender, RoutedEventArgs e) => session.RemovePages();

    async void OnFindBlank(object sender, RoutedEventArgs e)
    {
        var pages = session.Pages.ToList();
        BlankButton.IsEnabled = false;
        BlankButton.Content = "찾는 중…";
        var blank = new List<int>();
        string? failed = null;
        try
        {
            blank = await Task.Run(() => pages.Where(p => pageEditor.LooksBlank(renderer.Before(p.Page, false))).Select(p => p.Id).ToList());
        }
        catch (Exception ex) { failed = EngineMessage.Of(ex); }
        BlankButton.IsEnabled = true;
        BlankButton.Content = "빈 쪽 찾기";
        if (failed is not null) { StatusMessage.Text = "빈 쪽을 찾지 못했습니다. " + failed; return; }
        session.Checked.Clear();
        session.Checked.UnionWith(blank);
        rows.Clear();
        updating = true;
        SyncRows();
        updating = false;
        SyncChecked();
        StatusMessage.Text = blank.Count == 0 ? "빈 쪽이 없습니다." : $"빈 쪽으로 보이는 {blank.Count}쪽을 선택했습니다. 확인하고 [빼기]를 누르세요.";
    }

    // ---------- 명령 ----------

    void OnUndo(object sender, RoutedEventArgs e) => session.Undo();
    void OnRedo(object sender, RoutedEventArgs e) => session.Redo();
    void OnTurnLeft(object sender, RoutedEventArgs e) => session.Edit(CoordinateMap.TurnLeft);
    void OnTurnRight(object sender, RoutedEventArgs e) => session.Edit(CoordinateMap.TurnRight);
    void OnFit(object sender, RoutedEventArgs e) => Canvas.SetZoom(0);
    void OnZoomIn(object sender, RoutedEventArgs e) => Canvas.SetZoom(Canvas.Scale * 1.25);
    void OnZoomOut(object sender, RoutedEventArgs e) => Canvas.SetZoom(Canvas.Scale / 1.25);

    void OnActualSize(object sender, RoutedEventArgs e)
    {
        if (session.Current is null) return;
        fullSize = true;
        Canvas.SetZoom(1);
        _ = RenderAsync();
    }

    void OnKey(object sender, KeyEventArgs e)
    {
        if (!ready || e.OriginalSource is TextBox) return;
        var key = e.Key == Key.System ? e.SystemKey : e.Key;
        if (Keyboard.Modifiers == ModifierKeys.Control)
        {
            Action? run = key switch
            {
                Key.Z => session.Undo, Key.Y => session.Redo,
                Key.L => () => session.Edit(CoordinateMap.TurnLeft), Key.R => () => session.Edit(CoordinateMap.TurnRight),
                Key.S => () => OnSave(this, new()), Key.O => () => OnAdd(this, new()),
                Key.D0 or Key.NumPad0 => () => Canvas.SetZoom(0), Key.D1 or Key.NumPad1 => () => OnActualSize(this, new()),
                _ => null,
            };
            if (run is null) return;
            run();
            e.Handled = true;
        }
        else if (Keyboard.Modifiers == ModifierKeys.Alt && key is Key.Up or Key.Down)
        {
            session.Move(session.CurrentIndex, session.CurrentIndex + (key == Key.Up ? -1 : 1));
            e.Handled = true;
        }
        else if (Keyboard.Modifiers == ModifierKeys.None && e.OriginalSource is not ComboBox and not ComboBoxItem)
        {
            string letter = key.ToString();
            if (Tools.Children.OfType<RadioButton>().FirstOrDefault(b => (string)b.ToolTip == letter) is { IsEnabled: true } button && session.Current is not null)
            {
                button.IsChecked = true;
                e.Handled = true;
            }
        }
    }
}
