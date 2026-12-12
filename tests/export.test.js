// 실행: node tests/export.test.js <서가목록작성.html 절대 경로>
const { chromium } = require('playwright');
(async()=>{const br=await chromium.launch();const pg=await (await br.newContext({acceptDownloads:true})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+process.argv[2]);
await pg.fill('#nsName','시험');await pg.fill('#nsWho','김');await pg.click('#nsGo');
await pg.click('#tabs button[data-t=input]');await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');
for(const [t,y] of [['가 철','2010'],['나 철','?']]){await pg.fill('#fTitle',t);await pg.fill('#fY1',y);await pg.press('#fTitle','Enter');await pg.waitForTimeout(150)}
await pg.evaluate(()=>{for(const it of window.__slr.I.values()){it.box=1}});
await pg.click('#tabs button[data-t=out]');await pg.check('input[name=outScope][value=all]');await pg.click('#outMore summary');
for(const b of ['#outForm','#outWork','#outLedger']){const [d]=await Promise.all([pg.waitForEvent('download'),pg.click(b)]);console.log(b,d.suggestedFilename(),require('fs').statSync(await d.path()).size,'bytes')}
await pg.click('summary:has-text("이관목록")');const [d]=await Promise.all([pg.waitForEvent('download'),pg.click('#outTransfer')]);console.log('#outTransfer',d.suggestedFilename());
const [w]=await Promise.all([pg.waitForEvent('download'),pg.click('#tabs button[data-t=start]').then(()=>pg.click('#stSave'))]);console.log('작업파일',w.suggestedFilename());
console.log('오류:',errs.length?errs:'없음');await br.close()})();
