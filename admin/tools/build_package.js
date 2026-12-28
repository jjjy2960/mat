'use strict';
// 설치 파일과 폴더판을 만든다 → admin/dist/ (커밋하지 않는다)
//   npm run admin:package
// 필요: makensis 3.x, curl, unzip, 인터넷(nodejs.org)
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { APP_VERSION } = require('../src/constants');

const NODE_VERSION = '26.15.1';
const NODE_URL = `https://nodejs.org/dist/v${NODE_VERSION}/`;
const ADMIN = path.join(__dirname, '..');
const DIST = path.join(ADMIN, 'dist');
const CACHE = path.join(DIST, 'cache');

// 묶음에 넣는 것은 여기 적은 것뿐이다. 규칙 묶음(rules/)은 1권 마지막 작업에서 더한다
const PARTS = [
  ['src', /\.(js|sql)$/],
  ['ui', /\.(html|css|js|woff2)$/],
  ['launcher', /^launcher\.js$/],
];

function collect(admin = ADMIN) {
  return PARTS.flatMap(([part, wanted]) => {
    const dir = path.join(admin, part);
    return fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter(e => !e.isDirectory()).map(e => {
      const from = path.join(e.parentPath, e.name);
      const name = `${part}/${path.relative(dir, from).split(path.sep).join('/')}`;
      if (!e.isFile() || !wanted.test(e.name)) throw new Error(`묶음에 넣을지 정하지 않은 파일입니다: ${name}`);
      return { name, from };
    });
  }).sort((a, b) => (a.name < b.name ? -1 : 1));
}

// 설치판과 폴더판이 함께 쓰는 program 폴더의 내용
function programFiles({ nodeExe, license }) {
  return [
    { name: 'node.exe', from: nodeExe },
    { name: 'LICENSE-node.txt', from: license },
    { name: 'app.ico', from: path.join(ADMIN, '..', 'installer', 'app.ico') },
    ...collect(),
  ].map(({ name, from }) => ({ name, data: fs.readFileSync(from) }));
}

// 파일이 빠졌을 때의 한글 안내. cmd 파일은 ASCII여야 하므로 한글을 숫자로 적은 HTML을 브라우저로 보인다
const MISSING = '<!DOCTYPE html><html lang="ko"><title>서가조사 관리자</title>'
  + '<h1>프로그램 파일이 빠져 있습니다</h1>'
  + '<p>압축 파일을 마우스 오른쪽 단추로 누르고 [압축 풀기]로 모두 푸세요. 그리고 푼 폴더에서 다시 여세요.</p>'
  + '<p>이미 모두 풀었다면 백신이 파일을 지웠을 수 있습니다. 백신이 띄운 글이 있으면 적어 주세요.</p></html>';

// cmd의 echo가 그대로 적게 한다. 따옴표 안에서는 ^가 글자로 남으므로 따옴표도 ^로 막는다
const forEcho = html => html.replace(/[^\x20-\x7e]/g, c => `&#${c.codePointAt(0)};`).replace(/[&<>|^"]/g, '^$&');

// ASCII만 쓰고, 경로는 따옴표 안에만, 괄호 묶음 밖에만 둔다. 폴더 이름의 한글·빈칸·&·괄호 때문이다
function cmdFile(what, option, always) {
  const run = `"%~dp0program\\node.exe" --disable-warning=ExperimentalWarning "%~dp0program\\launcher\\launcher.js"${option}`;
  return Buffer.from([
    '@echo off',
    `rem ${what}`,
    'setlocal enableextensions disabledelayedexpansion',
    'if not exist "%~dp0program\\node.exe" goto missing',
    'if not exist "%~dp0program\\launcher\\launcher.js" goto missing',
    run,
    'set code=%errorlevel%',
    ...(always ? [] : ['if "%code%"=="0" goto end']),
    'echo.',
    'if not "%code%"=="0" echo It did not work. Error number: %code%  Please see README.txt.',
    'pause',
    'goto end',
    ':missing',
    'set code=1',
    'echo Files are missing. Please extract the whole zip file first ("Extract All"),',
    'echo then open this file again in the extracted folder. Please see README.txt.',
    'set "note=%TEMP%\\shelf-admin-missing.html"',
    `>"%note%" echo ${forEcho(MISSING)}`,
    'if exist "%note%" start "" "%note%"',
    'pause',
    ':end',
    'exit /b %code%',
    '',
  ].join('\r\n'), 'ascii');
}

function readme() {
  const text = fs.readFileSync(path.join(ADMIN, 'installer', 'portable-readme.txt'), 'utf8');
  return Buffer.from(`\ufeff${text.replaceAll('{판}', APP_VERSION).replace(/\r?\n/g, '\r\n')}`);
}

// 이름은 ASCII, 방식은 deflate, 크기는 앞에 적는다. Windows 탐색기가 그대로 연다
function writeZip(out, files, when = new Date()) {
  const time = (when.getHours() << 11) | (when.getMinutes() << 5) | (when.getSeconds() >> 1);
  const date = ((when.getFullYear() - 1980) << 9) | ((when.getMonth() + 1) << 5) | when.getDate();
  const parts = [], central = [];
  let offset = 0;
  for (const { name, data } of files) {
    if (!/^[\x21-\x7e]+$/.test(name)) throw new Error(`압축 파일 안의 이름은 ASCII여야 합니다: ${name}`);
    const packed = zlib.deflateRawSync(data, { level: 9 }), label = Buffer.from(name, 'ascii');
    const common = Buffer.alloc(26); // 두 머리글에 똑같이 들어가는 부분
    [[20, 0], [0, 2], [8, 4], [time, 6], [date, 8], [label.length, 22], [0, 24]].forEach(([v, at]) => common.writeUInt16LE(v, at));
    [[zlib.crc32(data), 10], [packed.length, 14], [data.length, 18]].forEach(([v, at]) => common.writeUInt32LE(v, at));
    const tail = Buffer.alloc(14); // 설명 길이, 디스크, 속성(0x20 = 보통 파일), 자리
    tail.writeUInt32LE(0x20, 6);
    tail.writeUInt32LE(offset, 10);
    parts.push(Buffer.from('PK\x03\x04', 'latin1'), common, label, packed);
    central.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), common, tail, label);
    offset += 30 + label.length + packed.length;
  }
  const list = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(list.length, 12);
  end.writeUInt32LE(offset, 16);
  fs.writeFileSync(out, Buffer.concat([...parts, list, end]));
}

function buildPortable({ nodeExe, license, out }) {
  writeZip(out, [
    { name: 'README.txt', data: readme() },
    { name: 'start.cmd', data: cmdFile('Opens the program.', '', false) },
    { name: 'start-window.cmd', data: cmdFile('Opens the program and keeps it in this window.', ' --foreground', false) },
    { name: 'stop.cmd', data: cmdFile('Stops the program.', ' --stop', true) },
    ...programFiles({ nodeExe, license }).map(({ name, data }) => ({ name: `program/${name}`, data })),
  ]);
}

function buildInstaller({ nodeExe, license, out }) {
  const stage = path.join(DIST, 'stage');
  fs.rmSync(stage, { recursive: true, force: true });
  let bytes = 0;
  for (const { name, data } of programFiles({ nodeExe, license })) {
    const to = path.join(stage, name);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, data);
    bytes += data.length;
  }
  // makensis가 한글 인수를 읽도록 LC_ALL을 준다
  execFileSync('makensis', ['-V2', '-WX', '-INPUTCHARSET', 'UTF8', `-DVER=${APP_VERSION}`, `-DOUT=${out}`, `-DSTAGE=${stage}`,
    `-DSIZE_KB=${Math.ceil(bytes / 1024)}`, 'admin.nsi'],
  { cwd: path.join(ADMIN, 'installer'), stdio: 'inherit', env: { ...process.env, LC_ALL: 'C.UTF-8' } });
}

const sha256 = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');

function checkSum(file, name, sums) {
  const line = sums.split('\n').map(l => l.trim().split(/\s+/)).find(([, n]) => n === name);
  if (!line) throw new Error(`SHASUMS256.txt에 ${name}이 없습니다.`);
  return sha256(file) === line[0];
}

const download = (name, to) => execFileSync('curl', ['-fsSL', '--retry', '3', '-o', to, NODE_URL + name], { stdio: 'inherit' });

// 받아 둔 것이 있어도 쓸 때마다 다시 견준다. 다르면 새로 받고, 그래도 다르면 멈춘다
function nodeFile(name, sums, { cache = CACHE, get = download } = {}) {
  const file = path.join(cache, `v${NODE_VERSION}-${name.replaceAll('/', '-')}`);
  if (fs.existsSync(file) && checkSum(file, name, sums)) return file;
  const tmp = `${file}.tmp`;
  get(name, tmp);
  if (!checkSum(tmp, name, sums)) throw new Error(`받은 ${name}이 SHASUMS256.txt와 다릅니다. 멈춥니다.`);
  fs.renameSync(tmp, file);
  return file;
}

function main() {
  fs.mkdirSync(CACHE, { recursive: true });
  const list = path.join(CACHE, `v${NODE_VERSION}-SHASUMS256.txt`);
  download('SHASUMS256.txt', list);
  const sums = fs.readFileSync(list, 'utf8');
  const nodeExe = nodeFile('win-x64/node.exe', sums);
  const folder = `node-v${NODE_VERSION}-win-x64`, license = path.join(CACHE, `v${NODE_VERSION}-LICENSE`);
  fs.writeFileSync(license, execFileSync('unzip', ['-p', nodeFile(`${folder}.zip`, sums), `${folder}/LICENSE`]));

  const setup = path.join(DIST, `서가조사관리자_설치_${APP_VERSION}.exe`);
  const portable = path.join(DIST, `서가조사관리자_폴더판_${APP_VERSION}.zip`);
  buildInstaller({ nodeExe, license, out: setup });
  buildPortable({ nodeExe, license, out: portable });
  execFileSync('unzip', ['-tqq', portable], { stdio: 'inherit' });
  console.log(`node.exe ${NODE_VERSION}  ${sha256(nodeExe)}`);
  for (const file of [setup, portable]) {
    console.log(`${sha256(file)}  ${path.basename(file)}  ${(fs.statSync(file).size / 1024 / 1024).toFixed(1)}MB`);
  }
}

if (require.main === module) main();

module.exports = { buildPortable, checkSum, nodeFile, collect };
