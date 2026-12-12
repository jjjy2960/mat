// 전체 검색(Ctrl+K)과, 저장 직후 창을 바로 닫아도 입력이 남는지(비상 기록)
// 실행: node tests/search_close.test.js <서가목록작성.html> <임시 폴더>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [APP, TMP] = process.argv.slice(2); fs.mkdirSync(TMP, { recursive: true });
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
const URL = 'file://' + APP;
(async () => {
  const errs = [];
  // 1. 전체 검색
  { const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1300, height: 900 } });
    pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
    await pg.goto(URL); await pg.waitForTimeout(500);
    ok('조사가 없으면 머리줄 [찾기] 숨김', !(await pg.isVisible('#gsBtn')));
    await pg.fill('#nsName', '검색'); await pg.fill('#nsWho', '김'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
    await pg.click('#tabs button[data-t=input]');
    for (const [sh, t] of [['01-01', '인사기록카드 2010'], ['01-01', '회계 장부'], ['02-03', '인사 발령 대장']]) {
      await pg.fill('#inShelf', sh); await pg.press('#inShelf', 'Enter'); await pg.fill('#fTitle', t); await pg.fill('#fY1', '2010'); await pg.press('#fTitle', 'Enter');
      await pg.waitForFunction(t => [...window.__slr.I.values()].some(x => x.title === t), t) }
    ok('머리줄 [찾기] 보임', await pg.isVisible('#gsBtn'));
    await pg.click('#tabs button[data-t=out]'); await pg.waitForTimeout(150);
    await pg.keyboard.press('Control+k'); await pg.waitForSelector('#gsQ');
    ok('Ctrl+K로 찾기 창, 입력 칸에 커서', await pg.evaluate(() => document.activeElement && document.activeElement.id === 'gsQ'));
    await pg.keyboard.type('인사'); await pg.waitForTimeout(100);
    const two = await pg.$$eval('#gsR .gsi', b => b.map(x => x.textContent));
    ok('제목 일부 ‘인사’: 2건', two.length === 2 && two.every(t => /인사/.test(t)), two);
    await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(300);
    const st = await pg.evaluate(() => ({ tab: document.body.dataset.tab, id: document.querySelector('#fId').value, title: document.querySelector('#fTitle').value, modal: !!document.querySelector('#modal.on') }));
    ok('Enter로 고르면 [입력]에서 그 철 고치기로', st.tab === 'input' && !st.modal && /인사/.test(st.title) && /^A-000\d$/.test(st.id), st);
    const byNum = await pg.evaluate(() => window.__slr.gsFind('2').map(([s, it]) => it.id));
    ok('숫자만 ‘2’: 임시번호 A-0002가 맨 위', byNum[0] === 'A-0002', byNum);
    ok('부서·단위과제·제목에 없는 말은 0건', (await pg.evaluate(() => window.__slr.gsFind('없는말').length)) === 0);
    await pg.click('#gsBtn'); await pg.waitForSelector('#gsQ'); await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
    ok('[찾기] 단추로 열고 Esc로 닫힘', !(await pg.$('#modal.on')));
    await br.close() }
  // 2. 저장하자마자 창을 닫아도 남음 (5번)
  { const prof = path.join(TMP, 'prof'); fs.rmSync(prof, { recursive: true, force: true }); const res = [];
    for (let r = 0; r < 5; r++) {
      let ctx = await chromium.launchPersistentContext(prof); let pg = ctx.pages()[0] || await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
      await pg.goto(URL); await pg.waitForTimeout(500);
      if (r === 0) { await pg.fill('#nsName', '닫기'); await pg.fill('#nsWho', '김'); await pg.click('#nsGo'); await pg.waitForTimeout(300) }
      await pg.click('#tabs button[data-t=input]'); await pg.fill('#inShelf', '01-01'); await pg.press('#inShelf', 'Enter');
      await pg.fill('#fTitle', '철' + r); await pg.fill('#fY1', '2010'); await pg.press('#fTitle', 'Enter');
      await pg.waitForFunction(r => [...window.__slr.I.values()].some(x => x.title === '철' + r), r);
      await pg.close({ runBeforeUnload: true }); await ctx.close();
      ctx = await chromium.launchPersistentContext(prof); pg = ctx.pages()[0] || await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
      await pg.goto(URL); await pg.waitForTimeout(700);
      res.push(await pg.evaluate(r => [...window.__slr.I.values()].some(x => x.title === '철' + r) && !localStorage.getItem('slr-pend'), r)); await ctx.close() }
    ok('저장하자마자 창을 닫아도 다시 열면 남음 (5번 모두)', res.every(Boolean), res) }
  ok('오류 없음', !errs.length, errs);
  console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
