; 탐색기 오른쪽 단추 → 서류 변환 (현재 사용자만: HKCU)
; 메뉴 묶음은 셋이고, 확장자마다 알맞은 묶음을 가리킨다. 기본 연결 프로그램은 바꾸지 않는다.

#define Classes "Software\Classes"
#define MenuDocument "DocConv.Menu.Document"
#define MenuImage "DocConv.Menu.Image"
#define MenuPdf "DocConv.Menu.Pdf"

#define Documents ".hwp .hwpx .doc .docx .rtf .odt .txt .html .htm .xls .xlsx .ods .csv .ppt .pptx .odp .emf .wmf"
#define Images ".jpg .jpeg .png .webp .avif .heic .heif .bmp .gif .tif .tiff .jxl .jp2 .psd .svg .ico .tga .pcx .pnm .ppm .pgm .pbm .dds .exr .hdr .dcm .cr2 .cr3 .nef .arw .dng .orf .rw2 .raf"
#define Pdfs ".pdf"

[Registry]
#define Command(str Menu, str Order, str Text, str Args) \
  'Root: HKCU; Subkey: "' + Classes + '\' + Menu + '\shell\' + Order + '"; ValueType: string; ValueName: "MUIVerb"; ValueData: "' + Text + '"; Flags: uninsdeletekey; Tasks: explorer' + NewLine + \
  'Root: HKCU; Subkey: "' + Classes + '\' + Menu + '\shell\' + Order + '\command"; ValueType: string; ValueData: """{app}\' + AppExe + '"" ' + Args + ' ""%1"""; Flags: uninsdeletekey; Tasks: explorer'

#emit Command(MenuDocument, "1pdf", "PDF로 변환", "--convert pdf")
#emit Command(MenuImage, "1pdf", "PDF로 변환", "--convert pdf")
#emit Command(MenuImage, "2shrink", "용량 줄이기", "--shrink")
#emit Command(MenuImage, "3edit", "편집으로 열기", "--edit")
#emit Command(MenuPdf, "2shrink", "용량 줄이기", "--shrink")
#emit Command(MenuPdf, "3edit", "편집으로 열기", "--edit")

; 묶음 키는 안에 남는 것이 없을 때 함께 지운다
Root: HKCU; Subkey: "{#Classes}\{#MenuDocument}"; Flags: uninsdeletekey; Tasks: explorer
Root: HKCU; Subkey: "{#Classes}\{#MenuImage}"; Flags: uninsdeletekey; Tasks: explorer
Root: HKCU; Subkey: "{#Classes}\{#MenuPdf}"; Flags: uninsdeletekey; Tasks: explorer

#define Attach(str Ext, str Menu) \
  'Root: HKCU; Subkey: "' + Classes + '\SystemFileAssociations\' + Ext + '\shell\DocConv"; ValueType: string; ValueName: "MUIVerb"; ValueData: "' + AppName + '"; Flags: uninsdeletekey; Tasks: explorer' + NewLine + \
  'Root: HKCU; Subkey: "' + Classes + '\SystemFileAssociations\' + Ext + '\shell\DocConv"; ValueType: string; ValueName: "Icon"; ValueData: "{app}\' + AppExe + '"; Tasks: explorer' + NewLine + \
  'Root: HKCU; Subkey: "' + Classes + '\SystemFileAssociations\' + Ext + '\shell\DocConv"; ValueType: string; ValueName: "ExtendedSubCommandsKey"; ValueData: "' + Menu + '"; Tasks: explorer' + NewLine + \
  'Root: HKCU; Subkey: "' + Classes + '\SystemFileAssociations\' + Ext + '\shell"; Flags: uninsdeletekeyifempty; Tasks: explorer' + NewLine + \
  'Root: HKCU; Subkey: "' + Classes + '\SystemFileAssociations\' + Ext + '"; Flags: uninsdeletekeyifempty; Tasks: explorer'

; "가 나 다"를 하나씩 떼어 Attach를 부른다
#define private Rest
#define private Menu
#define private Word
#sub AttachNext
  #define private At Pos(" ", Rest)
  #define public Word At == 0 ? Rest : Copy(Rest, 1, At - 1)
  #define public Rest At == 0 ? "" : Copy(Rest, At + 1)
  #emit Attach(Word, Menu)
#endsub
#define public Rest Documents
#define public Menu MenuDocument
#for {0; Len(Rest) > 0; 0} AttachNext
#define public Rest Images
#define public Menu MenuImage
#for {0; Len(Rest) > 0; 0} AttachNext
#define public Rest Pdfs
#define public Menu MenuPdf
#for {0; Len(Rest) > 0; 0} AttachNext
