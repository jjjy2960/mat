// 사무용 단축키: Ctrl+S·Z·F·P·D, Alt+숫자·Ctrl+PageDown 탭 이동, F1 목록, 확인 창 Enter, 목록 ↑↓·Enter·Space·Delete, 고친 것 있을 때 Esc 묻기
// 실행: node tests/keys.test.js <서가목록작성.html>
const { chromium } = require('playwright');
const [APP] = process.argv.slice(2);
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d).slice(0, 300) : '')); if (!c) fail++; };
(async () => {
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
  await ctx.addInitScript(() => { localStorage.setItem('slr-mode', 'admin'); window.__prints = 0; window.print = () => { window.__prints++; dispatchEvent(new Event('afterprint')); }; });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + APP); await pg.waitForTimeout(600);
  await pg.fill('#nsName', '단축키 시험'); await pg.fill('#nsWho', '김입력'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  const tab = () => pg.evaluate(() => document.body.dataset.tab);
  const S = () => pg.evaluate(() => [...window.__slr.I.values()].filter(x => !x.del).map(x => x.title));

  // 탭 이동
  await pg.click('#tabs button[data-t=start]'); await pg.keyboard.press('Alt+4'); await pg.waitForTimeout(150);
  const order = await pg.evaluate(() => [...document.querySelectorAll('#tabs button[data-t]')].filter(b => !b.disabled && b.offsetParent !== null && !b.classList.contains('fhide')).map(b => b.dataset.t));
  ok('Alt+4 → 왼쪽에서 넷째 탭', (await tab()) === order[3], [await tab(), order]);
  await pg.keyboard.press('Control+PageDown'); await pg.waitForTimeout(100);
  ok('Ctrl+PageDown → 다음 탭', (await tab()) === order[4], await tab());
  await pg.keyboard.press('Control+PageUp'); await pg.waitForTimeout(100);
  ok('Ctrl+PageUp → 앞 탭', (await tab()) === order[3]);
  ok('탭 단추에 Alt+n 안내', (await pg.getAttribute('#tabs button[data-t=start]', 'title')) === 'Alt+1');

  // F1 단축키 목록
  await pg.keyboard.press('F1'); await pg.waitForTimeout(150);
  ok('F1 → 단축키 목록', /단축키/.test(await pg.textContent('#modalBox')) && /Ctrl\+S/.test(await pg.textContent('#modalBox')));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
  ok('Esc → 목록 닫힘', !(await pg.$('#modal.on')));

  // [입력]
  await pg.click('#tabs button[data-t=input]');
  await pg.fill('#inShelf', '01-01'); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(120);
  const put = async (t, y, dept) => { await pg.fill('#fTitle', t); await pg.fill('#fY1', y); if (dept !== undefined) await pg.fill('#fDept', dept); await pg.fill('#fRet', '10'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(200) };
  await put('도로 보수 계획', '2015', '건설과'); await put('도로 보수 결과', '2016');
  ok('Enter로 2철 저장', JSON.stringify((await S()).sort()) === JSON.stringify(['도로 보수 결과', '도로 보수 계획']), await S());
  // Ctrl+D: 위 철의 같은 칸 값
  await pg.focus('#fTitle'); await pg.keyboard.press('Control+d'); await pg.waitForTimeout(100);
  ok('Ctrl+D → 제목 칸에 위 철 제목', (await pg.inputValue('#fTitle')) === '도로 보수 결과', await pg.inputValue('#fTitle'));
  await pg.fill('#fTitle', '');
  // Ctrl+Z: 방금 저장한 철 되돌리기 (제목 칸이 비어 있을 때)
  await pg.focus('#fTitle'); await pg.keyboard.press('Control+z'); await pg.waitForTimeout(200);
  ok('Ctrl+Z → 방금 저장한 철 되돌림', JSON.stringify(await S()) === '["도로 보수 계획"]', await S());
  ok('되돌린 철이 입력 칸에 다시', (await pg.inputValue('#fTitle')) === '도로 보수 결과');
  await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(200);
  // 글자 입력 중 Ctrl+Z는 글자 되돌리기 (철은 그대로)
  await pg.type('#fTitle', '가나'); await pg.keyboard.press('Control+z'); await pg.waitForTimeout(150);
  ok('입력 중 Ctrl+Z는 철을 지우지 않음', (await S()).length === 2, await S());
  await pg.fill('#fTitle', '');
  // F2: 방금 저장한 철 고치기 → Esc 묻기
  await pg.keyboard.press('F2'); await pg.waitForTimeout(150);
  ok('F2 → 방금 저장한 철 고치기', (await pg.inputValue('#fTitle')) === '도로 보수 결과');
  await pg.fill('#fTitle', '도로 보수 결과 (고침)'); await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
  ok('고친 뒤 Esc → 저장할지 물음', /고친 것을 저장할까요/.test(await pg.textContent('#modalBox').catch(() => '')));
  ok('확인 창 단추에 Enter·Esc 안내', /Enter/.test(await pg.textContent('#modalBox .acts')) && /Esc/.test(await pg.textContent('#modalBox .acts')));
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(250);
  ok('Enter → 진한 단추(저장)', (await S()).includes('도로 보수 결과 (고침)'), await S());
  await pg.keyboard.press('F2'); await pg.waitForTimeout(150); await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
  ok('고친 것 없이 Esc → 묻지 않고 그만둠', !(await pg.$('#modal.on')));

  // Ctrl+S: 작업 파일 저장
  const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 5000 }).catch(() => null), pg.keyboard.press('Control+s')]);
  let wj = null; try { wj = JSON.parse(require('fs').readFileSync(await dl.path(), 'utf8')) } catch (e) {}
  ok('Ctrl+S → 작업 파일 저장', !!wj && wj.schema === 'slr-work/1' && wj.name === '단축키 시험', wj && wj.schema);

  // Ctrl+P
  await pg.click('#tabs button[data-t=labels]'); await pg.waitForTimeout(200);
  await pg.evaluate(() => document.activeElement.blur()); await pg.keyboard.press('Control+p'); await pg.waitForTimeout(300);
  ok('[임시라벨 출력]에서 Ctrl+P → 라벨 인쇄', (await pg.evaluate(() => window.__prints)) === 1, await pg.evaluate(() => window.__prints));
  await pg.click('#tabs button[data-t=start]'); await pg.keyboard.press('Control+p'); await pg.waitForTimeout(150);
  ok('[시작]에서 Ctrl+P → 인쇄할 것 없음 안내', (await pg.evaluate(() => window.__prints)) === 1 && /인쇄할 것이 없습니다/.test(await pg.textContent('#toast')));

  // [목록 정리] 목록 키
  await pg.click('#tabs button[data-t=tidy]'); await pg.waitForTimeout(200);
  await pg.evaluate(() => document.activeElement.blur());
  await pg.keyboard.press('Control+f'); await pg.waitForTimeout(100);
  ok('[목록 정리] Ctrl+F → 찾기 칸', (await pg.evaluate(() => document.activeElement.id)) === 'tdSearch');
  await pg.evaluate(() => document.activeElement.blur());
  await pg.keyboard.press('ArrowDown'); await pg.waitForTimeout(80);
  const kc1 = await pg.evaluate(() => document.querySelector('#tdWrap tr.kc')?.dataset.id);
  await pg.keyboard.press('ArrowDown'); await pg.waitForTimeout(80);
  const kc2 = await pg.evaluate(() => document.querySelector('#tdWrap tr.kc')?.dataset.id);
  const rows = await pg.evaluate(() => [...document.querySelectorAll('#tdWrap tbody tr[data-id]')].map(r => r.dataset.id));
  ok('↓ → 첫 줄, 다시 ↓ → 둘째 줄', kc1 === rows[0] && kc2 === rows[1], { kc1, kc2, rows });
  await pg.keyboard.press(' '); await pg.waitForTimeout(80);
  ok('Space → 그 줄 고르기', await pg.evaluate(id => window.__slr.TD ? window.__slr.TD.sel.has(id) : !!document.querySelector(`#tdWrap input[data-c="${id}"]:checked`), kc2));
  await pg.keyboard.press(' '); await pg.waitForTimeout(80);
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(150);
  ok('Enter → 그 줄 고치기 칸', await pg.evaluate(() => document.querySelector('#drawer').classList.contains('on')));
  await pg.fill('#dNote', '키보드로 고침'); await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
  ok('고치기 칸: 고친 뒤 Esc → 물음', /고친 것을 저장할까요/.test(await pg.textContent('#modalBox').catch(() => '')));
  await pg.click('#modalBox .acts button.w'); await pg.waitForTimeout(150);
  ok('[고친 것 버리기] → 닫히고 저장 안 됨', !(await pg.evaluate(() => document.querySelector('#drawer').classList.contains('on'))) && !(await pg.evaluate(() => [...window.__slr.I.values()].some(x => x.note === '키보드로 고침'))));
  ok('닫은 뒤에도 그 줄에 커서', (await pg.evaluate(() => document.querySelector('#tdWrap tr.kc')?.dataset.id)) === kc2);
  await pg.keyboard.press('Delete'); await pg.waitForTimeout(150);
  ok('Delete → 지울지 물음', /을 지울까요/.test(await pg.textContent('#modalBox').catch(() => '')));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
  ok('Esc → 지우지 않음', (await S()).length === 2);
  await pg.keyboard.press('Delete'); await pg.waitForTimeout(150); await pg.keyboard.press('Enter'); await pg.waitForTimeout(250);
  ok('Delete → Enter → 지움', (await S()).length === 1, await S());
  // 확인 창: 진한 단추가 ‘취소’여도 Enter = 실행 단추
  const md = async (btns, keys, withInput) => { await pg.evaluate(([b, w]) => { window.__mv = 'pending'; modal('<h3>시험</h3>' + (w ? '<input id="mdIn">' : ''), b).then(v => window.__mv = v); }, [btns, withInput]);
    await pg.waitForTimeout(120); for (const k of keys) await pg.keyboard.press(k); await pg.waitForTimeout(120); return pg.evaluate(() => window.__mv); };
  const CW = [{ label: '취소', v: null, cls: 'p' }, { label: '지우기', v: 1, cls: 'w' }];
  ok('확인 창 [취소(진한)·지우기] → Enter = 지우기', (await md(CW, ['Enter'])) === 1);
  ok('확인 창 Enter 표시가 실행 단추에', await pg.evaluate(async () => { modal('<h3>x</h3>', [{ label: '취소', v: null, cls: 'p' }, { label: '바꾸기', v: 1 }]); await new Promise(r => setTimeout(r, 60)); const t = [...document.querySelectorAll('#modalBox .acts kbd')].find(k => k.textContent === 'Enter').parentElement.textContent; document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); return /바꾸기/.test(t); }));
  await pg.waitForTimeout(80);
  ok('확인 창 입력 칸에서 Enter = 실행', (await md(CW, ['Enter'], true)) === 1);
  ok('확인 창 Esc = 취소', (await md(CW, ['Escape'])) === null);
  ok('확인 창 Shift+Tab으로 [취소]에 가서 Enter = 취소', (await md(CW, ['Shift+Tab', 'Enter'])) === null);
  ok('확인 창 [건너뛰기(진한)·그래도 합치기] → Enter = 그래도 합치기', (await md([{ label: '건너뛰기', v: false, cls: 'p' }, { label: '그래도 합치기', v: true }], ['Enter'])) === true);
  // 고치기 칸 Alt+↓ 다음 철, Ctrl+' 위 철 값
  await pg.keyboard.press('Home'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(150);
  ok('Home → Enter → 첫 줄 고치기', await pg.evaluate(() => document.querySelector('#drawer').classList.contains('on')));
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
  ok('Esc(고친 것 없음) → 바로 닫힘', !(await pg.$('#modal.on')) && !(await pg.evaluate(() => document.querySelector('#drawer').classList.contains('on'))));

  ok('페이지 오류 없음', errs.length === 0, errs);
  await br.close();
  console.log(fail ? `\n${fail}개 실패` : '\n모두 통과'); process.exit(fail ? 1 : 0);
})();
