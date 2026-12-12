// 디자인 정리: 오류 칸 aria-invalid, 탭 아이콘, 빈 화면 그림, 표 줄 높이, 큰 글자·고대비, 알림 모양
// 실행: node tests/design.test.js <서가목록작성.html> [화면 저장 폴더]
const { chromium } = require('playwright');
const FILES = process.argv.slice(2); const SHOT = process.env.SHOT;
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d).slice(0, 300) : '')); if (!c) fail++; };
(async () => {
  const br = await chromium.launch();
  for (const APP of FILES) { const TAG = /태블릿/.test(APP) ? '태블릿 ' : ''; console.log('— ' + (TAG || 'PC ') + '판');
  const ctx = await br.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(() => localStorage.setItem('slr-mode', 'admin'));
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + APP); await pg.waitForTimeout(600);
  await pg.fill('#nsName', '디자인 시험'); await pg.fill('#nsWho', '김입력'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  const shot = async n => { if (SHOT) await pg.screenshot({ path: `${SHOT}/${TAG}${n}.png` }); };

  ok('탭 8개에 아이콘', (await pg.$$eval('#tabs button[data-t] svg.ti', a => a.length)) === 8);
  ok('탭 글자는 그대로', (await pg.textContent('#tabs button[data-t=start]')).trim() === '시작');
  await shot('d_start');

  await pg.click('#tabs button[data-t=input]');
  await pg.fill('#inShelf', '01-01'); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(150);
  ok('빈 서가 → 서가 그림과 다음 할 일', !!(await pg.$('#listBody .empty svg')) && /첫 철/.test(await pg.textContent('#listBody')));
  await pg.fill('#fTitle', ''); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(150);
  const inv = await pg.$$eval('[aria-invalid=true]', a => a.map(e => [e.id, e.getAttribute('aria-describedby')]));
  ok('비운 칸 저장 → 오류 칸 aria-invalid·설명 연결', inv.length === 1 && inv[0][1] === 'ferr' && !!(await pg.$('#ferr')), inv);
  const bc = await pg.$eval('[aria-invalid=true]', e => getComputedStyle(e).borderTopWidth);
  ok('오류 칸 테두리 2px', bc === '2px', bc);
  await shot('d_input_err');
  await pg.fill('#fTitle', '도로 보수 계획'); await pg.fill('#fY1', '2015'); await pg.fill('#fRet', '10'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(200);
  ok('저장 뒤 오류 표시 사라짐', (await pg.$$('[aria-invalid=true]')).length === 0 && !(await pg.$('#ferr')));
  await pg.focus('#fTitle');
  const fw = await pg.$eval('#fTitle', e => [getComputedStyle(e).borderTopWidth, getComputedStyle(e).boxShadow]);
  ok('포커스 칸 2px 테두리 + 둘레', fw[0] === '2px' && /rgba?\(/.test(fw[1]), fw);

  await pg.click('#tabs button[data-t=tidy]'); await pg.waitForTimeout(200);
  ok('[목록 정리] 줄 높이 단추 3개', (await pg.$$('#tdDens button')).length === 3);
  const pad = () => pg.$eval('#tdWrap tbody td', e => getComputedStyle(e).paddingTop);
  const p0 = await pad();
  await pg.click('#tdDens button[data-d=c]'); await pg.waitForTimeout(80); const pc = await pad();
  await pg.click('#tdDens button[data-d=l]'); await pg.waitForTimeout(80); const pl = await pad();
  ok('빽빽 < 보통 < 넓게', parseFloat(pc) < parseFloat(p0) && parseFloat(p0) < parseFloat(pl), [pc, p0, pl]);
  ok('줄 높이 이 PC에 기억', (await pg.evaluate(() => localStorage.getItem('slr-dens'))) === 'l' && (await pg.getAttribute('#tdDens button[data-d=l]', 'aria-pressed')) === 'true');
  await pg.fill('#tdSearch', '없는 말 zzz'); await pg.waitForTimeout(300);
  ok('거른 결과 없음 → 빈 화면 그림', !!(await pg.$('#tdWrap .empty svg')));
  await pg.fill('#tdSearch', ''); await pg.waitForTimeout(250);
  await pg.click('#tdWrap tbody input[type=checkbox]'); await pg.waitForTimeout(150);
  const bulk = await pg.$eval('#tdBulk', e => [getComputedStyle(e).position, getComputedStyle(e).display]);
  ok('고른 줄 → 위에 붙는 일괄 작업 줄', bulk[0] === 'sticky' && bulk[1] !== 'none', bulk);
  await shot('d_tidy');

  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(150);
  await pg.evaluate(() => { const d = document.querySelector('#stHc'); d.closest('details') && (d.closest('details').open = true); });
  const fs0 = await pg.$eval('body', e => parseFloat(getComputedStyle(e).fontSize));
  await pg.check('#stHc'); await pg.waitForTimeout(100);
  const fs1 = await pg.$eval('body', e => parseFloat(getComputedStyle(e).fontSize));
  ok("큰 글자·고대비 켜면 글자 커짐", fs1 > fs0, [fs0, fs1]);
  ok('고대비 이 PC에 기억', (await pg.evaluate(() => localStorage.getItem('slr-hc'))) === '1');
  await pg.waitForTimeout(1500); await pg.reload(); await pg.waitForTimeout(800);
  ok('다시 열어도 고대비', await pg.evaluate(() => document.documentElement.classList.contains('hc')), await pg.evaluate(() => [Object.keys(localStorage), document.documentElement.className]));
  await shot('d_hc');
  await pg.evaluate(() => { localStorage.setItem('slr-hc', '0'); });

  const banner = await pg.evaluate(() => { const d = document.createElement('div'); d.className = 'banner err'; d.textContent = 'x'; document.body.appendChild(d);
    const r = [getComputedStyle(d, '::before').content, getComputedStyle(d).borderLeftWidth]; d.className = 'note'; r.push(getComputedStyle(d, '::before').content); d.remove(); return r; });
  ok('알림 모양: 오류 ✕ · 정보 i, 왼쪽 막대', banner[0] === '"✕"' && banner[2] === '"i"' && banner[1] === '4px', banner);
  ok('페이지 오류 없음', errs.length === 0, errs);
  await ctx.close(); }
  await br.close(); console.log(fail ? `\n실패 ${fail}` : '\n모두 통과'); process.exit(fail ? 1 : 0);
})();
