'use strict';
process.env.SHELF_ADMIN_TEST = '1';
process.env.SHELF_ADMIN_TEST_PORT = '0';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const { APP_VERSION } = require('../src/constants');
const { readRun } = require('../src/home');
const { stopServer } = require('../launcher/launcher');
const { buildPortable, checkSum, collect } = require('../tools/build_package');
const { tmpHome } = require('./helpers');

// 진짜 node.exe는 npm run admin:package에서만 받는다
function build(t) {
  const dir = tmpHome(t), nodeExe = path.join(dir, 'stub.exe'), license = path.join(dir, 'stub.txt');
  fs.writeFileSync(nodeExe, Buffer.from('MZ 가짜'));
  fs.writeFileSync(license, 'Node.js is licensed for use as follows');
  const out = path.join(dir, '폴더판.zip');
  buildPortable({ nodeExe, license, out });
  return { dir, out, names: execFileSync('unzip', ['-Z1', out], { encoding: 'utf8' }).trim().split('\n') };
}

test('폴더판 안에 있어야 할 것과 없어야 할 것', t => {
  const { names } = build(t);
  for (const n of ['program/node.exe', 'program/LICENSE-node.txt', 'program/src/main.js', 'program/src/web/server.js',
    'program/launcher/launcher.js', 'program/ui/index.html', 'program/ui/js/main.js',
    'start.cmd', 'start-window.cmd', 'stop.cmd', 'README.txt']) assert.ok(names.includes(n), n);
  assert.ok(!names.some(n => /test|fixtures|golden|corpus|\.git|tools|dist|rules|exceljs/.test(n)), String(names));
  assert.ok(names.every(n => /^[\x21-\x7e]+$/.test(n) && !n.includes('\\') && !n.startsWith('/') && !n.includes('..')));
  assert.equal(new Set(names).size, names.length);
});

test('압축 파일은 성하고 내용이 그대로임', t => {
  const { dir, out } = build(t);
  assert.match(execFileSync('unzip', ['-t', out], { encoding: 'utf8' }), /No errors detected/);
  const to = path.join(dir, 'x');
  execFileSync('unzip', ['-q', out, '-d', to]);
  for (const f of ['src/main.js', 'src/home.js', 'ui/index.html', 'launcher/launcher.js']) {
    assert.deepEqual(fs.readFileSync(path.join(to, 'program', f)), fs.readFileSync(path.join(__dirname, '..', f)), f);
  }
  assert.equal(fs.readFileSync(path.join(to, 'program', 'node.exe'), 'utf8'), 'MZ 가짜');
  // Windows 탐색기가 싫어하는 것(뒤에 붙는 크기, 저장 방식)이 없는지 첫 머리글을 본다
  const head = fs.readFileSync(out);
  assert.equal(head.readUInt32LE(0), 0x04034b50);
  assert.equal(head.readUInt16LE(6), 0);
  assert.equal(head.readUInt16LE(8), 8);
});

test('묶음에 든 파일만으로 켜지고 꺼짐. 폴더 이름에 한글, 빈칸, &, 괄호가 있어도 됨', async t => {
  const { dir, out } = build(t), to = path.join(dir, '서고 R&D (1)'), home = path.join(dir, 'home');
  execFileSync('unzip', ['-q', out, '-d', to]);
  const run = (...args) => spawnSync(process.execPath,
    ['--disable-warning=ExperimentalWarning', path.join(to, 'program', 'launcher', 'launcher.js'), ...args],
    { env: { ...process.env, SHELF_ADMIN_HOME: home }, encoding: 'utf8', cwd: to });
  t.after(() => stopServer({ home }));
  const started = run('--no-open');
  assert.equal(started.status, 0, started.stdout + started.stderr);
  assert.equal((await fetch(`http://127.0.0.1:${readRun(home).port}/`)).status, 401);
  assert.equal(run('--stop').status, 0);
});

test('cmd 파일: ASCII, CRLF, 따옴표로 감싼 %~dp0', t => {
  const { dir, out } = build(t);
  execFileSync('unzip', ['-q', out, '-d', dir]);
  for (const [name, option] of [['start.cmd', ''], ['start-window.cmd', ' --foreground'], ['stop.cmd', ' --stop']]) {
    const text = fs.readFileSync(path.join(dir, name), 'latin1');
    assert.match(text, /^[\x20-\x7e\r\n]+$/, name);
    assert.equal(text.replaceAll('\r\n', '').match(/[\r\n]/), null, name);
    assert.ok(text.endsWith('\r\n'), name);
    assert.ok(text.includes(`\r\n"%~dp0program\\node.exe" --disable-warning=ExperimentalWarning "%~dp0program\\launcher\\launcher.js"${option}\r\n`), name);
    for (const line of text.split('\r\n')) assert.equal(line.replace(/"[^"]*"/g, '').includes('%~dp0'), false, line); // 따옴표 밖에 없음
    assert.doesNotMatch(text, /^\s*(if|for)\b.*\($/m, name); // 괄호가 든 경로는 묶음( ) 안에서 깨진다
    assert.match(text, /README\.txt/);
    assert.match(text, /\r\npause\r\n/);
  }
});

test('읽어 주세요 파일: UTF-8 BOM, CRLF, 시험판이라는 말과 판 번호', t => {
  const { dir, out } = build(t);
  execFileSync('unzip', ['-q', out, '-d', dir]);
  const bytes = fs.readFileSync(path.join(dir, 'README.txt'));
  assert.deepEqual([...bytes.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
  const text = bytes.toString('utf8');
  assert.equal(text.replaceAll('\r\n', '').match(/[\r\n]/), null);
  assert.match(text, /시험판/);
  assert.match(text, /실제 조사 파일은 넣지 마세요/);
  assert.ok(text.includes(APP_VERSION));
  assert.doesNotMatch(text, /\{[^}]*\}/); // 채우지 않은 자리
});

test('무엇인지 모르는 파일이 섞이면 넣지도 빼지도 않고 멈춤', t => {
  const dir = tmpHome(t);
  for (const d of ['src', 'ui', 'launcher']) fs.mkdirSync(path.join(dir, d));
  fs.writeFileSync(path.join(dir, 'src', 'main.js'), '');
  assert.deepEqual(collect(dir).map(f => f.name), ['src/main.js']);
  fs.writeFileSync(path.join(dir, 'src', '자료.xlsx'), '');
  assert.throws(() => collect(dir), /자료\.xlsx/);
});

test('받은 파일은 SHASUMS256.txt와 견줌', t => {
  const file = path.join(tmpHome(t), 'f');
  fs.writeFileSync(file, 'abc');
  const sum = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
  const sums = `${'0'.repeat(64)}  arm64/node.exe\n${sum}  win-x64/node.exe\n`;
  assert.equal(checkSum(file, 'win-x64/node.exe', sums), true);
  assert.equal(checkSum(file, 'arm64/node.exe', sums), false);
  assert.throws(() => checkSum(file, 'node.exe', sums), /SHASUMS256/); // 이름이 꼭 같아야 한다
});

test('설치 스크립트: 자료를 통째로 지우는 줄이 없고 프로그램은 program에만 둠', () => {
  const nsi = fs.readFileSync(path.join(__dirname, '..', 'installer', 'admin.nsi'), 'utf8');
  const code = nsi.split('\n').map(line => line.replace(/^\s*;.*$/, ''));
  assert.ok(code.some(line => /^RequestExecutionLevel user$/.test(line)));
  const removed = code.join('\n').match(/RMDir \/r "[^"]+"/g);
  const allowed = /^RMDir \/r "(\$INSTDIR\\(program|program\.new|program\.old|browser|log|\$1)|\$SMPROGRAMS\\\$\{APPNAME\})"$/;
  for (const line of removed) assert.match(line, allowed);
  // 파일을 푸는 자리는 둘: program.new와, 끝나면 저절로 지워지는 $PLUGINSDIR
  const placed = [...code.join('\n').matchAll(/SetOutPath "([^"]+)"\n(?:\s*ClearErrors\n)?\s*File /g)].map(m => m[1]);
  assert.deepEqual(placed, ['$PLUGINSDIR\\stop', '$INSTDIR\\program.new']);
  assert.equal(code.filter(line => /^\s*File /.test(line)).length, placed.length);
});

test('설치 스크립트: 깔린 실행기가 고장 나도 설치와 제거를 막지 않음. 못 끝냈을 때(3)만 멈춤', () => {
  const nsi = fs.readFileSync(path.join(__dirname, '..', 'installer', 'admin.nsi'), 'utf8');
  const after = [...nsi.matchAll(/!insertmacro StopServer\n\s*(.+)/g)].map(m => m[1]);
  assert.deepEqual(after, ['${If} $0 == 3', '${If} $0 == 3']);
});
