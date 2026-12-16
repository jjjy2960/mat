// 12-15R6 CSV 내보내기: 목록대장·대장 정렬·점검 결과. 엑셀과 같은 값인지, BOM·CRLF, 수식 주입 막기, 따옴표·쉼표·줄바꿈
const OUT=require('path').join(__dirname,'out')+'/';require('fs').mkdirSync(OUT+'dl',{recursive:true});
const run=require('./base.js'),cp=require('child_process'),fs=require('fs');
const keep=(p,ext)=>{if(!p)return null;const q=p+'.'+ext;fs.copyFileSync(p,q);return q};
const chk=(c,x,si)=>console.log(cp.execSync(`python3 ${__dirname}/chk_csv.py "${c}" "${x}" ${si||0}`).toString().trim());
run(process.argv[2],60,async({pg,tab,modal,toast,dl,card})=>{
  const bad=m=>console.log('Error: '+m);
  await pg.evaluate(()=>{const a=[...window.__slr.I.values()].filter(x=>!x.del);a[0].title='=HYPERLINK("http://x","눌러")';a[1].title='쉼표, "따옴표" 그리고\n줄바꿈';a[2].dept='+부서';a[3].title='@SUM(1)';a[4].title='-1+2';a[5].title='-';a[6].note='-5';window.__slr.ver?.()});
  await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
  // 1) 목록대장
  if(await pg.$('#outSplit45'))await pg.uncheck('#outSplit45');
  globalThis.DLN='csvAx';const x=keep(await dl(async()=>{await card('outForm');await pg.click('#outForm');await pg.waitForTimeout(600);await modal('last');await modal('last')}),'xlsx');
  globalThis.DLN='csvAc';const c=keep(await dl(async()=>{await pg.click('#outFormCsv');await pg.waitForTimeout(500)}),'csv');
  console.log('목록대장 안내',await pg.innerText('#outMsg'));
  if(!x||!c)bad('목록대장 파일 없음');else{chk(c,x);
    const t=fs.readFileSync(c,'utf8');if(!t.includes(`"'=HYPERLINK(""http://x"",""눌러"")"`))bad('수식 주입 막기(=)');if(!t.includes(`"'+부서"`))bad('수식 주입 막기(+)');if(!t.includes(`"'@SUM(1)`))bad('@');if(!t.includes(`"'-1+2`))bad('-1+2');
    if(t.includes(`"'-5"`))bad('음수에 표시가 붙음');if(!t.includes('"쉼표, ""따옴표"" 그리고\n줄바꿈'))bad('따옴표·쉼표·줄바꿈');}
  // 부서별 시트를 켜고 CSV → 한 표로 저장한다는 안내
  if(await pg.$('#outSplit45')){await pg.check('#outSplit45');globalThis.DLN='csvA2';await dl(async()=>{await pg.click('#outFormCsv');await pg.waitForTimeout(400)});const m=await pg.innerText('#outMsg');if(!/한 표로/.test(m))bad('부서별 켠 상태 CSV 안내 없음: '+m);await pg.uncheck('#outSplit45')}
  // 2) 대장 조사: 2차 대조용 대장 → 대장 점검
  globalThis.DLN='ledger';let f=await dl(async()=>{await card('outLedger');await pg.click('#outLedger');await pg.waitForTimeout(400);await modal('last')});
  fs.copyFileSync(f,f+'.xlsx');f=f+'.xlsx';
  await tab('check');await pg.waitForTimeout(300);
  const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);
  if(!fc)return bad('파일 선택창 없음');await fc.setFiles(f);
  for(let i=0;i<20;i++){await pg.waitForTimeout(300);const m=await pg.$('#modal.on');if(m){const b=await pg.$$('#modalBox .acts button');await b[b.length-1].click()}}
  const a0=await pg.$('#ckAllOk');if(a0){await a0.click();await pg.waitForTimeout(300);await modal('last')}
  if(await pg.evaluate(()=>document.body.classList.contains('one32'))){await pg.evaluate(()=>document.querySelector('#simple32').click());await pg.waitForTimeout(400)}
  await pg.click('#ckBody [data-cv="sort"]');await pg.waitForTimeout(400);
  globalThis.DLN='csvSx';const sx=keep(await dl(async()=>{await pg.click('#s44xl');await pg.waitForTimeout(400)}),'xlsx');
  globalThis.DLN='csvSc';const sc=keep(await dl(async()=>{await pg.click('#s44csv');await pg.waitForTimeout(400)}),'csv');
  if(!sx||!sc)bad('대장 정렬 파일 없음');else{const rows=cp.execSync(`python3 -c "import csv,sys;r=list(csv.reader(open(sys.argv[1],encoding='utf-8-sig',newline='')));print(len(r)-1,'|'.join(r[0]),r[1][0])" "${sc}"`).toString().trim();console.log('대장 정렬 CSV',rows);
    const n=await pg.evaluate(()=>[...window.__slr.I.values()].filter(x=>x.lsn&&!x.del).length);if(+rows.split(' ')[0]!==n)bad(`대장 정렬 CSV 줄 수 ${rows.split(' ')[0]} ≠ 대장 ${n}`);if(!/^묶음\|연번/.test(rows.split(' ')[1]))bad('묶음 열 없음')}
  // 3) 점검 결과
  await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
  globalThis.DLN='csvLx';const lx=keep(await dl(async()=>{await card('outLedX');await pg.click('#outLedX');await pg.waitForTimeout(800);await modal('last')}),'xlsx');
  globalThis.DLN='csvLc';const lc=keep(await dl(async()=>{await card('outLedCsv');await pg.click('#outLedCsv');await pg.waitForTimeout(800)}),'csv');
  if(!lx||!lc)bad('점검 결과 파일 없음');else chk(lc,lx,0);
  console.log('알림',await toast());
},process.env.DEV);
