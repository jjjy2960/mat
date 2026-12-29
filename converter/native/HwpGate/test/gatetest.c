// HwpGate.dll 시험. 쓰는 법: gatetest.exe <HwpGate.dll 경로> <쓸 수 있는 빈 폴더> [작업 폴더 이름]
// 시험용 폴더를 만들고 레지스트리 값(HKCU\Software\DocConv\HwpGate)을 넣었다가 지운다.
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <stdio.h>

typedef BOOL(__stdcall *GATE)(HWND, LONG, const void *, const void *);
static GATE gate;
static int failed;

static void Check(const char *name, const WCHAR *path, BOOL expected) {
    char ansi[2048];
    BOOL lossy = FALSE;
    BOOL wide = gate(NULL, 1, path, L"");
    WideCharToMultiByte(CP_ACP, 0, path, -1, ansi, sizeof ansi, NULL, &lossy);
    BOOL narrow = lossy ? expected : gate(NULL, 1, ansi, "");
    BOOL ok = !wide == !expected && !narrow == !expected;
    if (!ok) failed++;
    printf("%s %-22s utf16=%d ansi=%s expected=%d\n", ok ? "ok  " : "FAIL", name, wide, lossy ? "-" : narrow ? "1" : "0", expected);
}

static void Folder(const WCHAR *path) { CreateDirectoryW(path, NULL); }
static void File(const WCHAR *path) {
    HANDLE h = CreateFileW(path, GENERIC_WRITE, 0, NULL, CREATE_ALWAYS, 0, NULL);
    if (h != INVALID_HANDLE_VALUE) CloseHandle(h);
}
static void Allow(const WCHAR *folder) {
    RegSetKeyValueW(HKEY_CURRENT_USER, L"Software\\DocConv\\HwpGate", L"Folder", REG_SZ, folder, (lstrlenW(folder) + 1) * sizeof(WCHAR));
}

int wmain(int argc, WCHAR **argv) {
    if (argc < 3) return 2;
    HMODULE dll = LoadLibraryW(argv[1]);
    gate = dll ? (GATE)(void *)GetProcAddress(dll, "IsAccessiblePath") : NULL;
    if (!gate) { printf("FAIL load %lu\n", GetLastError()); return 1; }

    WCHAR root[1024], job[1024], p[2048];
    lstrcpyW(root, argv[2]);
#define AT(format, ...) (swprintf(p, 2048, format, __VA_ARGS__), p)
    swprintf(job, 1024, L"%ls\\%ls", root, argc > 3 ? argv[3] : L"작업 폴더");
    Folder(job); Folder(AT(L"%ls\\sub", job)); Folder(AT(L"%ls2", job)); Folder(AT(L"%ls\\outside", root));
    File(AT(L"%ls\\in.hwp", job)); File(AT(L"%ls2\\in.hwp", job)); File(AT(L"%ls\\outside\\c.hwp", root));

    Check("no folder set", AT(L"%ls\\in.hwp", job), FALSE);
    Allow(job);
    Check("existing file", AT(L"%ls\\in.hwp", job), TRUE);
    Check("new file", AT(L"%ls\\out.pdf", job), TRUE);
    Check("hangul new file", AT(L"%ls\\결과 1.pdf", job), TRUE);
    Check("sub folder", AT(L"%ls\\sub\\a.hwp", job), TRUE);
    Check("forward slashes", AT(L"%ls/sub/a.hwp", job), TRUE);
    Check("long path prefix", AT(L"\\\\?\\%ls\\in.hwp", job), TRUE);
    Check("dots staying inside", AT(L"%ls\\sub\\..\\in.hwp", job), TRUE);
    Check("dots escaping", AT(L"%ls\\..\\outside\\c.hwp", job), FALSE);
    Check("dots escaping, prefix", AT(L"\\\\?\\%ls\\..\\outside\\c.hwp", job), FALSE);
    Check("slash dots escaping", AT(L"%ls/../outside/c.hwp", job), FALSE);
    Check("sibling", AT(L"%ls2\\in.hwp", job), FALSE);
    Check("sibling new file", AT(L"%ls2\\new.hwp", job), FALSE);
    Check("folder itself", job, FALSE);
    Check("folder with slash", AT(L"%ls\\", job), FALSE);
    Check("sub folder itself", AT(L"%ls\\sub", job), FALSE);
    Check("missing sub folder", AT(L"%ls\\none\\a.hwp", job), FALSE);
    Check("outside", AT(L"%ls\\outside\\c.hwp", root), FALSE);
    Check("hidden stream", AT(L"%ls\\in.hwp:x", job), FALSE);
    Check("relative", L"in.hwp", FALSE);
    Check("drive relative", L"C:in.hwp", FALSE);
    Check("share", L"\\\\server\\share\\a.hwp", FALSE);
    Check("device", L"\\\\.\\C:\\a.hwp", FALSE);
    Check("empty", L"", FALSE);
    if (gate(NULL, 1, NULL, NULL)) { failed++; printf("FAIL null\n"); }

    // 폴더 바로가기로 밖을 가리키는 경우. 권한이 없으면 건너뛴다.
    WCHAR link[2048], outside[2048];
    swprintf(link, 2048, L"%ls\\link", job);
    swprintf(outside, 2048, L"%ls\\outside", root);
    if (GetFileAttributesW(link) != INVALID_FILE_ATTRIBUTES || CreateSymbolicLinkW(link, outside, SYMBOLIC_LINK_FLAG_DIRECTORY))
        Check("link to outside", AT(L"%ls\\link\\c.hwp", job), FALSE);
    else printf("skip link to outside (%lu)\n", GetLastError());

    Allow(AT(L"%ls\\", job));
    Check("root with slash", AT(L"%ls\\in.hwp", job), TRUE);
    Allow(L"C:");
    Check("bad root", AT(L"%ls\\in.hwp", job), FALSE);
    RegDeleteTreeW(HKEY_CURRENT_USER, L"Software\\DocConv\\HwpGate");
    RegDeleteKeyW(HKEY_CURRENT_USER, L"Software\\DocConv\\HwpGate");
    Check("after removal", AT(L"%ls\\in.hwp", job), FALSE);
    printf("failed=%d\n", failed);
    return failed != 0;
}
