// 한글 자동화의 파일 접근 승인 DLL (32비트).
// 한글은 파일을 열고 저장할 때마다 IsAccessiblePath를 불러 묻는다. 여기서는 우리 작업 폴더 안의 파일만 허락한다.
// 폴더는 변환하는 동안에만 HKCU\Software\DocConv\HwpGate 의 Folder 값에 있다. 값이 없거나 하나라도 확실하지 않으면 거절한다.
#define WIN32_LEAN_AND_MEAN
#include <windows.h>

#define MAX_CHARS 4096

static BOOL IsSeparator(WCHAR c) { return c == L'\\' || c == L'/'; }

static BOOL StartsWithDrive(const WCHAR *p) {
    return ((p[0] >= L'A' && p[0] <= L'Z') || (p[0] >= L'a' && p[0] <= L'z')) && p[1] == L':' && IsSeparator(p[2]);
}

// 바로가기 폴더·짧은 이름·.. 을 모두 푼 진짜 경로(\\?\C:\...)
static BOOL FinalPath(const WCHAR *path, WCHAR *result) {
    HANDLE file = CreateFileW(path, 0, FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE, NULL, OPEN_EXISTING, FILE_FLAG_BACKUP_SEMANTICS, NULL);
    if (file == INVALID_HANDLE_VALUE) return FALSE;
    DWORD length = GetFinalPathNameByHandleW(file, result, MAX_CHARS, FILE_NAME_NORMALIZED | VOLUME_NAME_DOS);
    CloseHandle(file);
    return length > 0 && length < MAX_CHARS;
}

// 저장할 파일은 아직 없으므로 폴더만 풀고 이름을 붙인다.
static BOOL ResolveTarget(WCHAR *full, WCHAR *result) {
    DWORD attributes = GetFileAttributesW(full);
    if (attributes != INVALID_FILE_ATTRIBUTES) return !(attributes & FILE_ATTRIBUTE_DIRECTORY) && FinalPath(full, result);
    if (GetLastError() != ERROR_FILE_NOT_FOUND) return FALSE;

    WCHAR *name = full + lstrlenW(full);
    while (name > full && name[-1] != L'\\') name--;
    if (name == full || !*name) return FALSE;
    WCHAR first = name[0];
    name[0] = 0;
    BOOL ok = FinalPath(full, result);
    name[0] = first;
    if (!ok) return FALSE;

    int length = lstrlenW(result);
    if (length + 1 + lstrlenW(name) >= MAX_CHARS) return FALSE;
    if (result[length - 1] != L'\\') result[length++] = L'\\';
    lstrcpyW(result + length, name);
    return TRUE;
}

static BOOL AllowedFolder(WCHAR *result) {
    WCHAR folder[MAX_CHARS];
    DWORD bytes = sizeof(folder);
    if (RegGetValueW(HKEY_CURRENT_USER, L"Software\\DocConv\\HwpGate", L"Folder", RRF_RT_REG_SZ, NULL, folder, &bytes) != ERROR_SUCCESS) return FALSE;
    return StartsWithDrive(folder) && FinalPath(folder, result);
}

static BOOL IsAllowed(const WCHAR *path) {
    WCHAR full[MAX_CHARS], target[MAX_CHARS], folder[MAX_CHARS];
    // \\?\C:\ 는 .. 을 풀지 않으므로 앞을 떼고 보통 경로로 다룬다. 드라이브로 시작하지 않는 것(공유 폴더, 장치)은 모두 거절한다.
    if (path[0] == L'\\' && path[1] == L'\\' && path[2] == L'?' && path[3] == L'\\') path += 4;
    if (!StartsWithDrive(path)) return FALSE;
    for (const WCHAR *c = path + 2; *c; c++)
        if (*c == L':') return FALSE; // 숨은 스트림(a.hwp:x)
    DWORD length = GetFullPathNameW(path, MAX_CHARS, full, NULL);
    if (length == 0 || length >= MAX_CHARS) return FALSE;
    if (!ResolveTarget(full, target) || !AllowedFolder(folder)) return FALSE;

    int size = lstrlenW(folder);
    if (folder[size - 1] == L'\\') size--;
    // 폴더 이름 바로 뒤가 구분자여야 "job"과 "job2"를 가른다.
    return lstrlenW(target) > size + 1 && target[size] == L'\\' && CompareStringOrdinal(target, size, folder, size, TRUE) == CSTR_EQUAL;
}

// 공식 설명에는 문자열이 ANSI인지 유니코드인지 적혀 있지 않아 둘 다 받는다. 경로의 첫 글자는 늘 영문이나 기호라 둘째 바이트로 갈린다.
__declspec(dllexport) BOOL __stdcall IsAccessiblePath(HWND window, LONG id, const void *path, const void *extra) {
    (void)window; (void)id; (void)extra;
    const char *bytes = (const char *)path;
    if (!bytes || !bytes[0]) return FALSE;
    if (bytes[1] == 0) return IsAllowed((const WCHAR *)path);
    WCHAR wide[MAX_CHARS];
    if (!MultiByteToWideChar(CP_ACP, MB_ERR_INVALID_CHARS, bytes, -1, wide, MAX_CHARS)) return FALSE;
    return IsAllowed(wide);
}

BOOL WINAPI DllMain(HINSTANCE module, DWORD reason, LPVOID reserved) {
    (void)reserved;
    if (reason == DLL_PROCESS_ATTACH) DisableThreadLibraryCalls(module);
    return TRUE;
}
