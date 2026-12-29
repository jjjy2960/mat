using OpenCvSharp;

namespace DocConv.Imaging;

/// <summary>
/// 종이 바탕의 밝기·색 지도. 그림자처럼 서서히 변하는 곳은 종이로 잇고, 경계가 또렷한 곳(검게 칠한 곳, 형광펜, 색칠한 필지,
/// 옅은 회색 칸)은 떼어 낸 뒤 그 자리의 종이색을 주변에서 메워 넣는다. 칠한 색을 종이로 착각하면 지워지기 때문이다.
/// </summary>
sealed class PaperMap
{
    const int GridSize = 560, MiddleSize = 1680;
    /// <summary>이웃 칸과의 차이(로그)가 이보다 크면 다른 영역으로 본다: 밝기, 색</summary>
    const float LightStep = 0.025f, TintStep = 0.012f;
    /// <summary>세 칸 안에서 끝나는 이만큼의 밝기 차이는 그림자가 아니라 칠한 경계다.</summary>
    const float EdgeStep = 0.03f;

    public required int Width { get; init; }
    public required int Height { get; init; }
    /// <summary>칸마다 B,G,R</summary>
    public required float[] Paper { get; init; }
    /// <summary>종이가 아니라고 본(보호한) 칸</summary>
    public required bool[] Protected { get; init; }
    /// <summary>종이색의 중앙값</summary>
    public required Vec3f Ground { get; init; }
    /// <summary>어두운 바탕에 밝은 선(청사진)인지</summary>
    public required bool DarkGround { get; init; }
    /// <summary>가장자리의 어두운 회색 영역을 그림자로 본 넓이의 비율</summary>
    public required double AssumedShadow { get; init; }

    /// <summary>종이라고 볼 곳이 거의 없으면 null</summary>
    public static PaperMap? Build(Mat bgr)
    {
        var dark = BlueprintInverter.IsBlueprint(bgr);
        using var grid = Shrink(bgr, dark);
        var (w, h) = (grid.Width, grid.Height);
        grid.GetArray(out Vec3b[] cells);
        var regions = Regions(cells, w, h);
        var paper = PickPaper(regions, dark);
        if (paper < 0) return null;

        var isPaper = new bool[w * h];
        for (var i = 0; i < isPaper.Length; i++) isPaper[i] = regions.Label[i] == paper;
        var map = Fill(cells, isPaper, w, h);
        var shadow = AddShadows(regions, paper, map, isPaper);
        if (shadow > 0) map = Fill(cells, isPaper, w, h);

        return new PaperMap
        {
            Width = w, Height = h, Paper = Soften(ShadeInside(cells, regions, isPaper, map), w, h), Protected = [.. isPaper.Select(p => !p)],
            Ground = MedianOf(cells, isPaper), DarkGround = dark, AssumedShadow = (double)shadow / isPaper.Length,
        };
    }

    /// <summary>가는 획을 지우며 줄인다. 평균만 내면 해칭·글자가 빽빽한 곳의 종이가 어둡게 나온다.</summary>
    static Mat Shrink(Mat bgr, bool dark)
    {
        var (middle, _) = Pixels.Reduce(bgr, MiddleSize);
        using (middle)
        {
            Cv2.Blur(middle, middle, new Size(3, 3));
            using var box = Cv2.GetStructuringElement(MorphShapes.Rect, new Size(3, 3));
            Cv2.MorphologyEx(middle, middle, dark ? MorphTypes.Erode : MorphTypes.Dilate, box);
            var (grid, _) = Pixels.Reduce(middle, GridSize);
            var reach = Math.Max(5, Math.Max(grid.Width, grid.Height) / 60) | 1;
            using var disk = Cv2.GetStructuringElement(MorphShapes.Ellipse, new Size(reach, reach));
            Cv2.MorphologyEx(grid, grid, dark ? MorphTypes.Open : MorphTypes.Close, disk);
            return grid;
        }
    }

    sealed record RegionSet(int[] Label, List<Region> All, int Width, int Height);

    sealed class Region
    {
        public int Area, Border;
        public double B, G, R;
        public double Light => Math.Max(B, Math.Max(G, R));
        public double Tint => Light <= 0 ? 0 : (Light - Math.Min(B, Math.Min(G, R))) / Light;
    }

    /// <summary>이웃과 색이 이어지는 칸끼리 묶는다.</summary>
    static RegionSet Regions(Vec3b[] c, int w, int h)
    {
        var parent = Enumerable.Range(0, c.Length).ToArray();
        int Root(int i)
        {
            while (parent[i] != i) i = parent[i] = parent[parent[i]];
            return i;
        }
        var step = new Steps(c, w, h);
        for (var y = 0; y < h; y++)
            for (var x = 0; x < w; x++)
            {
                var i = y * w + x;
                if (x > 0 && step.Joined(i, 1, x, w)) parent[Root(i)] = Root(i - 1);
                if (y > 0 && step.Joined(i, w, y, h)) parent[Root(i)] = Root(i - w);
            }
        var all = new List<Region>();
        var number = new Dictionary<int, int>();
        var label = new int[c.Length];
        for (var i = 0; i < c.Length; i++)
        {
            var root = Root(i);
            if (!number.TryGetValue(root, out var n))
            {
                number[root] = n = all.Count;
                all.Add(new Region());
            }
            label[i] = n;
            var r = all[n];
            r.Area++;
            (r.B, r.G, r.R) = (r.B + c[i].Item0, r.G + c[i].Item1, r.R + c[i].Item2);
            var (x, y) = (i % w, i / w);
            if (x == 0 || y == 0 || x == w - 1 || y == h - 1) r.Border++;
        }
        foreach (var r in all) (r.B, r.G, r.R) = (r.B / r.Area, r.G / r.Area, r.R / r.Area);
        return new RegionSet(label, all, w, h);
    }

    /// <summary>칸 사이의 밝기·색 변화. 밝기는 비율로 보려고 로그를 쓴다.</summary>
    sealed class Steps
    {
        readonly float[] _light, _blue, _red;

        public Steps(Vec3b[] c, int w, int h)
        {
            var log = Enumerable.Range(0, 256).Select(v => MathF.Log(Math.Max(24, v))).ToArray();
            (_light, _blue, _red) = (new float[w * h], new float[w * h], new float[w * h]);
            for (var i = 0; i < c.Length; i++)
            {
                var (b, g, r) = (log[c[i].Item0], log[c[i].Item1], log[c[i].Item2]);
                var mean = _light[i] = (b + g + r) / 3;
                (_blue[i], _red[i]) = (b - mean, r - mean);
            }
        }

        /// <param name="stride">옆 칸까지의 거리(가로 1, 세로 w)</param>
        /// <param name="at">그 방향에서의 자리</param>
        public bool Joined(int i, int stride, int at, int size)
        {
            var j = i - stride;
            if (Math.Abs(_light[i] - _light[j]) >= LightStep || Math.Abs(_blue[i] - _blue[j]) >= TintStep || Math.Abs(_red[i] - _red[j]) >= TintStep) return false;
            if (at < 3 || at > size - 3) return true;
            // 옅은 회색 칸의 경계는 두세 칸에 걸쳐 번진다. 그림자는 그 너머로도 계속 변한다는 점으로 가른다.
            // 더 멀리 보면 바로 옆의 다른 칸까지 닿아 잘못 잇는다.
            var near = Math.Abs(_light[i + stride] - _light[j - stride]);
            return near < EdgeStep || Math.Abs(_light[i + 2 * stride] - _light[j - 2 * stride]) > near * 1.35f;
        }
    }

    /// <summary>넓고, 밝고, 색이 옅고, 여백처럼 가장자리에 닿는 영역을 종이로 고른다.</summary>
    static int PickPaper(RegionSet set, bool dark)
    {
        var big = set.All.Where(r => r.Area > set.Label.Length * 0.01).ToList();
        if (big.Count == 0) return -1;
        var brightest = big.Max(r => r.Light);
        double Score(Region r)
        {
            var size = Math.Sqrt((double)r.Area / set.Label.Length) * (1 + 2.0 * r.Border / (2 * (set.Width + set.Height)));
            return dark ? size : size * Math.Exp(-r.Tint / 0.15) * Math.Pow(r.Light / brightest, 2);
        }
        return set.All.IndexOf(big.MaxBy(Score)!);
    }

    /// <summary>또렷한 그림자나 접힌 자국 때문에 떨어진 종이를 다시 잇는다: 색은 종이와 같고 어둡기만 하며 가장자리에 닿는 영역.</summary>
    static int AddShadows(RegionSet set, int paper, float[] map, bool[] isPaper)
    {
        var ratio = new double[set.All.Count, 3];
        for (var i = 0; i < set.Label.Length; i++)
            for (var c = 0; c < 3; c++) ratio[set.Label[i], c] += map[i * 3 + c];
        var added = new HashSet<int>();
        var dark = 0;
        for (var n = 0; n < set.All.Count; n++)
        {
            var r = set.All[n];
            if (n == paper || r.Area < set.Label.Length * 0.002) continue;
            var (b, g, d) = (r.B * r.Area / ratio[n, 0], r.G * r.Area / ratio[n, 1], r.R * r.Area / ratio[n, 2]);
            var light = (b + g + d) / 3;
            // 안쪽에 있으면 접힌 자국으로 나뉜 넓은 칸만: 옅은 회색 칠(5% 이상 어두움)과 헷갈리지 않게 한다.
            if (r.Border < 5 && (r.Area < set.Label.Length * 0.03 || light is < 0.955 or > 1.08)) continue;
            if (light is < 0.4 or > 1.6 || Math.Max(Math.Abs(b - light), Math.Max(Math.Abs(g - light), Math.Abs(d - light))) > 0.04 * light) continue;
            added.Add(n);
            if (light < 0.85) dark += r.Area;
        }
        if (added.Count == 0) return 0;
        for (var i = 0; i < isPaper.Length; i++) isPaper[i] |= added.Contains(set.Label[i]);
        return Math.Max(1, dark);
    }

    /// <summary>종이가 아닌 칸을 주변 종이색으로 매끄럽게 메운다(작은 그림에서 큰 그림으로 내려오며 채움).</summary>
    static float[] Fill(Vec3b[] cells, bool[] isPaper, int w, int h)
    {
        using var value = new Mat(h, w, MatType.CV_32FC4);
        for (var y = 0; y < h; y++)
        {
            var v = value.Row<Vec4f>(y);
            for (var x = 0; x < w; x++)
            {
                var i = y * w + x;
                // 영역 경계의 칸은 이웃 색이 섞여 있어 쓰지 않는다.
                var pure = isPaper[i] && (x == 0 || isPaper[i - 1]) && (x == w - 1 || isPaper[i + 1]) && (y == 0 || isPaper[i - w]) && (y == h - 1 || isPaper[i + w]);
                var c = cells[i];
                v[x] = pure ? new Vec4f(c.Item0, c.Item1, c.Item2, 1) : default;
            }
        }
        using var filled = PushPull(value);
        filled.GetArray(out Vec4f[] f);
        var result = new float[w * h * 3];
        for (var i = 0; i < f.Length; i++)
            for (var c = 0; c < 3; c++) result[i * 3 + c] = Math.Max(1, f[i][c] / Math.Max(1e-6f, f[i].Item3));
        return result;
    }

    static Mat PushPull(Mat weighted)
    {
        var (width, height) = (weighted.Width, weighted.Height);
        if (width <= 2 && height <= 2) return weighted.Clone();
        using var half = new Mat();
        Cv2.Resize(weighted, half, new Size((width + 1) / 2, (height + 1) / 2), 0, 0, InterpolationFlags.Area);
        using var coarse = PushPull(half);
        using var wide = new Mat();
        Cv2.Resize(coarse, wide, weighted.Size(), 0, 0, InterpolationFlags.Linear);
        var result = new Mat(weighted.Size(), MatType.CV_32FC4);
        for (var y = 0; y < height; y++)
        {
            var a = weighted.Row<Vec4f>(y);
            var b = wide.Row<Vec4f>(y);
            var r = result.Row<Vec4f>(y);
            for (var x = 0; x < width; x++)
            {
                var (p, q) = (a[x], b[x]);
                var (rest, scale) = (1 - Math.Min(1, p.Item3), 1 / Math.Max(1e-6f, q.Item3));
                r[x] = q.Item3 <= 0 ? p : new Vec4f(p.Item0 + q.Item0 * scale * rest, p.Item1 + q.Item1 * scale * rest, p.Item2 + q.Item2 * scale * rest, 1);
            }
        }
        return result;
    }

    /// <summary>
    /// 색칠한 넓은 곳 안의 그림자를 되살린다. 칠한 색은 고르다고 보고, 그 안의 서서히 변하는 밝기를 조명으로 삼아
    /// 주변 종이와 이어지게 푼다. 검은 곳은 밝기 변화를 믿을 수 없어 뺀다.
    /// </summary>
    static float[] ShadeInside(Vec3b[] cells, RegionSet set, bool[] isPaper, float[] map)
    {
        var (w, h) = (set.Width / 2, set.Height / 2);
        if (w < 8 || h < 8) return map;
        var region = new int[w * h];
        var own = new float[w * h];
        var shade = new float[w * h];
        var fixedCell = new bool[w * h];
        for (var y = 0; y < h; y++)
            for (var x = 0; x < w; x++)
            {
                var (i, full) = (y * w + x, 2 * y * set.Width + 2 * x);
                region[i] = set.Label[full];
                fixedCell[i] = isPaper[full];
                var (light, paper) = (cells[full].Item0 + cells[full].Item1 + cells[full].Item2, map[full * 3] + map[full * 3 + 1] + map[full * 3 + 2]);
                own[i] = MathF.Log(Math.Max(1f, light) / paper); // 메운 종이 지도에서 벗어난 만큼
            }
        var usable = set.All.Select((r, n) => r.Area > set.Label.Length * 0.003 && r.Light > 50).ToArray();
        float Slope(int from, int to) => region[from] == region[to] && usable[region[from]] ? own[to] - own[from] : 0;
        for (var round = 0; round < 260; round++)
        {
            const float speed = 1.92f;
            for (var y = 0; y < h; y++)
                for (var x = 0; x < w; x++)
                {
                    var i = y * w + x;
                    if (fixedCell[i]) continue;
                    var (sum, count) = (0f, 0);
                    if (x > 0) (sum, count) = (sum + shade[i - 1] + Slope(i - 1, i), count + 1);
                    if (x < w - 1) (sum, count) = (sum + shade[i + 1] + Slope(i + 1, i), count + 1);
                    if (y > 0) (sum, count) = (sum + shade[i - w] + Slope(i - w, i), count + 1);
                    if (y < h - 1) (sum, count) = (sum + shade[i + w] + Slope(i + w, i), count + 1);
                    shade[i] += speed * (sum / count - shade[i]);
                }
        }
        using var half = Mat.FromPixelData(h, w, MatType.CV_32FC1, shade);
        using var full2 = new Mat();
        Cv2.Resize(half, full2, new Size(set.Width, set.Height), 0, 0, InterpolationFlags.Linear);
        full2.GetArray(out float[] wide);
        var result = (float[])map.Clone();
        for (var i = 0; i < wide.Length; i++)
        {
            var factor = MathF.Exp(Math.Clamp(wide[i], -0.8f, 0.25f));
            for (var c = 0; c < 3; c++) result[i * 3 + c] *= factor;
        }
        return result;
    }

    static float[] Soften(float[] map, int w, int h)
    {
        using var image = Mat.FromPixelData(h, w, MatType.CV_32FC3, map);
        using var soft = new Mat();
        Cv2.GaussianBlur(image, soft, new Size(0, 0), 1.6, 0, BorderTypes.Replicate);
        var result = new float[map.Length];
        System.Runtime.InteropServices.Marshal.Copy(soft.Data, result, 0, result.Length);
        return result;
    }

    static Vec3f MedianOf(Vec3b[] cells, bool[] isPaper)
    {
        var chosen = cells.Where((_, i) => isPaper[i]).ToList();
        float At(int c) => chosen.Select(v => v[c]).Order().ElementAt(chosen.Count / 2);
        return new Vec3f(At(0), At(1), At(2));
    }
}
