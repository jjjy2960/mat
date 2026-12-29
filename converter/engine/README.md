# 엔진과 설치 파일 만들기

`engine/cache`(받은 것), `engine/out`(만든 엔진), `dist/`(설치 파일)는 저장소에 넣지 않는다. 받는 파일의 주소, 판, SHA-256은 `versions.lock`에 고정되어 있고, 값이 다르면 쓰지 않는다.

## 리눅스 (우분투 24.04에서 확인)

```bash
sudo apt install msitools p7zip-full openjdk-21-jdk-headless python3-venv gcc-mingw-w64-i686 xvfb poppler-utils
# .NET SDK 10과 wine 11(WineHQ)도 필요하다. 우분투에 든 wine 9에서는 LibreOffice가 멈춘다.

engine/fetch.sh            # 받기, 약 620MB
engine/build_engine.sh     # engine/out 만들기, 약 1분
tools/build_all.sh         # 시험 → 게시 → DLL 검사 → dist/DocConv-Setup-판.exe
tools/smoke_wine.sh        # 새 Wine에 설치 → 변환 → 제거
tools/smoke_wine.sh --dir 'C:\사용자 폴더\서류 변환'
```

## 윈도우

```powershell
winget install Microsoft.DotNet.SDK.10
winget install Python.Python.3.13      # 글꼴을 합칠 때만 쓴다
# 설치한 뒤 새 창에서
powershell -ExecutionPolicy Bypass -File engine\fetch.ps1
powershell -ExecutionPolicy Bypass -File engine\build_engine.ps1
powershell -ExecutionPolicy Bypass -File tools\build_all.ps1
```

리눅스에서 만든 `engine/out` 폴더를 통째로 복사해 와도 된다. 그러면 파이썬과 `build_engine.ps1`이 필요 없다.

- 관리자 권한, Visual Studio, 7-Zip, 자바는 필요 없다. MSI는 윈도우 기능(msi.dll, setupapi)으로 읽고, 자바는 받은 JDK 안의 jlink로 줄인다. `msiexec /a`는 쓰지 않는다.
- `HwpGate.dll`은 32비트 gcc로 만들어 윈도우 스크립트는 만들지 않는다. 그래서 만든 것(약 14KB)을 `native/HwpGate/bin/`에 넣어 두었다. `HwpGate.c`를 고치면 리눅스에서 `native/HwpGate/build.sh`로 다시 만들어 함께 저장한다. 같은 소스로 만들면 같은 파일이 나온다.
- `.sh`는 리눅스용이다. Git Bash에서는 `.ps1`을 부른다.

### 확인한 것과 아직인 것

| | 상태 |
|---|---|
| 엔진 만들기의 윈도우 코드 (MSI 풀기, jlink.exe, 글꼴, DLL 검사) | Wine 11에서 끝까지 됨. 리눅스에서 만든 것과 LibreOffice·글꼴·qpdf가 같았다 |
| `build_all.ps1` | 리눅스의 PowerShell 7에서 ISCC를 부르기 직전까지 됨 |
| 윈도우의 PowerShell 5.1, 실제 윈도우 | **아직 돌려 보지 않았다** |

### 알려진 한계

설치 폴더 경로에 한글이 있고(예: 사용자 이름이 한글) **윈도우의 시스템 로캘이 한국어가 아니면** 내장 자바가 자기 파일을 찾지 못해 LibreOffice의 HWP 변환(H2Orestart)이 실패한다. 한국어 로캘(코드 페이지 949)에서는 된다. 둘 다 Wine에서 확인했다. 이때도 HWP는 먼저 HwpWorker(rhwp)가 바꾸고, 오피스 문서는 자바를 쓰지 않아 영향이 없다.

## 만드는 도구

순서와 검사는 모두 `tools/PackTool`(C#)에 있고 스크립트는 그것을 부르기만 한다. 시험은 `dotnet test tools/PackTool.Tests`.

| 파일 | 내용 |
|---|---|
| `versions.lock` | 받을 파일. `optional = yes`는 이름을 적어야 받는다 |
| `trim.list` | LibreOffice에서 뺄 것(`-`)과 남길 것(`+`). 마지막에 맞은 줄이 이긴다 |
| `docconv.xcd` | LibreOffice 기본 설정: 매크로 끔, 바깥 그림 막음, 첫 실행 창 없음 |
| (코드) `NetworkOff.cs` | LibreOffice의 부품 목록에서 http 접속 부품을 뺀다. 문서가 무엇을 가리키든 접속할 길이 없다 |
| `fonts/build_fonts.py` | 나뉜 글꼴을 한글 11,172자가 든 글꼴 하나로 합친다. 옛한글 조합은 빠진다 |

rhwp의 명령줄 판(`rhwp.exe`, 76MB)은 넣지 않는다. 같은 엔진이 `DocConv.HwpWorker` 안에 있다. 견주어 볼 때만 `engine/fetch.sh rhwp` 뒤에 엔진을 다시 만들면 `engine/out/rhwp`에 들어간다.

## 설치 폴더

```
%LOCALAPPDATA%\Programs\DocConv
  DocConv.App.exe  DocConv.Cli.exe  DocConv.OfficeWorker.exe  DocConv.HwpWorker.exe  HwpGate.dll  닷넷 파일들
  rhwp\  fonts\            HwpWorker가 쓰는 것
  engine\libreoffice  engine\jre  engine\qpdf  engine\fonts  engine\sources
  licenses\
```

## 판 올리기

1. `versions.lock`의 판, 주소, SHA-256을 바꾼다. 해시는 만든 곳이 발표한 값과 맞춰 본다. `aka.ms`처럼 내용이 바뀌는 주소는 쓰지 않는다.
2. 엔진을 다시 만든다. DLL이 빠지면 여기서 멈춘다.
3. `licenses/THIRD_PARTY.md`의 판과 소스 주소를 고친다.
4. `tools/smoke_wine.sh`를 돌린다.
