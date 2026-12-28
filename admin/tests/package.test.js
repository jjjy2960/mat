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
const { buildPortable, checkSum, nodeFile, collect } = require('../tools/build_package');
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

// cmd가 echo 뒤의 글을 적는 모양: ^는 다음 글자를 그대로 두고, 따옴표 밖의 & < > |는 명령이 된다
function echoed(line) {
  let out = '', quoted = false;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"') quoted = !quoted; // ^" 는 아래에서 건너뛰므로 여기 오지 않는다
    if (!quoted && /[&<>|]/.test(line[i])) throw new Error(`막지 않은 ${line[i]}: ${line}`);
    out += !quoted && line[i] === '^' ? line[++i] : line[i];
  }
  return out;
}

test('cmd 파일: 파일이 빠졌으면 한글 안내를 HTML로 적어 연다', t => {
  const { dir, out } = build(t);
  execFileSync('unzip', ['-q', out, '-d', dir]);
  for (const name of ['start.cmd', 'start-window.cmd', 'stop.cmd']) {
    const missing = fs.readFileSync(path.join(dir, name), 'latin1').split('\r\n:missing\r\n')[1].split('\r\n');
    const [, written] = missing.map(line => /^>"%note%" echo (.*)$/.exec(line)).find(Boolean);
    const html = echoed(written);
    const text = html.replace(/&#(\d+);/g, (all, n) => String.fromCodePoint(n)).replace(/<[^>]+>/g, '\n');
    assert.match(text, /파일이 빠져 있습니다[^]*압축 풀기[^]*백신/);
    assert.match(html, /^<!DOCTYPE html><html lang="ko">.*<\/html>$/);
    assert.doesNotMatch(html, /%/);
    assert.ok(written.length < 8000); // cmd의 한 줄은 8191자까지
    // 적은 뒤에 열고, 그 뒤에 창을 붙잡아 둔다
    const at = line => { assert.ok(missing.includes(line), line); return missing.indexOf(line); };
    assert.ok(at('set "note=%TEMP%\\shelf-admin-missing.html"') < at(`>"%note%" echo ${written}`));
    assert.ok(at(`>"%note%" echo ${written}`) < at('if exist "%note%" start "" "%note%"'));
    assert.ok(at('if exist "%note%" start "" "%note%"') < at('pause'));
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

test('받은 node.exe가 SHASUMS256.txt와 다르면 멈추고 남기지 않음', t => {
  const cache = tmpHome(t), sum = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
  const sums = `${sum}  win-x64/node.exe\n`, asked = [];
  const get = text => (name, to) => { asked.push(name); fs.writeFileSync(to, text); };
  const file = path.join(cache, 'v26.15.1-win-x64-node.exe');
  assert.throws(() => nodeFile('win-x64/node.exe', sums, { cache, get: get('abd') }), /SHASUMS256\.txt와 다릅니다/);
  assert.equal(fs.existsSync(file), false);
  assert.equal(nodeFile('win-x64/node.exe', sums, { cache, get: get('abc') }), file);
  assert.equal(nodeFile('win-x64/node.exe', sums, { cache, get: () => assert.fail('또 받음') }), file);
  fs.writeFileSync(file, '바뀜'); // 받아 둔 것이 상했으면 새로 받고, 그것도 다르면 멈춘다
  assert.throws(() => nodeFile('win-x64/node.exe', sums, { cache, get: get('abd') }), /SHASUMS256/);
  assert.equal(nodeFile('win-x64/node.exe', sums, { cache, get: get('abc') }), file);
  assert.equal(fs.readFileSync(file, 'utf8'), 'abc');
  assert.deepEqual(new Set(asked), new Set(['win-x64/node.exe']));
});

// 주석을 뺀 구역의 줄들
function section(name) {
  const nsi = fs.readFileSync(path.join(__dirname, '..', 'installer', 'admin.nsi'), 'utf8');
  const [, body] = new RegExp(`\\nSection "${name}"\\n([^]*?)\\nSectionEnd`).exec(nsi);
  return body.split('\n').map(line => line.replace(/^\s*;.*$|\s;\s.*$/, '').trim()).filter(Boolean);
}

test('설치 스크립트: 켜진 서버를 끝내기 전에는 파일을 풀거나 지우거나 옮기지 않음', () => {
  const touches = /^(File|RMDir|Rename|Delete|CopyFiles|Write\w+|CreateShortCut|DeleteReg\w+|!insertmacro (MoveFolder|Fail))\b/;
  for (const name of ['install', 'Uninstall']) {
    const lines = section(name), stop = lines.indexOf('!insertmacro StopServer');
    assert.ok(stop > 0, name);
    // 예외 하나: program이 아예 없을 때 지난번에 끊긴 이름 바꾸기를 되돌리는 것. 돌고 있는 프로그램이 없다
    const before = lines.slice(0, stop).filter(line => touches.test(line));
    assert.deepEqual(before, name === 'install' ? ['Rename "$INSTDIR\\program.old" "$INSTDIR\\program"'] : []);
    if (before.length) {
      const at = lines.indexOf(before[0]);
      assert.deepEqual(lines.slice(at - 2, at), ['${IfNot} ${FileExists} "$INSTDIR\\program\\*.*"', '${AndIf} ${FileExists} "$INSTDIR\\program.old\\*.*"']);
    }
    assert.ok(lines.slice(stop).some(line => touches.test(line)));
  }
});

test('설치 스크립트: 제거할 때 자료는 [예]를 눌러야만 지움. 기본도 /S도 아니요', () => {
  const lines = section('Uninstall');
  const asks = lines.filter(line => line.includes('보관한 자료도 지울까요?'));
  assert.equal(asks.length, 1);
  assert.match(asks[0], /^MessageBox MB_YESNO\|MB_DEFBUTTON2\|\S+ ".*" \/SD IDNO IDNO keep$/);
  const ask = lines.indexOf(asks[0]), keep = lines.indexOf('keep:');
  const data = lines.flatMap((line, i) => (/^(RMDir|Delete) .*\$INSTDIR\\(\$1|log|current|backup|run|start-error|instance)/.test(line) ? [i] : []));
  assert.ok(data.length >= 9);
  assert.ok(data.every(i => i > ask && i < keep), String(data));
});

test('설치 스크립트: /S일 때 물음이나 알림에서 멈추지 않음', () => {
  const nsi = fs.readFileSync(path.join(__dirname, '..', 'installer', 'admin.nsi'), 'utf8');
  const boxes = nsi.split('\n').filter(line => /^\s*MessageBox /.test(line));
  assert.ok(boxes.length >= 4);
  for (const box of boxes) assert.match(box, /" \/SD ID(OK|NO)\b/);
});

test('설치 스크립트: 제거하면서 지우는 것마다 남았는지 봄', () => {
  const lines = section('Uninstall');
  for (const [i, line] of lines.entries()) {
    const found = /^(?:RMDir \/r|Delete) "\$(?:INSTDIR|DESKTOP|SMPROGRAMS)\\([^"]+)"$/.exec(line);
    if (!found) continue;
    if (lines.slice(i).includes('!insertmacro MoveFolder "program" "program.old"')) continue; // 지난번 찌꺼기. 뒤에서 다시 지운다
    assert.match(lines[i + 1], /^!insertmacro CheckGone "/, line);
    assert.ok(lines[i + 1].startsWith(`!insertmacro CheckGone "${line.split('"')[1]}" `), line);
  }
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
