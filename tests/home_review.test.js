// 오늘 할 일 홈 · 현장/관리 모드 · 검토·확정 흐름
// 실행: node tests/home_review.test.js <서가목록작성.html> <서가목록작성_태블릿.html>
const { chromium, devices } = require('playwright');
const [APP, TAB] = process.argv.slice(2);
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1300, height: 900 } }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.goto('file://' + APP); await pg.waitForTimeout(600);
  await pg.fill('#nsName', '검토시험'); await pg.fill('#nsWho', '김입력'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  await pg.click('#tabs button[data-t=input]');
  const rows = [['01-01', '가 예산서', 2010], ['01-01', '나 인사철', 2011], ['01-02', '다 학적부', 2012], ['01-02', '', '']];
  for (const [sh, t, y] of rows) {
    await pg.fill('#inShelf', sh); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(120);
    await pg.fill('#fTitle', t || '?'); await pg.fill('#fY1', String(y)); await pg.fill('#fRet', '5');
    await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(150);
  }
  const I = () => pg.evaluate(() => [...window.__slr.I.values()].map(x => ({ id: x.id, t: x.title, ok: !!x.ok, rv: x.rv || '', why: x.rvWhy || '', fix: !!x.rvFix })));

  // ---- 오늘 할 일 ----
  await pg.click('#tabs button[data-t=start]'); await pg.waitForSelector('#stTodo');
  const cards = await pg.$$eval('#stTodo .tdc', a => a.map(x => x.dataset.k));
  ok('할 일: 보완 필요 카드 (제목 ? 철)', cards.includes('need'), cards);
  ok('할 일: 오늘 저장 안 한 작업 파일 카드', cards.includes('save'), cards);
  ok('할 일: 오늘 요약에 입력 4철', /입력 4철/.test(await pg.textContent('#stTodo h3')));
  await pg.click('#stTodo .tdc[data-k=need] button'); await pg.waitForTimeout(150);
  ok('보완 필요 카드 → [목록 정리] 보완 필요 보기', await pg.evaluate(() => document.body.dataset.tab) === 'tidy' && await pg.getAttribute('[data-f=need]', 'aria-pressed') === 'true');
  // 다른 PC를 3일 전 마지막으로 합침 → 합치기 카드
  await pg.evaluate(() => { const M = window.__slr.M; M.devs.devB = { code: 'B', name: '박입력', t: Date.now() }; M.sync = M.sync || {}; M.sync.devB = { r: Date.now() - 4 * 864e5, l: Date.now() - 3 * 864e5 } });
  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(150);
  ok('할 일: 박입력 PC와 3일째 합치지 않음', /박입력 3일째/.test(await pg.textContent('#stTodo .tdc[data-k=sync]').catch(() => '')));

  // ---- 현장·관리 모드 ----
  ok('PC 판 기본은 관리 모드 (탭 전부)', await pg.textContent('#chipMode') === '관리 모드' && await pg.isVisible('#tabs button[data-t=tidy]'));
  await pg.click('#chipMode'); await pg.waitForTimeout(150);
  const vis = await pg.$$eval('#tabs button', a => a.filter(b => b.offsetParent).map(b => b.dataset.t));
  ok('현장 모드: 시작·임시라벨·입력 탭만', JSON.stringify(vis) === JSON.stringify(['start', 'labels', 'input']), vis);
  ok('현장 모드: 조사 지우기 칸 숨김', !(await pg.isVisible('#stDangerD')));
  await pg.reload(); await pg.waitForTimeout(700);
  ok('현장 모드가 다시 열어도 유지', await pg.textContent('#chipMode') === '현장 모드');
  await pg.click('#chipMode'); await pg.waitForTimeout(150);
  ok('관리 모드로 되돌리면 탭 전부', await pg.isVisible('#tabs button[data-t=tidy]'));

  // ---- 검토 ----
  await pg.click('#tabs button[data-t=tidy]'); await pg.click('[data-f=rvq]'); await pg.waitForSelector('#rvCard');
  const t0 = await pg.textContent('#rvCard .sqt');
  ok('검토 대기: 미확정 4철', /검토 대기 4철/.test(await pg.textContent('#rvCard')), await pg.textContent('#rvCard'));
  await pg.keyboard.press('1'); await pg.waitForTimeout(120);
  ok('1 키 → 확정, 다음 철로', (await I()).filter(x => x.ok).length === 1 && await pg.textContent('#rvCard .sqt') !== t0);
  const t1 = await pg.textContent('#rvCard .sqt');
  await pg.keyboard.press('2'); await pg.waitForSelector('#modal.on');
  await pg.click('#modalBox .acts button.w'); await pg.waitForTimeout(100);
  ok('사유 없이 되돌리기는 막힘', (await I()).every(x => x.rv !== 'back'));
  await pg.keyboard.press('2'); await pg.waitForSelector('#modal.on');
  await pg.check('#modalBox input[name=rvW][value="연도"]'); await pg.fill('#rvMm', '종료연도 확인'); await pg.click('#modalBox .acts button.w'); await pg.waitForTimeout(120);
  const back = (await I()).find(x => x.rv === 'back');
  ok('2 키 → 되돌림, 사유 남음', back && back.t === t1 && back.why === '연도 · 종료연도 확인', back);
  await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(80);
  ok('→ 키 → 건너뛰기 (남은 1철)', /검토 대기 1철/.test(await pg.textContent('#rvCard')));
  ok('검토 대기 거르기 수에서 되돌린 철은 빠짐', /2/.test(await pg.textContent('[data-f=rvq] b')) && /1/.test(await pg.textContent('[data-f=rvback] b')));
  // 되돌아온 철은 입력자 할 일에
  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(150);
  ok('할 일: 되돌아온 철 1철 (사유 보임)', /1철/.test(await pg.textContent('#stTodo .tdc[data-k=rvback]').catch(() => '')) && /연도/.test(await pg.textContent('#stTodo .tdc[data-k=rvback]')));
  await pg.click('#stTodo .tdc[data-k=rvback] button'); await pg.waitForTimeout(150);
  await pg.click('#tdWrap tbody tr[data-id]'); await pg.waitForSelector('#drawer.on');
  ok('서랍에 되돌림 사유가 보임', /되돌림/.test(await pg.textContent('#drawer')) && /종료연도 확인/.test(await pg.textContent('#drawer')));
  await pg.fill('#dY2', '2013'); await pg.click('#dSave'); await pg.waitForTimeout(150);
  const fx = (await I()).find(x => x.id === back.id);
  ok('고쳐 저장하면 다시 검토 대기 (되돌림 뒤 수정 표시)', fx.rv === '' && fx.fix && !fx.ok, fx);
  // 검토자 표시 → 검토 대기 카드
  await pg.click('#tabs button[data-t=start]'); await pg.evaluate(() => { document.querySelector('#stSetD').open = true });
  await pg.check('#stRv'); await pg.waitForTimeout(150);
  ok('이 기기에서 검토함 → 할 일에 검토 대기', /3철/.test(await pg.textContent('#stTodo .tdc[data-k=rvq]').catch(() => '')));
  // 작업 파일로 검토 상태가 옮겨감
  const w = await pg.evaluate(() => JSON.stringify(window.__slr.workFile().items.map(x => [x.title, x.rv || '', !!x.ok])));
  ok('작업 파일에 검토 상태가 들어감', /"가 예산서"|"나 인사철"/.test(w) && w.includes('true'));
  ok('페이지 오류 없음', errs.length === 0, errs);
  await ctx.close();

  // ---- 태블릿 판은 처음부터 현장 모드 ----
  if (TAB) {
    const c2 = await br.newContext({ ...devices['Galaxy Tab S4 landscape'] }); const p2 = await c2.newPage();
    await p2.goto('file://' + TAB); await p2.waitForTimeout(600);
    await p2.fill('#nsName', '태블릿'); await p2.fill('#nsWho', '이현장'); await p2.click('#nsGo'); await p2.waitForTimeout(300);
    const v2 = await p2.$$eval('#tabs button', a => a.filter(b => b.offsetParent).map(b => b.dataset.t));
    ok('태블릿 판 기본은 현장 모드', await p2.textContent('#chipMode') === '현장 모드' && !v2.includes('tidy'), v2);
    const h = await p2.$eval('#tabs button[data-t=input]', b => b.getBoundingClientRect().height);
    ok('현장 모드 탭 높이 44px 이상', h >= 44, h);
    await c2.close();
  }
  await br.close(); console.log(fail ? `\n${fail} FAIL` : '\nALL PASS'); process.exit(fail ? 1 : 0);
})();
