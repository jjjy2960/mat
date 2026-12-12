// 라벨 위치 보정: 이 PC에 저장(조사가 바뀌어도 그대로), 보정 시험지, 잰 값으로 보정값 계산
// 실행: node tests/labels_cal.test.js <서가목록작성.html> <임시 폴더>
const { chromium } = require('playwright'); const fs = require('fs');
const [APP, TMP] = process.argv.slice(2); fs.mkdirSync(TMP, { recursive: true });
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
(async () => {
  const errs = []; const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 1300, height: 900 } });
  await ctx.addInitScript(() => { window.print = () => { window.__printed = (window.__printed || 0) + 1; window.__printHtml = document.getElementById('print').innerHTML; }; });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.goto('file://' + APP); await pg.waitForTimeout(400);
  await pg.fill('#nsName', '라벨'); await pg.fill('#nsWho', '김'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  ok('목록 만들기 조사: 대장 점검·이동 탭은 뒤에 흐리게', await pg.evaluate(() => { const b = [...document.querySelectorAll('#tabs button')].map(x => x.dataset.t + (x.classList.contains('sec') ? '*' : '')); return b.join() === 'start,codes,labels,input,tidy,out,check*,move*'; }), await pg.evaluate(() => [...document.querySelectorAll('#tabs button')].map(x => x.dataset.t + (x.classList.contains('sec') ? '*' : '')).join()));
  await pg.click('#tabs button[data-t=labels]'); await pg.waitForTimeout(200);
  const left0 = await pg.$eval('#lbPrev .lb', e => parseFloat(e.style.left));
  await pg.click('#lbCal'); await pg.waitForFunction(() => window.__printed >= 1);
  const cal = await pg.evaluate(() => window.__printHtml);
  ok('보정 시험지: 십자 ①②·20mm 눈금·설명', /① 여기/.test(cal) && /②/.test(cal) && /0~20mm 눈금/.test(cal) && /라벨 위치 보정 시험지/.test(cal));
  await pg.click('#lbCalIn'); await pg.waitForSelector('#calX'); await pg.fill('#calX', '32'); await pg.fill('#calY', '28.5'); await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(200);
  ok('잰 값 32·28.5mm → 보정 가로 -2, 세로 +1.5', (await pg.inputValue('#lbOx')) === '-2' && (await pg.inputValue('#lbOy')) === '1.5');
  ok('이 PC에 저장', await pg.evaluate(() => { const v = JSON.parse(localStorage.getItem('slr-lbl-off')); return v.ox === -2 && v.oy === 1.5; }));
  const left1 = await pg.$eval('#lbPrev .lb', e => parseFloat(e.style.left));
  ok('미리보기 라벨이 2mm 왼쪽으로', Math.abs(left1 - (left0 - 2)) < 0.01, { left0, left1 });
  ok('보정값 안내 문구', /가로 -2mm, 세로 \+1.5mm/.test(await pg.textContent('#lbOffMsg')));
  await pg.click('#lbCalIn'); await pg.waitForSelector('#calX'); await pg.fill('#calX', '80'); await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(200);
  ok('엉뚱한 값(80mm)은 받지 않음', (await pg.inputValue('#lbOx')) === '-2');
  // 다른 조사로 바꿔도(새 조사) 그대로
  await pg.evaluate(() => { localStorage.setItem('slr-keep', '1'); });
  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(150);
  await pg.click('#stArchGo'); await pg.waitForSelector('#modal.on'); await pg.click('#modalBox .acts button:has-text("보관하고 새 조사 화면으로")'); await pg.waitForSelector('#nsName', { state: 'visible' });
  await pg.fill('#nsName', '라벨2'); await pg.fill('#nsWho', '김'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  await pg.click('#tabs button[data-t=labels]'); await pg.waitForTimeout(200);
  ok('새 조사에서도 이 PC 보정값 그대로', (await pg.inputValue('#lbOx')) === '-2' && (await pg.inputValue('#lbOy')) === '1.5', [await pg.inputValue('#lbOx'), await pg.inputValue('#lbOy')]);
  ok('페이지 오류 없음', errs.length === 0, errs);
  await br.close(); console.log(fail ? `\n실패 ${fail}` : '\n모두 통과'); process.exit(fail ? 1 : 0);
})();
