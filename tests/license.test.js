// 실행: 서가목록작성.html → <폴더>/app.html, 관리자도구.html → <폴더>/admin.html 로 복사한 뒤 node tests/license.test.js <폴더>
// (Playwright 시험 도구가 한글 경로의 파일 올리기를 못 함)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const SRC = process.argv[2]; // app.html, admin.html 이 있는 영문 경로 폴더
const OUT = path.join(require('os').tmpdir(), 'slr-lic-test');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const res = [];
const ok = (name, v, extra) => { res.push([v, name, extra]); console.log((v === true ? 'PASS ' : v === false ? 'FAIL ' : '     ') + name + (extra !== undefined ? ': ' + extra : '')); };
const show = () => { const f = res.filter(r => r[0] === false).length; console.log(`— ${res.length}개 중 실패 ${f}개`); };
let N=0;const dl = async (pg, fn) => { const [d] = await Promise.all([pg.waitForEvent('download'), fn()]); const p = path.join(OUT, 'f'+(++N)+'.dat'); await d.saveAs(p); return p; };
const pickFile = async (pg, fn, files) => { const [fc] = await Promise.all([pg.waitForEvent('filechooser'), fn()]); await fc.setFiles(files); };
// 관리자 도구가 요청 파일을 다 읽을 때까지 기다림
const loadReq = async (adm, req) => { await adm.$eval('#rqInfo', e => { e.innerHTML = ''; }); await pickFile(adm, () => adm.click('#rqFile'), [req]); await adm.waitForFunction(() => /설치 ID/.test(document.querySelector('#rqInfo').innerText), null, { polling: 100, timeout: 10000 }); };

(async () => {
  const br = await chromium.launch();
  const errs = [], DLG = [];
  const mk = async () => { const ctx = await br.newContext({ acceptDownloads: true }); const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => { DLG.push(d.message()); pg._dm==='dismiss'?d.dismiss():d.accept(); }); return pg; };

  // ── 관리자: 키 만들기, 프로그램에 공개키 넣기
  const ad = await mk(); await ad.goto('file://' + SRC + '/admin.html');
  await ad.fill('#nkName', '시험교육지원청 기록관'); await ad.fill('#nkP1', 'correct-horse-1'); await ad.fill('#nkP2', 'correct-horse-1');
  const keyFile = await dl(ad, () => ad.click('#nkGo'));
  await ad.waitForSelector('#keySt.on');
  const fpAdmin = (await ad.innerText('#keyInfo .fp')).trim();
  ok('관리자 키 파일 저장, 개인키는 암호화됨', !fs.readFileSync(keyFile, 'utf8').includes('"d"') && /"ct":/.test(fs.readFileSync(keyFile, 'utf8')), path.basename(keyFile));
  const app0 = await dl(ad, () => pickFile(ad, () => ad.click('#emGo'), [SRC + '/app.html'])); const app = path.join(OUT,'app_keyed.html'); fs.renameSync(app0, app);
  ok('공개키를 넣은 배포판 생성', /const LIC_PUB='[A-Za-z0-9_-]{80,}';/.test(fs.readFileSync(app, 'utf8')), path.basename(app));

  // 키 다시 열기 (틀린 암호 / 맞는 암호)
  const ad2 = await mk(); await ad2.goto('file://' + SRC + '/admin.html');
  await pickFile(ad2, () => ad2.click('#okFile'), [keyFile]);
  await ad2.fill('#okP', 'wrong-password'); await ad2.click('#okGo'); await ad2.waitForTimeout(1500);
  ok('틀린 암호로 관리자 키 안 열림', !(await ad2.$('#keySt.on')));
  await ad2.fill('#okP', 'correct-horse-1'); await ad2.click('#okGo'); await ad2.waitForSelector('#keySt.on');
  ok('맞는 암호로 관리자 키 열림', true);

  // ── PC1: 허가 없음 → 요청
  const issue = async (adm, req, code, who, exp) => {
    await loadReq(adm, req);
    await adm.fill('#isWho', who); await adm.fill('#isCode', code); if (exp) await adm.fill('#isExp', exp);
    return dl(adm, () => adm.click('#isGo'));
  };
  const pc1 = await mk(); await pc1.goto('file://' + app);
  await pc1.waitForSelector('#licGate'); ok('PC1: 허가 없으면 허가 화면으로 막힘', await pc1.isVisible('#licGate'));
  ok('PC1: 허가 화면 키 지문 = 관리자 키 지문', (await pc1.innerText('#lgFp')).trim() === fpAdmin, fpAdmin);
  await pc1.fill('#lgWho', '김등록');
  const req1 = await dl(pc1, () => pc1.click('#lgReq'));
  const lic1 = await issue(ad, req1, 'A', '김등록');
  await pickFile(pc1, () => pc1.click('#lgFile'), [lic1]); await pc1.waitForTimeout(400);
  ok('PC1: 허가 파일 넣으면 열림', !(await pc1.isVisible('#licGate')));
  ok('PC1: 새 조사 라벨 기호·입력자가 허가대로 고정', (await pc1.inputValue('#nsCode')) === 'A' && await pc1.$eval('#nsCode', e => e.readOnly));
  await pc1.fill('#nsName', '시험 조사'); await pc1.click('#nsGo');
  await pc1.click('#tabs button[data-t=input]'); await pc1.fill('#inShelf', '01-01'); await pc1.press('#inShelf', 'Enter');
  await pc1.fill('#fTitle', 'PC1 첫 철'); await pc1.fill('#fY1', '2010'); await pc1.press('#fTitle', 'Enter'); await pc1.waitForTimeout(200);
  await pc1.click('#tabs button[data-t=start]');
  const work1 = await dl(pc1, () => pc1.click('#stSave'));
  ok('PC1: 작업 파일에 서명이 붙음', /,"sig":"[A-Za-z0-9_-]+"\}$/.test(fs.readFileSync(work1, 'utf8')));
  // 다시 열어도 허가 유지
  await pc1.reload(); await pc1.waitForTimeout(800);
  ok('PC1: 다시 열어도 허가 유지', !(await pc1.isVisible('#licGate').catch(() => false)));

  // ── PC2: 남의 허가(PC1용) 넣기 → 거부, 자기 허가 → 열림
  const pc2 = await mk(); await pc2.goto('file://' + app); await pc2.waitForSelector('#licGate');
  await pickFile(pc2, () => pc2.click('#lgFile'), [lic1]); await pc2.waitForTimeout(300);
  ok('PC2: PC1의 허가 파일은 거부', await pc2.isVisible('#licGate'), await pc2.innerText('#lgMsg'));
  // 다른 관리자 키로 만든 허가
  const adX = await mk(); await adX.goto('file://' + SRC + '/admin.html');
  await adX.fill('#nkName', '가짜'); await adX.fill('#nkP1', 'other-key-123'); await adX.fill('#nkP2', 'other-key-123'); await dl(adX, () => adX.click('#nkGo'));
  await pc2.fill('#lgWho', '박입력'); const req2 = await dl(pc2, () => pc2.click('#lgReq'));
  const licFake = await issue(adX, req2, 'B', '박입력');
  await pickFile(pc2, () => pc2.click('#lgFile'), [licFake]); await pc2.waitForTimeout(300);
  ok('PC2: 다른 관리자 키로 만든 허가는 거부', await pc2.isVisible('#licGate'), await pc2.innerText('#lgMsg'));
  // 같은 기호 경고 (confirm → 자동 '확인'이지만 경고 발생 여부 확인)
  ad._dm='dismiss'; DLG.length=0;
  await loadReq(ad, req2); await ad.fill('#isWho', '박입력'); await ad.fill('#isCode', 'A'); await ad.click('#isGo'); await ad.waitForTimeout(300); ad._dm='accept';
  ok('관리자: 이미 준 라벨 기호를 다른 PC에 주면 경고', DLG.some(m=>/이미/.test(m)));
  ok('관리자: 새 PC에는 안 쓴 기호(B)를 제안', await (async () => { await loadReq(ad, req2); return (await ad.inputValue('#isCode')) === 'B'; })());
  const lic2 = await issue(ad, req2, 'B', '박입력');
  await pickFile(pc2, () => pc2.click('#lgFile'), [lic2]); await pc2.waitForTimeout(400);
  ok('PC2: 자기 허가로 열림', !(await pc2.isVisible('#licGate')));

  // PC2: PC1 작업 파일로 조사 이어받기 (서명 확인)
  await pickFile(pc2, () => pc2.click('#nsImport'), [work1]); await pc2.waitForSelector('#modal.on');
  ok('PC2: 이어받기 창에서 기호가 허가대로(B) 고정', (await pc2.inputValue('#adCode')) === 'B');
  await pc2.click('#modalBox .acts button.p'); await pc2.waitForTimeout(600);
  const rep = await pc2.innerText('#modalBox'); ok('PC2: PC1 작업 파일 서명 확인 후 합침', /서명 확인 A · 김등록/.test(rep) && /새 철 1/.test(rep), rep.replace(/\s+/g, ' ').slice(0, 120));
  await pc2.click('#modalBox .acts button');
  // 위조 파일
  const t = fs.readFileSync(work1, 'utf8'); const forged = path.join(OUT, 'forged.json'); fs.writeFileSync(forged, t.replace('PC1 첫 철', 'PC1 바꾼 철'));
  const unsigned = path.join(OUT, 'unsigned.json'); fs.writeFileSync(unsigned, t.replace(/,"sig":"[^"]+"\}$/, '}'));
  await pc2.click('#tabs button[data-t=start]');
  await pickFile(pc2, () => pc2.click('#stImport'), [forged, unsigned]); await pc2.waitForSelector('#modal.on'); await pc2.waitForTimeout(300);
  const rep2 = await pc2.innerText('#modalBox');
  ok('PC2: 내용 바뀐 작업 파일 거부', /forged\.json: 합치지 않음 — 작업 파일 내용이 서명한 뒤에 바뀌었습니다/.test(rep2));
  ok('PC2: 서명 없는 작업 파일 거부', /unsigned\.json: 합치지 않음 — 서명이 없는/.test(rep2));
  ok('PC2: 위조 내용이 목록에 안 들어감', await pc2.evaluate(() => window.__slr.I.get('A-0001').title) === 'PC1 첫 철');
  await pc2.click('#modalBox .acts button');

  // 조사 지우기 후에도 허가 유지
  await pc2.click('#stWipe'); await pc2.fill('#wipeT', '지우기'); await pc2.click('#modalBox .acts button.w'); await pc2.waitForTimeout(400);
  await pc2.reload(); await pc2.waitForTimeout(800);
  ok('PC2: 조사를 지워도 허가는 남음', !(await pc2.isVisible('#licGate').catch(() => false)));

  // ── PC3: 만료된 허가 / 시계 되돌림
  const pc3 = await mk(); await pc3.goto('file://' + app); await pc3.waitForSelector('#licGate');
  await pc3.fill('#lgWho', '이만료'); const req3 = await dl(pc3, () => pc3.click('#lgReq'));
  const tomorrow = new Date(Date.now() + 864e5); const d = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
  const lic3 = await issue(ad, req3, 'C', '이만료', d);
  await pickFile(pc3, () => pc3.click('#lgFile'), [lic3]); await pc3.waitForTimeout(400);
  ok('PC3: 내일 끝나는 허가로 열림', !(await pc3.isVisible('#licGate')));
  await pc3.fill('#nsName', '만료 시험'); await pc3.click('#nsGo'); await pc3.waitForTimeout(200);
  await pc3.click('#tabs button[data-t=start]');
  ok('PC3: 만료 7일 전 알림', /사용 허가가 .*에 끝납니다/.test(await pc3.innerText('#banner')));
  // 시계를 사흘 뒤로 → 만료
  await pc3.evaluate(() => { const o = Date.now; window.__off = 3 * 864e5; });
  await pc3.addInitScript(() => { const o = Date.now; Date.now = () => o() + 3 * 864e5; });
  await pc3.reload(); await pc3.waitForTimeout(800);
  ok('PC3: 만료일이 지나면 다시 막힘', await pc3.isVisible('#licGate'), (await pc3.innerText('#licGate .warnbox').catch(() => '')).trim());

  const pc4 = await mk(); await pc4.goto('file://' + app); await pc4.waitForSelector('#licGate');
  await pc4.fill('#lgWho', '최시계'); const req4 = await dl(pc4, () => pc4.click('#lgReq'));
  const lic4 = await issue(ad, req4, 'D', '최시계');
  await pickFile(pc4, () => pc4.click('#lgFile'), [lic4]); await pc4.waitForTimeout(400);
  await pc4.addInitScript(() => { const o = Date.now; Date.now = () => o() - 5 * 864e5; });
  await pc4.reload(); await pc4.waitForTimeout(800);
  ok('PC4: PC 시계를 닷새 되돌리면 막힘', await pc4.isVisible('#licGate'), (await pc4.innerText('#licGate .warnbox').catch(() => '')).trim());


  // ── 2달 제한
  {
    const want = await ad.evaluate(() => { const d = window.__adm.maxExpDate(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; });
    await loadReq(ad, req1);
    ok('관리자: 만료일 기본값 = 오늘부터 2달', (await ad.inputValue('#isExp')) === want, want);
    const far = new Date(Date.now() + 75 * 864e5); const fd = `${far.getFullYear()}-${String(far.getMonth()+1).padStart(2,'0')}-${String(far.getDate()).padStart(2,'0')}`;
    await ad.$eval('#isExp', (e, v) => { e.max = ''; e.value = v; }, fd);
    let got = false; const h = () => { got = true; }; ad.on('download', h); await ad.click('#isGo'); await ad.waitForTimeout(500); ad.off('download', h);
    ok('관리자: 2달 넘는 만료일은 발급 안 됨', !got && /최대 2달/.test(await ad.innerText('#toast')));
    await ad.$eval('#isExp', e => { e.value = ''; });
    got = false; ad.on('download', h); await ad.click('#isGo'); await ad.waitForTimeout(400); ad.off('download', h);
    ok('관리자: 만료일 비우면 발급 안 됨', !got);
  }
  // 프로그램이 2달 넘는 허가·만료 없는 허가를 거부 (관리자 키로 직접 서명해 시험)
  {
    const r1 = JSON.parse(Buffer.from(fs.readFileSync(req1, 'utf8').split('.')[1].replace(/-/g,'+').replace(/_/g,'/'), 'base64').toString());
    const forge = async (exp) => ad.evaluate(async ({ r, exp }) => {
      const enc = b => { const u = new Uint8Array(b); let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); };
      const p = { t:'slr-lic', v:1, lid:'x'+Math.random(), iid:r.iid, pub:r.pub, org:'', who:'김등록', code:'A', iat:Date.now(), exp, note:'' };
      const signed = 'SLRLIC1.' + enc(new TextEncoder().encode(JSON.stringify(p)));
      return signed + '.' + enc(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'}, window.__adm.KEY.priv, new TextEncoder().encode(signed)));
    }, { r: r1, exp });
    for (const [label, exp] of [['3달짜리', Date.now() + 90 * 864e5], ['만료 없는', null]]) {
      const tok = await forge(exp); const f = path.join(OUT, 'forge_' + (++N) + '.slrlic'); fs.writeFileSync(f, tok);
      const pcx = await mk(); await pcx.goto('file://' + app); await pcx.waitForSelector('#licGate');
      // PC1과 다른 PC지만, 검사 순서상 서명→기간을 먼저 보므로 기간 오류가 나와야 함
      await pickFile(pcx, () => pcx.click('#lgFile'), [f]); await pcx.waitForTimeout(300);
      ok(`프로그램: ${label} 허가 거부`, /2달을 넘거나 만료일이 없습니다/.test(await pcx.innerText('#lgMsg')), await pcx.innerText('#lgMsg'));
    }
  }
  // 2달 연장 버튼 (요청 파일 없이 다시 발급)
  {
    await ad.reload(); await pickFile(ad, () => ad.click('#okFile'), [keyFile]); await ad.fill('#okP', 'correct-horse-1'); await ad.click('#okGo'); await ad.waitForSelector('#keySt.on');
    const lid = await ad.evaluate(() => { const R = window.__adm.REG().filter(x => x.code === 'A' && x.who === '김등록'); return R[R.length - 1].lid; });
    const renewed = await dl(ad, () => ad.click(`[data-renew="${lid}"]`));
    const before = await pc1.evaluate(() => window.__slr.LICENSE.lid);
    await pc1.click('#tabs button[data-t=start]');
    await pickFile(pc1, () => pc1.click('#stLic'), [renewed]); await pc1.waitForTimeout(400);
    ok('PC1: 쓰는 중에 [새 허가 파일 넣기]로 연장 허가 넣음', (await pc1.evaluate(() => window.__slr.LICENSE.lid)) !== before && /까지/.test(await pc1.innerText('#toast')));
    await pc1.reload(); await pc1.waitForTimeout(800);
    ok('PC1: 연장 허가로 다시 열어도 열림 (데이터 유지)', !(await pc1.isVisible('#licGate')) && (await pc1.evaluate(() => window.__slr.I.size)) === 1);
    ok('관리자: 대장에 연장 기록, 옛 허가는 ‘새 허가로 바뀜’', /새 허가로 바뀜/.test(await ad.innerText('#rgTbl')) && /연장/.test(await ad.innerText('#rgTbl')));
  }
  // ── 공개키 없는 판은 제한 없이 열림
  const pc5 = await mk(); await pc5.goto('file://' + SRC + '/app.html'); await pc5.waitForTimeout(600);
  ok('공개키 안 넣은 판은 허가 없이 열림 (예전 방식)', !(await pc5.$('#licGate')) && await pc5.isVisible('#nsGo'));

  // 발급 대장
  ok('관리자: 발급 대장 기록', (await ad.evaluate(() => window.__adm.REG().length)) >= 4);
  ok('페이지 오류 없음', errs.length === 0, errs.join(' | ') || '없음');
  show(); await br.close();
})().catch(e => { show(); console.log('ERR', e.message.split('\n')[0]); process.exit(1); });
