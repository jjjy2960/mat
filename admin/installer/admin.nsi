; 서가조사 관리자 — 설치 파일 (tools/build_package.js가 부른다)
;   %LOCALAPPDATA%\ShelfAdmin\program\ 에만 푼다. 관리자 권한은 쓰지 않는다.
;   자료(data-*, current.json, backup.json, log)는 같은 ShelfAdmin 폴더에 있다. 설치는 손대지 않는다.
;   새 판은 program.new에 모두 푼 뒤 이름을 바꾼다. 중간에 끊겨도 옛 파일과 섞이지 않는다.
; 조용히 설치·제거: /S (제거 때 자료는 남긴다)
; 종료 코드: 0 됨, 3 켜져 있는 프로그램을 끝내지 못함(아무것도 안 바꿈), 4 파일을 풀지 못함, 5 설치했으나 node.exe가 실행되지 않음,
;            6 제거했으나 지우지 못한 것이 있음

Unicode true
Target amd64-unicode
ManifestDPIAware true
SetCompressor /SOLID lzma
RequestExecutionLevel user
AllowSkipFiles off

!ifndef VER | OUT | STAGE | SIZE_KB
  !error "npm run admin:package로 만드세요 (VER, OUT, STAGE, SIZE_KB가 필요합니다)"
!endif
!define APPNAME "서가조사 관리자"
!define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\ShelfAdmin"
!define NODEARGS '--disable-warning=ExperimentalWarning "$INSTDIR\program\launcher\launcher.js"'
!define TRIAL "시험판입니다. 이 PC에서 프로그램이 켜지는지만 확인합니다. 실제 조사 파일은 넣지 마세요."

Name "${APPNAME}"
Caption "${APPNAME} 설치 (${VER})"
UninstallCaption "${APPNAME} 제거"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\ShelfAdmin"
BrandingText "${APPNAME} ${VER}"
VIProductVersion "${VER}.0"
VIAddVersionKey /LANG=1042 "ProductName" "${APPNAME}"
VIAddVersionKey /LANG=1042 "FileDescription" "${APPNAME} 설치"
VIAddVersionKey /LANG=1042 "FileVersion" "${VER}"
VIAddVersionKey /LANG=1042 "ProductVersion" "${VER}"
VIAddVersionKey /LANG=1042 "LegalCopyright" "${APPNAME}"

!include MUI2.nsh
!include LogicLib.nsh

!define MUI_ICON "..\..\installer\app.ico"
!define MUI_UNICON "..\..\installer\app.ico"
!define MUI_ABORTWARNING

!define MUI_WELCOMEPAGE_TITLE "${APPNAME} 설치"
!define MUI_WELCOMEPAGE_TEXT "${TRIAL}$\r$\n$\r$\n관리자 권한 없이 이 사용자 계정에만 설치됩니다. 인터넷은 필요 없습니다.$\r$\n이미 설치되어 있으면 켜져 있는 프로그램을 끝낸 뒤 새 판으로 바꿉니다. 보관한 자료는 그대로입니다."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "설치를 마쳤습니다"
!define MUI_FINISHPAGE_TEXT_LARGE
!define MUI_FINISHPAGE_TEXT "${TRIAL}$\r$\n$\r$\n바탕화면의 [${APPNAME}]로 여세요.$\r$\n$\r$\n열리지 않으면 시작 메뉴의 [${APPNAME}] → [검은 창으로 열기]를 눌러 보세요."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "지금 열기"
!define MUI_FINISHPAGE_RUN_FUNCTION RunApp
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!define MUI_INSTFILESPAGE_ABORTHEADER_TEXT "지우지 못한 것이 있습니다"
!define MUI_INSTFILESPAGE_ABORTHEADER_SUBTEXT "제거가 끝나지 않았습니다."
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "Korean"

!macro Fail CODE TEXT
  MessageBox MB_ICONSTOP|MB_OK "${TEXT}" /SD IDOK
  SetErrorLevel ${CODE}
  Quit
!macroend

; 이미 깔린 실행기로 서버를 끝낸다. $0이 3이면 켜져 있는데 끝내지 못한 것이다. 아니면 파일을 바꿔도 된다.
; 0도 3도 아니면 깔린 것이 고장 나 켜져 있는지 모르는 것이다(백신이 파일을 지움). 고장 난 것을 고치거나 지울 수 있어야
; 하므로 멈추지 않고, 가져온 성한 실행기를 임시 폴더에 풀어 다시 묻는다. 그래도 모르면 쓰는 중일 때 아래의 이름 바꾸기가 막힌다.
; node.exe는 깔린 것을 쓴다. 그것이 없거나 실행되지 않으면 그것으로 켠 서버도 없다
!macro StopServer
  StrCpy $0 0
  ${If} ${FileExists} "$INSTDIR\program\node.exe"
    DetailPrint "켜져 있으면 끝내는 중입니다. 60초까지 기다립니다."
    !insertmacro AskStop "$INSTDIR\program"
    ${If} $0 != 0
    ${AndIf} $0 != 3
      InitPluginsDir
      SetOutPath "$PLUGINSDIR\stop"
      File /r /x node.exe "${STAGE}\*.*"
      SetOutPath "$INSTDIR"
      !insertmacro AskStop "$PLUGINSDIR\stop"
    ${EndIf}
  ${EndIf}
!macroend

; FOLDER의 실행기에게 끝내 달라고 한다. $0은 종료 코드, node.exe가 실행되지 않으면 -1
!macro AskStop FOLDER
  ClearErrors
  ExecWait '"$INSTDIR\program\node.exe" --disable-warning=ExperimentalWarning "${FOLDER}\launcher\launcher.js" --stop' $0
  ${If} ${Errors}
    StrCpy $0 -1
  ${EndIf}
!macroend

; 폴더 이름 바꾸기. 막 끝난 프로그램이나 백신이 잡고 있을 수 있어 10초까지 다시 해 본다. 되면 $2가 1
!macro MoveFolder FROM TO
  StrCpy $2 0
  ${For} $1 1 40
    ClearErrors
    Rename "$INSTDIR\${FROM}" "$INSTDIR\${TO}"
    ${IfNot} ${Errors}
      StrCpy $2 1
      ${ExitFor}
    ${EndIf}
    Sleep 250
  ${Next}
!macroend

; 지운 뒤에도 남아 있으면 $R9에 사람이 알아볼 이름을 더한다
!macro CheckGone PATH LABEL
  ${If} ${FileExists} "${PATH}"
    StrCpy $R9 "$R9$\r$\n- ${LABEL}"
  ${EndIf}
!macroend

; 자리는 늘 여기다. /D= 로 바꿀 수 없다
Function .onInit
  StrCpy $INSTDIR "$LOCALAPPDATA\ShelfAdmin"
FunctionEnd

Function un.onInit
  StrCpy $INSTDIR "$LOCALAPPDATA\ShelfAdmin"
FunctionEnd

Function RunApp
  ExecShell "open" "$INSTDIR\program\node.exe" '${NODEARGS}' SW_SHOWMINIMIZED
FunctionEnd

Section "install"
  SetOutPath "$INSTDIR"
  ; 지난번에 이름을 바꾸다 끊겼으면 옛 프로그램부터 되돌린다
  ${IfNot} ${FileExists} "$INSTDIR\program\*.*"
  ${AndIf} ${FileExists} "$INSTDIR\program.old\*.*"
    Rename "$INSTDIR\program.old" "$INSTDIR\program"
  ${EndIf}

  !insertmacro StopServer
  ${If} $0 == 3
    !insertmacro Fail 3 "프로그램을 끝낸 뒤 다시 해 주세요.$\r$\n$\r$\n바뀐 것은 없습니다. 시작 메뉴의 [프로그램 끝내기]가 되지 않으면 PC를 다시 켠 뒤 해 주세요."
  ${EndIf}

  ; program이 없는데 program.old가 있으면 위에서 되돌리지 못한 것이다. 하나뿐인 옛 프로그램이므로 새것을 놓은 뒤에 지운다
  ${If} ${FileExists} "$INSTDIR\program\*.*"
    RMDir /r "$INSTDIR\program.old"
  ${EndIf}
  RMDir /r "$INSTDIR\program.new"
  SetOutPath "$INSTDIR\program.new"
  ClearErrors
  File /r "${STAGE}\*.*"
  WriteUninstaller "$INSTDIR\program.new\uninstall.exe"
  StrCpy $2 1
  ${If} ${Errors}
  ${OrIfNot} ${FileExists} "$INSTDIR\program.new\node.exe"
  ${OrIfNot} ${FileExists} "$INSTDIR\program.new\launcher\launcher.js"
  ${OrIfNot} ${FileExists} "$INSTDIR\program.new\uninstall.exe"
    StrCpy $2 0
  ${EndIf}
  SetOutPath "$INSTDIR" ; 여기를 떠나야 폴더 이름을 바꿀 수 있다
  ${If} $2 == 0
    RMDir /r "$INSTDIR\program.new"
    !insertmacro Fail 4 "파일을 모두 풀지 못했습니다. 디스크가 가득 찼거나 백신이 파일을 지웠을 수 있습니다.$\r$\n$\r$\n전에 설치한 프로그램이 있으면 그대로 남아 있습니다. 백신이 띄운 글이 있으면 적어 주세요."
  ${EndIf}

  ${If} ${FileExists} "$INSTDIR\program\*.*"
    !insertmacro MoveFolder "program" "program.old"
    ${If} $2 == 0
      RMDir /r "$INSTDIR\program.new"
      !insertmacro Fail 3 "프로그램을 끝낸 뒤 다시 해 주세요.$\r$\n$\r$\n프로그램 파일이 아직 쓰이고 있어 바꾸지 않았습니다. 검은 창이 열려 있으면 닫고, 그래도 안 되면 PC를 다시 켠 뒤 해 주세요."
    ${EndIf}
  ${EndIf}
  !insertmacro MoveFolder "program.new" "program"
  ${If} $2 == 0
    RMDir /r "$INSTDIR\program.new"
    ${If} ${FileExists} "$INSTDIR\program.old\*.*"
      !insertmacro MoveFolder "program.old" "program"
      ${If} $2 == 0
        !insertmacro Fail 4 "프로그램 폴더를 제자리에 놓지 못했습니다. 백신이 막았을 수 있습니다.$\r$\n$\r$\n전에 설치한 프로그램도 되돌리지 못해 지금은 열리지 않습니다. PC를 다시 켠 뒤 이 설치 파일을 한 번 더 실행해 주세요. 백신이 띄운 글이 있으면 적어 주세요."
      ${EndIf}
    ${EndIf}
    !insertmacro Fail 4 "프로그램 폴더를 제자리에 놓지 못했습니다. 백신이 막았을 수 있습니다.$\r$\n$\r$\n전에 설치한 프로그램이 있으면 그대로 되돌렸습니다. 백신이 띄운 글이 있으면 적어 주세요."
  ${EndIf}
  RMDir /r "$INSTDIR\program.old"

  CreateShortCut "$DESKTOP\${APPNAME}.lnk" "$INSTDIR\program\node.exe" '${NODEARGS}' "$INSTDIR\program\app.ico" 0 SW_SHOWMINIMIZED "" "${APPNAME} 열기"
  CreateDirectory "$SMPROGRAMS\${APPNAME}"
  CreateShortCut "$SMPROGRAMS\${APPNAME}\${APPNAME}.lnk" "$INSTDIR\program\node.exe" '${NODEARGS}' "$INSTDIR\program\app.ico" 0 SW_SHOWMINIMIZED "" "${APPNAME} 열기"
  CreateShortCut "$SMPROGRAMS\${APPNAME}\프로그램 끝내기.lnk" "$INSTDIR\program\node.exe" '${NODEARGS} --stop --pause' "$INSTDIR\program\app.ico" 0 SW_SHOWNORMAL "" "켜져 있는 프로그램을 끕니다"
  CreateShortCut "$SMPROGRAMS\${APPNAME}\검은 창으로 열기.lnk" "$INSTDIR\program\node.exe" '${NODEARGS} --foreground' "$INSTDIR\program\app.ico" 0 SW_SHOWNORMAL "" "열리지 않을 때. 검은 창을 닫으면 프로그램이 꺼집니다"
  CreateShortCut "$SMPROGRAMS\${APPNAME}\${APPNAME} 제거.lnk" "$INSTDIR\program\uninstall.exe"

  WriteRegStr HKCU "${REGKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\program\app.ico"
  WriteRegStr HKCU "${REGKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\program\uninstall.exe"'
  WriteRegStr HKCU "${REGKEY}" "QuietUninstallString" '"$INSTDIR\program\uninstall.exe" /S'
  WriteRegDWORD HKCU "${REGKEY}" "EstimatedSize" ${SIZE_KB}
  WriteRegDWORD HKCU "${REGKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${REGKEY}" "NoRepair" 1

  ; 이 PC에서 node.exe가 실행되는지 바로 본다. 막혔으면 아이콘을 눌러도 아무 말이 없을 수 있다
  ClearErrors
  StrCpy $0 "실행 안 됨"
  ExecWait '"$INSTDIR\program\node.exe" --version' $0
  ${If} ${Errors}
  ${OrIf} $0 != 0
    MessageBox MB_ICONEXCLAMATION|MB_OK "파일은 설치했지만 이 PC에서 프로그램(node.exe)이 실행되지 않습니다($0).$\r$\n$\r$\n백신이나 기관의 실행 제한 때문일 수 있습니다. 이 글과 다른 경고 창의 글을 적어 보내 주세요." /SD IDOK
    SetErrorLevel 5
  ${EndIf}
SectionEnd

; $1이 자료 폴더 이름(data-와 숫자 네 자리 이상)이면 $2가 1
Function un.IsDataName
  StrCpy $2 0
  StrLen $3 $1
  ${If} $3 < 9
    Return
  ${EndIf}
  StrCpy $4 $1 5
  ${If} $4 != "data-"
    Return
  ${EndIf}
  ${For} $5 5 $3
    StrCpy $4 $1 1 $5
    ${If} $4 == ""
      ${ExitFor}
    ${EndIf}
    IntOp $6 $4 + 0
    ${If} $6 != $4
      Return
    ${EndIf}
  ${Next}
  StrCpy $2 1
FunctionEnd

Section "Uninstall"
  SetOutPath "$INSTDIR"
  !insertmacro StopServer
  ${If} $0 == 3
    !insertmacro Fail 3 "프로그램을 끝낸 뒤 다시 해 주세요.$\r$\n$\r$\n지운 것은 없습니다. 시작 메뉴의 [프로그램 끝내기]가 되지 않으면 PC를 다시 켠 뒤 해 주세요."
  ${EndIf}
  RMDir /r "$INSTDIR\program.old"
  ${If} ${FileExists} "$INSTDIR\program\*.*"
    !insertmacro MoveFolder "program" "program.old"
    ${If} $2 == 0
      !insertmacro Fail 3 "프로그램을 끝낸 뒤 다시 해 주세요.$\r$\n$\r$\n프로그램 파일이 아직 쓰이고 있어 지우지 않았습니다. 검은 창이 열려 있으면 닫고, 그래도 안 되면 PC를 다시 켠 뒤 해 주세요."
    ${EndIf}
  ${EndIf}

  ; 무엇을 지우지 못했는지 모아 끝에 말한다
  StrCpy $R9 ""
  RMDir /r "$INSTDIR\program.old"
  !insertmacro CheckGone "$INSTDIR\program.old" "program.old (프로그램 파일)"
  RMDir /r "$INSTDIR\program.new"
  !insertmacro CheckGone "$INSTDIR\program.new" "program.new (프로그램 파일)"
  RMDir /r "$INSTDIR\browser" ; 이 프로그램만 쓰던 브라우저 설정
  !insertmacro CheckGone "$INSTDIR\browser" "browser (화면 설정)"
  Delete "$DESKTOP\${APPNAME}.lnk"
  !insertmacro CheckGone "$DESKTOP\${APPNAME}.lnk" "바탕화면 아이콘"
  RMDir /r "$SMPROGRAMS\${APPNAME}"
  !insertmacro CheckGone "$SMPROGRAMS\${APPNAME}" "시작 메뉴의 ${APPNAME}"
  DeleteRegKey HKCU "${REGKEY}"

  MessageBox MB_YESNO|MB_DEFBUTTON2|MB_ICONEXCLAMATION "보관한 자료도 지울까요?$\r$\n$\r$\n[아니요]를 누르면 자료를 남겨 두고, 다시 설치하면 그대로 이어서 씁니다.$\r$\n[예]를 누르면 되돌릴 수 없습니다." /SD IDNO IDNO keep
    FindFirst $0 $1 "$INSTDIR\data-*"
    ${DoWhile} $1 != ""
      Call un.IsDataName
      ${If} $2 == 1
        RMDir /r "$INSTDIR\$1"
        !insertmacro CheckGone "$INSTDIR\$1" "$1 (보관한 자료)"
      ${EndIf}
      FindNext $0 $1
    ${Loop}
    FindClose $0
    RMDir /r "$INSTDIR\log"
    !insertmacro CheckGone "$INSTDIR\log" "log (진행 기록)"
    Delete "$INSTDIR\current.json"
    !insertmacro CheckGone "$INSTDIR\current.json" "current.json"
    Delete "$INSTDIR\current.json.prev"
    !insertmacro CheckGone "$INSTDIR\current.json.prev" "current.json.prev"
    Delete "$INSTDIR\backup.json"
    !insertmacro CheckGone "$INSTDIR\backup.json" "backup.json"
    Delete "$INSTDIR\run.json"
    !insertmacro CheckGone "$INSTDIR\run.json" "run.json"
    Delete "$INSTDIR\start-error.json"
    !insertmacro CheckGone "$INSTDIR\start-error.json" "start-error.json"
    Delete "$INSTDIR\instance.lock.db"
    !insertmacro CheckGone "$INSTDIR\instance.lock.db" "instance.lock.db"
    Delete "$INSTDIR\instance.lock.db-journal"
    !insertmacro CheckGone "$INSTDIR\instance.lock.db-journal" "instance.lock.db-journal"
  keep:
  SetOutPath "$TEMP"
  RMDir "$INSTDIR" ; 비었을 때만 지워진다
  ${If} $R9 != ""
    MessageBox MB_ICONEXCLAMATION|MB_OK "지우지 못한 것이 있습니다.$\r$\n$R9$\r$\n$\r$\n열려 있는 [${APPNAME}] 화면을 모두 닫고, 그래도 안 되면 PC를 다시 켜세요. 그런 다음 탐색기 주소창에 %LOCALAPPDATA%\ShelfAdmin 을 넣어 폴더를 열고 위에 적힌 것만 직접 지워 주세요." /SD IDOK
    SetErrorLevel 6
    Abort "지우지 못한 것이 있습니다."
  ${EndIf}
SectionEnd
