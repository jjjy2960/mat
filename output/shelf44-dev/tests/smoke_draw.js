const __ENV=require('./env.js');const { chromium, devices } = require('playwright');
(async()=>{const file=process.argv[2];for(const D of ['', 'iPad (gen 7)','Galaxy Tab S4','iPhone 13']){
 const br=await chromium.launch();const ctx=await br.newContext(D?devices[D]:{viewport:{width:1440,height:900}});await ctx.addInitScript(()=>{try{localStorage.setItem('slr-mode','field');localStorage.setItem('slr-pane121','rack')}catch(e){}});
 const pg=(await ctx.addInitScript({path:__dirname+'/ask61auto.js'}),await ctx.newPage());const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto(__ENV.fileUrl(file));await pg.waitForTimeout(600);await pg.fill('#nsName','시험');await pg.fill('#nsOrg','기관');await pg.fill('#nsWho','김');await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo');await pg.waitForTimeout(400);
 await pg.evaluate(()=>document.querySelector('#tabs button[data-t=input]').click());for(const s of ['01-01','01-03','02-01']){await pg.fill('#inShelf',s);await pg.press('#inShelf','Enter');await pg.fill('#fTitle','철');await pg.fill('#fY1','2010');await pg.press('#fTitle','Enter');await pg.waitForTimeout(120)}
 const vis=await pg.evaluate(()=>{const b=document.querySelector('#tabs button[data-t=draw]');return !!b&&!b.classList.contains('fhide')});
 await pg.evaluate(()=>document.querySelector('#tabs button[data-t=draw]').click());await pg.waitForTimeout(500);
 const r=await pg.evaluate(()=>{const W=innerWidth;const over=[...document.querySelectorAll('#studio38 button,#studio38 select,#studio38 input')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>W+1}).map(e=>e.id).slice(0,6);
  const small=[...document.querySelectorAll('#studio38 button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height<40}).length;return {over,small,doc:document.documentElement.scrollWidth>W+1}});
 console.log((D||'PC').padEnd(14),'현장모드 탭 보임',vis,'넘침',JSON.stringify(r.over),'가로스크롤',r.doc,'작은단추',r.small,'오류',errs);await br.close()}})();
