'use strict';
// 첫 화면을 진짜 브라우저로 본다. playwright는 NODE_PATH로 찾는다
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { APP_VERSION } = require('../../src/constants');
const { startApp } = require('../../src/app');
const { sign } = require('../../src/ticket');
const { tmpHome } = require('../helpers');

test('첫 화면: 네 값이 보이고 CSP에 걸리는 것이 없음', async t => {
  const app = await startApp({ home: tmpHome(t), now: Date.now, port: 0 });
  t.after(() => app.close());
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  const problems = [], blocked = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
  page.on('pageerror', e => problems.push(String(e)));
  await page.exposeFunction('noteBlocked', text => blocked.push(text));
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation',
    e => window.noteBlocked(`${e.violatedDirective} ${e.blockedURI}`)));

  await page.goto(`${app.origin}/open?k=${sign(app.key, Date.now())}`);
  await page.waitForFunction(() => document.getElementById('version').textContent !== '-');
  assert.equal(page.url(), `${app.origin}/`); // 열쇠가 주소에 남지 않음
  const text = id => page.locator(`#${id}`).innerText();
  assert.equal(await text('version'), APP_VERSION);
  assert.equal(await text('node'), process.versions.node);
  assert.equal(await text('sqlite'), process.versions.sqlite);
  assert.equal(await text('write'), '됩니다');
  assert.equal(await text('status'), '프로그램이 켜졌습니다.');
  assert.deepEqual(problems, []);
  assert.deepEqual(blocked, []);

  // 걸리면 정말로 알아채는지
  await page.evaluate(() => { const s = document.createElement('style'); s.textContent = 'p{}'; document.head.append(s); });
  await page.waitForTimeout(100);
  assert.equal(blocked.length, 1);
});
