// 대장 점검(명단이 있는 전수조사)·이동
// 가짜 대장(머리글 3줄, 전수조사 결과 칸 2벌 중 1차에 결과 있음)을 만들어 불러오고,
// 있음·없음·위치다름·찾기·대장외 입력·실물과 다른 칸·결과 엑셀·작업 파일 합치기·이동 계획/체크를 확인합니다.
// 실행: node tests/survey.test.js <서가목록작성.html> <임시 폴더>
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
const [APP, TMP] = process.argv.slice(2); fs.mkdirSync(TMP, { recursive: true });
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
const LEDGER = path.join(TMP, 'ledger.xlsx');
execFileSync('python3', ['-I', '-c', `
import sys,openpyxl
wb=openpyxl.Workbook();ws=wb.active;ws.title='보존문서기록대장'
ws['A1']='보존문서기록대장';ws['A2']='    작성기준일: ';ws['D2']=20240731
h3={'A':'연번','B':'기관명','C':'위치 정보','G':'기록물철 정보','O':'전수조사 결과','U':'전수조사 결과'}
for k,v in h3.items(): ws[k+'3']=v
h4={'C':'보존\\n장소','D':'서가\\n번호','E':'상자\\n번호','F':'서가\\n관리번호','G':'부서명','H':'생산연도','J':'보존\\n기간','K':'단위과제\\n(단위업무)','L':'단위과제카드명\\n(기록물철 제목)','M':'유형','N':'보존기간\\n만료연도'}
for k,v in h4.items(): ws[k+'4']=v
for i,v in enumerate(['점검결과','실제 서가번호','비고','점검일시','점검자','자동검사']):
  ws.cell(4,15+i,v);ws.cell(4,21+i,v)
ws['H5']='시작\\n연도';ws['I5']='종료\\n연도'
for m in ['A3:A5','B3:B5','C3:F3','G3:N3','O3:T3','U3:Z3','C4:C5','D4:D5','E4:E5','F4:F5','G4:G5','H4:I4','J4:J5','K4:K5','L4:L5','M4:M5','N4:N5']+[openpyxl.utils.get_column_letter(c)+'4:'+openpyxl.utils.get_column_letter(c)+'5' for c in range(15,27)]: ws.merge_cells(m)
rows=[
 (101,'01-01','총무과',2010,2010,'5년','예산','2010 예산서','2015',('있음','','','2026-12-01 10:00','이전점검','보존기간 경과')),
 (102,'01-01','교무과',2001,2001,'영구','학적','학적부 2001','영구',('없음','','','2026-12-01 10:01','이전점검','')),
 (103,'01-01','교무과',2015,2015,'30년','학적','졸업대장 2015','2045',None),
 (104,'01-02','총무과',2012,2012,'10년','인사','인사기록카드 2012','2022',None),
 (105,'01-02','총무과',2013,2013,'3년','시설','시설점검 2013','2016',None),
 (106,'02-01','교무과',2020,2020,'준영구','학적','생활기록부 2020','준영구',None),
 None,
 (107,'02-01','교무과',2005,2005,'영구','학적','학적부 2005','영구',None)]
r=6
for x in rows:
  if x is None: r+=1;continue
  vals=[x[0],'가나기관','기록관',x[1],None,None,x[2],x[3],x[4],x[5],x[6],x[7],'일반문서',x[8]]
  for i,v in enumerate(vals): ws.cell(r,1+i,v)
  if x[9]:
    for i,v in enumerate(x[9]): ws.cell(r,15+i,v or None)
  r+=1
w2=wb.create_sheet('현황');w2.append(['서가번호','건수']);w2.append(['01-01',3])
wb.save(sys.argv[1])`, LEDGER]);
const readX = f => JSON.parse(execFileSync('python3', ['-I', '-c', `
import json,sys,openpyxl
wb=openpyxl.load_workbook(sys.argv[1])
print(json.dumps({ws.title:[[c for c in r] for r in ws.iter_rows(values_only=True)] for ws in wb.worksheets},ensure_ascii=False,default=str))`, f]).toString());
const adm = async c => { await c.addInitScript(() => { try { localStorage.setItem('slr-mode', 'admin') } catch (e) {} }); return c };   /* 모든 탭 쓰는 시험: 관리 모드로 */
(async () => {
  const br = await chromium.launch();
  const ctxA = await adm(await br.newContext({ acceptDownloads: true, viewport: { width: 1300, height: 900 } })); const pg = await ctxA.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.goto('file://' + APP); await pg.waitForTimeout(600);
  await pg.fill('#nsName', '점검시험'); await pg.fill('#nsOrg', ''); await pg.fill('#nsWho', '김점검');
  // 조사 시작 단계에서 ‘대장 점검’을 고르면 만들자마자 대장 엑셀 고르기 창이 열림
  await pg.check('input[name=nsKind][value=ledger]');
  ok('대장 점검을 고르면 안내가 보임', /대장 엑셀/.test(await pg.textContent('#nsKindHint')));
  const [fc] = await Promise.all([pg.waitForEvent('filechooser'), pg.click('#nsGo')]);
  ok('만들면 [대장 점검] 탭으로 가고 조사 종류가 대장 점검', await pg.evaluate(() => document.querySelector('#t-check').classList.contains('on') && window.__slr.M.kind === 'ledger'));
  await fc.setFiles(LEDGER);
  await pg.waitForSelector('#modal.on'); const mt = await pg.textContent('#modalBox');
  ok('불러오기 안내: 기록 7줄, 결과 칸 2벌(1차 2건)', /기록 7줄/.test(mt) && /첫 번째 결과 칸 \(O열~\) — 점검 2건/.test(mt) && /두 번째 결과 칸 \(U열~\) — 비어 있음/.test(mt), mt.slice(0, 400));
  await pg.click('#modalBox .acts button:has-text("새로 점검")');
  await pg.waitForFunction(() => window.__slr.M.ledger); await pg.waitForTimeout(400);
  const L = await pg.evaluate(() => window.__slr.ledIndex().L.map(x => ({ id: x.id, s: x.shelf, t: x.title, y: x.y2, r: x.ret, d: x.dept, ser: x.lsn, chk: x.chk || '' })));
  ok('대장 7철 (빈 줄 건너뜀), 번호는 L-원본 행', L.length === 7 && L[0].id === 'L-0006' && L[6].id === 'L-0013', L.map(x => x.id));
  ok('칸 연결: 서가·부서·연도·보존기간(5년→5)·연번', L[0].s === '01-01' && L[0].d === '총무과' && L[0].y === 2010 && L[0].r === '5' && L[0].ser === 101 && L[1].r === '영구');
  ok('새로 점검: 1차 결과는 가져오지 않음', L.every(x => !x.chk));
  ok('새로 점검은 두 번째 결과 칸에 씀', (await pg.evaluate(() => window.__slr.M.ledger.use)) === 1);
  ok('대장 점검 조사: 점검·입력·이동·출력이 앞, 양식·라벨·정리는 뒤에 흐리게', await pg.evaluate(() => [...document.querySelectorAll('#tabs button')].map(x => x.dataset.t + (x.classList.contains('sec') ? '*' : '')).join() === 'start,check,input,move,out,codes*,labels*,tidy*'));
  // A1·A2: 자료 형식 판, 대장 연번·상자는 대장 전용 칸(lsn·lbox)
  ok('자료 형식 판이 적힘, 대장 철의 연번은 lsn에 (serial은 비어 있음)', await pg.evaluate(() => { const S = window.__slr; return S.M.fmt === S.FMT && S.ledIndex().L.every(x => x.serial == null && x.lsn != null); }));
  ok('변환 함수: 옛 대장 철 serial·box → lsn·lbox, 목록 철은 그대로', await pg.evaluate(() => { const m = {}, a = [{ dev: 'LEDGER', serial: 5, box: 3, ft: { serial: 9, box: 8 } }, { dev: 'D1', serial: 2, box: 1, ft: {} }]; const r = window.__slr.migrate(m, a);
    return r.join() === '2' && m.fmt === 2 && a[0].lsn === 5 && a[0].lbox === 3 && a[0].serial === null && a[0].box === null && a[0].ft.lsn === 9 && a[0].ft.lbox === 8 && a[1].serial === 2 && a[1].box === 1 && window.__slr.migrate({ fmt: 99 }, []) === null; }));
  {
    // 옛 판 모양(fmt 없음, 대장 연번이 serial)으로 이 기기 저장소에 넣고 다시 열면 자동 변환 + 변환 전 사본
    const old = await pg.evaluate(() => { const S = window.__slr; const meta = JSON.parse(JSON.stringify(S.M)); delete meta.fmt; delete meta.appVer;
      const items = [...S.I.values()].map(x => { const y = JSON.parse(JSON.stringify(x)); if (y.dev === 'LEDGER') { y.serial = y.lsn; y.box = y.lbox; delete y.lsn; delete y.lbox; } return y; }); return { meta, items }; });
    const ctxM = await adm(await br.newContext()); const pm = await ctxM.newPage(); pm.on('pageerror', e => errs.push('M: ' + e.message));
    await pm.goto('file://' + APP); await pm.waitForFunction(() => window.__slr);
    await pm.evaluate(d => new Promise((res, rej) => { const q = indexedDB.open('shelf-register'); q.onsuccess = () => { const db = q.result; const tx = db.transaction(['kv', 'items'], 'readwrite'); tx.objectStore('kv').put(d.meta, 'meta'); const st = tx.objectStore('items'); st.clear(); for (const it of d.items) st.put(it); tx.oncomplete = () => { db.close(); res(); }; tx.onerror = () => rej(tx.error); }; q.onerror = () => rej(q.error); }), old);
    await pm.reload(); await pm.waitForFunction(() => window.__slr && window.__slr.M); await pm.waitForTimeout(600);
    ok('옛 모양 자료를 열면 대장 연번이 lsn으로 옮겨짐', await pm.evaluate(() => { const S = window.__slr; const L = [...S.I.values()].filter(x => x.dev === 'LEDGER'); return S.M.fmt === S.FMT && L.length === 7 && L.every(x => x.serial == null) && L.map(x => x.lsn).join(',') === '101,102,103,104,105,106,107'; }));
    ok('변환 전 자동 사본이 남음', (await pm.evaluate(() => new Promise(res => { const q = indexedDB.open('shelf-register'); q.onsuccess = () => { const g = q.result.transaction('kv').objectStore('kv').get('snapIdx'); g.onsuccess = () => res((g.result || []).map(s => s.why).join('|')); }; }))).includes('자료 형식 변환 전'));
    await pm.reload(); await pm.waitForFunction(() => window.__slr && window.__slr.M); await pm.waitForTimeout(300);
    ok('변환한 내용이 저장되어 다시 열어도 그대로', await pm.evaluate(() => [...window.__slr.I.values()].filter(x => x.dev === 'LEDGER').every(x => x.serial == null && x.lsn != null)));
    await ctxM.close();
  }
  // 목록 만들기용 기능은 대장 철을 건드리지 않음
  await pg.click('#tabs button[data-t=tidy]'); await pg.waitForTimeout(200);
  ok('목록 정리: 대장 철은 세지 않음 (전체 0 · 미확정 0)', await pg.evaluate(() => window.__slr.tdRows().length === 0) && /전체\s*0/.test(await pg.textContent('#tdFilters')) && /미확정\s*0/.test(await pg.textContent('#tdFilters')));
  await pg.click('#tdBatch summary'); await pg.click('#tdSerial'); await pg.waitForSelector('#modal.on'); await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(200);
  ok('일련번호 매기기: 대장 연번은 그대로', await pg.evaluate(() => window.__slr.ledIndex().L.map(x => x.lsn).join(',')) === '101,102,103,104,105,106,107');
  await pg.click('#tdBatch summary'); await pg.click('#tdBoxPlan'); await pg.waitForSelector('#modal.on'); await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(200);
  ok('상자 자동 배정: 대장 철에는 상자를 붙이지 않음', await pg.evaluate(() => window.__slr.ledIndex().L.every(x => x.box == null || x.box === '')));
  await pg.click('#tabs button[data-t=out]'); await pg.waitForTimeout(200);
  ok('출력: 목록대장·분류 목록·경과 목록에 대장 철 없음', await pg.evaluate(() => window.__slr.outRows().length === 0 && window.__slr.soRows().length === 0 && window.__slr.exRows().R.length === 0));
  await pg.click('#tabs button[data-t=check]'); await pg.waitForTimeout(200);
  ok('지난 점검(1차) 결과가 보임', /지난 점검: 없음/.test(await pg.textContent('tr[data-id="L-0007"]')));
  ok('처음 서가 01-01, 3철', (await pg.$eval('#ckShelf', s => s.value)) === '01-01' && (await pg.$$('tr.ckr')).length === 3);
  // 있음·없음·위치다름
  await pg.click('tr[data-id="L-0006"] [data-r="있음"]'); await pg.click('tr[data-id="L-0007"] [data-r="없음"]');
  await pg.click('tr[data-id="L-0008"] [data-r="위치다름"]'); await pg.waitForSelector('#modal.on'); await pg.fill('#ckWh', '02-01'); await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(150);
  const g = id => pg.evaluate(id => { const x = window.__slr.ledIndex().L.find(y => y.id === id); return { chk: x.chk || '', real: x.real || '', by: x.cBy || '', at: !!x.cAt } }, id);
  ok('있음 · 점검자·때 기록', JSON.stringify(await g('L-0006')) === JSON.stringify({ chk: '있음', real: '', by: '김점검', at: true }), await g('L-0006'));
  ok('없음', (await g('L-0007')).chk === '없음');
  ok('위치다름 · 실제 02-01', JSON.stringify(await g('L-0008')) === JSON.stringify({ chk: '위치다름', real: '02-01', by: '김점검', at: true }), await g('L-0008'));
  await pg.click('tr[data-id="L-0006"] [data-r="있음"]'); ok('같은 결과를 다시 누르면 지움', (await g('L-0006')).chk === '');
  await pg.click('tr[data-id="L-0006"] [data-r="있음"]');
  ok('서가 진행 표시 3/3', /01-01 · 3\/3 ✓/.test(await pg.$eval('#ckShelf option:checked', o => o.textContent)));
  // 다른 서가에서 찾기 → 위치다름
  await pg.selectOption('#ckShelf', '02-01'); await pg.waitForTimeout(150);
  ok('02-01: 다른 서가 대장 철을 여기서 찾음 1 (01-01의 졸업대장)', /다른 서가 대장 철인데 여기서 찾음 \(1\)/.test(await pg.textContent('#ckBody')));
  await pg.fill('#ckQ', '시설점검'); await pg.click('#ckFind'); await pg.waitForTimeout(100);
  await pg.click('[data-here="L-0010"]'); await pg.waitForTimeout(150);
  ok('찾기 → 여기 있음: 위치다름 · 실제 02-01', JSON.stringify(await g('L-0010')) === JSON.stringify({ chk: '위치다름', real: '02-01', by: '김점검', at: true }), await g('L-0010'));
  await pg.fill('#ckQ', '106'); await pg.click('#ckFind'); await pg.waitForTimeout(100); await pg.click('[data-here="L-0011"]'); await pg.waitForTimeout(150);
  ok('연번으로 찾기 → 같은 서가면 있음', (await g('L-0011')).chk === '있음');
  // 대장외 입력
  await pg.click('#ckNew'); await pg.waitForTimeout(250);
  ok('대장외 입력: [입력]으로 가고 서가 02-01', (await pg.$eval('#inShelf', e => e.value)) === '02-01' && (await pg.evaluate(() => document.querySelector('#t-input').classList.contains('on'))));
  ok('[입력] 목록에는 대장 철이 안 보임', (await pg.$$('#listBody tbody tr')).length === 0);
  const nid = await pg.$eval('#fId', e => e.value);
  await pg.fill('#fTitle', '대장에 없는 철'); await pg.fill('#fY1', '2019'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(200);
  await pg.click('#tabs button[data-t=check]'); await pg.waitForTimeout(200);
  ok('대장외 발견 1 (서가 02-01)', /대장외 발견 · 서가 02-01 \(1\)/.test(await pg.textContent('#ckBody')) && /대장외 발견/.test(await pg.textContent('.ckhead')));
  // 실물과 다른 칸
  await pg.selectOption('#ckShelf', '01-02'); await pg.waitForTimeout(150);
  await pg.click('tr[data-id="L-0009"] [data-more]'); await pg.waitForSelector('#modal.on');
  await pg.click('#modalBox [data-c="표지 훼손"]'); await pg.click('#modalBox details summary'); await pg.fill('#mmT', '인사기록카드 2012 (실물)'); await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(150);
  const d9 = await pg.evaluate(() => { const x = window.__slr.ledIndex().L.find(y => y.id === 'L-0009'); return { diff: window.__slr.ledDiff(x), note: x.note, chk: x.chk } });
  ok('메모: 비고 칩 + 제목 고침 → 실물과 다른 칸, 결과 없으면 있음', d9.diff.length === 1 && d9.diff[0][0] === '제목' && d9.note === '표지 훼손' && d9.chk === '있음', d9);
  // 실물 권수: 대장 1권인데 실물 3권
  ok('권수 단추: 처음엔 ‘권수’', (await pg.textContent('tr[data-id="L-0009"] [data-q]')).trim() === '권수');
  await pg.click('tr[data-id="L-0009"] [data-q]'); await pg.waitForSelector('#modal.on');
  await pg.click('#modalBox [data-qv="3"]'); ok('권수 고르면 칸에 들어감', (await pg.$eval('#ckQn', e => e.value)) === '3');
  await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(150);
  ok('실물 3권 저장 · 줄에 표시 · 단추 3권', (await pg.evaluate(() => window.__slr.I.get('L-0009').qty)) === 3 && /실물 3권 \(대장 1\)/.test(await pg.textContent('tr[data-id="L-0009"]')) && (await pg.textContent('tr[data-id="L-0009"] [data-q]')).trim() === '3권');
  ok('위쪽 숫자: 여러 권 1 (+2권)', /1\s*여러 권 \(\+2권\)/.test(await pg.textContent('.ckhead')), await pg.textContent('.ckhead'));
  await pg.click('[data-f="bad"]'); await pg.waitForTimeout(100);
  ok('‘다름·여러 권’ 보기에 나옴', !!(await pg.$('tr[data-id="L-0009"]'))); await pg.click('[data-f="all"]'); await pg.waitForTimeout(100);
  ok('잘못된 권수는 막음', await pg.evaluate(async () => { const b = document.querySelector('tr[data-id="L-0009"] [data-q]'); b.click(); await new Promise(r => setTimeout(r, 100)); document.querySelector('#ckQn').value = '0'; document.querySelector('#modalBox .acts button.p').click(); await new Promise(r => setTimeout(r, 100)); return window.__slr.I.get('L-0009').qty === 3 }));
  // 결과 엑셀
  // B1: [시작] 서가 점검 지도
  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(200);
  { const cells = await pg.$$eval('#stMap [data-ck]', a => a.map(b => ({ id: b.dataset.ck, t: b.querySelector('small').textContent, done: b.classList.contains('done') })));
    const exp = await pg.evaluate(() => { const by = window.__slr.ledIndex().by; return [...by.entries()].map(([s, a]) => ({ s, m: a.length, n: a.filter(x => x.chk).length })); });
    ok('시작 지도가 대장 점검 진행으로 (칸마다 점검/대장 수)', cells.length > 0 && exp.every(e => { const c = cells.find(x => x.id === e.s); return !c || (e.n === e.m ? c.done && c.t === String(e.m) : c.t === `${e.n}/${e.m}`); }) && /서가 점검 지도/.test(await pg.textContent('#startHome')), { cells, exp });
    await pg.click(`#stMap [data-ck="${cells[cells.length - 1].id}"]`); await pg.waitForTimeout(250);
    ok('지도 칸을 누르면 [대장 점검]의 그 서가로', await pg.evaluate(id => document.querySelector('#tabs button[data-t=check]').getAttribute('aria-selected') === 'true' || document.querySelector('#t-check:not(.hide)') != null, cells[cells.length - 1].id)); }
  const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('#ckXlsx')]); const xf = path.join(TMP, 'res.xlsx'); await dl.saveAs(xf);
  const X = readX(xf); const sh = X['보존문서기록대장']; const row = sh.find(r => r[0] === 101), r102 = sh.find(r => r[0] === 102), r104 = sh.find(r => r[0] === 104), r103 = sh.find(r => r[0] === 103);
  ok('시트: 대장 + 현황 6개', JSON.stringify(Object.keys(X)) === JSON.stringify(['보존문서기록대장', '보존기간별 현황', '서가별 현황', '불일치 목록', '대장외 발견', '실물과 다른 칸', '권수 차이', '자동검사']), Object.keys(X));
  ok('머리글 줄 그대로 (3~5행)', sh[2][0] === '연번' && sh[3][14] === '점검결과' && sh[3][20] === '점검결과');
  ok('1차 결과는 원래 값 그대로, 2차 칸에 이번 결과', row[14] === '있음' && row[18] === '이전점검' && row[20] === '있음' && row[24] === '김점검' && r102[14] === '없음' && r102[20] === '없음', [row, r102]);
  ok('위치다름 · 실제 서가번호', r103[20] === '위치다름' && r103[21] === '02-01', r103);
  ok('실물과 다르게 고친 철: 대장 제목은 원래대로, 비고에 실물 값', r104[11] === '인사기록카드 2012' && /표지 훼손/.test(r104[22]) && /실물 제목: 인사기록카드 2012 \(실물\)/.test(r104[22]), r104);
  ok('자동검사 칸 (보존기간 경과)', /보존기간 경과/.test(row[25] || ''), row[25]);
  ok('실물 권수 칸을 오른쪽 끝(AA)에 붙임', sh[3][26] === '실물 권수' && sh[2][26] === '전수조사 결과', [sh[2][26], sh[3][26]]);
  ok('실물 권수: 있음 1 · 여러 권 3 · 없음은 빈칸', row[26] === 1 && r104[26] === 3 && r102[26] == null, [row[26], r104[26], r102[26]]);
  const QD = X['권수 차이'];
  ok('권수 차이 시트: 1철, 대장 1 · 실물 3 · 차이 2', QD.length === 3 && QD[2][0] === '01-02' && QD[2][1] === 104 && QD[2][7] === 1 && QD[2][8] === 3 && QD[2][9] === 2 && /2권 많음/.test(QD[0][0]), QD);
  const ex = sh.find(r => r[11] === '대장에 없는 철');
  ok('대장외 철은 아래에 붙음: 점검결과 대장외, 비고에 임시번호, 서가·보존장소', ex && ex[20] === '대장외' && ex[3] === '02-01' && ex[2] === '기록관' && new RegExp('임시번호 ' + nid).test(ex[22] || ''), ex);
  const ret = X['보존기간별 현황'];
  ok('보존기간별 현황 합계: 대장 7·점검 6·있음 3·없음 1·위치다름 2', JSON.stringify(ret.find(r => r[0] === '합계')) === JSON.stringify(['합계', 7, 6, 3, 1, 2, 85.7]), ret);
  ok('서가별 현황: 02-01 대장외 1', JSON.stringify(X['서가별 현황'].find(r => r[0] === '02-01')) === JSON.stringify(['02-01', 2, 1, 1, 0, 0, 1, 50]), X['서가별 현황']);
  ok('불일치 목록 3철 (없음 1, 위치다름 2)', X['불일치 목록'].length === 2 + 3);
  ok('실물과 다른 칸 1줄', X['실물과 다른 칸'].length === 3 && X['실물과 다른 칸'][2][3] === '제목');
  // 작업 파일로 다른 PC에 퍼지고, 합치면 결과가 모임
  const w = await pg.evaluate(() => JSON.stringify(window.__slr.workFile()));
  const wf = path.join(TMP, 'work.json'); fs.writeFileSync(wf, w);
  const ctxB = await adm(await br.newContext({ acceptDownloads: true })); const pb = await ctxB.newPage(); pb.on('pageerror', e => errs.push('B: ' + e.message)); pb.on('dialog', d => d.accept());
  await pb.goto('file://' + APP); await pb.waitForTimeout(500);
  const [fcb] = await Promise.all([pb.waitForEvent('filechooser'), pb.click('#nsImport')]); await fcb.setFiles(wf);
  await pb.waitForSelector('#modal.on'); await pb.fill('#adWho', '박점검'); await pb.fill('#adCode', 'L'); await pb.click('#modalBox .acts button.p'); await pb.waitForTimeout(150);
  ok('다른 PC 시작: 라벨 기호 L은 막음', /L은 대장 철 번호/.test(await pb.textContent('#modalBox')));
  await pb.fill('#adCode', 'A'); await pb.click('#modalBox .acts button.p'); await pb.waitForTimeout(150);
  ok('다른 PC 시작: 이미 쓰는 기호는 한 번 더 확인', /이미 다른 PC가 씁니다/.test(await pb.textContent('#modalBox')) && (await pb.inputValue('#adWho')) === '박점검');
  await pb.fill('#adCode', 'B'); await pb.click('#modalBox .acts button.p');
  await pb.waitForTimeout(500); if (await pb.$('#modal.on')) await pb.click('#modalBox .acts button'); await pb.waitForTimeout(200);
  ok('다른 PC: 대장·결과·실물 권수가 그대로 옴', await pb.evaluate(() => { const X = window.__slr.ledIndex(); const s = window.__slr.ledStats(X.L); return X.L.length === 7 && s.done === 6 && s.qd === 1 && !!window.__slr.M.ledger }));
  await pb.evaluate(() => { const x = window.__slr.ledIndex().L.find(y => y.id === 'L-0007'); window.__slr.setChk(x, '위치다름', '01-02') });
  const wb2 = await pb.evaluate(() => JSON.stringify(window.__slr.workFile())); const wf2 = path.join(TMP, 'workB.json'); fs.writeFileSync(wf2, wb2);
  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(150);
  const [fc2] = await Promise.all([pg.waitForEvent('filechooser'), pg.click('#stImport')]); await fc2.setFiles(wf2);
  await pg.waitForSelector('#modal.on'); await pg.click('#modalBox .acts button'); await pg.waitForTimeout(200);
  ok('합치면 다른 PC가 고친 결과(없음→위치다름 01-02)가 들어옴', JSON.stringify(await g('L-0007')) === JSON.stringify({ chk: '위치다름', real: '01-02', by: '박점검', at: true }), await g('L-0007'));
  ok('[시작]에 대장 점검 진행', /대장 점검.*진행 85.7%/.test(await pg.textContent('#startHome')));
  const steps = await pg.$$eval('#startHome .steps li', a => a.map(li => li.className.trim() + ':' + li.textContent.replace(/\s+/g, ' ').trim()));
  ok('[시작] 순서 안내가 대장 점검용 5단계 (불러오기 ✓ · 점검 중 · 결과 엑셀 ✓)', steps.length === 5 && /^ok/.test(steps[0]) && /대장 불러오기/.test(steps[0]) && /서가별 점검.*85.7%/.test(steps[1]) && /now/.test(steps[1]) && /ok/.test(steps[2]) && /^ok/.test(steps[4]) && /대장외 입력한 철/.test(await pg.textContent('#startHome .kpis')), steps);
  // 차례로 채우기는 권 수로 셈: 3권짜리 철은 칸(3권)을 혼자 차지
  const pf = await pg.evaluate(() => { const r = window.__slr.planFill({ from: '01-02', to: '07-01~07-05', cap: '3', sort: 'shelf' }); const q = x => x.qty || 1; return { n: r.n, nv: r.nv, ok: r.plan.every(([s, a]) => a.reduce((m, x) => m + q(x), 0) <= 3), alone: r.plan.some(([s, a]) => a.length === 1 && a[0].id === 'L-0009') } });
  ok('채우기: 권 수로 셈 (3권 철은 칸 하나)', pf.nv === pf.n + 2 && pf.ok && pf.alone, pf);
  // 이동: 서가 통째로
  await pg.click('#tabs button[data-t=move]'); await pg.waitForTimeout(150);
  await pg.fill('#mvPairs', '01-01 > 05-01\n없는줄'); await pg.click('#mvPairGo'); await pg.waitForTimeout(150);
  const plan1 = await pg.evaluate(() => window.__slr.M && [...window.__slr.ledIndex().L].filter(x => x.to).map(x => x.id + '>' + x.to));
  ok('서가 통째로: 01-01에 있는 철만(없음·다른 곳 제외) 05-01로', JSON.stringify(plan1) === JSON.stringify(['L-0006>05-01']), plan1);
  ok('알아보지 못한 줄 알림', /알아보지 못한 줄: 없는줄/.test(await pg.textContent('#mvBody')));
  await pg.click('tr[data-id="L-0006"] [data-mv]'); await pg.waitForTimeout(150);
  ok('옮김 체크 → 지금 위치 05-01, 대장 서가는 그대로', await pg.evaluate(() => { const x = window.__slr.ledIndex().L.find(y => y.id === 'L-0006'); return window.__slr.locOf(x) === '05-01' && x.shelf === '01-01' && !!x.mvd && x.mvFrom === '01-01' }));
  // 골라서 차례로 채우기: 지금 02-01에 있는 철 5개 → 06-01~06-02, 칸마다 3
  await pg.fill('#mvFrom', '02-01'); await pg.fill('#mvTo', '06-01~06-02'); await pg.fill('#mvCap', '3'); await pg.selectOption('#mvSort', 'shelf');
  await pg.click('#mvPrev'); await pg.waitForTimeout(100);
  const pv = await pg.textContent('#mvPrevBox');
  ok('미리 보기: 02-01에 있는 5철(대장 2 + 여기서 찾은 2 + 대장외 1) → 2칸, 모자람 0', /5철/.test(pv) && /06-01/.test(pv) && /06-02/.test(pv) && !/모자라/.test(pv), pv);
  await pg.click('#mvFillGo'); await pg.waitForTimeout(150);
  const tos = await pg.evaluate(() => window.__slr.M && [...window.__slr.ledIndex().L].filter(x => x.to && !x.mvd).map(x => x.to).sort().join(','));
  ok('계획에 들어감', tos === '06-01,06-01,06-01,06-02', tos);
  // 대장외 철 옮김 → 서가번호도 바뀌고, 취소하면 되돌림
  await pg.selectOption('#mvSel', '02-01'); await pg.waitForTimeout(100);
  await pg.click(`tr[data-id="${nid}"] [data-mv]`); await pg.waitForTimeout(100);
  const sh1 = await pg.evaluate(nid => window.__slr.I ? window.__slr.I.get(nid).shelf : null, nid);
  ok('대장외 철을 옮기면 서가번호가 받을 서가로', sh1 === '06-02', sh1);
  await pg.click('[data-mf="done"]'); await pg.click(`tr[data-id="${nid}"] [data-mv]`); await pg.waitForTimeout(100);
  ok('옮김 취소 → 서가번호 되돌림', (await pg.evaluate(nid => window.__slr.I.get(nid).shelf, nid)) === '02-01');
  // 이동 목록 엑셀 + 결과 엑셀의 ‘옮긴 곳으로’
  const [dm] = await Promise.all([pg.waitForEvent('download'), pg.click('#mvXlsx')]); const mf = path.join(TMP, 'mv.xlsx'); await dm.saveAs(mf);
  const MX = readX(mf); ok('이동 목록 엑셀: 이동 목록·받을 서가별', JSON.stringify(Object.keys(MX)) === '["이동 목록","받을 서가별"]' && MX['받을 서가별'].some(r => r[0] === '05-01' && r[1] === 1 && r[2] === 1 && r[3] === 1), MX['받을 서가별']);
  await pg.click('#tabs button[data-t=check]'); await pg.waitForTimeout(150);
  const [d2] = await Promise.all([pg.waitForEvent('download'), pg.click('#ckXlsx')]); const xf2 = path.join(TMP, 'res2.xlsx'); await d2.saveAs(xf2);
  const r101 = readX(xf2)['보존문서기록대장'].find(r => r[0] === 101);
  ok('결과 엑셀: 옮긴 철은 서가번호가 옮긴 곳으로', r101[3] === '05-01', r101);
  ok('없음으로 바꾸면 실물 권수는 지움', await pg.evaluate(() => { const x = window.__slr.I.get('L-0009'); window.__slr.setChk(x, '없음'); return !x.qty && window.__slr.ledStats(window.__slr.ledIndex().L).qd === 0 }));
  {const today = await pg.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` });
   const r = await pg.evaluate(t => { const r = window.__slr.rpData(t); return { k: r.K.length, w: r.kwho.length, cum: r.cum, ext: window.__slr.I.size } }, today);
   ok('일일 보고: 그날 대장 점검 수를 세고, 누적에는 대장 철을 넣지 않음', r.k > 0 && r.w > 0 && r.cum < 7, r);}
  // 권마다 임시번호: 실물 3권 → 2·3권째에 이 기기의 다음 번호
  await pg.click('#tabs button[data-t=check]'); await pg.waitForTimeout(150);
  await pg.evaluate(() => { window.__qp = window.__slr.ckQty(window.__slr.I.get('L-0009')) }); await pg.waitForSelector('#modal.on');
  ok('권수 창에 ‘한 번호에 권수만’·‘권마다 임시번호’ 고르기', !!(await pg.$('#modalBox input[name=ckQm][value=one]:checked')) && !!(await pg.$('#modalBox input[name=ckQm][value=each]')));
  await pg.click('#modalBox [data-qv="3"]'); await pg.check('#modalBox input[name=ckQm][value=each]'); await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(200);
  const v3 = await pg.evaluate(() => { const S = window.__slr, it = S.I.get('L-0009'); return { q: it.qty, chk: it.chk, V: S.volsOf(it).map(v => [v.id, v.vol, v.title === it.title, v.shelf, /2권째|3권째/.test(v.note)]) } });
  ok('권마다: 실물 3권 · 2권째·3권째 철이 다음 번호로 생기고 제목 복사', v3.q === 3 && v3.chk === '있음' && v3.V.length === 2 && v3.V[0][1] === '2' && v3.V[1][1] === '3' && v3.V.every(x => x[2] && x[4]), v3);
  ok('권별 번호는 대장외로 세지 않음', await pg.evaluate(() => { const S = window.__slr; return ![...S.ledIndex().ext.values()].flat().some(x => x.ledOf) }));
  await pg.click('#tabs button[data-t=start]'); await pg.waitForTimeout(150); await pg.click(`#stMap [data-ck="${await pg.evaluate(() => window.__slr.I.get('L-0009').shelf)}"]`); await pg.waitForTimeout(150);
  ok('점검 줄에 권별 번호 표시', await pg.evaluate(() => { const S = window.__slr, V = S.volsOf(S.I.get('L-0009')); const r = document.querySelector('tr[data-id="L-0009"]'); return !!r && V.length === 2 && V.every(v => r.textContent.includes(v.id)) }));
  const red = await pg.evaluate(() => { const S = window.__slr, it = S.I.get('L-0009'); S.setQty(it, 2); const r = S.volSync(it, 2); return { gone: r.gone.length, left: S.volsOf(it).map(v => v.vol) } });
  ok('2권으로 줄이면 3권째 번호를 지움', red.gone === 1 && JSON.stringify(red.left) === '["2"]', red);
  const one = await pg.evaluate(() => { const S = window.__slr, it = S.I.get('L-0009'); S.setChk(it, '없음'); return { q: it.qty || null, left: S.volsOf(it).length } });
  ok('없음으로 바꾸면 권수와 권별 번호 모두 지움', one.q === null && one.left === 0, one);
  // 한 번호 방식은 철을 만들지 않음
  await pg.evaluate(() => { window.__qp = window.__slr.ckQty(window.__slr.I.get('L-0009')) }); await pg.waitForSelector('#modal.on');
  await pg.click('#modalBox [data-qv="2"]'); await pg.click('#modalBox .acts button.p'); await pg.waitForTimeout(200);
  ok('한 번호 방식: 실물 2권, 따로 철 없음', await pg.evaluate(() => { const S = window.__slr, it = S.I.get('L-0009'); return it.qty === 2 && S.volsOf(it).length === 0 }));
  // 포장 박스 담기 (대장 점검)
  await pg.click('#tabs button[data-t=check]'); await pg.waitForTimeout(150);
  const pkId = await pg.evaluate(() => { const S = window.__slr, it = S.I.get('L-0006'); S.setChk(it, ''); return it.id });
  await pg.click('#tabs button[data-t=start]'); await pg.click('#tabs button[data-t=check]'); await pg.waitForTimeout(150);
  await pg.evaluate(id => { const it = window.__slr.I.get(id); const sel = document.querySelector('#ckShelf'); const s = it.shelf; if (sel.value !== s) { sel.value = s; sel.dispatchEvent(new Event('change')) } }, pkId); await pg.waitForTimeout(150);
  await pg.click('#ckPack'); await pg.waitForTimeout(150);
  const pk0 = await pg.evaluate(() => ({ on: window.__slr.M.cur.boxOn, b: window.__slr.M.cur.box }));
  ok('포장 박스 담기 켬: 지금 박스 번호가 정해짐 (대장 원래 상자번호는 세지 않음)', pk0.on && pk0.b != null && pk0.b < 100, pk0);
  await pg.click(`tr[data-id="${pkId}"] [data-r="있음"]`); await pg.waitForTimeout(150);
  ok('[있음]을 누르면 지금 박스에 담김 · 줄에 ‘박스 n’', await pg.evaluate(([id, b]) => window.__slr.I.get(id).pack === b, [pkId, pk0.b]) && new RegExp('박스 ' + pk0.b).test(await pg.textContent(`tr[data-id="${pkId}"]`)));
  ok('막대에 ‘이 박스 1철’', /이 박스\s*1철/.test(await pg.textContent('.ckpack')), await pg.textContent('.ckpack'));
  await pg.click(`tr[data-id="${pkId}"] [data-pk]`); await pg.waitForTimeout(150);
  ok('박스 단추로 빼기', await pg.evaluate(id => window.__slr.I.get(id).pack == null, pkId));
  await pg.click(`tr[data-id="${pkId}"] [data-pk]`); await pg.waitForTimeout(150);
  const [dlp] = await Promise.all([pg.waitForEvent('download'), pg.click('#ckXlsx')]); const xfp = path.join(TMP, 'res_pk.xlsx'); await dlp.saveAs(xfp);
  const XP = readX(xfp); const PKS = XP['포장 박스'] || [];
  const shp = XP['보존문서기록대장']; const hdr = shp[3] || []; const pcol = hdr.indexOf('포장박스');
  const pkSer = await pg.evaluate(id => window.__slr.I.get(id).lsn, pkId); const r6 = shp.find(r => r && r[0] === pkSer);
  ok('결과 엑셀: ‘포장 박스’ 시트와 대장의 포장박스 칸', PKS.length >= 3 && PKS[2][0] === pk0.b && pcol > 0 && r6 && r6[pcol] === '박스 ' + pk0.b + ' · 김점검', { pk: PKS.slice(0, 3), pcol, r6: r6 && r6[pcol] });
  // B6: 대장 점검 조사의 표본 검수 대상 = 점검한 대장 철 + 대장외 철 (권별 철 빼고)
  ok('대장 점검 표본 검수 대상: 점검한 대장 철·대장외 철, 권별·점검 안 한 철 제외', await pg.evaluate(() => { const S = window.__slr; const P = S.auPop(null); const exp = [...S.I.values()].filter(x => !x.del && (x.dev === 'LEDGER' ? !!x.chk : !x.ledOf)).length; return P.length === exp && P.every(x => x.dev === 'LEDGER' ? !!x.chk : !x.ledOf) && P.length > 0; }));
  // B7: 대장 점검 조사 [출력] ‘실제 있는 철 전부’를 양식대로
  await pg.click('#tabs button[data-t=out]'); await pg.waitForTimeout(200);
  ok('대장 점검 조사: 출력 범위 ‘실제 있는 철 전부’가 보이고 기본으로 골라짐', await pg.isVisible('#osLedW') && await pg.evaluate(() => window.__slr.outScope() === 'led'));
  ok('실제 있는 철 = 대장 있음·위치다름 + 대장외·권별', await pg.evaluate(() => { const S = window.__slr; const R = S.outRows(); const exp = [...S.I.values()].filter(x => !x.del && (x.dev === 'LEDGER' ? (x.chk === '있음' || x.chk === '위치다름') : true)); return R.length === exp.length && R.length > 0 && R.some(x => x.dev === 'LEDGER') && R.every(x => x.dev !== 'LEDGER' || x.chk === '있음' || x.chk === '위치다름'); }));
  ok('양식 칸: 대장 철은 연번(lsn)·임시번호 빈칸·위치다름은 실제 서가', await pg.evaluate(() => { const S = window.__slr; const L = S.outRows().filter(x => x.dev === 'LEDGER'); const ctx = { ck: S.checks(), seq: 1, noId: false };
    return L.every(x => S.cellVal({ src: 'serial' }, x, ctx) === x.lsn && S.cellVal({ src: 'id' }, x, ctx) == null && S.cellVal({ src: 'shelf' }, x, ctx) === (x.chk === '위치다름' && x.real ? x.real : x.shelf)); }));
  // B3: 포장 박스 표지·박스별 목록 인쇄
  await pg.evaluate(() => { window.print = () => { window.__ph = document.getElementById('print').innerHTML; }; });
  await pg.click('#tabs button[data-t=start]'); await pg.click('#tabs button[data-t=check]'); await pg.waitForTimeout(150);
  await pg.click('#ckPackPrint'); await pg.waitForSelector('#pkRg'); await pg.fill('#pkRg', String(pk0.b)); await pg.click('#modalBox .acts button:has-text("박스 표지")'); await pg.waitForFunction(() => window.__ph); 
  { const h = await pg.evaluate(() => window.__ph); const ser = await pg.evaluate(id => window.__slr.I.get(id).lsn, pkId);
    ok('포장 박스 표지: 박스 번호·철 수·연번 범위·종류 표시', new RegExp('class="bn">' + pk0.b + '<').test(h) && /포장 박스 표지/.test(h) && new RegExp('일련번호 [^<]*' + ser).test(h), h.slice(0, 600)); }
  await pg.evaluate(() => { window.__ph = ''; }); await pg.click('#ckPackPrint'); await pg.waitForSelector('#pkRg'); await pg.click('#modalBox .acts button:has-text("박스별 목록")'); await pg.waitForFunction(() => window.__ph);
  { const h = await pg.evaluate(() => window.__ph); const ttl = await pg.evaluate(id => window.__slr.I.get(id).title, pkId);
    ok('박스별 목록: 대장 철은 ‘대장’·연번, 제목 있음', /박스 \S+ 기록물철 목록/.test(h) && /<td>대장<\/td>/.test(h) && h.includes(ttl), h.slice(0, 400)); }
  await pg.evaluate(id => window.__slr.setChk(window.__slr.I.get(id), '없음'), pkId);
  ok('없음으로 바꾸면 박스에서 뺌', await pg.evaluate(id => window.__slr.I.get(id).pack == null, pkId));
  await pg.click('#ckPack'); await pg.waitForTimeout(100);
  // 전체 검색: 연번으로 대장 철을 찾아 [대장 점검]의 그 줄로
  const gs = await pg.evaluate(async () => { const S = window.__slr, h = S.gsFind('106'); const it = h[0] && h[0][1]; if (!it) return null; S.gsGo(it); await new Promise(r => setTimeout(r, 200));
    return { id: it.id, tab: document.body.dataset.tab, row: !!document.querySelector(`tr[data-id="${it.id}"]`) } });
  ok('찾기: 연번 106 → 대장 철, [대장 점검]의 그 서가·줄로', gs && /^L-/.test(gs.id) && gs.tab === 'check' && gs.row, gs);
  ok('오류 없음', !errs.length, errs);
  await br.close(); console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
