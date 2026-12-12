// 대장 점검 ‘한 철씩’(연속 모드)과 부서명·단위과제 사전(이름 정리)
// 실행: node tests/seq_names.test.js <서가목록작성.html> <임시 폴더>
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
const [APP, TMP] = process.argv.slice(2); fs.mkdirSync(TMP, { recursive: true });
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
const LEDGER = path.join(TMP, 'ledger.xlsx');
execFileSync('python3', ['-I', '-c', `
import sys,openpyxl
wb=openpyxl.Workbook();ws=wb.active;ws.title='대장'
ws.append(['연번','서가번호','부서명','생산연도','보존기간','단위과제','기록물철 제목'])
rows=[(1,'01-01','총무과',2010,'5년','예산','가 예산서'),(2,'01-01','총무과',2011,'5년','예산','나 예산서'),(3,'01-01','교무과',2012,'영구','학적','다 학적부'),
      (4,'01-01','교무과',2013,'30년','학적','라 졸업대장'),(5,'01-02','총무과',2014,'10년','인사','마 인사카드')]
for r in rows: ws.append(list(r))
wb.save(sys.argv[1])`, LEDGER]);
(async () => {
  const br = await chromium.launch();
  const pg = await (await br.newContext({ viewport: { width: 1300, height: 900 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.goto('file://' + APP); await pg.waitForTimeout(600);
  await pg.fill('#nsName', '연속시험'); await pg.fill('#nsWho', '김점검');
  await pg.check('input[name=nsKind][value=ledger]');
  const [fc] = await Promise.all([pg.waitForEvent('filechooser'), pg.click('#nsGo')]);
  await fc.setFiles(LEDGER);
  await pg.waitForSelector('#modal.on'); const b = pg.locator('#modalBox .acts button.p'); await b.first().click();
  await pg.waitForFunction(() => window.__slr.M.ledger); await pg.waitForTimeout(400);
  const chk = () => pg.evaluate(() => window.__slr.ledIndex().L.map(x => x.title + ':' + (x.chk || '')));

  // ---- 한 철씩 ----
  await pg.click('#ckSeqBtn'); await pg.waitForSelector('#ckSeq .sqcard');
  ok('한 철씩: 첫 철이 크게 보임', /가 예산서/.test(await pg.textContent('#ckSeq .sqt')));
  ok('한 철씩: 보기가 ‘남은 것’으로 바뀜', await pg.getAttribute('[data-f=left]', 'aria-pressed') === 'true');
  await pg.keyboard.press('1'); await pg.waitForTimeout(80);
  ok('1 키 → 있음, 다음 철로', /나 예산서/.test(await pg.textContent('#ckSeq .sqt')) && (await chk()).includes('가 예산서:있음'), await chk());
  await pg.keyboard.press('2'); await pg.waitForTimeout(80);
  ok('2 키 → 없음, 다음 철로', /다 학적부/.test(await pg.textContent('#ckSeq .sqt')) && (await chk()).includes('나 예산서:없음'));
  await pg.keyboard.press('ArrowLeft'); await pg.waitForTimeout(80);
  ok('← 키 → 방금 본 철로 돌아감 (결과 표시)', /나 예산서/.test(await pg.textContent('#ckSeq .sqt')) && /지금 결과 없음/.test(await pg.textContent('#ckSeq .sqcard')));
  await pg.keyboard.press('1'); await pg.waitForTimeout(80);
  ok('돌아간 철을 고쳐 누르면 다음 남은 철로', (await chk()).includes('나 예산서:있음') && /다 학적부/.test(await pg.textContent('#ckSeq .sqt')));
  await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(80);
  ok('→ 키 → 건너뛰기 (결과 없음)', /라 졸업대장/.test(await pg.textContent('#ckSeq .sqt')) && (await chk()).includes('다 학적부:'));
  // 3 키: 다른 곳 창
  await pg.keyboard.press('3'); await pg.waitForSelector('#modal.on #ckWh'); await pg.fill('#ckWh', '01-05'); await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(120);
  ok('3 키 → 다른 곳 창 → 위치다름', (await chk()).includes('라 졸업대장:위치다름'));
  ok('서가 끝 화면 (남은 1철 안내 + 다음 서가)', /이 보기에서 볼 철을 다 봤습니다/.test(await pg.textContent('#ckSeq')) && /아직 1철 남음/.test(await pg.textContent('#ckSeq')) && await pg.isVisible('#sqShelf'));
  ok('머리 숫자도 바로 바뀜', /01-01<\/b> 3\/4/.test(await pg.innerHTML('#ckBody .ckbar .grp:last-child span')), await pg.innerHTML('#ckBody .ckbar .grp:last-child span'));
  // 입력칸에 있을 때는 키가 먹지 않음
  await pg.click('#sqLeft'); await pg.waitForSelector('#ckSeq .sqcard:not(.done)');
  ok('남은 철 보기 → 건너뛴 철', /다 학적부/.test(await pg.textContent('#ckSeq .sqt')));
  await pg.focus('#ckQ'); await pg.keyboard.press('1'); await pg.waitForTimeout(80);
  ok('찾기 칸에 입력 중에는 1 키가 결과로 가지 않음', (await chk()).includes('다 학적부:') && (await pg.inputValue('#ckQ')) === '1');
  await pg.fill('#ckQ', ''); await pg.click('#ckSeq .sqt');
  await pg.click('#ckSeq [data-sr=있음]'); await pg.waitForTimeout(80);
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(150);
  ok('서가 끝에서 Enter → 다음 서가 01-02', await pg.evaluate(() => document.querySelector('#ckShelf').value) === '01-02' && /마 인사카드/.test(await pg.textContent('#ckSeq .sqt')));
  // 같은 결과 다시 누르면 취소하고 머묾
  await pg.keyboard.press('1'); await pg.waitForTimeout(80); await pg.keyboard.press('ArrowLeft'); await pg.waitForTimeout(80); await pg.keyboard.press('1'); await pg.waitForTimeout(80);
  ok('같은 결과를 다시 누르면 취소, 그 철에 머묾', (await chk()).includes('마 인사카드:') && /마 인사카드/.test(await pg.textContent('#ckSeq .sqt')));
  await pg.click('#ckSeqBtn'); await pg.waitForTimeout(100);
  ok('목록으로 보기로 돌아감', await pg.isVisible('table.cktab'));

  // ---- 이름 정리 (목록 철) ----
  const pg2 = await (await br.newContext({ viewport: { width: 1300, height: 900 } })).newPage(); pg2.on('pageerror', e => errs.push(e.message)); pg2.on('dialog', d => d.accept());
  await pg2.goto('file://' + APP); await pg2.waitForTimeout(600);
  await pg2.fill('#nsName', '이름시험'); await pg2.fill('#nsWho', '김등록'); await pg2.click('#nsGo'); await pg2.waitForTimeout(300);
  await pg2.click('#tabs button[data-t=input]');
  const add = async (t, d, k) => { await pg2.fill('#inShelf', '01-01'); await pg2.press('#inShelf', 'Enter'); await pg2.waitForTimeout(80);
    await pg2.fill('#fTitle', t); await pg2.fill('#fY1', '2010'); await pg2.fill('#fDept', d); await pg2.fill('#fTask', k); await pg2.fill('#fRet', '5');
    await pg2.press('#fTitle', 'Enter'); await pg2.waitForTimeout(150) };
  await add('철1', '총무과', '예산'); await add('철2', '총무과', '예산'); await add('철3', '총무 과', '예산 '); await add('철4', '총무팀', '예산편성'); await add('철5', '교무과', '학적');
  ok('비슷한 이름 판정', await pg2.evaluate(() => { const s = window.__slr.nmSimilar; return s('총무과', '총무 과') && s('총무과', '총무팀') && s('예산', '예산 편성') === false && s('교무과', '총무과') === false && s('학적관리', '학적관리팀') }));
  const G = await pg2.evaluate(() => window.__slr.nmAll().map(g => g.f + ':' + g.names.map(x => x.v + '=' + x.n).join(',')));
  ok('부서명 묶음 1개 (총무과 2·총무 과 1·총무팀 1)', G.length === 1 && G[0] === 'dept:총무과=2,총무 과=1,총무팀=1', G);
  await pg2.click('#tabs button[data-t=tidy]'); await pg2.click('#tdFilters [data-f=names]'); await pg2.waitForSelector('.nmg');
  ok('[목록 정리] 이름 정리에 1묶음, 수 표시', /비슷한 이름 1묶음/.test(await pg2.textContent('#tdCount')) && await pg2.isVisible('#tdFilters [data-f=names].hot'));
  // 총무팀은 다른 부서로 두고, 총무 과만 합침
  await pg2.uncheck('.nmg [data-mi="2"]'); await pg2.click('.nmg [data-a=merge]');
  await pg2.waitForSelector('#modal.on'); await pg2.click('#modalBox .acts button.p'); await pg2.waitForTimeout(400);
  const D = await pg2.evaluate(() => window.__slr.listItems().map(x => x.title + ':' + x.dept).sort());
  ok('합치기: 총무 과 → 총무과, 총무팀은 그대로', JSON.stringify(D) === JSON.stringify(['철1:총무과', '철2:총무과', '철3:총무과', '철4:총무팀', '철5:교무과']), D);
  ok('합친 뒤 묶음이 사라짐 (총무팀은 ‘다른 이름’)', await pg2.evaluate(() => window.__slr.nmAll().length) === 0);
  ok('자동 사본 ‘이름 합치기 전’', await pg2.evaluate(async () => { const r = await new Promise(res => { const q = indexedDB.open('shelf-register'); q.onsuccess = () => { const g = q.result.transaction('kv').objectStore('kv').get('snapIdx'); g.onsuccess = () => res(g.result) } }); return (r || []).some(x => x.why === '이름 합치기 전') }));
  // 다음 입력부터 사전이 적용
  await pg2.click('#tabs button[data-t=input]'); await add('철6', '총무 과', '예산');
  ok('사전: 다음 입력의 ‘총무 과’가 ‘총무과’로 저장', await pg2.evaluate(() => window.__slr.listItems().find(x => x.title === '철6').dept) === '총무과');
  // 처음 쓰는 비슷한 이름 → 알림과 바꾸기 단추
  await pg2.fill('#fDept', '교무 계'); await pg2.press('#fDept', 'Tab'); await pg2.waitForTimeout(250);
  ok('처음 쓰는 비슷한 이름이면 알림', /처음 쓰는 이름/.test(await pg2.textContent('#nmHint')) && await pg2.isVisible('#nmHint [data-nmto="교무과"]'), await pg2.textContent('#nmHint'));
  await pg2.dispatchEvent('#nmHint [data-nmto="교무과"]', 'mousedown');
  ok('알림의 단추로 바로 바꿈', await pg2.inputValue('#fDept') === '교무과' && !/처음 쓰는/.test(await pg2.textContent('#nmHint')));
  // 작업 파일로 사전이 다른 PC에 감
  const wf = await pg2.evaluate(() => window.__slr.workFile());
  ok('작업 파일에 사전', wf.alias && wf.alias.dept && wf.alias.dept['총무 과'] && wf.alias.dept['총무 과'].to === '총무과' && wf.alias.dept['총무팀'].to === '총무팀');
  const res = await pg.evaluate(w => { window.__slr.mergeMeta(w); return window.__slr.nmResolve('dept', '총무 과') }, wf);
  ok('다른 PC에서 합치면 사전이 적용', res === '총무과');
  // 규칙 지우기
  await pg2.click('#tabs button[data-t=tidy]'); await pg2.click('#tdFilters [data-f=names]'); await pg2.waitForTimeout(100);
  await pg2.click('#tdWrap details summary'); const n0 = await pg2.locator('#tdWrap [data-rf]').count();
  await pg2.click('#tdWrap [data-rk="총무팀"]'); await pg2.waitForTimeout(100);
  ok('규칙 지우기 → 총무팀 묶음이 다시 올라옴', n0 === 2 && await pg2.evaluate(() => window.__slr.nmAll().length) === 1);
  ok('페이지 오류 없음', !errs.length, errs);
  await br.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
