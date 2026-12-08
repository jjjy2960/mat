// 사용 허가 (PC 파일 하나 방식) 시험
// 실행: 서가목록작성.html → <폴더>/app.html, 관리자도구.html → <폴더>/admin.html 로 복사한 뒤
//       node tests/license.test.js <폴더> [part]   (part: app | admin | all, 기본 all)
// (Playwright 시험 도구가 한글 경로의 파일 올리기를 못 함)
// 브라우저 컨텍스트 하나 = PC 한 대 (저장소가 따로)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { subtle } = require('crypto').webcrypto;
const SRC = process.argv[2], PART = process.argv[3] || 'all';
const OUT = path.join(require('os').tmpdir(), 'slr-lic-test');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const res = [];
const ok = (name, v, extra) => { res.push([v, name, extra]); console.log((v === true ? 'PASS ' : v === false ? 'FAIL ' : '     ') + name + (extra !== undefined ? ': ' + String(extra).replace(/\s+/g, ' ').slice(0, 160) : '')); };
const show = () => { const f = res.filter(r => r[0] === false).length; console.log(`— ${res.length}개 중 실패 ${f}개`); return f; };
let N = 0; const dl = async (pg, fn) => { const [d] = await Promise.all([pg.waitForEvent('download'), fn()]); const p = path.join(OUT, 'f' + (++N) + '.dat'); await d.saveAs(p); return p; };
const pickFile = async (pg, fn, files) => { const [fc] = await Promise.all([pg.waitForEvent('filechooser'), fn()]); await fc.setFiles(files); };
const b64u = b => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const EC = { name: 'ECDSA', namedCurve: 'P-256' }, ECS = { name: 'ECDSA', hash: 'SHA-256' };
const D = 864e5, NOW = Date.now();
// ── 시험용 관리자 키·허가 (비정상 허가를 만들기 위해 관리자 도구 없이)
async function mkKey() { const kp = await subtle.generateKey(EC, true, ['sign', 'verify']); return { priv: kp.privateKey, pub: b64u(await subtle.exportKey('raw', kp.publicKey)) }; }
async function signLic(key, o) {
  const p = Object.assign({ t: 'slr-lic2', v: 1, sid: 's1', gen: 1, lid: 'l' + Math.random().toString(36).slice(2), org: '시험청', who: '김등록', code: 'A', note: '', iat: NOW, exp: NOW + 60 * D, kfp: '' }, o);
  const signed = 'SLRLIC2.' + b64u(Buffer.from(JSON.stringify(p)));
  return signed + '.' + b64u(await subtle.sign(ECS, key.priv, Buffer.from(signed)));
}
const APP = () => fs.readFileSync(SRC + '/app.html', 'utf8');
function pcFile(name, pub, tok) {
  let s = APP(); const a = "const LIC_PUB='';", b = "const LIC_EMBED='';";
  if (s.split(a).length !== 2 || s.split(b).length !== 2) throw new Error('자리표시가 없음');
  s = s.replace(a, `const LIC_PUB='${pub}';`).replace(b, `const LIC_EMBED='${tok}';`);
  const p = path.join(OUT, name); fs.writeFileSync(p, s); return p;
}

(async () => {
  const br = await chromium.launch();
  const errs = [], DLG = [];
  const mk = async () => { const ctx = await br.newContext({ acceptDownloads: true }); const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => { DLG.push(d.message()); pg._dm === 'dismiss' ? d.dismiss() : d.accept(); }); return pg; };
  const open = async (pg, file) => { await pg.goto('file://' + file); await pg.waitForFunction(() => { const g = document.querySelector('#licGate'); return (g && getComputedStyle(g).display !== 'none') || document.querySelector('#nsName') || document.querySelector('#stSave'); }, null, { polling: 100, timeout: 10000 }).catch(() => { }); await pg.waitForTimeout(300); };
  const gated = async pg => pg.evaluate(() => { const g = document.querySelector('#licGate'); return !!g && getComputedStyle(g).display !== 'none'; });
  const gateText = async pg => pg.evaluate(() => { const g = document.querySelector('#licGate'); return g ? g.innerText : ''; });
  const L = pg => pg.evaluate(() => window.__slr.LICENSE && { ...window.__slr.LICENSE });
  const startSurvey = async (pg, name) => { await pg.fill('#nsName', name || '시험 조사'); await pg.click('#nsGo'); await pg.waitForTimeout(200); };
  const addItem = async (pg, shelf, title) => {
    await pg.click('#tabs button[data-t=input]'); await pg.fill('#inShelf', shelf); await pg.press('#inShelf', 'Enter');
    await pg.fill('#fTitle', title); await pg.fill('#fY1', '2010'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(200);
  };
  const saveWork = async pg => { await pg.click('#tabs button[data-t=start]'); return dl(pg, () => pg.click('#stSave')); };
  const merge = async (pg, files) => { await pg.click('#tabs button[data-t=start]'); await pickFile(pg, () => pg.click('#stImport'), files); await pg.waitForSelector('#modal.on'); await pg.waitForTimeout(300); const t = await pg.innerText('#modalBox'); await pg.click('#modalBox .acts button'); await pg.waitForTimeout(150); return t; };
  const count = pg => pg.evaluate(() => window.__slr.I.size);

  if (PART === 'all' || PART === 'app') {
    const K = await mkKey(), KX = await mkKey();
    // ── 1단계: 처음 열 때 묶기
    const t1 = await signLic(K, { iat: NOW - 2 * D, exp: NOW + 50 * D });
    const f1 = pcFile('pc_A_1.html', K.pub, t1);
    const pc1 = await mk(); await open(pc1, f1);
    ok('L-first: PC 파일을 열면 허가 화면 없이 바로 사용', !(await gated(pc1)));
    ok('L-first: 라벨 기호·자리가 허가대로', (await pc1.inputValue('#nsCode').catch(() => '')) === 'A' && (await pc1.evaluate(() => window.__slr.LIC_ST && window.__slr.LIC_ST.sid)) === 's1');
    await startSurvey(pc1); await addItem(pc1, '01-01', 'PC1 첫 철');
    const t1b = await signLic(K, { iat: NOW - 1 * D, exp: NOW + 59 * D });
    const f1b = pcFile('서가_renamed_A.html'.replace('서가', 'x'), K.pub, t1b);
    await open(pc1, f1b);
    const lb = await L(pc1);
    ok('L-rename: 이름 다른 새 PC 파일로 열어도 자료 유지', !(await gated(pc1)) && (await count(pc1)) === 1);
    ok('L-rename: 더 새 허가로 저절로 바뀜(연장)', lb && lb.exp === NOW + 59 * D);
    await open(pc1, f1);
    ok('L-older: 옛 PC 파일을 다시 열어도 막지 않고 새 허가 유지', !(await gated(pc1)) && (await L(pc1)).exp === NOW + 59 * D);
    // 다른 자리 파일
    const t2 = await signLic(K, { sid: 's2', code: 'B', who: '박입력' });
    const f2 = pcFile('pc_B_1.html', K.pub, t2);
    await open(pc1, f2);
    const g2 = await gateText(pc1);
    ok('L-otherseat: 다른 자리 파일은 막고 두 자리를 알려 줌', (await gated(pc1)) && /A/.test(g2) && /김등록/.test(g2) && /B/.test(g2) && /박입력/.test(g2), g2);
    ok('L-otherseat: 기호·자료 그대로', (await pc1.evaluate(() => window.__slr.M.dev.code)) === 'A' && (await count(pc1)) === 1);
    // 다시 내 파일 열면 정상
    await open(pc1, f1b); ok('L-otherseat: 내 PC 파일을 다시 열면 정상', !(await gated(pc1)));
    // 자리 바꾸기 (별도 PC에서)
    const pcS = await mk(); await open(pcS, f1); await startSurvey(pcS);
    await open(pcS, f2); DLG.length = 0;
    await pcS.click('#lgSwitch'); await pcS.waitForTimeout(500);
    ok('L-otherseat: [이 PC를 B 자리로 바꾸기] 확인 두 번 뒤 B로 바뀜', DLG.length >= 2 && !(await gated(pcS)) && (await pcS.evaluate(() => window.__slr.M.dev.code)) === 'B', DLG.join(' / '));
    // 만료
    const te = await signLic(K, { sid: 's3', code: 'C', iat: NOW - 61 * D, exp: NOW - 1 * D });
    const pcE = await mk(); await open(pcE, pcFile('pc_C_exp.html', K.pub, te));
    ok('L-expired: 기간이 끝난 PC 파일은 막음', (await gated(pcE)) && /기간이 끝났습니다/.test(await gateText(pcE)), await gateText(pcE));
    const tef = pcFile('pc_C_new.html', K.pub, await signLic(K, { sid: 's3', code: 'C' }));
    await pickFile(pcE, () => pcE.click('#lgFile'), [tef]); await pcE.waitForTimeout(500);
    ok('L-expired: [새 PC 파일에서 허가 불러오기]로 풀림', !(await gated(pcE)) && (await L(pcE)).code === 'C');
    // 시계 되돌림
    await pcE.evaluate(async () => { window.__slr.LIC_ST.maxT = Date.now() + 3 * 864e5; await window.__slr.licStSave(); });
    await pcE.reload(); await pcE.waitForTimeout(800);
    ok('L-clock: PC 시계가 뒤로 가면 막음', (await gated(pcE)) && /시계/.test(await gateText(pcE)));
    await open(pcE, pcFile('pc_C_new2.html', K.pub, await signLic(K, { sid: 's3', code: 'C', iat: NOW + 1000 })));
    ok('L-clock: 같은 자리 더 새 PC 파일로 풀림', !(await gated(pcE)));
    // 시계 되돌림 상태에서 다른 자리로 바꿨다 돌아와도 풀리지 않음 (검토 지적 1)
    const pcR = await mk(); await open(pcR, pcFile('pc_R1.html', K.pub, await signLic(K, { sid: 'r1', code: 'R' })));
    await pcR.evaluate(async () => { window.__slr.LIC_ST.maxT = Date.now() + 3 * 864e5; await window.__slr.licStSave(); });
    await open(pcR, pcFile('pc_R2.html', K.pub, await signLic(K, { sid: 'r2', code: 'S', who: '최입력' })));
    if (await pcR.$('#lgSwitch')) { await pcR.click('#lgSwitch'); await pcR.waitForTimeout(400); }
    ok('L-clockswitch: 시계를 되돌린 PC는 자리 바꾸기로도 풀리지 않음', (await gated(pcR)) && /시계/.test(await gateText(pcR)), await gateText(pcR));
    await pcR.context().close();
    // 막힌 동안 자동 저장 파일을 서명 없는 내용으로 덮지 않음 (검토 지적 2)
    await open(pc1, f2);
    const wrote = await pc1.evaluate(async () => { let n = 0; window.__slr._setFsh({ createWritable: async () => { n++; return { write: async () => { }, close: async () => { } }; } }); await window.__slr.autoWrite(true); return n; });
    ok('L-autosave: 막힌 화면에서는 자동 저장 파일에 쓰지 않음', (await gated(pc1)) && wrote === 0, wrote);
    await open(pc1, f1b);
    // 비정상 허가
    let nb = 0; const bad = async (name, tok, re) => { const pg = await mk(); await open(pg, pcFile('bad' + (++nb) + '.html', K.pub, tok)); const t = await gateText(pg); ok(name, (await gated(pg)) && re.test(t), t); await pg.context().close(); };
    await bad('L-long: 2달 넘는 허가 거절', await signLic(K, { sid: 's9', iat: NOW, exp: NOW + 64 * D }), /2달을 넘거나/);
    await bad('L-forged: 다른 관리자 키 허가 거절', await signLic(KX, { sid: 's9' }), /관리자 키로 만든 허가가 아닙니다/);
    await bad('L-old: 옛 형식(SLRLIC1) 거절', 'SLRLIC1.e30.AAAA', /허가 파일 모양이 아닙니다/);
    // 원본
    const pcN = await mk(); await open(pcN, SRC + '/app.html'); ok('L-none: 원본(공개키 없음)은 제한 없음', !(await gated(pcN))); await pcN.context().close();
    // 지우기 뒤에도 허가 유지
    const pcW = await mk(); await open(pcW, f2); await startSurvey(pcW);
    await pcW.click('#tabs button[data-t=start]'); await pcW.click('#stWipe'); await pcW.fill('#wipeT', '지우기'); await pcW.click('#modalBox .acts button.w'); await pcW.waitForTimeout(400);
    await pcW.reload(); await pcW.waitForTimeout(800);
    ok('L-wipe: 조사를 지워도 허가·자리 유지', !(await gated(pcW)) && (await pcW.evaluate(() => window.__slr.LIC_ST.sid)) === 's2');
    // 쓰는 중 [새 PC 파일에서 허가 불러오기]
    await open(pcW, f2); await pcW.waitForTimeout(200); await startSurvey(pcW);
    const before = (await L(pcW)).lid;
    await pcW.click('#tabs button[data-t=start]');
    await pickFile(pcW, () => pcW.click('#stLic'), [pcFile('pc_B_2.html', K.pub, await signLic(K, { sid: 's2', code: 'B', who: '박입력', iat: NOW + 5000 }))]); await pcW.waitForTimeout(500);
    ok('L-load: 쓰는 중 [새 PC 파일에서 허가 불러오기]로 연장', (await L(pcW)).lid !== before);
    await pcW.context().close();

    // ── 2단계: 작업 파일 기기 공개키, 복사 적발
    const pc2 = await mk(); await open(pc2, f2); await startSurvey(pc2, '시험 조사');
    // 같은 조사로 맞추기: pc2는 pc1 작업 파일로 이어받음
    const w1 = await saveWork(pc1);
    await pc2.evaluate(() => 0);
    const pc2b = await mk(); await open(pc2b, f2);
    await pickFile(pc2b, () => pc2b.click('#nsImport'), [w1]); await pc2b.waitForSelector('#modal.on'); await pc2b.click('#modalBox .acts button.p'); await pc2b.waitForTimeout(600);
    const r0 = await pc2b.innerText('#modalBox'); await pc2b.click('#modalBox .acts button');
    ok('W-ok: 다른 PC(B)가 A 작업 파일을 서명 확인 후 이어받음', /서명 확인 A · 김등록/.test(r0) && /새 철 1/.test(r0), r0);
    await addItem(pc2b, '01-02', 'PC2 철');
    const w2 = await saveWork(pc2b);
    ok('W-ok: 작업 파일에 기기 공개키와 서명', /"devpub":"[A-Za-z0-9_-]{60,}"/.test(fs.readFileSync(w2, 'utf8')) && /,"sig":"[A-Za-z0-9_-]+"\}$/.test(fs.readFileSync(w2, 'utf8')));
    let r = await merge(pc1, [w2]);
    ok('W-ok: A가 B 작업 파일을 합침', /서명 확인 B · 박입력/.test(r) && (await count(pc1)) === 2, r);
    // 복사: 같은 A 파일을 다른 PC(pc3)에서
    const pc3 = await mk(); await open(pc3, f1b);
    await startSurvey(pc3, '복사 PC 조사'); await addItem(pc3, '09-09', '복사 PC 철');
    const w3 = await saveWork(pc3);
    r = await merge(pc1, [w3]);
    ok('W-copy: 같은 PC 파일을 쓴 다른 PC의 작업 파일은 복사 의심으로 거절', /복사 의심/.test(r) && /A·김등록/.test(r) && (await count(pc1)) === 2, r);
    // 먼저 본 것이 이김: pc2b(장부에 A=pc1 있음, 이어받기로)... 새 PC(pc5, D자리)가 w3 먼저, w1 나중
    const f5 = pcFile('pc_D.html', K.pub, await signLic(K, { sid: 's5', code: 'D', who: '정입력' }));
    const pc5 = await mk(); await open(pc5, f5);
    await pickFile(pc5, () => pc5.click('#nsImport'), [w3]); await pc5.waitForSelector('#modal.on'); await pc5.click('#modalBox .acts button.p'); await pc5.waitForTimeout(600); await pc5.click('#modalBox .acts button');
    r = await merge(pc5, [w1]);
    ok('W-copy: 먼저 본 기기가 이김(나중 기기 파일 거절)', /복사 의심/.test(r), r);
    // 세대: A gen 2 (포맷한 PC) — gen1·gen2 모두 합쳐짐
    const f1g2 = pcFile('pc_A_gen2.html', K.pub, await signLic(K, { gen: 2, iat: NOW + 9000 }));
    const pc4 = await mk(); await open(pc4, f1g2);
    await pickFile(pc4, () => pc4.click('#nsImport'), [w1]); await pc4.waitForSelector('#modal.on'); await pc4.click('#modalBox .acts button.p'); await pc4.waitForTimeout(600); await pc4.click('#modalBox .acts button');
    await addItem(pc4, '07-07', '새 PC 철');
    const w4 = await saveWork(pc4);
    r = await merge(pc2b, [w1, w4]);
    ok('W-gens: 옛 세대(gen1)·새 세대(gen2) 파일 모두 합쳐짐', !/복사 의심/.test(r) && (r.match(/서명 확인 A · 김등록/g) || []).length === 2, r);
    // 건너뛴 파일의 기기는 장부에 남지 않음: 같은 자리의 진짜 파일이 나중에 와도 합쳐짐
    const fY = pcFile('pc_Y.html', K.pub, await signLic(K, { sid: 'y1', code: 'Y', who: '윤입력' }));
    const dY1 = await mk(); await open(dY1, fY); await startSurvey(dY1, '다른 조사'); await addItem(dY1, '03-03', '다른 조사 철');
    const wY1 = await saveWork(dY1);
    const dY2 = await mk(); await open(dY2, fY);
    await pickFile(dY2, () => dY2.click('#nsImport'), [w1]); await dY2.waitForSelector('#modal.on'); await dY2.click('#modalBox .acts button.p'); await dY2.waitForTimeout(600); await dY2.click('#modalBox .acts button');
    await addItem(dY2, '03-04', 'Y 진짜 철'); const wY2 = await saveWork(dY2);
    await pc1.click('#tabs button[data-t=start]'); await pickFile(pc1, () => pc1.click('#stImport'), [wY1]);
    await pc1.waitForSelector('#modal.on'); await pc1.waitForTimeout(200);
    const skipQ = await pc1.innerText('#modalBox'); await pc1.click('#modalBox .acts button.p'); await pc1.waitForTimeout(400);
    const skipR = await pc1.innerText('#modalBox'); await pc1.click('#modalBox .acts button'); await pc1.waitForTimeout(150);
    ok('W-skip: 다른 조사 파일을 건너뜀', /다른 조사의 파일/.test(skipQ) && /건너뜀/.test(skipR), skipR);
    r = await merge(pc1, [wY2]);
    ok('W-skip: 건너뛴 파일의 기기는 장부에 안 남아, 같은 자리의 다른 기기 파일이 합쳐짐', /서명 확인 Y · 윤입력/.test(r) && !/복사 의심/.test(r), r);
    // 위조·서명 없음
    const t = fs.readFileSync(w2, 'utf8');
    const forged = path.join(OUT, 'forged.json'); fs.writeFileSync(forged, t.replace('PC2 철', 'PC2 바꾼 철'));
    const pcU = await mk(); await open(pcU, SRC + '/app.html');
    await pickFile(pcU, () => pcU.click('#nsImport'), [w1]); await pcU.waitForSelector('#modal.on'); await pcU.click('#modalBox .acts button.p'); await pcU.waitForTimeout(600); await pcU.click('#modalBox .acts button');
    await addItem(pcU, '05-05', '원본 PC 철'); const wu = await saveWork(pcU);
    const unsigned = path.join(OUT, 'unsigned.json'); fs.copyFileSync(wu, unsigned);
    r = await merge(pc1, [forged, unsigned]);
    ok('W-tamper: 내용 바뀐 작업 파일 거절', /forged\.json: 합치지 않음 — 작업 파일 내용이 서명한 뒤에 바뀌었습니다/.test(r), r);
    ok('W-unsigned: 원본에서 저장한 서명 없는 파일 거절', /unsigned\.json: 합치지 않음 — 서명이 없는/.test(r), r);
    ok('W-tamper: 위조 내용이 목록에 안 들어감', !(await pc1.evaluate(() => [...window.__slr.I.values()].some(i => /바꾼|원본 PC/.test(i.title)))));
  }

  if (PART === 'all' || PART === 'admin') {
    const ad = await mk(); await ad.goto('file://' + SRC + '/admin.html');
    await ad.fill('#nkName', '시험교육지원청 기록관'); await ad.fill('#nkP1', 'correct-horse-1'); await ad.fill('#nkP2', 'correct-horse-1');
    const keyFile = await dl(ad, () => ad.click('#nkGo')); await ad.waitForSelector('#keySt.on');
    ok('A-key: 관리자 키 파일 저장, 개인키는 암호화됨', !fs.readFileSync(keyFile, 'utf8').includes('"d"') && /"ct":/.test(fs.readFileSync(keyFile, 'utf8')));
    await ad.click('#isGo'); await ad.waitForTimeout(200);
    ok('A-orig: 원본 없이 PC 파일 만들기는 원본 등록을 알림', /원본/.test(await ad.innerText('#toast')));
    await pickFile(ad, () => ad.click('#ogFile'), [SRC + '/app.html']); await ad.waitForTimeout(500);
    const ver = /const VER='([^']+)'/.exec(APP())[1];
    ok('A-orig: 원본 등록, 판 표시', (await ad.innerText('#ogInfo')).includes(ver), await ad.innerText('#ogInfo'));
    // PC 파일 만들기
    await ad.fill('#isOrg', '시험청'); await ad.fill('#isWho', '김등록'); await ad.fill('#isNote', '지하서고 노트북 1');
    ok('A-issue: 기본 기호 A, 만료 기본값 = 최대(2달)', (await ad.inputValue('#isCode')) === 'A' && (await ad.inputValue('#isExp')) === (await ad.evaluate(() => { const d = window.__adm.maxExpDate(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })));
    const [dA] = await Promise.all([ad.waitForEvent('download'), ad.click('#isGo')]);
    const fA = path.join(OUT, 'admA.html'); await dA.saveAs(fA);
    ok('A-issue: 파일 이름은 연장해도 바뀌지 않는 서가목록작성_A_김등록.html', /서가목록작성_A_김등록\.html을/.test(await ad.innerText('#isOut')), await ad.innerText('#isOut')); // blob 다운로드는 Playwright에서 이름이 'download'라 화면 글로 확인
    const pcA = await mk(); await open(pcA, fA);
    ok('A-issue: 만든 PC 파일을 열면 바로 사용(A·김등록)', !(await gated(pcA)) && (await L(pcA)).code === 'A' && (await L(pcA)).who === '김등록');
    await pickFile(ad, () => ad.click('#ogFile'), [fA]); await ad.waitForTimeout(400);
    ok('A-orig: PC 파일을 원본으로 고르면 거절', /원본 서가목록작성\.html이 아닙니다/.test(await ad.innerText('#toast')) && (await ad.innerText('#ogInfo')).includes(ver));
    // 2달 초과
    await ad.fill('#isWho', '박입력'); await ad.evaluate(() => { const d = window.__adm.maxExpDate(); d.setDate(d.getDate() + 1); document.querySelector('#isExp').value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
    await ad.click('#isGo'); await ad.waitForTimeout(200);
    ok('A-max: 2달 넘는 만료일 거절', /최대 2달/.test(await ad.innerText('#toast')));
    // 같은 기호
    await ad.evaluate(() => { const d = window.__adm.maxExpDate(); document.querySelector('#isExp').value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
    ok('A-issue: 다음 자리에는 안 쓴 기호(B) 제안', (await ad.inputValue('#isCode')) === 'B');
    await ad.fill('#isCode', 'A'); ad._dm = 'dismiss'; DLG.length = 0; const n0 = N;
    await ad.click('#isGo'); await ad.waitForTimeout(400); ad._dm = 'accept';
    ok('A-dupcode: 다른 자리에 같은 기호를 주면 경고(취소 시 파일 없음)', DLG.some(m => /이미/.test(m)) && (await ad.evaluate(() => window.__adm.REG().length)) === 1);
    // 다시 열어도 원본 등록 유지
    await ad.reload(); await ad.waitForTimeout(500);
    ok('A-reload: 새로고침 뒤에도 원본 등록 유지', (await ad.innerText('#ogInfo')).includes(ver));
    await pickFile(ad, () => ad.click('#okFile'), [keyFile]); await ad.fill('#okP', 'correct-horse-1'); await ad.click('#okGo'); await ad.waitForSelector('#keySt.on');
    // 연장
    await pcA.evaluate(() => 0); await startSurvey(pcA); await addItem(pcA, '01-01', '첫 철');
    const lid0 = (await L(pcA)).lid;
    const [dR] = await Promise.all([ad.waitForEvent('download'), ad.click('[data-renew]')]);
    const fR = path.join(OUT, 'admA_renew.html'); await dR.saveAs(fR);
    await open(pcA, fR);
    ok('A-renew: [2달 연장] 파일을 덮어 열면 새 허가·자료 유지', !(await gated(pcA)) && (await L(pcA)).lid !== lid0 && (await count(pcA)) === 1);
    ok('A-renew: 대장의 예전 줄은 “새 허가로 바뀜”', /새 허가로 바뀜/.test(await ad.innerText('#rgTbl')));
    // 다시 발급
    const [dG] = await Promise.all([ad.waitForEvent('download'), ad.click('[data-reissue]')]);
    const fG = path.join(OUT, 'admA_gen2.html'); await dG.saveAs(fG);
    ok('A-reissue: [다시 발급]은 같은 자리 gen 2', /const LIC_EMBED='SLRLIC2\./.test(fs.readFileSync(fG, 'utf8')) && (await ad.evaluate(() => Math.max(...window.__adm.REG().map(x => x.gen))) === 2));
    const pcG = await mk(); await open(pcG, fG);
    ok('A-reissue: 새 PC에서 gen 2 파일로 바로 사용', !(await gated(pcG)) && (await L(pcG)).gen === 2);
    // 연장 때 등록 원본이 그 PC가 쓰던 판보다 오래되면 경고 (취소하면 파일 없음)
    const oldApp = path.join(OUT, 'old_app.html'); fs.writeFileSync(oldApp, APP().replace(/const VER='[^']+'/, "const VER='2026-12-01-1'"));
    await pickFile(ad, () => ad.click('#ogFile'), [oldApp]); await ad.waitForTimeout(400);
    const nReg = await ad.evaluate(() => window.__adm.REG().length); ad._dm = 'dismiss'; DLG.length = 0;
    await ad.click('[data-renew]'); await ad.waitForTimeout(400); ad._dm = 'accept';
    ok('A-oldorig: 연장 때 원본이 더 오래된 판이면 경고, 취소하면 만들지 않음', DLG.some(m => /오래된 판/.test(m) && /2026-12-01-1/.test(m)) && (await ad.evaluate(() => window.__adm.REG().length)) === nReg, DLG.join(' / '));
    await pickFile(ad, () => ad.click('#ogFile'), [SRC + '/app.html']); await ad.waitForTimeout(400);
    // 키 닫기, 자동 잠금
    await ad.click('#keyClose'); await ad.waitForTimeout(200);
    ok('A-lock: [키 닫기]로 관리자 키가 닫힘', !(await ad.$('#keySt.on')) && !(await ad.evaluate(() => !!window.__adm.KEY)));
    await pickFile(ad, () => ad.click('#okFile'), [keyFile]); await ad.fill('#okP', 'correct-horse-1'); await ad.click('#okGo'); await ad.waitForSelector('#keySt.on');
    await ad.evaluate(() => { window.__adm._idle(9 * 60e3); window.__adm._tick(); });
    const still = await ad.evaluate(() => !!window.__adm.KEY);
    await ad.evaluate(() => { window.__adm._idle(11 * 60e3); window.__adm._tick(); });
    ok('A-lock: 10분 동안 아무 조작이 없으면 저절로 잠김 (9분에는 열려 있음)', still && !(await ad.evaluate(() => !!window.__adm.KEY)) && !(await ad.$('#keySt.on')));
    // 대장 백업 알림, CSV 수식 막기
    ok('A-backup: 백업 뒤 새로 만든 PC 파일이 있으면 대장 백업 알림', /대장을 백업하세요/.test(await ad.innerText('#alerts')), await ad.innerText('#alerts'));
    await pickFile(ad, () => ad.click('#okFile'), [keyFile]); await ad.fill('#okP', 'correct-horse-1'); await ad.click('#okGo'); await ad.waitForSelector('#keySt.on');
    await ad.fill('#isWho', '=1+1'); await ad.fill('#isNote', '@SUM(A1)'); await dl(ad, () => ad.click('#isGo'));
    const csv = fs.readFileSync(await dl(ad, () => ad.click('#rgCsv')), 'utf8');
    ok('A-csv: =, @ 로 시작하는 칸은 엑셀 수식이 되지 않게 앞에 \' 를 붙임', csv.includes(`"'=1+1"`) && csv.includes(`"'@SUM(A1)"`), csv.split('\n').slice(-1)[0]);
    await dl(ad, () => ad.click('#rgSave'));
    ok('A-backup: [대장 저장] 뒤에는 알림이 사라짐', !/대장을 백업하세요/.test(await ad.innerText('#alerts')));
  }

  ok('페이지 오류 없음', errs.length === 0, errs.join(' | ') || '없음');
  await br.close();
  process.exit(show() ? 1 : 0);
})().catch(e => { console.error(e); show(); process.exit(1); });
