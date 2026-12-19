// v58: [출력] 엑셀·CSV 내보내기 — CSV를 엑셀·휴대폰에서 열면 '02-53'이 날짜(Feb-53)로 바뀌던 것,
//      실과(부서) 통일 뒤에도 내보내기에 옛 부서명이 나오던 것, xlsx 머리줄 서식
const __ENV=require('./env.js');const OUT=require('path').join(__dirname,'out')+'/';const fs=require('fs');fs.mkdirSync(OUT+'dl',{recursive:true});
const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],40,async({pg,tab,modal,dl})=>{
 await pg.evaluate(()=>{const a=[...__slr.I.values()].filter(x=>x.dev!=='LEDGER'&&!x.del);
  for(let i=0;i<6;i++)a[i].dept='총무팀';a[6].dept='총무과';
  __slr.M.alias=__slr.M.alias||{dept:{},task:{}};__slr.M.alias.dept=__slr.M.alias.dept||{};__slr.M.alias.dept['총무팀']={to:'총무과',t:Date.now()}});
 // CSV 칸 하나: 날짜·숫자로 읽힐 글자는 ="…" 꼴
 const cell=await pg.evaluate(()=>[csvCell('02-53'),csvCell('1/2'),csvCell('007'),csvCell('총무과'),csvCell(12)]);
 ok(cell[0]==='"=""02-53"""','CSV 서가 번호 02-53이 글자로 고정됨 → '+cell[0]);
 ok(cell[1]==='"=""1/2"""','CSV 권호 1/2가 글자로 고정됨 → '+cell[1]);
 ok(cell[2]==='"=""007"""','CSV 앞자리 0(007)이 글자로 고정됨 → '+cell[2]);
 ok(cell[3]==='"총무과"'&&(cell[4]==='12'||cell[4]==='"12"'),'보통 글자·숫자는 그대로 → '+cell[3]+' '+cell[4]);
 await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
 if(await pg.$('#outSplit45:checked'))await pg.uncheck('#outSplit45');
 // 목록대장 CSV
 globalThis.DLN='v58csv';const c=await dl(async()=>{await pg.click('#outFormCsv');await pg.waitForTimeout(600);await modal('last');await modal('last')});
 const txt=c?fs.readFileSync(c,'utf8'):'';
 ok(!!c,'목록대장 CSV 저장 (준비)');
 ok(c&&txt.includes('총무과')&&!txt.includes('총무팀'),'목록대장 CSV: 통일된 부서명(총무과)만 나옴');
 // 끄면 보통 CSV(기관 시스템에 올릴 때)
 if(await pg.$('#csvKeep58')){await pg.uncheck('#csvKeep58');const p=await pg.evaluate(()=>csvCell('02-53'));ok(p==='"02-53"','[날짜로 바뀌지 않게] 끄면 보통 CSV → '+p);await pg.check('#csvKeep58')}else ok(false,'[날짜로 바뀌지 않게] 선택 칸이 있음');
 // 목록대장 xlsx
 globalThis.DLN='v58x';const f=await dl(async()=>{await pg.click('#outForm');await pg.waitForTimeout(700);await modal('last');await modal('last')});
 ok(!!f,'목록대장 엑셀 저장 (준비)');
 const py=`import zipfile,sys,re\nz=zipfile.ZipFile(sys.argv[1]);t=''.join(z.read(n).decode('utf8') for n in z.namelist() if n.startswith('xl/worksheets/') or n=='xl/sharedStrings.xml');print(('총무과' in t),('총무팀' in t))`;
 fs.writeFileSync(OUT+'v58chk.py',py);
 if(f){const r=String(__ENV.pyRun([OUT+'v58chk.py',f]).stdout).trim();ok(r==='True False','목록대장 엑셀: 통일된 부서명만 나옴 → '+r)}
 // 전체 작업목록 (이 앱이 직접 쓰는 xlsx): 부서명 통일·머리줄 서식
 globalThis.DLN='v58w';const w=await dl(async()=>{await pg.evaluate(()=>document.getElementById('outWork').click());await pg.waitForTimeout(700);await modal('last');await modal('last')});
 ok(!!w,'전체 작업목록 엑셀 저장 (준비)');
 const py2=`import openpyxl,sys\nws=openpyxl.load_workbook(sys.argv[1]).active\nh=[c.value for c in ws[1]];i=h.index('생산부서')\nv=[r[i] for r in ws.iter_rows(min_row=2,values_only=True)]\nprint(('총무과' in v),('총무팀' in v),('통일 전 부서명' in h),bool(ws.cell(1,1).font.b),ws.cell(2,2).number_format)`;
 fs.writeFileSync(OUT+'v58chk2.py',py2);
 if(w){const r=String(__ENV.pyRun([OUT+'v58chk2.py',w]).stdout).trim();
  ok(r.startsWith('True False True'),'전체 작업목록 엑셀: 생산부서 열은 통일된 이름, 통일 전 이름은 따로 → '+r);
  ok(r.endsWith('True @'),'엑셀 머리줄 굵게, 글자 칸은 텍스트 서식(@) → '+r)}
 if(bad.length)throw Error(bad.length+'건 실패');
});
