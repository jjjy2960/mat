// 부서·단위과제 정렬, 일일 작업 보고, 보존기간 경과 목록, 입력자 배정·서가 지도 시험
// 실행: node tests/features.test.js <서가목록작성.html 절대 경로>
const { chromium } = require('playwright');
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (d !== undefined && !c ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
const adm = async c => { await c.addInitScript(() => { try { localStorage.setItem('slr-mode', 'admin') } catch (e) {} }); return c };   /* 모든 탭 쓰는 시험: 관리 모드로 */
(async () => {
  const br = await chromium.launch(); const pg = await (await adm(await br.newContext({ acceptDownloads: true, viewport: { width: 1200, height: 900 } }))).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.goto('file://' + process.argv[2]); await pg.waitForTimeout(600);
  await pg.fill('#nsName', '시험'); await pg.fill('#nsOrg', '기관'); await pg.fill('#nsWho', '김등록'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  const Y = new Date().getFullYear();
  // 철 6개: 01-01 3철, 01-02 1철, 02-01 2철
  const rows = [
    ['01-01', '가 예산 철', 2010, '총무과', '예산', '5'],      // 만료 2015 → 경과
    ['01-01', '나 인사 철', 2010, '', '인사', '30'],           // 만료 2040
    ['01-01', '다 교무 철', 2012, '교무과', '학적', '영구'],
    ['01-02', '라 총무 철', Y - 5, '총무과', '시설', '5'],     // 만료 = 올해
    ['02-01', '마 철', 2001, '교무과', '예산', '10'],          // 만료 2011 → 경과
    ['02-01', '바 철', 2015, '총무과', '', '']];               // 계산 불가
  await pg.click('#tabs button[data-t=input]');
  for (const [sh, t, y, d, k, r] of rows) {
    await pg.fill('#inShelf', sh); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(120);
    await pg.fill('#fTitle', t); await pg.fill('#fY1', String(y)); await pg.fill('#fY2', ''); await pg.fill('#fDept', d); await pg.fill('#fTask', k); await pg.fill('#fRet', r);
    await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(150);
  }
  // 하나는 어제 입력한 것으로
  await pg.evaluate(() => { const it = [...window.__slr.I.values()].find(x => x.title === '바 철'); it.at -= 864e5; });

  // 1. 정렬
  await pg.click('#tabs button[data-t=tidy]'); await pg.selectOption('#tdSort', 'dept'); await pg.waitForTimeout(200);
  const depts = await pg.evaluate(() => window.__slr.tdRows().map(x => x.dept || ''));
  ok('정렬: 부서 순, 빈 부서는 맨 뒤', JSON.stringify(depts) === JSON.stringify(['교무과', '교무과', '총무과', '총무과', '총무과', '']), depts);
  const heads = await pg.$$eval('#tdWrap tr.grph', r => r.map(x => x.innerText.trim()));
  ok('정렬: 부서 묶음 머리줄 3개 (철 수 포함)', heads.length === 3 && /교무과 · 2철/.test(heads[0]) && /부서 없음/.test(heads[2]), heads);
  await pg.selectOption('#tdSort', 'task'); await pg.waitForTimeout(200);
  const tasks = await pg.evaluate(() => window.__slr.tdRows().map(x => x.task || ''));
  ok('정렬: 단위과제 순 (예산 안에서 부서 순)', JSON.stringify(tasks) === JSON.stringify(['시설', '예산', '예산', '인사', '학적', '']) , tasks);
  const ye = await pg.evaluate(() => window.__slr.tdRows().filter(x => x.task === '예산').map(x => x.dept));
  ok('정렬: 같은 단위과제는 부서 순', JSON.stringify(ye) === JSON.stringify(['교무과', '총무과']), ye);
  await pg.click('#tdWrap tr.grph'); await pg.waitForTimeout(150);
  ok('정렬: 머리줄을 눌러도 오류 없음', !errs.length, errs);
  await pg.click('#tabs button[data-t=out]'); await pg.selectOption('#outSort', 'dept'); await pg.check('input[name=outScope][value=all]');
  const od = await pg.evaluate(() => window.__slr.outRows().map(x => x.dept || ''));
  ok('정렬: [출력] 줄 순서에도 부서 순', od[0] === '교무과' && od[od.length - 1] === '', od);

  // 2. 일일 보고
  ok('보고: 서가 묶음 표기', await pg.evaluate(() => window.__slr.shelfRanges(['01-02', '01-01', '01-03', '02-01', '03-05', '03-06'])) === '01-01~01-03, 02-01, 03-05~03-06');
  const today = await pg.evaluate(() => { const r = window.__slr.rpData(document.querySelector('#rpDate').value); return { n: r.D.length, who: r.who.map(g => [g.who, g.n, window.__slr.shelfRanges(g.sh)]), cum: r.cum } });
  ok('보고: 오늘 5철, 입력자 김등록, 서가 01-01~01-02, 02-01', today.n === 5 && today.who.length === 1 && today.who[0][0] === '김등록' && today.who[0][2] === '01-01~01-02, 02-01', today);
  ok('보고: 화면 요약', /이날 입력 5철 · 입력자 1명/.test(await pg.innerText('#rpSum')), await pg.innerText('#rpSum'));
  const yd = await pg.evaluate(() => { const d = new Date(Date.now() - 864e5); const s = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; const r = window.__slr.rpData(s); return [r.D.length, r.cum] });
  ok('보고: 어제는 1철, 어제까지 누적 1철', yd[0] === 1 && yd[1] === 1, yd);
  await pg.fill('#rpNote', '곰팡이 철 따로 둠'); await pg.waitForTimeout(100);
  await pg.evaluate(() => { window.print = () => { }; });
  await pg.click('#rpPrint'); await pg.waitForTimeout(150);
  const ph = await pg.innerText('#print');
  ok('보고: 인쇄본에 입력자·특이사항·누적', /김등록/.test(ph) && /곰팡이 철 따로 둠/.test(ph) && /일일 작업 보고/.test(ph) && /입력한 철/.test(ph), ph.slice(0, 300));
  const [d1] = await Promise.all([pg.waitForEvent('download'), pg.click('#rpXlsx')]);
  ok('보고: 엑셀 저장', /^일일보고_/.test(d1.suggestedFilename()) || d1.suggestedFilename() === 'download', d1.suggestedFilename());

  // 3. 보존기간 경과
  await pg.evaluate(() => { document.getElementById('outMore').open = true; }); await pg.fill('#exYear', String(Y)); await pg.dispatchEvent('#exYear', 'input');
  const ex1 = await pg.evaluate(() => { const r = window.__slr.exRows(); return { n: r.R.length, skip: r.skip, t: r.R.map(x => [x.x.title, x.e, x.st, x.over]) } });
  ok('경과: 이미 경과 2철 (2015, 2011 만료), 계산 불가 1철', ex1.n === 2 && ex1.skip === 1 && ex1.t.some(x => x[1] === 2015 && x[2] === '경과') && ex1.t.some(x => x[1] === 2011), ex1);
  ok('경과: 경과 연수 = 기준 연도 − 만료연도', ex1.t.find(x => x[1] === 2011)[3] === Y - 2011, ex1.t);
  await pg.selectOption('#exWhat', 'pastNow');
  const ex2 = await pg.evaluate(() => window.__slr.exRows().R.map(x => [x.e, x.st]));
  ok('경과: 올해 말 끝나는 철 포함하면 3철', ex2.length === 3 && ex2.some(x => x[0] === Y && /말 끝남/.test(x[1])), ex2);
  ok('경과: 영구·준영구는 빠짐', !ex2.some(x => x[0] === '영구'));
  const [d2] = await Promise.all([pg.waitForEvent('download'), pg.click('#exXlsx')]);
  ok('경과: 엑셀 저장', !!d2);

  // 4. 입력자 배정·서가 지도
  await pg.click('#tabs button[data-t=codes]'); await pg.fill('#asRk', '01'); await pg.fill('#asWho', '박입력'); await pg.click('#asGo'); await pg.waitForTimeout(150);
  const asg = await pg.evaluate(() => Object.values(window.__slr.M.shelves).filter(s => !s.del).map(s => [s.id, s.asg || '']));
  ok('배정: 서가 01의 칸 모두 박입력, 02는 없음', asg.filter(x => x[0].startsWith('01')).every(x => x[1] === '박입력') && asg.filter(x => x[0].startsWith('02')).every(x => !x[1]), asg);
  ok('배정: 서가 판 줄 머리에 이름', /박입력/.test(await pg.innerText('#shNow')));
  await pg.fill('#asRk', '01~09'); await pg.click('#asGo'); await pg.waitForTimeout(100);
  ok('배정: 없는 서가 번호는 거절', /서가 번호를 확인/.test(await pg.innerText('#toast')));
  await pg.fill('#asRk', '02'); await pg.fill('#asWho', '김등록'); await pg.click('#asGo'); await pg.waitForTimeout(100);
  await pg.click('#tabs button[data-t=input]'); await pg.fill('#inShelf', '02-01'); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(120); await pg.waitForTimeout(100);
  await pg.evaluate(() => document.querySelector('#toast').innerHTML = '');
  await pg.fill('#inShelf', '01-02'); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(120); await pg.waitForTimeout(150);
  ok('배정: 남의 배정 서가로 가면 알림 (막지는 않음)', /박입력 배정/.test(await pg.innerText('#toast')) && await pg.inputValue('#inShelf') === '01-02', await pg.innerText('#toast'));
  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(150);
  const mp = await pg.innerText('#stMap');
  ok('지도: [시작]에 서가 진행 지도와 배정 이름', /박입력/.test(mp) && /김등록/.test(mp), mp);
  ok('지도: 내 배정 표시', /내 배정: 서가 02/.test(await pg.innerText('#startHome')));
  await pg.click('#stMap [data-go="01-01"]'); await pg.waitForTimeout(150);
  ok('지도: 칸을 누르면 그 칸으로 입력', await pg.inputValue('#inShelf') === '01-01');
  // 배정은 작업 파일로 다른 PC에 퍼짐
  const w = await pg.evaluate(() => window.__slr.workText());
  ok('배정: 작업 파일에 들어감', /"asg":"박입력"/.test(w));

  ok('페이지 오류 없음', !errs.length, errs);
  console.log(`— 실패 ${fail}개`); await br.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
