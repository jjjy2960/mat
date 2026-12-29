; 서류 변환 설치 파일 (Inno Setup 7, 사용자별 설치, 관리자 권한 없음)
; 직접 부르지 말고 tools/build_all.sh 또는 build_all.ps1을 쓴다. 필요한 값: Version, Stage, OutDir

#ifndef Version
  #error Version 값이 필요합니다 (/DVersion=0.1.0)
#endif
#ifndef Stage
  #error Stage 값이 필요합니다 (설치할 파일을 모은 폴더)
#endif
#ifndef OutDir
  #define OutDir "..\dist"
#endif

#define AppName "서류 변환"
#define AppExe "DocConv.App.exe"
#define FontDir "engine\libreoffice\share\fonts\truetype"

[Setup]
AppId={{6B1F6C0E-2E0B-4C53-9B5D-7F6B2C1B8D41}
AppName={#AppName}
AppVersion={#Version}
AppVerName={#AppName} {#Version}
VersionInfoVersion={#Version}
VersionInfoProductName={#AppName}
VersionInfoDescription={#AppName} 설치
DefaultDirName={localappdata}\Programs\DocConv
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
DisableDirPage=auto
PrivilegesRequired=lowest
SetupArchitecture=x64
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0.17763
SourceDir={#Stage}
OutputDir={#OutDir}
OutputBaseFilename=DocConv-Setup-{#Version}
SetupIconFile={#SourcePath}\..\assets\app.ico
UninstallDisplayIcon={app}\{#AppExe}
UninstallDisplayName={#AppName}
WizardStyle=modern dynamic
Compression=lzma2/max
SolidCompression=yes
LZMADictionarySize=65536
LZMANumBlockThreads=4
ChangesAssociations=yes
; 켜져 있으면 닫을지 묻는다. 저장하지 않은 편집이 있을 수 있어 force는 쓰지 않는다.
CloseApplications=yes
CloseApplicationsFilter=*.exe,*.dll,*.bin
RestartApplications=no

[Languages]
Name: "ko"; MessagesFile: "compiler:Languages\Korean.isl"

[Tasks]
Name: "explorer"; Description: "탐색기 오른쪽 단추 메뉴와 보내기에 넣기"
Name: "desktopicon"; Description: "바탕 화면에 아이콘 만들기"; Flags: unchecked

[InstallDelete]
; 옛 판의 파일이 섞이지 않게 먼저 지운다. 우리 프로그램이 없던 폴더에서는 아무것도 지우지 않는다.
Type: filesandordirs; Name: "{app}\engine"; Check: AppIsOurs
Type: filesandordirs; Name: "{app}\licenses"; Check: AppIsOurs
Type: files; Name: "{app}\*.dll"; Check: AppIsOurs
Type: files; Name: "{app}\*.json"; Check: AppIsOurs

[Files]
Source: "*"; DestDir: "{app}"; Excludes: "\{#FontDir}\*"; Flags: recursesubdirs ignoreversion
; 같은 글꼴을 LibreOffice도 읽게 한다. 같은 원본이라 설치 파일에는 한 번만 들어간다.
Source: "engine\fonts\*"; DestDir: "{app}\{#FontDir}"; Flags: ignoreversion

[Icons]
Name: "{group}\{#AppName}"; Filename: "{app}\{#AppExe}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExe}"; Tasks: desktopicon
Name: "{usersendto}\{#AppName}"; Filename: "{app}\{#AppExe}"; Tasks: explorer

[Run]
Filename: "{app}\{#AppExe}"; Description: "{#AppName} 열기"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}\engine"
Type: dirifempty; Name: "{app}"

#include "explorer.iss"
#include "uninstall.iss"

[Code]
{ HwpGate.dll은 한글이 쥐고 있으면 제거한 뒤에도 남는다. 그 폴더에는 다시 설치할 수 있어야 한다. }
function IsOurs(const Dir: String): Boolean;
begin
  Result := FileExists(AddBackslash(Dir) + '{#AppExe}') or FileExists(AddBackslash(Dir) + 'HwpGate.dll');
end;

function AppIsOurs: Boolean;
begin
  Result := IsOurs(ExpandConstant('{app}'));
end;

function IsEmptyDir(const Dir: String): Boolean;
var
  Found: TFindRec;
begin
  Result := True;
  if not FindFirst(AddBackslash(Dir) + '*', Found) then exit;
  try
    repeat
      if (Found.Name <> '.') and (Found.Name <> '..') then Result := False;
    until not FindNext(Found);
  finally
    FindClose(Found);
  end;
end;

{ 남의 파일이 있는 폴더에 설치하면 제거하거나 새 판을 깔 때 그 파일이 지워질 수 있다. 조용한 설치에서도 불리고, False면 설치를 그만둔다. }
function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := (CurPageID <> wpSelectDir) or IsOurs(WizardDirValue) or IsEmptyDir(WizardDirValue);
  if not Result then
    SuppressibleMsgBox('이 폴더에는 다른 파일이 있습니다.' + #13#10 + '비어 있는 폴더나 새 폴더를 골라 주세요.', mbError, MB_OK, IDOK);
end;
