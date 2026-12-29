namespace PackTool.Tests;

public class MsiPlanTests
{
    sealed class Fake(bool withRuntime = true) : IMsi
    {
        public IReadOnlyList<string[]> Rows(string table, params string[] columns) => table switch
        {
            "Directory" => [["TARGETDIR", "", "SourceDir"], ["System64", "TARGETDIR", "System64"], ["INSTALLLOCATION", "TARGETDIR", "LIBREO~1|LibreOffice:."],
                ["prog", "INSTALLLOCATION", "program"], ["res", "prog", "resource"], ["ko", "res", "ko"], ["de", "res", "de"], ["Fonts", "TARGETDIR", "Fonts"]],
            "Component" => [["c1", "prog"], ["c2", "ko"], ["c3", "de"], ["c4", "System64"], ["c5", "Fonts"], ["c6", "INSTALLLOCATION"]],
            "File" => [["bin", "c1", "SOFFIC~1.BIN|soffice.bin"], ["a.mo", "c2", "a.mo"], ["b.mo", "c3", "b.mo"], ["lic", "c6", "LICENS~1.HTM|LICENSE.html"], ["f", "c5", "f.ttf"],
                ["vcruntime140.dll_arm64.X", "c4", "-x.dll|vcruntime140.dll"],
                .. withRuntime ? new string[][] { ["vcruntime140.dll_amd64.X", "c4", "x.dll|vcruntime140.dll"] } : []],
            _ => [],
        };
        public void Extract(string cabName, IReadOnlyDictionary<string, string> targets) { }
    }

    [Fact]
    public void Maps_files_trims_and_picks_the_amd64_runtime()
    {
        var p = MsiPlan.Create(new Fake(), TrimRules.Parse("- program/resource/*/**\n+ program/resource/ko/**"));
        Assert.Equal(["LICENSE.html", "program/resource/ko/a.mo", "program/soffice.bin"], p.Office.Values.Order(StringComparer.Ordinal));
        Assert.Equal("vcruntime140.dll", Assert.Single(p.Runtime).Value);
        Assert.Equal("vcruntime140.dll_amd64.X", Assert.Single(p.Runtime).Key);
    }

    [Fact]
    public void No_amd64_runtime_is_an_error() => Assert.Throws<PackException>(() => MsiPlan.Create(new Fake(false), TrimRules.Parse("")));
}
