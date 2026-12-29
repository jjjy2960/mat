using System.Reflection;
using System.Runtime.InteropServices;

namespace DocConv.Pdf.Native;

/// <summary>"pdfium", "qpdf"를 플랫폼별 실제 파일 이름으로 찾아 준다. 현재 폴더나 PATH의 DLL은 쓰지 않는다.</summary>
internal static class NativeLoader
{
    public const string Pdfium = "pdfium", Qpdf = "qpdf";
    static readonly Lock Gate = new();
    static bool registered;

    /// <summary>프로그램 폴더 아래에서 네이티브 DLL을 찾는 곳(순서대로).</summary>
    static readonly string[] Folders = ["", "qpdf", "engine/qpdf", "native", "runtimes/win-x64/native"];

    public static void Register()
    {
        lock (Gate)
        {
            if (registered) return;
            NativeLibrary.SetDllImportResolver(typeof(NativeLoader).Assembly, Resolve);
            registered = true;
        }
    }

    static nint Resolve(string name, Assembly assembly, DllImportSearchPath? search)
    {
        if (name is not (Pdfium or Qpdf)) return 0;
        foreach (var file in Candidates(name))
            if (NativeLibrary.TryLoad(file, out var handle)) return handle;
        // 묶음(NuGet)으로 온 PDFium은 deps.json에 적힌 자리에서 찾는다.
        return NativeLibrary.TryLoad(name, assembly, DllImportSearchPath.AssemblyDirectory, out var found) ? found : 0;
    }

    static IEnumerable<string> Candidates(string name)
    {
        if (OperatingSystem.IsWindows())
        {
            // pikepdf 묶음의 DLL은 이름 뒤에 해시가 붙는다(qpdf30-….dll).
            var pattern = name == Pdfium ? "pdfium.dll" : "qpdf30*.dll";
            foreach (var folder in Folders)
            {
                var dir = Path.Combine(AppContext.BaseDirectory, folder);
                if (Directory.Exists(dir))
                    foreach (var file in Directory.EnumerateFiles(dir, pattern)) yield return file;
            }
        }
        else if (name == Qpdf)
        {
            yield return "libqpdf.so.30";
            yield return "libqpdf.so.29";
        }
    }
}
