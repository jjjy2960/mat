const L=require('./lib.js');const fs=require('fs');
const [dev,kind,mode]=process.argv.slice(2);const LED=__dirname+'/ledger.xlsx';
(async()=>{const {br,pg,errs}=await L.open(dev,{mode});const out={dev,kind,mode,createModals:await L.create(pg,kind),tabs:{}};
  out.afterCreate=await pg.evaluate(L.CHROME);out.afterCreateTab=await pg.evaluate(()=>document.querySelector('#tabs [aria-selected=true],#tabs [aria-current=page]')?.dataset.t||location.hash);
  await pg.screenshot({path:L.SHOTS+`${dev}_${kind}_${mode}_00home.png`});
  out.startMeasure=await pg.evaluate(L.MEASURE,'#t-start');
  if(kind==='list'){
    await L.tab(pg,'input');await pg.waitForTimeout(300);
    await pg.fill('#inShelf','01-01').catch(()=>{});await pg.press('#inShelf','Enter').catch(()=>{});await pg.waitForTimeout(80);
    await pg.fill('#fTitle','철1').catch(()=>{});await pg.fill('#fY1','2010').catch(()=>{});await pg.press('#fTitle','Enter').catch(()=>{});await pg.waitForTimeout(300);
    const p=L.seed(pg,300);for(let i=0;i<30;i++){await pg.waitForTimeout(250);const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b)await b.click();if(i>6&&!(await pg.$('#modal.on')))break}await p;
    if(dev==='pc'&&mode==='admin'&&!fs.existsSync(LED)){await L.tab(pg,'out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
      const [d]=await Promise.all([pg.waitForEvent('download',{timeout:8000}).catch(()=>null),(async()=>{await pg.click('#outLedger');await pg.waitForTimeout(400);await L.closeModals(pg)})()]);if(d)await d.saveAs(LED);console.log('ledger',!!d);
      await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=false));}
  } else {
    await L.tab(pg,'check');await pg.waitForTimeout(300);
    out.checkEmpty=await pg.evaluate(L.MEASURE,'#t-check');await pg.screenshot({path:L.SHOTS+`${dev}_${kind}_${mode}_check_empty.png`});
    const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);
    if(fc){await fc.setFiles(LED);out.ledgerModals=[];for(let i=0;i<14;i++){await pg.waitForTimeout(300);out.ledgerModals.push(...await L.closeModals(pg,1))}}else out.noFC=1;
  }
  const tabsVis=await pg.evaluate(()=>[...document.querySelectorAll('#tabs button')].filter(b=>b.getClientRects().length&&b.getBoundingClientRect().width>0).map(b=>b.dataset.t));
  out.visibleTabs=tabsVis;out.chrome=await pg.evaluate(L.CHROME);
  for(const t of ['start','hub','codes','labels','input','check','tidy','move','draw','out']){
    await L.tab(pg,t);await pg.waitForTimeout(600);await L.closeModals(pg,2);await pg.evaluate(()=>window.scrollTo(0,0));
    const m=await pg.evaluate(L.MEASURE,'#t-'+t);m.page=await pg.evaluate(L.MEASURE,'main, body');m.chrome=await pg.evaluate(L.CHROME);out.tabs[t]=m;
    await pg.screenshot({path:L.SHOTS+`${dev}_${kind}_${mode}_${t}.png`});
    if(dev==='pc'||t==='check'||t==='input')await pg.screenshot({path:L.SHOTS+`${dev}_${kind}_${mode}_${t}_full.png`,fullPage:true}).catch(()=>{});
  }
  if(kind==='ledger'){out.ckv={};await L.tab(pg,'check');await pg.waitForTimeout(400);
    for(const v of ['chk','sort','place','pair','cmp','map']){const ok=await pg.evaluate(v=>{const b=document.querySelector('#t-check [data-cv='+v+']');if(!b)return 0;const vis=b.getBoundingClientRect().width>0;b.click();return vis?2:1},v);if(!ok){out.ckv[v]=null;continue}await pg.waitForTimeout(600);await L.closeModals(pg,2);
      out.ckv[v]=await pg.evaluate(L.MEASURE,'#t-check');out.ckv[v].navVisible=ok;await pg.screenshot({path:L.SHOTS+`${dev}_ledger_${mode}_check_${v}.png`})}}
  out.errs=errs;fs.writeFileSync(__dirname+`/r_${dev}_${kind}_${mode}.json`,JSON.stringify(out,null,1));await br.close();console.log('done',dev,kind,mode,errs.length);
})();
