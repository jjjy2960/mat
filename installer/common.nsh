; 두 설치 파일이 함께 쓰는 것: 브라우저 찾기, 경로 → file:/// 주소, 앱 창 바로가기
!include LogicLib.nsh

; 엣지(없으면 크롬) 실행 파일을 찾아 $R9에 넣습니다. 못 찾으면 빈 문자열.
Function FindBrowser
  StrCpy $R9 ""
  SetRegView 64
  ReadRegStr $R9 HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  ${If} $R9 == ""
    ReadRegStr $R9 HKCU "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  ${EndIf}
  SetRegView 32
  ${If} $R9 == ""
    ReadRegStr $R9 HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  ${EndIf}
  SetRegView 64
  ${IfNot} ${FileExists} "$R9"
    StrCpy $R9 ""
  ${EndIf}
  ${If} $R9 == ""
    ${If} ${FileExists} "$PROGRAMFILES32\Microsoft\Edge\Application\msedge.exe"
      StrCpy $R9 "$PROGRAMFILES32\Microsoft\Edge\Application\msedge.exe"
    ${ElseIf} ${FileExists} "$PROGRAMFILES64\Microsoft\Edge\Application\msedge.exe"
      StrCpy $R9 "$PROGRAMFILES64\Microsoft\Edge\Application\msedge.exe"
    ${ElseIf} ${FileExists} "$PROGRAMFILES64\Google\Chrome\Application\chrome.exe"
      StrCpy $R9 "$PROGRAMFILES64\Google\Chrome\Application\chrome.exe"
    ${ElseIf} ${FileExists} "$PROGRAMFILES32\Google\Chrome\Application\chrome.exe"
      StrCpy $R9 "$PROGRAMFILES32\Google\Chrome\Application\chrome.exe"
    ${ElseIf} ${FileExists} "$LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
      StrCpy $R9 "$LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
    ${EndIf}
  ${EndIf}
FunctionEnd

; $0의 윈도 경로를 file:/// 주소로 바꿔 $0에 돌려줍니다 (\ → /, 공백·%·# 은 %인코딩).
Function PathToUrl
  Push $1
  Push $2
  Push $3
  StrCpy $1 ""
  StrCpy $2 0
  loop:
    StrCpy $3 $0 1 $2
    StrCmp $3 "" done
    ${If} $3 == "\"
      StrCpy $3 "/"
    ${ElseIf} $3 == " "
      StrCpy $3 "%20"
    ${ElseIf} $3 == "%"
      StrCpy $3 "%25"
    ${ElseIf} $3 == "#"
      StrCpy $3 "%23"
    ${EndIf}
    StrCpy $1 "$1$3"
    IntOp $2 $2 + 1
    Goto loop
  done:
  StrCpy $0 "file:///$1"
  Pop $3
  Pop $2
  Pop $1
FunctionEnd

; 앱 창 바로가기: LNK, 열 HTML, 전용 프로필 폴더, 아이콘
!macro AppShortcut LNK HTML PROFILE ICON DESC
  StrCpy $0 "${HTML}"
  Call PathToUrl
  CreateShortCut "${LNK}" "$R9" '--app="$0?launcher=1" --user-data-dir="${PROFILE}" --no-first-run --no-default-browser-check' "${ICON}" 0 SW_SHOWNORMAL "" "${DESC}"
!macroend

; 실행 명령 (설치 끝에 바로 열기)
!macro AppRun HTML PROFILE
  StrCpy $0 "${HTML}"
  Call PathToUrl
  Exec '"$R9" --app="$0?launcher=1" --user-data-dir="${PROFILE}" --no-first-run --no-default-browser-check'
!macroend
