namespace PackTool.Tests;

public class TrimTests
{
    [Theory]
    [InlineData("help/a/b.html", false)]          // 폴더 통째로
    [InlineData("HELP/x.txt", false)]             // 대소문자 무시
    [InlineData("program/resource/ko/LC_MESSAGES/sw.mo", true)]
    [InlineData("program/resource/de/LC_MESSAGES/sw.mo", false)]
    [InlineData("program/resource/common/x", true)]
    [InlineData("share/registry/Langpack-ko.xcd", true)]
    [InlineData("share/registry/Langpack-de.xcd", false)]
    [InlineData("share/registry/res/fcfg_langpack_ko.xcd", true)]
    [InlineData("share/registry/res/fcfg_langpack_de.xcd", false)]
    [InlineData("program/swlo.dll", true)]
    [InlineData("program/scalc.exe", false)]
    [InlineData("program/soffice.exe", true)]
    [InlineData("program/classes/hsqldb.jar", false)]
    [InlineData("program/classes/ridl.jar", true)]
    [InlineData("share/extensions/H2Orestart/H2Orestart.jar", true)]
    [InlineData("share/extensions/dict-ko/x", false)]
    [InlineData("LICENSE.html", true)]
    [InlineData("license.txt", true)]
    [InlineData("NOTICE", true)]
    [InlineData("CREDITS.fodt", true)]
    public void Repository_list_keeps_and_drops(string path, bool keep)
    {
        var rules = TrimRules.Parse(File.ReadAllText(Repo.Path("engine", "trim.list")));
        Assert.Equal(keep, rules.Keeps(path));
    }

    [Fact]
    public void Star_does_not_cross_folders_and_last_rule_wins()
    {
        var r = TrimRules.Parse("- a/*.dll\n- b/**\n+ b/keep/**\n- b/keep/no?.txt\n- c/{x,y}.txt");
        Assert.False(r.Keeps("a/1.dll"));
        Assert.True(r.Keeps("a/sub/1.dll"));
        Assert.False(r.Keeps("b/1/2/3"));
        Assert.True(r.Keeps("b/keep/yes.txt"));
        Assert.False(r.Keeps("b/keep/no1.txt"));
        Assert.False(r.Keeps("c/y.txt"));
        Assert.True(r.Keeps("c/z.txt"));
    }

    [Fact]
    public void Deletes_files_and_empty_folders()
    {
        using var t = new TempDir();
        t.File("help/a/b.html"); t.File("program/soffice.bin"); t.File("program/x/y.txt");
        var n = TrimRules.Parse("- help/**\n- program/x/**").Apply(t.Path);
        Assert.Equal(2, n);
        Assert.Equal(["program/soffice.bin"], t.Files());
        Assert.False(Directory.Exists(Path.Combine(t.Path, "help")));
    }

    [Fact]
    public void Bad_line_is_an_error() => Assert.Throws<PackException>(() => TrimRules.Parse("help/**"));
}
