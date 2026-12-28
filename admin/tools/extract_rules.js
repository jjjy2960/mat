'use strict';
// 조사 프로그램 v174의 HTML에서 규칙 묶음을 뽑는다 → admin/rules/v174.js, v174.meta.json (설계 3.1)
//   npm run admin:rules -- <v174 HTML 경로>
// 나온 것은 조사 프로그램의 코드이므로 커밋하지 않는다.
//
// 앱의 맨 바깥 선언에서 뿌리 함수가 쓰는 것을 이름으로 따라가 모은다. 지역 이름이 같아서 딸려 오는 것은
// 해가 없지만 빠지는 것은 해롭기 때문이다. 앱이 켜질 때 그 선언을 고치는 문장(TS.chk=…)도 함께 넣는다.
// 빼면 고치기 전의 옛 모양으로 판정한다. 넣는 것으로 풀리지 않으면 멈춘다.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { Linter } = require('eslint');

const HTML_SHA256 = '71d5e1fd467a0d49aeec0f0c30d63ef6ab2c93f95c09f41071da6e13bbc5ec1e'; // v174
const RULES = path.join(__dirname, '..', 'rules');

// 화면이 필요해 끊는 이름. 문맥을 만드는 쪽이 대역을 준다
const BUNDLES = {
  agg: {
    roots: ['hubData', 'ledStats', 'expiry', 'yEnd151', 'locOf', 'qtyOf', 'dNow58', 'okChanged', 'ledDiff', 'onePage145',
      'dupMv159', 'auditData', 'merged124', 'sameConf124', 'stName91', 'gone163'],
    cut: ['zones', 'flush', 'quiet', 'markMeta', 'BUILD_YEAR', 'yearNow126'],
  },
  merge: {
    roots: ['prepareStage', 'migrate', 'mvLoop159', 'volFollow124', 'sameConf124', 'rawWork39'],
    cut: ['zones', 'flush', 'quiet', 'markMeta', 'waitUI', 'stopWait', 'delayFrame', 'MergeGuard53', 'mode44', 'invalidate',
      'regDev', 'keepDraw115', 'busyImport', 'ro65', 'toast', 'modal', 'renderCodes', 'ask61', 'renderDraw44', 'MapP',
      'ckOpen', 'setShelf', 'go', 'schedule', 'BUILD_YEAR', 'yearNow126'],
  },
};

// 묶음 밖에서 와도 되는 이름
const OUTSIDE = ['document', 'localStorage', 'crypto', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'ResizeObserver'];
// 화면에 닿는 이름과, 그것을 써도 된다고 확인한 선언. 다른 선언이 쓰기 시작하면 끊을지 사람이 정해야 한다
const SCREEN = ['document', 'localStorage', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'ResizeObserver', '$', '$$'];
const SCREEN_OK = ['$', '$$', 'Plan121', 'join30Given'];
// 입력하고 저장하는 동안 바뀌는 앱의 상태라고 확인한 const. 규칙이 아니므로 묶음 밖에서 고쳐도 된다
const STATE = ['F', 'CKd', 'unsaved', 'pendItems', 'dirty38', 'noInv88'];

const LANGUAGE = { ecmaVersion: 'latest', sourceType: 'script' };

// ---- 읽기

// ESLint로 읽는다(속의 해석기는 acorn). 이름이 어느 선언의 것인지까지 알려 준다
function parse(text) {
  const linter = new Linter();
  const bad = linter.verify(text, [{ languageOptions: LANGUAGE, linterOptions: { reportUnusedDisableDirectives: 'off' } }]).find(m => m.fatal);
  if (bad) throw new Error(`스크립트를 읽지 못했습니다(${bad.line}줄): ${bad.message}`);
  return linter.getSourceCode();
}

function scriptWith(html, mark) {
  const found = [...html.matchAll(/<script\b[^>]*>([^]*?)<\/script\b/gi)].filter(m => m[1].includes(mark));
  if (found.length !== 1) throw new Error(`'${mark}'가 든 <script>가 ${found.length}개입니다. 하나여야 합니다.`);
  return { text: found[0][1], line: html.slice(0, found[0].index + found[0][0].indexOf(found[0][1])).split('\n').length };
}

const isFunction = node => /Function/.test(node?.type);

// 문장이 감싼 것이면 그 안의 블록. { … }, (() => { … })(), !function () { … }()
function wrapped(statement) {
  if (statement.type === 'BlockStatement') return statement;
  let e = statement.expression;
  while (e?.argument) e = e.argument;
  while (e?.type === 'CallExpression') e = isFunction(e.callee) ? e.callee : e.callee.object;
  return isFunction(e) && e.body.type === 'BlockStatement' ? e.body : null;
}

function appBlock(program) {
  let block = program;
  while (block.body.length < 20) {
    const inner = block.body.map(wrapped).filter(Boolean).sort((a, b) => b.body.length - a.body.length)[0];
    if (!inner) throw new Error('앱의 맨 바깥 블록을 찾지 못했습니다.');
    block = inner;
  }
  return block;
}

// 구조 분해까지 이름을 모두 꺼낸다
function names(pattern) {
  switch (pattern?.type) {
    case 'Identifier': return [pattern.name];
    case 'ObjectPattern': return pattern.properties.flatMap(p => names(p.value ?? p.argument));
    case 'ArrayPattern': return pattern.elements.flatMap(names);
    case 'AssignmentPattern': return names(pattern.left);
    case 'RestElement': return names(pattern.argument);
    default: return [];
  }
}

// 맨 바깥 문장을 조각으로 나눈다. 조각은 통째로 넣거나 뺀다. 이름이 없는 조각은 켜질 때 도는 문장이다
function pieces(block) {
  return block.body.flatMap(node => {
    if (node.type === 'FunctionDeclaration' || node.type === 'ClassDeclaration') return { node, names: [node.id.name] };
    if (node.type === 'VariableDeclaration') return node.declarations.map(d => ({ node: d, names: names(d.id), kind: node.kind }));
    return { node, names: [] };
  });
}

// ---- 따라가기

function children(node, keys) {
  return (keys[node.type] ?? []).flatMap(k => node[k]).filter(Boolean);
}

// 조각에 나오는 이름 모두. 속성 이름과 객체 열쇠는 뺀다
function mentioned(node, keys, out = new Set()) {
  if (node.type === 'Identifier') out.add(node.name);
  for (const child of children(node, keys)) {
    const label = !node.computed && ((node.type === 'MemberExpression' && child === node.property)
      || (node.type === 'Property' && child === node.key && child !== node.value));
    if (!label) mentioned(child, keys, out);
  }
  return out;
}

// 받은 함수를 그 자리에서 부르는 것들
const NOW = /^(forEach|map|filter|flatMap|reduce|some|every|find|findIndex|sort)$/;

// 앱이 켜질 때 도는 자리인가. 함수 안이면 나중에 돈다. 곧바로 부르는 함수는 아니다
function atStart(node, block) {
  for (let n = node; n !== block; n = n.parent) {
    if (!isFunction(n)) continue;
    const call = n.parent;
    if (call.type !== 'CallExpression') return false;
    if (call.callee !== n && !NOW.test(call.callee.property?.name)) return false;
  }
  return true;
}

// 값을 받는 자리인가: 대입, ++, delete, 구조 분해, for의 왼쪽
function isTarget(n) {
  const p = n.parent;
  switch (p.type) {
    case 'AssignmentExpression': case 'AssignmentPattern': case 'ForInStatement': case 'ForOfStatement': return p.left === n;
    case 'UpdateExpression': case 'RestElement': case 'ArrayPattern': return true;
    case 'UnaryExpression': return p.operator === 'delete';
    case 'Property': return p.parent.type === 'ObjectPattern' && p.value === n;
    default: return false;
  }
}

const CHANGES = /^(push|pop|shift|unshift|splice|sort|reverse|fill|copyWithin|set|add|delete|clear)$/;

// 이 자리에서 이름의 값이나 속을 고치는가
function changes(reference) {
  const id = reference.identifier;
  if (reference.isWrite() && !reference.init) return true;
  let n = id;
  for (;;) {
    const p = n.parent;
    if (p.type === 'MemberExpression' && p.object === n) n = p;
    else if (p.type === 'CallExpression' && p.callee === n && /^(get|at|find)$/.test(n.property?.name)) n = p; // 꺼낸 것의 속
    else break;
  }
  const p = n.parent;
  if (n !== id) return isTarget(n) || (p.type === 'CallExpression' && p.callee === n && CHANGES.test(n.property?.name));
  return p.type === 'CallExpression' && p.arguments[0] === id && /^(Object|Reflect)$/.test(p.callee.object?.name)
    && /^(assign|define|set|delete)/.test(p.callee.property.name);
}

function readApp(html) {
  const script = scriptWith(html, 'function prepareStage');
  const source = parse(script.text);
  const { scopeManager, visitorKeys } = source;
  const block = appBlock(source.ast);
  const all = pieces(block);
  const byName = new Map();
  for (const piece of all) for (const name of piece.names) byName.set(name, [...(byName.get(name) ?? []), piece]);

  // const·let·함수는 블록의 것이고 var는 그 바깥의 것이다
  const scope = scopeManager.acquire(block) ?? scopeManager.acquire(block.parent, true);
  const variables = new Map([...scope.variableScope.variables, ...scope.variables].filter(v => byName.has(v.name)).map(v => [v.name, v]));
  return {
    source, block, pieces: all, byName, variables, line: script.line,
    text: node => source.getText(node),
    mentioned: node => mentioned(node, visitorKeys),
  };
}

const within = (outer, node) => node.range[0] >= outer.range[0] && node.range[1] <= outer.range[1];

// 이름을 고치는 자리들
const changesOf = (app, name) => app.variables.get(name).references.filter(changes).map(r => r.identifier);

// 이름 하나의 선언. 같은 이름의 함수가 여럿이면 앱처럼 마지막 것
function declaration(app, name) {
  const found = app.byName.get(name);
  if (found.length > 1 && !found.every(p => p.node.type === 'FunctionDeclaration')) throw new Error(`'${name}'을 여러 번 선언합니다. 어느 것이 남는지 알 수 없습니다.`);
  return found.at(-1);
}

// 켜질 때 고친 속이 묶음의 다른 코드에 닿는가. 고치기 전에 Object.keys(이름)으로 열쇠만 베껴 간 것이 전부면 닿지 않는다.
// v174의 TS가 그렇다. 합치기는 TS의 열쇠 차례만 쓰고, 나중에 붙는 표시용 함수(TS.chk=…)는 부르지 않는다
function reaches(app, name, change, taken) {
  const patch = app.pieces.find(p => within(p.node, change));
  return app.variables.get(name).references.map(r => r.identifier).some(id => {
    const user = app.pieces.find(p => within(p.node, id));
    if (user === patch || !taken.has(user) || (user.names.includes(name) && within(user.node.id, id))) return false;
    const { parent } = id;
    const keysOnly = parent.type === 'CallExpression' && parent.arguments[0] === id && app.text(parent.callee) === 'Object.keys';
    return !(keysOnly && id.range[0] < change.range[0] && atStart(id, app.block));
  });
}

function collect(app, roots, cut) {
  for (const name of roots) if (!app.byName.has(name)) throw new Error(`뿌리 함수 '${name}'이 HTML에 없습니다.`);
  for (const name of cut) if (!app.byName.has(name)) throw new Error(`끊을 이름 '${name}'이 HTML에 없습니다. 이름이 바뀌었는지 보세요.`);
  const taken = new Set(), decls = new Set();
  const take = piece => {
    if (taken.has(piece)) return;
    taken.add(piece);
    for (const name of piece.names) {
      if (cut.includes(name)) throw new Error(`끊을 이름 '${name}'이 필요한 이름과 한 선언에 있습니다.`);
      decls.add(name);
    }
    app.mentioned(piece.node).forEach(follow);
  };
  const follow = name => {
    if (app.byName.has(name) && !cut.includes(name)) take(declaration(app, name));
  };
  roots.forEach(follow);
  // 켜질 때 고치는 문장을 넣으면 새 이름이 딸려 오고, 닿지 않던 것이 닿을 수 있다. 더 늘지 않을 때까지 다시 본다
  for (let before = -1; before !== taken.size;) {
    before = taken.size;
    for (const name of decls) {
      for (const id of changesOf(app, name)) {
        if (atStart(id, app.block) && (roots.includes(name) || reaches(app, name, id, taken))) take(app.pieces.find(p => within(p.node, id)));
      }
    }
  }
  return { taken: app.pieces.filter(p => taken.has(p)), decls };
}

// ---- 확인

const lineOf = (app, node) => node.loc.start.line + app.line - 1;

// 켜질 때 묶음 밖에서 다른 이름으로 넘기면(const t=TS) 그 이름으로 고치는 것을 놓친다
function checkAlias(app, { taken, decls }) {
  for (const name of decls) {
    if (!/^(Object|Array|New)Expression$/.test(declaration(app, name).node.init?.type)) continue;
    for (const { identifier: id } of app.variables.get(name).references) {
      const { parent } = id;
      const reads = (parent.type === 'MemberExpression' && parent.object === id)
        || (parent.type === 'CallExpression' && /^Object\.(keys|values|entries)$/.test(app.text(parent.callee)));
      if (reads || !atStart(id, app.block) || taken.some(p => within(p.node, id))) continue;
      throw new Error(`'${name}'을 묶음 밖에서 다른 이름으로 넘깁니다(HTML ${lineOf(app, id)}줄). 거기서 고치는지 사람이 보아야 합니다.`);
    }
  }
}

// 켜질 때 고치는 것은 collect가 넣었다. 켜진 뒤에 고치면 어느 때의 모양이 맞는지 알 수 없다. 함수는 누가 고치든 안 되고,
// const의 속은 묶음 안의 코드가 고치는 것은 괜찮다(함께 뽑혔으므로). let의 값은 앱의 상태다
function checkPatched(app, { taken, decls }) {
  for (const name of decls) {
    const { node, kind } = declaration(app, name);
    const code = isFunction(node) || isFunction(node.init) || node.type === 'ClassDeclaration';
    if (!code && (kind !== 'const' || STATE.includes(name))) continue;
    const late = changesOf(app, name).find(id => !atStart(id, app.block) && (code || !taken.some(p => within(p.node, id))));
    if (late) throw new Error(`'${name}'을 켜진 뒤에 고칩니다(HTML ${lineOf(app, late)}줄). 옛 모양으로 뽑힙니다.`);
  }
}

function checkScreen(app, { taken }) {
  for (const { node, names: own } of taken) {
    const touched = SCREEN.filter(name => app.mentioned(node).has(name));
    if (touched.length && !own.some(name => SCREEN_OK.includes(name))) {
      throw new Error(`화면에 닿는 코드가 새로 딸려 왔습니다: ${own.join(', ') || '이름 없는 문장'}(HTML ${lineOf(app, node)}줄)이 ${touched.join(', ')}을 씁니다. 끊을지 정하세요.`);
    }
  }
}

// 묶음 안에 선언이 없는 이름. typeof로만 보는 것도 센다. 앱에는 있는데 여기에는 없으면 다르게 돌기 때문이다
function freeNames(code) {
  const messages = new Linter().verify(code, [{ languageOptions: LANGUAGE, rules: { 'no-undef': ['error', { typeof: true }] } }]);
  const found = messages.map(m => {
    if (m.ruleId !== 'no-undef') throw new Error(`묶음의 문법이 틀렸습니다(${m.line}줄): ${m.message}`);
    return /^'(.+?)'/.exec(m.message)[1];
  });
  return [...new Set(found)].sort();
}

// ---- 내보내기

function write(app, { node, names: own, kind }) {
  const text = app.text(node);
  if (kind) return `var ${text};`; // const·let이면 vm 문맥의 바깥에서 보이지 않는다
  if (node.type === 'ClassDeclaration') return `var ${own[0]}=${text};`;
  return node.type === 'FunctionDeclaration' ? text : `${text};`;
}

function bundle(app, { roots, cut }) {
  const found = collect(app, roots, cut);
  checkAlias(app, found);
  checkPatched(app, found);
  const code = found.taken.map(piece => write(app, piece)).join('\n');
  const unknown = freeNames(code).filter(name => !cut.includes(name) && !OUTSIDE.includes(name));
  if (unknown.length) throw new Error(`묶음 밖의 모르는 이름이 있습니다: ${unknown.join(', ')}`);
  checkScreen(app, found);
  const patches = found.taken.filter(p => !p.names.length).map(p => ({ line: lineOf(app, p.node), code: app.text(p.node).slice(0, 60) }));
  return { code, meta: { roots, cut, decls: found.taken.flatMap(p => p.names), patches } };
}

function literal(app, name) {
  const value = app.byName.get(name)?.at(-1).node.init?.value;
  if (typeof value !== 'string') throw new Error(`'${name}'의 값을 읽지 못했습니다.`);
  return value;
}

const sha256 = data => createHash('sha256').update(data).digest('hex');

// HTML 글 → {code: {agg, merge}, meta}. 어느 판인지는 보지 않는다(명령이 본다)
function extract(html, bundles = BUNDLES) {
  const app = readApp(html);
  const version = /<meta name="app-version" content="((\d{4})-[^"]+)">/.exec(html);
  if (!version) throw new Error('HTML에 app-version이 없습니다.');
  const made = Object.entries(bundles).map(([key, plan]) => [key, bundle(app, plan)]);
  return {
    code: Object.fromEntries(made.map(([key, b]) => [key, b.code])),
    meta: {
      html_sha256: sha256(html),
      app_version: version[1],
      ver: literal(app, 'VER'),
      year: Number(version[2]),
      bundles: Object.fromEntries(made.map(([key, b]) => [key, b.meta])),
    },
  };
}

// 둘 다 임시 이름으로 쓴 뒤 바꾼다. 실패하면 옛것을 되돌린다. 같은 HTML이면 늘 같은 바이트가 나온다
function save({ code, meta }, dir = RULES) {
  const files = [
    ['v174.js', `// 만들어지는 파일(npm run admin:rules). 조사 프로그램의 코드이므로 커밋하지 않는다\nmodule.exports = ${JSON.stringify(code, null, 1)};\n`],
    ['v174.meta.json', `${JSON.stringify(meta, null, 1)}\n`],
  ].map(([name, text]) => {
    const to = path.join(dir, name);
    return { to, text, tmp: to.replace('v174.', `v174.tmp-${process.pid}.`), old: fs.existsSync(to) ? fs.readFileSync(to) : null };
  });
  fs.mkdirSync(dir, { recursive: true });
  const done = [];
  try {
    for (const { tmp, text } of files) fs.writeFileSync(tmp, text);
    for (const file of files) {
      fs.renameSync(file.tmp, file.to);
      done.push(file);
    }
  } catch (e) {
    for (const { to, old } of done) {
      if (old) fs.writeFileSync(to, old);
      else fs.rmSync(to, { force: true });
    }
    throw e;
  } finally {
    for (const { tmp } of files) fs.rmSync(tmp, { force: true });
  }
}

// ---- 명령

const USAGE = '쓰는 법: npm run admin:rules -- <v174 HTML 경로>\n경로에 빈칸이나 괄호가 있으면 따옴표로 감싸 주세요.';

function runTests(file) {
  const tests = path.join(__dirname, '..', 'tests', 'html', '*.test.js');
  const { status } = spawnSync(process.execPath, ['--disable-warning=ExperimentalWarning', '--test', tests],
    { stdio: 'inherit', env: { ...process.env, SLR_HTML: path.resolve(file) } });
  return status ?? 1;
}

// --test: 뽑은 뒤 HTML이 필요한 시험까지 돌린다(npm run admin:rules)
function main(args) {
  const test = args[0] === '--test', files = test ? args.slice(1) : args;
  if (files.length !== 1 || files[0].startsWith('-')) {
    console.error(USAGE);
    return 1;
  }
  const [file] = files;
  try {
    const bytes = fs.readFileSync(file);
    if (sha256(bytes) !== HTML_SHA256) {
      console.error(`v174 HTML이 아닙니다. SHA-256이 다릅니다.\n  받은 것: ${sha256(bytes)}\n  v174:   ${HTML_SHA256}\n바꾼 것은 없습니다.`);
      return 1;
    }
    const made = extract(bytes.toString('utf8'));
    save(made);
    for (const [key, { decls, patches }] of Object.entries(made.meta.bundles)) {
      console.log(`${key}: 선언 ${decls.length}개, 켜질 때 고치는 문장 ${patches.length}개, ${made.code[key].length}자`);
    }
  } catch (e) {
    console.error(`${e.code === 'ENOENT' ? `파일이 없습니다: ${path.resolve(file)}` : `뽑지 못했습니다: ${e.message}`}\n바꾼 것은 없습니다.`);
    return 1;
  }
  return test ? runTests(file) : 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { extract, freeNames, save, OUTSIDE };
