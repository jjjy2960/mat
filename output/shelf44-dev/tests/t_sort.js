const OUT=require('path').join(__dirname,'out')+'/';require('fs').mkdirSync(OUT+'dl',{recursive:true});
const run=require('./base.js');
run(process.argv[2],+process.env.N||300,async({pg,tab,modal,toast,dl,card})=>{
  await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
  globalThis.DLN='ledger';let f=await dl(async()=>{await card('outLedger');await pg.click('#outLedger');await pg.waitForTimeout(400);await modal('last')});
  require('fs').copyFileSync(f,f+'.xlsx');f=f+'.xlsx';
  await tab('check');await pg.waitForTimeout(300);
  const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);
  if(!fc){console.log('파일 선택창 없음');return}
  const t0=Date.now();await fc.setFiles(f);
  for(let i=0;i<20;i++){await pg.waitForTimeout(300);const m=await pg.$('#modal.on');if(m){const t=(await pg.innerText('#modalBox')).replace(/\s+/g,' ').slice(0,260);console.log('대장 모달:',t);const b=await pg.$$('#modalBox .acts button');await b[b.length-1].click()}}
  const chk=()=>pg.evaluate(()=>{const a=[...window.__slr.I.values()].filter(x=>x.lsn);const c={};for(const x of a)c[x.chk||'미점검']=(c[x.chk||'미점검']||0)+1;return JSON.stringify(c)});
  const a0=await pg.$('#ckAllOk');if(a0){await a0.click();await pg.waitForTimeout(300);await modal('last')}
  const before=await chk();console.log('점검 기록',before);
  if(await pg.evaluate(()=>document.body.classList.contains("one32"))){console.log("간편 작업 켜짐 → 끔");await pg.evaluate(()=>document.querySelector("#simple32").click());await pg.waitForTimeout(400)}
  await pg.click('#ckBody [data-cv="sort"]');await pg.waitForTimeout(400);
  const info=()=>pg.evaluate(()=>{const b=document.querySelector('#ckBody');const vis=e=>e.getClientRects().length>0;
    return {grp:[...b.querySelectorAll('.g44h')].map(t=>t.textContent.replace(/\s+/g,' ').trim().slice(0,50)).slice(0,3),ngrp:b.querySelectorAll('.g44h').length,open:b.querySelectorAll('.g44.on').length,
      rows:b.querySelectorAll('.t44 tbody tr').length,btns:[...b.querySelectorAll('button')].filter(vis).length,more:b.querySelector('#s44more')?.textContent.trim()||'',
      st:[...b.querySelectorAll('[data-st44]')].map(x=>x.textContent.trim()).join(','),xl:b.querySelector('#s44xl')?.textContent.trim(),h:Math.round(document.documentElement.scrollHeight/innerHeight*10)/10}});
  const I0=await info();console.log('처음(묶음만)',JSON.stringify(I0));if(I0.rows!==0)console.log('Error: 처음부터 행이 펼쳐짐');
  await pg.click('.g44h');await pg.waitForTimeout(300);const I1=await info();console.log('첫 묶음 펼침',JSON.stringify(I1));if(I1.open!==1||I1.rows<1||I1.rows>50)console.log('Error: 펼침');
  if(I1.more){await pg.click('#s44more');await pg.waitForTimeout(300);console.log('더 보기 후 행',(await info()).rows)}
  const hs=await pg.$$('.g44h');await hs[1].click();await pg.waitForTimeout(300);const I2=await info();console.log('둘째 묶음 펼침',I2.open,'행',I2.rows);if(I2.open!==1)console.log('Error: 한 묶음만 열려야 함');
  await pg.selectOption('#s44k1','ret');await pg.waitForTimeout(300);console.log('보존기간별',JSON.stringify(await info()));
  await pg.selectOption('#s44k2','y2');await pg.waitForTimeout(300);
  await pg.click('[data-st44="left"]');await pg.waitForTimeout(300);console.log('미점검만 엑셀 단추',(await info()).xl);
  await pg.click('[data-st44="있음"]');await pg.waitForTimeout(300);const I3=await info();console.log('있음만',I3.xl,'묶음',I3.ngrp);
  await pg.click('[data-st44="all"]');await pg.waitForTimeout(300);
  await pg.fill('#s44q','철1');await pg.waitForTimeout(600);const I4=await info();console.log('검색 철1 행',I4.rows,I4.xl);
  await pg.fill('#s44q','');await pg.waitForTimeout(600);
  globalThis.DLN='sort';let x=await dl(async()=>{await pg.click('#s44xl');await pg.waitForTimeout(500);await modal('last')});
  if(x){require('fs').copyFileSync(x,OUT+'sort.xlsx');console.log('엑셀',OUT+'sort.xlsx')}else console.log('Error: 엑셀 없음');
  await pg.click('.g44h');await pg.waitForTimeout(300);
  await pg.screenshot({path:OUT+'sort_'+(process.env.DEV||'pc').replace(/ /g,'_')+'.png'});
  const g=await pg.$('#ckBody [data-go44]');if(g){const t=await g.innerText();await g.click();await pg.waitForTimeout(400);console.log('서가 단추',t.trim(),'→ 보기',await pg.evaluate(()=>document.querySelector('#ckBody [data-cv][aria-pressed=true]')?.textContent.trim()))}
  {const same=(await chk())===before;console.log('점검 기록 그대로',same?'예':'아니오 → 오류')}
},process.env.DEV);
