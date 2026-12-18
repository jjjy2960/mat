const L=require('./lib.js');
(async()=>{for(const dev of ['pc','ipad','tabs4','iphone13']){const {br,pg}=await L.open(dev,{mode:null});
 const before=await pg.evaluate(()=>({mode:localStorage.getItem('slr-mode'),screen:document.documentElement.dataset.screen}));
 await L.create(pg,'ledger');await pg.waitForTimeout(400);
 const r=await pg.evaluate(()=>{const v=e=>e&&e.getBoundingClientRect().width>0;const sec=[...document.querySelectorAll('section.tab')].find(s=>v(s));
  return {tab:sec?.id,secTop:Math.round(sec?.getBoundingClientRect().top),chip:document.querySelector('#chipMode')?.textContent,tabs:[...document.querySelectorAll('#tabs button')].filter(v).map(b=>b.textContent.trim()),vh:innerHeight}});
 // phone menu in field
 let menu=null;if(dev==='iphone13'){await pg.evaluate(()=>document.getElementById('menu44').click());await pg.waitForTimeout(500);menu=await pg.evaluate(()=>document.querySelector('#modalBox')?.innerText.replace(/\s+/g,' '));await pg.screenshot({path:L.SHOTS+'iphone13_field_menu44.png'});await L.closeModals(pg,1)}
 // empty states of tabs in a fresh ledger survey (no ledger loaded)
 const empt={};for(const t of ['hub','input','move','draw','out','tidy']){await L.tab(pg,t);await pg.waitForTimeout(400);await L.closeModals(pg,2);empt[t]=await pg.evaluate(t=>{const s=document.querySelector('#t-'+t);return s.innerText.replace(/\s+/g,' ').slice(0,260)},t)}
 await L.tab(pg,'input');await pg.waitForTimeout(300);await pg.screenshot({path:L.SHOTS+`${dev}_ledger_default_input_empty.png`});
 console.log(dev,JSON.stringify(before),JSON.stringify(r),menu?'\nMENU '+menu:'');if(dev==='pc')console.log(JSON.stringify(empt,null,1));await br.close()}})();
