namespace PackTool.Tests;

public class LockFileTests
{
    const string Sample = """
        # 설명
        [libreoffice]
        version = 26.8.4
        file = lo.msi
        url = https://example.org/a.msi
        sha256 = AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA

        [rhwp]
        version = 0.9.3
        file = rhwp.zip
        url = https://github.com/x/y.zip
        sha256 = bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
        optional = yes
        note = PC에서 받기 = 선택
        """;

    [Fact]
    public void Optional_items_are_fetched_only_when_named()
    {
        static LockItem Item(string name, bool optional) => new(name, "1", name + ".zip", "https://e.org/" + name, new string('a', 64), optional, "");
        LockItem[] items = [Item("a", false), Item("rhwp", true)];
        Assert.Equal(["a"], LockFile.Select(items, []).Select(i => i.Name));
        Assert.Equal(["rhwp"], LockFile.Select(items, ["rhwp"]).Select(i => i.Name));
        Assert.Throws<PackException>(() => LockFile.Select(items, ["없는것"]));
    }

    [Fact]
    public void Reads_entries_in_order()
    {
        var items = LockFile.Parse(Sample);
        Assert.Equal(["libreoffice", "rhwp"], items.Select(i => i.Name));
        Assert.False(items[0].Optional);
        Assert.Equal(new string('a', 64), items[0].Sha256);
        Assert.True(items[1].Optional);
        Assert.Equal("PC에서 받기 = 선택", items[1].Note);
    }

    [Theory]
    [InlineData("[a]\nversion=1\nfile=f\nurl=https://e.org/f", "sha256")]
    [InlineData("[a]\nversion=1\nfile=../f\nurl=https://e.org/f\nsha256=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "file")]
    [InlineData("[a]\nversion=1\nfile=f\nurl=http://e.org/f\nsha256=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "url")]
    [InlineData("[a]\nversion=1\nfile=f\nurl=https://e.org/f\nsha256=xyz", "sha256")]
    [InlineData("[a]\nbogus=1", "bogus")]
    public void Rejects_bad_entries(string text, string mentions)
    {
        var e = Assert.Throws<PackException>(() => LockFile.Parse(text));
        Assert.Contains(mentions, e.Message);
    }

    [Fact]
    public void Repository_lock_file_is_valid()
    {
        var items = LockFile.Parse(File.ReadAllText(Repo.Path("engine", "versions.lock")));
        foreach (var name in new[] { "libreoffice", "openjdk", "h2orestart", "pikepdf", "innosetup", "rhwp", "fonts-nanum", "font-batang", "font-dotum", "font-gulim", "font-gungsuh" })
            Assert.Contains(items, i => i.Name == name);
        var rhwp = items.Single(i => i.Name == "rhwp");
        Assert.True(rhwp.Optional);
        Assert.Equal("07054649e84507c05bd412fac9c95a45b002b36c6403e2b5efdb53df30b9ae8c", rhwp.Sha256);
    }
}
