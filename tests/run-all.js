// 모든 시험을 한 번에 돌리고 결과를 요약합니다.
// 실행: node tests/run-all.js            (전부)
//       node tests/run-all.js survey     (이름에 survey가 든 시험만)
// 먼저 src/서가목록작성.html이 app/ 조각과 같은지 확인하고(tools/build_app.js --check),
// 조각 사이 이름 겹침·정의 안 된 이름을 검사한 뒤(tools/check_fragments.js --check, 처음 한 번 npm install),
// src/서가목록작성.html·서가목록작성_태블릿.html을 영문 이름 임시 폴더에 복사해 씁니다
// (한글 경로는 Playwright 파일 고르기가 실패할 때가 있음).
const { spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');

const ROOT = path.resolve(__dirname, '..');
// 0. src/서가목록작성.html이 app/ 조각에서 만든 그대로인지 (조각만 고치고 안 만든 채 시험하는 일 막기)
{const c=spawnSync(process.execPath,[path.join(ROOT,'tools','build_app.js'),'--check'],{encoding:'utf8'});
  if(c.status!==0){console.error((c.stdout||'')+(c.stderr||''));process.exit(1)}console.log('▶ 빌드 확인 — '+c.stdout.trim())}
/* 조각 경계 검사: 이름 겹침·정의 안 된 이름 (개발용 ESLint 필요: npm install) */
{const c=spawnSync(process.execPath,[path.join(ROOT,'tools','check_fragments.js'),'--check'],{encoding:'utf8'});
  if(c.status!==0){console.error('▶ 조각 검사 실패\n'+(c.stdout||'')+(c.stderr||''));process.exit(1)}console.log('▶ 조각 검사 — '+c.stdout.trim().split('\n').join(' / '))}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'slr-test-'));
const APP = path.join(TMP, 'app.html');
fs.copyFileSync(path.join(ROOT, 'src', '서가목록작성.html'), APP);
const TAB = path.join(TMP, 'tablet.html');
fs.copyFileSync(path.join(ROOT, 'src', '서가목록작성_태블릿.html'), TAB);

const SUITES = [
  ['bugfix', 'bugfix.test.js', [APP], '예전 버그 재발 방지'],
  ['export', 'export.test.js', [APP], '엑셀·작업 파일 저장'],
  ['features', 'features.test.js', [APP], '정렬·일일 보고·보존기간 경과·배정'],
  ['sort', 'sort_export.test.js', [APP, path.join(TMP, 'sx')], '정렬해서 내보내기 (4단계 정렬·저장한 정렬·엑셀·기록)'],
  ['survey', 'survey.test.js', [APP, path.join(TMP, 'sv')], '대장 점검·대장외·결과 엑셀·합치기·이동'],
  ['merge', 'merge_shelf.test.js', [APP], '여러 PC 합치기 (서가 칸 정보)'],
  ['safety', 'safety.test.js', [APP, path.join(TMP, 'sf')], '자료 안전 (옛 판 막기·저장소 실패·자동 사본·시계·새 판 파일)'],
  ['fconf', 'fconf.test.js', [APP, path.join(TMP, 'fc')], '합치기 충돌 (같은 칸을 두 PC가 다르게 고침·대장 철 번호 보호)'],
  ['folder', 'folder.test.js', [APP], '공유 폴더 한 번에 합치기 (PC마다 최신 파일·건너뛰기·자동 저장 파일 만들기)'],
  ['surveys', 'surveys.test.js', [APP], '조사 여러 개 (보관·다시 열기·지우기·지운 조사 되살리기)'],
  ['search', 'search_close.test.js', [APP, path.join(TMP, 'sc')], '전체 검색(Ctrl+K)·저장 직후 창 닫기'],
  ['labels', 'labels_cal.test.js', [APP, path.join(TMP, 'lc')], '라벨 위치 보정 (이 PC 저장·보정 시험지)'],
  ['audit', 'audit.test.js', [APP, path.join(TMP, 'au')], '표본 검수 (뽑기·정확도·엑셀·다른 PC)'],
  ['seq', 'seq_names.test.js', [APP, path.join(TMP, 'sq')], '대장 점검 한 철씩·부서명 사전'],
  ['home', 'home_review.test.js', [APP, TAB], '오늘 할 일·현장/관리 모드·검토 흐름'],
  ['boxloc', 'boxloc.test.js', [APP], '상자·위치 (위치 다름 검사·철 서가 맞추기·상자 단위로 옮기기)'],
  ['keys', 'keys.test.js', [APP, TAB], '사무용 단축키 (Ctrl+S·Z·F·P·D, Alt+숫자 탭, F1, 확인 창 Enter, 목록 ↑↓·Enter·Space·Delete, 고친 것 있을 때 Esc 묻기)'],
  ['design', 'design.test.js', [APP, TAB], '디자인 정리 (오류 칸 표시·포커스, 탭 아이콘, 빈 화면, 표 줄 높이, 일괄 작업 줄, 큰 글자·고대비, 알림 모양)'],
  ['desk', 'desk.test.js', [APP], '전용 프로그램판 연결 (자동 백업·바로 저장·폴더 열기, 브라우저에서는 그대로)'],
  ['tablet', 'tablet.test.js', [TAB, APP], '태블릿 판 (갤럭시탭 화면·손가락 크기·저장 막힘 경고)'],
  ['tablet-features', 'features.test.js', [TAB], '태블릿 판에서 정렬·일일 보고·보존기간 경과·배정'],
  ['tablet-sort', 'sort_export.test.js', [TAB, path.join(TMP, 'sxt')], '태블릿 판에서 정렬해서 내보내기'],
  ['tablet-survey', 'survey.test.js', [TAB, path.join(TMP, 'svt')], '태블릿 판에서 대장 점검·이동'],
  ['install', 'install_layout.test.js', [APP, path.join(TMP, 'inst')], '설치판 (전용 프로필·바로가기 밖 경고)'],
];
const only = process.argv[2];
const run = SUITES.filter(([k, f]) => !only || k.includes(only) || f.includes(only));
if (!run.length) { console.error(`‘${only}’에 맞는 시험이 없습니다: ${SUITES.map(s => s[0]).join(', ')}`); process.exit(2); }

// 실패 판정: 끝난 코드가 0이 아님, ‘FAIL ’로 시작하는 줄, ‘오류: …’가 ‘없음’이 아닌 줄
const failLines = out => out.split('\n').filter(l => /^FAIL /.test(l) || /(^|\s)(페이지 )?오류:\s*(?!없음)\S/.test(l));
const results = [];
for (const [key, file, args, desc] of run) {
  const t0 = Date.now();
  process.stdout.write(`▶ ${key} — ${desc} … `);
  const r = spawnSync(process.execPath, [path.join(__dirname, file), ...args], { encoding: 'utf8', timeout: 10 * 60e3, maxBuffer: 64 << 20 });
  const out = (r.stdout || '') + (r.stderr || '');
  const pass = (out.match(/^PASS /gm) || []).length, bad = failLines(out);
  const ok = r.status === 0 && !bad.length && !r.error;
  const sec = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(ok ? `통과 (${pass}항목, ${sec}초)` : `실패 (${sec}초)`);
  if (!ok) {
    for (const l of bad.slice(0, 20)) console.log('   ' + l);
    if (r.error) console.log('   ' + r.error.message);
    else if (r.status !== 0 && !bad.length) console.log(out.split('\n').filter(Boolean).slice(-15).map(l => '   ' + l).join('\n'));
  }
  results.push({ key, ok, pass, sec });
}
fs.rmSync(TMP, { recursive: true, force: true });
const nBad = results.filter(r => !r.ok).length;
console.log(`\n${'─'.repeat(40)}\n시험 ${results.length}개 중 ${nBad ? `실패 ${nBad}개: ${results.filter(r => !r.ok).map(r => r.key).join(', ')}` : '모두 통과'} · 확인 항목 ${results.reduce((a, r) => a + r.pass, 0)}개`);
process.exit(nBad ? 1 : 0);
