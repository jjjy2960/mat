using System.Runtime.InteropServices;
using System.Runtime.Versioning;

namespace PackTool;

[SupportedOSPlatform("windows")]
sealed partial class MsiWindows(string msi, string temp) : IMsi
{
    public IReadOnlyList<string[]> Rows(string table, params string[] columns)
    {
        var rows = new List<string[]>();
        Query($"SELECT {string.Join(", ", columns.Select(c => $"`{c}`"))} FROM `{table}`",
            record => rows.Add([.. columns.Select((_, i) => Text(record, (uint)i + 1))]));
        return rows;
    }

    public void Extract(string cabName, IReadOnlyDictionary<string, string> targets)
    {
        var cab = Path.Combine(temp, cabName);
        Query($"SELECT `Data` FROM `_Streams` WHERE `Name` = '{cabName}'", record => SaveStream(record, cab));
        if (!File.Exists(cab)) throw new PackException($"MSI 안에 {cabName}이 없습니다.");
        foreach (var dir in targets.Values.Select(t => Path.GetDirectoryName(t)!).Distinct()) Directory.CreateDirectory(dir);
        var done = 0; string? tooLong = null;
        CabCallback callback = (_, notification, p1, _) =>
        {
            const uint FileInCabinet = 0x11, Skip = 2, DoIt = 1;
            if (notification != FileInCabinet) return 0;
            var info = Marshal.PtrToStructure<FileInCabinetInfo>(p1);
            if (!targets.TryGetValue(Marshal.PtrToStringUni(info.NameInCabinet)!, out var to)) return Skip;
            to = Path.GetFullPath(to);
            if (to.Length >= 260) { tooLong = to; return Skip; }
            info.FullTargetName = to;
            Marshal.StructureToPtr(info, p1, false);
            done++;
            return DoIt;
        };
        var ok = SetupIterateCabinet(cab, 0, callback, 0);
        var error = Marshal.GetLastPInvokeError();
        if (tooLong is not null) throw new PackException($"경로가 너무 깁니다. 더 짧은 폴더에서 만들어 주세요: {tooLong}");
        if (!ok || done != targets.Count) throw new PackException($"cab을 풀지 못했습니다 ({done}/{targets.Count}, 오류 {error}).");
        File.Delete(cab);
    }

    void Query(string sql, Action<uint> row)
    {
        Check(MsiOpenDatabase(msi, 0, out var db), "MSI 열기");
        try
        {
            Check(MsiDatabaseOpenView(db, sql, out var view), sql);
            try
            {
                Check(MsiViewExecute(view, 0), sql);
                while (true)
                {
                    var rc = MsiViewFetch(view, out var record);
                    if (rc == 259) break; // ERROR_NO_MORE_ITEMS
                    Check(rc, sql);
                    try { row(record); } finally { MsiCloseHandle(record); }
                }
            }
            finally { MsiCloseHandle(view); }
        }
        finally { MsiCloseHandle(db); }
    }

    static string Text(uint record, uint field)
    {
        var size = 512u; var buffer = new char[size];
        var rc = MsiRecordGetString(record, field, buffer, ref size);
        if (rc == 234) { buffer = new char[++size]; rc = MsiRecordGetString(record, field, buffer, ref size); } // ERROR_MORE_DATA
        Check(rc, "MSI 값 읽기");
        return new string(buffer, 0, (int)size);
    }

    static void SaveStream(uint record, string path)
    {
        using var f = File.Create(path);
        var buffer = new byte[1 << 20];
        while (true)
        {
            var n = (uint)buffer.Length;
            Check(MsiRecordReadStream(record, 1, buffer, ref n), "cab 꺼내기");
            if (n == 0) break;
            f.Write(buffer, 0, (int)n);
        }
    }

    static void Check(uint rc, string what) { if (rc != 0) throw new PackException($"MSI 오류 {rc}: {what}"); }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    struct FileInCabinetInfo
    {
        public nint NameInCabinet; public uint FileSize; public uint Win32Error; public ushort DosDate; public ushort DosTime; public ushort DosAttribs;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)] public string FullTargetName;
    }

    [UnmanagedFunctionPointer(CallingConvention.Winapi)]
    delegate uint CabCallback(nint context, uint notification, nint param1, nint param2);

    [DllImport("setupapi.dll", EntryPoint = "SetupIterateCabinetW", CharSet = CharSet.Unicode, SetLastError = true)]
    static extern bool SetupIterateCabinet(string cabinet, uint reserved, CabCallback callback, nint context);
    [LibraryImport("msi.dll", EntryPoint = "MsiOpenDatabaseW", StringMarshalling = StringMarshalling.Utf16)] private static partial uint MsiOpenDatabase(string path, nint persist, out uint db);
    [LibraryImport("msi.dll", EntryPoint = "MsiDatabaseOpenViewW", StringMarshalling = StringMarshalling.Utf16)] private static partial uint MsiDatabaseOpenView(uint db, string sql, out uint view);
    [LibraryImport("msi.dll")] private static partial uint MsiViewExecute(uint view, uint record);
    [LibraryImport("msi.dll")] private static partial uint MsiViewFetch(uint view, out uint record);
    [LibraryImport("msi.dll", EntryPoint = "MsiRecordGetStringW", StringMarshalling = StringMarshalling.Utf16)] private static partial uint MsiRecordGetString(uint record, uint field, [Out] char[] value, ref uint size);
    [LibraryImport("msi.dll")] private static partial uint MsiRecordReadStream(uint record, uint field, [Out] byte[] data, ref uint size);
    [LibraryImport("msi.dll")] private static partial uint MsiCloseHandle(uint handle);
}
