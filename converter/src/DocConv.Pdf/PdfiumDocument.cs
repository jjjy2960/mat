using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text;
using DocConv.Core;
using DocConv.Pdf.Native;

namespace DocConv.Pdf;

/// <summary>PDFium으로 연 문서. 모든 호출을 자물쇠 안에서 하므로 여러 스레드가 써도 된다.</summary>
internal sealed unsafe class PdfiumDocument : IDisposable
{
    /// <summary>그림 하나의 한도(약 750MB). A0를 400dpi로 그려도 들어간다.</summary>
    public const long MaxPixels = 250_000_000;

    readonly FileStream file;
    readonly GCHandle self;
    readonly string path;
    readonly string? password;
    double[]? userUnits;
    nint handle, form;
    byte* formInfo;

    public int PageCount { get; }
    public string Path => path;

    PdfiumDocument(FileStream file, string path, string? password)
    {
        this.file = file; this.path = path; this.password = password;
        self = GCHandle.Alloc(this);
        try
        {
            handle = Load(password, out var error);
            if (handle == 0) throw Explain(error, password);
            PageCount = Pdfium.FPDF_GetPageCount(handle);
            if (Pdfium.FPDF_GetFormType(handle) != 0) OpenForm();
        }
        catch { Close(); throw; }
    }

    public static PdfiumDocument Open(string path, string? password = null)
    {
        FileStream file;
        try { file = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete, 1 << 16, FileOptions.RandomAccess); }
        catch (Exception e) when (e is FileNotFoundException or DirectoryNotFoundException) { throw PdfException.Missing(); }
        try
        {
            if (file.Length == 0) throw new PdfException("pdf-zero", "내용이 없는 파일(0바이트)입니다.");
            PdfiumLibrary.EnsureReady();
            lock (PdfiumLibrary.Gate) return new PdfiumDocument(file, path, password);
        }
        catch { file.Dispose(); throw; }
    }

    static PdfException Explain(int error, string? password) => error switch
    {
        Pdfium.ErrorPassword => string.IsNullOrEmpty(password) ? PdfException.NeedsPassword() : PdfException.WrongPassword(),
        Pdfium.ErrorSecurity => new PdfException("pdf-security", "지원하지 않는 보안 방식(DRM 등)이 걸린 PDF입니다."),
        _ => PdfException.Damaged(),
    };

    nint Load(string? password, out int error)
    {
        var access = new PdfiumFileAccess { Length = new CULong((nuint)file.Length), GetBlock = &ReadBlock, Param = GCHandle.ToIntPtr(self) };
        error = 0;
        foreach (var candidate in Passwords.Candidates(password))
            fixed (byte* p = candidate)
            {
                var document = Pdfium.FPDF_LoadCustomDocument(&access, p);
                if (document != 0) return document;
                error = (int)Pdfium.FPDF_GetLastError().Value;
                if (error != Pdfium.ErrorPassword) break;
            }
        return 0;
    }

    /// <summary>양식 칸을 그릴 준비. 문서의 스크립트는 실행하지 않는다.</summary>
    void OpenForm()
    {
        // FPDF_FORMFILLINFO: 첫 칸이 판 번호, 나머지는 쓰지 않는 콜백(모두 null). 문서를 닫을 때까지 살아 있어야 한다.
        formInfo = (byte*)NativeMemory.AllocZeroed(1024);
        *(int*)formInfo = 2;
        form = Pdfium.FPDFDOC_InitFormFillEnvironment(handle, formInfo);
        if (form != 0) Pdfium.FPDF_SetFormFieldHighlightAlpha(form, 0);
    }

    [UnmanagedCallersOnly(CallConvs = [typeof(CallConvCdecl)])]
    static int ReadBlock(nint param, CULong position, byte* buffer, CULong size)
    {
        try
        {
            var file = ((PdfiumDocument)GCHandle.FromIntPtr(param).Target!).file;
            file.Position = (long)position.Value;
            file.ReadExactly(new Span<byte>(buffer, checked((int)size.Value)));
            return 1;
        }
        catch { return 0; }
    }

    /// <summary>암호 처리(열기 암호 또는 권한 제한)가 된 파일인지</summary>
    public bool HasSecurity { get { lock (PdfiumLibrary.Gate) return Pdfium.FPDF_GetSecurityHandlerRevision(handle) >= 0; } }

    /// <summary>PDF 권한 비트. 제한이 없거나 소유자 암호로 열었으면 모두 1.</summary>
    public uint Permissions { get { lock (PdfiumLibrary.Gate) return (uint)Pdfium.FPDF_GetDocPermissions(handle).Value; } }

    public bool CanPrint => (Permissions & 1 << 2) != 0;
    public bool CanCopyText => (Permissions & 1 << 4) != 0;
    public bool CanAssemble => (Permissions & (1 << 3 | 1 << 10)) != 0;

    /// <summary>빈 서명란은 빼고, 실제 서명 값이 든 것만 센다.</summary>
    public bool IsSigned
    {
        get
        {
            lock (PdfiumLibrary.Gate)
            {
                for (int i = 0, n = Pdfium.FPDF_GetSignatureCount(handle); i < n; i++)
                {
                    var signature = Pdfium.FPDF_GetSignatureObject(handle, i);
                    if (signature != 0 && Pdfium.FPDFSignatureObj_GetContents(signature, null, default).Value > 0) return true;
                }
                return false;
            }
        }
    }

    /// <summary>보이는 방향 기준 쪽 크기(포인트, UserUnit 포함).</summary>
    public (double Width, double Height) PageSize(int page)
    {
        CheckPage(page);
        var unit = UserUnit(page);
        lock (PdfiumLibrary.Gate)
        {
            if (Pdfium.FPDF_GetPageSizeByIndexF(handle, page, out var size) == 0 || !(size.Width > 0 && size.Height > 0)) throw PdfException.Damaged();
            return (size.Width * unit, size.Height * unit);
        }
    }

    public SizeMm PageSizeMm(int page)
    {
        var (w, h) = PageSize(page);
        return new SizeMm(w * 25.4 / 72, h * 25.4 / 72);
    }

    /// <summary>PDFium은 UserUnit을 무시하므로 qpdf로 읽는다(길이 5m가 넘는 도면에 쓰인다).</summary>
    double UserUnit(int page)
    {
        userUnits ??= QpdfDocument.ReadUserUnits(path, password, PageCount);
        return userUnits[page];
    }

    /// <summary>픽셀 한도를 넘지 않는 dpi. 넘지 않으면 그대로 돌려준다.</summary>
    public double FitDpi(int page, double dpi)
    {
        var (w, h) = PageSize(page);
        var pixels = w * h * dpi * dpi / (72 * 72);
        return pixels <= MaxPixels ? dpi : dpi * Math.Sqrt(MaxPixels / pixels) * 0.999;
    }

    public RasterImage Render(int page, double dpi)
    {
        if (!(dpi is > 0 and <= 4800)) throw new ArgumentOutOfRangeException(nameof(dpi));
        var (w, h) = PageSize(page);
        long width = Math.Max(1, (long)Math.Round(w * dpi / 72)), height = Math.Max(1, (long)Math.Round(h * dpi / 72));
        if (width * height > MaxPixels) throw new PdfException("page-too-large", "쪽이 너무 커서 이 해상도로 그릴 수 없습니다. 해상도(dpi)를 낮춰 주세요.");
        return new RasterImage((int)width, (int)height, RenderRegion(page, (int)width, (int)height, 0, 0, (int)width, (int)height), dpi);
    }

    /// <summary>쪽 전체를 fullWidth×fullHeight로 그린다고 할 때 그중 한 조각만 그린다.</summary>
    public byte[] RenderRegion(int page, int fullWidth, int fullHeight, int x, int y, int width, int height)
    {
        CheckPage(page);
        var pixels = GC.AllocateUninitializedArray<byte>(checked(width * height * 3));
        lock (PdfiumLibrary.Gate)
        {
            var p = LoadPage(page);
            if (form != 0) Pdfium.FORM_OnAfterLoadPage(p, form);
            try
            {
                fixed (byte* scan0 = pixels)
                {
                    var bitmap = Pdfium.FPDFBitmap_CreateEx(width, height, Pdfium.FormatBgr, scan0, width * 3);
                    if (bitmap == 0) throw new PdfException("pdf-render", "PDF 쪽을 그리지 못했습니다.");
                    try
                    {
                        Pdfium.FPDFBitmap_FillRect(bitmap, 0, 0, width, height, new CULong(0xFFFFFFFF));
                        Pdfium.FPDF_RenderPageBitmap(bitmap, p, -x, -y, fullWidth, fullHeight, 0, Pdfium.RenderAnnotations);
                        if (form != 0) Pdfium.FPDF_FFLDraw(form, bitmap, p, -x, -y, fullWidth, fullHeight, 0, Pdfium.RenderAnnotations);
                    }
                    finally { Pdfium.FPDFBitmap_Destroy(bitmap); }
                }
            }
            finally
            {
                if (form != 0) Pdfium.FORM_OnBeforeClosePage(p, form);
                Pdfium.FPDF_ClosePage(p);
            }
        }
        return pixels;
    }

    public string Text(int page)
    {
        CheckPage(page);
        lock (PdfiumLibrary.Gate)
        {
            var p = LoadPage(page);
            var text = Pdfium.FPDFText_LoadPage(p);
            try
            {
                var count = text == 0 ? 0 : Pdfium.FPDFText_CountChars(text);
                if (count <= 0) return "";
                // 글자 하나가 대리쌍(2칸)일 수 있다.
                var buffer = new char[count * 2 + 1];
                int written;
                fixed (char* b = buffer) written = Pdfium.FPDFText_GetText(text, 0, count, b);
                return Clean(buffer.AsSpan(0, Math.Clamp(written, 0, buffer.Length)));
            }
            finally
            {
                if (text != 0) Pdfium.FPDFText_ClosePage(text);
                Pdfium.FPDF_ClosePage(p);
            }
        }
    }

    static string Clean(ReadOnlySpan<char> raw)
    {
        var s = new StringBuilder(raw.Length);
        foreach (var c in raw)
            if (c is '\u0002' or '\uFFFE') s.Append('-'); // PDFium이 줄 끝 붙임표를 이 값으로 준다.
            else if (c != '\0' && c != '\r') s.Append(c);
        return s.ToString();
    }

    public bool HasText(int page) => Text(page).Any(c => !char.IsWhiteSpace(c));

    /// <summary>글자마다 (값, 보이는 쪽 기준 0~1 상자). 보이지 않게 넣은 글자도 나온다.</summary>
    public List<(uint Char, RectD Box)> CharBoxes(int page) => WithPage(page, (p, toUnit) =>
    {
        var result = new List<(uint, RectD)>();
        var text = Pdfium.FPDFText_LoadPage(p);
        if (text == 0) return result;
        try
        {
            for (int i = 0, n = Pdfium.FPDFText_CountChars(text); i < n; i++)
                if (Pdfium.FPDFText_GetCharBox(text, i, out var l, out var r, out var b, out var t) != 0)
                    result.Add((Pdfium.FPDFText_GetUnicode(text, i), toUnit(l, b, r, t)));
            return result;
        }
        finally { Pdfium.FPDFText_ClosePage(text); }
    });

    /// <summary>쪽 안의 그림 개체(종류, 0~1 상자, 이미지면 픽셀 크기).</summary>
    public List<(int Type, RectD Box, int Width, int Height)> Objects(int page) => WithPage(page, (p, toUnit) =>
    {
        var result = new List<(int, RectD, int, int)>();
        for (int i = 0, n = Pdfium.FPDFPage_CountObjects(p); i < n; i++)
        {
            var o = Pdfium.FPDFPage_GetObject(p, i);
            var type = Pdfium.FPDFPageObj_GetType(o);
            // 자리를 알 수 없으면 쪽 전체를 덮는 것으로 본다.
            var box = Pdfium.FPDFPageObj_GetBounds(o, out var l, out var b, out var r, out var t) != 0 ? toUnit(l, b, r, t) : new RectD(0, 0, 1, 1);
            uint w = 0, h = 0;
            if (type == Pdfium.ObjectImage) _ = Pdfium.FPDFImageObj_GetImagePixelSize(o, out w, out h);
            result.Add((type, box, (int)w, (int)h));
        }
        return result;
    });

    T WithPage<T>(int page, Func<nint, Func<double, double, double, double, RectD>, T> use)
    {
        CheckPage(page);
        lock (PdfiumLibrary.Gate)
        {
            var p = LoadPage(page);
            try
            {
                const int scale = 1_000_000;
                return use(p, (left, bottom, right, top) =>
                {
                    _ = Pdfium.FPDF_PageToDevice(p, 0, 0, scale, scale, 0, left, top, out var x1, out var y1);
                    _ = Pdfium.FPDF_PageToDevice(p, 0, 0, scale, scale, 0, right, bottom, out var x2, out var y2);
                    return new RectD(Math.Min(x1, x2) / (double)scale, Math.Min(y1, y2) / (double)scale, Math.Abs(x2 - x1) / (double)scale, Math.Abs(y2 - y1) / (double)scale);
                });
            }
            finally { Pdfium.FPDF_ClosePage(p); }
        }
    }

    nint LoadPage(int page)
    {
        var p = Pdfium.FPDF_LoadPage(handle, page);
        return p != 0 ? p : throw new PdfException("pdf-page", $"PDF {page + 1}쪽을 읽을 수 없습니다.");
    }

    void CheckPage(int page)
    {
        ObjectDisposedException.ThrowIf(handle == 0, this);
        if (page < 0 || page >= PageCount) throw new PdfException("pdf-page-range", $"PDF에 {page + 1}쪽이 없습니다(전체 {PageCount}쪽).");
    }

    void Close()
    {
        lock (PdfiumLibrary.Gate)
        {
            if (form != 0) Pdfium.FPDFDOC_ExitFormFillEnvironment(form);
            if (handle != 0) Pdfium.FPDF_CloseDocument(handle);
            NativeMemory.Free(formInfo);
            handle = form = 0;
            formInfo = null;
        }
        if (self.IsAllocated) self.Free();
        file.Dispose();
    }

    public void Dispose() { if (self.IsAllocated) Close(); }
}
