# 서가조사 관리자 3권: 찾기, 비교, 결과 문서, 설치 마무리 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 모든 조사에서 철을 찾고, 두 판 사이에 바뀐 것을 보고, 최종본으로 인쇄·엑셀 결과 문서를 만들고, 회사 PC에 새 판을 안전하게 덮어 설치할 수 있게 한다.

**Architecture:** 비교와 보고서 자료는 풀린 작업 자료를 받아 JSON을 내는 순수 함수로 만들어 계산 일꾼에서 돌린다. 보고서는 자료(`report/data.js`) 하나를 만든 뒤 HTML과 엑셀이 같은 자료를 그리기만 한다. 사람이 적은 글자는 모두 한 함수(`report/text.js`)를 지나 개인정보를 가린다.

**Tech Stack:** 1권과 같다. 엑셀 쓰기에 저장소의 `app/vendor/exceljs.min.js`.

**Spec:** `docs/superpowers/specs/2026-12-28-survey-admin-design.md` 7·8·9·12·13절

**앞선 계획:** 1권과 2권이 끝나 있어야 한다.

## Global Constraints

1권의 Global Constraints를 그대로 따른다. 더하여:

- 숫자는 새로 셈하지 않고 1권의 `aggContext`에서 조사 프로그램의 함수로 얻는다. 어떤 집계보다 먼저 `sameConf124()`가 한 번 돌아 있어야 한다.
- 비율은 앱의 방법 그대로다: 점검률은 내림, 목록형 부서별 비율은 반올림(소수 한 자리). 새 비율을 만들지 않는다.
- ExcelJS로 받은 파일을 열지 않는다. 그림 넣기와 CSV 쓰기를 쓰지 않는다.
- 결과 문서 HTML에는 `<style>` 블록 하나만 두고 `style` 속성과 스크립트를 쓰지 않는다.
- 속도(개발 컨테이너): 10만 철에서 찾기 0.5초, 2만 철 결과 문서 30초 안.

## Review Focus

1. 찾기 낱말에 `%`, `_`, 따옴표, 이모지, 1만 자 → 글자 그대로 찾고 오류가 나지 않는다(작업 2).
2. 철 제목이 300자이거나 띄어쓰기 없는 긴 영문 → 인쇄에서 표 밖으로 나가거나 잘리지 않는다(작업 6).
3. 서가 이름이 `1-10, 1-2`처럼 자릿수가 다름 → 조사 프로그램과 같은 순서로 선다(작업 5).
4. 문서를 만드는 도중 다른 창에서 최종본을 바꿈 → 만들기가 실패로 끝나고 "최종본이 바뀌었습니다"라고 한다. 옛 최종본과 새 이력이 섞이지 않는다(작업 8).
5. 조사 이름에 `\ / : * ?`나 끝의 점이 있음 → 내려받은 파일 이름이 Windows에서 저장된다(작업 8).

## 파일 구조

```
admin/src/
  library/items.js     찾는 범위 지키기
  search.js
  compare/pair.js      순수: 철 짝짓기
  compare/index.js     순수: 비교 결과
  report/text.js       개인정보 가리기, 엑셀에 못 쓰는 글자
  report/data.js       순수: 보고서 자료
  report/html.js  report/xlsx.js  report/print.css
  report/make.js       만들기, 보관, 기록
admin/ui/js/{search,compare,report}.js
```

---

### Task 1: 검색 줄

**Files:**
- Create: `admin/src/library/items.js`
- Modify: `admin/src/calc/worker.js`(`items` 더함), `admin/src/library/judging.js`, `admin/src/library/recover.js`
- Test: `admin/tests/items.test.js`

**Interfaces:**
- Consumes: `aggContext`, `pool.run`
- Produces:
  - `run('items', {ref}) → Row[]`, `Row = {seq, lineage, no, shelf, shelf_now, box, title, y1, y2, dept, dept_now, ret, state, hay}`
  - `items.norm(s) → string`(앱의 `normT0`와 같은 결과), `items.scope(surveyId) → versionId[]`(최종본, 없으면 남은 판의 대표들), `items.sync(surveyId) → Promise`(벗어난 판은 지우고 없는 판은 만듦), `items.pending() → surveyId[]`

- [ ] **Step 1: 시험**

```js
test('normT0와 같음', …앱 문맥의 normT0와 시험 자료의 모든 제목·부서·비고에서 같음);
test('줄 수', () => { …A/08 28줄(목록 27·삭제 1), A/07의 번호 겹침 줄 state='번호 겹침', D/12는 A-0001이 두 줄 });
test('대장 철의 계통에는 대장이 앞에 붙음', …B/05의 lineage가 `ledger.t|ledger.fid|`로 시작);
test('최종본을 정하면 그 판만 남음, 풀면 남은 판으로', …);
test('만들다 죽으면 다시 만듦', …2,000줄까지 넣고 SIGKILL → 다시 켜면 items_ready가 차고 줄 수가 맞음. 그동안 pending에 그 조사가 있음);
test('제외한 판은 빠짐', …);
```

- [ ] **Step 2: FAIL → 구현 → PASS.** `hay`는 설계 8절: 칸마다 `norm`한 뒤 U+0001로 잇는다(제목, 번호, 부서 둘, 단위과제, 서가 둘, 상자, 화면 표기 보존기간, 비고). `items_ready`에는 `RULES_ID|줄 수`를 적는다.
- [ ] **Step 3: Commit** `"관리자: 검색 줄"`

---

### Task 2: 찾기

**Files:**
- Create: `admin/src/search.js`, `admin/ui/js/search.js`
- Modify: `admin/src/web/routes.js`, `admin/ui/js/main.js`
- Test: `admin/tests/search.test.js`, `admin/tests/e2e/search.test.js`

**Interfaces:**
- Consumes: `items.*`, `authz.surveyFilter`
- Produces: `search.find({q, org?, survey?, shelf?, dept?, ret?, y1?, y2?, offset, limit=100, allowed}) → {rows:[Hit], more:boolean, preparing:[surveyId], message?}`
  `Hit = {surveyId, survey, org, from:'최종본'|'남은 판', no, title, y1, y2, shelf, shelfWritten?, dept, deptWritten?, ret, box, marks:['번호 겹침'|'판 2개'|'값이 다름'|'같은 번호가 두 줄'], versions:[{id,label}]}`; 길 `GET /api/search`(`survey.view`)

- [ ] **Step 1: 시험**

```js
test('2만 철에서 과예는 0건', …); test('-만 넣으면 찾지 않음', …message '찾을 낱말을 적어 주세요');
test('B/05에서 30년은 5철', …); test('두 글자 낱말 예산', …0건이 아님);
test('띄어 쓴 낱말은 모두 들어야 함', …); test('서가 01-01과 0101은 거르기에서 다름', …);
test('D/12만 있으면 A-0001 두 줄, A/08과 함께면 세 줄', …marks에 "같은 번호가 두 줄");
test('대장이 다른 두 판의 대장 철은 하나도 묶이지 않음', …);
test('남은 판이 둘인 조사에서 같은 철은 한 줄 + "판 2개", 값이 다르면 표시', …);
test('허락하지 않은 조사는 나오지 않음', …);
test('이상한 낱말', () => { for (const q of ['%','_','\'"','😀','\u0001','가'.repeat(10000)]) find({q}); }); // Review Focus 1
test('10만 철에서 0.5초', …대장 2만 철을 sid만 바꿔 다섯 번 넣음);
test('백업에서 복원한 뒤 같은 결과', …);
```

- [ ] **Step 2: FAIL → 구현 → PASS.** `instr(hay, ?)`를 낱말마다 `AND`로 잇는다. 묶기는 결과를 `조사 + lineage` 순으로 읽으며 한다.
- [ ] **Step 3: 화면**(거르기, 결과 표, 철을 누르면 조사로 가기, "아직 찾을 준비 중")**을 만들고 e2e와 함께 Commit** `"관리자: 찾기"`

---

### Task 3: 비교 계산

**Files:**
- Create: `admin/src/compare/pair.js`, `admin/src/compare/index.js`
- Modify: `admin/src/calc/worker.js`(`compare` 더함)
- Test: `admin/tests/compare.test.js`

**Interfaces:**
- Consumes: `normalize.canon`, `coverage`의 판정
- Produces:
  - `pair.pairItems(L, R, {directed}) → {pairs:[[l,r]], leftOnly:[], rightOnly:[], multi:[{lineage,left:[],right:[],why}], vacated:{left:number, right:number}}`
  - `compare(L, R, relation:'이전→이후'|'갈라짐') → {relation, ledgerDiffers, groups:[{name, rows:[{no, noTo?, title, shelf, fields:[{f,label,from,to}], who?:[{at,by,f}], note?}]}], timeOnly:number, meta:[{label, from, to}]}`
    `groups`의 이름은 설계 7절의 낱말 그대로

- [ ] **Step 1: 정답 시험**(설계 13.2의 비교 줄 모두)

```js
const names = r => Object.fromEntries(r.groups.map(g => [g.name, g.rows.map(x => x.no)]));
test('02→05', …지움 A-0004, 고침 A-0002(제목)); test('03→04', …추가 B-0009·B-0010, 지움 B-0003, 고침 A-0002·A-0004);
test('04↔05', …갈라짐: 왼쪽에만 9, 왼쪽에서 지운 철 B-0003, 오른쪽에서 지운 철 A-0004, 다름 A-0002(제목));
test('06→07', …번호 겹침으로 목록에서 빠짐 B-0001~3, 추가 9, 지운 채 들어옴 B-0003);
test('06→08', …번호 바뀜 B-0001→A-9001·B-0002→A-9002, 번호 겹침에서 버림 B-0003);
test('07→08', …번호 겹침을 정함 2); test('08→C/01은 차이 없음', …);
test('지우고 같은 번호를 다시 씀 / 비운 번호를 다시 쓴 뒤 지움 / 두 번호로 남은 철', …지움 1+추가 1 / 지움 1 / 둘 다 보임);
test('대장이 다르면 철별 비교를 하지 않음', …ledgerDiffers=true, groups=[]);
test('어느 줄도 빠지지 않음', …A의 모든 쌍 56개에서 왼쪽 철 수 = 짝 + 왼쪽에만 + 묶음의 왼쪽 + vacated.left, 오른쪽도 같은 식);
test('값이 같고 시각만 다르면 접힘', …timeOnly에만); test('2만 철 두 판 5초', …);
```

- [ ] **Step 2: FAIL → 구현 → PASS → Commit** `"관리자: 두 판 비교 계산"`

---

### Task 4: 비교 화면

**Files:**
- Create: `admin/ui/js/compare.js`
- Modify: `admin/src/web/routes.js`(`GET /api/compare?left=&right=`, `survey.view`, 두 판이 같은 조사여야 함), `admin/ui/js/survey.js`
- Test: `admin/tests/e2e/compare.test.js`

**관계 정하기:** 두 방향의 `coverage`가 있으면 쓰고, 없는 방향은 그 자리에서 `pool.run('judge')`로 구해 응답에만 쓴다(GET이므로 DB에 적지 않는다). 접힌 판끼리는 저장된 판정이 없을 수 있다. 오른쪽이 왼쪽을 담으면 왼쪽 → 오른쪽, 왼쪽만 오른쪽을 담으면 둘을 바꿔 세우고, 서로 담으면 저장 시각이 이른 쪽이 이전이다. 둘 다 담음이 아니면(확인 필요 포함) 갈라짐이다. 응답에 `from`, `to` 판 번호를 준다.

- [ ] **Step 1: 화면 시험**

```js
test('최종본을 정하지 않고 02~08을 받은 뒤 06과 08 → 이전 → 이후, 거꾸로 불러도 같은 결과', …);
test('04와 05 → 갈라진 두 판', …);
test('파일 탭의 [비교]에서 최종본과 견줌', …); test('묶음마다 접고 펼침, 빈 묶음은 "없음"', …);
test('갈라진 두 판에서 "지움"이라고 하지 않음', …); test('다른 조사의 판을 견주려 하면 거절', …);
test('옛 값·이력 값의 주민등록번호 모양이 가려짐', …Task 5의 text.mask 뒤에 켠다);
```

- [ ] **Step 2: FAIL → 구현 → PASS → Commit** `"관리자: 비교 화면"`

---

### Task 5: 보고서의 글자와 자료

**Files:**
- Create: `admin/src/report/text.js`, `admin/src/report/data.js`
- Modify: `admin/src/calc/worker.js`(`report` 더함), 1권의 화면용 응답(사람이 적은 글자에 `mask`)
- Test: `admin/tests/report-text.test.js`, `admin/tests/report-data.test.js`

**Interfaces:**
- Consumes: `aggContext`, `missing.list`, `coverage`, `final`, `aside`
- Produces:
  - `text.mask(s, {reveal=false}) → {text, hits:number}`, `text.forXlsx(s, {reveal=false}) → {text, replaced, cut}`(가리기 → U+FFFD 바꾸기 → 32,767자)
  - `data.build(w, {year, madeAt, app, rules, history, missing, form, reveal}) → ReportData` (`year`는 1권의 `surveyYear(now)`. `warnings`는 `missing`으로 만듦)
    ```
    ReportData = {
      head:{title,org,survey,period:[from,to],author,madeOn,sign:string[]},
      kind, overview:[{label,value}], shelves:{rows:[{shelf,who,real,n,diff,q,left,missing,conflicts,state,why}], unknown, note},
      depts:{cols:string[], rows:any[][], total:any[], note},
      checks:[{key,name,n,shelves:string[],rows:[{no,title,shelf,dept,what}]}],
      items:[…전체 철 목록…], history:{final, versions, excluded, broken, noFile, attachments, watch}, warnings:[…], structureNote|null, newerAppNote|null,
      foot:{madeAt,rules,year,app}, piiCells:number }
    ```
    `history`의 `broken, noFile, attachments, watch`(못 읽고 사라진 저장분) 줄에는 `aside:{reason,by,at}|null`이 있다. 확인함으로 처리한 것은 경고에서 빠지므로 여기에 남아야 한다
  - `data.guessPeriod(w, receivedAt) → [날짜, 날짜]|null`, `data.guessSign(w) → string[]`

- [ ] **Step 1: 글자 시험**

```js
test('가리기', () => { for (const [a,b] of [['홍길동 800101-1234567','홍길동 800101-1******'],['８００１０１－１２３４５６７','８００１０１－*******'],['010-1234-5678','010-****-****'],['800101–1234567 과 01012345678','800101–1****** 과 010********']]) assert.equal(mask(a).text, b); });
test('가리지 않을 것', () => { for (const s of ['2024-0101-001','02-53','A-0001','1999~2003','가-2010-123456']) assert.equal(mask(s).hits, 0, s); });
test('가린 뒤에 자름', …32,760자 뒤에 번호를 둠 → 잘린 끝에 뒷자리 숫자가 없음);
test('엑셀에 못 쓰는 글자', () => assert.deepEqual(forXlsx('a\u0001b\uFFFFc\ud800d\te\n'), {text:'a\uFFFDb\uFFFDc\uFFFDd\te\n', replaced:3, cut:false}));
```

주민등록번호 모양은 앞 6자리와 구분표를 남기고, 반각이면 성별 자리까지 남긴다. 전각 숫자는 뒤 7자리를 모두 `*`로 바꾼다. **[계획에서 정함]**

- [ ] **Step 2: 자료 시험**

```js
test('서가별 현황이 앱과 같음', …golden 18개 파일의 hub와 칸마다 같음. 상태는 stName91, 빈 서가는 "미지정");
test('B/05 서가별 등록 철 3, 8, 4, 7, 7, 1과 서가 수 6', …);
test('부서별: 8개 이하면 앱의 표와 글자까지 같음', …one에서 뽑은 부서별 표와 비교);
test('부서 12개: 앞 7줄과 합계가 같고 나머지 합이 "그 밖"', …);
test('A/07에서 A-0002를 진 값과 같게 고침 → 다르게 적음 1철, 서가 01-01 충돌 1', …);
test('확인할 것: 0이어도 항목이 있고 "없음"', …목록형 9항목, 대장형 14항목의 key 목록을 글로 적음);
test('대장의 원래 제목과 충돌의 진 값에만 든 가짜 번호가 JSON 어디에도 없음', …);
test('조사 기간 B/05는 2026-12-10~2026-12-11, 대장만 불러온 판은 빈칸', …);
test('D/12: 29줄, 28철을 셌다고 적음', …structureNote);
test('확인할 것의 철을 겹치지 않게 센 수가 summary.toCheck와 같음', …golden 18개 파일);
test('변경분·기기·감시 파일을 확인함으로 처리하면 warnings에서 빠지고 history에 이유와 사람이 있음', …);
test('규칙보다 새 판으로 만든 파일이면 1쪽과 파일 이력에 적음', …app을 2027-01-01-1로);
test('빠졌을 수 있는 자료가 있으면 warnings', …설계 13.2의 다섯 경우와 A/08+C/08, A/02 최종);
test('서가 순서가 앱과 같음', …'1-10','1-2','가-1'); // Review Focus 3
test('기준 연도를 바꾸지 않으면 다음 해에도 같은 자료', …);
```

- [ ] **Step 3: FAIL → 구현 → PASS.** 규칙은 설계 9.1·9.2·9.4. 확인할 것의 순서는 9.2 표의 순서. `mask`를 1권의 화면용 응답에도 걸어 목록·파일·찾기·비교·기록이 같은 함수를 지나게 한다. 가리지 않기는 `pii.reveal`을 `authorize`에 묻고 기록에 남긴다.
- [ ] **Step 4: Commit** `"관리자: 보고서 자료와 개인정보 가리기"`

---

### Task 6: 인쇄용 HTML

**Files:**
- Create: `admin/src/report/html.js`, `admin/src/report/print.css`
- Test: `admin/tests/report-html.test.js`, `admin/tests/e2e/report-print.test.js`

**Interfaces:**
- Produces: `html.render(ReportData) → {html, styleHash}`(`styleHash`는 `sha256-…`). 글꼴은 `/fonts/…`로 부름

- [ ] **Step 1: 시험**

```js
test('style 블록 하나, style 속성·스크립트·바깥 주소 0', …);
test('이상한 글자를 넣은 자료', …<img onerror>·__proto__·글 방향 글자·4만 자가 글자로만);
test('확인할 철이 200줄을 넘으면 앞 200줄과 "나머지 n철은 엑셀에 있습니다"', …);
test('PDF: A4 세로, 서가별 현황만 가로, 표 머리줄이 쪽마다 되풀이, 쪽 번호', …page.pdf() 뒤 쪽 크기와 글자를 뽑아 확인);
test('300자 제목과 띄어쓰기 없는 영문 200자가 잘리지 않음', …표의 scrollWidth<=clientWidth, PDF 글자에 끝 글자가 있음); // Review Focus 2
test('표 아래 "무엇을 세었는지"와 1쪽 경고', …설계 9.1의 문구 그대로);
```

- [ ] **Step 2: FAIL → 구현 → PASS.** 쪽 번호는 `@page`의 여백 상자(`counter(page)`)로 단다. 서가별 현황은 이름 붙인 쪽(`page: wide; size: A4 landscape`).
- [ ] **Step 3: B/05와 A/07의 PDF를 그림으로 바꿔 눈으로 본다.** 표가 잘리거나 빈 쪽이 나오면 고친다.
- [ ] **Step 4: Commit** `"관리자: 인쇄용 결과 문서"`

---

### Task 7: 엑셀

**Files:**
- Create: `admin/src/report/xlsx.js`
- Test: `admin/tests/report-xlsx.test.js`

**Interfaces:**
- Produces: `xlsx.render(ReportData, {reveal}) → Promise<{buf, replaced, cut}>`, `xlsx.checkXml(buf) → void`(틀리면 오류. 1권의 `zip.js`로 풀고 XML 문법과 금지 글자를 봄)

- [ ] **Step 1: 시험**

```js
test('시트 이름과 순서', …'조사 개요','서가별 현황','부서별 현황','확인할 것','파일 이력','전체 철 목록');
test('숫자는 숫자 칸, 글자는 글자 칸', …02-53과 =1+1이 글자 그대로. sheet XML에 <f> 0개, 바깥 링크 0개);
test('HTML과 같은 숫자', …같은 ReportData의 서가별·부서별 칸을 XML에서 읽어 견줌);
test('U+0001·U+FFFF·짝 잃은 글자·4만 자를 넣어도 checkXml 통과', …바꾸거나 자른 칸 수가 파일 이력 시트에 적힘);
test('틀린 XML이면 실패', …checkXml에 일부러 망가뜨린 파일);
test('_x0041_ 모양 글자', …XML에 _x005F_x0041_로 적음);
test('2만 철 30초 안', …data.build + html + xlsx);
```

- [ ] **Step 2: FAIL → 구현 → PASS.** 엑셀의 `_xHHHH_` 풀이를 막으려면 그 모양의 앞 `_`를 `_x005F_`로 바꾼다. 실제 엑셀에서 어떻게 보이는지는 설계 13.3의 6번으로 확인한다.
- [ ] **Step 3: Commit** `"관리자: 결과 문서 엑셀"`

---

### Task 8: 문서 만들기와 보관, 화면

**Files:**
- Create: `admin/src/report/make.js`, `admin/ui/js/report.js`
- Modify: `admin/src/web/routes.js`, `admin/src/web/server.js`(문서 응답의 머리글), `admin/ui/js/survey.js`
- Test: `admin/tests/report-make.test.js`, `admin/tests/e2e/report.test.js`

**Interfaces:**
- Consumes: `data.build`, `html.render`, `xlsx.render`, `store.put`, `missing.list/unknown`, `schedule.request('문서')`
- Produces:
  - `make.prepare(surveyId) → {form:{title,from,to,author,sign}, piiCells, warnings, unknown, finalId}`. `unknown`은 `missing.unknown()`, `finalId`는 `final_now`의 번호(1권의 `prevFinalId`와 같은 값. 판 번호가 아니다)
  - `make.create({surveyId, finalId, form, reveal, actor}) → {documentId}`; 최종본이 `finalId`와 다르면 `ConflictError`
  - `document.template`은 `constants.REPORT_TEMPLATE = 1`, `document.input = {form, missing:[…], styleHash, reveal, replaced, cut}`
  - 길: `GET /api/surveys/:id/report`(`doc.view`), `POST /api/surveys/:id/report`(`doc.create`), `GET /doc/:id`(`doc.view`, 인쇄용), `GET /api/doc/:id/xlsx`·`/html`(`file.download`), `GET /api/surveys/:id/docs`(`doc.view`)

- [ ] **Step 1: 시험**

```js
test('최종본이 없으면 만들 수 없음', …); test('만드는 도중 최종본이 바뀌면 실패하고 아무것도 남지 않음', …); // Review Focus 4
test('만든 문서는 보관되고 다시 열어도 같은 바이트', …origin='만듦', arrivals에도);
test('최종본이 바뀌면 옛 문서에 "이전 최종본으로 만든 문서"', …);
test('규칙 묶음이 바뀌어도 옛 문서는 그대로', …);
test('다시 열어도 표 선과 쪽 방향이 적용되고 CSP 위반 0', …iframe과 새 창 둘 다);
test('개인정보: 만들기 전에 n건, 가리지 않기를 고르면 HTML과 엑셀 둘 다 원래 값이 보이고 문서와 기록에 남음', …);
test('조사를 모르는 손상 파일·감시 파일·안 보이는 폴더는 화면에만 알리고 문서에는 없음', …);
test('파일 이름', () => { for (const n of ['가/나:다*?','끝점.','CON','a'.repeat(300)]) assert.match(fileName(n), /^(?!(?:CON|PRN|AUX|NUL|COM\d|LPT\d)\.)[^\\/:*?"<>|]{1,120}(?<![. ])\.xlsx$/i); }); // Review Focus 5
test('복원한 뒤 같은 문서 숫자', …);
```

- [ ] **Step 2: FAIL → 구현 → PASS.** 자료를 모으는 일(최종본·이력·빠졌을 수 있는 자료)은 한 읽기 트랜잭션에서 하고, 적기 직전에 최종본을 다시 견준다. `GET /doc/:id`의 CSP는 설계 11.1의 4번.
- [ ] **Step 3: Commit** `"관리자: 결과 문서 만들기"`

---

### Task 9: 보안과 이상한 자료 한 바퀴

**Files:**
- Test: `admin/tests/e2e/security.test.js`, `admin/tests/hostile.test.js`

- [ ] **Step 1: 시험을 쓴다**(설계 13.2의 "보안" 문단 전체). `hostile(w)`는 A/08과 B/05의 제목·부서·단위과제·비고·조사 이름·기관·기기 이름·서가 메모·대장 원래 값·충돌 값·파일 이름에 `<img src=x onerror=alert(1)>`, `__proto__`, `=HYPERLINK("http://x","y")`, U+202E, U+0001, U+FFFF, 4만 자, 가짜 주민등록번호를 돌아가며 넣는다.

```js
test('목록·파일·찾기·비교·인쇄·엑셀·기록까지 한 바퀴', …대화 상자 0, CSP 위반 0, 오류 응답 0, 가짜 번호의 뒷자리가 어느 응답에도 없음);
test('모든 GET을 불러도 자료가 바뀌지 않음(1~3권의 모든 길)', …);
test('한 조사만 허락하면 비교·찾기·문서에서도 다른 조사가 안 나옴', …);
test('밖으로 나가는 연결 0', …net.connect와 dns를 막고 전체 흐름);
```

- [ ] **Step 2: 실패하는 것을 고치고 PASS → Commit** `"관리자: 보안 시험"`

---

### Task 10: 설치 마무리

**Files:**
- Modify: `admin/installer/admin.nsi`, `admin/launcher/launcher.js`, `admin/src/main.js`, `admin/tools/build_package.js`, `admin/src/web/routes.js`(`/api/settings`에 `autoStart`), `admin/ui/js/settings.js`
- Test: `admin/tests/upgrade.test.js`

**Interfaces:**
- Produces: 설정의 자동 시작(`HKCU\Software\Microsoft\Windows\CurrentVersion\Run`의 `ShelfAdmin`, 기본 끔. `reg.exe`로 읽고 씀. Windows가 아니면 `지원 안 함`), 판 올림 순서

- [ ] **Step 1: 시험**

```js
test('새 판이 처음 켜질 때 DB를 옮기기 전에 백업', …시험용 002.sql을 더한 뒤 시작 → "판 올림 직전" 백업이 있고 그 안의 user_version은 1);
test('그 백업이 실패하면 옮기지 않고 옛 자료로 멈춤', …admin.db의 해시 그대로);
test('서버가 도는 중에 --stop', …받던 파일을 끝내고 0);
test('60초 안에 안 꺼지면 3', …);
test('꾸러미에 허가문이 모두 있음', …Node, ExcelJS, Pretendard GOV);
```

- [ ] **Step 2: FAIL → 구현 → PASS → Commit** `"관리자: 설치와 판 올림"`

---

### Task 11: 사용 안내와 마지막 확인

**Files:**
- Create: `docs/관리자_사용안내.md`
- Modify: `docs/관리자_설치확인.md`, `admin/README.md`

- [ ] **Step 1: 사용 안내를 쓴다.** 차례: 처음 켜기 / 파일 넣기 / 합치라는 안내가 나오면 / 최종본 정하기 / 찾기와 비교 / 결과 문서 / 백업과 복원 / 알아 둘 것(이 프로그램이 모르는 것, 개인정보, 디스크 암호화). 화면 그림은 지어낸 자료로 찍고 `deviceScaleFactor: 2`.
- [ ] **Step 2: 설치 확인 목록에 설계 13.3의 1~8 전부를 넣는다**
- [ ] **Step 3: `npm run admin:test && npm run admin:e2e && npm run admin:package`** → PASS
- [ ] **Step 4: `git ls-files admin | grep -E '^admin/(rules|dist|tests/(golden|corpus))/'`** → 빈 출력. 저장소의 기존 시험(`npm test`)도 그대로 통과
- [ ] **Step 5: Commit 후 설치본, 폴더판, 사용 안내, 확인 목록을 사용자에게 보낸다.** 13.3 전부를 회사 PC에서 확인해야 끝난다. 사무실 서버로 옮기는 일은 따로 설계한다.
