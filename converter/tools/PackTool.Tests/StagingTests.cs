using System.IO.Compression;

namespace PackTool.Tests;

public class StagingTests
{
    [Fact]
    public void Merge_first_folder_wins_and_reports_differences()
    {
        using var t = new TempDir();
        t.File("app/a.dll", "1"); t.File("app/WindowsBase.dll", "wpf"); t.File("app/a.pdb");
        t.File("cli/a.dll", "1"); t.File("cli/WindowsBase.dll", "facade"); t.File("cli/ko/b.dll", "2");
        var target = Path.Combine(t.Path, "out");
        Assert.Equal(["WindowsBase.dll"], PublishMerge.Run(target, [Path.Combine(t.Path, "app"), Path.Combine(t.Path, "cli")]));
        Assert.Equal("wpf", File.ReadAllText(Path.Combine(target, "WindowsBase.dll")));
        Assert.Equal(["out/WindowsBase.dll", "out/a.dll", "out/ko/b.dll"], t.Files().Where(f => f.StartsWith("out/")));
    }

    [Fact]
    public void Merge_refuses_two_versions_of_our_own_dll()
    {
        using var t = new TempDir();
        t.File("app/DocConv.Core.dll", "1"); t.File("cli/DocConv.Core.dll", "2");
        Assert.Throws<PackException>(() => PublishMerge.Run(Path.Combine(t.Path, "out"), [Path.Combine(t.Path, "app"), Path.Combine(t.Path, "cli")]));
    }

    [Fact]
    public void Archive_paths_cannot_leave_the_folder()
    {
        using var t = new TempDir();
        Assert.StartsWith(t.Path, EngineBuilder.Inside(t.Path, "a/b.dll"));
        Assert.Throws<PackException>(() => EngineBuilder.Inside(t.Path, "../b.dll"));
    }

    [Fact]
    public void Samples_are_valid_packages()
    {
        using var t = new TempDir();
        Samples.Write(t.Path);
        using var hwpx = ZipFile.OpenRead(Path.Combine(t.Path, "견본 문서.hwpx"));
        Assert.Equal("mimetype", hwpx.Entries[0].FullName);
        using var docx = ZipFile.OpenRead(Path.Combine(t.Path, "견본 문서.docx"));
        foreach (var e in hwpx.Entries.Concat(docx.Entries).Where(e => e.FullName != "mimetype"))
        {
            using var s = e.Open();
            System.Xml.Linq.XDocument.Load(s);
        }
        using var r = new StreamReader(hwpx.GetEntry("Contents/section0.xml")!.Open());
        Assert.Contains(Samples.FirstLine, r.ReadToEnd());
    }
}
