const { chromium, devices } = require('playwright');
const seed=require('/home/user/mat/output/shelf44-dev/tests/seed.js');
const FILE='/home/user/mat/output/Shelf44.html';
const SHOTS='/home/user/mat/research_notes/Shelf44 UI UX 단순화 연구/shots/';
const DEVS={pc:null,ipad:'iPad (gen 7)',tabs4:'Galaxy Tab S4',iphone13:'iPhone 13'};
async function open(dev,{mode='admin',fresh=false}={}){
  const br=await chromium.launch();
  const opt=DEVS[dev]?{...devices[DEVS[dev]],deviceScaleFactor:1}:{viewport:{width:1440,height:900},deviceScaleFactor:1};
  const ctx=await br.newContext({...opt,acceptDownloads:true});
  if(mode)await ctx.addInitScript(m=>{try{localStorage.setItem('slr-mode',m)}catch(e){}},mode);
  const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept());
  await pg.goto('file://'+FILE);await pg.waitForTimeout(900);
  return {br,ctx,pg,errs};
}
const MEASURE=(sel)=>{
  const vis=e=>{const r=e.getBoundingClientRect();if(!(r.width>0&&r.height>0))return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'};
  const root=document.querySelector(sel);if(!root)return null;
  const q=s=>[...root.querySelectorAll(s)].filter(vis);
  const H=innerHeight;
  const btn=q('button');const inp=q('input:not([type=radio]):not([type=checkbox]):not([type=hidden])');const chk=q('input[type=checkbox],input[type=radio]');
  const sel_=q('select');const ta=q('textarea');const det=[...root.querySelectorAll('details')].filter(d=>{const s=d.querySelector('summary');return s&&vis(s)});
  const help=q('p.sm,.mut,small,.hint,.help,p.note,.note').filter(e=>!e.querySelector('button,input'));
  const helpLen=help.reduce((a,e)=>a+e.innerText.replace(/\s+/g,' ').trim().length,0);
  const lbl=b=>(b.getAttribute('aria-label')||b.textContent).trim().replace(/\s+/g,' ').slice(0,18);
  return {buttons:btn.length,buttonsAboveFold:btn.filter(b=>b.getBoundingClientRect().top<H).length,inputs:inp.length,checks:chk.length,selects:sel_.length,textareas:ta.length,
    details:det.length,detailsOpen:det.filter(d=>d.open).length,summaries:det.map(d=>d.querySelector('summary').innerText.trim().replace(/\s+/g,' ').slice(0,24)),
    textLen:(root.innerText||'').replace(/\s+/g,' ').length,helpLen,helpN:help.length,docH:document.documentElement.scrollHeight,vh:H,screens:+(document.documentElement.scrollHeight/H).toFixed(1),
    labels:btn.map(lbl)};
};
const CHROME=()=>{
  const vis=e=>{const r=e.getBoundingClientRect();if(!(r.width>0&&r.height>0))return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'};
  const g=s=>[...document.querySelectorAll(s)].filter(vis).map(b=>(b.getAttribute('aria-label')&&b.textContent.trim().length<2?b.getAttribute('aria-label'):b.textContent).trim().replace(/\s+/g,' ').slice(0,20));
  const r=s=>{const e=document.querySelector(s);if(!e||!vis(e))return null;const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]};
  return {screen:document.documentElement.dataset.screen,cls:document.documentElement.className+' | body:'+document.body.className,
    header:g('#hd button'),svInfo:g('#svInfo button'),tabs:g('#tabs button'),bar32:g('#bar32 button'),mobile44:g('#mobile44 button'),
    hdRect:r('#hd'),tabsRect:r('#tabs'),barRect:r('#bar32'),mobRect:r('#mobile44'),headerSmall:document.querySelector('#hd small')?.innerText,saveSt:document.querySelector('#saveSt')?.innerText};
};
async function closeModals(pg,max=6){const out=[];for(let i=0;i<max;i++){const m=await pg.$('#modal.on');if(!m)break;out.push((await pg.innerText('#modalBox')).replace(/\s+/g,' ').slice(0,200));const bs=await pg.$$('#modalBox .acts button');if(!bs.length)break;await bs[bs.length-1].click();await pg.waitForTimeout(200)}return out}
async function create(pg,kind){
  await pg.fill('#nsName','시험');await pg.fill('#nsOrg','기관');await pg.fill('#nsWho','김');
  if(kind==='ledger')await pg.check('input[name=nsKind][value=ledger]');
  await pg.click('#nsGo');await pg.waitForTimeout(500);return closeModals(pg);
}
const tab=(pg,t)=>pg.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);
module.exports={open,MEASURE,CHROME,closeModals,create,tab,seed,SHOTS,DEVS};
