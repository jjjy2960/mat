// 관리자 매뉴얼 그림 찍기 (PC 파일 방식)
// 실행: node tools/manual_shots.js <app.html·admin.html 이 있는 영문 경로 폴더> docs/manual/img
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const SRC = path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3]);
fs.mkdirSync(OUT, { recursive: true });
const W = path.join(require('os').tmpdir(), 'slr-shots'); fs.rmSync(W, { recursive: true, force: true }); fs.mkdirSync(W, { recursive: true });
let N = 0;
const dl = async (pg, fn, ext = '.html') => { const [d] = await Promise.all([pg.waitForEvent('download'), fn()]); const p = path.join(W, 'f' + (++N) + ext); await d.saveAs(p); return p; };
const pickFile = async (pg, fn, files) => { const [fc] = await Promise.all([pg.waitForEvent('filechooser'), fn()]); await fc.setFiles(files); };
const shot = async (pg, sel, name) => { await pg.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.innerHTML = ''; }); const el = await pg.$(sel); await el.scrollIntoViewIfNeeded(); await pg.waitForTimeout(150); await el.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 78 }); };
const ymd = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
(async () => {
  const br = await chromium.launch();
  const mk = async (w = 1100, h = 900) => { const ctx = await br.newContext({ acceptDownloads: true, viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: 'ko-KR' }); const pg = await ctx.newPage(); pg.on('dialog', d => d.accept()); return pg; };
  const open = async (pg, f) => { await pg.goto('file://' + f); await pg.waitForTimeout(1200); };
  const survey = async (pg, name) => { await pg.fill('#nsName', name); await pg.fill('#nsOrg', '○○교육지원청'); await pg.click('#nsGo'); await pg.waitForTimeout(300); };
  const item = async (pg, shelf, title) => { await pg.click('#tabs button[data-t=input]'); await pg.fill('#inShelf', shelf); await pg.press('#inShelf', 'Enter'); await pg.fill('#fTitle', title); await pg.fill('#fY1', '2010'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(200); };
  const issue = async (ad, who, note, exp) => { await ad.fill('#isWho', who); await ad.fill('#isNote', note); if (exp) await ad.fill('#isExp', exp); return dl(ad, () => ad.click('#isGo')); };

  const ad = await mk(); await ad.goto('file://' + SRC + '/admin.html');
  await ad.fill('#nkName', '○○교육지원청 기록관'); await ad.fill('#nkP1', 'abcdefghijk'); await ad.fill('#nkP2', 'abcdefghijk');
  await shot(ad, 'main > section:nth-of-type(1)', 'a1_newkey');
  await dl(ad, () => ad.click('#nkGo'), '.slrkey'); await ad.waitForSelector('#keySt.on');
  await shot(ad, 'main > section:nth-of-type(1)', 'a2_keyopen');
  await pickFile(ad, () => ad.click('#ogFile'), [SRC + '/app.html']); await ad.waitForTimeout(500);
  await shot(ad, 'main > section:nth-of-type(2)', 'a3_orig');
  await ad.fill('#isOrg', '○○교육지원청'); await ad.fill('#isWho', '김등록'); await ad.fill('#isNote', '지하서고 노트북 1');
  await shot(ad, 'main > section:nth-of-type(3)', 'a4_issue');
  const fA = await issue(ad, '김등록', '지하서고 노트북 1');
  await shot(ad, '#isOut', 'a5_issued');
  // 작업 PC: 처음 열기
  const pc = await mk(1000, 820); await open(pc, fA);
  await pc.fill('#nsName', '2027 본청 지하서고 전수조사'); await pc.fill('#nsOrg', '○○교육지원청');
  await shot(pc, '#startNew .pan', 'p1_open');
  await pc.click('#nsGo'); await pc.waitForTimeout(300); await item(pc, '01-01', '2010 학교 시설 대장');
  await pc.click('#tabs button[data-t=start]'); await pc.waitForTimeout(200);
  await shot(pc, '#startHome .grid2 > .pan:nth-child(2)', 'p4_device');
  // 두 번째 자리 (만료 5일 남음)
  const fB = await issue(ad, '박입력', '별관 노트북 2', ymd(Date.now() + 5 * 864e5));
  await shot(ad, 'main > section:nth-of-type(4)', 'a6_registry');
  // 다른 자리 파일을 열었을 때
  await open(pc, fB);
  await shot(pc, '#licGate .lgbox', 'p2_otherseat');
  // 만료 임박 배너
  const pcB = await mk(); await open(pcB, fB); await survey(pcB, '2027 본청 지하서고 전수조사'); await pcB.click('#tabs button[data-t=start]'); await pcB.waitForTimeout(200);
  await shot(pcB, '#banner', 'p5_banner');
  // 복사 의심: C PC가 A PC 작업 파일을 먼저 받고, 같은 A 파일을 쓴 다른 PC의 작업 파일을 합침
  await open(pc, fA); await pc.click('#tabs button[data-t=start]'); const wA = await dl(pc, () => pc.click('#stSave'), '.json');
  const wOk = path.join(W, 'work_A.json'); fs.copyFileSync(wA, wOk);
  const pcC = await mk(); await open(pcC, await issue(ad, '정입력', '본관 PC 3'));
  await pickFile(pcC, () => pcC.click('#nsImport'), [wOk]); await pcC.waitForSelector('#modal.on'); await pcC.click('#modalBox .acts button.p'); await pcC.waitForTimeout(500); await pcC.click('#modalBox .acts button');
  // 같은 A 파일을 다른 PC(cp2)에서 열어 쓴 작업 파일 → C PC가 합치면 복사 의심
  const cp2 = await mk(); await open(cp2, fA); await survey(cp2, '2027 본청 지하서고 전수조사'); await item(cp2, '09-02', '복사 PC 철'); await cp2.click('#tabs button[data-t=start]');
  const wCopy2 = path.join(W, 'work_A_otherpc.json'); fs.copyFileSync(await dl(cp2, () => cp2.click('#stSave'), '.json'), wCopy2);
  await pcC.click('#tabs button[data-t=start]'); await pickFile(pcC, () => pcC.click('#stImport'), [wCopy2]); await pcC.waitForSelector('#modal.on'); await pcC.waitForTimeout(300);
  await shot(pcC, '#modalBox', 'w1_copy');
  await br.close(); console.log(fs.readdirSync(OUT).filter(f => f.endsWith('.jpg')).map(f => f + ' ' + Math.round(fs.statSync(path.join(OUT, f)).size / 1024) + 'KB').join('\n'));
})().catch(e => { console.error(e); process.exit(1); });
