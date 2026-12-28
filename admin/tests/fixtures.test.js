'use strict';
// 시험 자료가 만든 때 그대로인지. 일부러 망가뜨린 파일이 있어 눈으로는 알 수 없다
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const DIR = path.join(__dirname, 'fixtures');
const LIST = JSON.parse(fs.readFileSync(path.join(DIR, '목록.json'), 'utf8')).filter(x => !x.file.startsWith('E_'));
// 목록.json에 없는 것
const MORE = {
  'F_추가/c-merged.json': '143bff073abf97d3a231e03e4cef62d576d5d74609524ac9f2ad0130cd9a02fb',
  'F_추가/led.json': '0cd002ba9095ed434338aaa7884ceb8d125ce70f6a93875ce72688b3e385572e',
  'F_추가/ledA.json': 'de46e16373f4d1340a07daac069b316c8ca94ac43ed46767946d758d56f7db6d',
  'F_추가/ledB.json': '8bae03056dce0ffa6d77caa6377e41edfb497c9a6ab7d3aca0842d1d4a756c21',
  'F_추가/list.json': '9fabbe85e50ca03b7b95d39ab09f2ce1babe05f890a6458ea5bcfb943e835741',
};
const want = { ...Object.fromEntries(LIST.map(x => [x.file, x.sha256])), ...MORE };

test('시험 자료 69개가 한 바이트도 바뀌지 않음', () => {
  assert.equal(Object.keys(want).length, 69);
  const found = fs.readdirSync(DIR, { recursive: true, withFileTypes: true }).filter(e => e.isFile() && e.parentPath !== DIR)
    .map(e => path.relative(DIR, path.join(e.parentPath, e.name)).split(path.sep).join('/'));
  const have = Object.fromEntries(found.map(f => [f, createHash('sha256').update(fs.readFileSync(path.join(DIR, f))).digest('hex')]));
  assert.deepEqual(have, want);
});

test('git이 시험 자료를 하나도 빠뜨리지 않고, 줄 끝도 고치지 않음', () => {
  const git = (...args) => execFileSync('git', ['-c', 'core.quotepath=off', ...args], { cwd: DIR, encoding: 'utf8' }).split('\0').filter(Boolean);
  const tracked = new Set(git('ls-files', '-z'));
  assert.deepEqual(Object.keys(want).filter(f => !tracked.has(f)), []); // .crdownload처럼 빠지기 쉬운 것
  const text = git('check-attr', '-z', 'text', '--', ...Object.keys(want)).filter((_, i) => i % 3 === 2);
  assert.deepEqual([...new Set(text)], ['unset']);
});
