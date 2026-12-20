// 저장 실패 뒤 새로 고침 — 실제 크롬처럼 디스크에 남는 프로필(persistent)로. 사용: N=16 node savefail_profile.js <html>
const {chromium}=require('playwright');const fs=require('fs');const os=require('os');const path=require('path');
(async()=>{let lost=0,empty=0;const N=+(process.env.N||16);
for(let i=0;i<N;i++){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'slr-prof-'));const ctx=await chromium.launchPersistentContext(dir,{viewport:{width:1440,height:900}});
 await ctx.addInitScript(()=>{try{localStorage.setItem('slr-mode','admin')}catch(e){}});await ctx.addInitScript({path:__dirname+'/../ask61auto.js'});const pg=ctx.pages()[0]||await ctx.newPage();pg.on('dialog',d=>d.accept().catch(()=>{}));const w=n=>pg.waitForTimeout(n);
 await pg.goto('file://'+process.argv[2]);await w(700);await pg.fill('#nsName','시험');await pg.fill('#nsOrg','기관');await pg.fill('#nsWho','김');await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo');await w(400);
 const save=async t=>{await pg.evaluate(()=>document.querySelector('#tabs button[data-t=input]').click());await w(120);await pg.fill('#fTitle',t);await pg.fill('#fY1','2012');await pg.press('#fTitle','Enter');await w(350)};
 await pg.fill('#inShelf','01-01').catch(()=>{});await pg.press('#inShelf','Enter').catch(()=>{});await save('철1');await pg.evaluate(()=>__slr.flush());
 await pg.evaluate(()=>{const o=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(s,m,...r){if(m==='readwrite')throw new DOMException('시험','QuotaExceededError');return o.call(this,s,m,...r)}});
 for(let k=0;k<3;k++)await save('저장실패'+k);await w(1500);await pg.reload();await w(2000);
 const r=await pg.evaluate(()=>({n:[...__slr.I.values()].filter(x=>/^저장실패/.test(x.title)).length,all:__slr.I.size})).catch(()=>({n:-1}));if(r.n!==3){lost++;console.log(' '+i+'번째: '+JSON.stringify(r))}
 await ctx.close();fs.rmSync(dir,{recursive:true,force:true})}
console.log((lost?'Error: ':'ok  ')+'디스크 프로필 · 저장 실패 뒤 새로 고침 '+N+'번 중 잃음 '+lost)})()
