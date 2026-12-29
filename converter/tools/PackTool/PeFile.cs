using System.Reflection.PortableExecutable;
using System.Text;

namespace PackTool;

/// <summary>윈도우 실행 파일의 구조와 가져오는 DLL 이름</summary>
/// <param name="DelayImports">쓸 때 불러오는 것. 없으면 그 기능만 못 쓴다.</param>
sealed record PeFile(string Machine, bool Managed, IReadOnlyList<string> Imports, IReadOnlyList<string> DelayImports)
{
    /// <returns>실행 파일이 아니면 null</returns>
    public static PeFile? Read(string path)
    {
        try
        {
            using var pe = new PEReader(File.OpenRead(path));
            var h = pe.PEHeaders;
            if (h.PEHeader is not { } opt) return null;
            var machine = h.CoffHeader.Machine switch
            {
                System.Reflection.PortableExecutable.Machine.Amd64 => "x64",
                System.Reflection.PortableExecutable.Machine.I386 => "x86",
                System.Reflection.PortableExecutable.Machine.Arm64 => "arm64",
                var m => m.ToString(),
            };
            var anyCpu = h.CorHeader is { } cor && machine == "x86" && opt.Magic == PEMagic.PE32
                && cor.Flags.HasFlag(CorFlags.ILOnly) && !cor.Flags.HasFlag(CorFlags.Requires32Bit);
            return new(anyCpu ? "any" : machine, h.CorHeader is not null,
                Names(pe, opt.ImportTableDirectory.RelativeVirtualAddress, size: 20, nameAt: 12),
                Names(pe, opt.DelayImportTableDirectory.RelativeVirtualAddress, size: 32, nameAt: 4));
        }
        catch (BadImageFormatException) { return null; }
    }

    static List<string> Names(PEReader pe, int rva, int size, int nameAt)
    {
        var list = new List<string>();
        if (rva == 0) return list;
        var table = pe.GetSectionData(rva).GetReader();
        while (table.RemainingBytes >= size)
        {
            var entry = table.ReadBytes(size);
            var nameRva = BitConverter.ToInt32(entry, nameAt);
            if (nameRva == 0) break;
            var bytes = pe.GetSectionData(nameRva).GetReader();
            var s = new StringBuilder();
            for (byte b; bytes.RemainingBytes > 0 && (b = bytes.ReadByte()) != 0;) s.Append((char)b);
            list.Add(s.ToString());
        }
        return list;
    }
}
