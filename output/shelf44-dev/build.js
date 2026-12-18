// Shelf44.html 만들기: src/ 조각을 합쳐 한 파일(단일 HTML)로 씁니다.
// 실행: node build.js            → ../Shelf44.html 을 새로 씀
//       node build.js --check    → 만들어 본 결과가 ../Shelf44.html 과 같은지만 확인 (다르면 끝 코드 1)
//       node build.js --out 경로 → 다른 곳에 씀 (시험용)
// 규칙
//  - src/shell.html 의 `<!--#include 경로-->` 줄을 그 파일 내용으로 바꿉니다 (줄 단위, 한 글자도 고치지 않음).
//  - vendor/ 밖 조각의 `@LABEL@`(화면에 보이는 수정본 이름), `@META@`(meta app-version)를 src/VERSION.json 값으로 바꿉니다.
//  - 조각은 모두 한 번씩만 써야 하고, src/app/ 의 파일이 하나라도 빠지면 멈춥니다.
//  - 앱 스크립트는 하나의 블록 `{ ... }` 안에 순서대로 이어 붙습니다. 조각은 ES 모듈이 아니므로
//    파일 이름 앞 번호 순서가 곧 실행 순서입니다. 순서를 바꾸지 마세요.
//  - v39: 이 블록은 일부러 느슨한(sloppy) 모드로 돕니다. 블록 안 function 선언이 window 전역이 되고
//    시험(page.evaluate)이 그것에 기댑니다. 'use strict'를 넣어 엄격 모드로 바꾸지 마세요.
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, 'src');
// 12-15R23: JS가 바로 쓰는 #id가 화면에 없으면 시작이 통째로 멈추므로, 만들기 전에 막습니다(tools/idcheck.js).
{const r=require('child_process').spawnSync(process.execPath,[path.join(__dirname,'tools','idcheck.js')],{encoding:'utf8'});if(r.status){console.error(r.stdout);process.exit(1)}}
const args = process.argv.slice(2);
const OUT = args.includes('--out') ? path.resolve(args[args.indexOf('--out') + 1]) : path.join(__dirname, '..', 'Shelf44.html');
const V = JSON.parse(fs.readFileSync(path.join(SRC, 'VERSION.json'), 'utf8'));
if (!/^[0-9A-Za-z-]+$/.test(V.label) || !/^\d{4}-\d{2}-\d{2}-\d+$/.test(V.meta)) throw new Error('VERSION.json 값 모양이 이상합니다');

function build() {
  const used = new Set();
  const lines = fs.readFileSync(path.join(SRC, 'shell.html'), 'utf8').replace(/\r\n/g, '\n').split('\n'); // v38: 윈도에서 CRLF로 받아도 조각을 찾게
  if (lines.pop() !== '') throw new Error('shell.html은 줄바꿈으로 끝나야 합니다');
  const out = [];
  const sub = t => t.replace(/@LABEL@/g, V.label).replace(/@META@/g, V.meta);
  for (const l of lines) {
    const m = /^<!--#include (\S+)-->$/.exec(l);
    if (!m) { out.push(sub(l) + '\n'); continue; }
    const rel = m[1], file = path.join(SRC, rel);
    if (!file.startsWith(SRC + path.sep) || !fs.existsSync(file)) throw new Error('없는 조각: ' + rel);
    if (used.has(rel)) throw new Error('같은 조각을 두 번 넣음: ' + rel);
    used.add(rel);
    let t = fs.readFileSync(file, 'utf8');
    if (!rel.startsWith('vendor/')) t = t.replace(/\r\n/g, '\n');
    if (!t.endsWith('\n')) throw new Error(rel + '은 줄바꿈으로 끝나야 합니다');
    out.push(rel.startsWith('vendor/') ? t : sub(t));
  }
  const apps = fs.readdirSync(path.join(SRC, 'app')).filter(f => f.endsWith('.js')).map(f => 'app/' + f);
  const missing = apps.filter(f => !used.has(f));
  if (missing.length) throw new Error('shell.html에 넣지 않은 조각: ' + missing.join(', '));
  const order = [...used].filter(f => f.startsWith('app/'));
  if (order.join() !== [...order].sort().join()) throw new Error('app 조각은 번호 순서대로 넣어야 합니다');
  const html = out.join('');
  for (const tok of ['@LABEL@', '@META@']) if (html.includes(tok)) throw new Error('바꾸지 못한 표시: ' + tok);
  return html;
}

const html = build();
if (args.includes('--check')) {
  const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (cur === html) { console.log('같음: ' + path.basename(OUT)); process.exit(0); }
  let i = 0; while (i < cur.length && cur[i] === html[i]) i++;
  console.log('다름: 처음 다른 곳 ' + i + '번째 글자\n  지금: ' + JSON.stringify(cur.slice(i, i + 80)) + '\n  새로: ' + JSON.stringify(html.slice(i, i + 80)));
  process.exit(1);
}
fs.writeFileSync(OUT, html);
console.log('만듦: ' + OUT + ' (' + (Buffer.byteLength(html) / 1048576).toFixed(2) + 'MB, 수정본 ' + V.label + ')');
