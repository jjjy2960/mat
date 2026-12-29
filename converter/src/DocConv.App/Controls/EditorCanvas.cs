using System.Globalization;
using System.Windows;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using DocConv.Core;

namespace DocConv.App.Controls;

public enum CanvasView { Before, Compare, After }

/// <summary>화면에서 끌어 놓는 방식</summary>
public enum CanvasMode { Look, Corners, Crop, DrawRect, DrawLine, PlacePoint }

/// <param name="Resizable">모서리를 끌어 크기를 바꿀 수 있는지</param>
public sealed record CanvasItem(RectD Area, bool Resizable, bool Strong = false);

/// <summary>
/// 쪽 한 장을 보여 주고 끌기·글쇠를 0~1 좌표로 바꿔 알린다. 편집 내용은 모른다.
/// 글쇠: Tab으로 점을 고르고 화살표 1px, Shift+화살표 10px, Delete로 지우기.
/// </summary>
public sealed class EditorCanvas : FrameworkElement
{
    static readonly Brush Blue = Frozen(0xFF0F5583), Shade = Frozen(0x7317212B), Dark = Frozen(0xDC17212B), Orange = Frozen(0xFFB86E00), Hover = Frozen(0x330F5583);
    static readonly Pen BluePen = FrozenPen(Blue, 2.5), WhitePen = FrozenPen(Brushes.White, 5), ItemPen = FrozenPen(Blue, 1.5), SelectedPen = FrozenPen(Orange, 2.5);
    const double HandleRadius = 12;

    BitmapSource? before, after;
    double zoom; // 0이면 쪽 맞춤
    Vector pan;
    double split = 0.5;
    int activeHandle = -1;
    Drag? drag;

    sealed record Drag(string Kind, Point Start, PointD From, int Handle, IReadOnlyList<PointD>? Quad, RectD Rect, Vector Pan)
    {
        public PointD Now { get; set; } = From;
    }

    public EditorCanvas()
    {
        Focusable = true;
        ClipToBounds = true;
        SnapsToDevicePixels = true;
        RenderOptions.SetBitmapScalingMode(this, BitmapScalingMode.HighQuality);
    }

    public CanvasView View { get; private set; } = CanvasView.After;
    public CanvasMode Mode { get; private set; }
    public IReadOnlyList<PointD> Quad { get; private set; } = [];
    public RectD CropArea { get; private set; } = new(0, 0, 1, 1);
    public IReadOnlyList<CanvasItem> Items { get; private set; } = [];
    public int SelectedItem { get; private set; } = -1;

    public event Action<IReadOnlyList<PointD>>? QuadChanged;
    public event Action<RectD>? CropChanged;
    /// <summary>끌어서 새로 그림. 선이면 시작과 끝 그대로.</summary>
    public event Action<PointD, PointD>? Drawn;
    public event Action<PointD>? Placed;
    public event Action<int, RectD>? ItemChanged;
    public event Action<int>? ItemDeleted;
    public event Action? ItemSelected;
    public event Action? ZoomChanged;

    public bool IsFit => zoom == 0;
    public double Scale => before is null && after is null ? 1 : zoom > 0 ? zoom : FitScale;

    public void SetImages(BitmapSource? beforeImage, BitmapSource? afterImage)
    {
        before = beforeImage;
        after = afterImage;
        InvalidateVisual();
        ZoomChanged?.Invoke();
    }

    public void SetView(CanvasView view) { View = view; InvalidateVisual(); }

    public void SetMode(CanvasMode mode)
    {
        Mode = mode;
        drag = null;
        activeHandle = -1;
        SelectedItem = -1;
        Cursor = mode is CanvasMode.DrawRect or CanvasMode.DrawLine or CanvasMode.PlacePoint ? Cursors.Cross : Cursors.Arrow;
        InvalidateVisual();
    }

    public void SetQuad(IReadOnlyList<PointD> quad) { Quad = quad; InvalidateVisual(); }
    public void SetCrop(RectD crop) { CropArea = crop; InvalidateVisual(); }

    public void SetItems(IReadOnlyList<CanvasItem> items)
    {
        Items = items;
        if (SelectedItem >= items.Count) SelectedItem = -1;
        InvalidateVisual();
    }

    /// <param name="value">0이면 쪽 맞춤, 1이면 화면 점 하나에 그림 점 하나</param>
    public void SetZoom(double value)
    {
        zoom = value <= 0 ? 0 : Math.Clamp(value, 0.05, 8);
        if (zoom == 0) pan = default;
        InvalidateVisual();
        ZoomChanged?.Invoke();
    }

    Size Content => (View == CanvasView.Before || Mode is CanvasMode.Corners or CanvasMode.Crop ? before ?? after : after ?? before) is { } b
        ? new(b.PixelWidth, b.PixelHeight) : new(1, 1);

    double FitScale
    {
        get
        {
            var c = Content;
            return Math.Max(0.01, Math.Min((ActualWidth - 56) / c.Width, (ActualHeight - 110) / c.Height));
        }
    }

    Rect Sheet
    {
        get
        {
            var c = Content;
            double w = c.Width * Scale, h = c.Height * Scale;
            return new((ActualWidth - w) / 2 + pan.X, (ActualHeight - h) / 2 + 14 + pan.Y, w, h);
        }
    }

    Point ToScreen(PointD p) { var s = Sheet; return new(s.X + p.X * s.Width, s.Y + p.Y * s.Height); }
    Rect ToScreen(RectD r) { var s = Sheet; return new(s.X + r.X * s.Width, s.Y + r.Y * s.Height, Math.Max(0, r.Width * s.Width), Math.Max(0, r.Height * s.Height)); }
    PointD FromScreen(Point p, bool clamp = true)
    {
        var s = Sheet;
        double x = (p.X - s.X) / s.Width, y = (p.Y - s.Y) / s.Height;
        return clamp ? new(Math.Clamp(x, 0, 1), Math.Clamp(y, 0, 1)) : new(x, y);
    }

    static PointD[] Corners(RectD r) => [new(r.X, r.Y), new(r.X + r.Width, r.Y), new(r.X + r.Width, r.Y + r.Height), new(r.X, r.Y + r.Height)];

    PointD[] Handles => Mode switch
    {
        CanvasMode.Corners when Quad.Count == 4 => [.. Quad],
        CanvasMode.Crop => Corners(CropArea),
        _ when SelectedItem >= 0 && Items[SelectedItem].Resizable => Corners(Items[SelectedItem].Area),
        _ => [],
    };

    protected override void OnRender(DrawingContext dc)
    {
        dc.DrawRectangle(Brushes.Transparent, null, new(0, 0, ActualWidth, ActualHeight));
        if (before is null && after is null) return;
        var sheet = Sheet;
        dc.DrawRectangle(Brushes.White, FrozenPen(Shade, 1), sheet);

        bool raw = Mode is CanvasMode.Corners or CanvasMode.Crop;
        var main = raw || View == CanvasView.Before ? before ?? after : after ?? before;
        dc.DrawImage(main, sheet);
        if (!raw && View == CanvasView.Compare && before is not null)
        {
            double x = sheet.X + sheet.Width * split;
            dc.PushClip(new RectangleGeometry(new(sheet.X, sheet.Y, sheet.Width * split, sheet.Height)));
            dc.DrawImage(before, sheet);
            dc.Pop();
            dc.DrawLine(FrozenPen(Blue, 3), new(x, sheet.Top), new(x, sheet.Bottom));
            var c = new Point(x, sheet.Top + sheet.Height / 2);
            dc.DrawEllipse(Brushes.White, FrozenPen(Blue, 3), c, 20, 20);
            var arrow = FrozenPen(Blue, 2);
            foreach (int d in (int[])[-1, 1])
            {
                dc.DrawLine(arrow, new(c.X + d * 5, c.Y - 5), new(c.X + d * 10, c.Y));
                dc.DrawLine(arrow, new(c.X + d * 5, c.Y + 5), new(c.X + d * 10, c.Y));
            }
            DrawLabel(dc, "고치기 전", new(sheet.Left + 10, sheet.Bottom - 36), false);
            DrawLabel(dc, "고친 뒤", new(sheet.Right - 10, sheet.Bottom - 36), true);
        }

        if (Mode == CanvasMode.Corners && Quad.Count == 4) DrawOutline(dc, sheet, [.. Quad.Select(ToScreen)]);
        if (Mode == CanvasMode.Crop) DrawOutline(dc, sheet, [.. Corners(CropArea).Select(ToScreen)]);

        for (int i = 0; i < Items.Count && !raw; i++)
            dc.DrawRectangle(null, i == SelectedItem ? SelectedPen : ItemPen, Rect.Inflate(ToScreen(Items[i].Area), 2, 2));

        if (drag is { Kind: "draw" } d1)
        {
            if (Mode == CanvasMode.DrawLine) dc.DrawLine(BluePen, ToScreen(d1.From), ToScreen(d1.Now));
            else dc.DrawRectangle(Hover, BluePen, new Rect(ToScreen(d1.From), ToScreen(d1.Now)));
        }

        var handles = Handles;
        double r = raw ? HandleRadius : 6;
        for (int i = 0; i < handles.Length; i++)
        {
            var p = ToScreen(handles[i]);
            dc.DrawEllipse(Blue, FrozenPen(i == activeHandle && IsKeyboardFocused ? Orange : Brushes.White, 3), p, r, r);
        }
        if (Mode == CanvasMode.Corners && activeHandle >= 0 && activeHandle < handles.Length && main is not null) DrawLoupe(dc, main, handles[activeHandle], activeHandle);
        if (IsKeyboardFocused) dc.DrawRectangle(null, FrozenPen(Orange, 2), new(1, 1, Math.Max(0, ActualWidth - 2), Math.Max(0, ActualHeight - 2)));
    }

    static void DrawOutline(DrawingContext dc, Rect sheet, Point[] p)
    {
        var quad = new StreamGeometry();
        using (var g = quad.Open())
        {
            g.BeginFigure(p[0], true, true);
            g.PolyLineTo(p[1..], true, true);
        }
        dc.DrawGeometry(Shade, null, new CombinedGeometry(GeometryCombineMode.Exclude, new RectangleGeometry(sheet), quad));
        dc.DrawGeometry(null, WhitePen, quad);
        dc.DrawGeometry(null, BluePen, quad);
    }

    /// <summary>끌고 있는 모서리를 크게 보여 준다. 손가락·커서에 가리지 않게 안쪽에 둔다.</summary>
    void DrawLoupe(DrawingContext dc, BitmapSource image, PointD at, int corner)
    {
        const double radius = 74;
        double magnify = Math.Max(2.5 * Scale, 1);
        var p = ToScreen(at);
        double dx = corner is 0 or 3 ? 1 : -1, dy = corner is 0 or 1 ? 1 : -1;
        var c = new Point(Math.Clamp(p.X + dx * 110, radius + 6, Math.Max(radius + 6, ActualWidth - radius - 6)), Math.Clamp(p.Y + dy * 110, radius + 6, Math.Max(radius + 6, ActualHeight - radius - 6)));
        dc.PushClip(new EllipseGeometry(c, radius, radius));
        dc.DrawRectangle(Brushes.Black, null, new(c.X - radius, c.Y - radius, radius * 2, radius * 2));
        dc.DrawImage(image, new(c.X - at.X * image.PixelWidth * magnify, c.Y - at.Y * image.PixelHeight * magnify, image.PixelWidth * magnify, image.PixelHeight * magnify));
        dc.Pop();
        foreach (var pen in (Pen[])[FrozenPen(Brushes.White, 3), FrozenPen(Brushes.Black, 1)])
        {
            dc.DrawLine(pen, new(c.X - 34, c.Y), new(c.X + 34, c.Y));
            dc.DrawLine(pen, new(c.X, c.Y - 34), new(c.X, c.Y + 34));
        }
        dc.DrawEllipse(null, FrozenPen(Brushes.White, 4), c, radius, radius);
        dc.DrawEllipse(null, FrozenPen(Dark, 1), c, radius + 2, radius + 2);
    }

    void DrawLabel(DrawingContext dc, string text, Point at, bool right)
    {
        var ft = new FormattedText(text, CultureInfo.CurrentUICulture, FlowDirection.LeftToRight,
            new Typeface(UiFont.Family, FontStyles.Normal, FontWeights.Normal, FontStretches.Normal), 13, Brushes.White, VisualTreeHelper.GetDpi(this).PixelsPerDip);
        double w = ft.Width + 20, x = right ? at.X - w : at.X;
        dc.DrawRoundedRectangle(Dark, null, new(x, at.Y, w, 26), 4, 4);
        dc.DrawText(ft, new(x + 10, at.Y + (26 - ft.Height) / 2));
    }

    int HitHandle(Point p)
    {
        var handles = Handles;
        int best = -1;
        double distance = 22;
        for (int i = 0; i < handles.Length; i++)
        {
            double d = (ToScreen(handles[i]) - p).Length;
            if (d < distance) (best, distance) = (i, d);
        }
        return best;
    }

    int HitItem(Point p)
    {
        for (int i = Items.Count - 1; i >= 0; i--)
            if (Rect.Inflate(ToScreen(Items[i].Area), 5, 5).Contains(p)) return i;
        return -1;
    }

    bool OnSplit(Point p) => View == CanvasView.Compare && Mode != CanvasMode.Corners && Mode != CanvasMode.Crop
        && before is not null && Sheet.Contains(p) && Math.Abs(p.X - (Sheet.X + Sheet.Width * split)) < 14;

    protected override void OnMouseDown(MouseButtonEventArgs e)
    {
        base.OnMouseDown(e);
        if (before is null && after is null) return;
        Focus();
        var p = e.GetPosition(this);
        if (e.ChangedButton == MouseButton.Middle || (e.ChangedButton == MouseButton.Left && Keyboard.IsKeyDown(Key.Space)))
        {
            Start("pan", p);
            return;
        }
        if (e.ChangedButton != MouseButton.Left) return;

        int handle = HitHandle(p);
        if (handle >= 0)
        {
            activeHandle = handle;
            Start("handle", p, handle);
            return;
        }
        if (Mode == CanvasMode.Crop && ToScreen(CropArea).Contains(p)) { Start("move", p); return; }
        if (OnSplit(p)) { Start("split", p); return; }
        if (Mode is CanvasMode.Corners or CanvasMode.Crop) return;

        int item = HitItem(p);
        if (item >= 0)
        {
            SelectedItem = item;
            ItemSelected?.Invoke();
            Start("move", p);
            return;
        }
        if (SelectedItem >= 0) { SelectedItem = -1; ItemSelected?.Invoke(); }
        if (!Sheet.Contains(p)) { InvalidateVisual(); return; }
        if (Mode == CanvasMode.PlacePoint) Placed?.Invoke(FromScreen(p));
        else Start(Mode is CanvasMode.DrawRect or CanvasMode.DrawLine ? "draw" : "pan", p);
    }

    void Start(string kind, Point p, int handle = -1)
    {
        var rect = Mode == CanvasMode.Crop ? CropArea : SelectedItem >= 0 ? Items[SelectedItem].Area : default;
        drag = new(kind, p, FromScreen(p), handle, [.. Quad], rect, pan);
        CaptureMouse();
        InvalidateVisual();
    }

    protected override void OnMouseMove(MouseEventArgs e)
    {
        base.OnMouseMove(e);
        var p = e.GetPosition(this);
        if (drag is null)
        {
            if (HitHandle(p) >= 0) Cursor = Cursors.Hand;
            else if (OnSplit(p)) Cursor = Cursors.SizeWE;
            else if (HitItem(p) >= 0) Cursor = Cursors.SizeAll;
            else Cursor = Mode is CanvasMode.DrawRect or CanvasMode.DrawLine or CanvasMode.PlacePoint && Sheet.Contains(p) ? Cursors.Cross : Cursors.Arrow;
            return;
        }
        drag.Now = FromScreen(p);
        switch (drag.Kind)
        {
            case "pan": pan = drag.Pan + (p - drag.Start); break;
            case "split": split = drag.Now.X; break;
            case "handle": MoveHandle(drag.Handle, drag.Now); break;
            case "move":
                var moved = Shift(drag.Rect, drag.Now.X - drag.From.X, drag.Now.Y - drag.From.Y);
                if (Mode == CanvasMode.Crop) CropArea = moved;
                else Items = Replace(SelectedItem, moved);
                break;
        }
        InvalidateVisual();
    }

    protected override void OnMouseUp(MouseButtonEventArgs e)
    {
        base.OnMouseUp(e);
        if (drag is not { } d) return;
        drag = null;
        ReleaseMouseCapture();
        bool moved = (e.GetPosition(this) - d.Start).Length > 3;
        if (d.Kind == "draw" && moved) Drawn?.Invoke(d.From, d.Now);
        else if (d.Kind is "handle" or "move" && moved) Commit();
        InvalidateVisual();
    }

    protected override void OnLostMouseCapture(MouseEventArgs e)
    {
        base.OnLostMouseCapture(e);
        drag = null;
        InvalidateVisual();
    }

    protected override void OnMouseWheel(MouseWheelEventArgs e)
    {
        base.OnMouseWheel(e);
        if (before is null && after is null) return;
        if (Keyboard.Modifiers == ModifierKeys.Control)
        {
            // 커서 아래의 점이 그대로 있게 확대한다
            var p = e.GetPosition(this);
            var at = FromScreen(p, clamp: false);
            SetZoom(Scale * (e.Delta > 0 ? 1.2 : 1 / 1.2));
            pan += p - ToScreen(at);
        }
        else if (Keyboard.Modifiers == ModifierKeys.Shift) pan.X += e.Delta / 2.0;
        else pan.Y += e.Delta / 2.0;
        e.Handled = true;
        InvalidateVisual();
    }

    void MoveHandle(int index, PointD to)
    {
        if (Mode == CanvasMode.Corners)
        {
            var q = Quad.ToArray();
            q[index] = to;
            Quad = q;
            return;
        }
        var r = Mode == CanvasMode.Crop ? CropArea : Items[SelectedItem].Area;
        var opposite = Corners(r)[(index + 2) % 4];
        const double min = 0.005;
        double x = index is 0 or 3 ? Math.Min(to.X, opposite.X - min) : Math.Max(to.X, opposite.X + min);
        double y = index is 0 or 1 ? Math.Min(to.Y, opposite.Y - min) : Math.Max(to.Y, opposite.Y + min);
        var next = new RectD(Math.Min(x, opposite.X), Math.Min(y, opposite.Y), Math.Abs(x - opposite.X), Math.Abs(y - opposite.Y));
        if (Mode == CanvasMode.Crop) CropArea = next;
        else Items = Replace(SelectedItem, next);
    }

    static RectD Shift(RectD r, double dx, double dy) =>
        r with { X = Math.Clamp(r.X + dx, 0, Math.Max(0, 1 - r.Width)), Y = Math.Clamp(r.Y + dy, 0, Math.Max(0, 1 - r.Height)) };

    IReadOnlyList<CanvasItem> Replace(int index, RectD area)
    {
        var list = Items.ToArray();
        list[index] = list[index] with { Area = area };
        return list;
    }

    void Commit()
    {
        if (Mode == CanvasMode.Corners) QuadChanged?.Invoke(Quad);
        else if (Mode == CanvasMode.Crop) CropChanged?.Invoke(CropArea);
        else if (SelectedItem >= 0) ItemChanged?.Invoke(SelectedItem, Items[SelectedItem].Area);
    }

    protected override void OnKeyDown(KeyEventArgs e)
    {
        base.OnKeyDown(e);
        if (e.Handled || Keyboard.Modifiers is not (ModifierKeys.None or ModifierKeys.Shift)) return;
        bool shift = Keyboard.Modifiers == ModifierKeys.Shift;

        if (e.Key == Key.Tab && Mode is CanvasMode.Corners or CanvasMode.Crop)
        {
            // 끝에서는 다음 화면 요소로 넘어가 갇히지 않게 한다
            int next = activeHandle + (shift ? -1 : 1);
            if (next < 0 || next >= Handles.Length) { activeHandle = -1; InvalidateVisual(); return; }
            activeHandle = next;
            e.Handled = true;
            InvalidateVisual();
            return;
        }
        if (e.Key == Key.Delete && SelectedItem >= 0)
        {
            int index = SelectedItem;
            SelectedItem = -1;
            ItemDeleted?.Invoke(index);
            e.Handled = true;
            return;
        }
        (int x, int y) = e.Key switch { Key.Left => (-1, 0), Key.Right => (1, 0), Key.Up => (0, -1), Key.Down => (0, 1), _ => (0, 0) };
        if (x == 0 && y == 0) return;
        double step = shift ? 10 : 1;
        double dx = x * step / Content.Width, dy = y * step / Content.Height;
        var handles = Handles;
        if (activeHandle >= 0 && activeHandle < handles.Length)
        {
            var h = handles[activeHandle];
            MoveHandle(activeHandle, new(Math.Clamp(h.X + dx, 0, 1), Math.Clamp(h.Y + dy, 0, 1)));
        }
        else if (Mode == CanvasMode.Crop) CropArea = Shift(CropArea, dx, dy);
        else if (SelectedItem >= 0) Items = Replace(SelectedItem, Shift(Items[SelectedItem].Area, dx, dy));
        else return;
        Commit();
        e.Handled = true;
        InvalidateVisual();
    }

    protected override void OnGotKeyboardFocus(KeyboardFocusChangedEventArgs e) { base.OnGotKeyboardFocus(e); InvalidateVisual(); }
    protected override void OnLostKeyboardFocus(KeyboardFocusChangedEventArgs e) { base.OnLostKeyboardFocus(e); InvalidateVisual(); }
    protected override void OnRenderSizeChanged(SizeChangedInfo info) { base.OnRenderSizeChanged(info); InvalidateVisual(); ZoomChanged?.Invoke(); }

    static Brush Frozen(uint argb)
    {
        var b = new SolidColorBrush(Color.FromArgb((byte)(argb >> 24), (byte)(argb >> 16), (byte)(argb >> 8), (byte)argb));
        b.Freeze();
        return b;
    }

    static Pen FrozenPen(Brush brush, double width)
    {
        var p = new Pen(brush, width);
        p.Freeze();
        return p;
    }
}
