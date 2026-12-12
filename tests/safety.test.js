// 자료 안전: 옛 판으로 열기 막기 · 저장소 읽기 실패 · 자동 사본과 되돌리기 · 시계 경고 · 더 새 판의 작업 파일
// 실행: node tests/safety.test.js <서가목록작성.html> <임시 폴더>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [APP, TMP] = process.argv.slice(2); fs.mkdirSync(TMP, { recursive: true });
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
const URL = 'file://' + APP;
const putMeta = (pg, patch) => pg.evaluate(p => new Promise(res => { const rq = indexedDB.open('shelf-register', 1); rq.onsuccess = () => { const db = rq.result; const tx = db.transaction('kv', 'readwrite'); const st = tx.objectStore('kv'); const g = st.get('meta'); g.onsuccess = () => { st.put(Object.assign(g.result, p), 'meta') }; tx.oncomplete = () => { db.close(); res() } } }), patch);
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ acceptDownloads: true, viewport: { width: 1300, height: 900 } }); let pg = await ctx.newPage();
  const errs = []; const watch = p => { p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept()) }; watch(pg);
  await pg.goto(URL); await pg.waitForTimeout(500);
  await pg.fill('#nsName', '안전'); await pg.fill('#nsWho', '김'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  await pg.click('#tabs button[data-t=input]');
  for (const t of ['가 철', '나 철', '다 철']) { await pg.fill('#inShelf', '01-01'); await pg.press('#inShelf', 'Enter'); await pg.fill('#fTitle', t); await pg.fill('#fY1', '2010'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(120); }
  await pg.evaluate(() => window.__slr.flush());
  ok('저장할 때 판 번호를 함께 적음', await pg.evaluate(() => !!window.__slr.M.appVer));

  // 1. 자동 사본: 일괄 작업 직전 + 되돌리기
  await pg.click('#tabs button[data-t=tidy]'); await pg.click('#tdBatch summary'); await pg.click('#tdSerial'); await pg.waitForSelector('#modal.on'); await pg.selectOption('#srW', 'all'); await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(500);
  ok('일련번호 매기기 직후 일련번호 1~3', await pg.evaluate(() => [...window.__slr.I.values()].map(x => x.serial).sort().join(',')) === '1,2,3');
  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(400);
  await pg.evaluate(() => document.querySelectorAll('#startHome details').forEach(d => d.open = true)); const snapTxt = await pg.textContent('#stSnaps');
  ok('시작 화면에 ‘일련번호 매기기 전’ 사본 (3철)', /일련번호 매기기 전/.test(snapTxt) && /3철/.test(snapTxt), snapTxt);
  await pg.click('#stSnaps [data-snap]'); await pg.waitForSelector('#modal.on'); await pg.click('#modalBox .acts button.w'); await pg.waitForTimeout(600);
  ok('되돌리면 일련번호가 없던 때로', await pg.evaluate(() => [...window.__slr.I.values()].every(x => x.serial == null)));
  await pg.waitForTimeout(300);
  await pg.evaluate(() => document.querySelectorAll('#startHome details').forEach(d => d.open = true)); ok('되돌리기 전 상태도 사본으로 남음', /되돌리기 전/.test(await pg.textContent('#stSnaps')));
  await pg.reload(); await pg.waitForTimeout(800);
  ok('다시 열어도 되돌린 상태 그대로', await pg.evaluate(() => window.__slr.I.size === 3 && [...window.__slr.I.values()].every(x => x.serial == null)));

  // 2. 시계: 저장된 시각이 지금보다 하루 늦으면 경고
  await pg.evaluate(() => { const it = [...window.__slr.I.values()][0]; it.ft.title = Date.now() + 2 * 864e5; window.__slr.markItemPublic && 0; });
  await pg.evaluate(() => new Promise(res => { const rq = indexedDB.open('shelf-register', 1); rq.onsuccess = () => { const db = rq.result; const tx = db.transaction('items', 'readwrite'); const st = tx.objectStore('items'); const it = [...window.__slr.I.values()][0]; st.put(it); tx.oncomplete = () => { db.close(); res() } } }));
  await pg.reload(); await pg.waitForTimeout(800);
  ok('시계 경고: 저장된 시각이 이틀 늦으면 배너', /PC 시계를 확인하세요/.test(await pg.textContent('#banner')), await pg.textContent('#banner'));

  // 3. 더 새 판의 작업 파일을 합치려 하면 경고
  const w = await pg.evaluate(() => { const w = window.__slr.workFile(); w.app = '2099-01-01-1'; return JSON.stringify(w) }); const wf = path.join(TMP, 'newer.json'); fs.writeFileSync(wf, w);
  const [fc] = await Promise.all([pg.waitForEvent('filechooser'), pg.click('#stImport')]); await fc.setFiles(wf);
  await pg.waitForSelector('#modal.on');
  ok('더 새 판 작업 파일: 경고하고 기본은 건너뛰기', /더 새 판에서 저장한 작업 파일/.test(await pg.textContent('#modalBox')));
  await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(300); if (await pg.$('#modal.on')) await pg.click('#modalBox .acts button.p');

  // 4. 옛 판으로 열기: 저장된 판이 더 새 판이면 막고 저장하지 않음
  await putMeta(pg, { appVer: '2099-01-01-1' });
  await pg.reload(); await pg.waitForTimeout(800);
  ok('옛 판으로 열면 막는 화면', /더 새 판으로 저장된 자료/.test(await pg.textContent('body')) && await pg.isVisible('#blockScr'));
  await pg.evaluate(async () => { window.__slr.M.name = '바뀜'; await window.__slr.flush() });
  const nm = await pg.evaluate(() => new Promise(res => { const rq = indexedDB.open('shelf-register', 1); rq.onsuccess = () => { const db = rq.result; const g = db.transaction('kv').objectStore('kv').get('meta'); g.onsuccess = () => { res([g.result.name, g.result.appVer]); db.close() } } }));
  ok('막힌 화면에서는 저장하지 않음 (판 번호도 그대로)', nm[0] === '안전' && nm[1] === '2099-01-01-1', nm);
  await ctx.close();

  // 5. 저장소 읽기 실패: 새 조사를 막고 다시 시도 안내
  const ctx2 = await br.newContext(); const p2 = await ctx2.newPage(); watch(p2);
  await p2.addInitScript(() => { IDBObjectStore.prototype.getAll = function () { throw new Error('시험용 읽기 실패') } });
  await p2.goto(URL); await p2.waitForTimeout(600);
  ok('저장소 읽기 실패: 안내 화면과 [다시 시도]', await p2.isVisible('#blockScr') && /읽지 못했습니다/.test(await p2.textContent('#blockScr')));
  ok('저장소 읽기 실패: 작은 저장소로 몰래 바꾸지 않음', await p2.evaluate(() => !localStorage.getItem('slr-doc')));
  await ctx2.close();

  ok('오류 없음', !errs.filter(e => !/시험용 읽기 실패/.test(e)).length, errs);
  await br.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
