const __ENV=require('./env.js');const { chromium } = require('playwright');
const [file, shelvesArg] = process.argv.slice(2);
(async () => {
  const br = await chromium.launch();
  const { devices } = require('playwright'); const dev = process.env.DEV ? devices[process.env.DEV] : { viewport: { width: 1500, height: 1000 } }; const ctx = await br.newContext(dev);
  await ctx.addInitScript(() => { try { localStorage.setItem('slr-mode', 'admin'); localStorage.setItem('slr-pane121', 'rack'); if(!localStorage.getItem('slr-draw28'))localStorage.setItem('slr-draw28','edit') } catch (e) {} });
  const pg = (await ctx.addInitScript({path:__dirname+'/ask61auto.js'}),await ctx.newPage());
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.goto(__ENV.fileUrl(file)); await pg.waitForTimeout(800);
  await pg.fill('#nsName', '시험'); await pg.fill('#nsOrg', '기관'); await pg.fill('#nsWho', '김');
  await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo'); await pg.waitForTimeout(400);
  await pg.evaluate(()=>document.querySelector('#tabs button[data-t=input]').click());
  for (const sh of shelvesArg.split(',')) {
    await pg.fill('#inShelf', sh); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(80);
    await pg.fill('#fTitle', '철 '+sh); await pg.fill('#fY1', '2010');
    await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(100);
  }
  await pg.evaluate(()=>document.querySelector('#tabs button[data-t=move]').click()); await pg.waitForTimeout(300);
  const open = async()=>{ await pg.evaluate(()=>document.querySelector('#tabs button[data-t=draw]').click()); await pg.waitForTimeout(300); };
  await open();
  const st = () => pg.evaluate(() => { const q=s=>document.querySelector(s); return [q('#obj38')?.selectedOptions[0]?.textContent, 'sel43='+q('#select43')?.value, 'lv39='+q('#levels39')?.value, q('#note43')?.textContent, q('#msg38')?.textContent, q('#hint42')?.textContent.split('\n')[0]].join(' | ') });
  globalThis.pg=pg; globalThis.st=st; globalThis.open=open; globalThis.errs=errs;
  const steps = require(process.argv[4]);
  await steps(pg, st, open);
  console.log('errors', errs);
  await br.close();
})();
