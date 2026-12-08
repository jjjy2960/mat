// 서가목록작성.html 만들기: app/ 조각을 합쳐 src/서가목록작성.html 한 파일로 씁니다.
// 실행: node tools/build_app.js           만들기
//       node tools/build_app.js --check   src/서가목록작성.html이 app/ 조각과 같은지만 확인 (다르면 끝 코드 1)
// 규칙
//  - app/shell.html의 `<!--#include 경로-->` 줄을 그 파일 내용으로 바꿉니다 (줄 단위, 그대로).
//  - 판 번호는 app/VERSION 한 곳에만 적습니다. vendor/ 밖 조각의 `@VER@`가 그 값으로 바뀝니다.
//  - 사용 허가 자리표시 `const LIC_PUB='';`, `const LIC_EMBED='';`는 결과에 꼭 한 번씩 있어야 합니다
//    (관리자 도구가 원본으로 받아 PC 파일을 만들 때 씀).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), APP = path.join(ROOT, 'app'), OUT = path.join(ROOT, 'src', '서가목록작성.html');

function build() {
  const ver = fs.readFileSync(path.join(APP, 'VERSION'), 'utf8').trim();
  if (!/^\d{4}-\d{2}-\d{2}-\d+$/.test(ver)) throw new Error(`app/VERSION 모양이 이상합니다: ${ver}`);
  const used = new Set();
  const lines = fs.readFileSync(path.join(APP, 'shell.html'), 'utf8').split('\n');
  if (lines[lines.length - 1] !== '') throw new Error('app/shell.html은 줄바꿈으로 끝나야 합니다');
  lines.pop();
  let out = '';
  for (const l of lines) {
    const m = /^<!--#include (\S+)-->$/.exec(l);
    if (!m) { out += l.replace(/@VER@/g, ver) + '\n'; continue; }
    const rel = m[1], file = path.join(APP, rel);
    if (!file.startsWith(APP + path.sep) || !fs.existsSync(file)) throw new Error(`없는 조각: ${rel}`);
    if (used.has(rel)) throw new Error(`같은 조각을 두 번 넣음: ${rel}`);
    used.add(rel);
    let t = fs.readFileSync(file, 'utf8');
    if (!t.endsWith('\n')) t += '\n';
    out += rel.startsWith('vendor/') ? t : t.replace(/@VER@/g, ver);
  }
  // app/ 안에 있는데 shell에 안 넣은 조각이 있으면 알려 줌 (빠뜨림 방지)
  const all = [];
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(js|css|html)$/.test(e.name) && e.name !== 'shell.html') all.push(path.relative(APP, p).split(path.sep).join('/')); } })(APP);
  const missing = all.filter(f => !used.has(f));
  if (missing.length) throw new Error(`shell.html에 넣지 않은 조각: ${missing.join(', ')}`);
  for (const ph of ["const LIC_PUB='';", "const LIC_EMBED='';"]) {
    const n = out.split(ph).length - 1;
    if (n !== 1) throw new Error(`자리표시 ${ph}가 ${n}번 있습니다 (꼭 한 번)`);
  }
  if (out.includes('@VER@')) throw new Error('바뀌지 않은 @VER@가 남았습니다 (vendor/ 안에 넣었는지 확인)');
  return { out, ver, parts: used.size };
}

try {
  const { out, ver, parts } = build();
  if (process.argv.includes('--check')) {
    const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
    if (cur !== out) { console.error('src/서가목록작성.html이 app/ 조각과 다릅니다. `node tools/build_app.js`로 다시 만드세요.'); process.exit(1); }
    console.log(`최신입니다 (판 ${ver}, 조각 ${parts}개)`);
  } else {
    fs.writeFileSync(OUT, out);
    console.log(`src/서가목록작성.html 만듦 · 판 ${ver} · 조각 ${parts}개 · ${(Buffer.byteLength(out) / 1048576).toFixed(2)}MB`);
  }
} catch (e) { console.error('만들기 실패: ' + e.message); process.exit(1); }
