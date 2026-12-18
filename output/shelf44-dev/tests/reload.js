const __ENV=require('./env.js');const { chromium, devices } = require('playwright');
(async()=>{for (const D of [null,'iPhone 13']){const br=await chromium.launch();const ctx=await br.newContext(D?devices[D]:{});await ctx.addInitScript(() => { try { localStorage.setItem('slr-mode', 'admin') } catch (e) {} });const pg=(await ctx.addInitScript({path:__dirname+'/ask61auto.js'}),await ctx.newPage());pg.on('dialog',d=>d.accept());const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto(__ENV.fileUrl(process.argv[2]));await pg.waitForTimeout(700);await pg.fill('#nsName','시험');await pg.fill('#nsOrg','기관');await pg.fill('#nsWho','김');await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo');await pg.waitForTimeout(400);
await pg.evaluate(()=>document.querySelector('#tabs button[data-t=input]').click());
for(let i=1;i<=5;i++){await pg.fill('#inShelf','01-0'+i);await pg.press('#inShelf','Enter');await pg.waitForTimeout(60);await pg.fill('#fTitle','철'+i);await pg.fill('#fY1','2010');await pg.press('#fTitle','Enter');await pg.waitForTimeout(60)}
const n1=await pg.evaluate(()=>window.__slr.I?window.__slr.I.size:[...document.querySelectorAll('*')].length);
await pg.reload();await pg.waitForTimeout(1200);
await pg.waitForTimeout(2500);const n2=await pg.evaluate(()=>[window.__slr.I?.size, !!window.__slr.M, document.body.innerText.slice(0,200).replace(/\s+/g,' '), localStorage.getItem('slr-idb'), Object.keys(localStorage).join(',')]);
console.log(D||'pc','before',n1,'after reload',n2,'errs',errs);await br.close()}})();
