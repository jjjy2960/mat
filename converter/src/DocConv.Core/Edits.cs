using System.Text.Json.Serialization;

namespace DocConv.Core;

/// <summary>
/// 한 쪽의 편집. 바뀌지 않는 값이라 되돌리기는 이 값을 바꿔 끼우면 된다.
/// 적용 순서는 목록 순서와 관계없이 고정: Geometry → Clean → Stains → Tone → Marks → Number → Layout → Masks.
/// Stains·Marks·Masks 좌표는 Geometry를 적용한 화면 기준 0~1.
/// </summary>
public sealed record PageEdits
{
    public GeometryEdit Geometry { get; init; } = new();
    public CleanEdit? Clean { get; init; }
    public ToneEdit? Tone { get; init; }
    public IReadOnlyList<RectD> Stains { get; init; } = [];
    public IReadOnlyList<Mark> Marks { get; init; } = [];
    public PageNumberEdit? Number { get; init; }
    public LayoutEdit? Layout { get; init; }
    public IReadOnlyList<MaskArea> Masks { get; init; } = [];
    /// <summary>끈 편집의 이름(지우지 않고 잠시 끔): geometry, clean, tone, stains, marks, number, layout, masks</summary>
    public IReadOnlyList<string> Disabled { get; init; } = [];
}

/// <summary>순서: 원본에서 Corners를 펴고 → QuarterTurns → Angle → Crop. 재표본은 한 번만 한다.</summary>
public sealed record GeometryEdit
{
    /// <summary>원본 기준 0~1, 왼위·오른위·오른아래·왼아래. null이면 펴지 않음.</summary>
    public IReadOnlyList<PointD>? Corners { get; init; }
    /// <summary>사용자가 확인한 종이 크기. 비율과 dpi 계산에 쓴다.</summary>
    public SizeMm? Paper { get; init; }
    /// <summary>시계 방향 90° 횟수(0~3)</summary>
    public int QuarterTurns { get; init; }
    /// <summary>시계 방향 도</summary>
    public double Angle { get; init; }
    /// <summary>수평을 맞춘 화면 기준 0~1</summary>
    public RectD? Crop { get; init; }
}

/// <summary>배경 정리. 검게 칠한 곳과 색칠한 곳은 보호한다.</summary>
public sealed record CleanEdit
{
    /// <summary>0~100</summary>
    public int Strength { get; init; } = 60;
    /// <summary>청사진(어두운 바탕·밝은 선)을 뒤집는다. 밝은 바탕이면 거부한다.</summary>
    public bool InvertBlueprint { get; init; }
}

public sealed record ToneEdit
{
    /// <summary>-100~100</summary>
    public int Brightness { get; init; }
    /// <summary>-100~100</summary>
    public int Contrast { get; init; }
    /// <summary>0~100</summary>
    public int Sharpen { get; init; }
    public ColorMode Color { get; init; } = ColorMode.Color;
}

[JsonPolymorphic(TypeDiscriminatorPropertyName = "kind")]
[JsonDerivedType(typeof(TextMark), "text")]
[JsonDerivedType(typeof(ArrowMark), "arrow")]
[JsonDerivedType(typeof(BoxMark), "box")]
[JsonDerivedType(typeof(ImageMark), "image")]
public abstract record Mark;

/// <param name="HeightRatio">쪽 높이에 대한 글자 높이</param>
/// <param name="Color">#RRGGBB</param>
public sealed record TextMark(PointD At, string Text, double HeightRatio, string Color) : Mark;
/// <param name="WidthRatio">쪽 긴 변에 대한 선 두께</param>
public sealed record ArrowMark(PointD From, PointD To, double WidthRatio, string Color) : Mark;
public sealed record BoxMark(RectD Area, double WidthRatio, string Color) : Mark;
/// <summary>사용자가 고른 자기 서명·도장 이미지</summary>
public sealed record ImageMark(RectD Area, string ImagePath) : Mark;

public enum NumberPosition { BottomCenter, BottomRight, TopRight }

/// <param name="Format">{n} 쪽, {N} 전체, {date} 오늘 날짜. 예: "- {n} -", "{n} / {N}"</param>
public sealed record PageNumberEdit(string Format, NumberPosition Position, double HeightRatio = 0.012);

/// <summary>용지에 맞추고 여백을 둔다. 늘려서 채우지 않고 비율을 지킨다.</summary>
public sealed record LayoutEdit(SizeMm Paper, double MarginMm);

/// <param name="White">true면 흰색, 아니면 검은색. 항상 불투명한 단색.</param>
public sealed record MaskArea(RectD Area, bool White = false);

/// <summary>편집 묶음 파일(.dcedit, JSON). 원본 파일은 경로로만 가리킨다.</summary>
public sealed record EditProject
{
    public int Version { get; init; } = 1;
    public IReadOnlyList<EditPage> Pages { get; init; } = [];
}

/// <param name="SourcePage">0부터</param>
public sealed record EditPage(string SourcePath, int SourcePage, PageEdits Edits);
