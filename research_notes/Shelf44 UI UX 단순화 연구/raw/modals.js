const L=require('./lib.js');const fs=require('fs');const LED=__dirname+'/ledger.xlsx';
const dev=process.argv[2]||'pc';
const MM=()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const b=document.querySelector('#modalBox');if(!b||!document.querySelector('#modal.on'))return null;
 const q=s=>[...b.querySelectorAll(s)].filter(vis);return {buttons:q('button').length,inputs:q('input,select,textarea').length,details:q('details').length,textLen:b.innerText.replace(/\s+/g,' ').length,
 h:[...b.querySelectorAll('h3,h4')].map(h=>h.innerText.trim()).join(' / '),labels:q('button').map(x=>x.textContent.trim().replace(/\s+/g,' ').slice(0,22)),text:b.innerText.replace(/\s+/g,' ').slice(0,2500),scrollH:b.scrollHeight,vh:innerHeight}};
(async()=>{const {br,pg,errs}=await L.open(dev,{mode:'admin'});await L.create(pg,'ledger');
 await L.tab(pg,'check');await pg.waitForTimeout(300);
 const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.evaluate(()=>document.querySelector('#ckLoad').click())]);
 await fc.setFiles(LED);for(let i=0;i<14;i++){await pg.waitForTimeout(300);await L.closeModals(pg,1)}
 const res={};
 const ids=dev==='iphone13'?['menu44','view44','find44']:['opOpen','end32','edit32','gsBtn','kbBtn','uxPrefs','chipDev','chipMode-skip'];
 for(const id of ids){if(id.endsWith('-skip'))continue;
   const ok=await pg.evaluate(id=>{const b=document.getElementById(id);if(!b)return 0;b.click();return 1},id);await pg.waitForTimeout(700);
   res[id]=ok?await pg.evaluate(MM):null;if(res[id]==null){res[id]={nomodal:1,overlay:await pg.evaluate(()=>[...document.querySelectorAll('dialog[open],[role=dialog]')].filter(e=>e.getBoundingClientRect().height>0).map(e=>e.id+':'+e.innerText.replace(/\s+/g,' ').slice(0,1500)))}}
   await pg.screenshot({path:L.SHOTS+`${dev}_modal_${id}.png`});
   await pg.keyboard.press('Escape');await pg.waitForTimeout(250);await L.closeModals(pg,3);await pg.keyboard.press('Escape');
 }
 // 간편 작업 toggle effect
 if(dev!=='iphone13'){await pg.evaluate(()=>document.getElementById('simple32')?.click());await pg.waitForTimeout(600);
   res.simple={chrome:await pg.evaluate(L.CHROME),check:await pg.evaluate(L.MEASURE,'#t-check'),vis:await pg.evaluate(()=>[...document.querySelectorAll('#tabs button')].filter(b=>b.getBoundingClientRect().width>0).map(b=>b.dataset.t))};
   await pg.screenshot({path:L.SHOTS+`${dev}_simple32_check.png`});await pg.evaluate(()=>document.getElementById('simple32')?.click());await pg.waitForTimeout(300)}
 // seq mode
 await L.tab(pg,'check');await pg.waitForTimeout(400);await pg.evaluate(()=>document.querySelector('#t-check [data-cv=chk]')?.click());await pg.waitForTimeout(400);
 await pg.evaluate(()=>document.getElementById('ckSeqBtn')?.click());await pg.waitForTimeout(600);
 res.seq={m:await pg.evaluate(L.MEASURE,'#t-check'),chrome:await pg.evaluate(L.CHROME)};await pg.screenshot({path:L.SHOTS+`${dev}_check_seq.png`});
 res.errs=errs;fs.writeFileSync(__dirname+`/m_${dev}.json`,JSON.stringify(res,null,1));await br.close();console.log('ok',dev);
})();
