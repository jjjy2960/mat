const __ENV=require('./env.js');const OUT=require('path').join(__dirname,'out')+'/';require('fs').mkdirSync(OUT+'dl',{recursive:true});
const run=require('./base.js');
// 출력 탭 목록대장: 생산부서(실과)별 시트 나누기
run(process.argv[2],120,async({pg,tab,modal,dl})=>{
  // 시트 이름에 못 쓰는 글자, 아주 긴 부서 이름, 빈 부서 시험
  await pg.evaluate(()=>{const a=[...window.__slr.I.values()].filter(x=>x.dev!=='LEDGER');a[0].dept='기획/예산:과';a[1].dept='아주아주아주아주아주아주아주아주아주아주아주아주긴부서이름입니다과';a[2].dept='아주아주아주아주아주아주아주아주아주아주아주아주긴부서이름입니다팀';a[3].dept=''});
  await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
  await pg.check('#outSplit45');await pg.selectOption('#outSort','ret');
  await tab('tidy');await tab('out');console.log('탭 이동 후 체크 유지',await pg.isChecked('#outSplit45'));
  globalThis.DLN='split';const f=await dl(async()=>{await pg.click('#outForm');await pg.waitForTimeout(700);await modal('last');await modal('last')});
  console.log('안내',await pg.innerText('#outMsg'));
  if(f){require('fs').copyFileSync(f,OUT+'out_split.xlsx');console.log('파일',require('path').basename(f))}else console.log('Error: 파일 없음');
  if(f)console.log(String(__ENV.pyRun([require('path').join(__dirname,'chk_outsplit.py'),OUT+'out_split.xlsx']).stdout).trim());
  await pg.uncheck('#outSplit45');
  globalThis.DLN='nosplit';const g=await dl(async()=>{await pg.click('#outForm');await pg.waitForTimeout(500);await modal('last');await modal('last')});
  if(g)require('fs').copyFileSync(g,OUT+'out_nosplit.xlsx');console.log('끄면 안내',await pg.innerText('#outMsg'));
});
