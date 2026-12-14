const OUT=require('path').join(__dirname,'out')+'/';require('fs').mkdirSync(OUT+'dl',{recursive:true});
const { chromium, devices } = require('playwright'); const seed=require('./seed.js');
module.exports = async (file, N, body, devName) => {
  const br=await chromium.launch();const ctx=await br.newContext({...(devName?devices[devName]:{viewport:{width:1440,height:900}}),acceptDownloads:true});
  await ctx.addInitScript(() => { try { localStorage.setItem('slr-mode', 'admin') } catch (e) {} });
  const pg=await ctx.newPage();const dialogs=[];pg.on('dialog',d=>{dialogs.push(d.type()+':'+d.message().slice(0,100));d.accept()});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('C:'+m.text().slice(0,150))});
  await pg.goto('file://'+file);await pg.waitForTimeout(700);await pg.fill('#nsName','시험');await pg.fill('#nsOrg','기관');await pg.fill('#nsWho','김');await pg.click('#nsGo');await pg.waitForTimeout(400);
  const tab=t=>pg.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);
  await tab('input');await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(60);await pg.fill('#fTitle','철1');await pg.fill('#fY1','2010');await pg.press('#fTitle','Enter');await pg.waitForTimeout(200);
  if(N>1){const p=seed(pg,N);for(let i=0;i<30;i++){await pg.waitForTimeout(250);const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b)await b.click();if(i>6&&!(await pg.$('#modal.on')))break}await p;}
  const modal=async(which='last')=>{const m=await pg.$('#modal.on');if(!m)return null;const t=(await pg.innerText('#modalBox')).replace(/\s+/g,' ').slice(0,220);const bs=await pg.$$('#modalBox .acts button');const b=which==='first'?bs[0]:typeof which==='string'&&which!=='last'?(await pg.$('#modalBox .acts button:has-text("'+which+'")'))||bs[bs.length-1]:bs[bs.length-1];if(b)await b.click();await pg.waitForTimeout(150);return t};
  const toast=()=>pg.evaluate(()=>document.querySelector('#toast')?.innerText?.replace(/\s+/g,' ')||'');
  const dl=async(fn)=>{const [d]=await Promise.all([pg.waitForEvent('download',{timeout:8000}).catch(()=>null),fn()]);if(!d)return null;const p=OUT+'dl/'+(globalThis.DLN||'')+'_'+d.suggestedFilename();await d.saveAs(p);return p};
  try{await body({pg,tab,modal,toast,dl,dialogs,errs,S:pg.evaluate.bind(pg)})}catch(e){console.log('SCRIPT ERROR',e.message.split('\n')[0])}
  console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close();
};
