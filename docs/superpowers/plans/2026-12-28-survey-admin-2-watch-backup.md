# 서가조사 관리자 2권: 감시 폴더, 백업, 복원 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 지정한 폴더에 생긴 결과 파일을 조사 프로그램의 자동 저장을 방해하지 않고 받아 오고, 되돌릴 수 있다고 확인한 백업을 날마다 만들고, 그 백업으로 복원한다.

**Architecture:** 감시는 "목록 한 장과 지난 상태 → 할 일"을 내는 순수 함수와, 그것을 돌리며 1권의 `intake.receive`에 넘기는 얇은 바깥으로 나눈다. 백업은 별도 일꾼이 읽기 전용 연결로 `VACUUM INTO`를 하고, 무엇이 확인된 백업인지는 백업 폴더 안의 파일만 보고 정한다. 복원은 새 자료 폴더에 풀어 검사한 뒤 `current.json` 하나를 바꿔 전환한다.

**Tech Stack:** 1권과 같다. 새 의존성 없음.

**Spec:** `docs/superpowers/specs/2026-12-28-survey-admin-design.md` 5.5, 6.4의 6번, 10절, 13.2의 백업·시작과 감시

**앞선 계획:** `2026-12-28-survey-admin-1-core.md`가 끝나 있어야 한다.

## Global Constraints

1권의 Global Constraints를 그대로 따른다. 더하여:

- 감시 폴더에서는 `readdir, stat, open(읽기), read, close`만 쓴다. 파일을 읽는 동안 말고는 열어 두지 않는다.
- 훑는 간격: 로컬 10초, 네트워크 60초. 다시 보기: 5초·15초·1분·5분·15분(그 뒤 15분마다), 24시간이면 격리.
- 자동 저장본을 읽는 때: 마지막으로 읽은 지 30분이 지났고 10분 동안 안 바뀜, 또는 2시간이 지남.
- 백업 남기기: 날짜별 14, 주별 8, 월별 12. 정한 시각 기본 12:30(한국 시간). 3일이 지나면 붉은 줄.
- "확인됨"은 시험 복원을 통과한 백업에만 쓴다.

## Review Focus

1. 백업 자리가 USB인데 빠져 있음 → 실패로 적고 붉은 줄을 띄우되 프로그램은 그대로 쓸 수 있고, 다시 꽂으면 다음 때에 이어서 한다(작업 4).
2. 감시 폴더에 파일 5천 개가 이미 들어 있음 → 받는 동안에도 화면이 답하고, 끄고 켜도 처음부터 다시 받지 않는다(작업 2).
3. PC가 절전에서 깨어나 정한 시각을 지나쳤음 → 깨어난 뒤 그날 백업을 한 번 한다(작업 4).
4. 복원 중에 전원이 꺼짐 → 다시 켜면 옛 자료나 새 자료 가운데 하나로 온전히 열린다(작업 6).
5. 같은 백업 폴더를 두 PC가 함께 씀 → 서로의 원본을 지우지 않는다(작업 5).

## 파일 구조

```
admin/src/
  watch/plan.js        순수: (지난 상태, 지금 목록, 지금 시각) → 할 일
  watch/index.js       훑기, 임시 복사, intake 호출, 화면용 상태
  backup/run.js        스냅샷 만들기와 시험 복원
  backup/keep.js       순수: 무엇을 남길지
  backup/schedule.js   언제 할지
  backup/restore.js    비교, 검사, 새 폴더에 풀기, 전환
  health.js            시작할 때와 평소 점검, 사본으로 되돌리기
  calc/backup-worker.js
admin/ui/js/{settings,backup}.js   (settings는 고침)
```

백업 폴더 모양은 설계 10.1. **[계획에서 정함]**
- `ShelfAdmin\` 바로 아래에 `owner.json {id, pc, createdAt}`을 둔다. 다른 설치본의 것이면 거기에 쓰지 않고 `ShelfAdmin-<id 앞 6자>\`를 만든다. 두 PC가 한 폴더를 골라도 서로의 원본을 정리하지 않게 하기 위해서다.
- 쓰기와 정리는 자기 폴더에서만 하고, **목록과 복원은 그 자리의 모든 `ShelfAdmin`, `ShelfAdmin-*`에서 한다.** PC를 바꾸면 설치본 번호가 새로 생기는데, 그때 옛 백업이 보여야 한다.
- 백업 자리·시각·설치본 번호는 DB가 아니라 자료 자리의 `backup.json {place, time, installId}`에 둔다. DB가 상해도 백업을 찾을 수 있다. 복원해도 이 파일은 바뀌지 않는다.

---

### Task 1: 감시 판단(순수 함수)

**Files:**
- Create: `admin/src/watch/plan.js`
- Test: `admin/tests/watch-plan.test.js`

**Interfaces:**
- Produces:
  - `plan.step(prev:Map<rel,Row>, listing:[{rel,size,mtime}], now, {slow}) → {rows:Map<rel,Row>, read:rel[]}`
    `Row = {size, mtime, state:'기다림'|'완료'|'격리'|'무시'|'사라짐', seen, since, tries, nextAt, lastRead, auto, changes:number[], readKey}`. `since`는 이 프로그램이 같은 크기·시각을 처음 본 때, `readKey`는 마지막으로 읽은 `size|mtime`
  - `plan.afterRead(row, outcome:'받음'|'해석 못 함'|'잠김'|'격리', now) → Row`
  - `plan.isIgnored(name) → boolean`, `plan.isAutosave(name, changes, now) → boolean`

- [ ] **Step 1: 시험을 쓴다.** 도우미 `sim(저장하는 때들, {clock, until, auto, onlineAt})`은 10초마다 `step`을 불러 읽은 때의 목록을 돌려준다.

```js
test('두 번 연속 같아야 읽음', …커지는 중이면 읽지 않음, 멈춘 뒤 두 번째 훑기에서 읽음);
test('무시할 이름', () => { for (const n of ['a.crdownload','a.json.crswap','x.part','x.partial','x.tmp','x.download','~$a.xlsx','.a','desktop.ini','Thumbs.db']) assert.ok(isIgnored(n), n); assert.ok(!isIgnored('목록작성_1.json')); });
test('해석 못 한 파일은 5초·15초·1분·5분·15분, 24시간이면 격리', …);
test('뒤 절반이 0이던 파일이 온전해지면 격리 없이 받음', …);
test('완료나 격리도 크기·시각이 바뀌면 처음부터', …);
test('자동 저장본: 1분마다 덮이면 2시간에 한 번', …8시간 동안 4번, 간격이 모두 120분 이상);
test('자동 저장본: 멈춘 지 10분, 지난번 읽은 지 30분이면 읽음', …);
test('한 시간에 3번 덮인 보통 이름도 자동 저장본', …0·20·35분에 저장);
test('첫 파일은 기다리지 않음', …처음 보는 자동 저장본은 두 번 연속 같으면 바로 읽음);
test('시계가 60일 앞섰다가 돌아와도 다음 훑기에서 읽음', …지난 시간이 음수면 다 지난 것으로);
test('파일에 적힌 시각이 미래여도 "안 바뀜"은 본 시간으로 잼', …);
test('읽기 전에 사라지면 사라짐, 이미 읽은 것이 사라지면 완료 그대로', …);
test('목록을 못 얻으면 아무것도 바꾸지 않음', …listing=null);
```

- [ ] **Step 2: FAIL → 구현 → PASS.** 규칙은 설계 5.5. 처음 보는 파일은 "마지막으로 읽은 지"를 무한으로 치므로 (나)에 걸려 바로 읽는다.
- [ ] **Step 3: Commit** `"관리자: 감시 판단 규칙"`

---

### Task 2: 감시 돌리기

**Files:**
- Create: `admin/src/watch/index.js`
- Modify: `admin/src/app.js`, `admin/src/library/missing.js`, `admin/src/web/routes.js`
- Test: `admin/tests/watch.test.js`

**Interfaces:**
- Consumes: `plan.step/afterRead`, `store.newTemp`, `intake.receive({source:'감시', actor:'watch', unreadable, autosave:Row.auto})`, `home.overlap`
- 받은 결과를 상태로 바꾸는 표:

| `receive`의 결과 | `afterRead` | `watch_file.state` |
|---|---|---|
| 새 판, 같은 파일, 같은 내용, 딸린 자료 | 받음 | 완료 |
| 기다림 | 해석 못 함 | 기다림. 24시간째에는 `unreadable:'격리'`로 한 번 더 부름 |
| 격리 | 격리 | 격리 |
| 물어보기 | 받음 | 완료, `note`에 "모르는 파일"(보관하지 않음) |
| 거절(300MB 초과, 암호 ZIP) | 받음 | 완료, `note`에 이유 |
| `IntakeError`, 열기 실패 | 잠김 | 기다림(간격을 늘림) |

- Produces:
  - `watch.addRoot(path, {slow?}) → {id, slow}`(못 읽으면 이유와 함께 거절, 자료·백업·다른 감시 폴더와 겹치면 거절), `watch.removeRoot(id)`(`active=0`으로만 두고 `watch_file`은 남김. 같은 경로를 다시 더하면 그 줄을 켬. 겹침 검사는 켜진 것만), `watch.readNow(rootId, rel) → Receipt`, `watch.tick()`(시험용), `watch.status() → [{id,path,slow,visible,files:[…]}]`
  - `missing.list`의 `'안 읽은 감시 파일'`(설계 6.4의 6번. `watchKey = root_id|rel|mtime`)과 `missing.unknown()`의 `unreadWatch, hiddenRoots`
  - 길: `GET /api/watch`(`watch.read`), `POST /api/watch`(`setting.edit`, `{add}|{remove}|{slow}`), `POST /api/watch/read`(`file.import`), `GET /api/folders?path=`(`setting.edit`, 폴더 이름만)

- [ ] **Step 1: 시험**

```js
test('감시 폴더에 놓은 A/02~09를 모두 받고 폴더의 파일은 그대로', …이름·크기·mtime·내용이 전과 같음);
test('손상 파일의 감시 줄', …D/02·D/03·D/20은 기다림, D/04는 바로 격리, D/31은 무시, D/30은 이름만 목록에(보관하지 않음));
test('읽는 동안 바뀌면 버리고 다시 기다림', …복사 도중 덮어씀 → receipt 없음, tmp 비어 있음);
test('잠긴 파일은 거절이 아니라 다시 시도', …open이 EBUSY·EPERM을 내게 함);
test('하위 폴더는 보지 않음', …백업/x.json);
test('폴더가 사라졌다 돌아옴', …visible=false, 목록 그대로 → 돌아오면 이어서);
test('안 읽은 변경이 있으면 "모두 있습니다"가 나오지 않음', …A/08을 감시로 받은 뒤 같은 파일을 바꿈 → missing에 이름과 바뀐 시각 → readNow 뒤 사라짐);
test('못 읽고 사라진 저장분: 확인함으로 처리, 다시 바뀌면 풀림', …);
test('감시·자료·백업 폴더가 서로를 포함하면 거절', …세 짝 모두);
test('D/02를 24시간 둠', …접수는 격리 한 줄뿐이고 원본이 보관됨);
test('저장 중 ENOSPC면 접수 없이 다시 시도하고, 공간이 생기면 받음', …);
test('자동 저장본으로 받은 판은 version.autosave=1', …);
test('덮인 뒤 읽기 전에 끄고 켜도 안 읽은 파일로 남음', …);
test('감시를 그만두었다가 같은 폴더를 다시 더함', …파일 상태가 이어짐);
test('조사를 모르는 감시 파일과 안 보이는 폴더가 missing.unknown에 있음', …);
test('끄고 켜도 다시 받지 않음', …5천 파일 가운데 절반에서 닫고 다시 시작 → 같은 파일의 receipt가 한 번씩); // Review Focus 2
test('5천 파일을 받는 동안 GET /api/surveys가 2초 안', …); // Review Focus 2
```

- [ ] **Step 2: FAIL → 구현 → PASS.** `watch_file`이 `Row`를 지킨다. DB에 칸이 없는 `seen, since, auto, changes, readKey`와 이유는 `note`에 JSON으로 둔다. 파일은 스트림으로 `store.newTemp()`에 복사하고 앞뒤 `stat`을 견준다. 감시 폴더의 모르는 파일은 `keepUnknown` 없이 넘기고 `'물어보기'`가 오면 이름만 남긴다. `slow`의 기본값은 `realpath.native`가 `\\`로 시작하면 참, 알아내지 못하면 참.
- [ ] **Step 3: 실제 조사 프로그램으로 확인한다.** v174 HTML의 자동 저장이 쓰는 File System Access 쓰기를 흉내 낸 쓰기(임시 파일 `.crswap` → 바꾸기)를 1분 간격 대신 1초 간격으로 200번 하면서 감시를 돌려, 쓰기 실패가 0인지 본다. Windows 잠금은 여기서 확인할 수 없으므로 설계 13.3의 4번으로 남긴다.
- [ ] **Step 4: Commit** `"관리자: 감시 폴더"`

---

### Task 3: 백업 만들기와 시험 복원

**Files:**
- Create: `admin/src/backup/run.js`, `admin/src/calc/backup-worker.js`
- Modify: `admin/src/home.js`, `admin/src/library/aside.js`
- Test: `admin/tests/backup.test.js`

**Interfaces:**
- Consumes: `store.verify/quick/stream`, `db`
- Produces:
  - `home.readBackupConf(home) → {place|null, time, installId}`(파일이 없으면 `installId`를 만들고 `time:'12:30'`으로 적음), `home.writeBackupConf(home, patch)`(임시 파일 → fsync → 이름 바꾸기). `backup`의 함수는 `createBackup({home, db, store, now})`가 돌려주며, 자기 폴더인지(`mine`)는 여기의 `installId`와 `owner.json`의 `id`·`pc`로 본다
  - `backup.create({place, reason:'날마다'|'시작'|'최종본'|'문서'|'손으로'|'복원 직전'|'판 올림 직전', fullHash?}) → {id, dir, result:'확인됨'|'일부 빠짐'|'실패', missing:[sha], known:[sha], note}`
  - `backup.verify(dir, {fullHash}) → {ok, badDb, badManifest, badBlobs:[sha]}`
  - `backup.list(place) → [{dir, at, reason, owner:{id,pc,mine}, verified:{at,result,fullHash}|null, versions, readable}]` (DB를 보지 않고, 그 자리의 모든 설치본 폴더를 봄)
  - `Manifest = {format:1, install, made_at, reason, app, schema, rules, rows:{표:줄 수}, blobs:[{sha,size,packed,origin}], missing:[], known_missing:[]}`

- [ ] **Step 1: 시험**

```js
test('백업 → 확인됨, manifest의 줄 수와 원본이 DB와 같음', …);
test('실행 중에 쓰고 있어도 온전함', …create 도중 받기 10건 → 백업 DB가 quick_check 통과, manifest가 가리키는 원본이 모두 있음);
test('두 번째 백업은 새 원본만 복사', …);
test('백업의 원본이 상했으면 PC의 맞는 사본으로 바꿔 넣고 확인됨', …);
test('PC에도 백업에도 맞는 사본이 없으면 일부 빠짐', …missing에 그 원본. "확인됨"이 아님);
test('잃은 원본으로 확인함 → 다음 백업은 확인됨(알고 있는 빠진 원본 1개)', …새로 하나 더 잃으면 다시 일부 빠짐);
test('손상 파일로 확인한 것은 잃은 것의 확인으로 치지 않음', …격리 파일에 aside를 켠 뒤 실물을 잃음 → aside가 저절로 꺼지고 일부 빠짐);
test('공간이 모자라면 실패, 옛 백업은 그대로, 늘리면 다음 백업이 확인됨', …쓰기에 ENOSPC를 넣음);
test('도중에 죽으면 완성 이름의 폴더가 없음', …SIGKILL 20번);
test('다른 설치본의 백업도 목록에 PC 이름과 함께 나옴', …);
```

- [ ] **Step 2: FAIL → 구현 → PASS.** 순서는 설계 10.1의 1~5. 백업 일꾼은 자기 읽기 전용 연결을 연다. `VACUUM INTO`는 자료 폴더의 `tmp/`에 만든다. 원본 목록은 **백업된 DB**에서 읽는다(그 사이 늘어난 것을 섞지 않는다). `blob.state`가 `'없음'`이 될 때 그 `sha256`의 켜진 `aside`를 끄는 일은 `aside.js`에 `clearOnLost(sha)`로 둔다.
- [ ] **Step 3: Commit** `"관리자: 백업과 시험 복원"`

---

### Task 4: 언제 백업하나

**Files:**
- Create: `admin/src/backup/schedule.js`
- Modify: `admin/src/app.js`, `admin/src/web/routes.js`, `admin/src/library/final.js`
- Test: `admin/tests/backup-schedule.test.js`

**Interfaces:**
- Produces:
  - `schedule.due({now, lastOkAt, lastTryAt, lastFullAt, time:'12:30', startedAt}) → {reason, fullHash}|null` (순수. `lastFullAt`은 `verified.json`에서 읽고, 7일이 지났으면 `fullHash:true`)
  - `schedule.request(reason) → Promise` (최종본 지정과 문서 생성이 부름. 5분 안의 것은 하나로). 한 번 돌 때의 순서: `backup.create` → 확인됨이면 `keep.sweep`(작업 5에서 이음)
  - `schedule.warn({now, lastVerifiedAt, lastResult, place}) → {level:'없음'|'붉음', text}|null`
  - 한 번에 하나만 돈다. 도는 중에 온 요청은 끝난 뒤 한 번으로 합친다
  - 길: `GET /api/backup`(`setting.edit`), `POST /api/backup`(`backup.run`), `POST /api/backup/place`(`setting.edit`, 써 보고 확인), `GET /api/settings`·`POST /api/settings {userName?, backupTime?, firstRunDone?}`(`setting.edit`. `userName`은 `users`의 `local` 줄, `backupTime`은 `backup.json`, 나머지는 `setting`. 기록을 남김). `GET /api/state`의 `backup:{at,result,warn}`

- [ ] **Step 1: 시험**

```js
test('그날 백업이 없으면 시작할 때', …); test('12:30을 지나면 한 번', …);
test('절전으로 12:30을 건너뛰어도 깨어난 뒤 한 번', …); // Review Focus 3
test('실패하면 1시간 뒤 다시', …); test('마지막으로 전부 본 지 7일이 지나면 fullHash, 무작위 20개에 안 든 원본의 1바이트 손상도 찾음', …);
test('설정을 저장하고 다시 읽음', …); test('최종본 지정 뒤, 5분 안의 여러 번은 하나로', …);
test('자리가 없으면 실패로 적고 다른 일은 됨, 돌아오면 이어서', …); // Review Focus 1
test('3일이 지나거나 실패하면 붉음, 같은 디스크면 알림', …);
```

- [ ] **Step 2: FAIL → 구현 → PASS → Commit** `"관리자: 자동 백업"`

---

### Task 5: 옛 백업 정리

**Files:**
- Create: `admin/src/backup/keep.js`
- Modify: `admin/src/backup/schedule.js`
- Test: `admin/tests/backup-keep.test.js`

**Interfaces:**
- Produces: `keep.choose(list, now) → {keep:dir[], drop:dir[]}`(순수), `keep.sweep(place) → {snapshots, blobs}`

- [ ] **Step 1: 시험**

```js
test('1년치 매일 백업 → 날짜별 14, 주별 8, 월별 12', …남는 날짜를 글로 적어 견줌);
test('손으로·복원 직전·마지막으로 확인된 것·까닭을 못 읽는 것은 남김', …);
test('manifest를 하나라도 못 읽으면 원본을 정리하지 않음', …);
test('남은 manifest가 가리키는 원본은 지우지 않음', …);
test('복원으로 DB 기록이 옛것이 되어도 같은 결과', …backup_run을 비우고 다시);
test('다른 설치본의 폴더는 건드리지 않음', …owner.json이 다름 → 새 폴더를 만들고 옛 폴더의 파일 목록이 그대로); // Review Focus 5
test('일부 빠짐이나 실패 뒤에는 정리하지 않음', …);
test('확인된 백업 뒤에 schedule이 정리를 부름', …);
```

- [ ] **Step 2: FAIL → 구현 → PASS → Commit** `"관리자: 옛 백업 정리"`

---

### Task 6: 복원

**Files:**
- Create: `admin/src/backup/restore.js`
- Modify: `admin/src/main.js`(전환한 뒤 새 프로세스를 띄움), `admin/src/web/session.js`, `admin/src/web/routes.js`
- Test: `admin/tests/restore.test.js`

**Interfaces:**
- Consumes: `backup.create/verify/list`, `home.switchData`, `recover.run`
- Produces:
  - `restore.preview(dir) → {now, then, lost:[{type,label,at}], cannotCompare:boolean}`. `type`은 `'최종본'|'제외'|'확인함'|'이름·묶음'|'연결'|'설정'|'결과 문서'`
  - `restore.check(dir) → {startable, why, badBlobs:[{sha,name,fixable}]}`
  - `restore.run(dir, {acceptMissing:boolean, acceptNoBackup:boolean}) → {data:'data-0002'}`
  - 길: `GET /api/restore?dir=`(`backup.restore`), `POST /api/restore`(`backup.restore`), `GET /api/restore/doc/:id`(`backup.restore`, 사라질 결과 문서 내려받기), `POST /api/old-data {dir}`(`backup.restore`, 지움)
    `GET /api/old-data`(`backup.restore`) → `[{dir, at, canRemove}]`
  - `oldData.list(now) → [{dir, at, canRemove}]`, `oldData.canRemove(dir, now) → boolean`(14일, 받은 원본이 모두 새 폴더에 있음), `oldData.remove(dir, actor)`(지우기 직전에 `canRemove`를 다시 봄. 지금 쓰는 폴더와 `data-` 밖은 거절)

- [ ] **Step 1: 시험**

```js
test('백업 → 자료 폴더 삭제 → 복원 → 최종본과 남은 판이 같음', …찾기와 문서 숫자는 3권에서 같은 시험에 더한다);
test('자료 자리를 통째로 잃고 새로 깔아도 복원됨', …SHELF_ADMIN_HOME을 새로 만들고 같은 백업 자리를 고름 → list에 옛 PC의 백업이 나오고 그것으로 복원. 그 뒤의 백업은 새 폴더에 쓰고 옛 폴더는 그대로);
test('백업 뒤에 받은 파일은 이름·때·사람까지 돌아옴', …);
test('백업 뒤에 잘린 채 격리한 파일과 [보관만] 고른 파일도 돌아옴', …);
test('사라질 것 목록', …백업 뒤에 한 최종본 지정·해제, 제외, 확인함과 되돌리기, 이름·기관·기기 묶음, 연결, 설정이 모두 나옴);
test('원본 1바이트가 바뀐 백업', …어느 파일인지 이름을 말함. 지금 폴더에 맞는 사본이 있으면 그것을 씀. 없으면 확인 없이는 시작되지 않고, 확인하면 나머지가 모두 복원되고 그 원본은 '없음');
test('DB나 manifest가 바뀌면 시작되지 않음', …);
test('새 스키마의 백업은 거절', …);
test('지금 상태를 백업하지 못하면 멈추고, 확인하면 옛 폴더를 남긴 채 계속', …);
test('지금 DB를 못 읽어도 복원됨', …cannotCompare=true, "사라질 것을 알 수 없습니다");
test('전환 앞뒤에서 100번 죽이기', …다시 켜면 늘 옛 자료나 새 자료 하나로 quick_check 통과, 받은 원본 유실 0); // Review Focus 4
test('복원하고 한 번 온전히 켠 뒤 DB가 상하면 옛 폴더로 돌아가지 않음', …안내 상태(작업 7). 작업 7에서 채운다);
test('옛 폴더는 14일 뒤, 원본이 모두 옮겨졌을 때만 묻기', …);
```

- [ ] **Step 2: FAIL → 구현 → PASS.** 순서는 설계 10.2의 1~7. 전환은 `home.switchData`의 이름 바꾸기 한 번이다. 다시 시작하는 순서: 옛 서버가 새 열쇠를 만들어 그 열쇠로 서명한 주소(2분 유효)를 `POST /api/restore`의 답으로 준다 → 포트를 닫고 잠금을 놓는다 → 새 `main.js`를 `detached`로 띄우며 그 열쇠와 포트를 환경 변수로 넘기고 끝난다 → 새 서버는 그 포트를 먼저 쓴다. 화면은 받은 주소를 `fetch`로 1초마다 부르고, 마지막 응답이 200일 때만(쿠키를 받은 것) 열쇠가 없는 `/`로 옮겨 간다. 연결 실패와 401은 아직 안 열린 것이다. 받은 주소는 한 번만 통하므로 그 주소로 옮겨 가지 않는다. 2분이 지나면 `바탕화면 아이콘으로 여세요`라고 한다. 새 `main.js`는 `quick_check`를 통과하고 포트를 열면 `home.confirmSwitch`를 부른다. 그 전에 새 폴더를 열지 못하면 `home.undoSwitch`로 되돌려 옛 폴더로 시작하고 이유를 화면에 보인다. `undoSwitch`가 거짓이면(이미 확인한 폴더) 옛 자료로 돌아가지 않고 작업 7의 안내 상태로 간다.
- [ ] **Step 3: Commit** `"관리자: 복원"`

---

### Task 7: 평소 점검과 사본으로 되돌리기

**Files:**
- Create: `admin/src/health.js`
- Modify: `admin/src/app.js`, `admin/src/db.js`, `admin/src/web/routes.js`
- Test: `admin/tests/health.test.js`

**Interfaces:**
- Produces:
  - `health.onStart() → {db:'정상'|'손상', lost:[sha], bad:[sha]}`, `health.daily(now)`(하루에 1/30씩 해시), `health.rescue(sha, actor) → {ok}`(백업의 맞는 사본으로)
  - DB가 상했을 때의 **읽기 전용 안내 상태**: `/`, `/open`, 정적 파일, `/launcher/stop`, `GET /api/state`(토큰과 안내만), `GET /api/backup`, `POST /api/backup/place`, `GET /api/folders`, `/api/restore*`, `POST /api/quit`만 되고 나머지는 503 `자료 파일이 상했습니다`
  - `GET /api/state`의 `warnings`에 `{type:'원본', sha, name, canRescue, asidePrevId}`
  - 길: `POST /api/rescue {sha}`(`backup.restore`), `POST /api/blobs/:sha/aside {on, reason, prevId}`(`version.exclude`. 잃은 원본과, 조사를 모르는 손상 파일을 확인함으로)

- [ ] **Step 1: 시험**

```js
test('DB가 상하면 쓰지 않고 따로 남기고 복원을 권함', …admin.db 가운데 4KB를 덮음 → admin.db.bad-<때> 사본이 있고 admin.db도 그 자리에 있음, 확인된 백업과 그보다 새로운 일부 빠짐 백업을 함께 보임);
test('상한 DB로 두 번 이어서 켜도 두 번 다 안내 상태', …빈 DB가 새로 생기지 않고 사본도 하나);
test('손상 파일로 확인함 → 실물을 잃어 저절로 꺼짐 → 잃은 원본으로 확인함이 HTTP로 됨', …);
test('상한 DB로 켠 상태에서 HTTP만으로 복원까지 마침', …state → backup → restore);
test('원본이 없어지면 시작할 때 알고, 30일 안에 바뀐 것도 앎', …);
test('백업 사본으로 되돌리면 정상이 되고 "원본을 읽을 수 없음" 판정이 다시 됨', …);
test('사람이 누르기 전에는 고치지 않음', …);
test('더 새 판의 DB면 아무것도 쓰지 않고 안내', …);
```

- [ ] **Step 2: FAIL → 구현 → PASS → Commit** `"관리자: 원본과 DB 점검"`. 상한 DB는 이름을 바꾸지 않고 **사본**(`-wal`·`-shm` 포함)을 남긴다. 자리에서 치우면 다음에 켤 때 빈 DB가 새로 생기고 원본이 모두 다시 받아져, 최종본과 제외가 사라진 상태가 정상처럼 보인다. 같은 내용의 사본이 있으면 다시 만들지 않는다.

---

### Task 8: 설정과 백업 화면, 첫 실행

**Files:**
- Modify: `admin/ui/js/settings.js`, `admin/ui/js/main.js`, `admin/ui/js/inbox.js`, `admin/ui/app.css`
- Create: `admin/ui/js/backup.js`, `admin/ui/js/first-run.js`
- Test: `admin/tests/e2e/watch-backup.test.js`

**Interfaces:**
- Consumes: Task 2·4·6·7의 길(설정은 작업 4의 `/api/settings`)
- Produces: `#/settings`(사용자 이름, 감시 폴더, 백업 자리와 시각), `#/backup`(목록·지금 백업·복원), 첫 실행 순서

- [ ] **Step 1: 화면 시험**

```js
test('첫 실행: 이름 → 백업 자리 → 감시 폴더(건너뛰기) → 파일 넣기', …);
test('머리줄에 늘 마지막으로 확인된 백업', …"마지막 백업 12-28 12:30 확인됨", 실패하면 붉은 줄과 글자);
test('폴더는 목록에서 고르거나 붙여 넣음, 못 읽는 폴더는 이유', …);
test('기다림·자동 저장본 표시와 [지금 받기]', …);
test('복원: 나란히 보고, 사라질 것을 보고, 확인해야 시작', …끝나면 새 화면이 저절로 열림);
test('상한 원본 → [이 사본으로 되돌리기]', …);
test('사본이 없는 원본 → 이유를 적고 [잃은 원본으로 확인함] → 다음 백업이 "확인됨(알고 있는 빠진 원본 1개)"', …);
test('감시 폴더가 안 보이거나 한 번도 못 읽은 파일이 있으면 최종본 확인 창에 알림', …);
test('14일이 지난 옛 자료 폴더는 묻고, 눌러야 지움', …);
```

- [ ] **Step 2: FAIL → 구현 → PASS → 화면을 찍어 눈으로 확인 → Commit** `"관리자: 설정과 백업 화면"`

---

### Task 9: 2단계 마무리

- [ ] **Step 1: 전체 시험** `npm run admin:test && npm run admin:e2e` → PASS
- [ ] **Step 2: 설치본을 만들어 푼 폴더에서** 감시 → 백업 → 자료 폴더 이름 바꾸기 → 복원을 한 번 돌린다
- [ ] **Step 3: `docs/관리자_설치확인.md`에** 설계 13.3의 3·4·5·8번을 더한다. 4번(자동 저장이 끊기지 않는지)은 조사 프로그램을 30분 넘게 켜 두고 자동 저장 표시를 보는 방법으로 적는다
- [ ] **Step 4: Commit 후 설치본과 확인 목록을 사용자에게 보낸다.** 확인이 끝나면 이때부터 실제 자료를 넣어도 된다고 알린다
