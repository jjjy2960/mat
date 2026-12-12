// 공유 폴더 한 번에 합치기: PC마다 가장 새 파일만, 이 PC 것·이미 합친 것·다른 조사 건너뛰기, 이 PC 자동 저장 파일 만들기
// 폴더 고르기 창은 시험에서 열 수 없어 가짜 폴더로 바꿔 끼웁니다.
// 실행: node tests/folder.test.js <서가목록작성.html>
const { chromium } = require('playwright');
const [APP] = process.argv.slice(2);
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1300, height: 900 } }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.addInitScript(() => {
    window.__files = {}; window.__picks = 0;
    const fileH = n => ({ kind: 'file', name: n, getFile: async () => new File([window.__files[n]], n),
      queryPermission: async () => 'granted', requestPermission: async () => 'granted',
      createWritable: async () => { let buf = ''; return { write: async t => { buf += typeof t === 'string' ? t : await new Blob([t]).text() }, close: async () => { window.__files[n] = buf } } } });
    window.showDirectoryPicker = async () => { window.__picks++; return {
      kind: 'directory', name: '공유', queryPermission: async () => 'granted', requestPermission: async () => 'granted',
      entries: async function* () { for (const n of Object.keys(window.__files)) yield [n, fileH(n)] },
      getFileHandle: async (n, o) => { if (!(n in window.__files)) { if (!o || !o.create) throw new Error('없음'); window.__files[n] = '' } return fileH(n) } } };
  });
  await pg.goto('file://' + APP); await pg.waitForTimeout(500);
  await pg.fill('#nsName', '폴더'); await pg.fill('#nsWho', '김'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  await pg.click('#tabs button[data-t=input]');
  await pg.fill('#inShelf', '01-01'); await pg.press('#inShelf', 'Enter'); await pg.fill('#fTitle', '이 PC 철'); await pg.fill('#fY1', '2010'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(300);
  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(300);
  await pg.evaluate(() => document.querySelectorAll('#startHome details').forEach(d => d.open = true)); ok('[시작]에 공유 폴더 칸 (처음 한 번 설정 안)', await pg.isVisible('#stDir') && await pg.isVisible('#stDirMine'));
  // 폴더 안 파일들: B의 새 파일·옛 파일, 이 PC 파일, 다른 조사, 깨진 파일
  await pg.evaluate(() => {
    const S = window.__slr, base = S.workFile(), t = Date.now();
    const mk = (from, at, title, sid) => { const w = JSON.parse(JSON.stringify(base)); w.at = at; w.from = from; if (sid) w.sid = sid;
      const it = JSON.parse(JSON.stringify(w.items[0])); it.id = from.code + '-0001'; it.code = from.code; it.dev = from.id; it.title = title; it.at = at; for (const k in it.ft) it.ft[k] = at;
      w.items = [it]; return JSON.stringify(w) };
    const B = { id: 'devB', code: 'B', name: '박' };
    window.__files['B_새.json'] = mk(B, t + 100, 'B 새 철');
    window.__files['B_옛.json'] = mk(B, t + 50, 'B 옛 철');
    window.__files['나.json'] = JSON.stringify(base);
    window.__files['딴조사.json'] = mk({ id: 'devC', code: 'C', name: '최' }, t + 60, 'C 철', 'other-sid');
    window.__files['깨짐.json'] = '{';
    window.__files['메모.txt'] = '무시';
  });
  await pg.evaluate(() => document.querySelectorAll('#startHome details').forEach(d => d.open = true)); await pg.click('#stDir'); await pg.waitForSelector('#modal.on');
  let t = await pg.textContent('#modalBox');
  ok('합치기 결과에 폴더 요약 (합칠 것 1 · 이 PC 것 1 · 옛 파일 1 · 다른 조사 1 · 읽을 수 없음 1)',
    /작업 파일 5개/.test(t) && /합칠 것 1/.test(t) && /이 PC 것 1/.test(t) && /같은 PC의 옛 파일 1/.test(t) && /다른 조사 1/.test(t) && /읽을 수 없음 1/.test(t), t.slice(0, 400));
  await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(300);
  ok('B의 가장 새 파일만 들어옴', await pg.evaluate(() => { const it = window.__slr.I.get('B-0001'); return !!it && it.title === 'B 새 철' && !window.__slr.I.get('C-0001') }));
  await pg.evaluate(() => document.querySelectorAll('#startHome details').forEach(d => d.open = true)); await pg.click('#stDir'); await pg.waitForSelector('#modal.on'); t = await pg.textContent('#modalBox');
  ok('다시 누르면 ‘새로 합칠 파일이 없습니다’ (이미 합친 것 1)', /새로 합칠 파일이 없습니다/.test(t) && /이미 합친 것 1/.test(t), t.slice(0, 300));
  await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(200);
  ok('폴더는 한 번만 고름', await pg.evaluate(() => window.__picks === 1));
  // B가 더 새 파일을 올리면 다시 들어옴
  await pg.evaluate(() => { const w = JSON.parse(window.__files['B_새.json']); w.at += 1000; w.items[0].title = 'B 고침'; w.items[0].ft.title = w.at; window.__files['B_새.json'] = JSON.stringify(w) });
  await pg.evaluate(() => document.querySelectorAll('#startHome details').forEach(d => d.open = true)); await pg.click('#stDir'); await pg.waitForSelector('#modal.on'); await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(300);
  ok('B가 다시 저장한 내용이 들어옴', await pg.evaluate(() => window.__slr.I.get('B-0001').title === 'B 고침'));
  // 이 PC 자동 저장 파일을 폴더에
  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(200);
  await pg.evaluate(() => document.querySelectorAll('#startHome details').forEach(d => d.open = true)); await pg.click('#stDirMine'); await pg.waitForTimeout(600);
  const mine = await pg.evaluate(() => { const n = Object.keys(window.__files).find(n => /^목록작성_자동저장_/.test(n)); if (!n) return null; try { const w = JSON.parse(window.__files[n]); return { n, ids: w.items.map(x => x.id).sort() } } catch (e) { return { n, bad: window.__files[n].slice(0, 50) } } });
  ok('[이 PC 자동 저장 파일을 이 폴더에]: 폴더에 파일이 생기고 내용이 들어감', mine && mine.ids && mine.ids.includes('A-0001') && mine.ids.includes('B-0001'), mine);
  ok('자동 저장 파일 연결됨 표시', /연결됨/.test(await pg.evaluate(() => document.querySelector('#t-start').innerText)));
  ok('오류 없음', !errs.length, errs);
  await br.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
