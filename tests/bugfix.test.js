// 실행: node tests/bugfix.test.js <서가목록작성.html 절대 경로>  (공개키를 넣지 않은 판)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const file = process.argv[2];
const tmp = path.join(require('os').tmpdir(), 'slr-xss');
fs.mkdirSync(tmp, { recursive: true });

(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext();
  const pg = await ctx.newPage();
  const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  pg.on('dialog', d => d.dismiss());
  await pg.goto('file://' + file);
  await pg.evaluate(() => { window.print = () => {}; });
  const res = {};
  // 조사 만들기
  await pg.fill('#nsName', '시험 조사'); await pg.fill('#nsWho', '김시험'); await pg.fill('#nsCode', 'A');
  await pg.click('#nsGo');
  await pg.click('#tabs button[data-t=input]');
  await pg.fill('#inShelf', '01-01'); await pg.press('#inShelf', 'Enter');
  const I = () => pg.evaluate(() => Object.fromEntries([...window.__slr.I.entries()].map(([k, v]) => [k, JSON.parse(JSON.stringify(v))])));

  // ⑤ 잘못된 연도
  await pg.fill('#fId', 'A-0001'); await pg.fill('#fTitle', '연도 이상'); await pg.fill('#fY1', 'abc');
  await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(200);
  res['⑤ 잘못된 연도 abc 저장 막힘'] = !(await I())['A-0001'];

  // 정상 저장
  await pg.fill('#fId', 'A-0001'); await pg.fill('#fTitle', '첫 철'); await pg.fill('#fY1', '2010'); await pg.fill('#fY2', '2010');
  await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(200);
  // 확정·일련번호·의견 붙이고 지우기
  await pg.evaluate(() => { const it = window.__slr.I.get('A-0001'); const t = Date.now(); Object.assign(it, { ok: true, okDev: window.__slr.M.dev.id, serial: 5, opinion: '이관', box: 3, del: true }); Object.assign(it.ft, { ok: t, serial: t, opinion: t, box: t, del: t }); });
  await pg.waitForTimeout(50);
  // ② 지운 번호 다시 쓰기
  await pg.fill('#fId', 'A-0001'); await pg.fill('#fTitle', '새 철'); await pg.fill('#fY1', '2011'); await pg.fill('#fY2', '2011');
  await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(200);
  { const it = (await I())['A-0001']; res['② 다시 쓴 번호에 옛 확정·일련·의견·상자 없음'] = it && !it.del && it.title === '새 철' && !it.ok && it.serial == null && !it.opinion && it.box == null; res['   (값)'] = JSON.stringify({ ok: it.ok, serial: it.serial, opinion: it.opinion, box: it.box }); }

  // ④ 연도+1 이 '미상'을 NaN 으로
  await pg.fill('#fId', 'A-0002'); await pg.fill('#fTitle', '미상 문서철'); await pg.fill('#fY1', '?'); await pg.fill('#fY2', '');
  await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(200);
  await pg.click('#qYear'); await pg.waitForTimeout(100);
  { const t = await pg.inputValue('#fTitle'); res['④ 연도+1 뒤 제목에 NaN 없음'] = !/NaN/.test(t); res['   (제목)'] = t; }

  // ③ 상자 표지 NaN
  await pg.evaluate(() => { const t = Date.now(); for (const id of ['A-0001', 'A-0002']) { const it = window.__slr.I.get(id); it.box = 1; it.ft.box = t; } });
  await pg.click('#tabs button[data-t=out]'); await pg.click('#outMore summary'); await pg.click('#cvPrint'); await pg.waitForTimeout(150);
  { const h = await pg.innerText('#print'); res['③ 보존상자표지에 NaN 없음'] = h.length > 0 && !/NaN/.test(h); res['   (생산연도 칸)'] = (/생산연도\s*([^\n]*)/.exec(h) || [])[1]; }

  // ① 번호 겹침 '나중 것이 맞음' 후 다시 합치기
  const inc = await pg.evaluate(() => { const it = JSON.parse(JSON.stringify(window.__slr.I.get('A-0001'))); it.dev = 'DOTHER'; it.at = Date.now() + 5000; it.title = '다른 PC 철'; it.by = '박다른'; for (const k in it.ft) it.ft[k] = it.at; const rep = { add: 0, chg: 0, same: 0, conf: 0 }; window.__slr.mergeItem(it, rep); return it; });
  res['   (겹침 생김)'] = await pg.evaluate(() => window.__slr.M.conflicts.length);
  await pg.click('#tabs button[data-t=tidy]'); await pg.click('#tdFilters [data-f=conf]'); await pg.click('#tdWrap [data-a=swap]'); await pg.waitForTimeout(100);
  const again = await pg.evaluate(inc => { const rep = { add: 0, chg: 0, same: 0, conf: 0 }; window.__slr.mergeItem(JSON.parse(JSON.stringify(inc)), rep); return { conf: window.__slr.M.conflicts.length, title: window.__slr.I.get('A-0001').title }; }, inc);
  res['① 나중 것이 맞음 → 다시 합쳐도 겹침 안 생김'] = again.conf === 0 && again.title === '다른 PC 철';
  res['   (다시 합친 뒤)'] = JSON.stringify(again);
  // 그 PC에서 나중에 고친 값이 들어오는지
  const later = await pg.evaluate(inc => { const x = JSON.parse(JSON.stringify(inc)); x.title = '다른 PC에서 또 고침'; x.ft.title = Date.now() + 99999; window.__slr.mergeItem(x, { add: 0, chg: 0, same: 0, conf: 0 }); return { conf: window.__slr.M.conflicts.length, title: window.__slr.I.get('A-0001').title }; }, inc);
  res['① 그 PC의 이후 수정도 반영됨'] = later.conf === 0 && later.title === '다른 PC에서 또 고침';

  // ⑥ 서랍: 저장 실패면 다음으로 넘어가지 않음
  await pg.click('#tdFilters [data-f=all]');
  await pg.click('#tdWrap tbody tr[data-id="A-0001"] td:nth-child(4)');
  await pg.fill('#dRet', '이상값');
  if (await pg.$('#dNext:not([disabled])')) { await pg.click('#dNext'); } else { await pg.click('#dPrev'); }
  await pg.waitForTimeout(100);
  { const shown = await pg.innerText('#drawer h3'); res['⑥ 서랍: 보존기간 틀리면 다음 줄로 안 넘어감'] = /A-0001/.test(shown); }
  await pg.click('#dwX'); await pg.waitForTimeout(100);
  res['⑥ 서랍: 고친 채 [닫기] → 저장할지 물음'] = !!(await pg.$('#modal.on'));
  if (await pg.$('#modal.on')) { await pg.click('#modalBox .acts button.w'); await pg.waitForTimeout(100); }

  // XSS: 파일 이름·schema 값
  const sid = await pg.evaluate(() => window.__slr.M.sid);
  const f1 = path.join(tmp, '<img src=x onerror="window.__x=1">.json');
  fs.writeFileSync(f1, JSON.stringify({ schema: 'slr-work/1', sid, name: '시험 조사', items: [] }));
  const f2 = path.join(tmp, 'b.json');
  fs.writeFileSync(f2, JSON.stringify({ schema: '<img src=x onerror="window.__y=1">' }));
  await pg.click('#tabs button[data-t=start]');
  const [fc] = await Promise.all([pg.waitForEvent('filechooser'), pg.click('#stImport')]);
  await fc.setFiles([f1, f2]); await pg.waitForTimeout(500);
  const xs = await pg.evaluate(() => ({ x: window.__x, y: window.__y, txt: document.querySelector('#modalBox').innerText.slice(0, 200) }));
  res['XSS: 불러온 파일 이름·내용이 스크립트로 실행 안 됨'] = !xs.x && !xs.y;
  res['페이지 오류'] = errs.length ? errs.join(' | ') : '없음';
  for (const [k, v] of Object.entries(res)) console.log((v === true ? 'PASS ' : v === false ? 'FAIL ' : '      ') + k + (typeof v === 'boolean' ? '' : ': ' + v));
  await br.close();
})().catch(e => { console.error('ERR', e); process.exit(1) });
