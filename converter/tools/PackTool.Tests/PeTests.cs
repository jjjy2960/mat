namespace PackTool.Tests;

public class PeTests
{
    static byte[] Native => File.ReadAllBytes(Path.Combine(AppContext.BaseDirectory, "TestData", "native-x64.dll"));

    [Fact]
    public void Reads_machine_and_imports()
    {
        using var t = new TempDir();
        var pe = PeFile.Read(t.File("원본 파일.dll", Native))!;
        Assert.Equal("x64", pe.Machine);
        Assert.False(pe.Managed);
        Assert.Contains("other-lib.dll", pe.Imports);
        Assert.Contains("KERNEL32.dll", pe.Imports, StringComparer.OrdinalIgnoreCase);
    }

    [Fact]
    public void Managed_assembly_is_recognised() => Assert.True(PeFile.Read(typeof(PeFile).Assembly.Location)!.Managed);

    [Fact]
    public void Not_a_pe_file_is_null()
    {
        using var t = new TempDir();
        Assert.Null(PeFile.Read(t.File("a.dll", "MZ not really")));
        Assert.Null(PeFile.Read(t.File("b.dll", "")));
    }

    static byte[] WithMachine(ushort m)
    {
        var b = Native;
        var pe = BitConverter.ToInt32(b, 0x3c);
        BitConverter.TryWriteBytes(b.AsSpan(pe + 4), m);
        return b;
    }

    [Fact]
    public void Missing_import_is_reported_until_the_file_is_there()
    {
        using var t = new TempDir();
        t.File("app/a.dll", Native);
        var system = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "kernel32.dll" };
        var p = Assert.Single(PeCheck.Run(t.Path, system));
        Assert.Equal("app/a.dll", p.File);
        Assert.Contains("other-lib.dll", p.Message);
        // 다른 폴더에 있는 것은 찾지 못한다
        t.File("other/other-lib.dll", Native.AsSpan(0, 0).ToArray());
        Assert.Contains(PeCheck.Run(t.Path, system), x => x.File == "app/a.dll");
        t.File("app/OTHER-LIB.dll", "x");
        Assert.DoesNotContain(PeCheck.Run(t.Path, system), x => x.File == "app/a.dll" && x.Message.Contains("other-lib"));
    }

    [Fact]
    public void Java_server_folder_and_parent_are_searched()
    {
        using var t = new TempDir();
        var system = new HashSet<string>(["kernel32.dll"], StringComparer.OrdinalIgnoreCase);
        t.File("bin/a.dll", Native); t.File("bin/server/other-lib.dll", "x");
        Assert.Empty(PeCheck.Run(t.Path, system));
        t.File("bin/server/b.dll", Native); t.File("bin/other-lib.dll", "x");
        Assert.Empty(PeCheck.Run(t.Path, system));
    }

    [Theory]
    [InlineData(0xAA64, "arm64")]
    [InlineData(0x014C, "x86")]
    public void Wrong_architecture_is_reported(ushort machine, string name)
    {
        using var t = new TempDir();
        t.File("a.dll", WithMachine(machine));
        t.File("other-lib.dll", "x");
        Assert.Contains(PeCheck.Run(t.Path, new HashSet<string>(["kernel32.dll"], StringComparer.OrdinalIgnoreCase)), p => p.Message.Contains(name));
    }

    [Fact]
    public void X86_is_allowed_only_where_listed()
    {
        using var t = new TempDir();
        t.File("hwpgate/gate.dll", WithMachine(0x014C));
        t.File("hwpgate/other-lib.dll", "x");
        Assert.DoesNotContain(PeCheck.Run(t.Path, new HashSet<string>(["kernel32.dll"], StringComparer.OrdinalIgnoreCase), allowX86: ["hwpgate/*.dll"]), p => p.File == "hwpgate/gate.dll");
    }

    [Fact]
    public void Fills_missing_runtime_files_from_a_folder()
    {
        using var t = new TempDir();
        t.File("app/a.dll", Native);
        t.File("vc/other-lib.dll", "runtime");
        var added = PeCheck.Fill(Path.Combine(t.Path, "app"), Path.Combine(t.Path, "vc"));
        Assert.Equal(["other-lib.dll"], added);
        Assert.Equal(["app/a.dll", "app/other-lib.dll", "vc/other-lib.dll"], t.Files());
    }
}
