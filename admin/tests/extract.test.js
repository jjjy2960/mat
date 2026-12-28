'use strict';
// 추출기의 규칙을 작은 가짜 앱으로 본다. v174로 보는 시험은 html/에 있다
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync, spawnSync } = require('node:child_process');
const { extract, freeNames, save } = require('../tools/extract_rules');
const { tmpHome, loadRules } = require('./helpers');

const TOOL = require.resolve('../tools/extract_rules');
const WRAP = { '블록': s => `{${s}}`, '즉시 실행': s => `(function(){${s}})();`, '화살표': s => `(()=>{${s}})();`, '두 겹': s => `!function(){{${s}}}();` };
const FILL = Array.from({ length: 20 }, (_, i) => `function fill${i}(){}`).join('\n');

// 앱의 글을 감싸 HTML로 만든다. 뿌리는 root 하나
const page = (app, wrap = '블록') => `<html><head><meta name="app-version" content="2026-01-02-3"></head><script>var other=1</script>
<script>
${WRAP[wrap](`function prepareStage(){}\nconst VER='2026-01-01-1';\n${FILL}\n${app}`)}
</script></html>`;
const pull = (app, { cut = [], roots = ['root'], wrap } = {}) => {
  const { code, meta } = extract(page(app, wrap), { b: { roots, cut } });
  return { code: code.b, ...meta.bundles.b };
};

const run = code => JSON.stringify(vm.runInNewContext(code));
// 앱을 통째로 돌린 값과 뽑은 것만 돌린 값이 같은가
function same(app) {
  const { code } = pull(app);
  const want = run(`let out;{${app}\nout=root()}out`);
  assert.equal(run(`${code}\nroot()`), want, app);
  return want;
}

test('감싼 모양이 달라도 맨 바깥 선언을 찾음', () => {
  for (const wrap of Object.keys(WRAP)) {
    assert.deepEqual(pull('const a=1;function root(){return a}', { wrap }).decls, ['a', 'root'], wrap);
  }
  assert.throws(() => extract('<script>function prepareStage(){}</script>'), /맨 바깥 블록/);
  assert.throws(() => extract('<script>{</script>'), /prepareStage/);
  assert.throws(() => extract('<script>{function prepareStage(</script>'), /읽지 못했습니다/);
});

test('필요한 것만, 원래 차례대로', () => {
  const r = pull('let a=1,z=9;const b=()=>a;function no(){return z}async function root(){return b()}class C{}');
  assert.deepEqual(r.decls, ['a', 'b', 'root']);
  assert.equal(r.code, 'var a=1;\nvar b=()=>a;\nasync function root(){return b()}');
  assert.deepEqual(pull('class C{static n=2}function root(){return C.n}').decls, ['C', 'root']);
});

test('구조 분해로 여러 이름을 한꺼번에 선언해도 모두 적음', () => {
  const app = 'const src={a:1,b:[2,3],c:4,d:5},{a,b:[p,q=7],...rest}=src,[x,...y]=[1,2];function root(){return [p,rest,y]}';
  assert.deepEqual(pull(app).decls, ['src', 'a', 'p', 'q', 'rest', 'x', 'y', 'root']);
  assert.equal(same(app), '[2,{"c":4,"d":5},[2]]');
  assert.throws(() => pull('const {a,toast}={};function root(){return a}', { cut: ['toast'] }), /toast/);
});

test('지역 이름이 같으면 더 딸려 오기만 하고 빠지는 것은 없음', () => {
  const app = 'const far=()=>5,pick=()=>far();const key=1;function root(){const f=pick=>pick+1;return {n:f(1),key:2,x:({key:3}).key}}';
  assert.deepEqual(pull(app).decls, ['far', 'pick', 'root']); // 속성 이름 key는 따라가지 않는다
  same(app);
  assert.deepEqual(pull('const key=1;function root(){return {key}}').decls, ['key', 'root']); // 줄여 쓴 것은 이름이다
  assert.deepEqual(pull('const key="n";function root(){return {[key]:1}[key]}').decls, ['key', 'root']);
});

test('앱이 켜질 때 고치는 것은 고친 모양으로', () => {
  const base = "function foo(){return 1}let v=1;const T={k:()=>1,g:{n:1}},L=[1],S=new Set([1]),W=new Map([['a',[1]]]);"
    + "function root(){return [foo(),v,T.k?.(),T.g,L,[...S],[...W]]}\n";
  const before = same(base);
  for (const patch of [
    'foo=function(){return 2}', '{const old=foo;foo=function(){return old()+1}}', 'v=2', 'v++', '[v]=[2]', '({v}={v:2})', 'for(v of [1,2]);',
    'T.k=()=>2', "T['k']=()=>2", 'T.g.n=2', 'T.g.n++', 'delete T.k', '[T.g]=[2]', '({a:T.g}={a:2})', 'for(T.g of [1,2]);',
    'Object.assign(T,{k:()=>2})', "Object.defineProperty(T,'k',{value:()=>2})", 'const other=Object.assign(T,{k:()=>2})',
    "for(const n of ['k'])T[n]=()=>2", "['k'].forEach(n=>{T[n]=()=>2})", '(()=>{T.k=()=>2})()', 'if(1)L.push(2)', 'try{S.add(2)}catch{}',
    "W.get('a').push(2)", 'L.length=0', 'root=()=>9', '{const old=root;root=()=>[old(),1]}',
  ]) {
    const r = pull(base + patch);
    assert.equal(r.patches.length + r.decls.includes('other'), 1, patch);
    assert.notEqual(same(base + patch), before, patch);
  }
  // 고치는 문장이 쓰는 것도, 그것을 고치는 문장도 따라온다
  const r = pull(`${base}const U={n:1};T.k=()=>U.n;U.n=2;const no={};no.n=foo();`);
  assert.deepEqual([r.patches.length, r.decls.includes('U'), r.decls.includes('no')], [2, true, false]);
  same(`${base}const U={n:1};T.k=()=>U.n;U.n=2;`);
});

test('고친 속이 묶음에 닿지 않으면 넣지 않음: 고치기 전에 열쇠만 베껴 간 것', () => {
  const app = 'const T={a:1},K=Object.keys(T);T.b=()=>screen99();function root(){return K}';
  assert.deepEqual(pull(app).patches, []);
  assert.equal(same(app.replace('screen99', 'Object')), '["a"]');
  assert.throws(() => pull(app.replace('return K', 'return T')), /screen99/);
  // 뒤에 넣은 문장 때문에 비로소 닿게 되기도 한다
  assert.equal(same('const T={a:1},K=Object.keys(T);let u=()=>0;T.b=2;u=()=>T;function root(){return [K,u()]}'), '[["a"],{"a":1,"b":2}]');
  assert.throws(() => pull('const T={a:1};T.b=()=>screen99();const K=Object.keys(T);function root(){return K}'), /screen99/);
});

test('켜진 뒤에 고치거나, 묶음 밖에서 다른 이름으로 넘기면 실패', () => {
  const base = 'function foo(){return 1}const bar=()=>1,T={k:1};let v=1,w=()=>1;function root(){return [foo(),bar(),T,v,w()]}\n';
  for (const [late, name] of [['function on(){foo=()=>2}', 'foo'], ['function fill1(){foo=()=>2}function on(fill1){}root=()=>fill1()', 'foo'], ["addEventListener('x',()=>{T.k=2})", 'T'], ['function on(){w=()=>2}', 'w'],
    ['function on(){foo.x=1}', 'foo'], ['const t=T;t.k=2', 'T'], ["for(const [o,k] of [[T,'k']])o[k]=2", 'T'], ['fill1(T)', 'T']]) {
    assert.throws(() => pull(base + late), new RegExp(`'${name}'을 (켜진 뒤에|묶음 밖에서).*HTML \\d+줄`), late);
  }
  pull(`${base}function on(){v=2}Object.entries(T);fill1(T.k)`); // 앱의 상태를 바꾸거나 읽기만 하는 것은 괜찮다
  pull(`${base}function on(foo,T){foo=1;T.k=2}`); // 이름만 같은 지역 이름
  pull('const memo=new Map();function root(){memo.set(1,2);return memo}'); // 묶음 안에서 채우는 것
});

test('var는 블록 바깥의 것이어도 똑같이 봄', () => {
  const app = 'var N=null;function count(){return N??0}function root(){return count()}N=3;';
  assert.equal(pull(app).patches.length, 1);
  assert.equal(same(app), '3');
  assert.throws(() => pull('var f=()=>1;function root(){return f()}function on(){f=()=>2}'), /'f'/);
});

test('같은 이름을 여러 번 선언: 함수는 앱처럼 마지막 것, 나머지는 실패', () => {
  const app = 'function foo(){return 1}function root(){return foo()}function foo(){return 2}';
  assert.equal(same(app), '2');
  assert.equal(pull(app).decls.length, 2);
  assert.throws(() => pull('var f=1;function root(){return f}var f=2;'), /'f'을 여러 번/);
  assert.throws(() => pull('function f(){}function root(){return f}var f=2;', { wrap: '즉시 실행' }), /'f'을 여러 번/);
});

test('모르는 이름, 화면에 닿는 코드, 없어진 이름이면 실패', () => {
  assert.throws(() => pull('function root(){newThing()}'), /newThing/);
  assert.throws(() => pull("function root(){return typeof newThing==='undefined'}"), /newThing/);
  assert.throws(() => pull('function draw(){document.title=1}function root(){draw()}'), /화면.*draw.*document/);
  assert.throws(() => pull("const $=s=>document.querySelector(s);function draw(){$('#a').hidden=1}function root(){draw()}"), /draw.*\$/);
  assert.deepEqual(pull('function toast(){document.title=1}function root(){toast()}', { cut: ['toast'] }).decls, ['root']);
  assert.throws(() => pull('function root(){}', { cut: ['toast'] }), /끊을 이름 'toast'/);
  assert.throws(() => pull('function other(){}'), /뿌리 함수 'root'/);
});

test('freeNames: 선언도 허락도 없는 이름', () => {
  assert.deepEqual(freeNames('var a=1;function f(x){return [a,x,b.c,typeof d,Math.max(1)]}e=1'), ['b', 'd', 'e']);
  assert.throws(() => freeNames('var ='), /문법/);
});

test('저장: 쓰다가 실패하면 옛 묶음이 그대로 남고 찌꺼기가 없음', t => {
  const dir = path.join(tmpHome(t), 'rules'), old = { code: { agg: '1', merge: "'\u2028`" }, meta: { ver: 'a' } };
  save(old, dir);
  assert.deepEqual(loadRules(dir), old);
  const files = () => fs.readdirSync(dir).sort().map(n => [n, fs.statSync(path.join(dir, n)).isFile() && fs.readFileSync(path.join(dir, n), 'utf8')]);
  const before = files();
  save(old, dir);
  assert.deepEqual(files(), before); // 때를 적지 않으므로 늘 같다

  const { renameSync } = fs;
  t.after(() => { fs.renameSync = renameSync; });
  for (const failAt of [1, 2]) {
    let count = 0;
    fs.renameSync = (...args) => {
      if (++count === failAt) throw new Error('막힘');
      return renameSync(...args);
    };
    assert.throws(() => save({ code: { agg: '2' }, meta: { ver: 'b' } }, dir), /막힘/);
    assert.deepEqual(files(), before);
    count = 0;
    const fresh = path.join(tmpHome(t), 'new');
    assert.throws(() => save(old, fresh), /막힘/);
    assert.deepEqual(fs.readdirSync(fresh), []);
  }
});

test('묶음이 없으면 만드는 법을 말함', t => {
  const dir = tmpHome(t), want = { message: '규칙 묶음을 먼저 만드세요: npm run admin:rules -- <v174 HTML 경로>' };
  assert.throws(() => loadRules(dir), want);
  fs.writeFileSync(path.join(dir, 'v174.js'), 'module.exports={}');
  assert.throws(() => loadRules(dir), want);
});

test('명령: 경로가 없거나 틀리면 한국어로 말하고 실패', () => {
  const tool = (...args) => spawnSync(process.execPath, [TOOL, ...args], { encoding: 'utf8' });
  for (const args of [[], ['--test'], ['a', 'b'], ['--모름', 'a']]) {
    const r = tool(...args);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /쓰는 법: npm run admin:rules -- <v174 HTML 경로>/);
  }
  const none = tool('/없는 폴더/v174 (1).html');
  assert.equal(none.status, 1);
  assert.match(none.stderr, /파일이 없습니다: \/없는 폴더\/v174 \(1\)\.html/);
  const wrong = tool('--test', __filename); // 다른 파일이면 시험까지 가지 않는다
  assert.equal(wrong.status, 1);
  assert.match(wrong.stderr, /SHA-256/);
  assert.equal(wrong.stdout, '');
});

test('HTML 경로 없이 돌린 html/ 시험은 건너뛰지 않고 실패하며 까닭을 말함', () => {
  const env = { ...process.env };
  delete env.SLR_HTML;
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--test', path.join(__dirname, 'html', 'extract.test.js')], { encoding: 'utf8', env });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /조사 프로그램 HTML이 필요한 시험입니다/);
});

test('공개하면 안 되는 것을 git이 따라가지 않음', () => {
  const root = path.join(__dirname, '..', '..');
  const git = (...args) => execFileSync('git', ['-c', 'core.quotepath=off', ...args], { cwd: root, encoding: 'utf8' });
  assert.equal(git('ls-files', '--', 'admin/rules', 'admin/tests/golden', 'admin/tests/corpus', 'admin/dist'), '');
  assert.ok(git('ls-files', '--', 'admin/src').includes('admin/src/main.js')); // 정말로 살펴본 것인지
});
