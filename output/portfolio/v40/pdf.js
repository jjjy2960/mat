const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///tmp/pf/print.html');await p.waitForLoadState('networkidle');await p.waitForTimeout(800);
const over=await p.evaluate(()=>[...document.querySelectorAll('.pg')].map((g,i)=>{const ft=g.querySelector('.ft').getBoundingClientRect().top;let m=0;for(const e of g.querySelectorAll('*:not(.ft):not(.ft *)')){const r=e.getBoundingClientRect();if(r.height&&r.bottom>m)m=r.bottom}return [i+1,Math.round(ft-m)]}));
console.log('gap above footer (px, negative=overflow):',JSON.stringify(over),'errs',errs);
await p.pdf({path:'/tmp/pf/print.pdf',preferCSSPageSize:true,printBackground:true});await b.close()})();
