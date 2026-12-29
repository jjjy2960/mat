; 제거: 우리 폴더에서 실행 중인 것을 확인하고, 작업 폴더·프로필을 지우고, 설정은 물어본다.

[Code]
{ 설치 폴더 안의 프로그램만 센다. 이름이 같은 다른 LibreOffice(soffice)는 건드리지 않는다. }
function OurProcesses(Stop: Boolean): Integer;
var
  Locator, Wmi, List, Item: Variant;
  I: Integer;
  Path, Root: String;
begin
  Result := 0;
  Root := Lowercase(AddBackslash(ExpandConstant('{app}')));
  try
    Locator := CreateOleObject('WbemScripting.SWbemLocator');
    Wmi := Locator.ConnectServer('.', 'root\cimv2');
    List := Wmi.ExecQuery('SELECT * FROM Win32_Process');
    for I := 0 to List.Count - 1 do
    begin
      Item := List.ItemIndex(I);
      if VarIsNull(Item.ExecutablePath) then continue;
      Path := Lowercase(Item.ExecutablePath);
      if (Copy(Path, 1, Length(Root)) = Root) and (Pos('\unins', Path) = 0) then
      begin
        Result := Result + 1;
        if Stop then Item.Terminate(0);
      end;
    end;
  except
    { 조회할 수 없으면 그대로 진행한다. 쓰는 중인 파일은 지워지지 않고 남는다. }
    Log('프로세스 확인 실패: ' + GetExceptionMessage);
  end;
end;

function InitializeUninstall(): Boolean;
begin
  Result := True;
  while OurProcesses(False) > 0 do
  begin
    if UninstallSilent then
    begin
      Log('실행 중이라 제거하지 않았습니다.');
      Result := False;
      exit;
    end;
    case MsgBox('서류 변환이 실행 중입니다.' + #13#10 + '저장할 것이 있으면 저장하고 닫은 뒤 [다시 시도]를 눌러 주세요.' + #13#10#13#10 + '[무시]를 누르면 바로 끝냅니다. 저장하지 않은 편집은 사라집니다.', mbConfirmation, MB_ABORTRETRYIGNORE) of
      IDABORT: begin Result := False; exit; end;
      IDIGNORE: begin OurProcesses(True); Sleep(1500); exit; end;
    end;
  end;
end;

{ 작업 폴더. 사용자 이름이 한글이면 프로그램이 ProgramData나 임시 폴더를 쓴다(Core의 AppPaths). }
procedure DeleteWork(const Base: String);
begin
  DelTree(Base + '\DocConv\work', True, True, True);
  RemoveDir(Base + '\DocConv');
end;

{ 한글 승인 DLL을 등록해 두었다면 우리 폴더를 가리키는 값만 지운다. }
procedure DeleteHwpModule;
var
  Names: TArrayOfString;
  I: Integer;
  Value, Root: String;
begin
  Root := Lowercase(AddBackslash(ExpandConstant('{app}')));
  if RegGetValueNames(HKCU, 'Software\HNC\HwpAutomation\Modules', Names) then
    for I := 0 to GetArrayLength(Names) - 1 do
      if RegQueryStringValue(HKCU, 'Software\HNC\HwpAutomation\Modules', Names[I], Value) and (Copy(Lowercase(Value), 1, Length(Root)) = Root) then
        RegDeleteValue(HKCU, 'Software\HNC\HwpAutomation\Modules', Names[I]);
end;

procedure CurUninstallStepChanged(Step: TUninstallStep);
var
  Data: String;
begin
  { usPostUninstall은 조용한 제거에서 오지 않는 것을 확인했다. 실행 중인 것은 이미 없으니 여기서 모두 지운다. }
  if Step <> usUninstall then exit;
  DeleteHwpModule;
  Data := ExpandConstant('{localappdata}\DocConv');
  DelTree(Data + '\engine', True, True, True);
  DeleteWork(ExpandConstant('{localappdata}'));
  DeleteWork(ExpandConstant('{commonappdata}'));
  DeleteWork(RemoveBackslash(GetTempDir));
  if DirExists(Data) then
    { 조용한 제거에서는 묻지 않고 설정을 남긴다 }
    if SuppressibleMsgBox('설정(제출처 목록, 화면 설정)도 지울까요?' + #13#10 + '다시 설치할 생각이면 [아니요]를 누르세요.', mbConfirmation, MB_YESNO or MB_DEFBUTTON2, IDNO) = IDYES then
      DelTree(Data, True, True, True);
end;
