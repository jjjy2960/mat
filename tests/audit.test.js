// 표본 검수: 뽑기(같은 씨앗 = 같은 표본, 서가 순서로 고르게), 맞음·틀림, 정확도·신뢰구간, 엑셀, 검수표, 작업 파일로 다른 PC에
// 실행: node tests/audit.test.js <서가목록작성.html> <임시 폴더>
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
const [APP, TMP] = process.argv.slice(2); fs.mkdirSync(TMP, { recursive: true });
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
const readX = f => JSON.parse(execFileSync('python3', ['-I', '-c', `
import sys,json,openpyxl
wb=openpyxl.load_workbook(sys.argv[1])
print(json.dumps({ws.title:[[c for c in r] for r in ws.iter_rows(values_only=True)] for ws in wb.worksheets},ensure_ascii=False,default=str))`, f]).toString());
(async () => {
  const errs = []; const br = await chromium.launch(); const ctx = await br.newContext({ acceptDownloads: true, viewport: { width: 1300, height: 900 } });
  await ctx.addInitScript(() => { window.print = () => { window.__ph = document.getElementById('print').innerHTML; }; });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.goto('file://' + APP); await pg.waitForTimeout(400);
  await pg.fill('#nsName', '검수시험'); await pg.fill('#nsWho', '김등록'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  await pg.click('#tabs button[data-t=input]');
  let k = 0;
  for (const sh of ['01-01', '01-02', '02-01']) {
    await pg.fill('#inShelf', sh); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(100);
    for (let i = 0; i < 4; i++) { k++; await pg.fill('#fTitle', `철 ${k}`); await pg.fill('#fY1', String(2000 + k)); await pg.fill('#fRet', '5'); await pg.press('#fTitle', 'Enter'); await pg.waitForFunction(n => window.__slr.listItems().length >= n, k); }
  }
  ok('입력 12철', await pg.evaluate(() => window.__slr.listItems().length === 12));
  ok('같은 씨앗이면 같은 표본, 다른 씨앗이면 다름', await pg.evaluate(() => { const S = window.__slr; const a = S.auDraw(5, 'rand', null, 123).join(), b = S.auDraw(5, 'rand', null, 123).join(), c = S.auDraw(5, 'rand', null, 999).join(); return a === b && a !== c && new Set(a.split(',')).size === 5; }));
  ok('서가 순서로 고르게: 6철 뽑으면 세 서가에서 2철씩', await pg.evaluate(() => { const S = window.__slr; const ids = S.auDraw(6, 'sys', null, 7); const by = {}; for (const id of ids) { const s = S.I.get(id).shelf; by[s] = (by[s] || 0) + 1; } return Object.values(by).join() === '2,2,2'; }));
  ok('서가 범위로 좁히기', await pg.evaluate(() => window.__slr.auPop({ rack: '01' }).length === 8 && window.__slr.auPop({ rack: '02' }).length === 4));
  await pg.click('#tabs button[data-t=out]'); await pg.waitForTimeout(200);
  ok('표본 검수 칸: 대상 12철', /12철/.test(await pg.textContent('#auBody')));
  await pg.fill('#auN', '6'); await pg.click('#auGo'); await pg.waitForTimeout(200);
  ok('6철을 뽑아 표에 보임', (await pg.$$('#auBody tr[data-id]')).length === 6);
  const rows = await pg.$$eval('#auBody tr[data-id]', a => a.map(x => x.dataset.id));
  for (const id of rows.slice(0, 4)) await pg.click(`#auBody tr[data-id="${id}"] [data-au=ok]`);
  await pg.click(`#auBody tr[data-id="${rows[4]}"] [data-au=bad]`); await pg.waitForSelector('#modalBox input[name=auF]');
  await pg.check('#modalBox input[name=auF][value=year]'); await pg.check('#modalBox input[name=auF][value=ret]'); await pg.fill('#auMm', '실물은 2019'); await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(150);
  const st = await pg.evaluate(() => window.__slr.auStats());
  ok('정확도 4/5 = 80%, 신뢰구간 안에 80', st.n === 5 && st.ok === 4 && st.pct === 80 && st.lo < 80 && st.hi > 80 && st.hi <= 100, st);
  ok('틀린 칸 집계 (생산연도 1, 보존기간 1)', st.byF.year === 1 && st.byF.ret === 1);
  ok('화면에 정확도·틀린 칸 표시', /80%/.test(await pg.textContent('#auBody')) && /생산연도 1/.test(await pg.textContent('#auBody')));
  await pg.click('#auBody [data-auf=left]'); await pg.waitForTimeout(100);
  ok('‘남은 것’ 보기: 1철', (await pg.$$('#auBody tr[data-id]')).length === 1);
  await pg.click('#auBody [data-auf=all]'); await pg.waitForTimeout(100);
  await pg.click('#auPrint'); await pg.waitForFunction(() => window.__ph);
  ok('검수표 인쇄: 6철·서명란', await pg.evaluate(() => (window.__ph.match(/<tr><td>\d+<\/td>/g) || []).length === 6 && /검수자:/.test(window.__ph)));
  const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('#auXlsx')]); const xf = path.join(TMP, 'au.xlsx'); await dl.saveAs(xf);
  const X = readX(xf); const sm = Object.fromEntries((X['요약'] || []).slice(1).map(r => [r[0], r[1]]));
  ok('엑셀 요약: 표본 6·검수 5·정확도 80·씨앗', sm['표본 수'] === 6 && sm['검수한 철'] === 5 && sm['정확도 (%)'] === 80 && sm['씨앗 (같은 표본 다시 뽑기용)'] != null, sm);
  const sh = X['표본 검수'] || []; const bad = sh.find(r => r && r[5] === '틀림');
  ok('엑셀 표본 시트: 6줄, 틀림 줄에 칸·메모', sh.length === 7 && bad && /생산연도/.test(bad[6]) && bad[7] === '실물은 2019', sh.slice(0, 3));
  // 작업 파일로 다른 PC에
  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(150);
  const [dw] = await Promise.all([pg.waitForEvent('download'), pg.click('#stSave')]); const wf = path.join(TMP, 'w.json'); await dw.saveAs(wf);
  const pb = await (await br.newContext()).newPage(); pb.on('pageerror', e => errs.push('B: ' + e.message)); pb.on('dialog', d => d.accept());
  await pb.goto('file://' + APP); await pb.waitForTimeout(400);
  const [fc] = await Promise.all([pb.waitForEvent('filechooser'), pb.click('#nsImport')]); await fc.setFiles(wf);
  await pb.waitForSelector('#adWho'); await pb.fill('#adWho', '박검수'); await pb.fill('#adCode', 'B'); await pb.click('#modalBox .acts button.p'); await pb.waitForTimeout(600);
  ok('다른 PC에도 같은 검수(5철 대조)', await pb.evaluate(() => { const s = window.__slr.auStats(); return !!s && s.n === 5 && s.total === 6; }));
  ok('페이지 오류 없음', errs.length === 0, errs);
  await br.close(); console.log(fail ? `\n실패 ${fail}` : '\n모두 통과'); process.exit(fail ? 1 : 0);
})();
