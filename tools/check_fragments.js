// 조각 경계 검사: app/js 조각은 모두 한 <script>, 한 블록({ … })을 같이 씁니다.
// 그래서 한 조각의 실수가 다른 조각을 조용히 망가뜨릴 수 있습니다. 이 도구가 빌드 전에 잡습니다.
//   - 같은 이름을 두 조각(또는 한 조각에서 두 번) 선언: 뒤의 function이 앞의 것을 조용히 덮음
//   - 어디에도 선언되지 않은 이름을 씀: 그 줄에 닿는 순간 오류 (오타·지운 함수)
//   - 같은 객체에 같은 키 두 번, const에 다시 대입 등 ESLint 기본 오류
// 그리고 docs/조각_의존.md 에 ‘어느 조각이 어느 조각의 무엇을 쓰는지’ 지도를 씁니다.
// 실행: node tools/check_fragments.js          검사 + 지도 쓰기 (문제가 있으면 끝 코드 1)
//       node tools/check_fragments.js --check  검사만 (지도가 낡았으면 끝 코드 1)
// 처음 한 번: npm install (개발용 ESLint. 배포 HTML에는 들어가지 않음)
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), APP = path.join(ROOT, 'app');
let Linter, globals;
try { ({ Linter } = require('eslint')); globals = require('globals'); }
catch (e) { console.error('ESLint가 없습니다. 저장소 맨 위에서 `npm install`을 한 번 실행하세요.'); process.exit(2); }

const SHELLS = ['shell.html', 'shell-tablet.html'];
/* HTML 밖(다른 <script>)에서 오는 이름 */
const EXTRA_GLOBALS = { XLSX: 'readonly', ExcelJS: 'readonly' };

/* shell에서 우리 조각이 들어가는 <script> 하나를 찾아, 조각 순서대로 이어 붙임 (조각별 시작 위치 기억) */
function program(shell) {
  const lines = fs.readFileSync(path.join(APP, shell), 'utf8').split('\n');
  const parts = []; let code = '';
  for (const l of lines) {
    const m = /^<!--#include (js\/\S+\.js)-->$/.exec(l); if (!m) continue;
    const t = fs.readFileSync(path.join(APP, m[1]), 'utf8');
    parts.push({ name: m[1].slice(3), start: code.length, line: code.split('\n').length });
    code += t.endsWith('\n') ? t : t + '\n';
  }
  return { code, parts };
}
const partAt = (parts, pos) => { let p = parts[0]; for (const x of parts) if (x.start <= pos) p = x; else break; return p; };

function analyze(shell) {
  const { code, parts } = program(shell);
  const linter = new Linter();
  const msgs = linter.verify(code, [{
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals: { ...globals.browser, ...EXTRA_GLOBALS } },
    rules: { 'no-undef': ['error', { typeof: false }], 'no-redeclare': 'error', 'no-dupe-keys': 'error', 'no-const-assign': 'error', 'no-func-assign': 'error', 'no-dupe-args': 'error', 'no-unreachable': 'error' },
  }], { filename: shell + '.js' });
  const where = m => { if (!m.line) return shell; const pos = code.split('\n').slice(0, m.line - 1).join('\n').length + 1; const p = partAt(parts, pos); return `${p.name}:${m.line - p.line + 1}`; };
  const problems = msgs.map(m => `${where(m)}  ${m.message}${m.ruleId ? ` (${m.ruleId})` : ''}`);
  const src = linter.getSourceCode(); if (!src) return { problems, decl: new Map(), uses: new Map(), parts };

  /* 함께 쓰는 블록: 맨 위 { … } (01-core가 열고 11-boot가 닫음) */
  const blk = src.ast.body.find(n => n.type === 'BlockStatement');
  if (!blk) { problems.push(`${shell}: 함께 쓰는 블록 { … }을 찾지 못했습니다`); return { problems, decl: new Map(), uses: new Map(), parts }; }
  /* 블록 바로 안의 선언을 조각별로 모으고, 같은 이름 두 번은 문제로 */
  const decl = new Map();   // 이름 → 조각
  const add = (name, node) => { const p = partAt(parts, node.range[0]).name;
    if (decl.has(name)) problems.push(`${p}  ‘${name}’을 다시 선언합니다 (이미 ${decl.get(name)}에 있음). 뒤의 것이 앞의 것을 덮거나 오류가 납니다`);
    else decl.set(name, p); };
  for (const n of blk.body) {
    if (n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') add(n.id.name, n);
    else if (n.type === 'VariableDeclaration') for (const d of n.declarations) { const ids = []; (function pat(x) { if (!x) return; if (x.type === 'Identifier') ids.push(x); else if (x.type === 'ObjectPattern') x.properties.forEach(p => pat(p.value || p.argument)); else if (x.type === 'ArrayPattern') x.elements.forEach(pat); else if (x.type === 'AssignmentPattern') pat(x.left); else if (x.type === 'RestElement') pat(x.argument); })(d.id); ids.forEach(i => add(i.name, i)); }
  }
  /* 어느 조각이 어느 조각의 이름을 쓰는지: 블록 스코프 변수의 참조를 위치로 조각에 매김 */
  const uses = new Map();   // 쓰는 조각 → Map(선언 조각 → Set(이름))
  const sc = src.scopeManager.acquire(blk);
  if (sc) for (const v of sc.variables) {
    const owner = decl.get(v.name); if (!owner) continue;
    for (const r of v.references) { const user = partAt(parts, r.identifier.range[0]).name; if (user === owner) continue;
      if (!uses.has(user)) uses.set(user, new Map()); const m = uses.get(user); if (!m.has(owner)) m.set(owner, new Set()); m.get(owner).add(v.name); }
  }
  return { problems, decl, uses, parts };
}

const results = SHELLS.map(s => [s, analyze(s)]);
let bad = 0;
for (const [s, r] of results) {
  if (r.problems.length) { bad += r.problems.length; console.log(`✗ ${s}: 문제 ${r.problems.length}개`); r.problems.forEach(p => console.log('   ' + p)); }
  else console.log(`✓ ${s}: 조각 ${r.parts.length}개 · 함께 쓰는 이름 ${r.decl.size}개 · 겹침·정의 안 된 이름 없음`);
}

/* 의존 지도 (PC 판 기준 + 태블릿 판에만 있는 조각) */
function mapDoc() {
  const [, pc] = results[0], [, tb] = results[1];
  const rows = [];
  const names = [...new Set([...pc.parts.map(p => p.name), ...tb.parts.map(p => p.name)])];
  for (const n of names) {
    const r = pc.parts.some(p => p.name === n) ? pc : tb;
    const own = [...r.decl.entries()].filter(([, p]) => p === n).length;
    const u = r.uses.get(n) || new Map();
    const usedBy = [...r.uses.entries()].filter(([, m]) => m.has(n)).map(([k]) => k);
    rows.push(`| ${n} | ${own} | ${[...u.entries()].sort((a, b) => b[1].size - a[1].size).map(([k, s]) => `${k}(${s.size})`).join(', ') || '-'} | ${usedBy.length} |`);
  }
  const top = [...pc.decl.entries()].map(([name, p]) => [name, p, [...pc.uses.values()].filter(m => m.has(p) && m.get(p).has(name)).length]).sort((a, b) => b[2] - a[2]).slice(0, 15);
  return `# 조각 의존 지도

\`node tools/check_fragments.js\`가 만듭니다. 손으로 고치지 마세요.

모든 \`app/js\` 조각은 한 \`<script>\`의 한 블록을 같이 씁니다. 아래 표는 조각마다
**스스로 선언한 이름 수**, **다른 조각에서 가져다 쓰는 것**(괄호 안은 이름 수), **이 조각을 쓰는 조각 수**입니다.
이름을 바꾸거나 지울 때 ‘이 조각을 쓰는 조각’을 먼저 확인하세요.

| 조각 | 선언 | 가져다 쓰는 조각 (이름 수) | 이 조각을 쓰는 조각 수 |
|---|---|---|---|
${rows.join('\n')}

## 가장 많은 조각이 쓰는 이름 (PC 판)

| 이름 | 선언한 조각 | 쓰는 조각 수 |
|---|---|---|
${top.map(([n, p, c]) => `| \`${n}\` | ${p} | ${c} |`).join('\n')}
`;
}
const DOC = path.join(ROOT, 'docs', '조각_의존.md'), doc = mapDoc();
if (process.argv.includes('--check')) {
  const cur = fs.existsSync(DOC) ? fs.readFileSync(DOC, 'utf8') : '';
  if (cur !== doc) { console.log('✗ docs/조각_의존.md가 낡았습니다. `node tools/check_fragments.js`로 다시 만드세요'); bad++; }
} else { fs.writeFileSync(DOC, doc); console.log('docs/조각_의존.md 씀'); }
process.exit(bad ? 1 : 0);
