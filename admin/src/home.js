'use strict';
// 자료 폴더 정하기, 안전 검사, 잠금, current.json, run.json, start-error.json
const fs = require('node:fs');
const path = require('node:path');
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

// Windows 모양의 경로는 어느 운영체제에서든 Windows 규칙으로 다룬다
const pathFor = p => (/^[A-Za-z]:|\\/.test(p) ? path.win32 : path.posix);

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
  if (real.startsWith('\\\\')) {
    throw new HomeError('NETWORK', '자료 폴더가 네트워크 자리에 있습니다. 이 PC의 디스크에 있어야 합니다.');
  }
  for (const name of ['OneDrive', 'OneDriveCommercial', 'OneDriveConsumer']) {
    if (env[name] && inside(plain(realPlace(env[name], realpath)), plain(real))) {
      throw new HomeError('ONEDRIVE', '자료 폴더가 OneDrive 안에 있습니다. OneDrive 밖에 있어야 합니다.');
    }
  }
}

// 임시 파일 → fsync → 이름 바꾸기. 쓰다가 꺼져도 옛 내용이 남는다
function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  const fd = fs.openSync(tmp, 'w');
  try {
    fs.writeFileSync(fd, JSON.stringify(value));
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmp, file);
}

// 없거나 읽을 수 없으면 null
function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT' || e instanceof SyntaxError) return null;
    throw e;
  }
}

const currentFile = home => path.join(home, 'current.json');
const prevFile = home => path.join(home, 'current.json.prev');
const runFile = home => path.join(home, 'run.json');
const errorFile = home => path.join(home, 'start-error.json');

function checkName(name) {
  if (typeof name !== 'string' || !/^data-\d{4,}$/.test(name)) {
    throw new HomeError('BAD_CURRENT', '지금 쓰는 자료 폴더를 적은 current.json이 잘못되었습니다.');
  }
  return name;
}

// current.json이 아예 없을 때만 새로 만든다. 깨졌을 때 새로 만들면 빈 자료가 정상처럼 열린다
function currentData(home) {
  if (!fs.existsSync(currentFile(home))) writeJson(currentFile(home), { data: 'data-0001' });
  return checkName(readJson(currentFile(home))?.data);
}

function lock(home) {
  const file = path.join(home, 'instance.lock.db');
  const db = new DatabaseSync(file);
  try {
    db.exec('BEGIN EXCLUSIVE');
  } catch (e) {
    db.close();
    if ((e.errcode & 0xff) === 5) throw new HomeError('LOCKED', '이미 실행 중입니다.'); // SQLITE_BUSY
    throw e;
  }
  locks.set(file, db);
  return () => {
    if (locks.get(file) !== db) return;
    locks.delete(file);
    db.close();
  };
}

function openHome(home, env = process.env) {
  checkPlace(home, env);
  fs.mkdirSync(home, { recursive: true });
  const release = lock(home);
  try {
    fs.rmSync(runFile(home), { force: true });
    fs.rmSync(errorFile(home), { force: true });
    const dataDir = path.join(home, currentData(home));
    const tmpDir = path.join(dataDir, 'tmp');
    fs.mkdirSync(tmpDir, { recursive: true });
    return { home, dataDir, tmpDir, release };
  } catch (e) {
    release();
    throw e;
  }
}

function switchData(home, name) {
  checkName(name);
  writeJson(prevFile(home), { data: currentData(home) });
  writeJson(currentFile(home), { data: name });
}

function undoSwitch(home) {
  try {
    fs.renameSync(prevFile(home), currentFile(home));
    return true;
  } catch (e) {
    if (e.code === 'ENOENT') return false;
    throw e;
  }
}

const confirmSwitch = home => fs.rmSync(prevFile(home), { force: true });

const writeStartError = (home, { code, message, at }) => writeJson(errorFile(home), { code, message, at });
const readStartError = home => readJson(errorFile(home));
const writeRun = (home, { port, key, pid, startedAt }) => writeJson(runFile(home), { port, key, pid, startedAt });
const readRun = home => readJson(runFile(home));

module.exports = {
  HomeError, defaultHome, checkSqlite, checkPlace, overlap, openHome,
  switchData, undoSwitch, confirmSwitch,
  writeStartError, readStartError, writeRun, readRun,
};
