'use strict';
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { sign } = require('../src/ticket');

const NO_DATA = '규칙 묶음을 먼저 만드세요: npm run admin:rules -- <v174 HTML 경로>';
const RULES = path.join(__dirname, '..', 'rules');
const FIXTURES = path.join(__dirname, 'fixtures');
const BIG = path.join(__dirname, 'corpus', 'big');

// 자료 폴더가 dir 안인 프로세스를 모두 죽인다. 떼어 놓고 띄운 서버는 시험이 멈춰도 남기 때문이다.
// run.json을 아직 쓰지 않은 서버도 있으므로 환경 변수로 찾는다. 더 없을 때까지 다시 본다
function killServers(dir) {
  if (process.platform !== 'linux') return;
  const mark = `\0SHELF_ADMIN_HOME=${dir}`;
  const uses = pid => {
    try {
      return `\0${fs.readFileSync(`/proc/${pid}/environ`, 'utf8')}`.includes(mark);
    } catch {
      return false; // 그 사이 끝났다
    }
  };
  for (const end = performance.now() + 5000; performance.now() < end;) {
    const left = fs.readdirSync('/proc').filter(pid => /^\d+$/.test(pid) && Number(pid) !== process.pid && uses(pid));
    if (!left.length) return;
    for (const pid of left) {
      try { process.kill(pid, 'SIGKILL'); } catch { /* 이미 끝남 */ }
    }
  }
}

// 시험이 끝나면 지워지는 빈 폴더. 정리는 적은 차례대로 돌므로 서버를 죽이는 일도 여기서 한다
function tmpHome(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shelf-admin-'));
  t.after(() => {
    killServers(dir);
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
  });
  return dir;
}

// 될 때까지 기다린다. 10초 안에 안 되면 실패한다
async function until(check, detail = () => check.toString()) {
  for (const end = performance.now() + 10000; !await check();) {
    if (performance.now() >= end) throw new Error(`10초를 기다려도 되지 않음: ${detail()}`);
    await new Promise(done => setTimeout(done, 20));
  }
}

// 자료가 없으면 건너뛰지 않고 실패한다
function must(read) {
  try {
    return read();
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
    throw new Error(NO_DATA);
  }
}

// 조사 프로그램에서 뽑은 규칙 묶음 {code: {agg, merge}, meta}
function loadRules(dir = RULES) {
  const [js, meta] = ['v174.js', 'v174.meta.json'].map(name => path.join(dir, name));
  must(() => fs.accessSync(js));
  return { code: require(js), meta: JSON.parse(must(() => fs.readFileSync(meta, 'utf8'))) };
}

// 앞 글자로 하나를 고른다. 확장자를 뺀 이름이 똑같으면 그것이 먼저다
function pick(dir, prefix) {
  const names = must(() => fs.readdirSync(dir)).filter(n => n.startsWith(prefix));
  const exact = names.filter(n => path.parse(n).name === prefix);
  const found = exact.length ? exact : names;
  if (!found.length) throw new Error(NO_DATA);
  if (found.length > 1) throw new Error(`시험 자료 이름이 겹칩니다: ${prefix} → ${found.join(', ')}`);
  return found[0];
}

function load(file) {
  return { path: file, name: path.basename(file), buf: must(() => fs.readFileSync(file)) };
}

// fx('A/08'): 폴더와 파일 이름의 앞 글자
function fx(key) {
  const [d, f] = key.split('/');
  const folder = pick(FIXTURES, d);
  const file = load(path.join(FIXTURES, folder, pick(path.join(FIXTURES, folder), f)));
  const list = JSON.parse(must(() => fs.readFileSync(path.join(FIXTURES, '목록.json'), 'utf8')));
  const entry = list.find(x => x.file === `${folder}/${file.name}`);
  return {
    ...file,
    // 조사 프로그램이 붙인 원래 이름. 모르면 이 값을 쓰는 시험만 실패한다
    get orig() {
      if (!entry?.orig) throw new Error(`목록.json에 원래 이름이 없습니다: ${folder}/${file.name}`);
      return entry.orig;
    },
  };
}

// big('대장' | '목록')
function big(kind) {
  return load(path.join(BIG, pick(BIG, kind)));
}

// 소켓으로 글자 그대로 보내고 받은 글 전부를 돌려준다. PORT는 실제 번호로 바뀐다.
// host: null이면 빼고, 배열이면 여러 줄
function raw(app, method, target, { host = '127.0.0.1:PORT', headers = {}, body = '' } = {}) {
  const { port } = new URL(app.origin);
  const lines = [`${method} ${target} HTTP/1.1`];
  const add = (name, value) => [value].flat().forEach(v => v !== null && lines.push(`${name}: ${v}`));
  add('Host', host);
  add('Connection', 'close');
  if (body) add('Content-Length', Buffer.byteLength(body));
  for (const [name, value] of Object.entries(headers)) add(name, value);
  return new Promise((done, fail) => {
    let got = '';
    const socket = net.connect(port, '127.0.0.1');
    socket.setEncoding('utf8').setTimeout(10000, () => socket.destroy(new Error('답이 없음')));
    socket.on('data', d => { got += d; }).on('error', fail).on('close', () => done(got));
    socket.write(`${lines.join('\r\n').replaceAll('PORT', port)}\r\n\r\n${body}`);
  });
}

// 실행기처럼 열쇠로 세션을 얻는다
async function login(app) {
  const open = await fetch(`${app.origin}/open?k=${sign(app.key, app.now())}`, { redirect: 'manual' });
  const cookie = open.headers.get('set-cookie').split(';')[0];
  const { token } = await (await fetch(`${app.origin}/api/state`, { headers: { cookie } })).json();
  return { cookie, token };
}

// 화면처럼 요청한다. 세션은 처음 쓸 때 한 번 얻는다
function client(app) {
  let session;
  const ask = async (target, options = {}) => {
    const { cookie, token } = await (session ??= login(app));
    const change = options.method ? { origin: app.origin, 'x-shelf-token': token } : {};
    return fetch(app.origin + target, { redirect: 'manual', ...options, headers: { cookie, ...change, ...options.headers } });
  };
  return {
    get: target => ask(target),
    post: (target, json = {}) => ask(target, {
      method: 'POST', body: JSON.stringify(json), headers: { 'content-type': 'application/json' },
    }),
    upload: (name, buf, query = {}) => ask(`/api/import?${new URLSearchParams(query)}`, {
      method: 'POST', body: buf, headers: { 'x-file-name': encodeURIComponent(name) },
    }),
  };
}

module.exports = { tmpHome, until, loadRules, fx, big, raw, login, client };
