// 상자·위치: 상자 위치 다름 검사, 철 서가 맞추기, 상자 단위로 옮기기 (안의 철 서가가 따라감)
// 실행: node tests/boxloc.test.js <서가목록작성.html>
const { chromium } = require('playwright');
const [APP] = process.argv.slice(2);
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1300, height: 900 } }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.goto('file://' + APP); await pg.waitForTimeout(600);
  await pg.fill('#nsName', '상자시험'); await pg.fill('#nsWho', '김입력'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  await pg.click('#tabs button[data-t=input]');
  const put = async (sh, t) => { await pg.fill('#inShelf', sh); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(120);
    await pg.fill('#fTitle', t); await pg.fill('#fY1', '2010'); await pg.fill('#fRet', '5'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(150) };
  await pg.click('#boxToggle'); await pg.waitForTimeout(100);           // 상자 1
  await put('01-01', '가 철'); await put('01-01', '나 철'); await put('01-02', '다 철');
  await pg.click('#boxNew'); await pg.waitForTimeout(100);              // 상자 2
  await put('01-02', '라 철');
  const S = () => pg.evaluate(() => Object.fromEntries([...window.__slr.I.values()].map(x => [x.title, x.shelf + '/' + x.box])));
  ok('상자 담기로 입력', JSON.stringify(await S()) === JSON.stringify({ '가 철': '01-01/1', '나 철': '01-01/1', '다 철': '01-02/1', '라 철': '01-02/2' }), await S());

  // 검사: 상자 1은 01-01에 2철 → 01-02의 ‘다 철’이 위치 다름
  const flagged = () => pg.evaluate(() => { const c = window.__slr.checks(); return [...window.__slr.I.values()].filter(x => (c.flags.get(x.id) || []).includes('boxloc')).map(x => x.title) });
  ok('상자 위치 다름: 다 철', JSON.stringify(await flagged()) === '["다 철"]', await flagged());
  await pg.click('#tabs button[data-t=tidy]'); await pg.waitForTimeout(150);
  ok('[목록 정리]에 ‘상자 위치 다름 1’', /1/.test(await pg.textContent('[data-f=boxloc] b').catch(() => '')));

  // [이동] 상자 목록
  await pg.click('#tabs button[data-t=move]'); await pg.waitForSelector('#bxPan');
  const row1 = await pg.textContent('#bxPan tr[data-bx="1"]');
  ok('상자 1: 위치 01-01(추정), 3철, 위치 다른 철 1', /01-01/.test(row1) && /추정/.test(row1) && /3/.test(row1) && /철 서가를 01-01로 맞추기/.test(row1), row1);
  await pg.click('#bxPan [data-bfit="1"]'); await pg.waitForTimeout(250);
  ok('맞추기 → 다 철 서가 01-01, 검사 사라짐', (await S())['다 철'] === '01-01/1' && (await flagged()).length === 0, await S());

  // 상자 1·2를 05-01로
  await pg.check('#bxPan [data-bc="1"]'); await pg.check('#bxPan [data-bc="2"]');
  await pg.fill('#bxTo', '05-01'); await pg.click('#bxGo'); await pg.waitForTimeout(300);
  const s2 = await S();
  ok('상자 옮기기 → 안의 철 4건 서가 05-01', Object.values(s2).every(v => v.startsWith('05-01/')), s2);
  const b = await pg.evaluate(() => { const B = window.__slr.M.boxes; return { l1: B[1].loc, l2: B[2].loc, mv: B[1].mv.slice(-1)[0] } });
  ok('상자 위치와 이동 기록이 남음', b.l1 === '05-01' && b.l2 === '05-01' && b.mv.f === '01-01' && b.mv.to === '05-01' && b.mv.by === '김입력', b);
  ok('받을 서가 칸이 서가 목록에 생김', await pg.evaluate(() => !!window.__slr.M.shelves['05-01']));
  const row = await pg.textContent('#bxPan tr[data-bx="1"]');
  ok('목록에 최근 이동 01-01 → 05-01', /01-01 → 05-01/.test(row) && !/추정/.test(row), row);
  // 작업 파일과 합치기
  const w = await pg.evaluate(() => window.__slr.workFile().boxes);
  ok('작업 파일에 상자 위치', w['1'].loc === '05-01' && w['2'].loc === '05-01');
  await pg.evaluate(() => { const w = window.__slr.workFile(); w.boxes['2'] = { ...w.boxes['2'], loc: '06-01', t: Date.now() + 1000 }; window.__slr.mergeMeta(w) });
  ok('합치기: 더 나중에 옮긴 상자 위치가 남음', await pg.evaluate(() => window.__slr.M.boxes['2'].loc) === '06-01');
  ok('페이지 오류 없음', errs.length === 0, errs);
  await br.close(); console.log(fail ? `\n${fail} FAIL` : '\nALL PASS'); process.exit(fail ? 1 : 0);
})();
