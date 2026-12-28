'use strict';
// 바탕화면 아이콘이 부르는 실행기. 서버가 없으면 띄우고 브라우저로 연 뒤 끝난다(설계 12.2)
//   (없음)         열기
//   --no-open      서버만 띄움
//   --foreground   서버를 이 창에서 돌림. 숨겨서 띄우는 것이 막힌 PC용
//   --stop         끝내기. 60초 안에 꺼지면(꺼져 있으면) 종료 코드 0, 꺼지지 않으면 3.
//                  그 밖의 코드는 켜져 있는지 알 수 없다는 뜻이다(파일이 빠졌거나 잠금 파일을 읽지 못함)
//   --pause        끝날 때 Enter를 기다림(글을 읽을 수 있게)
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');

// 파일이 빠졌으면(압축을 덜 풀었거나 백신이 지움) 아래 main이 말한다
let home, ticket, broken = null;
try {
  home = require('../src/home');
  ticket = require('../src/ticket');
} catch (e) {
  broken = e;
}

const MAIN = path.join(__dirname, '..', 'src', 'main.js');
const COMMANDS = ['--no-open', '--foreground', '--stop', '--pause'];
const START_WAIT = 60000, STOP_WAIT = 60000;
const POLL = 200;
const ANSWER_WAIT = 3000; // 바쁜 서버가 답할 시간
const AGAIN = 2000; // 띄운 것이 LOCKED로 끝났을 때 다시 띄우기까지

// 흐른 시간. PC 시계(Date.now)는 기다리는 동안 바뀔 수 있어 한도를 재는 데 쓰지 않는다
const elapsed = () => performance.now();

const sleep = ms => new Promise(done => setTimeout(done, ms));

// 글을 적을 창이 없으면 Windows에서는 console.log가 던진다. 그래도 하던 일은 해야 한다
function print(text) {
  try {
    console.log(text);
  } catch { /* 알림 파일로도 말한다 */ }
}

// 사람에게 그대로 보일 이유
class LaunchError extends Error {}

const codeOf = e => String(e?.code ?? e?.name ?? '모름');

// 읽지 못하면(서버가 막 바꾸는 중) null. 다음 번에 다시 본다
function tryRead(read, dir) {
  try {
    return read(dir);
  } catch {
    return null;
  }
}

// run.json에 적힌 서버에게 서명해서 묻는다. 200이고 JSON이면 보낸 서명과 답, 아니면 null.
// 답은 남의 것일 수 있으므로 보낸 서명과 섞지 않는다
async function ask(run, action, now) {
  let signature;
  const request = new Promise((done, fail) => {
    signature = ticket.sign(run.key, now());
    const req = http.request({
      host: '127.0.0.1', port: run.port, method: 'POST', path: `/launcher/${action}`, agent: false,
      headers: { 'x-shelf-launcher': signature, 'content-length': 0 }, signal: AbortSignal.timeout(ANSWER_WAIT),
    }, res => {
      let text = '';
      res.setEncoding('utf8').on('error', fail).on('data', d => {
        text += d;
        if (text.length > 10000) req.destroy(new Error('이 프로그램의 답이 아님'));
      }).on('end', () => done({ status: res.statusCode, text }));
    });
    // 답도 오류도 없이 닫히기도 한다(101로 답하는 프로그램)
    req.on('error', fail).on('close', () => fail(new Error('답이 없음'))).end();
  });
  try {
    const { status, text } = await request;
    return status === 200 ? { signature, answer: JSON.parse(text) } : null;
  } catch {
    return null;
  }
}

// 살아 있고, 정말로 이 열쇠를 아는 서버인가. 다른 프로그램이 같은 번호를 쓸 수 있다.
// 증거는 이번에 보낸 서명에 대한 것이어야 한다. 서명을 되돌려 준 것이나 전에 받은 것은 증거가 아니다
async function isOurs(run, now) {
  const heard = await ask(run, 'ping', now);
  return heard !== null && heard.answer?.proof === ticket.prove(run.key, heard.signature);
}

// 서버를 띄운다. ended는 끝난 뒤에 채워진다: {at, code} 또는 {at, error}. at은 흐른 시간
function startServer({ dir, start, clock, foreground }) {
  const server = { pid: undefined, ended: null };
  server.over = new Promise(done => {
    const end = how => {
      server.ended ??= { at: clock(), ...how };
      done(server.ended);
    };
    const options = foreground ? { stdio: 'inherit' } : { detached: true, windowsHide: true, stdio: 'ignore' };
    try {
      const child = start(process.execPath, ['--disable-warning=ExperimentalWarning', MAIN], {
        ...options, cwd: dir, env: { ...process.env, SHELF_ADMIN_HOME: dir }, // Windows의 서버는 이 값을 보지 않는다
      });
      child.on('error', error => end({ error }));
      child.on('exit', (code, signal) => end({ code: code ?? signal }));
      if (!foreground) child.unref();
      server.child = child;
      server.pid = child.pid;
    } catch (error) {
      end({ error }); // Windows는 막힌 프로그램을 던져서 알린다
    }
  });
  return server;
}

// 띄운 서버가 끝나 버린 까닭. LOCKED로 조용히 끝났고 남의 실패도 없으면 null
function whyEnded(dir, { error, code }, began) {
  if (error) {
    return new LaunchError(`이 PC가 프로그램(node.exe)의 실행을 막았거나 파일이 없습니다(${codeOf(error)}). `
      + '백신이나 기관의 실행 제한 때문일 수 있습니다.');
  }
  const said = tryRead(d => home.patient(() => home.readStartError(d)), dir);
  if (said?.at >= began) return new LaunchError(said.message);
  if (code === 0) return null;
  return new LaunchError(`프로그램이 켜지자마자 꺼졌습니다(종료 번호 ${code}).`);
}

async function bringUp({
  home: dir, spawn: start = spawn, now = Date.now, clock = elapsed, wait = sleep, say = () => {}, foreground = false,
}) {
  const began = now(), until = clock() + START_WAIT;
  let server = null;
  for (;;) {
    const run = tryRead(home.readRun, dir);
    if (run && await isOurs(run, now)) return { run, server };
    if (server?.ended) {
      const why = whyEnded(dir, server.ended, began);
      if (why) throw why;
    }
    if (clock() >= until) {
      throw new LaunchError('60초가 지나도 프로그램이 켜지지 않았습니다. PC를 다시 켠 뒤 열어 주세요.');
    }
    if (!server) say('시작하는 중입니다. 잠시 기다려 주세요.');
    if (!server || (server.ended && clock() - server.ended.at >= AGAIN)) server = startServer({ dir, start, clock, foreground });
    await wait(POLL);
  }
}

// 떠 있는 서버를 찾거나 띄운다
async function ensureServer(options) {
  const { run: { port, key } } = await bringUp(options);
  return { port, key };
}

// 끝내 달라고 하고 잠금이 풀릴 때까지 기다린다. 60초 안에 꺼졌으면(꺼져 있었으면) true
async function stopServer({ home: dir, now = Date.now, clock = elapsed, wait = sleep, limit = STOP_WAIT }) {
  const until = clock() + limit;
  let asked = null;
  while (home.isRunning(dir)) {
    if (clock() >= until) return false;
    const run = tryRead(home.readRun, dir);
    if (run && run.key !== asked && await ask(run, 'stop', now)) asked = run.key;
    await wait(POLL);
  }
  return true;
}

// installer/common.nsh의 FindBrowser와 같은 경로를 같은 차례로 본다. 레지스트리는 보지 않는다
function findBrowser(env, exists) {
  const x86 = env['ProgramFiles(x86)'], x64 = env.ProgramW6432 ?? env.ProgramFiles, own = env.LOCALAPPDATA;
  const edge = ['Microsoft', 'Edge', 'Application', 'msedge.exe'], chrome = ['Google', 'Chrome', 'Application', 'chrome.exe'];
  for (const [kind, folder, rest] of [
    ['edge', x86, edge], ['edge', x64, edge], ['chrome', x64, chrome], ['chrome', x86, chrome], ['chrome', own, chrome],
  ]) {
    const exe = folder && path.win32.join(folder, ...rest);
    if (exe && exists(exe)) return { exe, kind };
  }
  return null;
}

// 브라우저는 켜졌는지만 보고, cmd는 끝까지 본다. 창을 숨기는 옵션을 주면 브라우저 창도 숨는다
function launch(start, exe, args, options, untilExit = false) {
  return new Promise((done, fail) => {
    const child = start(exe, args, { ...options, stdio: 'ignore', detached: !untilExit });
    child.on('error', fail);
    if (untilExit) child.on('exit', code => (code ? fail(new Error(`종료 번호 ${code}`)) : done()));
    else child.on('spawn', () => { child.unref(); done(); });
  });
}

// 찾은 브라우저로 열고, 없거나 막혔으면 기본 브라우저로 연다.
// target은 주소이거나 cwd 안의 파일 이름이다. 사용자 이름이 든 경로를 cmd에 넘기지 않는다
async function show({ env, start, exists, cwd, args, target }) {
  const browser = findBrowser(env, exists);
  if (browser) {
    try {
      return await launch(start, browser.exe, args, { cwd });
    } catch { /* 아래에서 다시 */ }
  }
  await launch(start, env.ComSpec || 'cmd.exe', ['/c', 'start', '', target], { cwd }, true);
}

async function openPage(url, { env, platform, home: dir, start = spawn, exists = fs.existsSync }) {
  if (platform !== 'win32') return print(`열기 ${url}`); // 개발과 시험용
  const args = [`--app=${url}`, `--user-data-dir=${path.win32.join(dir, 'browser')}`, '--no-first-run', '--no-default-browser-check'];
  try {
    await show({ env, start, exists, cwd: dir, args, target: url });
  } catch (e) {
    throw new LaunchError(`브라우저를 열지 못했습니다(${codeOf(e)}). Microsoft Edge가 열리는지 확인해 주세요.`);
  }
}

const HEADING = '서가조사 관리자를 열지 못했습니다';
const NOTICE = 'shelf-admin-notice.html';

function noticePage(text) {
  const safe = value => value.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${HEADING}</title>
<style>body { max-width: 640px; margin: 40px auto; padding: 0 16px; font: 16px/1.7 "Malgun Gothic", sans-serif; } .why { white-space: pre-wrap; font-weight: bold; }</style>
</head>
<body>
<h1>${HEADING}</h1>
<p class="why">${safe(text)}</p>
<p>이 화면을 사진으로 찍거나 위의 글을 그대로 적어 보내 주세요.</p>
<p>탐색기 주소창에 <code>%LOCALAPPDATA%\\ShelfAdmin\\log</code> 를 넣고 Enter를 누르세요. error.log 파일이 있으면 함께 보내 주세요. 그 안에는 조사 제목이나 사람 이름이 없습니다.</p>
<p>Windows ${safe(os.release())}</p>
</body>
</html>
`;
}

// 사람에게 알린다. 창에 적고, Windows에서는 HTML 파일로도 연다(회사 PC에서 막힐 수 있는 mshta나 PowerShell은 쓰지 않는다).
// 알림 창까지 열었으면 true
async function notify(text, {
  env, platform, start = spawn, exists = fs.existsSync, dirs = [os.tmpdir()], say = print,
}) {
  say(`${HEADING}.\n${text}`);
  if (platform !== 'win32') return true;
  for (const cwd of dirs) {
    const file = path.join(cwd, NOTICE);
    try {
      fs.writeFileSync(file, noticePage(text));
      await show({ env, start, exists, cwd, args: [pathToFileURL(file).href], target: NOTICE });
      return true;
    } catch { /* 다음 자리에 */ }
  }
  return false;
}

function hasKeyboard() {
  try {
    return process.stdin.isTTY;
  } catch {
    return false;
  }
}

function waitEnter() {
  if (!hasKeyboard()) return undefined;
  print('이 창을 닫으려면 Enter를 누르세요.');
  return new Promise(done => process.stdin.once('data', () => {
    process.stdin.pause();
    done();
  }));
}

function reason(e, dir) {
  if (e instanceof LaunchError || e instanceof home.HomeError) return e.message;
  const number = dir ? `, 번호 ${home.logError(dir, e, Date.now())}` : '';
  return `뜻밖의 문제가 생겼습니다(${codeOf(e)}${number}).`;
}

async function stop(env) {
  print('프로그램을 끝내는 중입니다. 잠시 기다려 주세요.');
  const limit = Number(home.testSetting(env, 'STOP_WAIT') ?? STOP_WAIT);
  if (await stopServer({ home: home.defaultHome(env, process.platform), limit })) {
    print('프로그램이 꺼졌습니다.');
    return 0;
  }
  print('프로그램을 끝내지 못했습니다. PC를 다시 켠 뒤 해 주세요.');
  return 3;
}

// 창이 닫히거나 Ctrl+C를 누르면 서버도 같은 신호를 받아 스스로 닫는다. 그때까지 기다린다
async function stay(server) {
  print('이 창을 닫으면 프로그램이 꺼집니다.');
  for (const signal of ['SIGINT', 'SIGHUP', 'SIGBREAK']) process.on(signal, () => {});
  process.on('SIGTERM', () => server.child.kill('SIGTERM'));
  const { code } = await server.over;
  if (code !== 0) throw new LaunchError(`프로그램이 뜻밖에 꺼졌습니다(종료 번호 ${code}). 다시 열어 주세요.`);
}

async function open(env, dir, { foreground, page }) {
  const { platform } = process;
  home.checkPlace(dir, env);
  fs.mkdirSync(dir, { recursive: true });
  const { run, server } = await bringUp({ home: dir, say: print, foreground });
  const mine = foreground && server?.pid === run.pid; // 이 창에서 도는 서버
  if (page) {
    const url = `http://127.0.0.1:${run.port}/open?k=${ticket.sign(run.key, Date.now())}`;
    try {
      await openPage(url, { env, platform: home.testSetting(env, 'PLATFORM') ?? platform, home: dir });
    } catch (e) {
      if (!mine) throw e;
      await notify(reason(e, dir), { env, platform }); // 창을 끝내면 서버도 꺼진다
    }
  }
  if (mine) return stay(server);
  if (foreground) print(`이미 켜져 있습니다.${page ? ' 켜져 있던 화면을 열었습니다.' : ''}`);
}

async function main(argv, env) {
  const has = name => argv.includes(name);
  let dir;
  try {
    if (broken) throw broken;
    const odd = argv.find(a => !COMMANDS.includes(a));
    if (odd) throw new LaunchError('실행기가 모르는 명령입니다. 바탕화면 아이콘으로 열어 주세요.');
    if (has('--stop')) return await stop(env);
    dir = home.defaultHome(env, process.platform);
    await open(env, dir, { foreground: has('--foreground'), page: !has('--no-open') });
    return 0;
  } catch (e) {
    const why = broken
      ? `프로그램 파일이 빠져 있습니다(${codeOf(e)}). 다시 설치하거나 압축을 모두 푼 뒤 열어 주세요.`
      : reason(e, dir);
    if (has('--stop')) print(why);
    else if (!await notify(why, { env, platform: env.SHELF_ADMIN_TEST === '1' ? 'test' : process.platform })) await waitEnter();
    return 1;
  } finally {
    if (has('--pause')) await waitEnter();
  }
}

if (require.main === module) main(process.argv.slice(2), process.env).then(code => { process.exitCode = code; });

module.exports = { ensureServer, stopServer, findBrowser, openPage, notify };
