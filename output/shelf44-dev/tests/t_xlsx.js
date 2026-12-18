const __ENV=require('./env.js');// v13 엑셀 엄격 검사: 특이한 글자(제어 문자, 4만 자, 끊긴 대리쌍, 수식 모양)를 넣고 종합보고서·목록대장·관리자 보고서를 만들어
// tools/xlsx_strict.py(엑셀이 "복구" 창을 띄우는 원인 검사)로 확인. N=6000이면 대용량 작성기(excel30) 경로.
const run=require('./base.js'),fs=require('fs'),cp=require('child_process');
run(process.argv[2],+process.env.N||60,async({pg,tab,dl,card,modal})=>{
  const bad=m=>console.log('Error: '+m);
  await pg.evaluate(()=>{const a=[...window.__slr.I.values()];a[0].title='제어\u000b문자\u0001 철 📁';a[1].title='=1+1';a[2].title='x'.repeat(40000);a[3].note='줄\r\n바꿈';a[4].title='_x000B_ 글자 & <태그>';a[5].title='끊긴 \ud83d 대리쌍';a[6].dept='부서[1]/과:*?'});
  const chk=(p,what)=>{if(!p)return bad(what+' 파일 없음');const q=p+'.xlsx';fs.copyFileSync(p,q);const r=__ENV.pyRun(['-I',__dirname+'/../tools/xlsx_strict.py',q]);const o=String(r.stdout).trim();console.log(what,'→',o.split('\n')[0].split('  ')[0]);if(r.status)bad(what+' '+o.replace(/\n/g,' ').slice(0,300))};
  globalThis.DLN='xlRep';chk(await dl(async()=>{await pg.evaluate(()=>opRun('report'));await pg.waitForTimeout(+process.env.N>1000?6000:1500)}),'종합보고서');
  if(!(+process.env.N>1000)){
    await tab('out');await pg.waitForTimeout(400);
    globalThis.DLN='xlAdm';const pr=await dl(async()=>{await pg.evaluate(()=>document.querySelector('#rep48 [data-p54=preview]').click());await pg.waitForTimeout(500);await pg.click('#excel54');await pg.waitForTimeout(1500)});chk(pr,'결과보고서(창에서)');
    if(pr){const r=__ENV.pyRun(['-I','-c','import zipfile,re,sys;print(",".join(re.findall(r\'<sheet [^>]*?name="([^"]+)"\',zipfile.ZipFile(sys.argv[1]).read("xl/workbook.xml").decode())))',pr]);const nm=String(r.stdout).trim();console.log('  시트',nm);if(nm!=='조사 개요,서가 현황,작업자 실적,확인 필요,납품 검사,품질 후보,실물 위치')bad('결과보고서 시트 구성 '+nm)}
    globalThis.DLN='xlLed';chk(await dl(async()=>{await pg.evaluate(()=>document.getElementById('outLedger').click());await pg.waitForTimeout(600);await modal('last')}),'목록대장');
    globalThis.DLN='xlWork';chk(await dl(async()=>{await pg.evaluate(()=>document.getElementById('outWork').click());await pg.waitForTimeout(600);await modal('last')}),'전체 작업목록');
  }
},process.env.DEV);
