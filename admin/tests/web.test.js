'use strict';
const test = require('node:test');
const { before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { APP_VERSION } = require('../src/constants');
const { openHome, readRun, readStartError, logError } = require('../src/home');
const { sign } = require('../src/ticket');
const { startApp } = require('../src/app');
const { createServer, HttpError } = require('../src/web/server');
const { makeSessions } = require('../src/web/session');
const { ACTS, makeAuthorize } = require('../src/web/authz');
const { tmpHome, raw, login, client } = require('./helpers');

// 설계 11.1의 글 그대로
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; require-trusted-types-for 'script'";

const now = Date.now;
const route = (method, p, act, handler, more) => ({ method, path: p, act, handler, ...more });
const ROUTES = [
  route('POST', '/api/echo', 'survey.edit', ctx => ({ body: ctx.body, actor: ctx.actor })),
  route('GET', '/api/boom', 'survey.view', () => { throw new Error('비밀 제목 김철수'); }),
  route('GET', '/api/surveys/:id', 'survey.view', ctx => ({ id: ctx.params.id, q: ctx.query.get('q') }), { target: ctx => Number(ctx.params.id) }),
  route('GET', '/api/orphan', 'survey.view', () => ({}), { target: () => null }),
  route('POST', '/api/link', 'file.link', ctx => ctx.body, { target: ctx => ctx.body.surveyId }),
  route('POST', '/api/import', 'file.import', async ctx => {
    let size = 0;
    for await (const chunk of ctx.req) size += chunk.length;
    return { size, name: decodeURIComponent(ctx.req.headers['x-file-name']), keep: ctx.query.get('keep'), body: typeof ctx.body };
  }, { raw: true }),
];

const start = async (t, more) => {
  let app;
  t.after(() => app?.close());
  app = await startApp({ home: tmpHome(t), now, port: 0, extraRoutes: ROUTES, ...more });
  return app;
};
const portOf = a => Number(new URL(a.origin).port);
const statusOf = text => Number(text.slice(9, 12));

let app, c;
after(() => app?.close());
const shared = tmpHome({ after });
before(async () => {
  app = await startApp({ home: shared, now, port: 0, extraRoutes: ROUTES });
  c = client(app);
});

// 바꾸는 요청. 값이 null이면 그 머리글을 뺀다
async function rawPost(a, target, headers = {}, body = '{}') {
  const { cookie, token } = await login(a);
  const all = { cookie, origin: a.origin, 'x-shelf-token': token, ...headers };
  const text = await raw(a, 'POST', target, { headers: all, body });
  return { status: statusOf(text), text };
}

const stop = (a, headers = {}) =>
  raw(a, 'POST', '/launcher/stop', { headers: { 'x-shelf-launcher': sign(a.key, now()), ...headers } }).then(statusOf);

for (const [name, host] of [['다름', 'evil.test'], ['포트 다름', '127.0.0.1:1'], ['이름', 'localhost:PORT'], ['빠짐', null],
  ['둘', ['127.0.0.1:PORT', '127.0.0.1:PORT']]]) {
  test(`Host ${name} → 421 또는 400`, async () => {
    for (const [method, target] of [['GET', '/'], ['GET', `/open?k=${sign(app.key, now())}`], ['POST', '/launcher/stop']]) {
      const text = await raw(app, method, target, { host });
      assert.match(text, /^HTTP\/1\.1 4(21|00)/);
      assert.match(text, /content-security-policy: default-src 'none'/i);
      assert.doesNotMatch(text, /set-cookie/i);
    }
  });
}

test('세션이 없으면 안내만', async () => {
  const r = await fetch(app.origin + '/');
  assert.equal(r.status, 401);
  assert.match(await r.text(), /바탕화면 아이콘으로 여세요/);
  for (const p of ['/app.css', '/js/main.js', '/api/state', '/api/about', '/없는길']) {
    assert.equal((await fetch(app.origin + p)).status, 401, p);
  }
  assert.equal((await fetch(app.origin + '/', { headers: { cookie: `shelf_admin=${'0'.repeat(64)}` } })).status, 401);
});

test('열쇠는 한 번만 되고 주소에 남지 않음', async () => {
  const u = app.origin + '/open?k=' + sign(app.key, now());
  const a = await fetch(u, { redirect: 'manual' });
  assert.equal(a.status, 303);
  assert.equal(a.headers.get('location'), '/');
  assert.match(a.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
  const again = await fetch(u, { redirect: 'manual' });
  assert.equal(again.status, 401);
  assert.equal(again.headers.get('set-cookie'), null);
});

test('열쇠가 없거나 틀리거나 늦으면 열리지 않음', async () => {
  for (const q of ['', '?k=', '?k=x', `?k=${sign('다른 열쇠', now())}`, `?k=${sign(app.key, now() - 60000)}`]) {
    assert.equal((await fetch(app.origin + '/open' + q, { redirect: 'manual' })).status, 401, q);
  }
  // 여는 길은 GET뿐이고, 다른 방법으로는 열쇠가 닳지 않는다
  const target = '/open?k=' + sign(app.key, now());
  for (const method of ['HEAD', 'POST']) assert.equal(statusOf(await raw(app, method, target)), 405);
  assert.equal((await fetch(app.origin + target, { redirect: 'manual' })).status, 303);
});

for (const [name, h, want] of [['맞음', {}, 200], ['같은 자리에서', { 'sec-fetch-site': 'same-origin' }, 200],
  ['Origin 없음', { origin: null }, 403], ['Origin null', { origin: 'null' }, 403], ['다른 포트', { origin: 'http://127.0.0.1:1' }, 403],
  ['토큰 틀림', { 'x-shelf-token': 'x' }, 403], ['토큰 없음', { 'x-shelf-token': null }, 403],
  ['다른 자리에서', { 'sec-fetch-site': 'cross-site' }, 403], ['다른 포트의 화면에서', { 'sec-fetch-site': 'same-site' }, 403],
  ['세션 없음', { cookie: null }, 401]]) {
  test(`바꾸는 요청: ${name}`, async () => assert.equal((await rawPost(app, '/api/echo', h)).status, want));
}

test('토큰은 세션마다 다르고 남의 토큰은 안 됨', async () => {
  const [a, b] = [await login(app), await login(app)];
  assert.notEqual(a.token, b.token);
  assert.equal((await rawPost(app, '/api/echo', { cookie: a.cookie, 'x-shelf-token': b.token })).status, 403);
  assert.equal((await rawPost(app, '/api/echo', { cookie: a.cookie, 'x-shelf-token': a.token })).status, 200);
});

test('응답 머리글', async () => {
  for (const p of ['/', '/app.css', '/api/state', '/api/boom', '/없는길']) {
    const r = await c.get(p);
    assert.equal(r.headers.get('content-security-policy'), CSP, p);
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(r.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(r.headers.get('cross-origin-resource-policy'), 'same-origin');
    assert.equal(r.headers.get('cache-control'), 'no-store');
    assert.equal(r.headers.get('access-control-allow-origin'), null);
  }
});

const base = {
  getOrigin: () => 'http://127.0.0.1:1', authenticate: () => null, openSession: () => '', authorize: () => true,
  ticketKey: 'K', now, onStop() {}, logError() {},
};

test('할 일 이름이 없는 길은 서버가 뜨지 않음', async t => {
  for (const act of [undefined, '없는 일']) {
    assert.throws(() => createServer({ ...base, routes: [{ method: 'GET', path: '/x', act, handler() {} }] }), /할 일/);
  }
  assert.throws(() => createServer({ ...base, routes: [route('PUT', '/x', 'survey.edit', () => {})] }), /GET/);
  const home = tmpHome(t);
  await assert.rejects(startApp({ home, now, port: 0, extraRoutes: [{ method: 'GET', path: '/x', handler() {} }] }), /할 일/);
  openHome(home).release(); // 잠금이 남지 않음
});

test('할 일 이름 16개', () => {
  assert.deepEqual([...ACTS].sort(), ['file.import', 'file.download', 'survey.edit', 'version.exclude', 'final.set', 'pii.reveal',
    'doc.create', 'backup.run', 'backup.restore', 'setting.edit', 'audit.view', 'survey.view', 'doc.view', 'file.link', 'watch.read', 'app.quit'].sort());
});

test('허락: 기본은 모두, 조사별로 거르고, 모르면 거절', () => {
  const open = makeAuthorize();
  assert.equal(open.surveyFilter('local'), null);
  assert.equal(open.authorize('local', 'final.set', 3), true);
  assert.equal(open.authorize('local', '없는 일'), false);

  const some = makeAuthorize({ surveys: actor => (actor === 'a' ? [1, 2] : []) });
  assert.deepEqual(some.surveyFilter('a'), [1, 2]);
  assert.equal(some.authorize('a', 'survey.view', 2), true);
  assert.equal(some.authorize('a', 'survey.view', 3), false);
  assert.equal(some.authorize('b', 'survey.view', 1), false);
  assert.equal(some.authorize('a', 'survey.view'), true); // 조사를 가리키지 않는 일
  assert.equal(some.authorize('a', 'survey.view', null), false); // 어느 조사인지 모름

  const can = makeAuthorize({ surveys: () => null, can: (actor, act, target) => act === 'survey.view' && target !== 9 });
  assert.equal(can.authorize('a', 'survey.view', 1), true);
  assert.equal(can.authorize('a', 'survey.view', 9), false);
  assert.equal(can.authorize('a', 'final.set', 1), false);

  const broken = makeAuthorize({ surveys: () => undefined, can: () => 'yes' });
  assert.deepEqual(broken.surveyFilter('a'), []);
  assert.equal(broken.authorize('a', 'survey.view'), false);
});

test('허락되지 않은 일은 403이고 처리까지 가지 않음', async t => {
  let ran = 0;
  const extraRoutes = [...ROUTES, route('POST', '/api/final', 'final.set', () => { ran++; })];
  const a = await start(t, { extraRoutes, policy: { surveys: () => [1], can: (actor, act) => act !== 'final.set' } });
  const d = client(a);
  assert.equal((await d.get('/api/surveys/1')).status, 200);
  assert.equal((await d.get('/api/surveys/2')).status, 403);
  assert.equal((await d.get('/api/surveys/x')).status, 403);
  assert.equal((await d.get('/api/orphan')).status, 403);
  assert.equal((await d.post('/api/link', { surveyId: 1 })).status, 200); // 몸에 적힌 조사도 본다
  assert.equal((await d.post('/api/link', { surveyId: 2 })).status, 403);
  assert.equal((await d.post('/api/final')).status, 403);
  assert.equal(ran, 0);
});

test('로그인 없이 밖으로 열면 시작 거부', async t => {
  const home = path.join(tmpHome(t), 'new');
  for (const bind of ['0.0.0.0', '::', 'localhost', '192.168.0.2', '']) {
    await assert.rejects(startApp({ home, now, port: 0, bind }), /127\.0\.0\.1/);
  }
  assert.equal(fs.existsSync(home), false);
});

const occupy = async (t, port) => {
  const s = net.createServer().listen({ port, host: '127.0.0.1' });
  await new Promise((done, fail) => s.on('listening', done).on('error', fail));
  t.after(() => new Promise(done => s.close(done)));
};

test('47174를 다른 프로그램이 쓰면 다음 번호', async t => {
  await occupy(t, 47174);
  const app2 = await start(t, { port: undefined });
  assert.equal(new URL(app2.origin).port, '47175');
  assert.equal((await client(app2).get('/api/state')).status, 200);
});

// 정한 번호를 열려고 하면 그 오류를 낸다
function deny(t, code, ports) {
  const tried = [], listen = net.Server.prototype.listen;
  t.mock.method(net.Server.prototype, 'listen', function (options, ...rest) {
    tried.push(options.port);
    if (!ports(options.port)) return listen.call(this, options, ...rest);
    process.nextTick(() => this.emit('error', Object.assign(new Error(code), { code })));
    return this;
  });
  return tried;
}

test('Windows가 잡아 둔 번호(EACCES)도 건너뜀', async t => {
  deny(t, 'EACCES', p => p < 47176);
  assert.equal(portOf(await start(t, { port: undefined })), 47176);
});

test('열 번호가 모두 막히면 쉬운 말로 멈춤', async t => {
  const tried = deny(t, 'EADDRINUSE', () => true), home = tmpHome(t);
  await assert.rejects(startApp({ home, now }), { code: 'NO_PORT', message: /47174.*47183/ });
  assert.deepEqual(tried, Array.from({ length: 10 }, (_, i) => 47174 + i));
  assert.equal(readRun(home), null);
  openHome(home).release();
});

test('번호 탓이 아닌 오류는 다시 해 보지 않음', async t => {
  const tried = deny(t, 'EMFILE', () => true);
  await assert.rejects(startApp({ home: tmpHome(t), now }), { code: 'EMFILE' });
  assert.equal(tried.length, 1);
});

test('run.json을 쓰지 못하면 번호와 잠금을 놓고 멈춤', async t => {
  const home = tmpHome(t), rename = fs.renameSync;
  let port;
  const m = t.mock.method(fs, 'renameSync', (from, to) => {
    if (path.basename(to) !== 'run.json') return rename(from, to);
    ({ port } = JSON.parse(fs.readFileSync(from, 'utf8')));
    throw Object.assign(new Error('가득 참'), { code: 'ENOSPC' });
  });
  await assert.rejects(startApp({ home, now, port: 0 }), { code: 'ENOSPC' });
  m.mock.restore();
  await assert.rejects(fetch(`http://127.0.0.1:${port}/`));
  openHome(home).release();
});

test('127.0.0.1에만 열고 run.json에 포트와 열쇠를 적음', async t => {
  const a = await start(t);
  assert.match(a.origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  assert.match(a.key, /^[0-9a-f]{64}$/);
  const { startedAt, ...run } = readRun(a.home);
  assert.deepEqual(run, { port: portOf(a), key: a.key, pid: process.pid });
  assert.ok(Math.abs(now() - startedAt) < 10000);
});

test('끝내기 요청은 서명만 보고 Origin이 있으면 거절', async t => {
  const a = await start(t);
  assert.equal(await stop(a, { origin: a.origin }), 403);
  assert.equal(await stop(a, { origin: 'null' }), 403);
  assert.equal(await stop(a, { 'x-shelf-launcher': null }), 403);
  assert.equal(await stop(a, { 'x-shelf-launcher': sign('다른 열쇠', now()) }), 403);
  assert.equal(statusOf(await raw(a, 'GET', '/launcher/stop', { headers: { 'x-shelf-launcher': sign(a.key, now()) } })), 405);
  const once = sign(a.key, now()); // 화면을 여는 데 쓴 서명으로는 끝낼 수 없다
  await fetch(`${a.origin}/open?k=${once}`, { redirect: 'manual' });
  assert.equal(await stop(a, { 'x-shelf-launcher': once }), 403);
  assert.notEqual(readRun(a.home), null);

  assert.equal(await stop(a), 200); // 답을 다 받은 뒤에 닫힌다
  await a.closed;
  assert.equal(readRun(a.home), null);
  openHome(a.home).release();
  await assert.rejects(fetch(a.origin));
});

test('끝내기의 답은 닫기 전에 다 보냄', async () => {
  let origin;
  const server = createServer({ ...base, routes: [], getOrigin: () => origin, onStop() { server.closeAllConnections(); server.close(); } });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  origin = `http://127.0.0.1:${server.address().port}`;
  const text = await raw({ origin }, 'POST', '/launcher/stop', { headers: { 'x-shelf-launcher': sign('K', now()) } });
  assert.equal(statusOf(text), 200);
  assert.match(text, /\{"ok":true\}/);
});

test('닫기: 붙잡고 있는 연결이 있어도 끝나고, 잠금은 맨 나중에 놓음', async t => {
  const a = await start(t), port = portOf(a);
  const hang = ['', 'GET / HTT', `POST /api/echo HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nContent-Length: 9\r\n\r\n{`].map(text => {
    const s = net.connect(port, '127.0.0.1', () => s.write(text)).on('error', () => {}).resume();
    return new Promise(done => s.on('close', done));
  });
  await new Promise(done => setTimeout(done, 100));
  const held = [], rm = fs.rmSync;
  t.mock.method(fs, 'rmSync', (file, options) => {
    if (path.basename(file) === 'run.json') {
      try { openHome(a.home).release(); held.push('풀림'); } catch (e) { held.push(e.code); }
    }
    return rm(file, options);
  });
  const at = now();
  const [one, two] = [a.close(), a.close()];
  assert.equal(one, two);
  await one;
  assert.ok(now() - at < 4000);
  await Promise.all(hang);
  assert.deepEqual(held, ['LOCKED']);
  assert.equal(readRun(a.home), null);
  openHome(a.home).release();
});

test('오류 응답에 경로가 없음', async () => {
  const r = await c.get('/api/boom');
  assert.equal(r.status, 500);
  const text = await r.text();
  assert.doesNotMatch(text, /admin[\\/]src/);
  assert.doesNotMatch(text, /김철수/);
  assert.match(JSON.parse(text).error, /^문제가 생겼습니다\(번호 [0-9a-f]{6}\)$/);
});

test('기록에는 번호와 자리만, 제목·이름·검색어는 없음', async t => {
  const a = await start(t);
  const { error } = await (await client(a).get('/api/boom?q=박영희')).json();
  const log = fs.readFileSync(path.join(a.home, 'log', 'error.log'), 'utf8');
  const entry = JSON.parse(log);
  assert.deepEqual(Object.keys(entry), ['at', 'number', 'name', 'code', 'stack']);
  assert.ok(error.includes(entry.number));
  assert.equal(entry.name, 'Error');
  assert.match(entry.stack, /^\s*at .*web\.test\.js/);
  assert.doesNotMatch(log, /김철수|박영희|boom/);
});

// 내려받기 길은 파일을 열기 전에 머리글부터 적는다
test('처리기가 머리글을 적은 뒤 실패해도 오류 답은 온전함', async t => {
  const missing = path.join(shared, '없는 파일.zip');
  const cases = [
    ['아는 오류', () => { throw new HttpError(404, 'X', '자료가 없습니다'); }, 404, /^자료가 없습니다$/],
    ['모르는 오류', () => fs.promises.open(missing), 500, /^문제가 생겼습니다\(번호 [0-9a-f]+\)$/],
  ];
  const names = r => [...r.headers.keys()].filter(n => n !== 'content-length' && n !== 'transfer-encoding').sort();
  for (const [name, fail, status, message] of cases) {
    for (const length of [3, 1000]) {
      const a = await start(t, { extraRoutes: [
        route('GET', '/api/plain', 'survey.view', fail),
        route('GET', '/api/file', 'survey.view', ({ res }) => {
          res.statusMessage = 'Partial';
          res.setHeader('Content-Length', length);
          res.setHeader('Content-Disposition', 'attachment; filename="x.zip"');
          res.setHeader('Content-Encoding', 'gzip');
          res.setHeader('Content-Security-Policy', "default-src 'self'");
          res.setHeader('Allow', 'GET');
          return fail();
        }),
      ] });
      const d = client(a);
      const plain = await d.get('/api/plain');
      await plain.text();
      const r = await d.get('/api/file');
      assert.equal(r.status, status, name);
      assert.equal(r.statusText, plain.statusText, name);
      assert.match((await r.json()).error, message);
      assert.deepEqual(names(r), names(plain), name); // 처리기가 적은 것은 남지 않음
      assert.equal(r.headers.get('content-security-policy'), CSP);
      assert.equal((await d.get('/api/state')).status, 200); // 이어지는 요청도 됨
    }
  }
});

test('기록 파일은 1MB쯤에서 갈아 끼우고, 못 적어도 멈추지 않음', t => {
  const home = tmpHome(t), file = path.join(home, 'log', 'error.log');
  const broken = new SyntaxError('김철수');
  const frames = '    at read (/a/b.js:1:2)\n    at new Promise (<anonymous>)\n    at async Promise.all (index 0)';
  broken.message += '\n    at 김철수:1:2';
  broken.stack = `SyntaxError: ${broken.message}\n${frames}`;
  logError(home, broken, 5);
  assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).stack, frames);
  fs.appendFileSync(file, 'x'.repeat(1024 * 1024));
  for (const e of ['글', null, undefined, Object.assign(new Error('x'), { code: 'E1', stack: undefined })]) {
    assert.match(logError(home, e, 6), /^[0-9a-f]{6}$/);
  }
  assert.deepEqual(fs.readdirSync(path.join(home, 'log')).sort(), ['error.log', 'error.log.1']);
  assert.equal(fs.readFileSync(file, 'utf8').trim().split('\n').length, 4);
  assert.match(logError(file, new Error('폴더가 아닌 자리'), 7), /^[0-9a-f]{6}$/);
});

test('JSON 몸: 객체만, 1MB까지', async () => {
  assert.deepEqual(JSON.parse((await rawPost(app, '/api/echo', {}, '{"가":1}')).text.split('\r\n\r\n')[1]), { body: { 가: 1 }, actor: 'local' });
  for (const bad of ['', '{', '[]', 'null', '1', '"글"', '{"a":1} x']) {
    assert.equal((await rawPost(app, '/api/echo', {}, bad)).status, 400, bad);
  }
  const { cookie, token } = await login(app);
  const post = body => fetch(`${app.origin}/api/echo`, {
    method: 'POST', body, duplex: 'half', headers: { cookie, origin: app.origin, 'x-shelf-token': token },
  });
  assert.equal((await post(Buffer.from([0x7b, 0x22, 0xff, 0x22, 0x3a, 0x31, 0x7d]))).status, 400); // UTF-8이 아님
  const sized = n => `{"a":"${'x'.repeat(n - 8)}"}`;
  assert.equal((await post(sized(1024 * 1024))).status, 200);
  assert.equal((await post(sized(1024 * 1024 + 1))).status, 413);
  const chunk = Buffer.alloc(64 * 1024, 'x'); // 길이를 말하지 않고 보내도 멈춘다
  assert.equal((await post(new ReadableStream({ start(s) { for (let i = 0; i < 40; i++) s.enqueue(chunk); s.close(); } }))).status, 413);
  assert.equal(statusOf(await raw(app, 'POST', '/api/echo', {
    headers: { cookie, origin: app.origin, 'x-shelf-token': token, 'content-length': 5e8 },
  })), 413);
});

test('raw 길은 손대지 않은 흐름을 받음', async () => {
  const r = await c.upload('1층 서고.json', Buffer.alloc(3 * 1024 * 1024), { keep: 1 });
  assert.deepEqual(await r.json(), { size: 3 * 1024 * 1024, name: '1층 서고.json', keep: '1', body: 'undefined' });
});

test('없는 길은 주소를 되풀이하지 않고 404', async () => {
  for (const p of ['/evil<script>', '/api/nothing', '/js/../../src/app.js', '/js/%2e%2e/main.js', '/ui/index.html', '//evil.test/', '/open/', '/api/surveys/', '/api/surveys/%', '/api/surveys/1/2']) {
    const { cookie } = await login(app);
    const text = await raw(app, 'GET', p, { headers: { cookie } });
    assert.equal(statusOf(text), 404, p);
    assert.doesNotMatch(text, /evil|nothing|main\.js|surveys/);
  }
  const r = await c.get('/api/surveys/%2F..?q=a%26b&q=c');
  assert.deepEqual(await r.json(), { id: '/..', q: 'a&b' });
});

test('다른 방법과 다른 모양의 요청', async () => {
  const { cookie, token } = await login(app);
  const headers = { cookie, origin: app.origin, 'x-shelf-token': token };
  for (const method of ['HEAD', 'OPTIONS', 'PUT', 'DELETE', 'PATCH', 'TRACE', 'PROPFIND']) {
    const text = await raw(app, method, '/', { headers });
    assert.equal(statusOf(text), 405, method);
    assert.match(text, /allow: GET, POST/i);
    assert.doesNotMatch(text, /access-control/i);
  }
  assert.equal(statusOf(await raw(app, 'POST', '/', { headers, body: '{}' })), 405);
  assert.equal(statusOf(await raw(app, 'GET', '/api/echo', { headers })), 405);
  for (const target of [app.origin + '/', 'http://evil.test/', '*']) {
    assert.equal(statusOf(await raw(app, 'GET', target, { headers })), 400, target);
  }
  assert.equal(await raw(app, 'CONNECT', '127.0.0.1:1', { headers }), ''); // 답 없이 끊음
  assert.equal(statusOf(await raw(app, 'GET', '/', { headers: { ...headers, connection: 'upgrade', upgrade: 'websocket' } })), 200);
});

test('머리글을 천천히 보내면 끊음', async t => {
  const server = createServer({ ...base, routes: [] });
  assert.ok(server.headersTimeout > 0 && server.headersTimeout <= 15000);
  server.headersTimeout = 50;
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  t.after(() => server.close());
  const socket = net.connect(server.address().port, '127.0.0.1', () => socket.write('GET / HTTP/1.1\r\n'));
  let got = '';
  socket.on('data', d => { got += d; });
  await new Promise(done => socket.on('close', done));
  assert.match(got, /^HTTP\/1\.1 408/);
});

test('세션: 다시 열면 이어 쓰고, 오래 안 쓴 것부터 버림', () => {
  const s = makeSessions();
  const ask = set => ({ headers: { cookie: `다른=1; ${set.split(';')[0]}; b` } });
  const first = s.open({ headers: {} }), second = s.open({ headers: {} });
  assert.match(first, /^shelf_admin=[0-9a-f]{64}; Path=\/; HttpOnly; SameSite=Strict$/);
  assert.notEqual(first, second);
  const { token } = s.authenticate(ask(first));
  assert.match(token, /^[0-9a-f]{64}$/);
  assert.equal(first.includes(token), false);
  assert.equal(s.open(ask(first)), first); // 떠 있는 창의 토큰이 죽지 않게
  for (let i = 0; i < 19; i++) s.open({ headers: {} });
  assert.equal(s.authenticate(ask(first)).token, token);
  assert.equal(s.authenticate(ask(second)), null);
  assert.equal(s.authenticate({ headers: {} }), null);
});

test('첫 화면: 안에 적은 스크립트와 모양이 없고 판 번호를 보임', async () => {
  const page = await c.get('/');
  assert.equal(page.headers.get('content-type'), 'text/html; charset=utf-8');
  const html = await page.text();
  assert.match(html, /서가조사 관리자/);
  assert.doesNotMatch(html, /<style|\sstyle=|\son\w+=|javascript:|<script(?![^>]*\ssrc=)/i);
  for (const [, url] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) assert.equal((await c.get(url)).status, 200, url);
  assert.equal((await c.get('/js/main.js')).headers.get('content-type'), 'text/javascript; charset=utf-8');
  assert.equal((await c.get('/app.css')).headers.get('content-type'), 'text/css; charset=utf-8');
  assert.deepEqual(await (await c.get('/api/about')).json(),
    { version: APP_VERSION, node: process.versions.node, sqlite: process.versions.sqlite, canWrite: true });
  const state = await (await c.get('/api/state')).json();
  assert.deepEqual(Object.keys(state), ['token', 'version']);
  assert.equal(state.version, APP_VERSION);
});

const listing = dir => fs.readdirSync(dir, { recursive: true }).sort()
  .map(n => { const s = fs.statSync(path.join(dir, n)); return [n, s.size, s.mtimeMs]; });

test('쓰기 시험은 켤 때 한 번. GET은 아무것도 바꾸지 않음', async t => {
  const a = await start(t), d = client(a);
  assert.deepEqual(fs.readdirSync(a.tmpDir), []);
  const was = listing(a.home);
  for (const p of ['/', '/api/state', '/api/about', '/app.css', '/없는길']) await d.get(p);
  assert.deepEqual(listing(a.home), was);
});

test('쓰기 시험이 실패하면 켜지되 그렇다고 보임', async t => {
  const home = tmpHome(t), was = openHome(home);
  was.release();
  fs.mkdirSync(path.join(was.tmpDir, 'write-test'));
  const a = await start(t, { home });
  assert.equal((await (await client(a).get('/api/about')).json()).canWrite, false);
});

// main.js를 따로 띄운다
function runMain(t, home, env = {}) {
  const child = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', require.resolve('../src/main')],
    { env: { ...process.env, SHELF_ADMIN_HOME: home, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(() => child.kill('SIGKILL'));
  let said = '';
  for (const s of [child.stdout, child.stderr]) s.setEncoding('utf8').on('data', d => { said += d; });
  const ended = new Promise(done => child.on('close', code => done({ code, said })));
  return { child, ended };
}
async function waitRun(home) {
  for (const until = now() + 10000; now() < until;) {
    const run = readRun(home);
    if (run) return { ...run, origin: `http://127.0.0.1:${run.port}` };
    await new Promise(done => setTimeout(done, 20));
  }
  throw new Error('run.json이 생기지 않음');
}

test('main: 켜고, 두 번째는 조용히 끝나고, 신호나 끝내기 요청으로 깨끗이 꺼짐', async t => {
  const home = tmpHome(t);
  for (const how of ['SIGTERM', 'SIGINT', 'stop']) {
    const one = runMain(t, home, { SHELF_ADMIN_TEST_SQLITE: '3.1.0' }); // SHELF_ADMIN_TEST가 없으면 무시
    const run = await waitRun(home);
    assert.equal(run.pid, one.child.pid);
    if (how === 'SIGTERM') {
      assert.deepEqual(await runMain(t, home).ended, { code: 0, said: '' });
      assert.equal(readStartError(home), null);
      assert.equal(readRun(home).key, run.key);
    }
    if (how === 'stop') assert.equal(await stop(run), 200);
    else one.child.kill(how);
    assert.deepEqual(await one.ended, { code: 0, said: '' });
    assert.equal(readRun(home), null);
    openHome(home).release();
  }
});

test('main: 시작하지 못하면 이유를 start-error.json에 적고 0이 아닌 값으로 끝남', async t => {
  const home = tmpHome(t), at = now();
  const old = await runMain(t, home, { SHELF_ADMIN_TEST: '1', SHELF_ADMIN_TEST_SQLITE: '3.50.4' }).ended;
  assert.notEqual(old.code, 0);
  const e = readStartError(home);
  assert.equal(e.code, 'OLD_SQLITE');
  assert.match(e.message, /3\.50\.4/);
  assert.ok(e.at >= at && e.at <= now());
  assert.equal(fs.existsSync(path.join(home, 'log')), false);

  fs.symlinkSync('current.json', path.join(home, 'current.json')); // 까닭을 모르는 오류
  assert.notEqual((await runMain(t, home).ended).code, 0);
  const odd = readStartError(home);
  assert.equal(odd.code, 'UNKNOWN');
  const [, number] = /^프로그램을 시작하지 못했습니다\(번호 ([0-9a-f]{6})\)\.$/.exec(odd.message);
  const log = JSON.parse(fs.readFileSync(path.join(home, 'log', 'error.log'), 'utf8'));
  assert.equal(log.number, number);
  assert.equal(log.code, 'ELOOP');

  const none = await runMain(t, '').ended; // 적을 자리도 모름
  assert.notEqual(none.code, 0);
  assert.match(none.said, /자료를 둘 폴더를 알 수 없습니다/);
  const file = path.join(home, '파일');
  fs.writeFileSync(file, '');
  assert.notEqual((await runMain(t, file).ended).code, 0); // 이유를 적지 못해도 끝난다
});
