// 조사 여러 개: 보관하고 새 조사 · 보관한 조사 다시 열기(바꾸기) · 보관한 조사 지우기 · 지운 조사를 자동 사본에서 되살리기
// 실행: node tests/surveys.test.js <서가목록작성.html>
const { chromium } = require('playwright');
const [APP] = process.argv.slice(2);
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1300, height: 900 } }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  const mkSurvey = async (name, titles) => {
    await pg.fill('#nsName', name); await pg.fill('#nsWho', '김'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
    await pg.click('#tabs button[data-t=input]');
    for (const t of titles) { await pg.fill('#inShelf', '01-01'); await pg.press('#inShelf', 'Enter'); await pg.fill('#fTitle', t); await pg.fill('#fY1', '2010'); await pg.press('#fTitle', 'Enter'); await pg.waitForFunction(t => [...window.__slr.I.values()].some(x => x.title === t), t) }
    await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(300) };
  const titles = () => pg.evaluate(() => window.__slr.M ? [...window.__slr.I.values()].map(x => x.title).sort().join(',') : null);
  const modalBtn = async label => { await pg.waitForSelector('#modal.on'); await pg.click(`#modalBox .acts button:has-text("${label}")`); await pg.waitForTimeout(500) };
  await pg.goto('file://' + APP); await pg.waitForTimeout(500);
  await mkSurvey('첫 조사', ['가', '나']);
  ok('처음에는 보관한 조사 없음', /보관한 조사가 없습니다/.test(await pg.textContent('#stArch')));
  // 1. 보관하고 새 조사
  await pg.click('#stArchGo'); await modalBtn('보관하고 새 조사 화면으로');
  ok('보관하면 새 조사 화면', await pg.isVisible('#nsGo') && await pg.evaluate(() => !window.__slr.M));
  ok('새 조사 화면에 ‘첫 조사 · 2철’', /첫 조사/.test(await pg.textContent('#nsArch')) && /2철/.test(await pg.textContent('#nsArch')), await pg.textContent('#nsArch'));
  await mkSurvey('둘째 조사', ['다']);
  ok('둘째 조사는 따로 (철 1개)', await titles() === '다');
  // 2. 보관한 조사 열기: 지금 조사는 보관
  await pg.click('#stArch [data-aop]'); await modalBtn('바꾸기');
  ok('첫 조사를 열면 철 가·나', await titles() === '가,나' && await pg.evaluate(() => window.__slr.M.name === '첫 조사'));
  ok('둘째 조사가 보관 목록에', /둘째 조사/.test(await pg.textContent('#stArch')) && !/첫 조사/.test(await pg.textContent('#stArch')));
  await pg.reload(); await pg.waitForTimeout(800);
  ok('다시 열어도 첫 조사', await titles() === '가,나' && /둘째 조사/.test(await pg.textContent('#stArch')));
  // 첫 조사에 철을 더하고 다시 바꿔도 남는지
  await pg.click('#tabs button[data-t=input]'); await pg.fill('#inShelf', '01-02'); await pg.press('#inShelf', 'Enter'); await pg.fill('#fTitle', '라'); await pg.fill('#fY1', '2011'); await pg.press('#fTitle', 'Enter'); await pg.waitForFunction(() => [...window.__slr.I.values()].some(x => x.title === '라'));
  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(300);
  await pg.click('#stArch [data-aop]'); await modalBtn('바꾸기');
  ok('둘째 조사로 바꾸기', await titles() === '다');
  await pg.click('#stArch [data-aop]'); await modalBtn('바꾸기');
  {const tt = await titles(); ok('첫 조사로 돌아오면 더한 철도 그대로', tt === '가,나,라', tt)}
  // 3. 보관한 조사 지우기
  await pg.click('#stArch [data-adel]'); await pg.waitForSelector('#modal.on'); await pg.fill('#archT', '지우기'); await pg.click('#modalBox .acts button:has-text("지우기")'); await pg.waitForTimeout(500);
  ok('보관한 둘째 조사 지움', /보관한 조사가 없습니다/.test(await pg.textContent('#stArch')) && (await pg.evaluate(() => window.__slr.archIndex())).length === 0);
  // 4. 지금 조사 지우기 → 자동 사본에서 되살리기
  await pg.evaluate(() => document.querySelectorAll('#startHome details').forEach(d => d.open = true)); await pg.click('#stWipe'); await pg.waitForSelector('#modal.on'); await pg.fill('#wipeT', '지우기'); await pg.click('#modalBox .acts button:has-text("지우기")'); await pg.waitForTimeout(800);
  ok('지우면 새 조사 화면', await pg.evaluate(() => !window.__slr.M));
  const nsTxt = await pg.textContent('#nsArch');
  ok('새 조사 화면에 ‘지운 조사 · 첫 조사’ 되살리기', /지운 조사/.test(nsTxt) && /첫 조사/.test(nsTxt) && await pg.isVisible('#nsArch [data-alost]'), nsTxt);
  await pg.click('#nsArch [data-alost]'); await modalBtn('되살리기');
  ok('되살리면 철 가·나·라', await titles() === '가,나,라');
  ok('오류 없음', !errs.length, errs);
  await br.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
