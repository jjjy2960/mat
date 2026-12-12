// 전용 프로그램판(Tauri) 연결: window.__TAURI__ 를 흉내 내어 자동 백업·바로 저장·폴더 열기가 불리는지 본다.
// 브라우저에서는(흉내 없음) 아무것도 바뀌지 않는지도 본다.
// 실행: node tests/desk.test.js <서가목록작성.html>
const { chromium } = require('playwright');
const [APP] = process.argv.slice(2);
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d).slice(0, 300) : '')); if (!c) fail++; };
const MOCK = () => {
  window.__calls = [];
  window.__TAURI__ = { core: { invoke: async (cmd, args) => {
    window.__calls.push({ cmd, args });
    if (cmd === 'desk_info') return { backup: 'C:\\문서\\서가목록작성\\자동백업', export: 'C:\\문서\\서가목록작성\\내보내기' };
    if (cmd === 'backup_write') { if (window.__failBackup) throw '디스크가 가득 찼습니다'; return 'C:\\문서\\서가목록작성\\자동백업\\x_최신.json'; }
    if (cmd === 'save_file') return 'C:\\문서\\서가목록작성\\내보내기\\' + args.name;
    if (cmd === 'open_folder') return null;
    throw 'unknown ' + cmd;
  } } };
};
(async () => {
  const br = await chromium.launch();
  // 1) 전용 프로그램 흉내
  const ctx = await br.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
  await ctx.addInitScript(MOCK);
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  let downloads = 0; pg.on('download', () => downloads++);
  await pg.goto('file://' + APP); await pg.waitForTimeout(600);
  await pg.fill('#nsName', '전용판 시험'); await pg.fill('#nsWho', '김입력'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  await pg.click('#tabs button[data-t=input]');
  await pg.fill('#inShelf', '01-01'); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(120);
  await pg.fill('#fTitle', '백업 시험 철'); await pg.fill('#fY1', '2015'); await pg.fill('#fRet', '10'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(300);
  // 1분 주기 대신 창이 가려질 때(visibilitychange) 백업이 도는지
  await pg.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
  await pg.waitForTimeout(400);
  const bk = await pg.evaluate(() => window.__calls.filter(c => c.cmd === 'backup_write'));
  const last = bk[bk.length - 1] || { args: {} };
  let parsed = null; try { parsed = JSON.parse(last.args.text) } catch (e) {}
  ok('자동 백업이 불림', bk.length >= 1, bk.length);
  ok('백업 내용은 작업 파일 전체 (철 포함)', parsed && parsed.schema === 'slr-work/1' && JSON.stringify(parsed).includes('백업 시험 철'), last.args.text && last.args.text.slice(0, 80));
  ok('백업에 날짜·조사 이름이 같이 감', /^\d{4}-\d{2}-\d{2}$/.test(last.args.day) && last.args.survey === '전용판 시험', [last.args.day, last.args.survey]);
  // 바뀐 것이 없으면 다시 쓰지 않음
  const n1 = bk.length;
  await pg.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await pg.waitForTimeout(300);
  ok('바뀐 것 없으면 다시 쓰지 않음', (await pg.evaluate(() => window.__calls.filter(c => c.cmd === 'backup_write').length)) === n1);
  await pg.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); });
  // 저장 상태 줄
  ok('저장 상태에 ‘자동 백업 hh:mm’', /자동 백업 \d{1,2}:\d{2}/.test(await pg.innerText('body')));
  // [시작] 안내·폴더 열기
  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(200);
  ok('[시작]에 전용 프로그램 자동 백업 안내', /전용 프로그램 자동 백업: 마지막/.test(await pg.textContent('#startHome')));
  ok('오늘 할 일에 ‘작업 파일 오늘 저장 안 함’ 없음', !/오늘 저장 안 함/.test(await pg.textContent('#startHome')));
  await pg.click('#stDeskB'); await pg.click('#stDeskE'); await pg.waitForTimeout(100);
  const of = await pg.evaluate(() => window.__calls.filter(c => c.cmd === 'open_folder').map(c => c.args.which));
  ok('폴더 열기 단추 → open_folder backup/export', JSON.stringify(of) === '["backup","export"]', of);
  // 작업 파일 저장 → 저장 창 없이 save_file
  await pg.click('#stSave'); await pg.waitForTimeout(500);
  const sf = await pg.evaluate(() => window.__calls.filter(c => c.cmd === 'save_file').map(c => ({ name: c.args.name, n: c.args.b64.length, head: atob(c.args.b64).slice(0, 30) })));
  ok('작업 파일 저장 → save_file (브라우저 다운로드 없음)', sf.length === 1 && /^목록작성_전용판_시험_.*\.json$/.test(sf[0].name) && downloads === 0, { sf, downloads });
  ok('save_file 내용이 작업 파일 JSON', sf[0] && sf[0].head.startsWith('{'), sf[0] && sf[0].head);
  ok('알림에 저장 경로와 [폴더 열기]', /내보내기\\목록작성_/.test(await pg.textContent('#toast')) && /폴더 열기/.test(await pg.textContent('#toast')));
  // 백업 실패 → 경고
  await pg.evaluate(() => { window.__failBackup = true });
  await pg.click('#tabs button[data-t=input]');
  await pg.fill('#inShelf', '01-01'); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(120);
  await pg.fill('#fTitle', '두 번째 철'); await pg.fill('#fY1', '2016'); await pg.fill('#fRet', '10'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); }); await pg.waitForTimeout(400);
  ok('백업 실패 → 상태 줄 ‘자동 백업 안 됨’과 경고', /자동 백업 안 됨/.test(await pg.innerText('body')) && /자동 백업 폴더에 쓰지 못했습니다/.test(await pg.innerText('body')));
  ok('전용판 흉내: 페이지 오류 없음', errs.length === 0, errs);
  await ctx.close();

  // 2) 브라우저(흉내 없음): 그대로
  const c2 = await br.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
  const p2 = await c2.newPage(); const e2 = []; p2.on('pageerror', e => e2.push(e.message)); p2.on('dialog', d => d.accept());
  await p2.goto('file://' + APP); await p2.waitForTimeout(600);
  await p2.fill('#nsName', '브라우저'); await p2.fill('#nsWho', '김입력'); await p2.click('#nsGo'); await p2.waitForTimeout(300);
  await p2.click('#tabs button[data-t=start]'); await p2.waitForTimeout(200);
  ok('브라우저: 전용판 안내·단추 없음', !(await p2.$('#stDeskB')) && !/전용 프로그램 자동 백업/.test(await p2.innerText('body')));
  const [dl] = await Promise.all([p2.waitForEvent('download', { timeout: 5000 }).catch(() => null), p2.click('#stSave')]);
  ok('브라우저: 작업 파일 저장은 그대로 다운로드', !!dl);
  ok('브라우저: 페이지 오류 없음', e2.length === 0, e2);
  await br.close();
  console.log(fail ? `\n${fail}개 실패` : '\n모두 통과'); process.exit(fail ? 1 : 0);
})();
