'use strict';
process.env.SHELF_ADMIN_TEST = '1'; // 띄우는 서버가 아무 번호나 쓰게 한다
process.env.SHELF_ADMIN_TEST_PORT = '0';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const net = require('node:net');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { spawn } = require('node:child_process');
const { openHome, readRun, writeRun, isRunning, writeStartError } = require('../src/home');
const { startApp } = require('../src/app');
const {
  ensureServer, stopServer, findBrowser, openPage, notify,
} = require('../launcher/launcher');
const { tmpHome: home, until, client } = require('./helpers');

const LAUNCHER = require.resolve('../launcher/launcher');
const now = Date.now;

const alive = pid => {
  try { return process.kill(pid, 0); } catch { return false; }
};

// 실행기를 바탕화면 아이콘처럼 띄운다. notice는 사람에게 보인 알림
function runLauncherFull(env, ...args) {
  const child = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', LAUNCHER, ...args],
    { env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  let said = '';
  for (const s of [child.stdout, child.stderr]) s.setEncoding('utf8').on('data', d => { said += d; });
  const ended = new Promise(done => child.on('close', code => done({
    code, said, notice: said.includes('열지 못했습니다') ? said : '',
  })));
  return Object.assign(ended, { child, said: () => said });
}
const runLauncher = async (h, ...args) => (await runLauncherFull({ SHELF_ADMIN_HOME: h }, ...args)).code;

test('서버가 없으면 띄우고 열쇠로 연다', async t => {
  const h = home(t);
  const r = await ensureServer({ home: h });
  assert.deepEqual(Object.keys(r).sort(), ['key', 'port']);
  assert.equal((await fetch(`http://127.0.0.1:${r.port}/`)).status, 401);
  assert.deepEqual(await ensureServer({ home: h, spawn: () => assert.fail('또 띄움') }), r); // 두 번째는 떠 있는 것
  assert.equal((await client({ origin: `http://127.0.0.1:${r.port}`, key: r.key, now }).get('/api/about')).status, 200);
  assert.equal(await stopServer({ home: h }), true);
});

test('동시에 여러 번 눌러도 서버는 하나', async t => {
  const h = home(t);
  const [a, b, c] = await Promise.all([ensureServer({ home: h }), ensureServer({ home: h }), ensureServer({ home: h })]);
  assert.deepEqual(a, b);
  assert.deepEqual(a, c);
  assert.equal(await stopServer({ home: h }), true);
});

const occupy = async (t, port, s = net.createServer()) => {
  s.listen(port, '127.0.0.1');
  await new Promise((done, fail) => s.on('listening', done).on('error', fail));
  t.after(() => s.close());
  return s;
};

test('강제 종료 뒤 다른 프로그램이 그 포트를 써도 새 서버가 열림', async t => {
  const strangers = [
    () => net.createServer(s => t.after(() => s.on('error', () => {}).destroy())), // 답 없이 붙잡음
    () => net.createServer(s => s.on('error', () => {}).end('HTTP/1.1 101 OK\r\nConnection: upgrade\r\nUpgrade: x\r\n\r\n')),
    // 무엇에나 200
    ...['{"ok":true}', '<html>ok</html>', '', '{"ok":tr', 'null'].map(text => () => http.createServer((req, res) => res.end(text))),
  ];
  for (const stranger of strangers) {
    const h = home(t);
    const a = await ensureServer({ home: h });
    const { pid } = readRun(h);
    process.kill(pid, 'SIGKILL');
    await until(() => !isRunning(h));
    await occupy(t, a.port, stranger());
    assert.equal(readRun(h).key, a.key); // 옛 기록이 남아 있다
    const b = await ensureServer({ home: h });
    assert.notEqual(b.port, a.port);
    assert.notEqual(b.key, a.key);
    assert.equal(await stopServer({ home: h }), true);
  }
});

test('--stop은 잠금이 풀릴 때까지 기다리고 0', async t => {
  const h = home(t);
  await ensureServer({ home: h });
  assert.equal(await runLauncher(h, '--stop'), 0);
  assert.equal(readRun(h), null);
  openHome(h).release();
  assert.equal(await runLauncher(h, '--stop'), 0); // 꺼져 있으면 할 일이 없다
  const none = path.join(h, '없음');
  assert.equal(await runLauncher(none, '--stop'), 0);
  assert.equal(fs.existsSync(none), false);
});

test('--stop은 하던 일이 끝나기를 기다리고, 켜지는 중인 서버도 끝낸다', async t => {
  const h = home(t);
  let go;
  const app = await startApp({ home: h, now, port: 0, extraRoutes: [
    { method: 'GET', path: '/api/slow', act: 'survey.view', handler: () => new Promise(done => { go = () => done({}); }) },
  ] });
  t.after(() => app.close());
  const slow = client(app).get('/api/slow');
  await until(() => go);
  let over = false;
  const stopping = stopServer({ home: h }).then(v => { over = true; return v; });
  await new Promise(done => setTimeout(done, 700));
  assert.equal(over, false);
  go();
  assert.equal(await stopping, true);
  assert.equal((await slow).status, 200);

  const held = openHome(h); // 잠금은 있는데 run.json이 아직 없음
  const later = stopServer({ home: h });
  setTimeout(() => held.release(), 500);
  assert.equal(await later, true);
});

test('시험이 도중에 멈춰도 띄운 서버가 남지 않음', async () => {
  const hooks = [], h = home({ after: f => hooks.push(f) });
  await ensureServer({ home: h });
  const { pid } = readRun(h);
  fs.rmSync(path.join(h, 'run.json')); // 아직 적지 않은 서버도 찾아야 한다
  assert.equal(alive(pid), true);
  for (const f of hooks) await f();
  await until(() => !alive(pid));
  assert.equal(fs.existsSync(h), false);
});

// 흐른 시간을 앞으로 돌려 기다림을 줄인다. wall은 PC 시계
const fast = (wall = () => 1e12) => {
  let at = 0;
  return { now: () => wall(at), clock: () => at, wait: async ms => { at += ms * 20; await new Promise(done => setImmediate(done)); } };
};

test('60초 안에 끝나지 않으면 --stop은 끝냈다고 하지 않음', async t => {
  const h = home(t), held = openHome(h);
  assert.equal(await stopServer({ home: h, ...fast() }), false);
  held.release();
});

test('--stop: 60초 안에 끝나지 않으면 종료 코드 3이고, 꺼졌다고 하지 않음', async t => {
  const h = home(t), held = openHome(h);
  const r = await runLauncherFull({ SHELF_ADMIN_HOME: h, SHELF_ADMIN_TEST_STOP_WAIT: '300' }, '--stop');
  assert.equal(r.code, 3);
  assert.match(r.said, /끝내지 못했습니다/);
  assert.doesNotMatch(r.said, /꺼졌습니다/);
  held.release();
});

test('PC 시계가 바뀌어도 60초는 60초', async t => {
  const silent = () => Object.assign(new EventEmitter(), { unref() {}, pid: 1 });
  for (const step of [3600e3, -3600e3]) {
    const wall = at => 1e12 + (at > 10000 ? step : 0); // 기다리는 동안 시계가 한 시간 옮겨짐
    let f = fast(wall);
    await assert.rejects(ensureServer({ home: home(t), spawn: silent, ...f }), /60초/);
    assert.ok(f.clock() >= 60000 && f.clock() < 70000, String(f.clock()));
    const h = home(t), held = openHome(h);
    f = fast(wall);
    assert.equal(await stopServer({ home: h, ...f }), false);
    assert.ok(f.clock() >= 60000 && f.clock() < 70000, String(f.clock()));
    held.release();
  }
});

test('60초가 지나도 켜지지 않으면 이유를 말하고, 그동안 서버를 거듭 띄우지 않음', async t => {
  let count = 0;
  const silent = () => { count++; return Object.assign(new EventEmitter(), { unref() {}, pid: 1 }); };
  await assert.rejects(ensureServer({ home: home(t), spawn: silent, ...fast() }), /60초/);
  assert.equal(count, 1);
});

test('열쇠를 모르는 프로그램은 받은 서명으로 답을 꾸며도 믿지 않음', async t => {
  const silent = () => Object.assign(new EventEmitter(), { unref() {}, pid: 1 });
  for (const trick of [
    got => ({ proof: got }),
    got => ({ proof: got, signature: 'x' }),
    (got, before) => ({ proof: before }), // 바로 앞 물음의 서명
    (got, before) => ({ proof: before, signature: before }),
  ]) {
    let before, asked = 0;
    const s = await occupy(t, 0, http.createServer((req, res) => {
      const got = req.headers['x-shelf-launcher'];
      res.end(JSON.stringify({ ok: true, ...trick(got, before) }));
      before = got;
      asked++;
    }));
    const h = home(t);
    writeRun(h, { port: s.address().port, key: 'K', pid: 1, startedAt: 1 });
    await assert.rejects(ensureServer({ home: h, spawn: silent, ...fast() }), /60초/);
    assert.ok(asked > 2);
  }
});

test('띄운 서버가 곧바로 죽거나 띄울 수 없으면 기다리지 않고 말함', async t => {
  const at = now();
  const die = (exe, args, options) => spawn(exe, ['-e', 'process.exit(7)'], options);
  await assert.rejects(ensureServer({ home: home(t), spawn: die }), /7/);
  const missing = (exe, args, options) => spawn('/없는/node', args, options);
  await assert.rejects(ensureServer({ home: home(t), spawn: missing }), /ENOENT/);
  const blocked = () => { throw Object.assign(new Error('spawn UNKNOWN'), { code: 'UNKNOWN' }); }; // Windows가 막으면 던진다
  await assert.rejects(ensureServer({ home: home(t), spawn: blocked }), /막.*UNKNOWN/);
  assert.ok(now() - at < 10000);
});

test('서버는 떼어서, 숨겨서, 자료 폴더에서 띄움', async t => {
  const h = home(t);
  let seen;
  await ensureServer({ home: h, spawn: (exe, args, options) => { seen = { exe, args, options }; return spawn(exe, args, options); } });
  assert.equal(seen.exe, process.execPath);
  assert.equal(path.basename(seen.args.at(-1)), 'main.js');
  const { detached, windowsHide, stdio, cwd } = seen.options;
  assert.deepEqual({ detached, windowsHide, stdio, cwd }, { detached: true, windowsHide: true, stdio: 'ignore', cwd: h });
  assert.equal(await stopServer({ home: h }), true);
});

test('옛 실패 기록은 보지 않고, 내가 띄운 뒤의 것만 봄', async t => {
  const h = home(t);
  writeStartError(h, { code: 'X', message: '옛 이유', at: now() - 1 });
  const fail = message => (exe, args, options) => {
    if (message) writeStartError(h, { code: 'X', message, at: now() });
    return spawn(exe, ['-e', 'process.exit(1)'], options);
  };
  await assert.rejects(ensureServer({ home: h, spawn: fail() }), e => !/옛 이유/.test(e.message));
  await assert.rejects(ensureServer({ home: h, spawn: fail('새 이유') }), /새 이유/);
  // 다른 실행기가 띄운 서버가 실패한 경우: 내 것은 LOCKED로 조용히 끝났다
  const quiet = (exe, args, options) => {
    writeStartError(h, { code: 'X', message: '남의 이유', at: now() });
    return spawn(exe, ['-e', ''], options);
  };
  await assert.rejects(ensureServer({ home: h, spawn: quiet }), /남의 이유/);
});

test('OneDrive 안이면 서버를 띄우지 않고 이유를 말함', async t => {
  const one = home(t);
  const r = await runLauncherFull({ SHELF_ADMIN_HOME: one + '/x', OneDrive: one });
  assert.notEqual(r.code, 0);
  assert.match(r.notice, /OneDrive/);
  assert.deepEqual(fs.readdirSync(one), []);
});

test('네트워크 자리와 자리를 모르는 것도 말함', async () => {
  const net1 = await runLauncherFull({ SHELF_ADMIN_HOME: '//srv/share/x' });
  assert.notEqual(net1.code, 0);
  assert.match(net1.notice, /네트워크/);
  const none = await runLauncherFull({ SHELF_ADMIN_HOME: '' });
  assert.notEqual(none.code, 0);
  assert.match(none.notice, /자료를 둘 폴더를 알 수 없습니다/);
});

test('서버가 시작에 실패하면 그 이유를 말하고, 원인을 없애면 알림 없이 열림', async t => {
  const h = home(t), at = now();
  const old = await runLauncherFull({ SHELF_ADMIN_HOME: h, SHELF_ADMIN_TEST_SQLITE: '3.50.4' });
  assert.notEqual(old.code, 0);
  assert.match(old.notice, /3\.50\.4/);

  fs.writeFileSync(path.join(h, 'current.json'), '깨짐');
  assert.match((await runLauncherFull({ SHELF_ADMIN_HOME: h })).notice, /current\.json이 잘못/);
  fs.writeFileSync(path.join(h, 'current.json'), '{"data":"data-0007"}');
  const missing = await runLauncherFull({ SHELF_ADMIN_HOME: h });
  assert.match(missing.notice, /data-0007.*없습니다/);
  assert.equal(fs.existsSync(path.join(h, 'data-0007')), false);
  assert.ok(now() - at < 20000);

  fs.rmSync(path.join(h, 'current.json'));
  const ok = await runLauncherFull({ SHELF_ADMIN_HOME: h });
  assert.equal(ok.code, 0);
  assert.equal(ok.notice, '');
  const [, url] = /열기 (http:\S+)/.exec(ok.said);
  assert.equal((await fetch(url, { redirect: 'manual' })).status, 303); // 살펴보느라 열쇠를 써 버리지 않았다
  assert.equal(await runLauncher(h, '--stop'), 0);
});

test('쓸 수 있는 연결 번호가 없으면 말함', async t => {
  let first;
  for (let tries = 0; !first; tries++) {
    assert.ok(tries < 50, '이어진 번호 열 개를 찾지 못함');
    const base = 20000 + Math.floor(Math.random() * 10000), held = [];
    try {
      for (let p = base; p < base + 10; p++) held.push(await occupy(t, p));
      first = base;
    } catch {
      held.forEach(s => s.close());
    }
  }
  const r = await runLauncherFull({ SHELF_ADMIN_HOME: home(t), SHELF_ADMIN_TEST_PORT: String(first) });
  assert.notEqual(r.code, 0);
  assert.match(r.notice, /연결 번호/);
});

// 창이 없이 띄우면 Windows에서는 process.stdout을 읽는 것부터 던질 수 있다
test('글을 적을 자리가 없어도 하던 일을 함', async t => {
  const h = home(t), dir = home(t), mute = path.join(dir, 'mute.js');
  fs.writeFileSync(mute, `for (const name of ['stdout', 'stderr', 'stdin']) {
    Object.defineProperty(process, name, { get() { throw Object.assign(new Error('open EBADF'), { code: 'EBADF' }); } });
  }`);
  const run = (file, env, ...args) => new Promise(done => spawn(process.execPath, ['--disable-warning=ExperimentalWarning', '-r', mute, file, ...args],
    { env: { ...process.env, SHELF_ADMIN_HOME: h, ...env }, stdio: 'ignore' }).on('close', done));
  assert.equal(await run(LAUNCHER, {}), 0);
  assert.equal(await run(LAUNCHER, {}, '--stop', '--pause'), 0);
  assert.equal(await run(LAUNCHER, { SHELF_ADMIN_TEST_SQLITE: '3.1.0' }), 1);
  fs.rmSync(path.join(h, 'start-error.json'));
  assert.equal(await run(require.resolve('../src/main'), { SHELF_ADMIN_TEST_SQLITE: '3.1.0' }), 1);
  assert.match(fs.readFileSync(path.join(h, 'start-error.json'), 'utf8'), /OLD_SQLITE/);
});

test('--no-open은 화면을 열지 않고, 실행기가 끝나도 서버는 남음', async t => {
  const h = home(t);
  const r = await runLauncherFull({ SHELF_ADMIN_HOME: h }, '--no-open');
  assert.equal(r.code, 0);
  assert.doesNotMatch(r.said, /열기 http/);
  assert.equal((await fetch(`http://127.0.0.1:${readRun(h).port}/`)).status, 401);
  assert.equal(await runLauncher(h, '--stop'), 0);
});

test('--foreground는 창에 남고, 끝내면 함께 끝남', async t => {
  const h = home(t);
  const r = runLauncherFull({ SHELF_ADMIN_HOME: h }, '--foreground');
  t.after(() => r.child.kill('SIGKILL'));
  await until(() => r.said().includes('이 창을 닫으면'), r.said);
  assert.match(r.said(), /열기 http[^]*이 창을 닫으면 프로그램이 꺼집니다/);
  const again = await runLauncherFull({ SHELF_ADMIN_HOME: h }, '--foreground'); // 이미 켜져 있으면 붙잡지 않는다
  assert.equal(again.code, 0);
  assert.match(again.said, /이미 켜져 있습니다. 켜져 있던 화면을 열었습니다/);
  // 브라우저를 열지 못했으면(여기에는 cmd.exe가 없다) 열었다고 하지 않는다
  const unseen = await runLauncherFull({ SHELF_ADMIN_HOME: h, SHELF_ADMIN_TEST_PLATFORM: 'win32' }, '--foreground');
  assert.equal(unseen.code, 1);
  assert.match(unseen.notice, /브라우저를 열지 못했습니다\(ENOENT\)/);
  assert.doesNotMatch(unseen.said, /열었습니다/);
  const unasked = await runLauncherFull({ SHELF_ADMIN_HOME: h }, '--foreground', '--no-open');
  assert.equal(unasked.code, 0);
  assert.doesNotMatch(unasked.said, /열었습니다/);
  assert.equal(r.child.exitCode, null);
  assert.equal(await runLauncher(h, '--stop'), 0);
  assert.equal((await r).code, 0);

  const closed = runLauncherFull({ SHELF_ADMIN_HOME: h }, '--foreground');
  await until(() => closed.said().includes('이 창을 닫으면'), closed.said);
  closed.child.kill('SIGTERM');
  assert.equal((await closed).code, 0);
  assert.equal(readRun(h), null);
  openHome(h).release();
});

test('모르는 명령은 서버를 띄우지 않음', async t => {
  const h = home(t);
  assert.notEqual(await runLauncher(h, '--stpo'), 0);
  assert.equal(readRun(h), null);
});

const WIN = {
  'ProgramFiles(x86)': 'C:\\Program Files (x86)', ProgramFiles: 'C:\\Program Files', LOCALAPPDATA: 'C:\\Users\\김 R&D\\AppData\\Local', ComSpec: 'C:\\Windows\\system32\\cmd.exe',
};

test('Edge가 없으면 크롬, 둘 다 없으면 null', () => {
  // installer/common.nsh의 FindBrowser에 적힌 경로를 그대로 읽어 차례까지 견준다
  const nsh = fs.readFileSync(path.join(__dirname, '..', '..', 'installer', 'common.nsh'), 'utf8');
  const dirs = { PROGRAMFILES32: WIN['ProgramFiles(x86)'], PROGRAMFILES64: WIN.ProgramFiles, LOCALAPPDATA: WIN.LOCALAPPDATA };
  const order = [...nsh.matchAll(/FileExists\} "\$(\w+)(\\[^"]+)"/g)].map(m => dirs[m[1]] + m[2]);
  assert.equal(order.length, 5);
  for (let i = 0; i < order.length; i++) {
    const found = findBrowser(WIN, p => order.slice(i).includes(p));
    assert.deepEqual(found, { exe: order[i], kind: order[i].includes('msedge') ? 'edge' : 'chrome' });
  }
  assert.equal(findBrowser(WIN, () => false), null);
  assert.equal(findBrowser({}, () => true), null);
});

// 띄운 것을 적어 두고 blocked에 든 프로그램은 막는다
function fakeSpawn(blocked = []) {
  const calls = [];
  const start = (exe, args, options) => {
    calls.push({ exe, args, options });
    if (blocked.some(b => exe.includes(b))) throw Object.assign(new Error('막힘'), { code: 'EPERM' });
    const child = Object.assign(new EventEmitter(), { unref() {} });
    setImmediate(() => { child.emit('spawn'); child.emit('exit', 0); });
    return child;
  };
  return { calls, start };
}
const edge = p => p.endsWith('msedge.exe');

test('Windows: 주소창 없는 창과 전용 프로필로 열고, 안 되면 기본 브라우저', async () => {
  const h = 'C:\\Users\\김 R&D\\AppData\\Local\\ShelfAdmin', url = 'http://127.0.0.1:47174/open?k=1.a.b';
  const one = fakeSpawn();
  await openPage(url, { env: WIN, platform: 'win32', home: h, start: one.start, exists: edge });
  assert.equal(one.calls.length, 1);
  assert.match(one.calls[0].exe, /msedge\.exe$/);
  assert.deepEqual(one.calls[0].args, [`--app=${url}`, `--user-data-dir=${h}\\browser`, '--no-first-run', '--no-default-browser-check']);
  assert.equal(one.calls[0].options.cwd, h); // 폴더판 폴더를 붙잡지 않게
  assert.equal(one.calls[0].options.windowsHide, undefined); // 숨기면 브라우저 창이 안 보인다
  for (const [blocked, exists] of [[['msedge'], edge], [[], () => false]]) {
    const two = fakeSpawn(blocked);
    await openPage(url, { env: WIN, platform: 'win32', home: h, start: two.start, exists });
    assert.deepEqual([two.calls.at(-1).exe, two.calls.at(-1).args], [WIN.ComSpec, ['/c', 'start', '', url]]);
  }
  await assert.rejects(openPage(url, { env: WIN, platform: 'win32', home: h, start: fakeSpawn(['msedge', 'cmd']).start, exists: edge }), /브라우저/);
});

test('Windows 알림: 글을 HTML 파일로 적어 브라우저로 열고, 이름이 든 경로로 명령을 만들지 않음', async t => {
  const dir = path.join(home(t), '김 R&D (1)');
  fs.mkdirSync(dir);
  const said = [], common = { platform: 'win32', env: WIN, dirs: [dir], say: text => said.push(text) };
  const text = '이유 <b>&"글"\n둘째 줄';
  const one = fakeSpawn();
  assert.equal(await notify(text, { ...common, start: one.start, exists: edge }), true);
  const file = path.join(dir, 'shelf-admin-notice.html');
  const html = fs.readFileSync(file, 'utf8');
  assert.match(html, /<meta charset="utf-8">/);
  assert.match(html, /이유 &lt;b&gt;&amp;&quot;글&quot;/);
  assert.doesNotMatch(html, /<b>|김 R|<script/);
  assert.match(html, /error\.log/);
  assert.deepEqual(one.calls[0].args, [require('node:url').pathToFileURL(file).href]);
  assert.ok(said.join('\n').includes(text)); // 검은 창에도 같은 글

  const two = fakeSpawn();
  assert.equal(await notify(text, { ...common, start: two.start, exists: () => false }), true);
  assert.deepEqual(two.calls[0].args, ['/c', 'start', '', 'shelf-admin-notice.html']);
  assert.equal(two.calls[0].options.cwd, dir);

  assert.equal(await notify(text, { ...common, start: fakeSpawn(['msedge', 'cmd']).start, exists: edge }), false);
  assert.equal(await notify(text, { ...common, dirs: [path.join(dir, '없음'), dir], start: fakeSpawn().start, exists: edge }), true);
  assert.equal(await notify(text, { ...common, dirs: [path.join(dir, '없음')], start: fakeSpawn().start, exists: edge }), false);
});

test('프로그램 파일이 빠져 있으면 그렇다고 말함', async t => {
  const dir = path.join(home(t), 'launcher');
  fs.mkdirSync(dir);
  fs.copyFileSync(LAUNCHER, path.join(dir, 'launcher.js'));
  const child = spawn(process.execPath, [path.join(dir, 'launcher.js')], { env: { ...process.env, SHELF_ADMIN_HOME: path.join(dir, 'h') }, stdio: ['ignore', 'pipe', 'inherit'] });
  let said = '';
  child.stdout.setEncoding('utf8').on('data', d => { said += d; });
  assert.notEqual(await new Promise(done => child.on('close', done)), 0);
  assert.match(said, /열지 못했습니다[^]*파일이 빠져/);
});

// 설치기는 --stop이 3이면 멈추고, 0도 3도 아니면 제가 가져온 성한 실행기로 다시 묻는다(installer/admin.nsi)
test('파일이 빠진 실행기의 --stop은 3이 아니고, 성한 실행기는 켜진 서버를 끝냄', async t => {
  const h = home(t), dir = home(t);
  for (const part of ['src', 'launcher']) fs.cpSync(path.join(__dirname, '..', part), path.join(dir, part), { recursive: true });
  fs.rmSync(path.join(dir, 'src', 'home.js'));
  const damaged = () => new Promise(done => spawn(process.execPath,
    ['--disable-warning=ExperimentalWarning', path.join(dir, 'launcher', 'launcher.js'), '--stop'],
    { env: { ...process.env, SHELF_ADMIN_HOME: h }, stdio: 'ignore' }).on('close', done));
  assert.equal(await damaged(), 1);
  assert.equal(await runLauncher(h, '--stop'), 0);
  await ensureServer({ home: h });
  assert.equal(await damaged(), 1);
  assert.equal(isRunning(h), true);
  assert.equal(await runLauncher(h, '--stop'), 0);
  assert.equal(isRunning(h), false);
});

test('잠금 파일이 깨졌을 때 --stop: 켜진 서버는 끝내고, 꺼져 있으면 3이 아님', async t => {
  const h = home(t), file = path.join(h, 'instance.lock.db'), junk = Buffer.alloc(4096, 'x');
  await ensureServer({ home: h });
  fs.writeFileSync(file, junk);
  assert.equal(isRunning(h), true); // 잡고 있는 서버가 있으면 내용을 보기 전에 안다
  assert.notEqual(await runLauncher(h, '--stop'), 3);
  assert.equal(readRun(h), null);
  fs.writeFileSync(file, junk);
  const off = await runLauncherFull({ SHELF_ADMIN_HOME: h }, '--stop');
  assert.equal(off.code, 1);
  const opened = await runLauncherFull({ SHELF_ADMIN_HOME: h });
  assert.equal(opened.code, 1);
  for (const { said } of [off, opened]) {
    assert.match(said, /instance\.lock\.db\)이 깨져/);
    assert.doesNotMatch(said, /뜻밖/);
  }
  assert.deepEqual(fs.readFileSync(file), junk);
});

test('run.json이 이상해도 멈추지 않음', async t => {
  for (const run of [{ port: 99999, key: 'k' }, { port: 'x', key: 5 }, { port: 1 }]) {
    const h = home(t);
    openHome(h).release();
    writeRun(h, run);
    await ensureServer({ home: h });
    assert.equal(await stopServer({ home: h }), true);
  }
});
