; 서가 목록 작성 — 관리자 PC 설치 파일
; %LOCALAPPDATA%\ShelfListAdmin 에
;   admin.html (관리자 도구) + 전용 프로필(profile: 관리자 키·발급 대장·등록한 원본이 여기 저장됨)
;   files\ : 원본, 작업자 노트북 설치 파일, 매뉴얼, 현장 사용 안내
; 새 판: 새 관리자 설치 파일을 다시 실행하면 파일만 바뀌고 키·대장은 그대로.
; makensis -DVER=... -DOUT=... -DSTAGE=<준비 폴더> admin.nsi

Unicode true
Target amd64-unicode
ManifestDPIAware true
SetCompressor /SOLID lzma
RequestExecutionLevel user

!ifndef VER
  !define VER "dev"
!endif
!ifndef OUT
  !define OUT "ShelfListAdmin-setup.exe"
!endif
!ifndef STAGE
  !error "STAGE (준비 폴더)를 주세요: -DSTAGE=..."
!endif
!define APPNAME "서가 목록 관리자 도구"
!define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\ShelfListAdmin"

Name "${APPNAME}"
Caption "${APPNAME} 설치 (${VER})"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\ShelfListAdmin"
BrandingText "${APPNAME} ${VER}"
VIProductVersion "1.0.0.0"
VIAddVersionKey /LANG=1042 "ProductName" "${APPNAME}"
VIAddVersionKey /LANG=1042 "FileDescription" "${APPNAME} 설치"
VIAddVersionKey /LANG=1042 "FileVersion" "${VER}"
VIAddVersionKey /LANG=1042 "ProductVersion" "${VER}"
VIAddVersionKey /LANG=1042 "LegalCopyright" "${APPNAME}"

!include MUI2.nsh
!include "common.nsh"

!define MUI_ICON "admin.ico"
!define MUI_UNICON "admin.ico"
!define MUI_ABORTWARNING

!define MUI_WELCOMEPAGE_TITLE "${APPNAME} 설치"
!define MUI_WELCOMEPAGE_TEXT "관리자 PC 한 대에만 설치합니다.$\r$\n$\r$\n관리자 키를 만들고, 작업자 노트북마다 PC 파일(사용 허가)을 만들어 주는 도구입니다. 작업자 노트북 설치 파일과 매뉴얼도 함께 들어 있습니다.$\r$\n$\r$\n관리자 권한 없이 이 사용자 계정에만 설치됩니다. 인터넷은 필요 없습니다."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "설치를 마쳤습니다"
!define MUI_FINISHPAGE_TEXT "바탕화면의 [${APPNAME}]으로 여세요.$\r$\n$\r$\n• 이 바로가기로만 여세요. 관리자 키와 발급 대장은 이 바로가기 화면에만 있습니다.$\r$\n• 작업자에게 줄 파일은 시작 메뉴의 [배포 파일 폴더 열기]에 있습니다.$\r$\n• 처음이면 관리자 매뉴얼의 순서대로 하세요."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "지금 열기"
!define MUI_FINISHPAGE_RUN_FUNCTION RunApp
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\files"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "배포 파일 폴더 열기"
!define MUI_FINISHPAGE_SHOWREADME_NOTCHECKED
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
FunctionEnd

Function RunApp
  Call FindBrowser
  !insertmacro AppRun "$INSTDIR\admin.html" "$INSTDIR\profile"
FunctionEnd

Section "install"
  SetOutPath "$INSTDIR"
  File "/oname=admin.html" "${STAGE}\admin.html"
  File "admin.ico"
  CreateDirectory "$INSTDIR\profile"
  ; 배포 파일: 판이 바뀌면 옛 판은 지움 (헷갈리지 않게)
  RMDir /r "$INSTDIR\files"
  SetOutPath "$INSTDIR\files"
  File "${STAGE}\files\*.*"
  SetOutPath "$INSTDIR"
  WriteUninstaller "$INSTDIR\uninstall.exe"

  CreateDirectory "$DOCUMENTS\서가목록 관리자 백업"

  Call FindBrowser
  !insertmacro AppShortcut "$DESKTOP\${APPNAME}.lnk" "$INSTDIR\admin.html" "$INSTDIR\profile" "$INSTDIR\admin.ico" "관리자 키·PC 파일 만들기·발급 대장"
  CreateDirectory "$SMPROGRAMS\${APPNAME}"
  !insertmacro AppShortcut "$SMPROGRAMS\${APPNAME}\${APPNAME}.lnk" "$INSTDIR\admin.html" "$INSTDIR\profile" "$INSTDIR\admin.ico" "관리자 키·PC 파일 만들기·발급 대장"
  CreateShortCut "$SMPROGRAMS\${APPNAME}\배포 파일 폴더 열기.lnk" "$INSTDIR\files"
  CreateShortCut "$SMPROGRAMS\${APPNAME}\관리자 매뉴얼.lnk" "$INSTDIR\files\관리자_매뉴얼.pdf"
  CreateShortCut "$SMPROGRAMS\${APPNAME}\백업 폴더 열기 (키·대장).lnk" "$DOCUMENTS\서가목록 관리자 백업"
  CreateShortCut "$SMPROGRAMS\${APPNAME}\${APPNAME} 제거.lnk" "$INSTDIR\uninstall.exe"

  WriteRegStr HKCU "${REGKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\admin.ico"
  WriteRegStr HKCU "${REGKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'
  WriteRegDWORD HKCU "${REGKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${REGKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\${APPNAME}.lnk"
  RMDir /r "$SMPROGRAMS\${APPNAME}"
  Delete "$INSTDIR\admin.html"
  Delete "$INSTDIR\admin.ico"
  RMDir /r "$INSTDIR\files"
  DeleteRegKey HKCU "${REGKEY}"
  MessageBox MB_YESNO|MB_DEFBUTTON2|MB_ICONEXCLAMATION "관리자 키·발급 대장·등록한 원본도 이 PC에서 지울까요?$\r$\n$\r$\n키 파일(.slrkey)과 대장(.json)을 USB 두 곳에 백업하지 않았다면 반드시 [아니요]를 누르세요. 키를 잃으면 작업자 허가를 연장할 수 없습니다." /SD IDNO IDNO keep
    MessageBox MB_YESNO|MB_DEFBUTTON2|MB_ICONSTOP "정말 지울까요? 되돌릴 수 없습니다." /SD IDNO IDNO keep
    RMDir /r "$INSTDIR\profile"
  keep:
  Delete "$INSTDIR\uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd
