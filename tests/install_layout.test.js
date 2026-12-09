// 설치판 흉내: ShelfList\program\app.html 을 전용 프로필(앱 창)로 열 때 자료 유지, PC 파일 바꿔도 자료 그대로, 바로가기 밖에서 열면 경고
// 실행: node tests/install_layout.test.js <서가목록작성.html> <관리자도구.html> <임시 폴더>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [src, admin, base] = process.argv.slice(2);
let fail = 0; const ok = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (!c && d !== undefined ? ' :: ' + JSON.stringify(d) : '')); if (!c) fail++; };
(async () => {
  fs.rmSync(base, { recursive: true, force: true });
  const inst = path.join(base, 'ShelfList'); fs.mkdirSync(path.join(inst, 'program'), { recursive: true });
  fs.copyFileSync(src, path.join(inst, 'program', 'app.html'));
  const url = 'file://' + path.join(inst, 'program', 'app.html');
  const prof = path.join(inst, 'profile');
  const open = async (u, p) => { const ctx = await chromium.launchPersistentContext(p, { args: ['--app=' + u, '--no-first-run', '--no-default-browser-check'] });
    let pg = ctx.pages()[0] || await ctx.newPage(); if (!pg.url().startsWith('file:')) await pg.goto(u); await pg.waitForTimeout(800); return { ctx, pg } };
  // 1) 바로가기로 처음 열기 → 조사 만들고 철 1건
  let { ctx, pg } = await open(url + '?launcher=1', prof);
  ok('앱 창 주소에 launcher=1', /\?launcher=1(#|$)/.test(pg.url()), pg.url());
  ok('바로가기로 열면 빨간 경고 없음', !(await pg.$('#banner .banner.err')));
  await pg.fill('#nsName', '설치판 시험'); await pg.fill('#nsOrg', '기관'); await pg.fill('#nsWho', '김등록'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  await pg.click('#tabs button[data-t=input]'); await pg.fill('#inShelf', '01-01'); await pg.press('#inShelf', 'Enter');
  await pg.fill('#fTitle', '설치판 철'); await pg.fill('#fY1', '1895'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(600);
  await ctx.close();
  // 2) 다시 열기 → 자료가 남아 있음
  ({ ctx, pg } = await open(url + '?launcher=1', prof));
  const n1 = await pg.evaluate(() => [...window.__slr.I.values()].filter(x => !x.del).map(x => x.title));
  ok('다시 열어도 입력한 철이 남음 (전용 프로필)', JSON.stringify(n1) === '["설치판 철"]', n1);
  await ctx.close();
  // 3) PC 파일 바꾸기 흉내: app.html 덮어쓰기 → 자료 그대로
  fs.copyFileSync(path.join(inst, 'program', 'app.html'), path.join(inst, 'program', 'app.prev.html'));
  fs.writeFileSync(path.join(inst, 'program', 'app.html'), fs.readFileSync(src, 'utf8').replace('<title>서가 목록 작성 (PC·태블릿)', '<title>서가 목록 작성 (PC·태블릿)'));
  ({ ctx, pg } = await open(url + '?launcher=1', prof));
  const n2 = await pg.evaluate(() => [...window.__slr.I.values()].filter(x => !x.del).length);
  ok('프로그램 파일을 바꿔도 자료 그대로', n2 === 1, n2);
  await ctx.close();
  // 4) 파일을 직접 연 경우(다른 프로필, launcher 없음) → 빨간 경고, 자료 안 보임
  ({ ctx, pg } = await open(url, path.join(base, 'other-profile')));
  const warn = await pg.$eval('#banner', e => e.innerText).catch(() => '');
  ok('직접 열면 빨간 경고', /바로가기로 열지 않았습니다/.test(warn), warn);
  ok('직접 연 창에는 자료가 없음 (그래서 경고가 필요)', await pg.evaluate(() => !window.__slr.M));
  await pg.fill('#nsName', 'x'); await pg.fill('#nsOrg', 'x'); await pg.fill('#nsWho', 'x'); await pg.click('#nsGo'); await pg.waitForTimeout(300);
  ok('조사를 만든 뒤에도 경고가 계속 보임', /바로가기로 열지 않았습니다/.test(await pg.$eval('#banner', e => e.innerText)));
  await ctx.close();
  // 5) 설치 폴더가 아닌 곳(USB 등)에서 연 경우 → 경고 없음 (기존 사용 방식 그대로)
  const usb = path.join(base, 'usb'); fs.mkdirSync(usb, { recursive: true }); fs.copyFileSync(src, path.join(usb, 'x.html'));
  ({ ctx, pg } = await open('file://' + path.join(usb, 'x.html'), path.join(base, 'p3')));
  ok('설치 폴더 밖(USB)에서 열면 경고 없음', !(await pg.$('#banner .banner.err')));
  await ctx.close();
  // 5-2) 단독판 (ShelfListSolo): 허가 없이 바로 열리고, 바로가기 밖에서 열면 경고
  const so = path.join(base, 'ShelfListSolo', 'program'); fs.mkdirSync(so, { recursive: true }); fs.copyFileSync(src, path.join(so, 'app.html'));
  ({ ctx, pg } = await open('file://' + path.join(so, 'app.html') + '?launcher=1', path.join(base, 'ShelfListSolo', 'profile')));
  ok('단독판: 허가 화면 없이 새 조사 화면', await pg.isVisible('#nsName') && !(await pg.$('#banner .banner.err')));
  await ctx.close();
  ({ ctx, pg } = await open('file://' + path.join(so, 'app.html'), path.join(base, 'p5')));
  ok('단독판: 직접 열면 빨간 경고', /바로가기로 열지 않았습니다/.test(await pg.$eval('#banner', e => e.innerText).catch(() => '')));
  await ctx.close();
  // 6) 관리자 도구
  const ai = path.join(base, 'ShelfListAdmin'); fs.mkdirSync(ai, { recursive: true }); fs.copyFileSync(admin, path.join(ai, 'admin.html'));
  ({ ctx, pg } = await open('file://' + path.join(ai, 'admin.html'), path.join(base, 'p4')));
  ok('관리자 도구: 직접 열면 경고', await pg.isVisible('#offL'));
  await ctx.close();
  ({ ctx, pg } = await open('file://' + path.join(ai, 'admin.html') + '?launcher=1', path.join(ai, 'profile')));
  ok('관리자 도구: 바로가기로 열면 경고 없음', !(await pg.isVisible('#offL')));
  await ctx.close();
  console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
