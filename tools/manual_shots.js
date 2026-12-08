const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const SRC = process.argv[2], OUT = process.argv[3];
fs.mkdirSync(OUT, { recursive: true });
const W = path.join(OUT, 'work'); fs.mkdirSync(W, { recursive: true });
let N = 0;
const dl = async (pg, fn) => { const [d] = await Promise.all([pg.waitForEvent('download'), fn()]); const p = path.join(W, 'f' + (++N) + '.dat'); await d.saveAs(p); return p; };
const pickFile = async (pg, fn, files) => { const [fc] = await Promise.all([pg.waitForEvent('filechooser'), fn()]); await fc.setFiles(files); };
const shot = async (pg, sel, name, pad = 0) => { await pg.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.innerHTML = ''; }); const el = await pg.$(sel); await el.scrollIntoViewIfNeeded(); await pg.waitForTimeout(150); await el.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 78 }); };
const loadReq = async (adm, req) => { await adm.$eval('#rqInfo', e => { e.innerHTML = ''; }); await pickFile(adm, () => adm.click('#rqFile'), [req]); await adm.waitForFunction(() => /설치 ID/.test(document.querySelector('#rqInfo').innerText), null, { polling: 100, timeout: 10000 }); };
(async () => {
  const br = await chromium.launch();
  const mk = async (w = 1100, h = 900) => { const ctx = await br.newContext({ acceptDownloads: true, viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: 'ko-KR' }); const pg = await ctx.newPage(); pg.on('dialog', d => d.accept()); return pg; };
  const ad = await mk(); await ad.goto('file://' + SRC + '/admin.html');
  await ad.fill('#nkName', '○○교육지원청 기록관'); await ad.fill('#nkP1', 'abcdefghijk'); await ad.fill('#nkP2', 'abcdefghijk');
  await shot(ad, 'main > section:nth-of-type(1)', 'a1_newkey');
  const key = await dl(ad, () => ad.click('#nkGo')); await ad.waitForSelector('#keySt.on');
  await shot(ad, 'main > section:nth-of-type(1)', 'a2_keyopen');
  await shot(ad, '#hd', 'a0_header');
  const app0 = await dl(ad, () => pickFile(ad, () => ad.click('#emGo'), [SRC + '/app.html']));
  const app = path.join(W, 'app_keyed.html'); fs.renameSync(app0, app);
  await shot(ad, 'main > section:nth-of-type(2)', 'a3_embed');
  // PC 허가 화면
  const pc = await mk(1000, 820); await pc.goto('file://' + app); await pc.waitForSelector('#licGate');
  await pc.fill('#lgWho', '김등록');
  await shot(pc, '#licGate .lgbox', 'p1_gate');
  const req = await dl(pc, () => pc.click('#lgReq'));
  // 관리자 발급
  await loadReq(ad, req); await ad.fill('#isOrg', '○○교육지원청'); await ad.fill('#isNote', '지하서고 노트북 1');
  await shot(ad, 'main > section:nth-of-type(3)', 'a4_issue');
  const lic = await dl(ad, () => ad.click('#isGo'));
  await shot(ad, '#isOut', 'a5_issued');
  // PC: 틀린 파일 예시
  const pc2 = await mk(1000, 820); await pc2.goto('file://' + app); await pc2.waitForSelector('#licGate');
  await pickFile(pc2, () => pc2.click('#lgFile'), [lic]); await pc2.waitForTimeout(300);
  await shot(pc2, '#lgMsg', 'p2_wrongpc');
  // PC: 허가 넣기
  await pickFile(pc, () => pc.click('#lgFile'), [lic]); await pc.waitForTimeout(500);
  await pc.fill('#nsName', '2027 본청 지하서고 전수조사'); await pc.fill('#nsOrg', '○○교육지원청');
  await shot(pc, '#startNew .pan', 'p3_new');
  await pc.click('#nsGo'); await pc.waitForTimeout(300); await pc.click('#tabs button[data-t=start]'); await pc.waitForTimeout(200);
  await shot(pc, '#startHome .grid2 > .pan:nth-child(2)', 'p4_device');
  // 대장: 2주 안에 끝나는 허가 하나 더 (B)
  const pc3 = await mk(); await pc3.goto('file://' + app); await pc3.waitForSelector('#licGate'); await pc3.fill('#lgWho', '박입력');
  const req3 = await dl(pc3, () => pc3.click('#lgReq'));
  await loadReq(ad, req3); await ad.fill('#isNote', '별관 노트북 2');
  const s = new Date(Date.now() + 5 * 864e5); await ad.fill('#isExp', `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(2, '0')}-${String(s.getDate()).padStart(2, '0')}`);
  await dl(ad, () => ad.click('#isGo'));
  await shot(ad, 'main > section:nth-of-type(4)', 'a6_registry');
  // 만료 임박 배너 (PC3)
  const lic3 = fs.readdirSync(W).map(f => path.join(W, f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
  await pickFile(pc3, () => pc3.click('#lgFile'), [lic3]); await pc3.waitForTimeout(400);
  await pc3.fill('#nsName', '시험'); await pc3.click('#nsGo'); await pc3.waitForTimeout(300); await pc3.click('#tabs button[data-t=start]'); await pc3.waitForTimeout(200);
  await shot(pc3, '#banner', 'p5_banner');
  await br.close(); console.log(fs.readdirSync(OUT).filter(f => f.endsWith('.jpg')).map(f => f + ' ' + Math.round(fs.statSync(path.join(OUT, f)).size / 1024) + 'KB').join('\n'));
})().catch(e => { console.error(e); process.exit(1); });
