// 정렬해서 내보내기: 4단계 정렬(빈 값 맨 뒤), 걸러내기, 저장한 정렬 → [목록 정리]·[목록대장] 순서, 엑셀(머리줄·시트·요약), 내보낸 기록, 작업 파일로 퍼짐
// 실행: node tests/sort_export.test.js <서가목록작성.html> <임시 폴더>
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
const [APP, TMP] = process.argv.slice(2); fs.mkdirSync(TMP, { recursive: true });
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
const readX = f => JSON.parse(execFileSync('python3', ['-I', '-c', `
import json,sys,openpyxl
wb=openpyxl.load_workbook(sys.argv[1])
print(json.dumps({ws.title:[[c for c in r] for r in ws.iter_rows(values_only=True)] for ws in wb.worksheets},ensure_ascii=False,default=str))`, f]).toString());
const adm = async c => { await c.addInitScript(() => { try { localStorage.setItem('slr-mode', 'admin') } catch (e) {} }); return c };   /* 모든 탭 쓰는 시험: 관리 모드로 */
(async () => {
  const br = await chromium.launch(); const ctx = await adm(await br.newContext({ acceptDownloads: true, viewport: { width: 1300, height: 900 } })); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.goto('file://' + APP); await pg.waitForTimeout(600);
  await pg.fill('#nsName', '정렬시험'); await pg.fill('#nsOrg', '기관'); await pg.fill('#nsWho', '김등록'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  const rows = [ // 제목, 부서, 단위과제, 보존, 종료연도
    ['가', '총무과', '예산', '5', 2010], ['나', '교무과', '학적', '영구', 2001], ['다', '총무과', '예산', '30', 2005],
    ['라', '', '인사', '10', 2012], ['마', '교무과', '', '5', 2015], ['바', '총무과', '시설', '', 2011], ['사', '교무과', '학적', '준영구', 1999]];
  await pg.click('#tabs button[data-t=input]'); await pg.fill('#inShelf', '01-01'); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(150);
  for (const [t, d, k, r, y] of rows) { await pg.fill('#fTitle', t); await pg.fill('#fY1', String(y)); await pg.fill('#fDept', d); await pg.fill('#fTask', k); await pg.fill('#fRet', r); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(120); }
  await pg.click('#tabs button[data-t=out]'); await pg.waitForTimeout(300);
  ok('목록 만들기 조사: ‘실제 있는 철 전부’ 범위는 숨김', !(await pg.isVisible('#osLedW')));
  // B7: 값 바꾸기 (기관 코드)
  await pg.click('#tabs button[data-t=codes]'); await pg.waitForTimeout(200);
  { const i = await pg.evaluate(() => window.__slr.form().cols.findIndex(c => c.src === 'ret'));
    await pg.evaluate(() => { let d = document.querySelector('#fmMap'); while (d) { if (d.tagName === 'DETAILS') d.open = true; d = d.parentElement; } }); await pg.fill(`#fmMap [data-vmap="${i}"]`, '영구=40, 준영구=25, 5=05'); await pg.dispatchEvent(`#fmMap [data-vmap="${i}"]`, 'change'); await pg.waitForTimeout(150);
    ok('값 바꾸기: 보존기간 영구→40, 준영구→25, 5(5년)→05, 그 밖은 그대로', await pg.evaluate(i => { const S = window.__slr; const col = S.form().cols[i]; const ctx = { ck: S.checks(), seq: 1, noId: false }; const by = t => S.listItems().find(x => x.title === t);
      return S.cellVal(col, by('나'), ctx) === '40' && S.cellVal(col, by('사'), ctx) === '25' && S.cellVal(col, by('가'), ctx) === '05' && S.cellVal(col, by('라'), ctx) === '10년'; }, i));
    ok('값 바꾸기는 양식에 저장 (다시 그려도 남음)', await pg.evaluate(i => window.__slr.form().cols[i].vmap === '영구=40, 준영구=25, 5=05', i)); }
  await pg.click('#tabs button[data-t=out]'); await pg.waitForTimeout(200);
  const order = () => pg.evaluate(() => window.__slr.soRows().map(x => x.title).join(''));
  ok('기본: 부서→단위과제→보존기간(긴 것부터)→종료연도, 빈 값 맨 뒤', (await order()) === '나사마바다가라', await order());
  ok('정렬 칸은 처음에 접혀 있고 요약만 보임', !(await pg.isVisible('#soK0')) && /생산부서 → 단위과제/.test(await pg.textContent('#soDesc')), await pg.textContent('#soDesc'));
  await pg.evaluate(() => { document.querySelector('#soMore').open = true });
  await pg.selectOption('#soK0', 'ret'); await pg.selectOption('#soD0', 'desc'); await pg.waitForTimeout(150);
  const o2 = await order();
  ok('같은 항목을 다른 단계에서 고르면 겹친 아래 단계는 빠짐', (await pg.evaluate(() => [...document.querySelectorAll('#soKeys select[id^=soK]')].map(x=>x.value).join(','))) === 'ret,task,y2,', await pg.evaluate(() => [...document.querySelectorAll('#soKeys select[id^=soK]')].map(x=>x.value).join(',')));
  ok('1단계 보존기간 짧은 것부터: 5년들 먼저, 보존기간 빈 철은 맨 뒤', /^[가마]{2}/.test(o2) && o2.endsWith('바') && o2.indexOf('나') > o2.indexOf('사'), o2);
  await pg.selectOption('#soK0', 'task'); await pg.selectOption('#soD0', 'asc'); await pg.selectOption('#soK1', ''); await pg.waitForTimeout(150);
  ok('2단계를 (없음)으로 하면 아래 단계가 한 칸씩 올라오고, 같은 항목은 한 번만', (await pg.evaluate(() => window.__slr.soRows.length >= 0 && [...document.querySelectorAll('#soKeys select[id^=soK]')].map(x=>x.value).join(','))) === 'task,,,', await pg.evaluate(() => [...document.querySelectorAll('#soKeys select[id^=soK]')].map(x=>x.value).join(',')));
  await pg.selectOption('#soK0', 'dept'); await pg.selectOption('#soK1', 'ret'); await pg.waitForTimeout(150);
  await pg.selectOption('#soFk', 'dept'); await pg.waitForTimeout(150); await pg.selectOption('#soFv', '총무과'); await pg.waitForTimeout(150);
  ok('걸러내기: 부서=총무과 3철', (await order()) === '다가바', await order());
  ok('요약 줄에 철 수', /3철/.test(await pg.textContent('#soSum')));
  await pg.selectOption('#soFk', ''); await pg.waitForTimeout(150);
  // 저장
  await pg.fill('#soName', '부서·보존'); await pg.click('#soSave'); await pg.waitForTimeout(200);
  const sid = await pg.evaluate(() => Object.keys(window.__slr.M.sorts)[0]);
  ok('정렬 저장됨', !!sid && (await pg.evaluate(() => Object.values(window.__slr.M.sorts)[0].name)) === '부서·보존');
  ok('[목록대장] 순서에 저장한 정렬', await pg.evaluate(id => [...document.querySelectorAll('#outSort option')].some(o => o.value === 'p:' + id), sid));
  await pg.selectOption('#outSort', 'p:' + sid);
  ok('[목록대장] 줄 순서가 저장한 정렬대로', (await pg.evaluate(() => window.__slr.outRows().map(x => x.title).join(''))) === (await order()));
  // 엑셀: 머리줄
  const save = async () => { const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('#soXlsx')]); const f = path.join(TMP, 'x' + Date.now() + '.xlsx'); await dl.saveAs(f); return { f, name: dl.suggestedFilename() } };
  let x = await save(); let X = readX(x.f);
  const lf = await pg.evaluate(() => window.__slr.M.expLog[0].file);
  ok('엑셀 파일 이름에 조사·정렬 이름', /^분류목록_정렬시험_부서·보존_\d{4}-\d\d-\d\d\.xlsx$/.test(lf), lf);
  ok('시트: 요약 + 목록', JSON.stringify(Object.keys(X)) === '["요약","목록"]', Object.keys(X));
  const heads = X['목록'].filter(r => r[0] && String(r[0]).startsWith('생산부서:')).map(r => r[0]);
  ok('머리줄 3개 (교무과·총무과·없음), 철 수 포함', heads.length === 3 && /교무과 · 3철/.test(heads[0]) && /\(없음\) · 1철/.test(heads[2]), heads);
  ok('요약: 부서×보존기간 철 수와 합계', X['요약'].some(r => r[0] === '총무과' && r[1] === '30년' && r[2] === 1) && X['요약'].some(r => /합계 7철/.test(r[0] || '')), X['요약']);
  // 시트 나누기
  await pg.selectOption('#soGroup', 'sheet'); await pg.waitForTimeout(150);
  x = await save(); X = readX(x.f);
  ok('시트 나누기: 요약·교무과·총무과·(생산부서 없음)', JSON.stringify(Object.keys(X)) === '["요약","교무과","총무과","(생산부서 없음)"]', Object.keys(X));
  ok('시트 나누기: 교무과 시트에 3철', X['교무과'].length === 2 + 3, X['교무과'].length);
  // 내보낸 기록 → 다시 저장
  ok('내보낸 기록 2개', (await pg.evaluate(() => window.__slr.M.expLog.length)) === 2);
  await pg.click('summary:has-text("내보낸 기록")');
  const [dl3] = await Promise.all([pg.waitForEvent('download'), pg.click('[data-relog="0"]')]); await pg.waitForTimeout(200);
  const lg = await pg.evaluate(() => window.__slr.M.expLog.map(e => e.file + '|' + e.n));
  ok('같은 설정으로 다시 저장', lg.length === 3 && lg[0] === lg[1], lg);
  // [목록 정리]: 저장한 정렬 + 머리줄
  await pg.click('#tabs button[data-t=tidy]'); await pg.waitForTimeout(200);
  await pg.selectOption('#tdSort', 'p:' + sid); await pg.waitForTimeout(200);
  ok('[목록 정리] 저장한 정렬 순서', (await pg.evaluate(() => window.__slr.tdRows().map(x => x.title).join(''))) === (await pg.evaluate(() => window.__slr.soRows({ keys: Object.values(window.__slr.M.sorts)[0].keys, scope: 'all' }).map(x => x.title).join(''))));
  const gh = await pg.$$eval('#tdWrap tr.grph', r => r.map(x => x.innerText.trim()));
  ok('[목록 정리] 1단계(부서) 머리줄', gh.length === 3 && /부서 없음/.test(gh[2]), gh);
  // 작업 파일로 다른 PC에 퍼짐, 지운 것도 퍼짐
  const w = await pg.evaluate(() => JSON.parse(JSON.stringify(window.__slr.workFile())));
  ok('작업 파일에 저장한 정렬이 들어감', w.sorts && w.sorts[sid] && w.sorts[sid].name === '부서·보존');
  const p2 = await ctx.newPage(); await p2.goto('file://' + APP + '?b'); await p2.waitForTimeout(300); await p2.close();
  const merged = await pg.evaluate(([w, sid]) => { const M = window.__slr.M; const keep = JSON.stringify(M.sorts); M.sorts = {}; window.__slr.mergeMeta(w); const a = !!M.sorts[sid]; const w2 = JSON.parse(JSON.stringify(w)); w2.sorts[sid] = { name: '부서·보존', del: true, t: Date.now() + 1000 }; window.__slr.mergeMeta(w2); const b = M.sorts[sid].del === true; return [a, b] }, [w, sid]);
  ok('합치면 정렬이 들어오고, 더 나중에 지운 것도 퍼짐', merged[0] && merged[1], merged);
  await pg.click('#tabs button[data-t=out]'); await pg.waitForTimeout(200);
  ok('지운 정렬은 목록에서 빠짐', !(await pg.evaluate(id => [...document.querySelectorAll('#soPreset option,#outSort option')].some(o => o.value === id || o.value === 'p:' + id), sid)));
  ok('오류 없음', !errs.length, errs);
  await br.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
