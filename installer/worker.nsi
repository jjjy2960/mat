; 서가 목록 작성 — 작업자 노트북 설치 파일 (모든 노트북에 같은 파일)
; 설치할 때 관리자가 만들어 준 이 노트북용 PC 파일(.html)을 고르면
;   %LOCALAPPDATA%\ShelfList\program\app.html 로 복사하고
;   엣지 앱 창 + 전용 프로필(ShelfList\profile) 바로가기를 만듭니다.
; 연장·새 판: 새 PC 파일을 받아 [PC 파일 바꾸기]로 다시 실행하면 프로그램만 바뀌고 자료는 그대로.
; 조용히 설치(시험용): 설치파일.exe /S /PCFILE=D:\서가목록작성_A_김등록.html
; makensis -DVER=2026-12-08-7 -DOUT=...exe worker.nsi

Unicode true
Target amd64-unicode
ManifestDPIAware true
SetCompressor /SOLID lzma
RequestExecutionLevel user

!ifndef VER
  !define VER "dev"
!endif
!ifndef OUT
  !define OUT "ShelfList-setup.exe"
!endif
!define APPNAME "서가 목록 작성"
!define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\ShelfList"

Name "${APPNAME}"
Caption "${APPNAME} 설치 (${VER})"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\ShelfList"
BrandingText "${APPNAME} ${VER}"
VIProductVersion "1.0.0.0"
VIAddVersionKey /LANG=1042 "ProductName" "${APPNAME}"
VIAddVersionKey /LANG=1042 "FileDescription" "${APPNAME} 설치"
VIAddVersionKey /LANG=1042 "FileVersion" "${VER}"
VIAddVersionKey /LANG=1042 "ProductVersion" "${VER}"
VIAddVersionKey /LANG=1042 "LegalCopyright" "${APPNAME}"

!include MUI2.nsh
!include nsDialogs.nsh
!include FileFunc.nsh
!include "common.nsh"

!define MUI_ICON "app.ico"
!define MUI_UNICON "app.ico"
!define MUI_ABORTWARNING

Var PcFile
Var PcInfo
Var Existing
Var hPath
Var hInfo

!define MUI_WELCOMEPAGE_TITLE "${APPNAME} 설치"
!define MUI_WELCOMEPAGE_TEXT "서가에서 기록물 철 목록을 입력하는 프로그램을 이 노트북에 설치합니다.$\r$\n$\r$\n준비물: 관리자에게 받은 이 노트북용 PC 파일 (예: 서가목록작성_A_김등록.html)$\r$\n$\r$\n관리자 권한 없이 이 사용자 계정에만 설치됩니다. 인터넷은 필요 없습니다."
!insertmacro MUI_PAGE_WELCOME
Page custom PcPage PcPageLeave
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "설치를 마쳤습니다"
!define MUI_FINISHPAGE_TEXT "바탕화면의 [${APPNAME}]으로 여세요.$\r$\n$\r$\n• 이 바로가기로만 여세요. HTML 파일을 직접 열면 입력한 자료가 보이지 않습니다.$\r$\n• 하루 일을 마치면 [시작] 탭에서 작업 파일을 USB에 저장하세요.$\r$\n• 허가 연장이나 새 판은 관리자에게 새 PC 파일을 받아 시작 메뉴의 [PC 파일 바꾸기]로 넣습니다."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "지금 열기"
!define MUI_FINISHPAGE_RUN_FUNCTION RunApp
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "Korean"

Function .onInit
  StrCpy $PcFile ""
  StrCpy $PcInfo ""
  StrCpy $Existing ""
  ${If} ${FileExists} "$INSTDIR\program\app.html"
    StrCpy $Existing "1"
  ${EndIf}
  Call FindBrowser
  ${If} $R9 == ""
    MessageBox MB_ICONSTOP "마이크로소프트 엣지(또는 크롬)를 찾지 못했습니다.$\r$\n엣지가 설치된 PC에서 다시 실행하세요." /SD IDOK
    Abort
  ${EndIf}
  ; 단독판이 이미 있으면: 바로가기 이름이 같아 서로 덮으므로 알림
  ReadRegStr $0 HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ShelfListSolo" "InstallLocation"
  ${If} $0 != ""
    MessageBox MB_YESNO|MB_DEFBUTTON2|MB_ICONEXCLAMATION "이 PC에는 단독판이 이미 설치되어 있습니다.$\r$\n작업자용을 설치하면 바탕화면 [${APPNAME}] 바로가기가 작업자용으로 바뀝니다(단독판 자료는 그대로 남지만 그 바로가기로는 열 수 없게 됨).$\r$\n$\r$\n그래도 설치할까요?" /SD IDYES IDYES +2
    Abort
  ${EndIf}
  ${GetParameters} $0
  ClearErrors
  ${GetOptions} $0 "/PCFILE=" $1
  ${IfNot} ${Errors}
    StrCpy $PcFile $1
  ${EndIf}
  ${If} ${Silent}
    ${If} $PcFile == ""
    ${AndIf} $Existing == ""
      Abort
    ${EndIf}
    ${If} $PcFile != ""
      Call CheckPcFile
      Pop $0
      ${If} $0 != "ok"
        SetErrorLevel 2
        Abort
      ${EndIf}
    ${EndIf}
  ${EndIf}
FunctionEnd

; $PcFile 검사 → 스택에 ok / 안내 문장. $PcInfo에 '자리 A · 김등록 · 2027-02-08까지'
Function CheckPcFile
  StrCpy $PcInfo ""
  ${IfNot} ${FileExists} "$PcFile"
    Push "파일을 찾을 수 없습니다."
    Return
  ${EndIf}
  ${GetFileExt} "$PcFile" $0
  ${If} $0 != "html"
  ${AndIf} $0 != "htm"
    Push "HTML 파일(.html)을 고르세요."
    Return
  ${EndIf}
  InitPluginsDir
  File "/oname=$PLUGINSDIR\pcfile.ps1" "pcfile.ps1"
  Delete "$PLUGINSDIR\pcinfo.txt"
  nsExec::Exec 'powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "$PLUGINSDIR\pcfile.ps1" "$PcFile" "$PLUGINSDIR\pcinfo.txt"'
  Pop $0
  ${If} $0 == "3"
    Push "관리자 도구에 등록하는 원본입니다 (허가가 들어 있지 않음).$\r$\n관리자에게 이 노트북용 PC 파일을 받으세요."
    Return
  ${ElseIf} $0 == "4"
    Push "서가 목록 작성 PC 파일이 아닙니다. 파일을 다시 확인하세요."
    Return
  ${ElseIf} $0 == "0"
    ClearErrors
    FileOpen $1 "$PLUGINSDIR\pcinfo.txt" r
    ${IfNot} ${Errors}
      FileReadUTF16LE $1 $2
      FileClose $1
      ; 자리|이름|끝나는 날
      StrCpy $3 ""
      StrCpy $4 0
      StrCpy $5 ""
      StrCpy $6 ""
      StrCpy $7 ""
      StrCpy $8 0
      split:
        StrCpy $3 $2 1 $4
        StrCmp $3 "" splitDone
        ${If} $3 == "|"
          IntOp $8 $8 + 1
        ${ElseIf} $8 == 0
          StrCpy $5 "$5$3"
        ${ElseIf} $8 == 1
          StrCpy $6 "$6$3"
        ${Else}
          StrCpy $7 "$7$3"
        ${EndIf}
        IntOp $4 $4 + 1
        Goto split
      splitDone:
      ${If} $5 != ""
        StrCpy $PcInfo "자리 $5 · $6 · $7까지 쓸 수 있는 PC 파일입니다."
      ${EndIf}
    ${EndIf}
  ${EndIf}
  ; 그 밖의 끝 코드(파워셸을 못 씀 등)는 검사를 건너뜀: 프로그램이 열릴 때 허가를 다시 확인함
  Push "ok"
FunctionEnd

Function PcPage
  ${If} $Existing == "1"
    !insertmacro MUI_HEADER_TEXT "PC 파일 바꾸기" "이미 설치되어 있습니다. 새로 받은 PC 파일을 고르면 프로그램만 바뀌고 입력한 자료는 그대로입니다."
  ${Else}
    !insertmacro MUI_HEADER_TEXT "이 노트북용 PC 파일 고르기" "관리자에게 받은 .html 파일을 고르세요 (USB 등)."
  ${EndIf}
  nsDialogs::Create 1018
  Pop $0
  ${NSD_CreateLabel} 0 0 100% 36u "PC 파일은 노트북마다 다릅니다. 다른 노트북의 파일을 넣으면 그 노트북과 같은 자리로 쓰게 되어, 작업 파일을 합칠 때 거절됩니다.$\r$\n파일 이름 예: 서가목록작성_A_김등록.html"
  Pop $0
  ${NSD_CreateText} 0 44u 76% 13u "$PcFile"
  Pop $hPath
  ${NSD_CreateBrowseButton} 78% 43u 22% 15u "찾아보기..."
  Pop $0
  ${NSD_OnClick} $0 PcBrowse
  ${NSD_CreateLabel} 0 66u 100% 60u ""
  Pop $hInfo
  ${If} $Existing == "1"
    ${NSD_SetText} $hInfo "비워 두고 [다음]을 누르면 지금 PC 파일을 그대로 두고 바로가기만 다시 만듭니다."
  ${EndIf}
  ${If} $PcInfo != ""
    ${NSD_SetText} $hInfo "$PcInfo"
  ${EndIf}
  nsDialogs::Show
FunctionEnd

Function PcBrowse
  nsDialogs::SelectFileDialog open "$PcFile" "PC 파일 (*.html)|*.html;*.htm|모든 파일|*.*"
  Pop $0
  ${If} $0 != ""
    StrCpy $PcFile $0
    ${NSD_SetText} $hPath $0
    Call CheckPcFile
    Pop $1
    ${If} $1 == "ok"
      ${If} $PcInfo == ""
        ${NSD_SetText} $hInfo "고른 파일: $0"
      ${Else}
        ${NSD_SetText} $hInfo "$PcInfo"
      ${EndIf}
    ${Else}
      ${NSD_SetText} $hInfo "$1"
    ${EndIf}
  ${EndIf}
FunctionEnd

Function PcPageLeave
  ${NSD_GetText} $hPath $PcFile
  ${If} $PcFile == ""
    ${If} $Existing == "1"
      Return
    ${EndIf}
    MessageBox MB_ICONEXCLAMATION "PC 파일을 고르세요."
    Abort
  ${EndIf}
  Call CheckPcFile
  Pop $0
  ${If} $0 != "ok"
    MessageBox MB_ICONEXCLAMATION "$0"
    Abort
  ${EndIf}
FunctionEnd

Function RunApp
  Call FindBrowser
  !insertmacro AppRun "$INSTDIR\program\app.html" "$INSTDIR\profile"
FunctionEnd

Section "install"
  SetOutPath "$INSTDIR"
  CreateDirectory "$INSTDIR\program"
  CreateDirectory "$INSTDIR\profile"
  ${If} $PcFile != ""
    ; 앞 PC 파일은 하나만 남겨 둠 (잘못 넣었을 때 되돌리기용)
    ${If} ${FileExists} "$INSTDIR\program\app.html"
      Delete "$INSTDIR\program\app.prev.html"
      Rename "$INSTDIR\program\app.html" "$INSTDIR\program\app.prev.html"
    ${EndIf}
    ClearErrors
    CopyFiles /SILENT "$PcFile" "$INSTDIR\program\app.html"
    ${If} ${Errors}
      MessageBox MB_ICONSTOP "PC 파일을 복사하지 못했습니다: $PcFile" /SD IDOK
      ${If} ${FileExists} "$INSTDIR\program\app.prev.html"
        Rename "$INSTDIR\program\app.prev.html" "$INSTDIR\program\app.html"
      ${EndIf}
      Abort
    ${EndIf}
  ${EndIf}
  File "app.ico"
  ; [PC 파일 바꾸기]용으로 이 설치 파일을 남겨 둠
  ${If} "$EXEPATH" != "$INSTDIR\setup.exe"
    CopyFiles /SILENT "$EXEPATH" "$INSTDIR\setup.exe"
  ${EndIf}
  WriteUninstaller "$INSTDIR\uninstall.exe"

  ; 작업 파일을 둘 곳 (문서 폴더)
  CreateDirectory "$DOCUMENTS\서가목록작성 작업파일"

  Call FindBrowser
  !insertmacro AppShortcut "$DESKTOP\${APPNAME}.lnk" "$INSTDIR\program\app.html" "$INSTDIR\profile" "$INSTDIR\app.ico" "서가 기록물 목록 입력"
  CreateDirectory "$SMPROGRAMS\${APPNAME}"
  !insertmacro AppShortcut "$SMPROGRAMS\${APPNAME}\${APPNAME}.lnk" "$INSTDIR\program\app.html" "$INSTDIR\profile" "$INSTDIR\app.ico" "서가 기록물 목록 입력"
  CreateShortCut "$SMPROGRAMS\${APPNAME}\PC 파일 바꾸기 (연장·새 판).lnk" "$INSTDIR\setup.exe" "" "$INSTDIR\app.ico" 0
  CreateShortCut "$SMPROGRAMS\${APPNAME}\작업 파일 폴더 열기.lnk" "$DOCUMENTS\서가목록작성 작업파일"
  CreateShortCut "$SMPROGRAMS\${APPNAME}\${APPNAME} 제거.lnk" "$INSTDIR\uninstall.exe"

  WriteRegStr HKCU "${REGKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\app.ico"
  WriteRegStr HKCU "${REGKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'
  WriteRegDWORD HKCU "${REGKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${REGKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  ; 바탕화면 바로가기는 단독판(이름이 같음)이 없을 때만 지움
  ReadRegStr $0 HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\ShelfListSolo" "InstallLocation"
  ${If} $0 == ""
    Delete "$DESKTOP\${APPNAME}.lnk"
  ${EndIf}
  RMDir /r "$SMPROGRAMS\${APPNAME}"
  RMDir /r "$INSTDIR\program"
  Delete "$INSTDIR\app.ico"
  Delete "$INSTDIR\setup.exe"
  DeleteRegKey HKCU "${REGKEY}"
  ; 입력한 자료(전용 프로필)는 묻고 지움. 기본은 남김.
  MessageBox MB_YESNO|MB_DEFBUTTON2|MB_ICONEXCLAMATION "이 노트북에 입력한 자료도 지울까요?$\r$\n$\r$\n작업 파일을 USB에 저장하지 않았다면 [아니요]를 누르세요.$\r$\n[아니요]를 누르면 자료를 남겨 두고, 다시 설치하면 그대로 이어서 씁니다." /SD IDNO IDNO keep
    RMDir /r "$INSTDIR\profile"
  keep:
  Delete "$INSTDIR\uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd
