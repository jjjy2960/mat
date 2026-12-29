// 한글 대신 쓰는 32비트 COM 서버. 우리가 만든 것으로 한글의 코드는 없다. 이름(ProgID)과 쓰는 멤버만 같다.
// 쓰는 법: Hwp.exe -regserver. 진짜 한글이 깔린 PC에서는 절대 등록하지 않는다(시험용 Wine 폴더에서만).
// 여는 파일의 첫 낱말로 고장을 낸다: HANG 멈춤, MODAL 답을 기다리는 창, CRASH 갑자기 끝남, USER 저장 뒤 사용자가 창을 열고 멈춤, BUSY 진행 창을 띄우고 일함
#include <windows.h>
#include <stdio.h>
#include <string>

static const CLSID Clsid = {0x5f1c0a21, 0x7d2e, 0x4b57, {0x9a, 0x01, 0x11, 0x22, 0x33, 0x44, 0x55, 0x66}};
static const wchar_t *ClsidText = L"{5F1C0A21-7D2E-4B57-9A01-112233445566}", *ProgId = L"HWPFrame.HwpObject";
static DWORD mainThread;
static HWND mainWindow;
typedef BOOL(__stdcall *Gate)(HWND, LONG, const void *, const void *);
static Gate gate;
static std::wstring current, inserted;
static int mode = 0;

static const wchar_t *Names[] = {L"", L"Version", L"Open", L"SaveAs", L"RegisterModule", L"GetMessageBoxMode", L"SetMessageBoxMode", L"Clear", L"Quit",
    L"PageCount", L"XHwpWindows", L"Active_XHwpWindow", L"WindowHandle", L"XHwpDocuments", L"Count", L"HParameterSet", L"HInsertText", L"HSet", L"Text", L"HAction", L"GetDefault", L"Execute"};
enum { Version = 1, Open, SaveAs, RegisterModule, GetMode, SetMode, Clear, Quit, PageCount, Windows_, ActiveWindow_, WindowHandle, Documents, Count, ParameterSet, InsertText, HSet, Text, Action, GetDefault, Execute };

static bool Ask(const wchar_t *path) {
    if (gate && gate(mainWindow, 1, path, L"")) return true;
    return MessageBoxW(nullptr, L"mock: allow access?", L"HwpAutomation", MB_YESNO) == IDYES; // 진짜 승인 창처럼 답할 때까지 멈춘다
}

static std::string FirstWord(const wchar_t *path) {
    char text[16] = "";
    HANDLE h = CreateFileW(path, GENERIC_READ, FILE_SHARE_READ, nullptr, OPEN_EXISTING, 0, nullptr);
    DWORD read = 0;
    if (h != INVALID_HANDLE_VALUE) { ReadFile(h, text, 15, &read, nullptr); CloseHandle(h); }
    std::string s(text);
    return s.substr(0, s.find_first_of(" \r\n"));
}

struct Object : IDispatch {
    LONG refs = 1;
    HRESULT __stdcall QueryInterface(REFIID id, void **p) override {
        if (id == IID_IUnknown || id == IID_IDispatch) { *p = this; AddRef(); return S_OK; }
        *p = nullptr; return E_NOINTERFACE;
    }
    ULONG __stdcall AddRef() override { return InterlockedIncrement(&refs); }
    ULONG __stdcall Release() override { return InterlockedDecrement(&refs); } // 프로세스가 끝날 때까지 둔다
    HRESULT __stdcall GetTypeInfoCount(UINT *n) override { *n = 0; return S_OK; }
    HRESULT __stdcall GetTypeInfo(UINT, LCID, ITypeInfo **) override { return E_NOTIMPL; }
    HRESULT __stdcall GetIDsOfNames(REFIID, LPOLESTR *names, UINT count, LCID, DISPID *ids) override {
        for (UINT i = 1; i < sizeof Names / sizeof *Names; i++)
            if (count == 1 && !_wcsicmp(names[0], Names[i])) { ids[0] = i; return S_OK; }
        ids[0] = -1; return DISP_E_UNKNOWNNAME;
    }
    HRESULT __stdcall Invoke(DISPID id, REFIID, LCID, WORD flags, DISPPARAMS *a, VARIANT *result, EXCEPINFO *, UINT *) override {
        VARIANT unused; if (!result) result = &unused; VariantInit(result);
        auto arg = [&](UINT i) -> VARIANT * { VARIANT *v = &a->rgvarg[a->cArgs - 1 - i]; return v->vt == (VT_BYREF | VT_VARIANT) ? v->pvarVal : v; };
        auto text = [&](UINT i) { return i < a->cArgs && arg(i)->vt == VT_BSTR && arg(i)->bstrVal ? arg(i)->bstrVal : (wchar_t *)L""; };
        auto Bool = [&](bool b) { result->vt = VT_BOOL; result->boolVal = b ? VARIANT_TRUE : VARIANT_FALSE; return S_OK; };
        auto Int = [&](int i) { result->vt = VT_I4; result->lVal = i; return S_OK; };
        switch (id) {
        case Version: result->vt = VT_BSTR; result->bstrVal = SysAllocString(L"13, 0, 0, 9999"); return S_OK;
        case Open: return Bool(OpenFile(text(0)));
        case SaveAs: return Bool(Save(text(0), text(1)));
        case RegisterModule: return Bool(LoadGate(text(1)));
        case GetMode: return Int(mode);
        case SetMode: mode = arg(0)->lVal; return Int(mode);
        case Clear: current.clear(); return S_OK;
        case Quit: PostThreadMessageW(mainThread, WM_QUIT, 0, 0); return S_OK;
        case PageCount: return Int(2);
        case WindowHandle: return Int((int)(INT_PTR)mainWindow);
        case Count: return Int(IsWindowVisible(mainWindow) ? 2 : 1);
        case Text: if (flags & (DISPATCH_PROPERTYPUT | DISPATCH_PROPERTYPUTREF)) inserted = text(0); return S_OK;
        case GetDefault: case Execute: return Bool(true);
        default: result->vt = VT_DISPATCH; result->pdispVal = this; AddRef(); return S_OK; // 나머지 이름은 모두 하위 개체
        }
    }
    static bool OpenFile(const wchar_t *path) {
        if (!Ask(path) || GetFileAttributesW(path) == INVALID_FILE_ATTRIBUTES) return false;
        current = path;
        std::string word = FirstWord(path);
        if (word == "HANG") Sleep(600000);
        if (word == "MODAL") MessageBoxW(nullptr, L"mock", L"mock modal", MB_OK);
        if (word == "CRASH") TerminateProcess(GetCurrentProcess(), 3);
        if (word == "USER") { ShowWindow(mainWindow, SW_SHOW); Sleep(600000); }
        if (word == "BUSY") {
            HWND w = CreateWindowExW(0, L"#32770", L"mock saving", WS_POPUP | WS_CAPTION | WS_VISIBLE, 0, 0, 200, 80, mainWindow, nullptr, nullptr, nullptr);
            DWORD end = GetTickCount() + 6000; volatile unsigned x = 0;
            while (GetTickCount() < end) x += 1;
            DestroyWindow(w);
        }
        return word != "BAD";
    }
    static bool Save(const wchar_t *path, const wchar_t *format) {
        if (!Ask(path)) return false;
        HANDLE h = CreateFileW(path, GENERIC_WRITE, 0, nullptr, CREATE_NEW, 0, nullptr);
        if (h == INVALID_HANDLE_VALUE) return false;
        std::string data = !wcscmp(format, L"PDF") ? "%PDF-1.4\n1 0 obj<</Type /Page >>endobj\n2 0 obj<</Type /Page >>endobj\n%%EOF\n" : "mock hwp";
        DWORD n; WriteFile(h, data.data(), data.size(), &n, nullptr); CloseHandle(h);
        return true;
    }
    static bool LoadGate(const wchar_t *name) {
        wchar_t path[1024]; DWORD bytes = sizeof path;
        if (RegGetValueW(HKEY_CURRENT_USER, L"Software\\HNC\\HwpAutomation\\Modules", name, RRF_RT_REG_SZ, nullptr, path, &bytes)) return false;
        HMODULE dll = LoadLibraryW(path);
        gate = dll ? (Gate)(void *)GetProcAddress(dll, "IsAccessiblePath") : nullptr;
        return gate != nullptr;
    }
};

struct Factory : IClassFactory {
    HRESULT __stdcall QueryInterface(REFIID id, void **p) override { if (id == IID_IUnknown || id == IID_IClassFactory) { *p = this; return S_OK; } *p = nullptr; return E_NOINTERFACE; }
    ULONG __stdcall AddRef() override { return 2; }
    ULONG __stdcall Release() override { return 1; }
    HRESULT __stdcall CreateInstance(IUnknown *, REFIID id, void **p) override { return (new Object)->QueryInterface(id, p); }
    HRESULT __stdcall LockServer(BOOL) override { return S_OK; }
} factory;

// Wine은 HKCU의 클래스를 HKCR에 합쳐 보여 주지 않아 HKLM에 쓴다.
static void Set(std::wstring key, const wchar_t *value) { RegSetKeyValueW(HKEY_LOCAL_MACHINE, key.c_str(), nullptr, REG_SZ, value, (wcslen(value) + 1) * 2); }

int wmain(int argc, wchar_t **argv) {
    if (argc > 1 && !wcscmp(argv[1], L"-regserver")) {
        wchar_t me[1024]; GetModuleFileNameW(nullptr, me, 1024);
        std::wstring classes = L"Software\\Classes\\";
        Set(classes + ProgId + L"\\CLSID", ClsidText);
        Set(classes + L"CLSID\\" + ClsidText + L"\\LocalServer32", (L"\"" + std::wstring(me) + L"\" -Automation").c_str());
        return 0;
    }
    mainThread = GetCurrentThreadId();
    CoInitialize(nullptr);
    WNDCLASSW wc = {}; wc.lpfnWndProc = DefWindowProcW; wc.lpszClassName = L"HwpMockFrame"; RegisterClassW(&wc);
    mainWindow = CreateWindowW(L"HwpMockFrame", L"my own document", WS_OVERLAPPEDWINDOW, 0, 0, 300, 200, nullptr, nullptr, nullptr, nullptr);
    DWORD cookie = 0;
    // 인자 없이 켜면 사용자가 켠 한글을 흉내 낸다.
    if (argc > 1 && FAILED(CoRegisterClassObject(Clsid, &factory, CLSCTX_LOCAL_SERVER, REGCLS_SINGLEUSE, &cookie))) return 9;
    MSG m;
    while (GetMessageW(&m, nullptr, 0, 0) > 0) { TranslateMessage(&m); DispatchMessageW(&m); }
    if (cookie) CoRevokeClassObject(cookie);
    CoUninitialize();
    return 0;
}
