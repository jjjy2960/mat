using System.Runtime.InteropServices;

namespace DocConv.Pdf.Native;

[StructLayout(LayoutKind.Sequential)]
internal unsafe struct PdfiumFileAccess
{
    // unsigned long은 윈도우에서 4바이트, 리눅스에서 8바이트다.
    public CULong Length;
    public delegate* unmanaged[Cdecl]<nint, CULong, byte*, CULong, int> GetBlock;
    public nint Param;
}

[StructLayout(LayoutKind.Sequential)]
internal struct PdfiumSize { public float Width, Height; }

[StructLayout(LayoutKind.Sequential)]
internal struct PdfiumMatrix { public float A, B, C, D, E, F; }

/// <summary>PDFium 함수. 스레드에 안전하지 않으므로 반드시 <see cref="PdfiumLibrary.Gate"/>를 잡고 부른다.</summary>
internal static unsafe partial class Pdfium
{
    const string L = NativeLoader.Pdfium;

    public const int FormatBgr = 2;
    public const int RenderAnnotations = 0x01;
    public const int ErrorPassword = 4, ErrorSecurity = 5;
    public const int ObjectText = 1, ObjectPath = 2, ObjectImage = 3;

    [LibraryImport(L)] public static partial void FPDF_InitLibrary();
    [LibraryImport(L)] public static partial nint FPDF_LoadCustomDocument(PdfiumFileAccess* access, byte* password);
    [LibraryImport(L)] public static partial void FPDF_CloseDocument(nint document);
    [LibraryImport(L)] public static partial CULong FPDF_GetLastError();
    [LibraryImport(L)] public static partial int FPDF_GetPageCount(nint document);
    [LibraryImport(L)] public static partial int FPDF_GetPageSizeByIndexF(nint document, int page, out PdfiumSize size);
    [LibraryImport(L)] public static partial CULong FPDF_GetDocPermissions(nint document);
    [LibraryImport(L)] public static partial int FPDF_GetSecurityHandlerRevision(nint document);
    [LibraryImport(L)] public static partial int FPDF_GetSignatureCount(nint document);
    [LibraryImport(L)] public static partial nint FPDF_GetSignatureObject(nint document, int index);
    [LibraryImport(L)] public static partial CULong FPDFSignatureObj_GetContents(nint signature, byte* buffer, CULong length);

    [LibraryImport(L)] public static partial nint FPDF_LoadPage(nint document, int page);
    [LibraryImport(L)] public static partial void FPDF_ClosePage(nint page);
    [LibraryImport(L)] public static partial nint FPDFBitmap_CreateEx(int width, int height, int format, byte* scan0, int stride);
    [LibraryImport(L)] public static partial void FPDFBitmap_Destroy(nint bitmap);
    [LibraryImport(L)] public static partial int FPDFBitmap_FillRect(nint bitmap, int left, int top, int width, int height, CULong argb);
    [LibraryImport(L)] public static partial void FPDF_RenderPageBitmap(nint bitmap, nint page, int x, int y, int width, int height, int rotate, int flags);
    [LibraryImport(L)] public static partial int FPDF_PageToDevice(nint page, int x, int y, int width, int height, int rotate, double pageX, double pageY, out int deviceX, out int deviceY);

    // 입력 양식의 칸은 FPDF_ANNOT로 그려지지 않아 따로 그려야 한다.
    [LibraryImport(L)] public static partial int FPDF_GetFormType(nint document);
    [LibraryImport(L)] public static partial nint FPDFDOC_InitFormFillEnvironment(nint document, byte* info);
    [LibraryImport(L)] public static partial void FPDFDOC_ExitFormFillEnvironment(nint form);
    [LibraryImport(L)] public static partial void FPDF_SetFormFieldHighlightAlpha(nint form, byte alpha);
    [LibraryImport(L)] public static partial void FORM_OnAfterLoadPage(nint page, nint form);
    [LibraryImport(L)] public static partial void FORM_OnBeforeClosePage(nint page, nint form);
    [LibraryImport(L)] public static partial void FPDF_FFLDraw(nint form, nint bitmap, nint page, int x, int y, int width, int height, int rotate, int flags);

    [LibraryImport(L)] public static partial int FPDFPage_CountObjects(nint page);
    [LibraryImport(L)] public static partial nint FPDFPage_GetObject(nint page, int index);
    [LibraryImport(L)] public static partial int FPDFPageObj_GetType(nint obj);
    [LibraryImport(L)] public static partial int FPDFPageObj_GetBounds(nint obj, out float left, out float bottom, out float right, out float top);
    [LibraryImport(L)] public static partial int FPDFImageObj_GetImagePixelSize(nint obj, out uint width, out uint height);

    [LibraryImport(L)] public static partial nint FPDFText_LoadPage(nint page);
    [LibraryImport(L)] public static partial void FPDFText_ClosePage(nint text);
    [LibraryImport(L)] public static partial int FPDFText_CountChars(nint text);
    [LibraryImport(L)] public static partial uint FPDFText_GetUnicode(nint text, int index);
    [LibraryImport(L)] public static partial int FPDFText_GetText(nint text, int start, int count, char* buffer);
    [LibraryImport(L)] public static partial int FPDFText_GetCharBox(nint text, int index, out double left, out double right, out double bottom, out double top);
}

internal static class PdfiumLibrary
{
    /// <summary>PDFium 호출 전체를 한 줄로 세우는 자물쇠.</summary>
    public static readonly Lock Gate = new();
    static bool ready;

    public static void EnsureReady()
    {
        lock (Gate)
        {
            if (ready) return;
            NativeLoader.Register();
            Pdfium.FPDF_InitLibrary();
            ready = true;
        }
    }

    static volatile bool loaded;

    /// <summary>실패는 기억하지 않는다. 백신이 DLL을 잠시 붙잡은 경우 다음에는 열린다.</summary>
    public static bool IsAvailable => loaded || (loaded = TryLoad());

    static bool TryLoad()
    {
        try { EnsureReady(); return true; }
        catch (Exception e) when (e is DllNotFoundException or BadImageFormatException or EntryPointNotFoundException) { return false; }
    }
}
