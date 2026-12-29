namespace DocConv.Core.Tests;

public sealed class FilesTests : IDisposable
{
    private static readonly DateTime Day = new(2026, 12, 29);
    private readonly TempFolder _temp = new();
    public void Dispose() => _temp.Dispose();

    [Theory]
    [InlineData("{name}", "신청서.hwp", "신청서.pdf")]
    [InlineData("{n}_{name}_{date}", "신청서.hwp", "03_신청서_20261229.pdf")]
    [InlineData("{name}", "{date} 원본.hwp", "{date} 원본.pdf")]
    [InlineData("", "가.hwp", "가.pdf")]
    [InlineData("a/b\\c:{name}?", "x.hwp", "a_b_c_x_.pdf")]
    [InlineData("CON", "x.hwp", "_CON.pdf")]
    [InlineData("{name}", "nul.가.hwp", "_nul.가.pdf")]
    [InlineData("{name}", "LPT9.hwp", "_LPT9.pdf")]
    [InlineData("{name}", "COMPANY.hwp", "COMPANY.pdf")]
    [InlineData("{name}. . ", "x.hwp", "x.pdf")]
    [InlineData("...", "x.hwp", "결과.pdf")]
    [InlineData("{name}", "보고\u202Efdp.exe.hwp", "보고fdp.exe.pdf")]
    public void 이름_규칙(string template, string source, string expected) =>
        Assert.Equal(expected, new NamingRule(template).Build(source, "pdf", Day, 3));

    [Fact]
    public void 이름의_풀어쓴_한글은_모으고_긴_이름은_줄인다()
    {
        Assert.Equal("한글.pdf", NamingRule.Default.Build("한글.hwp".Normalize(System.Text.NormalizationForm.FormD), "pdf", Day));
        var longName = NamingRule.Default.Build(new string('가', 199) + "😀나.hwp", "pdf", Day);
        Assert.Equal(new string('가', 199) + ".pdf", longName);
    }

    [Fact]
    public void 쪽마다_나누면_번호를_붙인다()
    {
        Assert.Equal("a-02.jpg", NamingRule.Default.Build("a.pdf", "jpg", Day, page: 2, pageCount: 9));
        Assert.Equal("a-002.jpg", NamingRule.Default.Build("a.pdf", "jpg", Day, page: 2, pageCount: 120));
    }

    [Fact]
    public void 있는_파일은_덮어쓰지_않고_비켜_간다()
    {
        var from = _temp.Write("결과.tmp", "새것");
        var folder = _temp.Sub("새 폴더");
        File.WriteAllText(Path.Combine(folder, "문서.pdf"), "예전");
        Directory.CreateDirectory(Path.Combine(folder, "문서 (2).pdf"));
        var saved = OutputPublisher.Publish(from, folder, "문서.pdf", []);
        Assert.Equal("문서 (3).pdf", Path.GetFileName(saved));
        Assert.Equal("예전", File.ReadAllText(Path.Combine(folder, "문서.pdf")));
        Assert.Equal("새것", File.ReadAllText(saved));
        Assert.Equal(3, Directory.GetFileSystemEntries(folder).Length);
        Assert.True(File.Exists(from));
    }

    [Fact]
    public void 지금은_없는_원본의_자리도_쓰지_않는다()
    {
        var from = _temp.Write("r.tmp", "x");
        var source = _temp.File("원본.pdf");
        Assert.Equal("원본 (2).pdf", Path.GetFileName(OutputPublisher.Publish(from, _temp.Path, "원본.pdf", [source])));
    }

    [Fact]
    public async Task 동시에_저장해도_서로_덮어쓰지_않는다()
    {
        var from = Enumerable.Range(0, 20).Select(i => _temp.Write($"r{i}.tmp", i.ToString())).ToArray();
        var folder = _temp.Sub("out");
        var saved = await Task.WhenAll(from.Select(f => Task.Run(() => OutputPublisher.Publish(f, folder, "같은 이름.txt", []))));
        Assert.Equal(20, saved.Distinct().Count());
        Assert.Equal(20, saved.Select(File.ReadAllText).Distinct().Count());
    }

    [Fact]
    public void 하나라도_저장하지_못하면_모두_되돌린다()
    {
        var folder = _temp.Sub("out");
        var error = Assert.Throws<PublishException>(() => OutputPublisher.PublishAll([(_temp.Write("a.tmp", "1"), "a.txt"), (_temp.File("없음"), "b.txt")], folder, []));
        Assert.Matches("[가-힣]", error.Message);
        Assert.Empty(Directory.GetFileSystemEntries(folder));
    }

    [Fact]
    public void 긴_경로에도_저장한다()
    {
        var folder = Path.Combine(_temp.Path, string.Join(Path.DirectorySeparatorChar, Enumerable.Repeat(new string('d', 60), 6)));
        Assert.True(File.Exists(OutputPublisher.Publish(_temp.Write("a.tmp", "1"), folder, new string('x', 200) + ".txt", [])));
    }

    [Fact]
    public void 작업_폴더는_영문_경로를_고른다()
    {
        // 사용자 이름이 한글인 PC에서는 임시 폴더가 영문이 아니다
        var common = OperatingSystem.IsWindows() ? Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData) : "/tmp";
        var ascii = Directory.CreateDirectory(Path.Combine(common, "docconv-ascii-" + Guid.NewGuid().ToString("N"))).FullName;
        try
        {
            var paths = new AppPaths(_temp.Path, ascii, _temp.Path);
            Assert.StartsWith(_temp.Path, paths.SettingsFile);
            Assert.StartsWith(ascii, paths.WorkRoot);
            Assert.StartsWith(_temp.Path, new AppPaths(_temp.Path, _temp.Path, _temp.Path).WorkRoot);
            string left;
            using (var work = paths.CreateWorkFolder())
            {
                left = work.Path;
                File.WriteAllText(Path.Combine(work.Sub("a"), "읽기 전용"), "x");
                File.SetAttributes(Path.Combine(left, "a", "읽기 전용"), FileAttributes.ReadOnly);
                Assert.True(WorkFolder.Contains(left, Path.Combine(left, "a", "b")));
                Assert.False(WorkFolder.Contains(left, left + "x/b"));
                Assert.False(WorkFolder.Contains(left, Path.Combine(left, "..", "b")));
            }
            Assert.False(Directory.Exists(left));

            using var alive = paths.CreateWorkFolder();
            var dead = Directory.CreateDirectory(Path.Combine(paths.WorkRoot, "2147483000-abc")).FullName;
            var other = Directory.CreateDirectory(Path.Combine(paths.WorkRoot, "사용자 폴더")).FullName;
            paths.CleanLeftovers();
            Assert.True(Directory.Exists(alive.Path));
            Assert.True(Directory.Exists(other));
            Assert.False(Directory.Exists(dead));
        }
        finally { Directory.Delete(ascii, true); }
    }

    [Theory]
    [InlineData("한글 문서(HWP)", "한글 문서(HWP)를", "한글 문서(HWP)로")]
    [InlineData("한컴 한글", "한컴 한글을", "한컴 한글로")]
    [InlineData("내장 엔진", "내장 엔진을", "내장 엔진으로")]
    [InlineData("엑셀", "엑셀을", "엑셀로")]
    public void 조사(string word, string withObject, string withTo) => Assert.Equal((withObject, withTo), (Josa.Object(word), Josa.To(word)));
}
