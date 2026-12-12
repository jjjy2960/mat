// 태블릿 판(서가목록작성_태블릿.html): 갤럭시탭 크기·터치에서 화면, 손가락 크기, 저장 단추가 늘 보임, 저장이 막혔을 때 경고
// 실행: node tests/tablet.test.js <서가목록작성_태블릿.html> <서가목록작성.html>
const { chromium, devices } = require('playwright');
const [TAB, PC] = process.argv.slice(2);
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
const BLOCK = () => { // 안드로이드에서 파일을 바로 연 화면처럼: 브라우저가 저장소를 막음
  Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('blocked', 'SecurityError') } });
  Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError') } });
};
async function start(p) {
  await p.fill('#nsName', '시험'); await p.fill('#nsOrg', '기관'); await p.fill('#nsWho', '김등록'); await p.click('#nsGo'); await p.waitForTimeout(300);
  await p.click('#tabs button[data-t=input]'); await p.fill('#inShelf', '01-01'); await p.press('#inShelf', 'Enter'); await p.waitForTimeout(250); // 서가를 고르면 60ms 뒤 제목 칸으로 옮겨 감
  await p.fill('#fTitle', '가 예산 철'); await p.fill('#fY1', '2010'); await p.click('#fSave'); await p.waitForTimeout(300);
}
const adm = async c => { await c.addInitScript(() => { try { localStorage.setItem('slr-mode', 'admin') } catch (e) {} }); return c };   /* 모든 탭 쓰는 시험: 관리 모드로 */
(async () => {
  const br = await chromium.launch();
  for (const [name, dev] of [['가로', 'Galaxy Tab S4 landscape'], ['세로', 'Galaxy Tab S4']]) {
    const ctx = await adm(await br.newContext({ ...devices[dev] })); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    await p.goto('file://' + TAB); await p.waitForTimeout(600);
    ok(`${name}: 태블릿 판 표시`, await p.evaluate(() => document.documentElement.classList.contains('tablet') && /태블릿용/.test(document.querySelector('#hd small').textContent)));
    ok(`${name}: 저장 경고 없음 (정상 저장)`, !(await p.$('#banner .banner.err')));
    await start(p);
    const n = await p.evaluate(() => [...window.__slr.I.values()].length);
    ok(`${name}: 손가락으로 저장됨`, n === 1, n);
    await p.evaluate(() => window.scrollTo(0, 0)); await p.click('#fTitle'); await p.waitForTimeout(500);
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
    const sb = await p.evaluate(() => { const r = document.querySelector('#fSave').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, vh: innerHeight } });
    ok(`${name}: [저장하고 다음 철]이 화면 안에 보임 (맨 위로 올려도)`, sb.bottom <= sb.vh && sb.top >= 0, sb);
    const small = await p.evaluate(() => [...document.querySelectorAll('#t-input button,#t-input input:not([type=checkbox]),#t-input select,#tabs button')].filter(e => e.offsetParent && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 44).map(e => (e.id || e.className) + ':' + Math.round(e.getBoundingClientRect().height)));
    ok(`${name}: 입력 화면 단추·칸 모두 44px 이상`, !small.length, small);
    await p.click('#tabs button[data-t=tidy]'); await p.waitForTimeout(300);
    const cb = await p.evaluate(() => { const c = document.querySelector('#tdWrap input[type=checkbox]'); return c ? c.getBoundingClientRect().height : -1 });
    ok(`${name}: 목록 정리 고르기 네모 26px`, cb >= 26, cb);
    for (const t of ['start', 'codes', 'labels', 'out']) await p.click(`#tabs button[data-t=${t}]`);
    ok(`${name}: 모든 탭 열어도 오류 없음`, !errs.length, errs);
    await ctx.close();
  }
  // 새로고침·뒤에 남은 창: 막는 창이 새로고침마다 뜨지 않고, 남은 창이 잠금을 쥐고 있으면 [이 창에서 계속]으로 이어 씀
  {
    const ctx = await adm(await br.newContext({ ...devices['Galaxy Tab S4 landscape'] })); const errs = [];
    const watch = p => { p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept()); return p };
    const a = watch(await ctx.newPage()); await a.goto('file://' + TAB); await a.waitForTimeout(600); await start(a);
    let shown = 0;
    for (let i = 0; i < 6; i++) { await a.reload(); await a.waitForTimeout(150); if (await a.isVisible('#dupTab')) shown++; await a.waitForTimeout(450); }
    ok('새로고침 6번: 막는 창 안 뜸, 철 그대로', shown === 0 && !(await a.isVisible('#dupTab')) && (await a.evaluate(() => window.__slr.I.size)) === 1, shown);
    const c = watch(await ctx.newPage()); await c.goto('file://' + TAB); await c.waitForTimeout(2200);
    ok('남은 창이 있으면 막는 창 + [이 창에서 계속]', await c.isVisible('#dupTab') && await c.isVisible('#dupSteal'));
    await c.click('#dupSteal'); await c.waitForTimeout(500);
    ok('[이 창에서 계속] → 이 창 열림, 철 그대로', !(await c.isVisible('#dupTab')) && (await c.evaluate(() => window.__slr.I.size)) === 1);
    ok('앞 창은 멈춤 알림', /다른 창에서 이어서/.test(await a.$eval('#dupTab', e => e.innerText).catch(() => '')));
    await c.fill('#fTitle', '둘째 철'); await c.press('#fTitle', 'Enter'); await c.waitForTimeout(400);
    await a.evaluate(() => { window.__slr.M.name = '멈춘 창에서 바꿈' }); await a.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await a.waitForTimeout(300);
    await c.reload(); await c.waitForTimeout(1200);
    ok('멈춘 창은 저장하지 않음 (새 창 내용 그대로)', (await c.evaluate(() => [window.__slr.I.size, window.__slr.M.name]))[0] === 2 && (await c.evaluate(() => window.__slr.M.name)) !== '멈춘 창에서 바꿈');
    ok('잠금 시험 중 오류 없음', !errs.length, errs);
    await ctx.close();
  }
  // 저장이 막힌 경우: 태블릿 판·PC 판 모두 빨간 경고
  for (const [name, f] of [['태블릿', TAB], ['PC', PC]]) {
    const ctx = await adm(await br.newContext({ ...devices['Galaxy Tab S4 landscape'] })); await ctx.addInitScript(BLOCK); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + f); await p.waitForTimeout(600);
    const w = await p.$eval('#banner', e => e.innerText).catch(() => '');
    ok(`${name}: 저장이 막히면 처음부터 빨간 경고`, /저장되지 않습니다/.test(w), w);
    await start(p);
    ok(`${name}: 조사를 만든 뒤에도 경고가 남음`, /저장되지 않습니다/.test(await p.$eval('#banner', e => e.innerText)));
    ok(`${name}: 막혀도 입력은 되고 오류 없음`, (await p.evaluate(() => window.__slr.I.size)) === 1 && !errs.length, errs);
    await ctx.close();
  }
  await br.close();
  console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
