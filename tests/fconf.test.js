// 합치기 충돌: 두 PC가 같은 철의 같은 칸을 다르게 고친 경우 알림·보관·되돌리기, 대장 철 번호 보호
// 실행: node tests/fconf.test.js <서가목록작성.html> <임시 폴더>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [APP, TMP] = process.argv.slice(2); fs.mkdirSync(TMP, { recursive: true });
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1300, height: 900 } }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.goto('file://' + APP); await pg.waitForTimeout(500);
  await pg.fill('#nsName', '충돌'); await pg.fill('#nsWho', '김'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  await pg.click('#tabs button[data-t=input]');
  await pg.fill('#inShelf', '01-01'); await pg.press('#inShelf', 'Enter'); await pg.fill('#fTitle', '원래'); await pg.fill('#fY1', '2010'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(300);
  const id = await pg.evaluate(() => [...window.__slr.I.keys()][0]);
  // 다른 PC(박, B)가 만든 작업 파일을 흉내: at·from·철 내용만 바꿈
  const fileB = async (name, at, title, ft) => {
    const w = await pg.evaluate(([id, at, title, ft]) => {
      const w = JSON.parse(JSON.stringify(window.__slr.workFile())); w.at = at; w.from = { id: 'devB', code: 'B', name: '박' };
      w.items = w.items.filter(x => x.id === id).map(x => { if (title != null) { x.title = title; x.ft.title = ft } return x }); return w
    }, [id, at, title, ft]);
    const f = path.join(TMP, name); fs.writeFileSync(f, JSON.stringify(w)); return f };
  const imp = async f => {
    await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(200);
    const [fc] = await Promise.all([pg.waitForEvent('filechooser'), pg.click('#stImport')]); await fc.setFiles(f);
    await pg.waitForSelector('#modal.on'); const t = await pg.textContent('#modalBox'); await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(250); return t };
  const t0 = await pg.evaluate(() => Date.now());
  // 1) B와 처음 합침 (바뀐 것 없음) → 기준점만 생김
  let t = await imp(await fileB('b0.json', t0 + 10, null, 0));
  ok('처음 합치기: 충돌 없음', !/같은 칸을 두 PC가/.test(t) && await pg.evaluate(() => !(window.__slr.M.fconf || []).length), t);
  await pg.waitForTimeout(30);
  // 2) 이 PC가 제목을 고침, B도 그 뒤에 다르게 고침
  await pg.evaluate(id => { const S = window.__slr; const it = S.I.get(id); it.title = 'A가 고침'; it.ft.title = Date.now(); return S.flush() }, id);
  const tb = await pg.evaluate(() => Date.now() + 50);
  t = await imp(await fileB('b1.json', tb + 10, 'B가 고침', tb));
  ok('합치기 결과에 ‘같은 칸을 두 PC가 다르게 고침 1’과 안내', /같은 칸을 두 PC가 다르게 고침 1/.test(t) && /같은 칸 충돌/.test(t), t.slice(0, 400));
  ok('나중 값(B)이 들어가고 이 PC 값은 보관', await pg.evaluate(id => { const S = window.__slr; return S.I.get(id).title === 'B가 고침' && S.M.fconf.length === 1 && S.M.fconf[0].mine === 'A가 고침' && S.M.fconf[0].f === 'title' }, id));
  // 3) [목록 정리] > 같은 칸 충돌 > [이 PC 값으로]
  await pg.click('#tabs button[data-t=tidy]'); await pg.waitForTimeout(200);
  ok('[목록 정리]에 ‘같은 칸 충돌 1’', /같은 칸 충돌\s*1/.test(await pg.textContent('#tdFilters')), await pg.textContent('#tdFilters'));
  await pg.click('#tdFilters [data-f=fconf]'); await pg.waitForTimeout(200);
  const row = await pg.textContent('#tdWrap');
  ok('충돌 목록에 칸 이름·양쪽 값·PC 이름', /제목/.test(row) && /A가 고침/.test(row) && /B가 고침/.test(row) && /박/.test(row), row.slice(0, 300));
  await pg.click('#tdWrap [data-fc=mine]'); await pg.waitForTimeout(300);
  ok('[이 PC 값으로]: 값이 돌아오고 목록에서 빠짐', await pg.evaluate(id => window.__slr.I.get(id).title === 'A가 고침' && !window.__slr.M.fconf.length, id));
  // 4) 같은 B 파일을 다시 합쳐도 새 충돌 없음 (B 값이 더 옛것)
  t = await imp(path.join(TMP, 'b1.json'));
  ok('같은 파일을 다시 합쳐도 충돌·되돌림 없음', !/같은 칸을 두 PC가/.test(t) && await pg.evaluate(id => window.__slr.I.get(id).title === 'A가 고침' && !window.__slr.M.fconf.length, id), t);
  // 5) [지금 값 그대로]
  await pg.evaluate(id => { const S = window.__slr; const it = S.I.get(id); it.vol = '1'; it.ft.vol = Date.now(); return S.flush() }, id);
  const tc = await pg.evaluate(() => Date.now() + 50);
  const w2 = await pg.evaluate(([id, tc]) => { const w = JSON.parse(JSON.stringify(window.__slr.workFile())); w.at = tc + 10; w.from = { id: 'devB', code: 'B', name: '박' }; w.items = w.items.filter(x => x.id === id).map(x => { x.vol = '2'; x.ft.vol = tc; return x }); return w }, [id, tc]);
  const f2 = path.join(TMP, 'b2.json'); fs.writeFileSync(f2, JSON.stringify(w2)); t = await imp(f2);
  ok('권호 칸 충돌도 잡음', /같은 칸을 두 PC가 다르게 고침 1/.test(t), t.slice(0, 300));
  await pg.click('#tabs button[data-t=tidy]'); await pg.click('#tdFilters [data-f=fconf]'); await pg.waitForTimeout(200);
  await pg.click('#tdWrap [data-fc=keep]'); await pg.waitForTimeout(300);
  ok('[지금 값 그대로]: 다른 PC 값을 두고 목록에서 빠짐', await pg.evaluate(id => window.__slr.I.get(id).vol === '2' && !window.__slr.M.fconf.length, id));
  await pg.reload(); await pg.waitForTimeout(700);
  ok('다시 열어도 값 유지', await pg.evaluate(id => window.__slr.I.get(id).title === 'A가 고침' && window.__slr.I.get(id).vol === '2', id));

  // 6) [입력]에서 대장 철 번호로 저장하면 막음
  await pg.evaluate(() => { const S = window.__slr; S.I.set('L-0007', { id: 'L-0007', code: 'L', n: 7, dev: 'LEDGER', at: 1, ft: {}, title: '대장 철', shelf: '01-01' }); });
  await pg.click('#tabs button[data-t=input]'); await pg.waitForTimeout(200);
  await pg.fill('#fId', 'L-0007'); await pg.fill('#fTitle', '바꿈'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(300);
  const err = await pg.evaluate(() => (document.querySelector('.ferr') || {}).textContent || document.body.innerText.match(/[^\n]*대장 철 번호입니다[^\n]*/)?.[0] || '');
  ok('[입력]에서 대장 철 번호로 저장하면 막음', /대장 철 번호입니다/.test(err) && await pg.evaluate(() => window.__slr.I.get('L-0007').title === '대장 철'), err);

  ok('오류 없음', !errs.length, errs);
  await br.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
