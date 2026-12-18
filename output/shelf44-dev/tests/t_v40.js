const __ENV=require('./env.js');// v40 처음 쓰는 작업자: 입력자 확인 알림이 오류 색이 아님, 빈 목록 3단계 안내(지금 단계 표시)
// 사용: node t_v40.js ../../Shelf44.html
const {chromium}=require('playwright');
const file=process.argv[2];const errs=[];let bad=0;const ok=(c,m)=>{console.log((c?'통과 ':'실패 → 오류 ')+m);if(!c)bad++};
(async()=>{const br=await chromium.launch();
 try{const ctx=await br.newContext({viewport:{width:1120,height:610},hasTouch:true});
  await ctx.addInitScript(()=>{try{localStorage.setItem('slr-mode','field')}catch(e){}});await ctx.addInitScript({path:__dirname+'/ask61auto.js'});
  const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));await pg.goto(__ENV.fileUrl(file));await pg.waitForTimeout(700);
  await pg.fill('#nsName','2027 본청 지하서고');await pg.fill('#nsWho','김');await pg.fill('#nsCode','A');await pg.click('#nsGo');await pg.waitForTimeout(2300);
  const who=await pg.evaluate(()=>[...document.querySelectorAll('#toast .ts,#toastTop .ts')].filter(x=>/오늘 입력자/.test(x.innerText)).map(x=>x.className));
  ok(who.length===1&&!/\bw\b/.test(who[0]),'입력자 확인 알림이 보통 안내 색 '+JSON.stringify(who));
  const s1=await pg.evaluate(()=>{const l=[...document.querySelectorAll('#listBody .steps40 li')];return {n:l.length,on:l.findIndex(x=>x.classList.contains('on'))}});
  ok(s1.n===3&&s1.on===0,'서가 전: 3단계 중 1단계 표시 '+JSON.stringify(s1));
  await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(400);
  const s2=await pg.evaluate(()=>{const l=[...document.querySelectorAll('#listBody .steps40 li')];return {n:l.length,on:l.findIndex(x=>x.classList.contains('on')),done:l[0]?.classList.contains('done')}});
  ok(s2.n===3&&s2.on===1&&s2.done,'서가 고른 뒤: 1단계 완료, 2단계 표시 '+JSON.stringify(s2));
  await pg.fill('#fTitle','회의록');await pg.click('text=저장하고 다음 철');await pg.waitForTimeout(500);
  ok(await pg.evaluate(()=>!document.querySelector('#listBody .steps40')),'첫 철 저장 뒤 안내가 사라지고 목록이 보임');
  const w=await pg.evaluate(()=>{const d=document.createElement('div');d.className='ts w';d.innerHTML='<span>x</span>';document.querySelector('#toast').append(d);const c=getComputedStyle(d.firstChild,'::before').content;d.remove();return c});
  ok(w==='"!"','주의 알림 표시가 ! '+w);
 }catch(e){console.log('SCRIPT ERROR',e.message)}
 if(errs.length)console.log('Error: 페이지 오류 '+JSON.stringify(errs));if(bad)console.log('Error: '+bad+'건 실패');await br.close();process.exit(bad||errs.length?1:0)})();
