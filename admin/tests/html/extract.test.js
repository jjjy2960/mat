'use strict';
// v174 HTML이 있어야 도는 시험. npm run admin:rules가 묶음을 뽑은 뒤 돌린다
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const { extract, freeNames } = require('../../tools/extract_rules');
const { tmpHome, loadRules } = require('../helpers');

function readHtml() {
  if (!process.env.SLR_HTML) throw new Error('조사 프로그램 HTML이 필요한 시험입니다. 이렇게 돌리세요: npm run admin:rules -- <v174 HTML 경로>');
  return fs.readFileSync(process.env.SLR_HTML, 'utf8');
}
const html = readHtml();
const { code: rules, meta } = loadRules();
const ROOT = path.join(__dirname, '..', '..', '..');
const TOOL = path.join(ROOT, 'admin', 'tools', 'extract_rules.js');
const run = args => spawnSync(process.execPath, ['--disable-warning=ExperimentalWarning', ...args], { encoding: 'utf8', cwd: ROOT });

// 바꾸려는 글이 정말 있는지 본다. 없으면 시험이 아무것도 시험하지 않는다
function edit(from, to) {
  assert.equal(html.split(from).length, 2, from);
  return html.replace(from, () => to);
}

test('저장된 묶음은 이 HTML에서 지금 뽑은 것과 같음', () => {
  assert.deepEqual(extract(html), { code: { ...rules }, meta });
});

test('필요한 함수가 모두 있고 문법이 맞음', () => {
  for (const k of ['agg', 'merge']) new vm.Script(rules[k]);
  for (const n of ['prepareStage', 'migrate', 'mvLoop159', 'volFollow124', 'sameConf124', 'rawWork39']) assert.ok(meta.bundles.merge.decls.includes(n));
  for (const n of ['hubData', 'ledStats', 'expiry', 'onePage145', 'locOf', 'gone163']) assert.ok(meta.bundles.agg.decls.includes(n));
});

test('바깥 이름은 허락한 것뿐', () => {
  const ok = new Set(['document', 'localStorage', 'crypto', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'ResizeObserver']);
  for (const k of ['agg', 'merge']) assert.deepEqual(freeNames(rules[k]).filter(n => !ok.has(n) && !meta.bundles[k].cut.includes(n)), []);
});

test('원본의 판 정보', () => {
  const { bundles, ...rest } = meta;
  assert.deepEqual(rest, {
    html_sha256: '71d5e1fd467a0d49aeec0f0c30d63ef6ab2c93f95c09f41071da6e13bbc5ec1e',
    app_version: '2026-12-31-209', ver: '2026-12-24-52', year: 2026,
  });
  assert.deepEqual(Object.keys(bundles), ['agg', 'merge']);
});

// 검증이 끝난 참고 추출기는 168과 217이다. 합치기가 하나 많은 것은 앱이 켜질 때 ONE(양식 열에 한 번만 쓰는 값)에
// 대장 점검의 값 여덟을 더하는 문장과 그 문장이 쓰는 TEXTSRC다. 참고 추출기는 그 문장을 빠뜨렸다
test('선언 수', () => {
  const { agg, merge } = meta.bundles;
  assert.equal(agg.decls.length, 168);
  assert.deepEqual(agg.patches, []);
  assert.equal(merge.decls.length, 218);
  assert.ok(merge.decls.includes('TEXTSRC'));
  assert.equal(merge.patches.length, 1);
  assert.match(merge.patches[0].code, /^for\(const k of \['chk','real'/);
  for (const { decls } of [agg, merge]) assert.equal(new Set(decls).size, decls.length);
});

const STUBS = "var zones,flush,quiet,markMeta,yearNow126=()=>2026,BUILD_YEAR=2026,document={querySelector:()=>null},localStorage={};";

test('합치기 묶음은 앱이 켜진 뒤의 모양: 대장 점검의 값도 양식에서 두 열에 쓰지 않음', () => {
  const context = vm.createContext({});
  vm.runInContext(STUBS + rules.merge, context);
  const merged = vm.runInContext(`(() => {
    const form = (t, a, b) => ({ t, cols: [{ label: '가', ...a }, { label: '나', ...b }] });
    // 한 기기는 '가'열에, 다른 기기는 '나'열에 점검결과를 이었다. 둘 다 받으면 같은 값이 두 열에 들어간다
    const one = form(1, { src: 'chk', t: 5 }, { src: 'x' }), two = form(2, { src: 'x' }, { src: 'chk', t: 6 });
    return JSON.stringify(formMerge138(one, two).cols.map(c => c.src));
  })()`, context);
  assert.equal(merged, '["x","chk"]'); // 나중에 고친 쪽의 양식 그대로
});

test('const·let을 var로 바꾼 것이 뜻을 바꾸지 않음: 되돌려도 읽는 차례의 오류가 없음', () => {
  for (const k of ['agg', 'merge']) {
    const strict = rules[k].replace(/^var /gm, 'let ');
    assert.notEqual(strict, rules[k]);
    const context = vm.createContext({});
    vm.runInContext(STUBS, context);
    vm.runInContext(`{${strict}\n}`, context); // 선언보다 먼저 읽는 곳이 있으면 던진다
  }
});

test('모르는 화면 함수가 생기면 실패', () => {
  assert.throws(() => extract(edit('function mvLoop159(', 'function mvLoop159(){newScreenThing()}function old159(')), /newScreenThing/);
  // 앱 안에 선언된 화면 함수여도
  assert.throws(() => extract(edit('function mvLoop159(', 'function draw159(){$("#x").hidden=true}function mvLoop159(){draw159()}function old159(')), /draw159.*화면|화면.*draw159/);
});

test('뿌리 함수가 없으면 실패', () => assert.throws(() => extract(html.replaceAll('prepareStage', 'zz')), /prepareStage/));

test('뽑은 함수를 뒤에서 덮어쓰면 덮어쓴 것이 들어가고, 나중에 덮어쓰면 실패', () => {
  const at = 'let dirty23=false;'; // 앱의 끝부분
  const now = extract(edit(at, `${at}{const old=locOf;hubData=function(){return old('새 규칙')}}`));
  assert.match(now.code.agg, /새 규칙/);
  assert.throws(() => extract(edit(at, `${at}function late(){hubData=function(){}}`)), /hubData/);
});

test('v174가 아닌 HTML이면 도구가 멈추고 있던 묶음을 그대로 둠', t => {
  const other = path.join(tmpHome(t), '다른 판 (1).html'), js = path.join(ROOT, 'admin', 'rules', 'v174.js');
  fs.writeFileSync(other, `${html}\n`);
  const before = fs.statSync(js);
  const r = run([TOOL, other]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /SHA-256/);
  assert.equal(fs.statSync(js).ino, before.ino);
});

test('도구: 경로에 빈칸·한글·괄호가 있어도 되고, 다시 뽑아도 같은 바이트', t => {
  const copy = path.join(tmpHome(t), '조사 프로그램 (v174) R&D.html'), dir = path.join(ROOT, 'admin', 'rules');
  fs.copyFileSync(process.env.SLR_HTML, copy);
  const bytes = () => fs.readdirSync(dir).map(n => [n, fs.readFileSync(path.join(dir, n), 'utf8')]);
  const before = bytes();
  const r = run([TOOL, copy]);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(bytes(), before);
  assert.deepEqual(before.map(([n]) => n), ['v174.js', 'v174.meta.json']);
});
