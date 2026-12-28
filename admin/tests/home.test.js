'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { DatabaseSync } = require('node:sqlite');
const C = require('../src/constants');
const {
  HomeError, defaultHome, checkPlace, checkSqlite, overlap, openHome, isRunning,
  switchData, undoSwitch, confirmSwitch,
  writeStartError, readStartError, writeRun, readRun,
} = require('../src/home');
const { sign, verify } = require('../src/ticket');
const { tmpHome, fx, big } = require('./helpers');

const HOME_JS = require.resolve('../src/home');
const dataName = h => JSON.parse(fs.readFileSync(path.join(h, 'current.json'), 'utf8')).data;
const enoent = () => Object.assign(new Error('ENOENT'), { code: 'ENOENT' });

// 다른 프로세스에서 openHome을 해 본다. 열리면 메모리 정리를 한 뒤 죽일 때까지 떠 있는다
function other(t, home) {
  const code = `
    const { openHome } = require(${JSON.stringify(HOME_JS)});
    try {
      openHome(process.argv[1]); // 돌려받은 것을 버려도 잠금은 남아야 한다
      setImmediate(() => {
        global.gc();
        setImmediate(() => process.stdout.write('OPEN'));
      });
      setInterval(() => {}, 1000);
    } catch (e) {
      process.stdout.write(String(e.code));
    }`;
  const child = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', '--expose-gc', '-e', code, home],
    { stdio: ['ignore', 'pipe', 'inherit'] });
  t.after(() => child.kill('SIGKILL'));
  // 'exit'는 자식이 쓴 글을 다 받기 전에 올 수 있다
  const exited = new Promise(done => child.on('close', done));
  const said = new Promise((done, fail) => {
    child.stdout.once('data', d => done(String(d)));
    child.on('error', fail);
    child.on('close', c => fail(new Error(`자식이 말없이 끝남: ${c}`)));
  });
  return { child, said, exited };
}

// 여러 프로세스가 같은 순간에 openHome을 한다. 판마다 [답, ...]을 돌려준다
async function race(t, count, homes) {
  const code = `
    const { openHome } = require(${JSON.stringify(HOME_JS)});
    process.on('message', ({ home, at }) => {
      while (Date.now() < at); // 약속한 순간까지 기다린다
      let said = 'OPEN';
      try { openHome(home); } catch (e) { said = String(e.code); }
      process.send(said);
    });
    process.send('READY');`;
  const children = Array.from({ length: count }, () => spawn(process.execPath,
    ['--disable-warning=ExperimentalWarning', '-e', code], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'] }));
  t.after(() => children.forEach(c => c.kill('SIGKILL')));
  const answers = () => Promise.all(children.map(c => new Promise((done, fail) => {
    const died = n => fail(new Error(`자식이 말없이 끝남: ${n}`));
    c.once('exit', died);
    c.once('message', m => { c.off('exit', died); done(m); });
  })));
  await answers();
  const rounds = [];
  for (const home of homes) {
    const said = answers();
    const at = Date.now() + 30;
    children.forEach(c => c.send({ home, at }));
    rounds.push(await said);
  }
  return rounds;
}

test('한계값', () => {
  assert.deepEqual(C, {
    APP_VERSION: '0.1.0', SCHEMA: 1, PORT: 47174, PORT_TRIES: 10,
    MAX_FILE: 300 * 1024 * 1024, MAX_UNZIP: 300 * 1024 * 1024,
    CLOCK_TOL: 120000, MIN_SQLITE: '3.51.3',
  });
});

test('자료 폴더 자리', () => {
  assert.equal(defaultHome({ LOCALAPPDATA: 'C:\\Users\\김\\AppData\\Local', SHELF_ADMIN_HOME: 'x' }, 'win32'),
    'C:\\Users\\김\\AppData\\Local\\ShelfAdmin');
  assert.equal(defaultHome({ SHELF_ADMIN_HOME: '/tmp/x' }, 'linux'), '/tmp/x');
  assert.throws(() => defaultHome({}, 'linux'), { code: 'NO_HOME' });
  assert.throws(() => defaultHome({}, 'win32'), { code: 'NO_HOME' });
});

test('SQLite 판은 숫자로 견준다', () => {
  for (const v of ['3.51.3', '3.51.10', '3.52.0', '4.0.0']) checkSqlite(v);
  for (const v of ['3.51.2', '3.9.9', '3.50.99', '2.99.99']) {
    assert.throws(() => checkSqlite(v), e => e instanceof HomeError && e.code === 'OLD_SQLITE', v);
  }
});

test('네트워크 자리와 OneDrive 안은 거절', () => {
  const same = p => p;
  assert.throws(() => checkPlace('\\\\srv\\a', {}, same), {code:'NETWORK'});
  assert.throws(() => checkPlace('Z:\\a', {}, () => '\\\\srv\\share\\a'), {code:'NETWORK'});
  assert.throws(() => checkPlace('C:\\Users\\김\\OneDrive\\x', {OneDrive:'C:\\Users\\김\\OneDrive'}, same), {code:'ONEDRIVE'});
  checkPlace('C:\\Users\\김 철수\\AppData\\Local\\ShelfAdmin', {OneDrive:'C:\\Users\\김 철수\\OneDrive'}, same);
});

test('OneDrive 변수 셋을 모두 보고 대소문자를 가리지 않음', () => {
  const same = p => p;
  for (const name of ['OneDrive', 'OneDriveCommercial', 'OneDriveConsumer']) {
    const env = { [name]: 'C:\\Users\\a\\OneDrive - 기관\\' };
    assert.throws(() => checkPlace('c:\\users\\A\\onedrive - 기관', env, same), { code: 'ONEDRIVE' }, name);
  }
  checkPlace('C:\\Users\\a\\OneDrive2', { OneDrive: 'C:\\Users\\a\\OneDrive' }, same);
});

test('아직 없는 폴더는 있는 윗폴더로 판정', () => {
  const only = (from, to) => p => { if (p === from) return to; throw enoent(); };
  assert.throws(() => checkPlace('Z:\\a\\b\\c', {}, only('Z:\\a', '\\\\srv\\share\\a')), { code: 'NETWORK' });
  assert.throws(() => checkPlace('D:\\link\\new', { OneDrive: 'C:\\od' }, only('D:\\link', 'C:\\od\\sub')),
    { code: 'ONEDRIVE' });
  checkPlace('C:\\없는\\폴더', {}, () => { throw enoent(); });
});

test('따로 정하지 않으면 운영체제의 진짜 자리(realpath.native)로 판정', t => {
  // 네트워크 드라이브 글자는 native만 \\\\서버로 풀어 준다
  t.mock.method(fs.realpathSync, 'native', () => '\\\\srv\\share\\a');
  assert.throws(() => checkPlace('Z:\\a', {}), { code: 'NETWORK' });
});

test('빗금으로 적은 네트워크 자리도 거절', () => {
  assert.throws(() => checkPlace('//srv/share/a', {}, () => { throw enoent(); }), { code: 'NETWORK' });
});

test('OneDrive 폴더를 확인할 수 없으면 적힌 글자로 견준다', () => {
  const od = 'C:\\Users\\a\\OneDrive';
  for (const code of ['ENOTDIR', 'ELOOP', 'EACCES', 'EPERM', 'EIO', 'UNKNOWN']) {
    const broken = p => { if (p === od) throw Object.assign(new Error(code), { code }); return p; };
    checkPlace('C:\\Users\\a\\AppData', { OneDrive: od }, broken);
    assert.throws(() => checkPlace(od + '\\x', { OneDrive: od }, broken), { code: 'ONEDRIVE' }, code);
    // 자료 폴더의 진짜 자리가 다른 이름으로 풀려도 적힌 글자끼리는 견준다
    const moved = p => (p === od + '\\x' ? 'D:\\od\\x' : broken(p));
    assert.throws(() => checkPlace(od + '\\x', { OneDrive: od }, moved), { code: 'ONEDRIVE' }, code);
  }
  // 자료 폴더 자리를 확인할 수 없는 것은 그대로 멈춘다
  assert.throws(() => checkPlace('C:\\a', {}, () => { throw Object.assign(new Error(), { code: 'EIO' }); }), { code: 'EIO' });
});

test('폴더가 서로를 포함하는지', () => {
  assert.equal(overlap('/a/b', '/a/b/c'), true);
  assert.equal(overlap('/a/bc', '/a/b'), false);
  assert.equal(overlap('/A/b/', '/a/B'), true);
  assert.equal(overlap('C:\\A\\b', 'c:\\a'), true);
  assert.equal(overlap('C:\\', 'c:\\a'), true);
  assert.equal(overlap('C:\\a', 'D:\\a'), false);
  assert.equal(overlap('//srv/share', '\\\\srv\\share'), true);
  assert.equal(overlap('//SRV/share/a', '\\\\srv\\share'), true);
  assert.equal(overlap('//srv/share', '\\\\srv\\share2'), false);
});

test('열기 전에 자리부터 본다', t => {
  const h = path.join(tmpHome(t), 'od', 'ShelfAdmin');
  assert.throws(() => openHome(h, { OneDrive: path.dirname(h) }), { code: 'ONEDRIVE' });
  assert.equal(fs.existsSync(h), false);
});

test('data 폴더가 OneDrive 안을 가리키는 연결이면 멈춘다', t => {
  const h = tmpHome(t), od = tmpHome(t);
  openHome(h).release();
  fs.rmSync(path.join(h, 'data-0001'), { recursive: true });
  fs.mkdirSync(path.join(od, 'data'));
  fs.symlinkSync(path.join(od, 'data'), path.join(h, 'data-0001'), 'junction');
  for (let i = 0; i < 2; i++) assert.throws(() => openHome(h, { OneDrive: od }), { code: 'ONEDRIVE' }); // 잠금도 남지 않음
  assert.deepEqual(fs.readdirSync(path.join(od, 'data')), []);
  openHome(h, {}).release();
});

test('두 번째로 열면 LOCKED, 놓으면 다시 열림', t => {
  const h = tmpHome(t), a = openHome(h);
  assert.match(a.dataDir, /data-0001$/);
  assert.equal(a.home, h);
  assert.equal(a.tmpDir, path.join(a.dataDir, 'tmp'));
  assert.ok(fs.statSync(a.tmpDir).isDirectory());
  assert.equal(dataName(h), 'data-0001');
  assert.throws(() => openHome(h), {code:'LOCKED'});
  global.gc?.(); assert.throws(() => openHome(h), {code:'LOCKED'});
  a.release(); const b = openHome(h);
  a.release(); // 옛 손잡이를 다시 놓아도 새 잠금은 그대로
  assert.throws(() => openHome(h), {code:'LOCKED'});
  b.release();
});

test('떠 있는지 볼 때는 아무것도 만들거나 바꾸지 않음', t => {
  const h = tmpHome(t), none = path.join(h, '없음');
  assert.equal(isRunning(none), false);
  assert.equal(fs.existsSync(none), false);
  const a = openHome(h);
  writeRun(h, { port: 1, key: 'k', pid: 1, startedAt: 1 });
  assert.equal(isRunning(h), true);
  a.release();
  assert.equal(isRunning(h), false);
  assert.equal(readRun(h).key, 'k'); // 옛 기록은 서버만 치운다
  openHome(h).release(); // 본 뒤에 잠금이 남지 않음
});

test('다른 프로세스도 잠금에 막히고, 메모리 정리에는 안 풀리고, 죽으면 풀린다', async t => {
  const h = tmpHome(t), a = openHome(h);
  const blocked = other(t, h);
  assert.equal(await blocked.said, 'LOCKED');
  await blocked.exited;
  a.release();

  const holder = other(t, h);
  assert.equal(await holder.said, 'OPEN');
  writeRun(h, { port: 1, key: 'k', pid: holder.child.pid, startedAt: 1 });
  assert.throws(() => openHome(h), { code: 'LOCKED' });
  assert.notEqual(readRun(h), null); // 잠금을 못 얻으면 남의 run.json을 건드리지 않음
  holder.child.kill('SIGKILL');
  await holder.exited;
  openHome(h).release();
});

test('깨진 잠금 파일은 이름 있는 오류로 말하고, 지우거나 새로 만들지 않음', t => {
  const h = tmpHome(t), file = path.join(h, 'instance.lock.db'); openHome(h).release();
  const db = new DatabaseSync(file); // 진짜 SQLite 파일의 가운데가 깨진 것
  db.exec('CREATE TABLE x (y)');
  db.close();
  const broken = fs.readFileSync(file);
  broken.fill(0xff, 100, 200);
  for (const junk of [Buffer.alloc(4096, 'x'), Buffer.from('짧은 글'), broken]) {
    fs.writeFileSync(file, junk);
    for (const work of [openHome, isRunning]) {
      try {
        work(h)?.release?.();
        assert.equal(junk, broken); // 잠그는 데 지장이 없으면 열려도 된다
      } catch (e) {
        assert.equal(e.code, 'BAD_LOCK', e.stack);
        assert.match(e.message, /instance\.lock\.db.*깨져/);
      }
    }
    assert.deepEqual(fs.readFileSync(file), junk);
  }
});

test('같은 순간에 여럿이 켜도 꼭 하나만 열린다', async t => {
  const homes = Array.from({ length: 10 }, () => tmpHome(t));
  homes.slice(0, 5).forEach(h => openHome(h).release()); // 반은 쓰던 폴더, 반은 새 폴더
  for (const said of await race(t, 4, homes)) {
    assert.deepEqual(said.sort(), ['LOCKED', 'LOCKED', 'LOCKED', 'OPEN']);
  }
});

test('되돌리기는 확인하기 전까지만', t => {
  const h = tmpHome(t); openHome(h).release(); switchData(h, 'data-0002');
  assert.equal(undoSwitch(h), true);
  assert.equal(dataName(h), 'data-0001');
  switchData(h, 'data-0002'); confirmSwitch(h);
  assert.equal(undoSwitch(h), false); // 여전히 data-0002
  assert.equal(dataName(h), 'data-0002');
});

test('확인하기 전에 또 바꾸면 처음 자료로 되돌린다', t => {
  const h = tmpHome(t); openHome(h).release();
  switchData(h, 'data-0002'); switchData(h, 'data-0003');
  assert.equal(dataName(h), 'data-0003');
  assert.equal(undoSwitch(h), true);
  assert.equal(dataName(h), 'data-0001');
  assert.equal(undoSwitch(h), false);
});

// current.json을 바꾸기 직전에 꺼진 것처럼
function dieBeforeCurrent(t, h, name) {
  const rename = fs.renameSync;
  const stop = t.mock.method(fs, 'renameSync', (from, to) => {
    if (to === path.join(h, 'current.json')) throw new Error('여기서 꺼짐');
    return rename(from, to);
  });
  assert.throws(() => switchData(h, name), { message: '여기서 꺼짐' });
  stop.mock.restore();
}

test('바꾸다 꺼졌으면 되돌릴 것이 없고, 앞의 기록도 잃지 않는다', t => {
  const h = tmpHome(t); openHome(h).release();
  dieBeforeCurrent(t, h, 'data-0002');
  assert.equal(undoSwitch(h), false); // 바뀐 적이 없음
  assert.equal(dataName(h), 'data-0001');

  switchData(h, 'data-0002');
  dieBeforeCurrent(t, h, 'data-0003');
  assert.equal(dataName(h), 'data-0002');
  assert.equal(undoSwitch(h), true);
  assert.equal(dataName(h), 'data-0001');
});

test('되돌릴 기록이 깨졌으면 current.json을 건드리지 않는다', t => {
  const h = tmpHome(t); openHome(h).release(); switchData(h, 'data-0002');
  fs.writeFileSync(path.join(h, 'current.json.prev'), '{"data":"../밖"}');
  assert.equal(undoSwitch(h), false);
  assert.equal(dataName(h), 'data-0002');
  switchData(h, 'data-0003'); // 깨진 기록은 지금 것으로 새로 적는다
  assert.equal(undoSwitch(h), true);
  assert.equal(dataName(h), 'data-0002');
});

test('current.json이 깨졌으면 새로 만들지 않고 멈춘다', t => {
  const h = tmpHome(t), file = path.join(h, 'current.json');
  for (const text of ['', '{"data":"../밖"}']) {
    fs.writeFileSync(file, text);
    assert.throws(() => openHome(h), { code: 'BAD_CURRENT' });
    assert.equal(fs.readFileSync(file, 'utf8'), text);
  }
  fs.rmSync(file);
  openHome(h).release(); // 실패한 뒤에 잠금이 남지 않음
  assert.throws(() => switchData(h, '../밖'), { code: 'BAD_CURRENT' });
});

test('쓰던 자료 폴더가 없으면 빈 폴더를 만들지 않고 멈춘다', t => {
  const h = tmpHome(t), a = openHome(h);
  a.release();
  fs.rmSync(a.dataDir, { recursive: true });
  for (let i = 0; i < 2; i++) { // 두 번째도 LOCKED가 아니라 같은 이유여야 한다
    assert.throws(() => openHome(h), e => e instanceof HomeError && e.code === 'DATA_MISSING' && /백업/.test(e.message));
    assert.equal(fs.existsSync(a.dataDir), false);
  }
  assert.equal(dataName(h), 'data-0001');
  fs.writeFileSync(a.dataDir, ''); // 같은 이름의 파일은 자료 폴더가 아님
  assert.throws(() => openHome(h), { code: 'DATA_MISSING' });
});

test('바꾼 폴더가 없어도 되돌리면 옛 자료로 열린다', t => {
  const h = tmpHome(t); openHome(h).release(); switchData(h, 'data-0002');
  assert.throws(() => openHome(h), { code: 'DATA_MISSING' });
  assert.equal(undoSwitch(h), true);
  const a = openHome(h);
  assert.match(a.dataDir, /data-0001$/);
  a.release();
});

test('자료 폴더가 없어졌어도 다른 폴더로 바꿀 수 있다', t => {
  const h = tmpHome(t), a = openHome(h);
  a.release();
  fs.rmSync(a.dataDir, { recursive: true });
  fs.mkdirSync(path.join(h, 'data-0002'));
  switchData(h, 'data-0002');
  const b = openHome(h);
  assert.match(b.dataDir, /data-0002$/);
  b.release();
});

test('처음 켤 때는 폴더를 만든 뒤에 current.json을 쓴다', t => {
  const h = tmpHome(t), dir = path.join(h, 'data-0001'), file = path.join(h, 'current.json');
  const rename = fs.renameSync;
  const stop = t.mock.method(fs, 'renameSync', (from, to) => {
    if (to === file) throw new Error('여기서 꺼짐');
    return rename(from, to);
  });
  assert.throws(() => openHome(h), { message: '여기서 꺼짐' });
  stop.mock.restore();
  assert.equal(fs.existsSync(file), false);
  assert.ok(fs.statSync(dir).isDirectory());

  fs.writeFileSync(path.join(dir, '표시'), '1');
  const a = openHome(h); // 그 사이에 꺼졌어도 다음에는 그대로 열린다
  assert.equal(a.dataDir, dir);
  assert.equal(fs.readFileSync(path.join(dir, '표시'), 'utf8'), '1');
  assert.equal(dataName(h), 'data-0001');
  a.release();
});

test('current.json만 없어졌으면 처음으로 보지 않고 멈춘다', t => {
  const stopped = h => {
    const before = fs.readdirSync(h).sort();
    assert.throws(() => openHome(h), e => e instanceof HomeError && e.code === 'BAD_CURRENT');
    assert.deepEqual(fs.readdirSync(h).filter(n => n !== 'instance.lock.db').sort(), before);
  };
  const both = tmpHome(t);
  fs.mkdirSync(path.join(both, 'data-0001')); fs.mkdirSync(path.join(both, 'data-0002'));
  stopped(both);

  const later = tmpHome(t);
  fs.mkdirSync(path.join(later, 'data-0002'));
  stopped(later);

  const prev = tmpHome(t);
  fs.mkdirSync(path.join(prev, 'data-0001'));
  fs.writeFileSync(path.join(prev, 'current.json.prev'), '{"data":"data-0001"}');
  stopped(prev);
  assert.equal(undoSwitch(prev), true);
  openHome(prev).release();
});

test('current.json을 읽지 못하면 덮어쓰지 않는다', t => {
  const h = tmpHome(t), file = path.join(h, 'current.json');
  fs.symlinkSync('current.json', file); // 자기를 가리키는 연결: 있지만 읽을 수 없음
  assert.throws(() => openHome(h), { code: 'ELOOP' });
  assert.ok(fs.lstatSync(file).isSymbolicLink());
  assert.equal(fs.existsSync(path.join(h, 'data-0001')), false);
});

test('run.json과 start-error.json 적고 읽기', t => {
  const h = path.join(tmpHome(t), 'new');
  assert.equal(readRun(h), null);
  assert.equal(readStartError(h), null);
  writeStartError(h, { code: 'ONEDRIVE', message: '이유', at: 5 });
  assert.deepEqual(readStartError(h), { code: 'ONEDRIVE', message: '이유', at: 5 });
  writeRun(h, { port: 47174, key: 'k', pid: 2, startedAt: 3 });
  assert.deepEqual(readRun(h), { port: 47174, key: 'k', pid: 2, startedAt: 3 });
  assert.deepEqual(fs.readdirSync(h).sort(), ['run.json', 'start-error.json']);
});

test('열면 옛 run.json과 start-error.json을 지운다', t => {
  const h = tmpHome(t); writeRun(h, {port:1,key:'k',pid:1,startedAt:1});
  writeStartError(h, {code:'X', message:'옛 이유', at:1});
  const a = openHome(h); assert.equal(readRun(h), null); assert.equal(readStartError(h), null); a.release();
});

// 파일 이름을 바꿀 때 times번 막힌다
function busy(t, code, times) {
  const rename = fs.renameSync;
  let left = times;
  return t.mock.method(fs, 'renameSync', (from, to) => {
    if (left-- > 0) throw Object.assign(new Error(code), { code });
    return rename(from, to);
  });
}

test('다른 프로그램이 읽는 중이면 잠깐 기다렸다가 다시 쓴다', t => {
  const h = tmpHome(t);
  for (const code of ['EPERM', 'EACCES', 'EBUSY']) {
    const m = busy(t, code, 2);
    writeRun(h, { port: 1, key: code, pid: 1, startedAt: 1 });
    m.mock.restore();
    assert.equal(readRun(h).key, code);
  }
});

test('끝내 쓰지 못하면 오류를 내고 임시 파일을 남기지 않는다', t => {
  const h = tmpHome(t);
  writeRun(h, { port: 1, key: '옛것', pid: 1, startedAt: 1 });
  for (const code of ['EPERM', 'ENOSPC']) {
    const m = busy(t, code, Infinity);
    const before = Date.now();
    assert.throws(() => writeRun(h, { port: 2, key: '새것', pid: 1, startedAt: 1 }), { code });
    assert.ok(Date.now() - before < 3000);
    if (code === 'ENOSPC') assert.equal(m.mock.callCount(), 1); // 기다려도 소용없는 오류
    m.mock.restore();
  }
  assert.deepEqual(fs.readdirSync(h), ['run.json']);
  assert.equal(readRun(h).key, '옛것');
});

test('열면 쓰다 만 임시 파일을 치우고 남의 파일은 둔다', t => {
  const h = tmpHome(t);
  const ours = ['current.json', 'current.json.prev', 'run.json', 'start-error.json'].map(n => `${n}.123.tmp`);
  const others = ['backup.json.1.tmp', 'run.json.tmp', '메모.tmp'];
  for (const n of [...ours, ...others]) fs.writeFileSync(path.join(h, n), '{');
  const a = openHome(h);
  assert.deepEqual(fs.readdirSync(h).filter(n => n.endsWith('.tmp')).sort(), others.sort());
  a.release();
  // 잠금을 못 얻으면 남이 쓰는 중일 수 있으니 건드리지 않는다
  const b = openHome(h);
  fs.writeFileSync(path.join(h, ours[0]), '{');
  assert.throws(() => openHome(h), { code: 'LOCKED' });
  assert.ok(fs.existsSync(path.join(h, ours[0])));
  b.release();
});

test('서명은 한 번, 30초 안에만', () => {
  const used = new Map(), s = sign('K', 1000);
  assert.equal(verify('K', s, 2000, used), true);
  assert.equal(verify('K', s, 2000, used), false);
  assert.equal(verify('K', sign('K', 1000), 31001, new Map()), false);
  assert.equal(verify('X', sign('K', 1000), 1500, new Map()), false);
  assert.equal(verify('K', '엉뚱한 글', 1500, new Map()), false);
});

test('지금 시각이 숫자가 아니면 거절', () => {
  for (const now of [NaN, Infinity, -Infinity, undefined, null, '2000']) {
    assert.equal(verify('K', sign('K', 1000), now, new Map()), false, String(now));
  }
});

test('시계가 앞으로 갔다가 돌아와도 쓴 서명은 다시 안 됨', () => {
  const used = new Map(), s = sign('K', 1000);
  assert.equal(verify('K', s, 2000, used), true);
  assert.equal(verify('K', sign('K', 9e6), 9e6, used), true);
  assert.equal(verify('K', s, 9e6, used), false);
  assert.equal(verify('K', s, 2000, used), false);
});

test('쓴 난수는 1,000개까지만 기억한다. 아직 살아 있는 것은 지우지 않는다', () => {
  const used = new Map();
  for (let i = 0; i < 1500; i++) assert.equal(verify('K', sign('K', i * 60000), i * 60000, used), true);
  assert.equal(used.size, 1000);
  const live = Array.from({ length: 1200 }, () => sign('K', 1e9));
  for (const s of live) assert.equal(verify('K', s, 1e9, used), true);
  for (const s of live) assert.equal(verify('K', s, 1e9, used), false);
});

test('서명 모양과 고친 서명', () => {
  const s = sign('K', 1000);
  assert.match(s, /^31000\.[0-9a-f]{32}\.[0-9a-f]{64}$/);
  const [, nonce, mac] = s.split('.');
  for (const bad of [`99000.${nonce}.${mac}`, `${s}.x`, s.slice(0, -1), `31000.${nonce}.${'가'.repeat(64)}`, undefined, null]) {
    assert.equal(verify('K', bad, 2000, new Map()), false, String(bad));
  }
  const used = new Map();
  assert.equal(verify('K', s, 31000, used), true);
  assert.equal(verify('K', s, 31000, used), false); // 만료 순간에도 두 번은 안 됨
});

test('시험 자료가 없으면 건너뛰지 않고 실패', () => {
  const message = '규칙 묶음을 먼저 만드세요: npm run admin:rules -- <v174 HTML 경로>';
  assert.throws(() => fx('Z/99'), { message });
  assert.throws(() => big('없는자료'), { message });
});

test('원래 이름을 모르는 시험 자료는 그 이름을 읽을 때 실패', t => {
  const list = [{ file: 'Q 시험/01 있음.json', orig: '원래.json' }, { file: 'Q 시험/02 빔.json', orig: '' }];
  t.mock.method(fs, 'readdirSync', dir => (path.basename(dir) === 'fixtures' ? ['Q 시험'] : ['01 있음.json', '02 빔.json', '03 없음.json']));
  t.mock.method(fs, 'readFileSync', file => (path.basename(file) === '목록.json' ? JSON.stringify(list) : Buffer.from('x')));
  assert.equal(fx('Q/01').orig, '원래.json');
  for (const key of ['Q/02', 'Q/03']) {
    const f = fx(key);
    assert.equal(String(f.buf), 'x');
    assert.throws(() => f.orig, /목록\.json/);
  }
});
