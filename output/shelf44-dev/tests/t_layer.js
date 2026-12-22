const __ENV=require('./env.js');// 12-15e 두 층 구조: 처음 질문, 띠 표시, 층 전환, 현장 층에서 숨기는 것, 메뉴, 새로고침 후 유지
const goMode=async(pg)=>{if(await pg.evaluate(()=>document.documentElement.dataset.screen==='phone')){await pg.click('#menu44');await pg.waitForTimeout(400);await pg.click('#sheet44 [data-btn44=chipMode]');return}/* v109: 휴대폰은 띠 없이 [현장 메뉴] 안 */if(!(await pg.evaluate(()=>!!document.querySelector('#layerGo45')?.getClientRects().length))){await pg.click('#more16b');await pg.waitForTimeout(300)}await pg.click('#layerGo45')};/* v100: 태블릿·PC는 모드 바꾸기 단추가 [설정 ▾] 안 */
const {chromium,devices}=require('playwright');
(async()=>{const F=process.argv[2];const br=await chromium.launch();const bad=m=>console.log('  Error: '+m);
 for(const dev of ['PC','Galaxy Tab S4','iPhone 13']){
  const ctx=await br.newContext(dev==='PC'?{viewport:{width:1440,height:900}}:devices[dev]);const pg=(await ctx.addInitScript({path:__dirname+'/ask61auto.js'}),await ctx.newPage());const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(__ENV.fileUrl(F));await pg.waitForTimeout(700);
  await pg.click('input[name=nsKind][value=ledger]');await pg.fill('#nsName','층시험');await pg.fill('#nsWho','김');
  // 대장 조사는 파일 고르기가 먼저 → 만든 직후 질문 없음, 새로고침하면 질문
  pg.on('filechooser',()=>{});await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo');await pg.waitForTimeout(900);
  await pg.evaluate(()=>{const m=document.querySelector('#modal.on');if(m)m.querySelector('.acts button:last-child')?.click()});
  await pg.reload();await pg.waitForTimeout(1500);
  const q=await pg.evaluate(()=>document.querySelector('#modal.on #modalBox')?.textContent||'');
  if(!q.includes('무엇을 하나요'))bad('저장된 층이 없는데 질문이 안 나옴');
  await pg.evaluate(()=>[...document.querySelectorAll('#modalBox .acts button')].find(b=>b.textContent.includes('현장 모드')).click());await pg.waitForTimeout(500);
  const f=await pg.evaluate(()=>({mode:localStorage.getItem('slr-mode'),band:document.querySelector('#layer45')?.textContent||'',bandVis:!!document.querySelector('#layer45')?.getClientRects().length,
    tab:document.body.dataset.tab,simple:document.body.classList.contains('simple32'),op:!!document.querySelector('#opOpen')?.getClientRects().length,
    old:['simple32','uxFocus','focus36','chipMode'].filter(i=>document.getElementById(i)?.getClientRects().length),nav:!document.querySelector('#mobile44').hidden,
    bh:(()=>{const g=document.querySelector('#layerGo45'),pop=document.querySelector('#more16p');const open=pop&&pop.contains(g)&&pop.hidden;if(open)pop.hidden=false;const h=Math.round(g.getBoundingClientRect().height);if(open)pop.hidden=true;return h})(),scr:document.documentElement.dataset.screen,menu:document.querySelector('#menu44').innerText.trim()}));
  console.log(dev,'현장 층',JSON.stringify(f));
  if(f.mode!=='field')bad('현장 층 저장 안 됨');if(!f.band.includes('현장 모드')||!(f.scr==='phone'?!f.bandVis&&f.menu==='현장 메뉴':f.bandVis))bad('현장 층 띠 안 보임');if(f.op)bad('현장 층에서 작업 도구 보임');
  if(f.old.length)bad('예전 모드 단추가 보임 '+f.old);if(!f.nav)bad('현장 층 아래 막대 없음');if(f.scr!=='phone'&&f.bh<(f.scr==='pc'?36:44))bad('층 단추가 너무 작음 '+f.bh+'px') /* v83: v79부터 PC(마우스)는 38px, 터치 기기만 44px 이상 */;if(f.tab!=='check')bad('현장 층 시작 탭이 점검이 아님');
  await pg.click('#menu44');await pg.waitForTimeout(400);
  const m=await pg.evaluate(()=>({tabs:[...document.querySelectorAll('[data-page44]')].map(b=>b.dataset.page44),tools:[...document.querySelectorAll('[data-btn44]')].map(b=>b.textContent.trim())}));
  console.log('  현장 층 메뉴',JSON.stringify(m));if(m.tabs.some(t=>['tidy','out','codes'].includes(t)))bad('현장 층 메뉴에 관리 탭');if(m.tools.includes('전체 도구'))bad('현장 층 메뉴에 전체 도구');
  await pg.keyboard.press('Escape');await pg.waitForTimeout(300);
  await pg.reload();await pg.waitForTimeout(1500);
  const r=await pg.evaluate(()=>({modal:!!document.querySelector('#modal.on'),band:document.querySelector('#layer45')?.textContent||''}));
  if(r.modal)bad('층을 고른 뒤에도 다시 물음');if(!r.band.includes('현장 모드'))bad('새로고침 후 현장 층 유지 안 됨');
  await goMode(pg);await pg.waitForTimeout(500);
  const a=await pg.evaluate(()=>({mode:localStorage.getItem('slr-mode'),band:document.querySelector('#layer45').textContent,tabs:[...document.querySelectorAll('#tabs button[data-t]')].filter(b=>b.getClientRects().length).length,simple:document.body.classList.contains('simple32'),op:!!document.querySelector('#opOpen')?.getClientRects().length}));
  console.log('  관리 층',JSON.stringify(a));if(a.mode!=='admin'||!a.band.includes('관리 모드'))bad('관리 층 전환 안 됨');if(a.simple)bad('관리 층인데 간편 화면');
  if(dev==='PC'&&(a.tabs<9||!a.op))bad('PC 관리 층에서 탭이나 작업 도구가 안 보임');
  await pg.screenshot({path:'out/layer_'+dev.replace(/ /g,'_')+'.png'});
  console.log('  errs',JSON.stringify(errs));await ctx.close()}
 await br.close()})();
