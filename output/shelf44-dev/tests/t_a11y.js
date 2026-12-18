const run=require('./base.js');
run(process.argv[2],60,async({pg,tab})=>{
  for(const t of ['start','hub','input','tidy','check','move','codes','shelf','labels','out']){
    await tab(t);await pg.waitForTimeout(300);
    const r=await pg.evaluate(t=>{
      const root=document.querySelector('#t-'+t);const vis=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
      const name=e=>(e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')&&document.getElementById(e.getAttribute('aria-labelledby'))?.textContent||e.labels?.[0]?.textContent||e.closest('label')?.textContent||e.title||'').trim();
      const fields=[...root.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(vis);
      const noLabel=fields.filter(e=>!name(e)&&!(e.placeholder&&e.type!=='checkbox')).map(e=>e.id||e.name||e.type);
      const phOnly=fields.filter(e=>!name(e)&&e.placeholder).map(e=>e.id||e.placeholder.slice(0,10));
      const btns=[...root.querySelectorAll('button')].filter(vis);
      const noName=btns.filter(b=>!(b.textContent.trim()||b.getAttribute('aria-label')||b.title)).map(b=>b.id||b.className);
      const symb=btns.filter(b=>/^[−+▲▼◀▶←→↑↓✕×]$/.test(b.textContent.trim())&&!b.getAttribute('aria-label')&&!b.title).length;
      // 대비: 회색 작은 글씨
      const lum=c=>{const m=c.match(/\d+(\.\d+)?/g);if(!m)return 1;const [r,g,b]=m.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
      const bgOf=e=>{while(e){const c=getComputedStyle(e).backgroundColor;if(c&&!/rgba\(0, 0, 0, 0\)|transparent/.test(c))return c;e=e.parentElement}return 'rgb(255,255,255)'};
      let low=0,lowEx=[];for(const e of [...root.querySelectorAll('small,.sm,.xs,.mut,p,span,label')].filter(vis).slice(0,600)){if(!e.textContent.trim())continue;const cs=getComputedStyle(e);const a=lum(cs.color),b=lum(bgOf(e));const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(ratio<4.5){low++;if(lowEx.length<2)lowEx.push(e.textContent.trim().slice(0,12)+':'+ratio.toFixed(1))}}
      return {fields:fields.length,noLabel,phOnly:phOnly.length,btn:btns.length,noName,symb,low,lowEx}
    },t);
    console.log(t.padEnd(7),JSON.stringify(r));
  }
  // 키보드만으로 탭 이동 가능?
  await tab('start');await pg.keyboard.press('Tab');const seq=[];for(let i=0;i<12;i++){seq.push(await pg.evaluate(()=>{const e=document.activeElement;return (e.id||e.tagName)+(getComputedStyle(e).outlineStyle!=='none'||getComputedStyle(e).boxShadow!=='none'?'':'(표시없음)')}));await pg.keyboard.press('Tab')}
  console.log('Tab 순서',seq.join(' > '));
});
