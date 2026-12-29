using DocConv.Core;
using ImageMagick;

namespace DocConv.Imaging;

/// <summary>읽을 때의 처리. 기본값이 설계서의 기본 처리다.</summary>
sealed record ReadOptions
{
    public bool AutoOrient { get; init; } = true;
    public bool StripMetadata { get; init; } = true;
    public int? MaxLongSide { get; init; }
    /// <summary>SVG를 그릴 dpi</summary>
    public int VectorDpi { get; init; } = 200;
}

/// <summary>이미지 파일 하나. 원본은 읽기만 하고, 파일 이름은 ImageMagick에 넘기지 않는다([0]·%d 같은 이름이 다르게 해석됨).</summary>
sealed class ImageReader : IDisposable
{
    readonly FileStream _stream;
    readonly IList<Issue>? _issues;

    public MagickFormat Format { get; }
    public int PageCount { get; }
    public bool IsAnimation => PageCount > 1 && ImageFormats.IsAnimation(Format);

    public ImageReader(string path, FileKind kind = FileKind.Unknown, IList<Issue>? issues = null)
    {
        MagickSetup.Ensure();
        _issues = issues;
        _stream = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
        try
        {
            if (_stream.Length == 0) throw new ImagingException("empty-file", "내용이 없는 파일입니다(0바이트).");
            Format = ImageFormats.Detect(_stream, Path.GetExtension(path)) ?? ImageFormats.FromKind(kind)
                ?? throw new ImagingException("unknown-image", "읽을 수 있는 이미지가 아닙니다.");
            PageCount = CheckSize();
        }
        catch
        {
            _stream.Dispose();
            throw;
        }
    }

    /// <summary>풀기 전에 크기만 읽어 압축 폭탄을 막고 쪽 수를 센다.</summary>
    int CheckSize() => Guard(() =>
    {
        if (Format == MagickFormat.Svg) return 1;
        var infos = MagickImageInfo.ReadCollection(Rewind(), new MagickReadSettings { Format = Format }).ToList();
        if (infos.Count == 0) throw new ImagingException("no-image", "이미지가 들어 있지 않습니다.");
        if (infos.Count > MagickSetup.MaxFrames)
            throw new ImagingException("too-many-pages", $"장 수가 너무 많습니다(최대 {MagickSetup.MaxFrames:N0}장).");
        var largest = infos.Max(i => (long)i.Width * i.Height);
        var total = ImageFormats.IsAnimation(Format) ? infos.Count * largest : largest;
        if (largest > MagickSetup.MaxPixels || total > MagickSetup.MaxTotalPixels)
            throw new ImagingException("image-too-large", "이미지가 너무 큽니다. 한 장은 3억 화소까지 바꿀 수 있습니다.");
        return ImageFormats.IsSingle(Format) ? 1 : infos.Count;
    });

    /// <summary>한 쪽을 읽어 방향·sRGB·흰 바탕까지 맞춘다.</summary>
    public MagickImage Read(int page, ReadOptions options, CancellationToken ct = default)
    {
        if (page < 0 || page >= PageCount) throw new ImagingException("page-out-of-range", "없는 쪽입니다.");
        return Guard(() =>
        {
            var image = IsAnimation ? ReadAnimationFrame(page, ct) : ReadSingle(page, options, ct);
            try
            {
                Normalize(image, options);
                return image;
            }
            catch
            {
                image.Dispose();
                throw;
            }
        });
    }

    /// <summary>도장·서명용: 투명을 남긴 채 읽는다.</summary>
    public MagickImage ReadWithAlpha() => Guard(() =>
    {
        var image = ReadSingle(0, new ReadOptions(), default);
        image.AutoOrient();
        ToSrgb(image);
        image.ResetPage();
        return image;
    });

    /// <summary>움직이는 이미지 전체. 앞 장에 덧그린 상태로 펴서 돌려준다.</summary>
    public MagickImageCollection ReadAll(ReadOptions options, CancellationToken ct = default) => Guard(() =>
    {
        var all = new MagickImageCollection();
        try
        {
            all.Warning += OnWarning;
            all.Read(Rewind(), new MagickReadSettings { Format = Format });
            ct.ThrowIfCancellationRequested();
            if (ImageFormats.IsAnimation(Format)) all.Coalesce();
            foreach (var image in all)
            {
                ct.ThrowIfCancellationRequested();
                Normalize((MagickImage)image, options);
            }
            return all;
        }
        catch
        {
            all.Dispose();
            throw;
        }
    });

    MagickImage ReadSingle(int page, ReadOptions options, CancellationToken ct)
    {
        var settings = new MagickReadSettings { Format = Format };
        if (PageCount > 1) (settings.FrameIndex, settings.FrameCount) = ((uint)page, 1);
        if (Format == MagickFormat.Psd) (settings.FrameIndex, settings.FrameCount) = (0, 1); // 첫 장이 합친 그림
        if (Format == MagickFormat.Svg) (settings.Density, settings.BackgroundColor) = (new Density(options.VectorDpi), MagickColors.White);
        if (Format == MagickFormat.Dcm) settings.SetDefine(MagickFormat.Dcm, "display-range", "reset");
        if (Format == MagickFormat.Jpeg && options.MaxLongSide is { } side)
            settings.SetDefine(MagickFormat.Jpeg, "size", $"{side}x{side}"); // 필요한 크기 이상으로만 줄여 풀어 미리보기가 빨라진다
        if (Format == MagickFormat.Ico) return ReadLargestIcon(settings);

        var image = new MagickImage();
        try
        {
            image.Warning += OnWarning;
            image.Progress += (_, e) => e.Cancel = ct.IsCancellationRequested;
            using var safe = Format == MagickFormat.Svg ? SvgCleaner.Clean(Rewind()) : null;
            image.Read(safe ?? Rewind(), settings);
            ct.ThrowIfCancellationRequested();
            return image;
        }
        catch
        {
            image.Dispose();
            ct.ThrowIfCancellationRequested();
            throw;
        }
    }

    MagickImage ReadLargestIcon(MagickReadSettings settings)
    {
        using var all = new MagickImageCollection();
        all.Read(Rewind(), settings);
        return (MagickImage)all.MaxBy(i => ((long)i.Width * i.Height, i.Depth))!.Clone();
    }

    MagickImage ReadAnimationFrame(int page, CancellationToken ct)
    {
        using var all = new MagickImageCollection();
        all.Warning += OnWarning;
        all.Read(Rewind(), new MagickReadSettings { Format = Format, FrameIndex = 0, FrameCount = (uint)page + 1 });
        ct.ThrowIfCancellationRequested();
        all.Coalesce();
        return (MagickImage)all[page].Clone();
    }

    void Normalize(MagickImage image, ReadOptions options)
    {
        if (options.AutoOrient) image.AutoOrient();
        ToSrgb(image);
        if (image.HasAlpha)
        {
            image.BackgroundColor = MagickColors.White;
            image.Alpha(AlphaAction.Remove);
            image.Alpha(AlphaAction.Off);
        }
        image.ResetPage();
        if (options.StripMetadata)
        {
            image.Strip();
            image.RemoveAttribute("label"); // Strip이 남기는 쪽 이름. TIFF에 다시 적힌다.
        }
        if (options.MaxLongSide is { } side) Shrink(image, side);
    }

    void ToSrgb(MagickImage image)
    {
        var profile = image.GetColorProfile();
        try
        {
            if (profile is not null)
            {
                image.TransformColorSpace(profile, ColorProfiles.SRGB);
                image.RemoveProfile("icc");
            }
            else if (image.ColorSpace == ColorSpace.CMYK)
            {
                image.TransformColorSpace(ColorProfiles.USWebCoatedSWOP, ColorProfiles.SRGB);
                image.RemoveProfile("icc");
            }
        }
        catch (MagickException)
        {
            _issues?.Add(new Issue(IssueLevel.Info, "color-profile", "색상 정보가 손상되어 기본 색으로 바꿨습니다."));
            image.RemoveProfile("icc");
        }
        if (image.ColorSpace is not (ColorSpace.sRGB or ColorSpace.Gray)) image.ColorSpace = ColorSpace.sRGB;
    }

    /// <summary>실제 크기가 그대로이도록 dpi도 같은 비율로 줄인다. 늘리지는 않는다.</summary>
    internal static void Shrink(MagickImage image, int longSide)
    {
        var now = Math.Max(image.Width, image.Height);
        if (longSide <= 0 || now <= longSide) return;
        var scale = (double)longSide / now;
        var (w, h) = ((uint)Math.Max(1, Math.Round(image.Width * scale)), (uint)Math.Max(1, Math.Round(image.Height * scale)));
        var density = image.Density;
        image.Resize(new MagickGeometry(w, h) { IgnoreAspectRatio = true }, scale < 0.6 ? FilterType.Box : FilterType.Mitchell);
        image.Density = new Density(density.X * scale, density.Y * scale, density.Units);
    }

    void OnWarning(object? sender, WarningEventArgs e)
    {
        // 파일이 잘렸을 때만 알린다. 모르는 부가 정보 같은 경고는 그림에 영향이 없다.
        var text = e.Message;
        string[] damage = ["premature", "corrupt", "truncat", "unexpected end", "insufficient image data", "short read", "not enough data", "invalid data"];
        if (_issues is null || !damage.Any(d => text.Contains(d, StringComparison.OrdinalIgnoreCase))) return;
        if (_issues.All(i => i.Code != "damaged"))
            _issues.Add(new Issue(IssueLevel.Warning, "damaged", "파일이 손상되어 그림 일부가 비어 있을 수 있습니다. 결과를 확인해 주세요."));
    }

    Stream Rewind()
    {
        _stream.Position = 0;
        return _stream;
    }

    static T Guard<T>(Func<T> read)
    {
        try
        {
            return read();
        }
        catch (MagickResourceLimitErrorException e)
        {
            throw new ImagingException("image-too-large", "이미지가 너무 크거나 메모리가 부족합니다.", e);
        }
        catch (MagickException e)
        {
            throw new ImagingException("cannot-read", "이미지를 읽지 못했습니다. 파일이 손상되었거나 지원하지 않는 종류입니다.", e);
        }
    }

    public void Dispose() => _stream.Dispose();
}
