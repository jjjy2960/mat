// v88: 한 창 잠금 실패 알림, 화면 켜 둠 이중 요청 — 브라우저 기능을 바꿔 놓고 여는 시험
const __ENV=require('./env.js');const {chromium}=require('playwright');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
(async()=>{const br=await chromium.launch();try{
 // 3) navigator.locks.request 가 실패하는 브라우저: 말없이 열리면 안 되고 알림이 떠야 함
 {const ctx=await br.newContext({viewport:{width:1440,height:900}});
  await ctx.addInitScript(()=>{try{localStorage.setItem('slr-mode','admin')}catch(e){}
   const seen=[];window.__toasts88=seen;new MutationObserver(()=>{const t=document.querySelector('#toast');if(t&&t.innerText.trim())seen.push(t.innerText.trim())}).observe(document,{subtree:true,childList:true,characterData:true});
   if(navigator.locks)navigator.locks.request=()=>Promise.reject(new DOMException('막힘','SecurityError'))});
  const pg=await ctx.newPage();await pg.goto(__ENV.fileUrl(process.argv[2]));await pg.waitForTimeout(3500);
  const t=await pg.evaluate(()=>window.__toasts88.join(' | '));ok(/한 창에서만 열기/.test(t),'잠금 실패 알림 → '+t.slice(0,160));await ctx.close()}
 // 4) 화면 켜 둠: 빠르게 두 번 불려도 요청은 한 번
 {const ctx=await br.newContext({viewport:{width:1440,height:900}});
  await ctx.addInitScript(()=>{try{localStorage.setItem('slr-mode','admin')}catch(e){}window.__wl88=0;
   Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:()=>{window.__wl88++;return new Promise(r=>setTimeout(()=>r(Object.assign(new EventTarget(),{release:()=>Promise.resolve()})),200))}}})});
  await ctx.addInitScript({path:__dirname+'/ask61auto.js'});
  const pg=await ctx.newPage();await pg.goto(__ENV.fileUrl(process.argv[2]));await pg.waitForTimeout(700);
  await pg.fill('#nsName','시험');await pg.fill('#nsOrg','기관');await pg.fill('#nsWho','김');await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo');await pg.waitForTimeout(800);
  await pg.evaluate(()=>{document.body.dataset.tab='start'});await pg.waitForTimeout(500);
  await pg.evaluate(()=>{window.__wl88=0;document.body.dataset.tab='input';document.dispatchEvent(new Event('visibilitychange'));document.dispatchEvent(new Event('visibilitychange'))});
  await pg.waitForTimeout(700);const n=await pg.evaluate(()=>window.__wl88);ok(n===1,'화면 켜 둠 요청 횟수(빠르게 두 번 불림) → '+n);await ctx.close()}
}catch(e){console.log('SCRIPT ERROR '+e.message)}finally{await br.close();if(bad.length)console.log('실패 '+bad.length+'건')}})();
