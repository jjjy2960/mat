'use strict';
// 자료 폴더 정하기, 안전 검사, 잠금, current.json, run.json, start-error.json, log/
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const { MIN_SQLITE } = require('./constants');

class HomeError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'HomeError';
    this.code = code;
  }
}

// 잠금 연결은 여기에 붙잡아 둔다. 지역 변수에만 두면 메모리 정리 때 잠금이 풀린다(설계 10.3)
const locks = new Map();

// 시험에서만 쓰는 값. SHELF_ADMIN_TEST=1이 아니면 없는 것으로 본다
const testSetting = (env, name) => (env.SHELF_ADMIN_TEST === '1' ? env[`SHELF_ADMIN_TEST_${name}`] : undefined);

function defaultHome(env, platform) {
  if (platform === 'win32') {
    if (env.LOCALAPPDATA) return path.win32.join(env.LOCALAPPDATA, 'ShelfAdmin');
  } else if (env.SHELF_ADMIN_HOME) {
    return env.SHELF_ADMIN_HOME;
  }
  throw new HomeError('NO_HOME', '자료를 둘 폴더를 알 수 없습니다.');
}

function checkSqlite(version) {
  const have = String(version).split('.').map(Number);
  const need = MIN_SQLITE.split('.').map(Number);
  const i = need.findIndex((n, k) => have[k] !== n);
  if (i !== -1 && !(have[i] > need[i])) {
    throw new HomeError('OLD_SQLITE',
      `SQLite ${version}은 오래되어 시작할 수 없습니다. ${MIN_SQLITE} 이상이 필요합니다.`);
  }
}

// Windows 모양의 경로(//서버/공유도)는 어느 운영체제에서든 Windows 규칙으로 다룬다
const pathFor = p => (/^[A-Za-z]:|\\|^\/\/[^/]/.test(p) ? path.win32 : path.posix);

// 견주기 위한 모양: 소문자, 구분자는 /, 끝 구분자 없음
function plain(p) {
  return pathFor(p).normalize(p).replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
}

const inside = (parent, child) => child === parent || child.startsWith(parent + '/');

function overlap(a, b) {
  const x = plain(a), y = plain(b);
  return inside(x, y) || inside(y, x);
}

// 아직 없는 폴더는 가장 가까운 윗폴더의 실제 자리에서 따진다
function realPlace(dir, realpath) {
  const p = pathFor(dir);
  const rest = [];
  for (let cur = dir; ;) {
    try {
      return p.join(realpath(cur), ...rest);
    } catch (e) {
      if (e.code !== 'ENOENT') throw e;
      const parent = p.dirname(cur);
      if (parent === cur) return dir;
      rest.unshift(p.basename(cur));
      cur = parent;
    }
  }
}

function checkPlace(dir, env, realpath = fs.realpathSync.native) {
  const real = realPlace(dir, realpath);
  if (plain(real).startsWith('//')) {
    throw new HomeError('NETWORK', '자료 폴더가 네트워크 자리에 있습니다. 이 PC의 디스크에 있어야 합니다.');
  }
  const inOneDrive = folder => {
    let place;
    try {
      place = realPlace(folder, realpath);
    } catch {
      // OneDrive가 끊겼거나 읽을 수 없어도 시작은 해야 한다. 적힌 글자로 견준다
      return [real, dir].some(p => inside(plain(folder), plain(p)));
    }
    return inside(plain(place), plain(real));
  };
  for (const name of ['OneDrive', 'OneDriveCommercial', 'OneDriveConsumer']) {
    if (env[name] && inOneDrive(env[name])) {
      throw new HomeError('ONEDRIVE', '자료 폴더가 OneDrive 안에 있습니다. OneDrive 밖에 있어야 합니다.');
    }
  }
}

// Windows에서는 다른 프로그램이 읽는 동안 이름을 바꾸거나 지울 수 없다. 1초까지 다시 해 본다
function patient(work) {
  for (let left = 20; ; left--) {
    try {
      return work();
    } catch (e) {
      if (!left || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    }
  }
}

const replace = (from, to) => patient(() => fs.renameSync(from, to));
const remove = file => patient(() => fs.rmSync(file, { force: true }));

// 남아도 해가 없는 임시 파일. 못 지워도 하던 일을 막지 않는다
function dropTmp(file) {
  try {
    fs.rmSync(file, { force: true });
  } catch { /* 다음에 켤 때 다시 치운다 */ }
}

// 임시 파일 → fsync → 이름 바꾸기. 쓰다가 꺼져도 옛 내용이 남는다
function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  try {
    const fd = fs.openSync(tmp, 'w');
    try {
      fs.writeFileSync(fd, JSON.stringify(value));
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    replace(tmp, file);
  } catch (e) {
    dropTmp(tmp);
    throw e;
  }
}

// 깨졌으면 null
function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// 없거나 깨졌으면 null
function readJson(file) {
  try {
    return parseJson(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
}

const currentFile = home => path.join(home, 'current.json');
const prevFile = home => path.join(home, 'current.json.prev');
const runFile = home => path.join(home, 'run.json');
const errorFile = home => path.join(home, 'start-error.json');

// 위의 네 파일을 쓰다가 꺼져서 남은 것
const TMP = /^(current\.json|current\.json\.prev|run\.json|start-error\.json)\.\d+\.tmp$/;

const isName = name => typeof name === 'string' && /^data-\d{4,}$/.test(name);

function checkName(name) {
  if (!isName(name)) {
    throw new HomeError('BAD_CURRENT', '지금 쓰는 자료 폴더를 적은 current.json이 잘못되었습니다.');
  }
  return name;
}

const FIRST = 'data-0001';

// 폴더를 먼저 만들고 current.json을 쓴다. 그 사이에 꺼져도 다음에 그대로 열린다.
// 쓰던 흔적이 있으면 처음이 아니다. 새로 시작하면 옛 자료나 빈 자료가 정상처럼 열린다
function startFirst(home) {
  if (fs.readdirSync(home).some(n => n === 'current.json.prev' || (isName(n) && n !== FIRST))) {
    throw new HomeError('BAD_CURRENT', '지금 쓰는 자료 폴더를 적은 current.json이 없어졌습니다.');
  }
  fs.mkdirSync(path.join(home, FIRST), { recursive: true });
  writeJson(currentFile(home), { data: FIRST });
  return FIRST;
}

// current.json이 아예 없을 때만 처음으로 본다. 깨졌거나 읽지 못하면 멈춘다
function currentData(home) {
  let text;
  try {
    text = fs.readFileSync(currentFile(home), 'utf8');
  } catch (e) {
    if (e.code === 'ENOENT') return startFirst(home);
    throw e;
  }
  return checkName(parseJson(text)?.data);
}

function lock(home) {
  const file = path.join(home, 'instance.lock.db');
  // 잠깐 기다리게 한다. 기다리지 않으면 같은 순간에 켠 둘이 서로를 막아 둘 다 LOCKED가 된다
  const db = new DatabaseSync(file, { timeout: 300 });
  try {
    db.exec('BEGIN EXCLUSIVE');
  } catch (e) {
    db.close();
    const why = e.errcode & 0xff;
    if (why === 5) throw new HomeError('LOCKED', '이미 실행 중입니다.'); // SQLITE_BUSY
    if (why === 11 || why === 26) { // SQLITE_CORRUPT, SQLITE_NOTADB
      throw new HomeError('BAD_LOCK', '두 번 켜지지 않게 막는 파일(instance.lock.db)이 깨져 있습니다. '
        + '이 파일에는 조사 자료가 없습니다. 파일을 직접 지우지 말고 이 글을 그대로 보내 주세요.');
    }
    throw e;
  }
  locks.set(file, db);
  return () => {
    if (locks.get(file) !== db) return;
    locks.delete(file);
    db.close();
  };
}

// 서버가 떠 있는지. 폴더도 파일도 만들지 않는다
function isRunning(home) {
  if (!fs.existsSync(path.join(home, 'instance.lock.db'))) return false;
  try {
    lock(home)();
    return false;
  } catch (e) {
    if (e.code === 'LOCKED') return true;
    throw e;
  }
}

function openHome(home, env = process.env) {
  checkPlace(home, env);
  fs.mkdirSync(home, { recursive: true });
  const release = lock(home);
  try {
    remove(runFile(home));
    remove(errorFile(home));
    fs.readdirSync(home).filter(n => TMP.test(n)).forEach(n => dropTmp(path.join(home, n)));
    const name = currentData(home);
    const dataDir = path.join(home, name);
    // 없는 폴더를 만들면 잃은 자료가 빈 자료로 정상처럼 열린다
    if (!fs.statSync(dataDir, { throwIfNoEntry: false })?.isDirectory()) {
      throw new HomeError('DATA_MISSING',
        `자료 폴더(${name})가 없습니다. 옮겼으면 제자리에 돌려놓고, 지워졌으면 백업에서 복원해 주세요.`);
    }
    checkPlace(dataDir, env); // 다른 자리를 가리키는 연결일 수 있다
    const tmpDir = path.join(dataDir, 'tmp');
    fs.mkdirSync(tmpDir, { recursive: true });
    return { home, dataDir, tmpDir, release };
  } catch (e) {
    release();
    throw e;
  }
}

const dataIn = file => readJson(file)?.data;

// current.json.prev는 "마지막으로 확인된 자료 폴더"다. 확인하기 전에 또 바꿔도 처음 것을 지킨다.
// prev를 먼저 쓰므로 그 사이에 꺼지면 둘이 같다. 그때는 바뀐 것이 없으니 되돌릴 것도 없다
function switchData(home, name) {
  checkName(name);
  if (!isName(dataIn(prevFile(home)))) writeJson(prevFile(home), { data: currentData(home) });
  writeJson(currentFile(home), { data: name });
}

// 정말로 되돌렸을 때만 true
function undoSwitch(home) {
  const prev = dataIn(prevFile(home));
  if (!isName(prev) || prev === dataIn(currentFile(home))) return false;
  replace(prevFile(home), currentFile(home));
  return true;
}

const confirmSwitch = home => remove(prevFile(home));

const writeStartError = (home, { code, message, at }) => writeJson(errorFile(home), { code, message, at });
const readStartError = home => readJson(errorFile(home));
const writeRun = (home, { port, key, pid, startedAt }) => writeJson(runFile(home), { port, key, pid, startedAt });
const readRun = home => readJson(runFile(home));
const removeRun = home => remove(runFile(home));

const LOG_MAX = 1024 * 1024;

const PROGRAM = path.join(__dirname, '..') + path.sep;

// 오류의 자리만 적는다. 오류 글에는 제목이나 이름이 섞일 수 있어 빼고 적는다.
// 프로그램 폴더의 경로도 뺀다. 그 안에 Windows 사용자 이름이 있다
function places(e) {
  const stack = String(e?.stack ?? ''), message = String(e?.message ?? '');
  const from = stack.includes(message) ? stack.indexOf(message) + message.length : 0;
  return stack.slice(from).split('\n').filter(line => /^\s+at .*(:\d+:\d+|native|<anonymous>|index \d+)\)?$/.test(line)).join('\n')
    .replaceAll(PROGRAM, '');
}

function describe(e) {
  try {
    return { name: String(e?.name ?? typeof e), code: e?.code == null ? null : String(e.code), stack: places(e) };
  } catch {
    return { name: '읽을 수 없는 오류', code: null, stack: '' };
  }
}

function rotate(file) {
  try {
    if (fs.statSync(file, { throwIfNoEntry: false })?.size > LOG_MAX) fs.renameSync(file, `${file}.1`);
  } catch { /* 누가 열어 보는 중이다. 조금 넘치더라도 이어서 적는다 */ }
}

// 사람에게 보일 번호를 돌려준다. 적지 못해도 하던 일을 막지 않는다
function logError(home, e, at) {
  const number = randomBytes(3).toString('hex');
  const file = path.join(home, 'log', 'error.log');
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    rotate(file);
    fs.appendFileSync(file, `${JSON.stringify({ at, number, ...describe(e) })}\n`);
  } catch { /* 번호는 그대로 보인다 */ }
  return number;
}

module.exports = {
  HomeError, testSetting, defaultHome, checkSqlite, checkPlace, overlap, openHome, isRunning, patient,
  switchData, undoSwitch, confirmSwitch,
  writeStartError, readStartError, writeRun, readRun, removeRun, logError,
};
