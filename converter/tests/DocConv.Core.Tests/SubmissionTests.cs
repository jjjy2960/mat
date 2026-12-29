using System.IO.Compression;

namespace DocConv.Core.Tests;

public sealed class SubmissionTests : IDisposable
{
    private readonly TempFolder _temp = new();
    public void Dispose() => _temp.Dispose();

    private static Task<LadderResult> Fit(long[][] sizes, SizeLimits limits, List<(int, int)>? made = null, Func<IReadOnlyList<SizedFile>, CancellationToken, Task<long>>? overhead = null) =>
        SizeLadder.FitAsync([.. sizes.Select((s, i) => new LadderItem($"파일{i}.pdf", s.Length))], limits, (item, level, _) =>
        {
            made?.Add((item, level));
            return Task.FromResult(new SizedFile($"{item}-{level}", sizes[item][level]));
        }, overhead);

    [Fact]
    public async Task 들어가면_가장_좋은_품질_그대로()
    {
        var made = new List<(int, int)>();
        var r = await Fit([[50, 40], [40, 30]], new(null, 100), made);
        Assert.True(r.Fits);
        Assert.Equal([0, 0], r.Levels);
        Assert.Equal(2, made.Count);
    }

    [Fact]
    public async Task 여유_2퍼센트를_둔다()
    {
        Assert.Equal(4_900_000, new SizeLimits(null, 5 * SubmissionProfile.Megabyte).TotalTarget);
        Assert.Equal([0], (await Fit([[98, 1]], new(null, 100))).Levels);
        Assert.Equal([1], (await Fit([[99, 1]], new(null, 100))).Levels);
    }

    [Fact]
    public async Task 가장_많이_줄어드는_파일부터_낮춘다()
    {
        var made = new List<(int, int)>();
        var r = await Fit([[60, 55, 10], [50, 20, 15], [4, 1]], new(null, 100), made);
        Assert.Equal([0, 1, 0], r.Levels);
        Assert.Equal(84, r.TotalBytes);
        Assert.DoesNotContain((2, 1), made);
        Assert.Equal(made.Count, made.Distinct().Count());
    }

    [Fact]
    public async Task 낮춰도_커지는_단계는_건너뛴다() => Assert.Equal([2], (await Fit([[100, 120, 50]], new(null, 100))).Levels);

    [Fact]
    public async Task 파일당_한도를_먼저_맞춘다()
    {
        var r = await Fit([[90, 40], [30, 5]], new(50, 1000));
        Assert.Equal([1, 0], r.Levels);
    }

    [Fact]
    public async Task 바닥에서도_넘치면_아무것도_내놓지_않고_설명한다()
    {
        var r = await Fit([[90, 60], [80, 70], [9, 9]], new(null, 100));
        Assert.False(r.Fits);
        Assert.Empty(r.Files);
        Assert.Equal(139, r.SmallestBytes);
        Assert.Contains("139바이트", r.Issues[0].Message);
        Assert.StartsWith("큰 파일: '파일1.pdf' 70바이트", r.Issues[1].Message);
        Assert.Contains("2번에 나누어", r.Issues[2].Message);
        var one = await Fit([[500, 200]], new(100, null));
        Assert.Equal("file-too-big", one.Issues[0].Code);
        Assert.Contains("가장 큰 파일을 쪽별로", (await Fit([[500, 200]], new(null, 100))).Issues[2].Message);
    }

    [Fact]
    public async Task 묶을_때_늘어나는_크기까지_맞춘다()
    {
        var r = await Fit([[50, 30], [45, 20]], new(null, 100), overhead: (_, _) => Task.FromResult(10L));
        Assert.True(r.Fits);
        Assert.Equal([0, 1], r.Levels);
        Assert.Equal(80, r.TotalBytes);
    }

    [Theory]
    [InlineData("신청서 900101-1234567.pdf", "신청서 900101-1******.pdf")]
    [InlineData("0501013234567", "0501013******")]
    [InlineData("９００１０１－１２３４５６７", "９００１０１－１******")]
    [InlineData("900101_5234567", "900101_5******")]
    [InlineData("991399-1234567", "991399-1234567")]
    [InlineData("900101-9234567", "900101-9234567")]
    [InlineData("1900101-12345678", "1900101-12345678")]
    [InlineData("010-1234-5678", "010-1234-5678")]
    public void 주민등록번호_모양을_가린다(string text, string expected)
    {
        Assert.Equal(expected, Privacy.Mask(text));
        Assert.Equal(text != expected, Privacy.HasResidentNumber(text));
    }

    [Fact]
    public void 제출_전_검사()
    {
        var profile = new SubmissionProfile("시험") { AllowedFormats = [OutputFormat.Pdf], MaxFiles = 4, MaxTotalBytes = 800, MaxBytesPerFile = 500, MaxNameLength = 20 };
        string[] files =
        [
            _temp.Write("신청서(1).pdf", FakePdf.Bytes("주소 900101-1234567")),
            _temp.Write("계약★서.pdf", FakePdf.Bytes(new FakePdfFile([new("")], "x", 600))),
            _temp.Write("빈 파일.pdf", ""),
            _temp.Write("900101-1234567.jpg", FakeImages.Bytes(OutputFormat.Jpg)),
            _temp.Write("아주아주아주아주아주아주아주 긴 이름.pdf", FakePdf.Bytes("")),
        ];
        var found = SubmissionChecker.Check(files, profile, d => d.Kind == FileKind.Pdf && !d.Encrypted ? FakePdf.Open(d.Path).Pages[0].Text : null);
        string[] Codes(string? path) => [.. found.Where(i => i.Path == path).Select(i => i.Issue.Code)];
        Assert.Equal(["resident-number-inside"], Codes(files[0]));
        Assert.Equal(["special-characters", "file-over-limit", "encrypted"], Codes(files[1]));
        Assert.Equal(["empty-file"], Codes(files[2]));
        Assert.Equal(["resident-number-in-name", "format-not-allowed"], Codes(files[3]));
        Assert.Equal(["name-too-long"], Codes(files[4]));
        Assert.Equal(["too-many-files", "total-over-limit"], Codes(null));
        Assert.DoesNotContain(found, i => i.Issue.Message.Contains("1234567"));
        Assert.Equal(["no-files"], SubmissionChecker.Check([], profile).Select(i => i.Issue.Code));
    }

    [Fact]
    public void 미리_넣은_제출처는_모두_확인이_필요한_예시다()
    {
        Assert.Equal("직접 정하기", SubmissionProfile.BuiltIn[0].Name);
        Assert.All(SubmissionProfile.BuiltIn.Skip(1), p =>
        {
            Assert.True(p.IsExample);
            Assert.Contains("예시", p.Name);
            Assert.Contains("확인", p.Note);
            Assert.NotNull(p.CheckedDate);
            Assert.NotEmpty(p.Source);
        });
        Assert.Equal([300_000_000L, 20_000_000, 500_000_000, null], SubmissionProfile.BuiltIn.Skip(1).Select(p => p.MaxTotalBytes));
    }

    private (SubmissionPlanner Planner, FakePdf Pdf) Planner()
    {
        var pdf = new FakePdf { ShrinkTo = (_, o) => o.Quality switch { QualityPreset.NearOriginal => 3000, QualityPreset.Normal => 2000, _ => 1000 } };
        var images = new FakeImages();
        IConverter[] engines = [FakeConverter.Writing("한컴 한글", 10, FileKind.Hwp5, OutputFormat.Pdf, FakePdf.Bytes("본문"))];
        return (new(new ConversionService(engines, pdf, images, null, null, _temp.AppPaths()), pdf, images, _temp.AppPaths()), pdf);
    }

    private string Pdf(string name, int padding, params string[] pages) => _temp.Write(name, FakePdf.Bytes(new FakePdfFile([.. pages.Select(p => new FakePage(p))], null, padding)));

    [Fact]
    public async Task 받는_형식으로_바꾸고_한도에_맞춰_한_PDF로_묶는다()
    {
        string[] files = [Pdf("1 계획서.pdf", 9000, "가", "나"), _temp.Write("2 신청서.hwp", CfbBuilder.Hwp5())];
        var profile = new SubmissionProfile("시험") { AllowedFormats = [OutputFormat.Pdf], MaxTotalBytes = 3000 };
        using var plan = await Planner().Planner.PrepareAsync(new(files, profile, BundleMode.OnePdf, new(), "제출"));
        Assert.True(plan.Ready, string.Join("\n", plan.Issues));
        Assert.InRange(plan.TotalBytes, 1, 2940);
        var saved = plan.Save(_temp.Sub("낼 것"));
        Assert.Equal("제출.pdf", Path.GetFileName(saved.Single()));
        Assert.Equal(["가", "나", "본문"], FakePdf.Open(saved[0]).Pages.Select(p => p.Text));
        Assert.Equal(2, Directory.GetFiles(_temp.Path).Length);
    }

    [Fact]
    public async Task ZIP과_따로_내기의_이름()
    {
        Directory.CreateDirectory(_temp.File("b"));
        string[] files = [Pdf("계획.pdf", 10, "가"), Pdf("b/계획.pdf", 10, "나"), _temp.Write("사진.jpg", FakeImages.Bytes(OutputFormat.Jpg))];
        var (planner, _) = Planner();
        using (var plan = await planner.PrepareAsync(new(files, new("시험"), BundleMode.Zip, new())))
        using (var zip = ZipFile.OpenRead(plan.Save(_temp.Sub("z")).Single()))
            Assert.Equal(["계획.pdf", "계획 (2).pdf", "사진.jpg"], zip.Entries.Select(e => e.FullName));
        using var separate = await planner.PrepareAsync(new(files, new("시험") { NameTemplate = "{n}_{name}" }, BundleMode.Separate, new()));
        Assert.Equal(["01_계획.pdf", "02_계획.pdf", "03_사진.jpg"], separate.Files.Select(Path.GetFileName));
    }

    [Fact]
    public async Task 넘치거나_바꾸지_못하면_저장할_것이_없다()
    {
        var (planner, _) = Planner();
        var big = Pdf("큰 파일.pdf", 9000, "가");
        using var tooBig = await planner.PrepareAsync(new([big], new("시험") { MaxTotalBytes = 500 }, BundleMode.Separate, new()));
        Assert.False(tooBig.Ready);
        Assert.Contains(tooBig.Issues, i => i.Issue.Code == "total-too-big");
        Assert.Throws<InvalidOperationException>(() => tooBig.Save(_temp.Path));
        using var refused = await planner.PrepareAsync(new([big, _temp.Write("도면.dwg", "AC1032")], new("시험"), BundleMode.OnePdf, new()));
        Assert.False(refused.Ready);
        Assert.Contains(refused.Issues, i => i.Path!.EndsWith("도면.dwg") && i.Issue.Code == IssueCodes.Refused);
    }

    [Fact]
    public async Task 그대로_내는_파일도_열어_보고_상했으면_막는다()
    {
        var (planner, _) = Planner();
        foreach (var bad in new[] { _temp.Write("상함.pdf", "%PDF-1.4\n{잘림"), _temp.Write("상함.jpg", FakeImages.Bytes(OutputFormat.Jpg)[..12]) })
        {
            using var plan = await planner.PrepareAsync(new([bad], new("시험"), BundleMode.Separate, new()));
            Assert.False(plan.Ready);
            Assert.Contains(plan.Issues, i => i.Issue is { Level: IssueLevel.Error, Code: IssueCodes.ReadFailed });
        }
    }

    [Fact]
    public async Task 숨은_정보가_있으면_지우고_못_지우면_알린다()
    {
        var (planner, pdf) = Planner();
        byte[] jpg = [0xFF, 0xD8, 0xFF, 0xE1, 0, 8, .. "Exif"u8, 0, 0, 0xFF, 0xDA, 0, 0, 1];
        Assert.Equal(17, jpg.Length);
        using (var plan = await planner.PrepareAsync(new([_temp.Write("사진.jpg", jpg), Pdf("글.pdf", 5, "가")], new("시험"), BundleMode.Separate, new())))
        {
            Assert.True(plan.Ready);
            Assert.True(File.ReadAllBytes(plan.Files[0]).AsSpan().IndexOf("Exif"u8) < 0 || plan.Issues.Any(i => i.Issue.Code == IssueCodes.MetadataKept));
            Assert.Equal(1, pdf.Cleaned);
        }
        using var kept = await planner.PrepareAsync(new([_temp.Write("사진2.jpg", jpg)], new("시험"), BundleMode.Separate, new() { StripMetadata = false }));
        Assert.Equal(jpg, File.ReadAllBytes(kept.Files[0]));
    }

    [Fact]
    public void 숨은_정보가_있는_이미지만_고른다()
    {
        bool Has(byte[] data, FileKind kind) => HiddenInfo.MayExist(_temp.Write(Guid.NewGuid() + ".x", data), kind);
        byte[] plainJpg = [0xFF, 0xD8, 0xFF, 0xDB, 0, 4, 1, 1, 0xFF, 0xDA, 0, 2, 5, 0xFF, 0xD9];
        Assert.False(Has(plainJpg, FileKind.Jpg));
        Assert.True(Has([0xFF, 0xD8, 0xFF, 0xED, 0, 4, 1, 1, 0xFF, 0xDA], FileKind.Jpg));
        Assert.True(Has(plainJpg[..7], FileKind.Jpg));
        byte[] Png(string chunk) => [0x89, 0x50, 0x4E, 0x47, 13, 10, 26, 10, 0, 0, 0, 1, .. System.Text.Encoding.ASCII.GetBytes(chunk), 9, 0, 0, 0, 0, 0, 0, 0, 0, .. "IEND"u8, 0, 0, 0, 0];
        Assert.False(Has(Png("IDAT"), FileKind.Png));
        Assert.True(Has(Png("eXIf"), FileKind.Png));
        byte[] Tiff(ushort tag) => [0x49, 0x49, 42, 0, 8, 0, 0, 0, 1, 0, (byte)tag, (byte)(tag >> 8), .. new byte[10], 0, 0, 0, 0];
        Assert.False(Has(Tiff(256), FileKind.Tiff));
        Assert.True(Has(Tiff(34853), FileKind.Tiff));
    }

    [Fact]
    public void 문서_이름과_뒤에_붙은_자료와_GIF_주석도_숨은_정보로_본다()
    {
        bool Has(byte[] data, FileKind kind) => HiddenInfo.MayExist(_temp.Write(Guid.NewGuid() + ".x", data), kind);
        byte[] jpg = [0xFF, 0xD8, 0xFF, 0xDA, 0, 2, 5, 0xFF, 0, 0xFF, 0xD9];
        Assert.False(Has(jpg, FileKind.Jpg));
        Assert.True(Has([.. jpg, 1, 2, 3], FileKind.Jpg));
        Assert.True(Has([0xFF, 0xD8, 0xFF, 0xEB, 0, 4, 1, 1, .. jpg[2..]], FileKind.Jpg));
        byte[] Tiff(ushort tag) => [0x49, 0x49, 42, 0, 8, 0, 0, 0, 1, 0, (byte)tag, (byte)(tag >> 8), 2, 0, 1, 0, 0, 0, 65, 0, 0, 0, 0, 0, 0, 0];
        Assert.True(Has(Tiff(269), FileKind.Tiff));
        Assert.True(Has(Tiff(285), FileKind.Tiff));
        byte[] head = [.. "GIF89a"u8, 1, 0, 1, 0, 0, 0, 0], picture = [0x2C, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x4C, 1, 0, 0x3B];
        Assert.False(Has([.. head, .. picture], FileKind.Gif));
        Assert.True(Has([.. head, 0x21, 0xFE, 2, 65, 66, 0, .. picture], FileKind.Gif));
    }

    [Fact]
    public void 고리가_있는_TIFF에서_멈추지_않는다()
    {
        byte[] loop = [0x49, 0x49, 42, 0, 8, 0, 0, 0, 0, 0, 8, 0, 0, 0];
        Assert.False(HiddenInfo.TryRemove(_temp.Write("고리.tif", loop), FileKind.Tiff, Path.Combine(_temp.Path, "나옴.tif")));
    }
}
