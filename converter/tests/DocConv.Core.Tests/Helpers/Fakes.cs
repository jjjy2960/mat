using System.Text.Json;

namespace DocConv.Core.Tests;

/// <param name="Ink">쪽에 무언가 그려져 있는지</param>
internal sealed record FakePage(string Text, bool Ink = true, double Width = 210, double Height = 297);

internal sealed record FakePdfFile(IReadOnlyList<FakePage> Pages, string? Password = null, int Padding = 0, bool Locked = false);

/// <summary>"%PDF-1.4" 뒤에 JSON을 적은 가짜 PDF를 읽고 쓴다.</summary>
internal sealed class FakePdf : IPdfService
{
    public Func<string, ConvertOptions, int>? ShrinkTo;
    public int Cleaned;

    public IReadOnlyList<Issue> RemoveHiddenInfo(string input, string output, CancellationToken ct) { Cleaned++; File.Copy(input, output); return []; }

    public static byte[] Bytes(params string[] pages) => Bytes(new FakePdfFile([.. pages.Select(p => new FakePage(p, p.Length > 0))]));

    public static byte[] Bytes(FakePdfFile file) => System.Text.Encoding.UTF8.GetBytes(
        "%PDF-1.4\n" + JsonSerializer.Serialize(file) + "\n" + (file.Password is null ? "" : "trailer<</Encrypt 1 0 R>>\n") + new string(' ', file.Padding));

    public static FakePdfFile Open(string path, string? password = null)
    {
        var file = JsonSerializer.Deserialize<FakePdfFile>(File.ReadAllLines(path)[1])!;
        return file.Password is null || file.Password == password ? file : throw new InvalidOperationException("password");
    }

    public PdfInfo GetInfo(string path, string? password = null)
    {
        var f = Open(path, password);
        return new(f.Pages.Count, [.. f.Pages.Select(p => new SizeMm(p.Width, p.Height))], f.Password is not null, false, f.Pages.Any(p => p.Text.Length > 0)) { CanPrint = !f.Locked, CanCopyText = !f.Locked };
    }

    public RasterImage RenderPage(string path, int page, double dpi, string? password = null)
    {
        var pixels = new byte[8 * 8 * 3];
        Array.Fill(pixels, (byte)255);
        if (Open(path, password).Pages[page].Ink) pixels[30] = 0;
        return new(8, 8, pixels, dpi);
    }

    public string ExtractText(string path, int page, string? password = null) => Open(path, password).Pages[page].Text;

    public void Assemble(IReadOnlyList<PdfPageRef> pages, string output) =>
        File.WriteAllBytes(output, Bytes(new FakePdfFile([.. pages.Select(p => Open(p.Path).Pages[p.Page])], null, pages.Select(p => p.Path).Distinct().Sum(p => Open(p).Padding))));

    public IReadOnlyList<Issue> Shrink(string input, string output, ConvertOptions options, CancellationToken ct)
    {
        var file = Open(input);
        File.WriteAllBytes(output, Bytes(file with { Padding = ShrinkTo?.Invoke(input, options) ?? file.Padding }));
        return [];
    }

    public IReadOnlyList<Issue> WriteImages(IEnumerable<PdfImagePage> pages, string output, ConvertOptions options, CancellationToken ct) => throw new NotSupportedException();
    public void SetPassword(string input, string output, string userPassword) => throw new NotSupportedException();
    public IReadOnlyList<Issue> CheckRedaction(string output, IReadOnlyList<RedactedArea> areas) => throw new NotSupportedException();
}

/// <summary>JPG·PNG·TIFF 서명 뒤에 쪽수 한 바이트를 적은 가짜 이미지.</summary>
internal sealed class FakeImages : IImageService
{
    public static byte[] Bytes(OutputFormat format, int pages = 1) => format switch
    {
        OutputFormat.Jpg => [0xFF, 0xD8, 0xFF, 0xE0, .. new byte[12], (byte)pages],
        OutputFormat.Tiff => [0x49, 0x49, 0x2A, 0, 8, 0, 0, 0, .. new byte[8], (byte)pages],
        OutputFormat.Png => [0x89, 0x50, 0x4E, 0x47, 13, 10, 26, 10, .. new byte[8], (byte)pages],
        _ => throw new NotSupportedException(),
    };

    public int GetPageCount(string path) => File.ReadAllBytes(path) is { Length: 17 } b ? b[16] : throw new InvalidDataException();
    public RasterImage Load(string path, int page = 0, int? maxLongSide = null) => page < GetPageCount(path) ? new(1, 1, new byte[3]) : throw new ArgumentOutOfRangeException(nameof(page));
    public void Save(RasterImage image, string path, OutputFormat format, ConvertOptions options) => File.WriteAllBytes(path, Bytes(format));
}

internal sealed class FakeConverter(string name, int priority, FileKind from, OutputFormat to, Func<ConvertRequest, EngineResult> convert) : IConverter
{
    public int Calls;
    public ConvertRequest? Last;
    /// <summary>"한컴 한글"과 "한글"은 진짜 한글 연동 노릇을 한다. 나머지는 이름에 무엇이 들어 있든 내장 엔진이다.</summary>
    public string Id => name is "한컴 한글" or "한글" ? "hancom" : name;
    public string DisplayName => name;
    public int Priority => priority;
    public bool IsAvailable { get; set; } = true;
    public bool CanConvert(DetectedFile source, OutputFormat target) => source.Kind == from && (target == to || target == Also);
    public OutputFormat? Also { get; init; }

    public Task<EngineResult> ConvertAsync(ConvertRequest request, IProgress<double>? progress, CancellationToken ct)
    {
        Interlocked.Increment(ref Calls);
        Last = request;
        progress?.Report(0.5);
        return Task.Run(() => convert(request), ct);
    }

    /// <summary>주어진 내용을 결과로 쓰는 엔진.</summary>
    public static FakeConverter Writing(string name, int priority, FileKind from, OutputFormat to, params byte[][] files) =>
        new(name, priority, from, to, r => new(true, [.. files.Select((bytes, i) =>
        {
            var path = Path.Combine(r.WorkDir, $"out{i}.{OutputFormatInfo.Extension(to)}");
            File.WriteAllBytes(path, bytes);
            return path;
        })], name, []));
}
