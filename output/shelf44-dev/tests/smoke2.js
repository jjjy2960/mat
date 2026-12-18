const __ENV=require('./env.js');const { chromium, devices } = require('playwright');
const file = process.argv[2], DEV = process.env.DEV;
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext(DEV ? devices[DEV] : { viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('slr-mode', 'admin') } catch (e) {} });
  const pg = (await ctx.addInitScript({path:__dirname+'/ask61auto.js'}),await ctx.newPage());
  const errs = []; pg.on('pageerror', e => errs.push('PAGE '+e.message)); pg.on('console', m => { if (m.type()==='error') errs.push('CONSOLE '+m.text().slice(0,150)) }); pg.on('dialog', d => d.accept());
  await pg.goto(__ENV.fileUrl(file)); await pg.waitForTimeout(800);
  await pg.fill('#nsName', '시험'); await pg.fill('#nsOrg', '기관'); await pg.fill('#nsWho', '김');
  await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo'); await pg.waitForTimeout(400);
  const tab = t => pg.evaluate(t => document.querySelector('#tabs button[data-t='+t+']').click(), t);
  await tab('input'); await pg.waitForTimeout(200);
  for (const [sh,t,y,d] of [['01-01','예산 철',2010,'총무과'],['01-02','인사 철',2015,'인사과'],['02-01','<b>태그</b> 철',2020,'교무과'],['02-03','"따옴표"&철',2001,'']]) {
    await pg.fill('#inShelf', sh); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(80);
    await pg.fill('#fTitle', t); await pg.fill('#fY1', String(y)); await pg.fill('#fDept', d); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(120);
  }
  const res = {};
  for (const t of ['start','hub','input','tidy','check','move','codes','shelf','labels','out']) {
    const n0 = errs.length; await tab(t); await pg.waitForTimeout(350);
    if(t==='tidy')console.log('OFF',JSON.stringify(await pg.evaluate(()=>[...document.querySelectorAll('button,a,input,select')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1}).map(e=>{let p=e.parentElement;while(p&&getComputedStyle(p).overflowX==='visible')p=p.parentElement;return e.outerHTML.slice(0,70)+' | scroller '+(p&&(p.id||p.className))+' '+(p&&p.scrollWidth)+'/'+(p&&p.clientWidth)}))));
    const r = await pg.evaluate(() => {
      const vw = innerWidth, over = document.documentElement.scrollWidth - vw;
      const vis = [...document.querySelectorAll('button,a,input,select,[role=tab]')].filter(e => { const r = e.getBoundingClientRect(); const cs=getComputedStyle(e); return r.width && r.height && cs.visibility!=='hidden' && r.bottom>0 });
      const small = vis.filter(e => { const r = e.getBoundingClientRect(); return (r.height < 36 || r.width < 36) && e.type!=='checkbox' && e.type!=='radio' && e.type!=='hidden' });
      const offR = vis.filter(e => e.getBoundingClientRect().right > vw + 1);
      const xss = document.querySelectorAll('main b, #tdWrap b').length;
      return { over, controls: vis.length, small: small.length, smallEx: small.slice(0,4).map(e => (e.id||e.textContent.trim().slice(0,10))+':'+Math.round(e.getBoundingClientRect().height)), offRight: offR.slice(0,4).map(e=>e.id||e.textContent.trim().slice(0,10)) };
    });
    r.errs = errs.slice(n0);
    res[t] = r;
    await pg.screenshot({ path: `${process.env.OUT||require('path').join(__dirname,'out')}/tab_${(DEV||'pc').replace(/\W/g,'')}_${t}.png` });
  }
  const raw = await pg.evaluate(()=>document.body.innerHTML.includes('<b>태그</b>') ? 'RAW_TAG_IN_DOM' : 'escaped');
  console.log(JSON.stringify({ dev: DEV||'pc', raw, res }, null, 0));
  await br.close();
})();
