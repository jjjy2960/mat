'use strict';
// HTTP와 문지기. 모든 요청이 handle()의 순서대로 검사를 지난다(설계 11.1)
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { verify, prove } = require('../ticket');
const { ACTS } = require('./authz');
const { same } = require('./session');

const MAX_JSON = 1024 * 1024;
const UI = path.join(__dirname, '..', '..', 'ui');

const HEADERS = {
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; "
    + "font-src 'self'; connect-src 'self'; frame-src 'self'; form-action 'self'; base-uri 'none'; "
    + "frame-ancestors 'none'; object-src 'none'; require-trusted-types-for 'script'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Cache-Control': 'no-store',
};

// 처리기가 "답은 내가 했다"고 알리는 값. 약속은 routes.js에 적었다
const SENT = Symbol('SENT');

// 할 일 이름 없이 여는 길은 이것뿐이다: /open, /launcher/stop, /launcher/ping, 그리고 아래 파일.
// 요청에 적힌 주소로 파일 경로를 만들지 않는다. 화면 파일을 더하면 여기에도 적는다
const FILES = [
  ['/', 'index.html', 'text/html; charset=utf-8'],
  ['/app.css', 'app.css', 'text/css; charset=utf-8'],
  ['/js/main.js', 'js/main.js', 'text/javascript; charset=utf-8'],
];

// 사람에게 보여도 되는 오류. 그 밖의 오류는 번호만 보인다
class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const notFound = () => new HttpError(404, 'NOT_FOUND', '없는 주소입니다.');
const noSession = () => new HttpError(401, 'NO_SESSION', '바탕화면 아이콘으로 여세요.');
const denied = () => new HttpError(403, 'DENIED', '받을 수 없는 요청입니다. 바탕화면 아이콘으로 다시 여세요.');

function checkRoute({ method, path: p, act }) {
  if (!ACTS.includes(act)) throw new Error(`할 일 이름이 없는 길입니다: ${method} ${p}`);
  if (method !== 'GET' && method !== 'POST') throw new Error(`길은 GET과 POST만 됩니다: ${method} ${p}`);
}

// '/api/surveys/:id'와 견준다. 맞으면 {id}, 아니면 null
function match(pattern, pathname) {
  const want = pattern.split('/'), have = pathname.split('/');
  if (want.length !== have.length) return null;
  const params = {};
  for (let i = 0; i < want.length; i++) {
    if (!want[i].startsWith(':')) {
      if (want[i] !== have[i]) return null;
      continue;
    }
    try {
      params[want[i].slice(1)] = decodeURIComponent(have[i]);
    } catch {
      return null;
    }
    if (!have[i]) return null;
  }
  return params;
}

function readBody(req) {
  return new Promise((done, fail) => {
    const tooBig = () => fail(new HttpError(413, 'TOO_BIG', '보낸 내용이 너무 큽니다.'));
    if (Number(req.headers['content-length']) > MAX_JSON) return tooBig();
    let size = 0;
    const chunks = [];
    req.on('data', chunk => { // 넘친 뒤에도 끝까지 흘려보내야 답이 전해진다
      size += chunk.length;
      if (size > MAX_JSON) tooBig();
      else chunks.push(chunk);
    });
    req.on('end', () => done(Buffer.concat(chunks)));
    req.on('error', () => fail(new HttpError(400, 'CUT', '요청이 중간에 끊겼습니다.')));
  });
}

async function readJson(req) {
  const bytes = await readBody(req);
  let value;
  try {
    value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch { /* 아래에서 거절 */ }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, 'BAD_JSON', '요청의 모양이 잘못되었습니다.');
  }
  return value;
}

// 모든 답에 붙는 머리글
function setCommon(res) {
  for (const [name, value] of Object.entries(HEADERS)) res.setHeader(name, value);
}

function sendJson(res, value) {
  const text = JSON.stringify(value);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(text);
}

// 요청으로 읽히지 않아 res가 없는 연결에 보내는 답
const BROKEN = { HPE_HEADER_OVERFLOW: 431, HPE_CHUNK_EXTENSIONS_OVERFLOW: 413, ERR_HTTP_REQUEST_TIMEOUT: 408 };
function brokenAnswer(code) {
  const status = BROKEN[code] ?? 400, text = '요청을 읽을 수 없습니다.';
  const headers = {
    ...HEADERS, 'Content-Type': 'text/plain; charset=utf-8', 'Content-Length': Buffer.byteLength(text), Connection: 'close',
  };
  return [`HTTP/1.1 ${status} ${http.STATUS_CODES[status]}`,
    ...Object.entries(headers).map(([name, value]) => `${name}: ${value}`), '', text].join('\r\n');
}

// 보던 이가 연결을 끊어서 난 오류. 프로그램의 잘못이 아니므로 기록하지 않는다
const cutOff = (socket, e) => socket.destroyed && ['ECONNRESET', 'ERR_STREAM_PREMATURE_CLOSE'].includes(e?.code);

// 돌려주는 서버의 end(기다릴 시간)로 닫는다.
// authenticate(req) → {actor, token} | null, openSession(req) → Set-Cookie 값, logError(e) → 번호.
// app은 처리기에 ctx.app으로 건넨다
function createServer({
  getOrigin, routes, authenticate, openSession, authorize, ticketKey, now, onStop, logError, app,
}) {
  routes.forEach(checkRoute);
  const files = new Map(FILES.map(([url, file, type]) => [url, { type, bytes: fs.readFileSync(path.join(UI, file)) }]));
  const used = new Map(); // 쓴 서명. 서명을 보는 세 길이 함께 쓴다
  const signed = text => verify(ticketKey, text, now(), used);

  // 이 길에서 되는 방법이 아니면 거절
  function only(req, res, ...methods) {
    if (methods.includes(req.method)) return;
    res.setHeader('Allow', methods.join(', '));
    throw new HttpError(405, 'BAD_METHOD', '이 주소에서 할 수 없는 요청입니다.');
  }

  function open(req, res, query) {
    if (!signed(query.get('k'))) throw noSession();
    res.setHeader('Set-Cookie', openSession(req));
    res.setHeader('Location', '/');
    res.statusCode = 303;
    res.end();
  }

  // 실행기만 부른다. 세션 대신 서명을 보고, 브라우저가 보낸 것(Origin이 있음)은 거절한다
  function checkLauncher(req) {
    if (req.headers.origin !== undefined || !signed(req.headers['x-shelf-launcher'])) throw denied();
  }

  // 떠 있는지 묻는 길. /open으로 물으면 볼 사람 없는 세션이 남는다.
  // 같은 번호를 쓰는 다른 프로그램과 가리도록 열쇠를 안다는 증거를 답한다
  function ping(req, res) {
    checkLauncher(req);
    sendJson(res, { ok: true, proof: prove(ticketKey, req.headers['x-shelf-launcher']) });
  }

  function stop(req, res) {
    checkLauncher(req);
    res.on('close', onStop); // 답을 다 보낸 뒤에 닫는다
    res.setHeader('Connection', 'close');
    sendJson(res, { ok: true });
  }

  function checkChange(req, token) {
    const site = req.headers['sec-fetch-site'];
    if (req.headers.origin !== getOrigin() || !same(req.headers['x-shelf-token'], token)
      || (site !== undefined && site !== 'same-origin')) throw denied();
  }

  function checkHost(req) {
    // Node는 Host가 둘이면 첫째만 보여 준다. 받은 그대로 세어 본다
    const hosts = req.rawHeaders.filter((name, i) => i % 2 === 0 && name.toLowerCase() === 'host');
    if (hosts.length !== 1 || req.headers.host !== new URL(getOrigin()).host) {
      throw new HttpError(421, 'BAD_HOST', '주소가 맞지 않습니다. 바탕화면 아이콘으로 여세요.');
    }
  }

  async function handle(req, res) {
    checkHost(req);
    // 'http://…/' 모양이나 '*'는 앞단 서버에 보내는 요청이다
    if (!req.url.startsWith('/')) throw new HttpError(400, 'BAD_TARGET', '요청의 모양이 잘못되었습니다.');
    only(req, res, 'GET', 'POST');

    const [pathname] = req.url.split('?', 1);
    const query = new URLSearchParams(req.url.slice(pathname.length));
    if (pathname === '/open') {
      only(req, res, 'GET');
      return open(req, res, query);
    }
    if (pathname === '/launcher/stop') {
      only(req, res, 'POST');
      return stop(req, res);
    }
    if (pathname === '/launcher/ping') {
      only(req, res, 'POST');
      return ping(req, res);
    }

    const session = authenticate(req);
    if (!session) throw noSession();
    if (req.method !== 'GET') checkChange(req, session.token);

    const file = files.get(pathname);
    if (file) {
      only(req, res, 'GET');
      res.setHeader('Content-Type', file.type);
      return res.end(file.bytes);
    }

    const found = routes.map(route => ({ route, params: match(route.path, pathname) })).filter(f => f.params);
    if (!found.length) throw notFound();
    only(req, res, ...found.map(f => f.route.method));
    const { route, params } = found.find(f => f.route.method === req.method);

    const { actor, token } = session;
    const ctx = { app, actor, token, params, query, body: undefined, req, res };
    // 어느 조사의 일인지 몸에 적힌 길도 있어 허락보다 먼저 읽는다
    if (req.method !== 'GET' && !route.raw) ctx.body = await readJson(req);
    const target = route.target ? await route.target(ctx) ?? null : undefined;
    if (!authorize(actor, route.act, target)) throw new HttpError(403, 'NOT_ALLOWED', '이 일을 할 권한이 없습니다.');

    const value = await route.handler(ctx);
    if (value === SENT) return;
    if (value === undefined || value === null) throw new Error('처리기가 값도 SENT도 돌려주지 않았습니다');
    sendJson(res, value);
  }

  // 새어 나간 오류 하나에 서버가 꺼지므로, 오류 답을 만들다 또 실패해도 여기서 끝낸다
  function refuse(req, res, e, socket) {
    try {
      if (cutOff(socket, e)) return res.destroy();
      fail(req, res, e);
    } catch (worse) {
      try {
        fail(req, res, worse);
      } catch {
        res.destroy();
      }
    }
  }

  function fail(req, res, e) {
    const known = e instanceof HttpError;
    const message = known ? e.message : `문제가 생겼습니다(번호 ${logError(e)})`;
    if (res.headersSent) return res.destroy(); // 보내던 답이 온전한 것처럼 끝나지 않게 끊는다
    // 처리기가 적어 둔 머리글(길이, 파일 이름, 압축)이 남으면 오류 글을 읽을 수 없다
    const status = known ? e.status : 500;
    for (const name of res.getHeaderNames()) {
      if (status !== 405 || name !== 'allow') res.removeHeader(name);
    }
    setCommon(res);
    res.statusCode = status;
    res.statusMessage = undefined;
    if (req.url.startsWith('/api/')) return sendJson(res, { error: message, code: known ? e.code : 'ERROR' });
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end(message);
  }

  const sockets = new Set();
  const running = new Set(); // 하고 있는 일. 처리기가 끝나고 답도 다 나가야 빠진다
  let closing = false, whenDone;

  function serve(req, res, work) {
    const { socket } = req; // 끊기면 req에서는 사라진다
    const job = { socket, res };
    running.add(job);
    const sent = new Promise(done => {
      job.gone = done;
      res.on('close', done);
    });
    setCommon(res);
    const worked = work(req, res).catch(e => refuse(req, res, e, socket));
    Promise.all([worked, sent]).then(() => {
      running.delete(job);
      if (closing) dropIdle();
    });
  }

  function dropIdle() {
    const busy = new Set([...running].map(job => job.socket));
    for (const socket of sockets) if (!busy.has(socket)) socket.destroySoon();
    if (!running.size) whenDone();
  }

  // 새 요청은 곧바로 거절하고 하던 일은 기다린다. limit(ms) 안에 다 끝났으면 true
  async function end(limit) {
    closing = true;
    const closed = new Promise(done => server.close(done));
    const finished = new Promise(done => { whenDone = done; });
    dropIdle();
    let timer;
    const late = new Promise(done => { timer = setTimeout(done, limit, false); });
    const ok = await Promise.race([Promise.all([closed, finished]).then(() => true), late]);
    clearTimeout(timer);
    server.closeAllConnections();
    return ok;
  }

  const server = http.createServer({
    requireHostHeader: false, // 빠진 Host도 위에서 같은 머리글로 거절한다
    headersTimeout: 10000,
    connectionsCheckingInterval: 1000,
  }, (req, res) => serve(req, res, async () => {
    if (closing) throw new HttpError(503, 'CLOSING', '프로그램을 끝내는 중입니다.');
    await handle(req, res);
  }));
  server.on('connection', socket => {
    sockets.add(socket);
    socket.on('close', () => {
      sockets.delete(socket);
      for (const job of running) if (job.socket === socket) job.gone();
    });
  });
  // 아래 둘은 듣지 않으면 Node가 머리글 없이 스스로 답한다
  server.on('checkExpectation', (req, res) => serve(req, res, async () => {
    checkHost(req);
    throw new HttpError(417, 'BAD_EXPECT', '받을 수 없는 요청입니다.');
  }));
  server.on('clientError', (e, socket) => {
    const answering = [...running].some(job => job.socket === socket && job.res.headersSent);
    if (e.code === 'ECONNRESET' || !socket.writable || answering) return socket.destroy();
    socket.write(brokenAnswer(e.code));
    socket.destroySoon();
  });
  return Object.assign(server, { end });
}

module.exports = { createServer, HttpError, SENT };
