const __ENV=require('./env.js');// 12-15d 빠른 수정 확인: 조사 전 탭, 첫 화면 단추 위치, 목록 만들기 후 입력, 빠른 줄 기본값, 도면 아이콘, 현장 모드 휴대폰 메뉴, 화면 설정 창 높이
const {chromium,devices}=require('playwright');
(async()=>{const F=process.argv[2];const br=await chromium.launch();
 for(const dev of ['PC','iPhone 13','Galaxy Tab S4']){
  const ctx=await br.newContext(dev==='PC'?{viewport:{width:1440,height:900}}:devices[dev]);const pg=(await ctx.addInitScript({path:__dirname+'/ask61auto.js'}),await ctx.newPage());const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(__ENV.fileUrl(F));await pg.waitForTimeout(800);
  const vis=await pg.evaluate(()=>[...document.querySelectorAll('#tabs button[data-t]')].filter(b=>b.getClientRects().length).map(b=>b.dataset.t));
  const go=await pg.evaluate(()=>{const b=document.querySelector('#nsGo').getBoundingClientRect();return Math.round(b.bottom)+'/'+innerHeight});
  console.log(dev,'조사 전 보이는 탭',JSON.stringify(vis),'만들기 단추 아래끝/화면',go);if(vis.some(t=>t!=='start'))console.log('  조사 전 다른 탭 보임 → 오류');{const [a,b]=go.split('/').map(Number);const jn=await pg.evaluate(()=>{const e=document.querySelector('#nsJoin35');return e&&e.getClientRects().length?Math.round(e.getBoundingClientRect().bottom):9e9});/* v83: v82부터 휴대폰은 [받은 파일로 참여하기]가 맨 위, 새 조사 칸은 스크롤 아래 → 첫 화면에 둘 중 하나의 주 단추가 보이면 됨(PC·태블릿은 만들기 단추가 보여야 함) */if(dev==='iPhone 13'?(a>b&&jn>b):a>b)console.log('  만들기 단추가 화면 밖 → 오류')}
  await pg.fill('#nsName','시험');await pg.fill('#nsWho','김');await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo');await pg.waitForTimeout(900);
  {const q=await pg.evaluate(()=>document.querySelector('#modal.on #modalBox h3')?.textContent||'');if(!q.includes('무엇을 하나요'))console.log('  Error: 만든 뒤 층 질문이 안 나옴');await pg.evaluate(()=>[...document.querySelectorAll('#modalBox .acts button')].find(b=>b.textContent.includes('관리 모드')).click());await pg.waitForTimeout(300)}
  const t=await pg.evaluate(()=>document.body.dataset.tab);const vis2=await pg.evaluate(()=>[...document.querySelectorAll('#tabs button[data-t]')].filter(b=>b.getClientRects().length).length);
  const bar=await pg.evaluate(()=>[...document.querySelectorAll('#bar32 button')].filter(b=>b.getClientRects().length).map(b=>b.textContent.trim()).slice(0,6));
  if(t!=='input')console.log('  목록 만들기 후 입력 아님 → 오류');if(bar.includes('대장 점검'))console.log('  목록 조사 빠른 줄에 대장 점검 → 오류');console.log('  목록 만들기 후 탭',t,'보이는 탭 수',vis2,'빠른 줄',JSON.stringify(bar),'도면 아이콘',await pg.evaluate(()=>!!document.querySelector('#tabs button[data-t=draw] .ti')));
  if(dev==='iPhone 13'){await pg.evaluate(()=>{localStorage.setItem('slr-mode','field')});await pg.reload();await pg.waitForTimeout(900);
    await pg.click('#menu44');await pg.waitForTimeout(400);{const m=await pg.evaluate(()=>[...document.querySelectorAll('[data-page44]')].map(b=>b.textContent.trim()));console.log('  현장 모드 메뉴 탭',m.join(','));if(m.length>6)console.log('  현장 모드인데 메뉴 탭이 많음 → 오류')}await pg.keyboard.press('Escape')}
  if(dev==='PC'){if(!(await pg.isVisible('#uxPrefs'))&&(await pg.$('#more16b')))await pg.click('#more16b');await pg.click('#uxPrefs');await pg.waitForTimeout(400);{const h=await pg.evaluate(()=>Math.round(document.querySelector('#modalBox').getBoundingClientRect().height));console.log('  화면 설정 창 높이',h);if(h>880)console.log('  화면 설정 창이 화면보다 큼 → 오류')}await pg.keyboard.press('Escape')}
  console.log('  errs',JSON.stringify(errs));await ctx.close()}
 await br.close()})();
