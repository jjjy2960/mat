// 12-15j 출력 탭 카드: 목록대장 · 이관목록 · (점검 결과) · 보고서 · 그 밖의 출력, 고른 카드만 보임, 이관목록 저장·보고서 단추 동작
const run=require('./base.js');
const DEV=process.env.DEV||undefined;
run(process.argv[2],+process.env.N||120,async({pg,tab,modal,dl,card})=>{
  const bad=m=>console.log('Error: '+m);
  await tab('out');await pg.waitForTimeout(500);
  const info=()=>pg.evaluate(()=>{const vis=e=>!!e&&e.getClientRects().length>0;
    return {cards:[...document.querySelectorAll('#cards48 .k48')].map(b=>b.querySelector('b').textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')),
      list:vis(document.querySelector('#outForm')),tf:vis(document.querySelector('#tfPan48')),tfBtn:[...document.querySelectorAll('#tfPan48 button')].filter(vis).map(b=>b.textContent.trim()),
      rp:vis(document.querySelector('#rpPan')),au:vis(document.querySelector('#auPan')),rep:vis(document.querySelector('#rep48')),so:vis(document.querySelector('#soPan')),more:vis(document.querySelector('#outMore'))&&document.querySelector('#outMore').open,
      led:vis(document.querySelector('#outLedX')),h:Math.round(document.querySelector('#t-out').scrollHeight/innerHeight*10)/10}});
  const a=await info();console.log('처음',JSON.stringify(a));
  if(a.cards.join(',')!=='목록대장*,이관목록,보고서,검수,보존기간 경과,그 밖의 출력')bad('카드 이름·순서·기본값');if(!a.list||a.tf||a.rp||a.so)bad('목록대장 카드인데 다른 판이 보임');
  await pg.click('[data-k48=tf]');await pg.waitForTimeout(200);const b=await info();console.log('이관목록',JSON.stringify({tf:b.tf,list:b.list,btn:b.tfBtn}));
  if(!b.tf||b.list||!b.tfBtn.some(t=>t.includes('이관목록 엑셀 저장')))bad('이관목록 카드');
  globalThis.DLN='tf48';const f=await dl(async()=>{await pg.click('#tfPan48 button:has-text("이관목록 엑셀 저장")');await pg.waitForTimeout(500);await modal('last')});console.log('  이관목록 파일',!!f);if(!f)bad('이관목록 저장 안 됨');
  await pg.click('[data-k48=rep]');await pg.waitForTimeout(200);const c=await info();console.log('보고서',JSON.stringify({rep:c.rep,rp:c.rp,au:c.au,list:c.list}));if(!c.rep||!c.rp||c.au||c.list)bad('보고서 카드');
  /* v43: 표본 검수는 따로 '검수' 카드 */await pg.click('[data-k48=au]');await pg.waitForTimeout(200);{const e=await info();if(!e.au||e.rp||e.list)bad('검수 카드: '+JSON.stringify({au:e.au,rp:e.rp}))}await pg.click('[data-k48=rep]');await pg.waitForTimeout(200);
  await pg.click('#rep48 [data-p54=preview]');await pg.waitForTimeout(600);const r=await pg.evaluate(()=>{const d=document.querySelector('dialog#print54[open]');return {t:d?.querySelector('b')?.textContent||'',x:document.querySelectorAll('#print54 #excel54').length,f:document.querySelectorAll('#full54,#rep48a,#rep48b').length}});console.log('  결과보고서',JSON.stringify(r));if(r.t!=='결과보고서'||r.x!==1||r.f)bad('결과보고서 창(제목·Excel 단추 1개·옛 단추 없음)');
  await pg.keyboard.press('Escape');await pg.waitForTimeout(300);if(await pg.$('dialog#print54[open]'))bad('결과보고서 창이 Esc로 안 닫힘');
  await pg.click('[data-k48=more]');await pg.waitForTimeout(200);const d=await info();console.log('그 밖의 출력',JSON.stringify({so:d.so,more:d.more}));if(!d.so||!d.more)bad('그 밖의 출력 카드');
  await tab('hub');await tab('out');await pg.waitForTimeout(300);if(!(await info()).cards.includes('그 밖의 출력*'))bad('탭을 옮겼다 오면 고른 카드가 바뀜');
  // 대장 불러오면 점검 결과 카드
  await pg.click('[data-k48=list]');await pg.waitForTimeout(200);
  globalThis.DLN='c48';let x=await dl(async()=>{await card('outLedger');await pg.click('#outLedger');await pg.waitForTimeout(400);await modal('last')});require('fs').copyFileSync(x,x+'.xlsx');x=x+'.xlsx';
  await tab('check');await pg.waitForTimeout(300);
  const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);if(!fc){bad('파일 선택창 없음');return}
  await fc.setFiles(x);for(let i=0;i<20;i++){await pg.waitForTimeout(300);if(await pg.$('#modal.on')){const bs=await pg.$$('#modalBox .acts button');await bs[bs.length-1].click()}}
  await tab('out');await pg.waitForTimeout(400);const e=await info();console.log('대장 뒤 카드',JSON.stringify(e.cards));if(!e.cards.some(t=>t.startsWith('점검 결과')))bad('점검 결과 카드 없음');
  await pg.click('[data-k48=chk]');await pg.waitForTimeout(200);const g=await info();console.log('점검 결과',JSON.stringify({led:g.led,list:g.list,h:g.h}));if(!g.led||g.list)bad('점검 결과 카드');
  await pg.screenshot({path:require('path').join(__dirname,'out','outcards_'+(DEV||'PC').replace(/ /g,'_')+'.png')});
},DEV);
