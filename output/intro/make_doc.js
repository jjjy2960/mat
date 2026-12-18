const fs=require('fs');const {Document,Packer,Paragraph,TextRun,ImageRun,Table,TableRow,TableCell,WidthType,ShadingType,AlignmentType,HeadingLevel,BorderStyle,LevelFormat,Footer,PageNumber,PageBreak,VerticalAlign}=require('docx');
const sizeOf=f=>{const b=fs.readFileSync(f);return {w:b.readUInt32BE(16),h:b.readUInt32BE(20)}};
const F='맑은 고딕',C='1F5F55',G='5B6770',W=9638;
const t=(s,o={})=>new TextRun({text:s,font:F,size:o.size||21,bold:o.bold,color:o.color,italics:o.it});
const p=(s,o={})=>new Paragraph({spacing:{after:o.after??120,line:320},alignment:o.align,children:Array.isArray(s)?s:[t(s,o)]});
const h1=s=>new Paragraph({heading:HeadingLevel.HEADING_1,children:[new TextRun({text:s,font:F})]});
const h2=s=>new Paragraph({heading:HeadingLevel.HEADING_2,children:[new TextRun({text:s,font:F})]});
const bl=(s,lv=0)=>new Paragraph({numbering:{reference:'b',level:lv},spacing:{after:60,line:300},children:Array.isArray(s)?s:[t(s)]});
const B=(a,b)=>[t(a,{bold:true}),t(b)];
const img=(n,maxW=640,cap)=>{const f=__dirname+'/img/'+n;const {w,h}=sizeOf(f);const ww=Math.min(maxW,640),hh=Math.round(h*ww/w);
  const out=[new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:80,after:40},keepNext:true,children:[new ImageRun({type:'png',data:fs.readFileSync(f),transformation:{width:ww,height:hh},altText:{title:cap||n,description:cap||n,name:n}})]})];
  if(cap)out.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:200},children:[t(cap,{size:18,color:G})]}));return out};
const bd={style:BorderStyle.SINGLE,size:4,color:'B8C4C2'};const borders={top:bd,bottom:bd,left:bd,right:bd};
const table=(cols,rows,head=true)=>new Table({width:{size:W,type:WidthType.DXA},columnWidths:cols,rows:rows.map((r,ri)=>new TableRow({cantSplit:true,tableHeader:head&&ri===0,children:r.map((c,ci)=>new TableCell({borders,width:{size:cols[ci],type:WidthType.DXA},verticalAlign:VerticalAlign.CENTER,
  shading:head&&ri===0?{type:ShadingType.CLEAR,fill:'E2EFED',color:'auto'}:(!head&&ci===0?{type:ShadingType.CLEAR,fill:'F1F5F4',color:'auto'}:undefined),margins:{top:70,bottom:70,left:110,right:110},
  children:String(c).split('\n').map(line=>new Paragraph({spacing:{after:0,line:290},children:[t(line,{size:19,bold:(head&&ri===0)||(!head&&ci===0)})]}))}))}))});
const sp=()=>new Paragraph({spacing:{after:120},children:[]});

const kids=[
 new Paragraph({spacing:{before:1800,after:200},children:[t('기록관 서고 전수조사·목록 작성 도구',{size:26,color:C,bold:true})]}),
 new Paragraph({spacing:{after:300},children:[new TextRun({text:'서가 목록 작성 프로그램 소개',font:F,size:52,bold:true})]}),
 new Paragraph({border:{bottom:{style:BorderStyle.SINGLE,size:12,color:C,space:6}},spacing:{after:400},children:[t('설치 없이 브라우저에서 여는 파일 하나로, 서고 현장 입력부터 대장 점검·목록대장 출력까지',{size:22,color:G})]}),
 ...img('03_draw_c.png',560,'서가 도면(정면도) 화면 — 예시 자료'),
 sp(),
 table([2400,W-2400],[['프로그램 이름','서가 목록 작성 (파일 이름 Shelf44.html)'],['판','수정본 12-15R7 (2026-12-16)'],['소개 대상 기관','○○기관 기록관'],['작성·문의','부서 :            담당자 :            연락처 :']],false),
 new Paragraph({children:[new PageBreak()]}),

 h1('1. 한눈에 보기'),
 p('서고에 있는 기록물철을 서가 단위로 확인하고 목록을 만드는 프로그램입니다. 현장 작업자는 태블릿으로 철을 하나씩 입력하거나 기존 대장과 대조하고, 관리자는 PC에서 결과를 검토해 기관 양식대로 목록대장 엑셀을 출력합니다.'),
 table([2400,W-2400],[
  ['형태','HTML 파일 하나 (약 3.3MB). 설치·서버·로그인이 필요 없습니다.'],
  ['사용 기기','PC, 태블릿, 휴대폰의 크롬 계열 브라우저 (시험은 크로미움으로 함)'],
  ['인터넷','필요 없습니다. 프로그램이 외부로 접속하는 곳이 없습니다(시험에서 외부 요청 0건).'],
  ['자료 저장','입력한 자료는 그 기기의 브라우저 안에 저장됩니다. 백업·전달은 작업 파일(JSON)로 합니다.'],
  ['주요 작업','서가별 목록 입력 · 기존 대장 점검(있음/없음/위치다름) · 목록 정리 · 서가 도면 · 서가 이동 · 임시라벨 · 목록대장/이관목록/보고서 출력'],
  ['출력 형식','엑셀(기관 양식 그대로, 부서별 시트 가능), CSV, 인쇄/PDF, 도면 PNG·SVG']],false),
 sp(),
 h1('2. 왜 필요한가'),
 p('보존문서 전수조사는 서고 안에서 철을 한 권씩 확인하고, 사무실로 돌아와 엑셀에 옮겨 적고, 다시 대장과 맞춰 보는 일이 반복됩니다. 이 과정에서 옮겨 적기 실수, 서가 위치 누락, 부서명·보존기간 표기 불일치가 생기기 쉽습니다.'),
 bl(B('현장에서 바로 입력: ','서가 번호를 고르고 철 제목·연도·부서·보존기간을 입력하면 그 자리에서 목록이 쌓입니다.')),
 bl(B('대장과 대조: ','기존 대장 엑셀을 불러와 철마다 있음·없음·위치다름을 누르면 점검 결과가 기록됩니다.')),
 bl(B('자동 점검: ','연도 이상, 보존기간 미정, 중복 후보, 권호 빈틈, 상자 섞임 등을 저장할 때마다 표시합니다.')),
 bl(B('기관 양식 출력: ','기관에서 쓰는 목록대장 엑셀 양식을 불러와 머리글·병합·열 너비를 그대로 두고 철을 채웁니다.')),
 new Paragraph({children:[new PageBreak()]}),

 h1('3. 주요 기능'),
 h2('3-1. 현장 입력 (태블릿)'),
 p('서고에서는 "현장 모드"로 씁니다. 되돌리기 어려운 관리 기능은 숨겨지고, 큰 단추와 입력칸만 남습니다. 직전 철의 부서·보존기간을 이어 받아 반복 입력을 줄입니다.'),
 ...img('08_tablet_input_c.png',330,'태블릿 현장 입력 화면 — 왼쪽이 입력칸, 오른쪽이 그 서가에 입력한 철'),
 h2('3-2. 대장 점검'),
 p('기존 대장 엑셀을 불러오면 서가별로 철 목록이 나옵니다. 철마다 있음·없음·위치다름을 누르고, 서가 전체가 맞으면 한 번에 "있음"으로 표시할 수 있습니다. 대장에 없는 철을 발견하면 임시번호로 추가합니다.'),
 ...img('06_check_c.png',560,'대장 점검 화면 — 철마다 있음·없음·위치다름'),
 h2('3-3. 대장 정렬 (실과별·보존기간별)'),
 p('점검하지 않은 철까지 포함해 대장 전체를 생산부서·보존기간·생산연도·서가·점검 결과로 묶어 봅니다. 묶은 순서 그대로 엑셀이나 CSV로 저장합니다. 부서가 통합된 경우 통합 규칙을 정하면 새 부서 이름으로 묶어 보여 줍니다(원본 대장 값은 바꾸지 않음).'),
 ...img('07_sort_c.png',560,'대장 정렬 — 보존기간별로 묶은 화면'),
 h2('3-4. 목록 정리'),
 p('입력한 철을 표로 보고, 검사에서 걸린 철(보존기간 미정, 중복 후보 등)을 골라 고칩니다. 여러 철을 골라 부서·보존기간을 한 번에 바꾸고, 바꾼 내용은 되돌릴 수 있습니다.'),
 ...img('02_tidy_c.png',560,'목록 정리 — 왼쪽은 검사 항목별 건수, 오른쪽은 철 목록'),
 h2('3-5. 서가 도면 (정면도·평면도·3D)'),
 p('서고의 서가 배치를 그립니다. 정면도에서 서가의 칸 수와 칸 번호를 정하고, 평면도에서 서가를 옮기거나 회전·복제하며, 3D로 전체 모습을 확인합니다. 칸마다 입력·점검 상태가 색으로 표시되고, 도면은 PNG·SVG·인쇄로 저장합니다.'),
 ...img('04b_plan_c.png',260,'평면도'),
 ...img('04_draw3d_c.png',400,'3D 배치도 — 칸마다 서가 번호와 상태 색'),
 h2('3-6. 작업 현황'),
 p('등록한 철, 점검률, 처리할 일(확인이 필요한 서가, 실물 수 미입력, 미점검·없음 등)을 숫자로 보여 줍니다. 숫자를 누르면 해당 목록으로 바로 갑니다.'),
 ...img('10_ledger_hub_c.png',520,'작업 현황 — 대장 점검 조사의 예'),
 h2('3-7. 출력'),
 p('목록대장(기관 양식), 이관목록, 점검 결과, 관리자 결과보고서를 만듭니다. 목록대장은 생산부서별로 시트를 나눌 수 있고, 다른 프로그램에 넣을 때는 CSV로 저장합니다.'),
 ...img('05_out_c.png',560,'출력 — 목록대장 엑셀 (양식대로)'),

 h1('4. 작업 흐름'),
 table([1300,2300,W-3600],[['단계','누가·어디서','하는 일'],
  ['1. 준비','관리자 · PC','조사 이름·기관 입력, 목록대장 양식 불러오기, 서가 번호 규칙과 도면 그리기, (대장 점검이면) 기존 대장 엑셀 불러오기'],
  ['2. 현장','작업자 · 태블릿','현장 모드로 서가를 골라 철 입력 또는 대장 점검. 하루 작업이 끝나면 작업 파일로 저장'],
  ['3. 합치기','관리자 · PC','여러 기기의 작업 파일을 합침. 같은 철을 다르게 고친 경우 마지막 수정 시각으로 정하고 목록으로 보여 줌'],
  ['4. 검토','관리자 · PC','목록 정리에서 검사 항목을 고치고 확정, 표본 검수'],
  ['5. 출력','관리자 · PC','목록대장·이관목록·점검 결과·보고서 출력']]),
 sp(),
 h1('5. 성능과 검증'),
 p('시험용 PC 환경(클라우드의 헤드리스 크로미움)에서 잰 값입니다. 실제 기관 PC·태블릿에서는 기기 성능에 따라 다를 수 있습니다.'),
 table([3400,(W-3400)/2,(W-3400)/2],[['항목','1만 철','5만 철'],
  ['작업 파일 불러오기','0.9초','3.0초'],
  ['프로그램 다시 열기(새로고침)','0.3초','1.8초'],
  ['현장에서 철 1개 저장','0.04~0.08초','0.14~0.28초'],
  ['탭 전환 (가장 느린 탭, 처음 열 때)','0.15초','0.74초'],
  ['목록대장 엑셀 저장','1.5초 (1.1MB)','5.0초 (5.7MB)'],
  ['CSV 저장','0.2초 (2MB)','0.8초 (10MB)'],
  ['작업 파일 크기','5.4MB','27MB'],
  ['메모리 사용','약 43MB','약 170MB']]),
 sp(),
 bl(B('회귀 시험: ','기능별 자동 시험 54개(PC·태블릿·휴대폰 화면)가 모두 통과한 판입니다.')),
 bl(B('단추 누르기 시험: ','모든 탭의 단추를 하나씩 눌러(목록 조사·대장 조사, PC·휴대폰, 약 1,300번) 스크립트 오류가 없음을 확인했습니다.')),
 bl(B('권장 규모: ','한 조사 파일에 2만 철 이하를 권장합니다. 그 이상이면 서고·층별로 조사를 나누면 현장 입력이 가볍습니다.')),
 h1('6. 보안과 운영'),
 bl(B('외부 전송 없음: ','프로그램은 인터넷에 접속하지 않고, 입력한 자료를 밖으로 보내지 않습니다. 인터넷이 끊긴 서고나 업무망에서도 씁니다.')),
 bl(B('자료 위치: ','자료는 그 기기 브라우저 저장소에 있습니다. 브라우저 기록을 지우면 사라질 수 있으므로 작업 파일(JSON)로 자주 저장하고, 기관 공유 폴더 등에 보관합니다.')),
 bl(B('모드 잠금: ','현장 모드에서 관리 모드로 돌아갈 때 PIN을 묻게 할 수 있습니다. 실수를 막는 장치이며 보안 장치는 아닙니다.')),
 bl(B('변경 이력: ','철마다 누가 언제 무엇을 바꿨는지 남고, 이전 값으로 되돌릴 수 있습니다.')),
 h1('7. 알아 둘 점'),
 bl('정식 기록관리시스템(RMS)을 대신하지 않습니다. 전수조사와 목록 작성을 돕는 도구이며, 결과는 엑셀·CSV로 기관 시스템에 옮깁니다.'),
 bl('여러 사람이 같은 자료를 동시에 고치는 방식이 아니라, 기기마다 작업한 뒤 작업 파일을 합치는 방식입니다.'),
 bl('한글(HWP·HWPX) 문서로 바로 내보내지는 않습니다. 보고서는 엑셀이나 인쇄/PDF로 만듭니다.'),
 bl('기관 보안 정책에 따라 HTML 파일 반입·실행 승인이 필요할 수 있습니다.'),
 bl('현장 작업자를 대상으로 한 실제 사용성 평가는 아직 하지 않았습니다. 시범 서가에서 먼저 써 보기를 권합니다.'),
 h1('8. 도입 절차 (제안)'),
 table([1600,W-1600],[['순서','내용'],['시범 운영','서가 1~2개로 입력·점검·출력을 해 보고 기관 양식으로 목록대장이 맞게 나오는지 확인'],['양식 등록','기관 목록대장 엑셀 양식을 불러와 열마다 들어갈 값 지정'],['작업자 안내','현장 모드 사용법(서가 고르기 → 입력/점검 → 작업 파일 저장) 안내'],['본 조사','서가 순서대로 진행, 하루 단위로 작업 파일 합치기'],['결과 정리','목록 정리·표본 검수 후 목록대장·보고서 출력']]),
];
const doc=new Document({creator:'서가 목록 작성',title:'서가 목록 작성 프로그램 소개',
 styles:{default:{document:{run:{font:F,size:21}}},paragraphStyles:[
  {id:'Heading1',name:'Heading 1',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:F,size:30,bold:true,color:C},paragraph:{spacing:{before:360,after:160},keepNext:true,outlineLevel:0}},
  {id:'Heading2',name:'Heading 2',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:F,size:24,bold:true,color:'263238'},paragraph:{spacing:{before:260,after:100},keepNext:true,outlineLevel:1}}]},
 numbering:{config:[{reference:'b',levels:[{level:0,format:LevelFormat.BULLET,text:'•',alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:440,hanging:260}}}},{level:1,format:LevelFormat.BULLET,text:'–',alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:880,hanging:260}}}}]}]},
 sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1134,bottom:1134,left:1134,right:1134}}},
  footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({font:F,size:16,color:G,children:['서가 목록 작성 프로그램 소개 · ',PageNumber.CURRENT]})]})]})},
  children:kids}]});
Packer.toBuffer(doc).then(b=>{fs.writeFileSync(__dirname+'/서가 목록 작성 프로그램 소개.docx',b);console.log('ok',b.length)});
