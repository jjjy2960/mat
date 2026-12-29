using System.Collections.Immutable;
using DocConv.Core;

namespace DocConv.Session;

/// <param name="Id">쪽을 옮겨도 바뀌지 않는 번호. 미리보기 캐시와 선택 표시에 쓴다.</param>
public sealed record SessionPage(int Id, EditPage Page)
{
    public PageEdits Edits => Page.Edits;
}

/// <summary>편집 화면의 상태와 되돌리기. 화면을 모른다.</summary>
public sealed class EditorSession
{
    public const int MaxUndo = 100;

    sealed record State(ImmutableList<SessionPage> Pages, int Current);

    readonly LinkedList<State> undo = new();
    readonly Stack<State> redo = new();
    State state = new([], -1);
    string? gesture;
    int nextId = 1;

    public event Action? Changed;

    public IReadOnlyList<SessionPage> Pages => state.Pages;
    public int CurrentIndex => state.Current;
    public SessionPage? Current => state.Current >= 0 ? state.Pages[state.Current] : null;
    public HashSet<int> Checked { get; } = [];
    public bool CanUndo => undo.Count > 0;
    public bool CanRedo => redo.Count > 0;
    /// <summary>마지막으로 저장한 뒤 바뀐 것이 있는지</summary>
    public bool IsDirty { get; private set; }

    public void Load(EditProject project)
    {
        undo.Clear();
        redo.Clear();
        Checked.Clear();
        gesture = null;
        state = new([.. project.Pages.Select(Wrap)], project.Pages.Count > 0 ? 0 : -1);
        IsDirty = false;
        Changed?.Invoke();
    }

    public EditProject ToProject() => new() { Pages = [.. state.Pages.Select(p => p.Page)] };

    public void MarkSaved() => IsDirty = false;

    public void Select(int index)
    {
        if (index < 0 || index >= state.Pages.Count || index == state.Current) return;
        gesture = null;
        state = state with { Current = index };
        Changed?.Invoke();
    }

    public void AddPages(IEnumerable<EditPage> pages)
    {
        var added = pages.Select(Wrap).ToList();
        if (added.Count == 0) return;
        int at = state.Current < 0 ? 0 : state.Current + 1;
        Push(new(state.Pages.InsertRange(at, added), at));
    }

    /// <summary>체크한 쪽(없으면 지금 쪽)을 뺀다. 파일은 지우지 않는다.</summary>
    public void RemovePages()
    {
        var ids = TargetIds();
        if (ids.Count == 0) return;
        var left = state.Pages.RemoveAll(p => ids.Contains(p.Id));
        int before = state.Pages.Take(state.Current).Count(p => !ids.Contains(p.Id));
        Checked.ExceptWith(ids);
        Push(new(left, left.Count == 0 ? -1 : Math.Min(before, left.Count - 1)));
    }

    public void Move(int from, int to)
    {
        if (from < 0 || from >= state.Pages.Count) return;
        to = Math.Clamp(to, 0, state.Pages.Count - 1);
        if (from == to) return;
        var page = state.Pages[from];
        Push(new(state.Pages.RemoveAt(from).Insert(to, page), to));
    }

    /// <summary>두 쪽이 한 장에 스캔된 것을 왼쪽과 오른쪽으로 나눈다.</summary>
    public void SplitCurrent()
    {
        if (Current is not { } page) return;
        var c = page.Edits.Disabled.Contains(EditSummary.Geometry) ? CoordinateMap.Full : page.Edits.Geometry.Crop ?? CoordinateMap.Full;
        double half = c.Width / 2;
        var left = page with { Page = page.Page with { Edits = CoordinateMap.Crop(page.Edits, c with { Width = half }) } };
        var right = Wrap(page.Page with { Edits = CoordinateMap.Crop(page.Edits, c with { X = c.X + half, Width = half }) });
        Push(new(state.Pages.SetItem(state.Current, left).Insert(state.Current + 1, right), state.Current));
    }

    /// <summary>
    /// 지금 쪽을 고친다. gestureKey가 같은 연속 변경(슬라이더 끌기)은 되돌리기 한 단계로 묶는다.
    /// 모서리·기울기를 바꾸면 위치가 있는 편집은 맞지 않으므로 <see cref="GeometryWouldDropMarks"/>로 먼저 묻는다.
    /// </summary>
    public void Edit(Func<PageEdits, PageEdits> change, string? gestureKey = null)
    {
        if (Current is not { } page) return;
        var edits = change(page.Edits);
        if (edits == page.Edits) return;
        var next = new State(state.Pages.SetItem(state.Current, page with { Page = page.Page with { Edits = edits } }), state.Current);
        if (gestureKey is not null && gestureKey == gesture)
        {
            state = next;
            Touch();
            return;
        }
        Push(next);
        gesture = gestureKey;
    }

    public void EndGesture() => gesture = null;

    public static bool HasPlacedEdits(PageEdits e) => e.Stains.Count + e.Marks.Count + e.Masks.Count > 0;

    /// <summary>이 변경을 하면 얼룩·표시·가림 위치를 믿을 수 없게 되는지</summary>
    public static bool GeometryWouldDropMarks(PageEdits e, IReadOnlyList<PointD>? corners, double angle, SizeMm? paper)
    {
        // 편 뒤에 기울인 쪽은 종이 비율만 달라져도 내용이 움직인다
        bool moved = corners is not null && angle != 0 && paper != e.Geometry.Paper;
        bool same = angle == e.Geometry.Angle
            && (corners is null ? e.Geometry.Corners is null : e.Geometry.Corners is { } now && corners.SequenceEqual(now));
        // 꺼 둔 모양을 새로 정하면 다시 켜지므로 그림이 움직인다
        return (!same || moved || e.Disabled.Contains(EditSummary.Geometry)) && HasPlacedEdits(e);
    }

    /// <summary>모서리·기울기를 바꾼다. 위치가 있는 편집은 어긋난 채 남기지 않고 지운다.</summary>
    public static PageEdits SetShape(PageEdits e, IReadOnlyList<PointD>? corners, double angle, SizeMm? paper)
    {
        bool drop = GeometryWouldDropMarks(e, corners, angle, paper);
        bool newCorners = corners is null != e.Geometry.Corners is null
            || (corners is not null && !corners.SequenceEqual(e.Geometry.Corners!));
        return e with
        {
            Geometry = e.Geometry with { Corners = corners, Angle = angle, Paper = paper, Crop = newCorners ? null : e.Geometry.Crop },
            Stains = drop ? [] : e.Stains,
            Marks = drop ? [] : e.Marks,
            Masks = drop ? [] : e.Masks,
            Disabled = [.. e.Disabled.Where(k => k != EditSummary.Geometry)],
        };
    }

    /// <summary>편집을 끄거나 켠다. 모양 바로잡기는 가림 위치의 기준이므로 표시가 있으면 끌 수 없다.</summary>
    public bool SetEnabled(string key, bool on)
    {
        if (Current is not { } page) return false;
        if (key == EditSummary.Geometry && HasPlacedEdits(page.Edits)) return false;
        Edit(e => e with { Disabled = on ? [.. e.Disabled.Where(k => k != key)] : [.. e.Disabled.Where(k => k != key), key] });
        return true;
    }

    /// <summary>배경·색·쪽번호·여백을 체크한 쪽에 똑같이 적용한다. 쪽마다 다른 모서리·자르기·얼룩·표시·가림은 옮기지 않는다.</summary>
    public int ApplyToChecked()
    {
        if (Current is not { } source) return 0;
        int count = 0;
        var pages = state.Pages.ConvertAll(p =>
        {
            if (p.Id == source.Id || !Checked.Contains(p.Id)) return p;
            count++;
            string[] shared = [EditSummary.Clean, EditSummary.Tone, EditSummary.Number, EditSummary.Layout];
            return p with
            {
                Page = p.Page with
                {
                    Edits = p.Edits with
                    {
                        Clean = source.Edits.Clean,
                        Tone = source.Edits.Tone,
                        Number = source.Edits.Number,
                        Layout = source.Edits.Layout,
                        Disabled = [.. p.Edits.Disabled.Except(shared), .. source.Edits.Disabled.Intersect(shared)],
                    },
                },
            };
        });
        if (count > 0) Push(state with { Pages = pages });
        return count;
    }

    public void Undo()
    {
        if (undo.Last is not { } last) return;
        undo.RemoveLast();
        redo.Push(state);
        Restore(last.Value);
    }

    public void Redo()
    {
        if (redo.Count == 0) return;
        undo.AddLast(state);
        Restore(redo.Pop());
    }

    /// <summary>체크한 쪽, 없으면 지금 쪽</summary>
    public HashSet<int> TargetIds()
    {
        var ids = state.Pages.Select(p => p.Id).Where(Checked.Contains).ToHashSet();
        if (ids.Count == 0 && Current is { } c) ids.Add(c.Id);
        return ids;
    }

    SessionPage Wrap(EditPage page) => new(nextId++, page);

    void Restore(State s)
    {
        gesture = null;
        state = s;
        Touch();
    }

    void Push(State next)
    {
        undo.AddLast(state);
        if (undo.Count > MaxUndo) undo.RemoveFirst();
        redo.Clear();
        gesture = null;
        state = next;
        Touch();
    }

    void Touch()
    {
        IsDirty = true;
        Changed?.Invoke();
    }
}
