# 사용 허가 간편화 (PC 파일 하나) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 요청 파일 왕복을 없애고, 관리자가 PC마다 허가가 든 HTML 파일 하나를 만들어 주면 그 PC가 처음 열 때 묶이도록 바꾼다.

**Architecture:** 관리자 도구가 원본 프로그램의 `LIC_PUB`와 새 `LIC_EMBED`(묶이지 않은 `SLRLIC2` 허가)를 채운 PC 파일을 만든다. 프로그램은 처음 열 때 그 허가를 저장하고 자리(`sid`)에 묶이며, 같은 `sid`의 더 새 허가는 저절로 받는다. 작업 파일에 기기 공개키를 넣고, 조사 메타의 자리 장부(`M.seats`)로 같은 자리·세대를 두 기기가 쓰면 합칠 때 거절한다.

**Tech Stack:** 단일 HTML + 바닐라 JS, WebCrypto ECDSA P-256, IndexedDB, Playwright(Node) 시험.

**Spec:** `docs/superpowers/specs/2026-12-08-pc-file-license-design.md`

## Global Constraints

- 화면 버전 `2026-12-08-4` (프로그램 `VER`·meta, 관리자 도구 meta).
- 허가 글자 `SLRLIC2.<b64u JSON>.<b64u sig>`, 서명 대상 `SLRLIC2.<payload>`, ECDSA P-256 / SHA-256. 본문 `t:'slr-lic2'`, `v:1`, `sid`, `gen`, `lid`, `org`, `who`, `code`(`/^[A-Z]{1,2}$/`), `note`, `iat`, `exp`, `kfp`.
- `exp`·`iat` 필수, `exp-iat ≤ LIC_MAX_MS = 63*864e5`. 관리자 도구 기본·최대 만료 = `maxExpDate()`(지금 함수 그대로).
- `SLRLIC1`·`SLRREQ1`은 지원하지 않음(배포 전 확정).
- 자리표시 두 줄은 원본에 정확히 한 번씩: `const LIC_PUB='';`, `const LIC_EMBED='';`.
- PC 파일 이름: `서가목록작성_${code}_${fileSafe(who)}_${fmtD(exp)}까지.html`.
- 시계 되돌림 36시간, 만료 7일 전 알림, `wipeAll`이 `lic`·`devkey`를 남김 — 그대로.
- 모든 화면 문구 한국어. 사용자 입력은 `esc()`로 출력.
- 시험은 영문 경로 복사본으로 실행(`<dir>/app.html`, `<dir>/admin.html`), 다운로드는 `saveAs`로 저장.

## Review Focus

- **이름이 다른 PC 파일로 덮어쓰기 연장:** 같은 브라우저에서 다른 파일 이름으로 열어도 자료·묶임 유지 → Task 1 시험 `L-rename`.
- **다른 자리 파일을 실수로 덮어씀:** 기호·입력자·자료가 바뀌지 않고 막는 화면 → Task 1 `L-otherseat`.
- **더 오래된 PC 파일을 다시 엶(연장 뒤 옛 파일):** 저장된 새 허가 유지, 막지 않음 → Task 1 `L-older`.
- **포맷한 PC의 옛 작업 파일 + 다시 발급(gen 2) PC의 파일을 함께 합침:** 둘 다 합쳐짐 → Task 2 `W-gens`.
- **허가 없는 원본(LIC_PUB 빔)에서 저장한 작업 파일을 허가판이 합침:** 지금처럼 “서명 없음”으로 거절 → Task 2 `W-unsigned`.

---

### Task 1: 프로그램 — SLRLIC2 검증과 처음 열 때 묶기

**Files:**
- Modify: `src/서가목록작성.html` (사용 허가 모듈: `LIC_PUB` 줄, `licVerify`, `licCheckMine`, `licReq`, `licGate`, `licEnsure`, `licReplace`, 시작 화면 `#stLic`·배너 `data-a="lic"` 문구, `VER`)
- Rewrite: `tests/license.test.js` (이 Task의 시험부터; 관리자 도구 대신 시험 안에서 직접 서명하는 도우미 사용)

**Interfaces:**
- Produces (프로그램 전역):
  - `const LIC_EMBED=''` — 관리자 도구가 채움.
  - `async licVerify(tok:string) -> {p}|{err}` — SLRLIC2만.
  - `async licAdopt(tok:string, {force?:boolean}) -> {ok:true,p}|{err, other?:p}` — 3-3 규칙(없음→묶기 / 같은 sid→gen·iat 더 크면 교체 / 다른 sid→`{err,other}`; `force`면 다른 sid로 바꿈). 교체 시 `LIC_ST.maxT` 초기화 후 `now()`. 저장 `LIC_ST={iid,token,maxT,sid,gen}`.
  - `async licFromHtml(text:string) -> string|null` — HTML에서 `const LIC_EMBED='(SLRLIC2[^']*)'` 추출.
  - `licLoadFile()` — 파일 고르기(.html,.htm) → `licFromHtml` → `licAdopt` → 결과 안내. 시작 화면·배너·막는 화면의 단추가 부름(옛 `licReplace` 대체, `__slr.licLoadFile`로 노출).
  - `__slr`에 `LIC_ST` getter 추가.
- 시험 도우미(`tests/license.test.js` 안): `mkAdminKey()` → `{priv,pubB64}`; `signLic(key, body)` → 토큰; `embed(appHtml, pubB64, tok)` → 문자열(두 자리표시 치환).

- [ ] **Step 1: 실패하는 시험 작성** — 같은 브라우저 컨텍스트 = 같은 PC.
  - `L-first`: 키 A로 `{sid:'s1',gen:1,code:'A',who:'김등록',exp:+60일}` PC 파일 → 열면 `#licGate` 안 보임, `__slr.M.dev.code==='A'`, `LIC_ST.sid==='s1'`.
  - `L-rename`: 같은 컨텍스트에서 자료 한 건 입력 뒤, 같은 sid·`iat` 늦은 허가를 **다른 파일 이름**으로 열기 → 자료 1건 그대로, `LICENSE.exp`가 새 값.
  - `L-older`: 그 뒤 처음 파일 다시 열기 → 막는 화면 없음, `LICENSE.exp`는 새 값 유지.
  - `L-otherseat`: sid `s2`(code B) 파일 열기 → `#licGate`에 “A·김등록 자리” 와 “B” 글자, `M.dev.code==='A'` 유지. [이 PC를 B 자리로 바꾸기] → 확인 두 번 수락 → `M.dev.code==='B'`.
  - `L-expired`: 새 컨텍스트, `iat=-61일, exp=-1일` → 막는 화면 “기간이 끝났습니다”. [새 PC 파일에서 허가 불러오기]로 유효한 같은 sid 파일 → 통과.
  - `L-clock`: `maxT`를 미래 3일로 넣은 상태(`__slr.LIC_ST.maxT`)에서 새로고침 → “시계가 뒤로”; 같은 sid 더 새 파일 열기 → 통과.
  - `L-long`: `exp-iat=64일` → “2달을 넘거나”. `L-forged`: 키 B로 서명 → “관리자 키로 만든 허가가 아닙니다”. `L-old`: `SLRLIC1.` 토큰 → “허가 파일 모양이 아닙니다”.
  - `L-none`: `LIC_PUB` 빈 원본 → 막는 화면 없음.
  - `L-wipe`: [이 PC에서 조사 지우기] 뒤 새로고침 → 막는 화면 없음, `LIC_ST.sid==='s1'`.
- [ ] **Step 2: 실행해 실패 확인** — `node tests/license.test.js <srcA>` → `L-first` 등 FAIL.
- [ ] **Step 3: 구현** — 위 Interfaces대로. `licEnsure`: `LIC_PUB` 빔→true; `licStLoad()`; `LIC_EMBED`가 있으면 `licAdopt(LIC_EMBED)` 먼저(다른 sid면 막는 화면에 두 자리 안내+바꾸기 단추); 그다음 저장 토큰 `licCheckMine`(만료·시계) — 실패면 막는 화면(문구: “관리자에게 이 PC용 새 파일을 받아 같은 자리에 덮어쓰세요” + [새 PC 파일에서 허가 불러오기]). 요청 파일·입력자·설치 ID 칸은 막는 화면에서 뺌. `licCheckMine`은 iid/pub 비교를 없애고 sid 비교로.
- [ ] **Step 4: 시험 통과 확인** — Task 1 항목 모두 PASS, `node tests/bugfix.test.js` PASS.
- [ ] **Step 5: 커밋** — `프로그램: PC 파일 허가(SLRLIC2) 처음 열 때 묶기`.

### Task 2: 프로그램 — 작업 파일 기기 공개키와 복사 적발

**Files:**
- Modify: `src/서가목록작성.html` (`workText`, `workVerify`, `importWork`의 서명 확인·결과 보고, `mergeMeta`, 새 조사·이어받기에서 `M.seats` 초기화)
- Test: `tests/license.test.js`

**Interfaces:**
- Consumes: Task 1의 `LICENSE`, `LIC_ST.sid/gen`, `DEVPUB`.
- Produces:
  - 작업 파일 본문에 `lic`, `devpub` 추가; 서명은 지금처럼 끝에 `,"sig":"…"}`.
  - `async workVerify(text) -> {p, devpub}|{err}` — 허가 검증 → `devpub`으로 본문 서명 확인.
  - `M.seats: {[sid+':'+gen]: {devpub, code, who, first}}` — 자기 자리는 `licApplyDev()`에서 넣음. `mergeMeta`는 없는 열쇠만 추가(먼저 본 것이 이김).
  - `seatCheck(p, devpub) -> null|string` — 같은 열쇠에 다른 devpub이면 문구 `"${code}·${who} 자리 파일이 두 PC에서 쓰이고 있습니다(복사 의심) — 합치지 않음. 관리자에게 알리세요"`, 없으면 장부에 넣고 null.

- [ ] **Step 1: 실패하는 시험 작성**
  - `W-ok`: PC1(A)·PC2(B) 각자 입력·작업 파일 저장 → PC1이 PC2 파일 합침 → 결과에 “서명 확인 B · 박입력”, 철 늘어남.
  - `W-copy`: 같은 A PC 파일을 새 컨텍스트 PC3에서 열고 입력·저장 → PC1에서 합침 → 결과에 “복사 의심”, 철 수 변화 없음. PC2(장부에 A 없음)가 PC3 파일을 먼저, PC1 파일을 다음에 합치면 PC1 파일이 “복사 의심” (먼저 본 것이 이김).
  - `W-gens`: A gen 2 파일을 새 컨텍스트 PC4에서 열고 저장 → PC2가 PC1(gen1)·PC4(gen2) 파일 모두 합침 → 둘 다 서명 확인.
  - `W-tamper`: 저장 파일의 제목 글자 하나 바꿈 → “서명한 뒤에 바뀌었습니다”. `W-unsigned`: 원본(LIC_PUB 빔)에서 같은 조사로 저장한 파일 → “서명이 없는”.
- [ ] **Step 2: 실행해 실패 확인** — `W-copy` FAIL(지금은 합쳐짐).
- [ ] **Step 3: 구현** — Interfaces대로. `importWork`는 `workVerify` 다음 `seatCheck`; 거절이면 그 파일 건너뛰고 결과 보고에 문구.
- [ ] **Step 4: 통과 확인** — Task 1·2 시험, `bugfix`, `export` 시험 PASS.
- [ ] **Step 5: 커밋** — `프로그램: 작업 파일 기기 공개키, 자리 장부로 복사 적발`.

### Task 3: 관리자 도구 — 원본 등록, PC 파일 만들기, 대장 연장·다시 발급

**Files:**
- Modify: `src/관리자도구.html` (섹션 2 “공개키 넣기”→“원본 프로그램 등록”, 섹션 3 “허가 발급”→“PC 파일 만들기”(요청 파일 칸 삭제), 섹션 4 대장 단추, `issueLic`, `REG` 칸, `window.__adm`, meta 버전, 첫 안내 문구)
- Test: `tests/license.test.js` (이제 관리자 도구로 만든 PC 파일로 Task 1·2 시험 일부를 다시 돎 — 도우미 `signLic`은 위조·만료 같은 비정상 허가에만 남김)

**Interfaces:**
- Consumes: Task 1의 자리표시 두 줄, SLRLIC2 본문.
- Produces:
  - 관리자 IndexedDB `slr-admin` 저장소 `kv`의 `orig`=`{html, ver, at}`. `#ogFile`(원본 고르기), `#ogInfo`(등록 판 표시). 원본 검사: 두 자리표시가 정확히 한 번씩, 아니면 “원본 서가목록작성.html이 아닙니다(이미 PC 파일이거나 다른 판)”.
  - `async issuePc({sid,gen,org,who,code,note,exp,renew?,reissue?}) -> fname` — 서명, 원본 치환, PC 파일 다운로드, 대장 추가 `{lid,sid,gen,code,who,org,note,iat,exp,kfp,renew,reissue}`.
  - 발급 입력: `#isOrg,#isWho,#isCode,#isExp,#isNote,#isGo` (요청 칸 `#rqFile,#rqTxt,#rqInfo` 삭제). 새 자리 `sid=B64U.enc(rnd(9))`, `gen=1`.
  - 대장: sid별 최신 줄에 `[data-renew]` 2달 연장(같은 sid·gen), `[data-reissue]` 다시 발급(gen+1, 확인창 “포맷·교체한 PC에 줄 파일입니다. 예전 PC의 자료는 계속 합쳐집니다”), `[data-rev]` 사용 중지 표시. 같은 기호가 다른 sid 최신 줄(중지 아님)에 있으면 발급 시 확인창.
  - `window.__adm={KEY, REG, maxExpDate, issuePc}`.

- [ ] **Step 1: 실패하는 시험 작성**
  - `A-orig`: 키 만들기 → 원본 등록 → `#ogInfo`에 “2026-12-08-4”. 이미 만든 PC 파일을 원본으로 고르면 거절 문구.
  - `A-issue`: 입력자 김등록, 기본 기호 `A`, 만료 기본값 = `maxExpDate()` → 파일 이름 `서가목록작성_A_김등록_<날짜>까지.html`, 이 파일을 새 컨텍스트에서 열면 바로 사용(`L-first`와 같은 확인).
  - `A-max`: 만료를 2달+1일로 → “최대 2달” 거절. `A-dupcode`: 두 번째 발급에 기호 A 수동 입력 → 확인창(취소 시 파일 없음).
  - `A-renew`: [2달 연장] → 같은 sid 파일, 그 PC 컨텍스트에서 열면 `LICENSE.lid` 바뀜·자료 유지. 대장 예전 줄 “새 허가로 바뀜”.
  - `A-reissue`: [다시 발급] → `gen:2` 파일; `W-gens` 흐름을 이 파일로.
  - `A-reload`: 관리자 페이지 새로고침 뒤 원본 등록이 남아 있고 [PC 파일 만들기] 가능(키는 다시 열어야 함).
- [ ] **Step 2: 실행해 실패 확인.**
- [ ] **Step 3: 구현** — Interfaces대로. 키가 안 열렸거나 원본이 없으면 [PC 파일 만들기]가 무엇이 빠졌는지 알림.
- [ ] **Step 4: 통과 확인** — `license`·`bugfix`·`export` 시험 모두 PASS, 개수 출력.
- [ ] **Step 5: 커밋** — `관리자 도구: 원본 등록, PC 파일 만들기, 연장·다시 발급`.

### Task 4: 문서·매뉴얼·그림

**Files:**
- Modify: `tools/manual_shots.js`(새 흐름 그림: a1_newkey, a2_keyopen, a3_orig, a4_issue, a5_issued, a6_registry, p1_open(처음 열어 바로 쓰는 화면), p2_otherseat, p4_device, p5_banner, w1_copy(복사 의심 결과)), `docs/manual/관리자_매뉴얼.src.html`, `docs/사용허가_운영안내.md`, `src/변경내역.md`
- Regenerate: `docs/manual/img/*.jpg`, `docs/manual/관리자_매뉴얼.html`, `.pdf`

- [ ] **Step 1:** 매뉴얼 고침 — 1장 그림(관리자 PC → PC 파일 → 작업 PC 한 줄), 2장 낱말(요청 파일·허가 파일·배포판 삭제, “PC 파일”·“자리” 추가), 4장(키 + 원본 등록), 5장 세 단계(만들기 → USB 복사 → 열기), 6장 덮어쓰기 연장, 8장 문구 표(다른 자리, 복사 의심, 만료, 시계, 2달 초과), 9장(PC 파일을 다른 PC에 복사 금지, 원본을 현장에 주지 말 것), 10장 배정표에서 설치 ID 칸 삭제.
- [ ] **Step 2:** `node tools/manual_shots.js <srcA> docs/manual/img` → 쓰지 않는 옛 그림 삭제 → `python3 tools/build_manual.py` → PDF(A4, printBackground) → PDF 쪽 그림으로 넘쳐 나는 그림 없는지 눈으로 확인.
- [ ] **Step 3:** 운영안내·변경내역(2026-12-08-4 항목, 시험 개수) 고침.
- [ ] **Step 4: 커밋·푸시** — `문서: PC 파일 방식 매뉴얼·운영안내`, `git push origin ccr-9a6126f5-qf45qa`.
