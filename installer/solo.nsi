; 서가 목록 작성 — 단독판 설치 파일 (관리자·사용 허가 없이 혼자 쓰는 설치판)
; 프로그램(허가가 없는 원본)이 설치 파일 안에 들어 있어, 실행하면 바로 설치됩니다.
;   %LOCALAPPDATA%\ShelfListSolo\program\app.html  + 엣지 앱 창·전용 프로필(ShelfListSolo\profile) 바로가기
; 새 판: 새 단독판 설치 파일을 다시 실행하면 프로그램만 바뀌고 자료는 그대로.
; 작업 파일: 단독판끼리는 합쳐짐. 관리자 허가판(작업자 노트북)은 서명 없는 작업 파일을 받지 않음.
; 조용히 설치(시험용): 설치파일.exe /S
; makensis -DVER=... -DOUT=... -DAPP=<원본 html> solo.nsi

Unicode true
Target amd64-unicode
ManifestDPIAware true
SetCompressor /SOLID lzma
RequestExecutionLevel user

!ifndef VER
  !define VER "dev"
!endif
!ifndef OUT
  !define OUT "ShelfListSolo-setup.exe"
!endif
!ifndef APP
  !error "APP (원본 서가목록작성.html 경로)를 주세요: -DAPP=..."
!endif
!define APPNAME "서가 목록 작성"
!define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\ShelfListSolo"
!define WORKERKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\ShelfList"

Name "${APPNAME}"
Caption "${APPNAME} 설치 (단독판 ${VER})"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\ShelfListSolo"
BrandingText "${APPNAME} 단독판 ${VER}"
VIProductVersion "1.0.0.0"
VIAddVersionKey /LANG=1042 "ProductName" "${APPNAME} (단독판)"
VIAddVersionKey /LANG=1042 "FileDescription" "${APPNAME} 단독판 설치"
VIAddVersionKey /LANG=1042 "FileVersion" "${VER}"
VIAddVersionKey /LANG=1042 "ProductVersion" "${VER}"
VIAddVersionKey /LANG=1042 "LegalCopyright" "${APPNAME}"

!include MUI2.nsh
!include "common.nsh"

!define MUI_ICON "app.ico"
!define MUI_UNICON "app.ico"
!define MUI_ABORTWARNING

!define MUI_WELCOMEPAGE_TITLE "${APPNAME} 설치 (단독판)"
!define MUI_WELCOMEPAGE_TEXT "서가에서 기록물 철 목록을 입력하는 프로그램을 이 PC에 설치합니다.$\r$\n$\r$\n단독판은 관리자나 사용 허가 파일 없이 바로 씁니다. 준비물이 없습니다.$\r$\n$\r$\n관리자 권한 없이 이 사용자 계정에만 설치됩니다. 인터넷은 필요 없습니다.$\r$\n이미 설치되어 있으면 새 판으로 바뀌고, 입력한 자료는 그대로입니다."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "설치를 마쳤습니다"
!define MUI_FINISHPAGE_TEXT "바탕화면의 [${APPNAME}]으로 여세요.$\r$\n$\r$\n• 이 바로가기로만 여세요. HTML 파일을 직접 열면 입력한 자료가 보이지 않습니다.$\r$\n• 하루 일을 마치면 [시작] 탭에서 작업 파일을 USB에 저장하세요.$\r$\n• 새 판은 새 단독판 설치 파일을 다시 실행하면 됩니다(자료 그대로)."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "지금 열기"
!define MUI_FINISHPAGE_RUN_FUNCTION RunApp
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "Korean"

Function .onInit
  Call FindBrowser
  ${If} $R9 == ""
    MessageBox MB_ICONSTOP "마이크로소프트 엣지(또는 크롬)를 찾지 못했습니다.$\r$\n엣지가 설치된 PC에서 다시 실행하세요." /SD IDOK
    Abort
  ${EndIf}
  ; 관리자 허가판(작업자용)이 이미 있으면: 바로가기 이름이 같아 서로 덮으므로 알림
  ReadRegStr $0 HKCU "${WORKERKEY}" "InstallLocation"
  ${If} $0 != ""
    MessageBox MB_YESNO|MB_DEFBUTTON2|MB_ICONEXCLAMATION "이 PC에는 관리자 허가판(작업자용)이 이미 설치되어 있습니다.$\r$\n단독판을 설치하면 바탕화면 [${APPNAME}] 바로가기가 단독판으로 바뀝니다(작업자용 자료는 그대로 남지만 그 바로가기로는 열 수 없게 됨).$\r$\n$\r$\n그래도 설치할까요?" /SD IDNO IDYES +2
    Abort
  ${EndIf}
FunctionEnd

Function RunApp
  Call FindBrowser
  !insertmacro AppRun "$INSTDIR\program\app.html" "$INSTDIR\profile"
FunctionEnd

Section "install"
  SetOutPath "$INSTDIR\program"
  File "/oname=app.html" "${APP}"
  SetOutPath "$INSTDIR"
  File "app.ico"
  CreateDirectory "$INSTDIR\profile"
  WriteUninstaller "$INSTDIR\uninstall.exe"
  CreateDirectory "$DOCUMENTS\서가목록작성 작업파일"

  Call FindBrowser
  !insertmacro AppShortcut "$DESKTOP\${APPNAME}.lnk" "$INSTDIR\program\app.html" "$INSTDIR\profile" "$INSTDIR\app.ico" "서가 기록물 목록 입력 (단독판)"
  CreateDirectory "$SMPROGRAMS\${APPNAME} (단독판)"
  !insertmacro AppShortcut "$SMPROGRAMS\${APPNAME} (단독판)\${APPNAME}.lnk" "$INSTDIR\program\app.html" "$INSTDIR\profile" "$INSTDIR\app.ico" "서가 기록물 목록 입력 (단독판)"
  CreateShortCut "$SMPROGRAMS\${APPNAME} (단독판)\작업 파일 폴더 열기.lnk" "$DOCUMENTS\서가목록작성 작업파일"
  CreateShortCut "$SMPROGRAMS\${APPNAME} (단독판)\${APPNAME} 단독판 제거.lnk" "$INSTDIR\uninstall.exe"

  WriteRegStr HKCU "${REGKEY}" "DisplayName" "${APPNAME} (단독판)"
  WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\app.ico"
  WriteRegStr HKCU "${REGKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'
  WriteRegDWORD HKCU "${REGKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${REGKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  ; 바탕화면 바로가기는 작업자용(이름이 같음)이 없을 때만 지움
  ReadRegStr $0 HKCU "${WORKERKEY}" "InstallLocation"
  ${If} $0 == ""
    Delete "$DESKTOP\${APPNAME}.lnk"
  ${EndIf}
  RMDir /r "$SMPROGRAMS\${APPNAME} (단독판)"
  RMDir /r "$INSTDIR\program"
  Delete "$INSTDIR\app.ico"
  DeleteRegKey HKCU "${REGKEY}"
  MessageBox MB_YESNO|MB_DEFBUTTON2|MB_ICONEXCLAMATION "이 PC에 입력한 자료도 지울까요?$\r$\n$\r$\n작업 파일을 USB에 저장하지 않았다면 [아니요]를 누르세요.$\r$\n[아니요]를 누르면 자료를 남겨 두고, 다시 설치하면 그대로 이어서 씁니다." /SD IDNO IDNO keep
    RMDir /r "$INSTDIR\profile"
  keep:
  Delete "$INSTDIR\uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd
