const OUT=require('path').join(__dirname,'out')+'/';require('fs').mkdirSync(OUT+'dl',{recursive:true});
const run=require('./base.js');
run(process.argv[2],300,async({pg,tab,modal,toast,dl})=>{
  await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
  globalThis.DLN='ledger';let f=await dl(async()=>{await pg.click('#outLedger');await pg.waitForTimeout(400);await modal('last')});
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
  const info=()=>pg.evaluate(()=>{const b=document.querySelector('#ckBody');return {grp:[...b.querySelectorAll('tr.grp44')].map(t=>t.textContent.replace(/\s+/g,' ').trim().slice(0,40)).slice(0,4),ngrp:b.querySelectorAll('tr.grp44').length,rows:b.querySelectorAll('tbody tr:not(.grp44)').length,chips:[...b.querySelectorAll('[data-g44]')].map(x=>x.dataset.g44+'|'+x.textContent.trim()).slice(0,6)}});
  console.log('실과별',JSON.stringify(await info()));
  await pg.selectOption('#s44k1','ret');await pg.waitForTimeout(300);console.log('보존기간별',JSON.stringify(await info()));
  await pg.selectOption('#s44k2','y2');await pg.waitForTimeout(300);
  const ch=await pg.$$('[data-g44]');if(ch[1]){await ch[1].click();await pg.waitForTimeout(300);console.log('묶음 칩2',JSON.stringify(await info()))}
  await pg.click('[data-g44="*"]');await pg.waitForTimeout(300);console.log('전체 칩',(await info()).rows);
  await pg.selectOption('#s44st','left');await pg.waitForTimeout(300);
  console.log('미점검만',(await info()).rows);
  await pg.selectOption('#s44st','있음').catch(e=>console.log('opt?',e.message.slice(0,60)));await pg.waitForTimeout(300);console.log('있음만',(await info()).rows);
  await pg.selectOption('#s44st','all').catch(()=>{});await pg.waitForTimeout(300);
  await pg.fill('#s44q','철1');await pg.waitForTimeout(600);console.log('검색 철1',(await info()).rows);
  await pg.fill('#s44q','');await pg.waitForTimeout(600);
  console.log('페이지 단추',await pg.evaluate(()=>[...document.querySelectorAll('#ckBody button')].filter(b=>/이전|다음/.test(b.textContent)).map(b=>b.textContent.trim()+(b.disabled?'(꺼짐)':'')).join(',')));
  globalThis.DLN='sort';let x=await dl(async()=>{await pg.click('#s44xl');await pg.waitForTimeout(500);await modal('last')});
  if(x){require('fs').copyFileSync(x,OUT+'sort.xlsx');console.log('엑셀',OUT+'sort.xlsx')}else console.log('엑셀 없음');
  await pg.evaluate(()=>document.querySelector('.sort44 .chips')?.scrollIntoView());await pg.waitForTimeout(200);
  await pg.screenshot({path:OUT+'sort_'+(process.env.DEV||'pc').replace(/ /g,'_')+'.png'});
  const g=await pg.$('#ckBody [data-go44]');if(g){const t=await g.innerText();await g.click();await pg.waitForTimeout(400);console.log('서가 단추',t.trim(),'→ 화면',await pg.evaluate(()=>window.__slr&&document.querySelector('#ckBody [data-cv][aria-pressed=true],#ckBody [data-cv][aria-current]')?.textContent.trim()),'서가',await pg.evaluate(()=>document.querySelector('#ckBody h3,#ckBody .shelfHead')?.textContent.trim().slice(0,30)))}
  {const same=(await chk())===before;console.log('점검 기록 그대로',same?'예':'아니오 → 오류')}
},process.env.DEV);
