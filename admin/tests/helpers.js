'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const NO_DATA = '규칙 묶음을 먼저 만드세요: npm run admin:rules -- <v174 HTML 경로>';
const FIXTURES = path.join(__dirname, 'fixtures');
const BIG = path.join(__dirname, 'corpus', 'big');

// 시험이 끝나면 지워지는 빈 폴더
function tmpHome(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shelf-admin-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }));
  return dir;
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

module.exports = { tmpHome, fx, big };
