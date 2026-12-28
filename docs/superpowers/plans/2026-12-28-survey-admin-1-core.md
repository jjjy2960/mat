# 서가조사 관리자 1권: 작은 설치본, 받기, 정리, 최종본 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 조사 프로그램이 만든 파일을 끌어다 놓으면 원본을 보관하고, 조사별로 정리하고, 어느 판이 다른 판의 자료를 담는지 판정하고, 사람이 최종본을 지정하는 로컬 프로그램을 만든다.

**Architecture:** 본체(main) 프로세스가 HTTP와 단 하나의 DB 쓰기 연결을 맡는다. 무거운 계산(읽기·검사·포함 판정·요약)은 DB를 모르는 계산 일꾼(worker thread) 둘에게 맡기고 결과만 받아 짧은 트랜잭션으로 적는다. 포함 판정과 집계는 v174 HTML에서 뽑은 조사 프로그램의 실제 함수를 `vm`에서 돌린다.

**Tech Stack:** Node.js(개발은 `process.versions.sqlite`가 3.51.3 이상인 판. 22.24.0에서 확인함. 배포는 26.15.1 win-x64), CommonJS, `node:sqlite`, `node:http`, `node:worker_threads`, `node:vm`, `node:zlib`, `node:test`, Playwright, acorn·eslint(개발용), NSIS.

**Spec:** `docs/superpowers/specs/2026-12-28-survey-admin-design.md` (아래에서 "설계 N절"은 이 문서를 가리킨다. 함께 읽는다)

세 권의 순서: **1권(설계 15절의 0·1단계)** → 2권 `2026-12-28-survey-admin-2-watch-backup.md`(2단계) → 3권 `2026-12-28-survey-admin-3-documents.md`(3~5단계). Global Constraints는 세 권 모두에 적용한다.

## Global Constraints

- 새 코드는 모두 `admin/`에 둔다. `app/ src/ desktop/ installer/ tests/ tools/`는 고치지 않는다. 고칠 수 있는 기존 파일은 `.gitignore`와 루트 `package.json`(스크립트·개발 의존성 추가)뿐이다.
- 이 저장소는 공개다. **v174 HTML, 거기서 뽑은 코드(`admin/rules/v*.js`, `*.meta.json`), 앱에서 받은 정답(`admin/tests/golden/`), 무작위 자료(`admin/tests/corpus/`), 설치본(`admin/dist/`)을 커밋하지 않는다.** 실제 기관 자료도 커밋하지 않는다.
- 실행 때 쓰는 외부 코드는 `app/vendor/exceljs.min.js` 하나(3권에서만, 쓰기만).
- 인터넷에 아무것도 보내지 않는다. 127.0.0.1에만 연다. 포트는 47174, 쓰는 중이면 47175~47183.
- SQLite가 3.51.3보다 낮으면 시작하지 않는다. WAL, `synchronous=FULL`, `foreign_keys=ON`, busy timeout 5000ms.
- 원본은 고치지도 지우지도 않는다. 감시 폴더의 파일도 지우거나 옮기지 않는다.
- 시각은 모두 UTC 밀리초 정수로 저장하고 화면과 문서에는 `Asia/Seoul`로 보인다. 코드에서 시각은 주입받은 `now()`로만 읽는다.
- 프로그램이 스스로 한 일의 `actor`는 `local`로 적고 `reason`이나 `detail`에 까닭을 적는다("원본이 없어져 저절로 풀림"). `users`에 없는 값은 외래 키에 걸린다.
- 화면에 자료를 넣을 때 `innerHTML`을 쓰지 않는다. 이름을 열쇠로 쓰는 묶음은 `Map`으로 한다.
- 화면의 말은 조사 프로그램과 같은 낱말을 쓴다(철, 서가, 번호 겹침, 위치다름). "해시, 지문, 노드"를 내놓지 않는다. "진본", "분실", "모든 자료가 들어 있습니다"라고 하지 않는다.
- 진행 기록(`log/`)에 제목·이름·검색어·경로 밖 개인정보를 적지 않는다.
- 규칙 묶음이나 시험 자료가 없으면 시험을 건너뛰지 말고 `규칙 묶음을 먼저 만드세요: npm run admin:rules -- <v174 HTML 경로>`라고 실패한다.
- 시험은 먼저 쓴다. 시험의 `startApp`은 `port:0`을 쓰고, 47174를 쓰는 시험은 그 번호를 시험하는 것뿐이다. Playwright를 돌릴 때 기록(trace)은 끈다.

## Review Focus

설계가 암시하지만 13절 시험에 없는, 사람이 겪기 쉬운 다섯 가지. 괄호의 작업에 시험을 넣었다.

1. 여러 파일을 한꺼번에 놓았는데 그 사이 같은 파일이 두 번 들어 있음 → 하나는 새 판, 하나는 "이미 받은 파일"이고 오류가 나지 않는다(작업 13).
2. 2만 철 파일을 받는 동안 다른 화면을 눌러도 2초 안에 답한다(작업 16).
3. 끌어놓는 도중 창을 닫거나 새로고침함 → 반쪽 파일이 보관되지 않고 `tmp`에 찌꺼기가 쌓이지 않는다(작업 16).
4. 폴더를 통째로 끌어다 놓음 → 폴더 안 맨 위 파일을 받거나 "폴더 대신 파일을 놓아 주세요"라고 하며, 0바이트 파일로 오해하지 않는다(작업 17).
5. 파일 이름이 한글 자모로 풀린 모양(macOS·일부 압축 프로그램, NFD)이거나 200자가 넘음 → 이름은 그대로 보이고 받기와 꺼내기가 된다(작업 13).

---

## 파일 구조

```
admin/
  src/
    constants.js        한계값과 판 번호
    home.js             자료 폴더 정하기, 안전 검사, 잠금, current.json, run.json, start-error.json
    ticket.js           실행기와 서버가 함께 쓰는 서명
    store.js            원본 저장(경로를 만드는 유일한 곳)
    db.js  schema/001.sql
    reader/  index.js(종류 판별) json.js zip.js stream.js shape.js normalize.js
    rules/   context.js(vm 문맥) judge.js summary.js index.js
    calc/    pool.js worker.js
    library/ intake.js judging.js heads.js final.js aside.js missing.js view.js recover.js links.js
    web/     server.js session.js authz.js routes.js
    app.js              부품을 잇는 곳. 시험은 이것을 띄운다
    main.js             서버 프로세스 시작점
  launcher/launcher.js
  installer/admin.nsi  portable-readme.txt
  tools/     extract_rules.js make_golden.js make_corpus.js probe.js build_package.js
  rules/                (만들어지는 파일, git 제외)
  ui/        index.html app.css js/{api,dom,main,surveys,survey,inbox,settings,log}.js fonts/
  tests/     helpers.js fixtures/ golden/ corpus/ *.test.js e2e/*.test.js
```

`npm` 스크립트(루트 `package.json`에 더함): `admin:rules`(규칙 묶음을 뽑고 `admin/tests/html/extract.test.js`를 돌림), `admin:golden`, `admin:corpus`(셋 다 v174 HTML 경로를 받음), `admin:test`(`node --test --test-concurrency=1 "admin/tests/*.test.js"`. 포트와 시간을 재는 시험이 서로 부딪히지 않게 하나씩 돌린다), `admin:e2e`(`node --test --test-concurrency=1 "admin/tests/e2e/*.test.js"`), `admin:start`, `admin:package`.

**[계획에서 정함]** 설계가 만드는 사람에게 맡긴 것 가운데 여기서 정한 것
- DB 쓰기는 본체가 한다. 한 트랜잭션은 철 2,000줄까지만 넣고 나눠 커밋한다.
- 계산 일꾼은 둘이다. 판정(`judge*`)은 2번 일꾼만, 나머지는 1번 일꾼만 한다. 오래 걸리는 판정이 파일 받기를 막지 않게 하기 위해서다.
- 화면은 2초마다 `GET /api/state`를 불러 바뀐 것이 있으면 다시 읽는다.
- Edge는 전용 프로필 `%LOCALAPPDATA%\ShelfAdmin\browser`로 연다(기존 조사 프로그램 설치판과 같은 방식).
- 무작위 시험 자료는 v174 화면을 실제로 돌려야 만들어지므로 `tests/corpus/`에 만들어 두고 git에서 뺀다.

---

### Task 1: 자료 폴더, 두 번 실행 막기, 서명

**Files:**
- Create: `admin/src/constants.js`, `admin/src/home.js`, `admin/src/ticket.js`, `admin/tests/helpers.js`
- Modify: `package.json`, `.gitignore`
- Test: `admin/tests/home.test.js`

**Interfaces:**
- Produces:
  - `constants`: `{APP_VERSION:'0.1.0', SCHEMA:1, PORT:47174, PORT_TRIES:10, MAX_FILE:300*1024*1024, MAX_UNZIP:300*1024*1024, CLOCK_TOL:120000}`
  - `home.defaultHome(env, platform) → string` (`win32`: `%LOCALAPPDATA%\ShelfAdmin`. 그 밖: `SHELF_ADMIN_HOME`, 없으면 오류)
  - `home.checkPlace(dir, env, realpath) → void`, 어긋나면 `HomeError`(`code`: `'NETWORK' | 'ONEDRIVE'`)
  - `home.overlap(a, b) → boolean` (같거나 한쪽이 다른 쪽을 품으면 참. 대소문자·끝 구분자 무시)
  - `home.openHome(home, env) → {home, dataDir, tmpDir, release()}`. 먼저 `checkPlace`를 부른다. 잠겨 있으면 `HomeError('LOCKED')`
  - `home.switchData(home, name)`(이전 값을 `current.json.prev`에 남김), `home.undoSwitch(home) → boolean`(`prev`가 있을 때만 되돌리고 참), `home.confirmSwitch(home)`(`prev`를 지움. 새 폴더로 처음 온전히 켜진 뒤에 부름), `home.writeStartError(home, {code, message, at})`, `home.readStartError(home)`, `home.writeRun(home, {port,key,pid,startedAt})`, `home.readRun(home) → object|null`
  - `ticket.sign(key, now, ttl=30000) → string`, `ticket.verify(key, text, now, used:Map) → boolean`
  - `helpers.tmpHome(t) → string` (시험이 끝나면 지움), `helpers.fx('A/08') → {path, name, orig, buf}` (폴더와 파일 이름의 앞 글자로 찾음. `orig`는 `fixtures/목록.json`에 적힌, 조사 프로그램이 붙인 진짜 이름. 이름에 기대는 시험은 `orig`를 쓴다), `helpers.big('대장'|'목록') → {path, name, buf}`

- [ ] **Step 1: 실패하는 시험을 쓴다**

```js
test('네트워크 자리와 OneDrive 안은 거절', () => {
  const same = p => p;
  assert.throws(() => checkPlace('\\\\srv\\a', {}, same), {code:'NETWORK'});
  assert.throws(() => checkPlace('Z:\\a', {}, () => '\\\\srv\\share\\a'), {code:'NETWORK'});
  assert.throws(() => checkPlace('C:\\Users\\김\\OneDrive\\x', {OneDrive:'C:\\Users\\김\\OneDrive'}, same), {code:'ONEDRIVE'});
  checkPlace('C:\\Users\\김 철수\\AppData\\Local\\ShelfAdmin', {OneDrive:'C:\\Users\\김 철수\\OneDrive'}, same);
});
test('폴더가 서로를 포함하는지', () => {
  assert.equal(overlap('/a/b', '/a/b/c'), true);
  assert.equal(overlap('/a/bc', '/a/b'), false);
  assert.equal(overlap('/A/b/', '/a/B'), true);
});
test('두 번째로 열면 LOCKED, 놓으면 다시 열림', t => {
  const h = tmpHome(t), a = openHome(h);
  assert.match(a.dataDir, /data-0001$/);
  assert.throws(() => openHome(h), {code:'LOCKED'});
  global.gc?.(); assert.throws(() => openHome(h), {code:'LOCKED'});
  a.release(); openHome(h).release();
});
test('되돌리기는 확인하기 전까지만', t => {
  const h = tmpHome(t); openHome(h).release(); switchData(h, 'data-0002');
  assert.equal(undoSwitch(h), true); switchData(h, 'data-0002'); confirmSwitch(h);
  assert.equal(undoSwitch(h), false); // 여전히 data-0002
});
test('열면 옛 run.json과 start-error.json을 지운다', t => {
  const h = tmpHome(t); writeRun(h, {port:1,key:'k',pid:1,startedAt:1});
  writeStartError(h, {code:'X', message:'옛 이유', at:1});
  const a = openHome(h); assert.equal(readRun(h), null); assert.equal(readStartError(h), null); a.release();
});
test('서명은 한 번, 30초 안에만', () => {
  const used = new Map(), s = sign('K', 1000);
  assert.equal(verify('K', s, 2000, used), true);
  assert.equal(verify('K', s, 2000, used), false);
  assert.equal(verify('K', sign('K', 1000), 31001, new Map()), false);
  assert.equal(verify('X', sign('K', 1000), 1500, new Map()), false);
  assert.equal(verify('K', '엉뚱한 글', 1500, new Map()), false);
});
```

- [ ] **Step 2: `node --expose-gc --test admin/tests/home.test.js`** → 모듈이 없어 FAIL

- [ ] **Step 3: `home.js`, `ticket.js`를 구현한다.** 잠금은 `instance.lock.db`를 `node:sqlite`로 열어 `BEGIN EXCLUSIVE`를 잡고, 연결을 모듈 전역 `Map`에 붙잡아 둔다(지역 변수면 메모리 정리 때 풀린다. 설계 10.3). `current.json`이 없으면 `{"data":"data-0001"}`로 만든다. `current.json`과 `run.json`은 임시 파일 → fsync → 이름 바꾸기로 쓴다. 서명은 설계 11.1의 2번 모양 `만료.난수.HMAC-SHA256` 그대로이고 비교는 `timingSafeEqual`, `used`에서 만료된 난수를 지운다.

- [ ] **Step 4: `.gitignore`에** `admin/rules/v*.js`, `admin/rules/*.meta.json`, `admin/tests/golden/`, `admin/tests/corpus/`, `admin/dist/`**를 더하고 npm 스크립트를 넣는다**

- [ ] **Step 5: `npm run admin:test`** → PASS

- [ ] **Step 6: Commit** `git add admin package.json .gitignore && git commit -m "관리자: 자료 폴더와 두 번 실행 막기"`

---

### Task 2: 서버 뼈대와 보안 문지기

**Files:**
- Create: `admin/src/web/server.js`, `admin/src/web/session.js`, `admin/src/web/authz.js`, `admin/src/web/routes.js`, `admin/src/app.js`, `admin/src/main.js`, `admin/ui/index.html`, `admin/ui/app.css`, `admin/ui/js/main.js`
- Test: `admin/tests/web.test.js`

**Interfaces:**
- Consumes: Task 1의 `openHome, writeRun, ticket`
- Produces:
  - `authz.ACTS` : 설계 11.2의 할 일 이름 16개 배열
  - `authz.makeAuthorize(policy?) → {authorize(actor, act, target?) → boolean, surveyFilter(actor) → null | number[]}` (null은 전부). `policy = {surveys(actor) → null | number[], can?(actor, act, target) → boolean}`, 기본은 모두 허락
  - `server.createServer({getOrigin, routes, authenticate, authorize, ticketKey, now, onStop}) → http.Server`
  - 길 등록: `{method, path:'/api/surveys/:id', act, target?:(ctx)=>surveyId, raw?:true, handler:async ctx => body}`. `ctx = {app, actor, params, query, body, req, res}`. `act`가 없거나 `ACTS`에 없으면 서버를 만들 때 오류. **`/`, `/open`, `/launcher/stop`, 정적 파일만 예외 목록에 이름으로 적는다**
  - `app.startApp({home, now, port?, bind?, policy?, extraRoutes?}) → Promise<{origin, key, close(), db?, ...}>`
  - `helpers.client(app) → {get(path), post(path, json), upload(name, buf, query?)}` (열쇠로 세션을 얻고 머리글을 채움)
  - 바꾸는 요청의 머리글 이름 `X-Shelf-Token`. 값은 `GET /api/state`의 `token`

- [ ] **Step 1: 실패하는 시험을 쓴다.** `/api/echo`와 `/api/boom`은 `extraRoutes`로 넣는다. `raw(port, 요청 글)`은 `net` 소켓으로 글자 그대로 보내는 도우미다(`Host` 빠짐·둘을 만들려면 필요).

```js
for (const [name, host] of [['다름','evil.test'],['포트 다름','127.0.0.1:1'],['이름','localhost:PORT'],['빠짐',null],['둘',['127.0.0.1:PORT','127.0.0.1:PORT']]])
  test(`Host ${name} → 421 또는 400`, async () => assert.match(await raw(app, 'GET', '/', {host}), /^HTTP\/1\.1 4(21|00)/));
test('세션이 없으면 안내만', async () => {
  const r = await fetch(app.origin + '/'); assert.equal(r.status, 401); assert.match(await r.text(), /바탕화면 아이콘으로 여세요/); });
test('열쇠는 한 번만 되고 주소에 남지 않음', async () => {
  const u = app.origin + '/open?k=' + sign(app.key, now());
  const a = await fetch(u, {redirect:'manual'}); assert.equal(a.status, 303); assert.equal(a.headers.get('location'), '/');
  assert.match(a.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
  assert.equal((await fetch(u, {redirect:'manual'})).status, 401); });
for (const [name, h, want] of [['맞음',{},200],['Origin 없음',{origin:null},403],['Origin null',{origin:'null'},403],['다른 포트',{origin:'http://127.0.0.1:1'},403],
  ['토큰 틀림',{'x-shelf-token':'x'},403],['다른 자리에서',{'sec-fetch-site':'cross-site'},403]])
  test(`바꾸는 요청: ${name}`, async () => assert.equal((await rawPost(app, '/api/echo', h)).status, want));
test('응답 머리글', async () => { const r = await c.get('/'); assert.equal(r.headers.get('content-security-policy'), CSP); /* CSP는 설계 11.1의 글을 시험에 그대로 적는다 */
  assert.equal(r.headers.get('cache-control'), 'no-store'); assert.equal(r.headers.get('access-control-allow-origin'), null); });
test('할 일 이름이 없는 길은 서버가 뜨지 않음', () => assert.throws(() => createServer({...base, routes:[{method:'GET',path:'/x',handler(){}}]}), /할 일/));
test('로그인 없이 밖으로 열면 시작 거부', () => assert.rejects(startApp({home, bind:'0.0.0.0'}), /127\.0\.0\.1/));
test('47174를 다른 프로그램이 쓰면 다음 번호', async () => { /* net 서버로 47174 점유 뒤 */ assert.equal(new URL(app2.origin).port, '47175'); });
test('끝내기 요청은 서명만 보고 Origin이 있으면 거절', async () => { /* X-Shelf-Launcher: sign(key, now) */
  assert.equal(await stop({origin:app.origin}), 403); assert.equal(await stop({}), 200); });
test('오류 응답에 경로가 없음', async () => { const r = await c.get('/api/boom'); assert.equal(r.status, 500); assert.doesNotMatch(await r.text(), /admin[\\/]src/); });
```

- [ ] **Step 2: 시험을 돌려 FAIL을 본다**
- [ ] **Step 3: 구현한다.** 검사 순서: `Host` → `/open`·`/launcher/stop` 예외 → 세션 → (바꾸는 방법이면) `Origin`·토큰·`Sec-Fetch-Site` → `authorize` → 처리. `rawHeaders`에서 `Host`가 정확히 하나인지 센다. `getOrigin()`은 듣기 시작한 뒤의 `http://127.0.0.1:<포트>`. 오류 화면에는 `문제가 생겼습니다(번호 ab12cd)`만 보이고 자세한 것은 `log/`에 적는다. 첫 화면에는 "서가조사 관리자", 프로그램 판, Node 판, SQLite 판, 자료 폴더 쓰기 시험 결과를 보인다(0단계 확인용).
- [ ] **Step 4: 시험 PASS**
- [ ] **Step 5: Commit** `"관리자: 서버 뼈대와 요청 검사"`

---

### Task 3: 실행기와 0단계 설치본

**Files:**
- Create: `admin/launcher/launcher.js`, `admin/tools/build_package.js`, `admin/installer/admin.nsi`, `admin/installer/portable-readme.txt`, `docs/관리자_설치확인.md`
- Test: `admin/tests/launcher.test.js`, `admin/tests/package.test.js`

**Interfaces:**
- Consumes: `home.readRun, home.defaultHome, ticket.sign, POST /launcher/stop`
- Produces:
  - `launcher.js` 명령: 없음(열기), `--stop`(끝내기, 잠금이 60초 안에 풀리면 종료 코드 0, 아니면 3), `--no-open`(서버만, 자동 시작용), `--foreground`(창에 남아 서버를 직접 돌림)
  - `launcher.ensureServer({home, spawn, now, wait}) → {port,key}`, `launcher.findBrowser(env, exists) → {exe,kind:'edge'|'chrome'}|null`
  - `npm run admin:package` → `admin/dist/서가조사관리자_설치_<판>.exe`, `admin/dist/서가조사관리자_폴더판_<판>.zip`, 둘의 SHA-256

- [ ] **Step 1: 실패하는 시험을 쓴다**

```js
test('서버가 없으면 띄우고 열쇠로 연다', async t => { const h = tmpHome(t); const r = await ensureServer({home:h}); assert.equal((await fetch(`http://127.0.0.1:${r.port}/`)).status, 401); await stop(h); });
test('동시에 두 번 눌러도 서버는 하나', async t => { const h = tmpHome(t); const [a,b] = await Promise.all([ensureServer({home:h}), ensureServer({home:h})]); assert.deepEqual(a, b); await stop(h); });
test('강제 종료 뒤 다른 프로그램이 그 포트를 써도 새 서버가 열림', async t => { /* ensureServer → process.kill(pid,'SIGKILL') → 같은 포트를 net 서버로 점유 → ensureServer */
  assert.notEqual(b.port, a.port); assert.notEqual(b.key, a.key); });
test('--stop은 잠금이 풀릴 때까지 기다리고 0', async t => { assert.equal(await runLauncher(h, '--stop'), 0); openHome(h).release(); });
test('OneDrive 안이면 서버를 띄우지 않고 이유를 말함', async () => { const r = await runLauncherFull({SHELF_ADMIN_HOME: one + '/x', OneDrive: one}); assert.notEqual(r.code, 0); assert.match(r.notice, /OneDrive/); });
test('서버가 시작에 실패하면 그 이유를 말함', …낮은 SQLite인 척 → start-error.json의 글이 알림에 나옴);
test('실패한 뒤 원인을 없애고 다시 열면 알림 없이 열림', …);
test('Edge가 없으면 크롬, 둘 다 없으면 null', () => { /* common.nsh의 FindBrowser와 같은 경로 순서 */ });
test('폴더판 안에 있어야 할 것과 없어야 할 것', async () => { const names = await listZip(portable);
  for (const n of ['program/node.exe','program/src/main.js','program/launcher/launcher.js','program/ui/index.html','start.cmd']) assert.ok(names.includes(n), n);
  assert.ok(!names.some(n => /tests|fixtures|golden|corpus|\.git/.test(n))); });
```

- [ ] **Step 2: 시험 FAIL 확인**
- [ ] **Step 3: 실행기를 구현한다.** 순서: `run.json`이 있고 그 포트에 `/open` 서명이 통하면 그대로 연다 → 아니면 `spawn(process.execPath, [main.js], {detached:true, windowsHide:true, stdio:'ignore'})` 후 `run.json`을 0.2초마다 60초까지 기다린다("시작하는 중입니다"). 브라우저는 `--app=<origin>/open?k=… --user-data-dir=<home>\browser --no-first-run --no-default-browser-check`. 브라우저를 못 찾으면 기본 브라우저로 연다. 시작에 실패하면 `main.js`가 이유를 `start-error.json`에 적고 끝내고, 자리를 쓸 수 없는 오류는 실행기가 띄우기 전에 `checkPlace`로 본다. `LOCKED`는 실패가 아니므로 적지 않고 조용히 끝낸다. 실행기는 자기가 띄운 때보다 `at`이 늦은 것만 본다. 실행기는 `notify(글)`로 알린다: Windows에서는 이유를 적은 HTML 파일을 만들어 브라우저로 연다(회사 PC에서 막힐 수 있는 `mshta`나 PowerShell을 쓰지 않는다). 60초가 지나도 같다. 시험에서는 `notify`가 표준 출력에 적는다.
- [ ] **Step 4: 묶음을 만든다.** `https://nodejs.org/dist/v26.15.1/win-x64/node.exe`를 받아 `SHASUMS256.txt`의 `win-x64/node.exe` 값과 견주고 `admin/dist/cache/`에 둔다. 다르면 멈춘다. `node.exe`는 바이트를 바꾸지 않는다. NSIS는 `installer/setup.nsi`의 방식(사용자 폴더, `RequestExecutionLevel user`, 한국어)을 따르고 `InstallDir "$LOCALAPPDATA\ShelfAdmin"`, 프로그램은 `program\`에만 푼다. 바로가기는 `program\node.exe "program\launcher\launcher.js"`를 최소화 상태로 연다. 설치·제거 전에 이미 깔린 실행기로 `--stop`을 부르고 0이 아니면 파일을 바꾸지 않고 `프로그램을 끝낸 뒤 다시 해 주세요`라고 한다. 제거는 `보관한 자료도 지울까요?`를 묻고 기본은 아니요, 조용히 제거(`/S`)도 남긴다.
- [ ] **Step 5: `docs/관리자_설치확인.md`를 쓴다.** 설계 13.3의 1~3을 사람이 따라 할 수 있는 체크 목록으로(설치판, 폴더판, 검은 창, 창 닫은 뒤, 한글 사용자 이름, 결과 적는 칸).
- [ ] **Step 6: `npm run admin:test && npm run admin:package`** → PASS, 두 파일 생성. wine이 되면 `node.exe --version`까지 확인하고, 안 되면 확인하지 못했다고 적는다.
- [ ] **Step 7: Commit 후 두 파일과 확인 목록을 사용자에게 보낸다.** 답을 기다리는 동안 다음 작업을 계속한다. 실행이 아예 막힌다는 답이 오면 멈추고 설계 2절로 돌아간다.

---

### Task 4: 시험 자료와 규칙 묶음 뽑기

**Files:**
- Create: `admin/tools/extract_rules.js`, `admin/tests/fixtures/{A,B,C,D,F}_*/…`, `admin/tests/fixtures/README.md`
- Modify: `package.json`
- Test: `admin/tests/html/extract.test.js`

**Interfaces:**
- Consumes: 사용자가 준 v174 HTML(SHA-256 앞 `71d5e1fd`, 뒤 `5ec1e`), 시험 자료 묶음 `survey-admin-lab.zip`(아래)
- Produces:
  - `extract_rules.extract(htmlText) → {code, meta}`, 명령 `npm run admin:rules -- <HTML>` → `admin/rules/v174.js`, `admin/rules/v174.meta.json`
  - `meta = {html_sha256, app_version, ver, year, bundles:{agg:{roots,cut,decls}, merge:{roots,cut,decls}}}`
  - `v174.js`는 `module.exports = {agg:'…코드 글…', merge:'…코드 글…'}` (`vm`에 넣을 글이지 바로 실행되는 코드가 아니다)

**시험 자료 묶음:** 2026-12-28에 사용자에게 보낸 `survey-admin-lab.zip`이다. 안의 `README.md`에 폴더마다 무엇인지 적혀 있다: `fixtures/`(지어낸 자료 A~D와 F), `big/`(대장 2만 철, 목록 5천 철), `golden/`(앱에서 받은 정답 18개), `judge/`(검증이 끝난 판정기 참고 코드와 사례), `db/`(제약 시험 50개). 없으면 사용자에게 다시 달라고 한다. 저장소에는 `fixtures/`만 넣고, `big/`은 `admin/tests/corpus/big/`에, `golden.json`은 `admin/tests/golden/`에 둔다(둘 다 git 제외).

- [ ] **Step 1: 실패하는 시험을 쓴다**

```js
test('필요한 함수가 모두 있고 문법이 맞음', () => { for (const k of ['agg','merge']) new vm.Script(rules[k]);
  for (const n of ['prepareStage','migrate','mvLoop159','volFollow124','sameConf124','rawWork39']) assert.ok(meta.bundles.merge.decls.includes(n));
  for (const n of ['hubData','ledStats','expiry','onePage145','locOf','gone163']) assert.ok(meta.bundles.agg.decls.includes(n)); });
test('바깥 이름은 허락한 것뿐', () => { const ok = new Set(['document','localStorage','crypto','setTimeout','clearTimeout','requestAnimationFrame','ResizeObserver']);
  for (const k of ['agg','merge']) assert.deepEqual(freeNames(rules[k]).filter(n => !ok.has(n) && !meta.bundles[k].cut.includes(n)), []); });
test('모르는 화면 함수가 생기면 실패', () => assert.throws(() => extract(html.replace('function mvLoop159(', 'function mvLoop159(){newScreenThing()}function old159(')), /newScreenThing/));
test('뿌리 함수가 없으면 실패', () => assert.throws(() => extract(html.replaceAll('prepareStage', 'zz')), /prepareStage/));
test('v174가 아닌 HTML이면 도구가 멈춤', () => assert.match(run(['admin/tools/extract_rules.js', otherHtml]).stderr, /SHA-256/));
```

`html`은 환경 변수 `SLR_HTML`로 받는다. 이 시험만 HTML이 필요하므로 `admin/tests/html/`에 두어 `admin:test`에 걸리지 않게 하고 `npm run admin:rules`가 뽑은 뒤 돌린다.

- [ ] **Step 2: FAIL 확인**
- [ ] **Step 3: 추출기를 구현한다.** `function prepareStage`가 든 `<script>`를 acorn으로 읽어, 문장이 20개 이상 나올 때까지 바깥 블록·즉시 실행 함수를 벗긴다. 최상위 선언(함수, 구조 분해를 포함한 변수)을 이름표로 만들고, 뿌리에서 시작해 안에 나오는 모든 이름을 따라가며 모은다(속성 이름과 객체 열쇠는 뺀다). 원래 순서대로 내보내며 `const`·`let`은 `var`로 바꾼다. 뿌리와 끊을 목록은 설계 3.1의 표와 목록 그대로이고, 두 묶음 모두 `BUILD_YEAR, yearNow126`도 끊는다. `freeNames`는 eslint `no-undef`로 구한다(`tools/check_fragments.js`와 같은 방식).
- [ ] **Step 4: `SLR_HTML=<경로> npm run admin:rules -- <경로>`** → 시험 PASS, 선언 수가 집계 168, 합치기 217(묶음의 추출기와 같음)
- [ ] **Step 5: `git status`에 `admin/rules/`가 보이지 않는지 확인하고 Commit** `"관리자: 규칙 묶음 뽑는 도구와 가상 시험 자료"`

---

### Task 5: 규칙 문맥과 요약, 실제 앱과 대조

**Files:**
- Create: `admin/src/rules/context.js`, `admin/src/rules/summary.js`, `admin/src/rules/index.js`, `admin/tools/make_golden.js`
- Test: `admin/tests/summary.test.js`

**Interfaces:**
- Consumes: `admin/rules/v174.js`
- Produces:
  - `context.aggContext(w, {year}) → {run(코드 글) → 값}`: `w`의 사본을 싣고 **`sameConf124()`를 한 번 돌린 상태**. 3권의 보고서도 이것을 쓴다
  - `context.mergeContext({year, now}) → vm 문맥`
  - `summary.summarize(w, {year}) → Summary`
    `Summary = {kind:'목록형'|'대장형', live, volumes, confirmed, unconfirmed, shelves, unknownShelf, checked, total, ok, no, mv, extra, conflicts, fconf, hold, toCheck, base, newerApp, devs:[{id,code,name}], sync:[{id,at}]}`
    - `toCheck`는 설계 9.2의 항목 가운데 하나라도 걸린 철을 한 번씩 센 수. 밀려난 철(`conflicts`)은 `itemKey`로 따로 센다. 규칙은 묶음의 `golden/tocheck.js`에 있다
    - `newerApp`은 `w.app`이 `meta.ver`보다 새것인지. `-`로 자른 토막을 숫자로 견준다(앱의 `verCmp`)
  - `rules.surveyYear(now) → number`: `max(meta.year, now의 한국 시간 연도)`. 요약과 문서의 기준 연도다. 판정만 늘 `meta.year`를 쓴다
  - `rules.RULES_ID` = `v174:<html_sha256 앞 12자>`
  - 규칙 파일이 없으면 `require` 때가 아니라 처음 쓸 때 Global Constraints의 문구로 오류

- [ ] **Step 1: 실패하는 시험을 쓴다**

```js
for (const [name, g] of Object.entries(golden)) test('집계가 앱과 같음: ' + name, () => {
  const c = aggContext(load(name), {year: 2026});
  assert.deepEqual(c.run(PROBE), pick(g, ['hub','done','total','unknown','ledger','actual','st','exp','diff','one','dup'])); });
test('요약 B/05', () => { const s = summarize(w('B/05'), {year:2026});
  assert.deepEqual([s.kind,s.total,s.checked,s.ok,s.no,s.mv,s.extra,s.shelves], ['대장형',30,30,25,3,2,3,6]); });
test('요약 A/08', () => { const s = summarize(w('A/08'), {year:2026}); assert.deepEqual([s.kind,s.live,s.volumes,s.shelves,s.conflicts], ['목록형',27,27,6,0]); });
test('확인할 것은 겹치지 않게 셈', () => { for (const [k,n] of [['A/07',28],['A/08',4],['B/05',10],['B/04',16]]) assert.equal(summarize(w(k), {year:2026}).toCheck, n, k); });
test('새 판으로 만든 파일', () => { for (const [v,want] of [['2026-12-24-52',false],['2026-12-24-100',true],['2027-01-01-1',true],['2026-12-24-9',false]]) assert.equal(summarize({...w('A/08'), app:v}, {year:2026}).newerApp, want, v); });
test('앱이 치우는 충돌은 세지 않음: A/07에서 A-0002 제목을 진 값과 같게 고침', () => assert.equal(summarize(edited, {year:2026}).fconf, 1));
test('받은 자료를 바꾸지 않음', () => { const x = w('A/07'), before = JSON.stringify(x); summarize(x, {year:2026}); assert.equal(JSON.stringify(x), before); });
test('__proto__라는 부서', () => { summarize(withDept('__proto__'), {year:2026}); assert.equal({}.polluted, undefined); });
```

`PROBE`는 `make_golden.js`가 앱 안에서 돌리는 식과 같은 글이다. 한 파일(`admin/tools/probe.js`)에 두고 둘이 함께 쓴다. `onePage145`의 작성일은 오늘이므로 양쪽에서 `작성 YYYY-MM-DD`를 지운 뒤 견준다.

- [ ] **Step 2: FAIL 확인**
- [ ] **Step 3: 구현한다.** 문맥의 대역은 설계 3.1. `yearNow126`은 `()=>기준 연도`. `mode44`는 `()=>'pc'`, `delayFrame`은 바로 끝나는 비동기 함수, `MergeGuard53`은 `{capture:()=>0,validate:()=>0}`, `busyImport`는 `false`, 나머지 끊은 이름은 빈 함수. 문맥에 주는 전역: `document.querySelector`(app-version만), 빈 `localStorage`, `crypto, TextEncoder, performance, structuredClone, queueMicrotask, setTimeout, clearTimeout`. 문맥 안에 바깥 객체를 넘기지 않고 JSON 글로만 주고받는다.
- [ ] **Step 4: `make_golden.js`를 만든다.** v174 HTML 사본의 `window.__slrDict=` 앞에 `window.__ev=s=>eval(s);`를 넣어 Chromium에서 열고, 시험 자료 A·B의 판 12개, F의 4개(`ledB` 빼고), `corpus/big/`의 2개에 `PROBE`를 돌려 `tests/golden/golden.json`에 적는다. 적기 전에 HTML의 SHA-256을 확인한다. 묶음의 `golden.json`과 값이 모두 같아야 한다.
- [ ] **Step 5: 시험 PASS → Commit** `"관리자: 조사 프로그램 규칙으로 집계"`

---

### Task 6: JSON과 분할 저장 읽기

**Files:**
- Create: `admin/src/reader/json.js`, `admin/src/reader/stream.js`, `admin/src/reader/shape.js`, `admin/src/reader/normalize.js`
- Test: `admin/tests/reader-json.test.js`

**Interfaces:**
- Produces:
  - `json.readJson(buf) → {ok:true, value} | {ok:false, why:'잘림'|'형식 오류'}`
  - `json.checkProof(w) → {integrity:'일치'|'검사값 없음'} | {damaged:true, shelves:string[], why}` (받은 객체를 바꾸지 않음)
  - `stream.readStream(buf) → {ok:true, value:w} | {ok:false, why}`
  - `shape.checkShape(w) → {structure:'정상'|'일부 이상', notes:string[]} | {unreadable:true, why}`
  - `normalize.itemKey(x) → 'id|dev|at'`, `normalize.fingerprint(w) → hex`, `normalize.contentSha(w) → hex`, `normalize.canon(v) → string`

- [ ] **Step 1: 실패하는 시험을 쓴다**

```js
test('잘림과 형식 오류', () => { assert.equal(readJson(fx('D/02').buf).why, '잘림'); assert.equal(readJson(fx('D/03').buf).why, '잘림');
  assert.equal(readJson(Buffer.from('{"a":1,}')).why, '형식 오류');
  assert.equal(readJson(Buffer.concat([fx('A/08').buf.subarray(0,30000), Buffer.alloc(30000)])).why, '잘림'); });
test('A/08을 아무 데서나 잘라도 형식 오류라고 하지 않음', () => { const b = fx('A/08').buf; for (let n = 1; n < b.length; n += 997) assert.equal(readJson(b.subarray(0,n)).why, '잘림', String(n)); });
test('검사값', () => { assert.equal(checkProof(j('A/08')).integrity, '일치');
  assert.deepEqual(checkProof(j('D/04')).shelves, ['01-01']); assert.deepEqual(checkProof(j('D/06')).shelves, ['01-01']);
  assert.ok(checkProof(j('D/05')).damaged); assert.ok(checkProof(j('D/07')).damaged);
  assert.equal(checkProof(j('D/08')).integrity, '검사값 없음'); assert.equal(checkProof(j('D/09')).integrity, '일치'); assert.equal(checkProof(j('D/10')).integrity, '일치'); });
test('위조는 못 잡는다(검사값을 다시 계산한 파일은 일치로 나온다)', () => assert.equal(checkProof(j('D/11')).integrity, '일치'));
test('번호 중복은 일부 이상, 철 목록이 없으면 못 읽음', () => { assert.equal(checkShape(j('D/12')).structure, '일부 이상'); assert.ok(checkShape({...j('A/08'), items:{}}).unreadable); });
test('지문: 고치지 않고 다시 저장한 파일은 같음', () => { for (const k of ['C/01','C/02','C/03','C/04','D/01','D/08','D/09','D/10']) assert.equal(fingerprint(j(k)), fingerprint(j('A/08')), k);
  assert.notEqual(fingerprint(j('D/11')), fingerprint(j('A/08'))); });
test('내용 번호: 검사값만 다른 파일은 같고 저장 시각이 다르면 다름', () => { assert.equal(contentSha(j('D/08')), contentSha(j('A/08'))); assert.notEqual(contentSha(j('C/01')), contentSha(j('A/08'))); });
test('분할 저장은 A/08에 E-0001~0003이 더해진 내용', () => { const v = readStream(fx('C/07').buf).value; assert.equal(v.items.length, 31); assert.notEqual(fingerprint(v), fingerprint(j('A/08')));
  assert.equal(fingerprint({...v, items: v.items.filter(x => !x.id.startsWith('E-'))}), fingerprint(j('A/08'))); });
test('분할 저장의 한 글자가 바뀌면 거절', () => assert.equal(readStream(flip(fx('C/07').buf, 5000)).ok, false));
test('빈값 비교', () => { for (const v of [undefined,null,'',false,[],{}, {a:null}]) assert.equal(canon(v), canon(null)); assert.notEqual(canon(0), canon(null)); });
```

- [ ] **Step 2: FAIL 확인**
- [ ] **Step 3: 구현한다.** 규칙은 설계 5.3과 6.2의 "내용 지문"·"내용 번호". 잘림은 끝의 0 바이트를 뗀 길이가 줄었거나, 글자열·괄호를 세는 작은 훑기로 글이 끝날 때 아직 열린 것이 있으면 참이다. 그보다 앞에서 문법이 어긋나면 형식 오류다. 검사값은 `integrity23`을 뺀 얕은 사본으로 계산해 원래 키 순서를 지킨다.
- [ ] **Step 4: PASS → Commit** `"관리자: 작업 파일 읽기와 검사"`

---

### Task 7: ZIP 읽기와 종류 판별

**Files:**
- Create: `admin/src/reader/zip.js`, `admin/src/reader/index.js`
- Test: `admin/tests/reader-kind.test.js`

**Interfaces:**
- Consumes: Task 6
- Produces:
  - `zip.listZip(buf) → [{name,size,csize,method,offset,crc}]`, `zip.readEntry(buf, entry, limit) → Buffer`. 틀리면 `ZipError`(`code:'잘림'|'손상'|'거절'`)
  - `reader.inspect(buf, name) → Inspected`
    ```
    Inspected = {
      kind: '작업'|'참여'|'변경분'|'저장소 원본'|'엑셀'|'CSV'|'모름',
      verdict: '받음'|'잘림'|'형식 오류'|'격리'|'거절', reason, shelves:[], sid:null|string, dev:null|{id,code,name},
      packed: boolean,           // 저장할 때 gzip으로 담을지 (JSON·분할만 true)
      works: [{member, contentSha, fp, integrity, structure, notes, fmt, app, savedAt, name, org}]  // kind가 '작업'일 때 1개
    }
    ```
  - `reader.openWork(buf, member) → w` (판정·요약·검색 줄·비교가 원본을 다시 읽는 유일한 길. 분할과 ZIP도 풀어 준다)
  - `reader.openParts(buf) → w[]` (변경분 ZIP의 조각들. 다른 종류는 한 개짜리)

- [ ] **Step 1: 실패하는 시험을 쓴다**

```js
const K = {'A/01':'참여','A/08':'작업','A/10':'작업','C/03':'작업','C/04':'작업','C/05':'변경분','C/06':'변경분','C/07':'작업','C/08':'저장소 원본','A/20':'엑셀','A/22':'CSV','D/30':'모름'};
for (const [f,k] of Object.entries(K)) test(`${f}는 ${k}`, () => assert.equal(inspect(fx(f).buf, fx(f).name).kind, k));
test('이름이 아니라 내용으로', () => assert.equal(inspect(fx('A/08').buf, 'x.zip').kind, '작업'));
test('ZIP 복사본의 내용 지문은 낱개 파일과 같음', () => assert.equal(inspect(fx('A/10').buf,'a').works[0].fp, inspect(fx('A/08').buf,'a').works[0].fp));
test('잘린 ZIP은 1초 안에 잘림', () => { const t = performance.now(); assert.equal(inspect(fx('D/20').buf,'a').verdict, '잘림'); assert.ok(performance.now()-t < 1000); });
test('한 바이트 바뀐 ZIP은 격리', () => assert.equal(inspect(fx('D/21').buf,'a').verdict, '격리'));
test('새 자료 형식은 격리', () => { const r = inspect(fx('D/13').buf,'a'); assert.equal(r.verdict,'격리'); assert.equal(r.reason,'새 자료 형식'); assert.ok(r.sid); });
test('겹친 항목·같은 이름 둘·암호·부풀린 크기는 거절', () => { for (const z of [dupName(), overlapped(), encrypted(), bomb(301)]) assert.equal(inspect(z,'a').verdict,'거절'); });
test('손상 파일도 조사 번호를 읽을 수 있으면 돌려줌', () => assert.equal(inspect(fx('D/04').buf,'a').sid, j('A/08').sid));
test('300MB가 넘으면 읽기 전에 거절', () => assert.match(inspect({length: MAX_FILE+1},'a').reason, /300MB/));
```

- [ ] **Step 2: FAIL 확인**
- [ ] **Step 3: 구현한다.** 끝 표지(EOCD)를 뒤 65,557바이트에서 찾고 목차 전체의 범위를 먼저 확인한다. 항목은 `zlib.inflateRawSync(…, {maxOutputLength})`로 풀고 CRC와 크기를 본다. ZIP64와 암호 표지는 거절한다. `XLSX.CFB.read`를 쓰지 않는다. ZIP 판별 순서: `xl/workbook.xml` → 엑셀, `work.json` 하나 + `manifest-sha256.txt` 하나 → 작업, `delta-*.json` → 변경분, 그 밖 → 모름.
- [ ] **Step 4: PASS → Commit** `"관리자: ZIP 읽기와 종류 판별"`

---

### Task 8: 포함 판정

**Files:**
- Create: `admin/src/rules/judge.js`
- Test: `admin/tests/judge.test.js`

**Interfaces:**
- Consumes: `mergeContext`, `normalize.*`, `reader.openWork/openParts`
- Produces:
  ```
  judge(B, A, {kind='작업', rules}) → Promise<{
    result: '담음'|'확인 필요'|'안 담음', reason: string,
    items: [{id, f:string[]}],          // 바뀐 철. f가 ['+']면 B에 없는 철
    meta: [{k, b, a}],                  // 바뀐 설정
    dropped: [{id, to, title, shelf, late}],   // 알림 가
    settings: [{k, a, b}] }>            // 알림 나
  ```
  B와 A는 풀린 작업 자료. `kind`는 `'작업'|'변경분'|'참여'|'저장소 원본'`
  - `judge.onlySettings(r) → boolean` (철은 그대로고 설정만 달라 안 담음), `RULES_ID`가 바뀌면 옛 결과를 쓰지 않는다(작업 15)

- [ ] **Step 1: 표 시험을 쓴다.** 설계 13.2의 A·B 표 80칸을 시험에 글로 옮겨 적고 모든 쌍을 판정한다.

```js
const A = {'02':'02','03':'02 03','04':'02 03 04','05':'02 05','06':'02 06','07':'02 03 04 05 06 07','08':'02 03 04 05 06 07 08','09':'02 03 04 09'};
const B = {'02':'02','03':'03','04':'02 03 04','05':'02 03 04 05'};
// 행이 열을 담으면 '담음', 아니면 정확히 '안 담음'(표에는 '확인 필요'가 없다)
```

- [ ] **Step 2: "그 밖의 정답"의 판정 줄을 모두 시험으로 쓴다.** 자료는 `structuredClone`으로 고치는 도우미 `edit(w, fn)`으로 만든다. 한 줄에 시험 하나, 이름은 설계 표의 왼쪽 글 그대로.

```js
test('설정 하나만 바꿈', async () => { for (const fn of [w=>{shelf(w,'01-01').expected=77; touch(w)}, w=>{(w.alias.dept??={})['총무과']={to:'새과',t:T}}, w=>{w.dupIgnore['A-0001|A-0002']=T}, w=>{(w.rptNote??={})['2026-12-20']='메모'}, w=>{w.boxes['9']={t:T,loc:'1'}}])
  assert.equal((await judge(w('A/08'), edit(w('A/08'), fn))).result, '안 담음'); });
test('같은 sid에 다른 대장', async () => { const r = await judge(w('B/05'), otherLedger(w('B/05'))); assert.deepEqual([r.result, r.reason], ['확인 필요','대장이 다름']); });
test('버린 철을 그 뒤에 고침(A/06의 B-0003)', async () => { const r = await judge(w('A/08'), editDroppedLater(w('A/06'))); assert.equal(r.result,'담음'); assert.deepEqual(r.dropped.map(d=>[d.id,d.late]), [['B-0003',true]]); });
test('버리기 전 시각에 고쳤지만 버린 기기가 못 본 철', …담음, dropped B-0003 late=false);
test('결정이 to:A-9001이고 A-9001이 다시 버림', …담음, dropped에 B-0001);
test('시각이 모두 0인데 값이 다름: 비고·상자는 확인 필요, 제목·연도·부서·단위과제·보존기간은 안 담음', …);
test('uid 없는 이력이 A에만 있음 → 안 담음 / 양쪽 같은 철에 있고 서로 다름 → 확인 필요', …승인되지 않은 서가의 철로);
test('배치도를 저장한 판 → 같은 기기에서 철 하나를 더 고친 판이 담음', …map={r:{'01-01':[1,1,0]},m:[]});
test('기준표 세 판', …A⊃B, A⊃C, C⊃B는 담음 / B⊃A, B⊃C, C⊃A는 안 담음);
test('다른 시각으로 "중복 아님" / 치운 충돌 / "병합 · " 이력만 다름 → 합친 판이 옛 판을 담음', …);
test('서가 실물 수 30과 28', …늦은 쪽이 담음, settings에 30과 28);
test('조사 이름·기관, rk·lbl·boxCap이 다름 → 담음 + settings', …);
test('D/12와 A/08은 서로 확인 필요', …judge(D/12, A/08)의 이유는 'B는 조사 프로그램이 거절하는 파일', judge(A/08, D/12)의 이유에는 A-0001이 있음);
test('A에만 있는, 잘못 친 빈 서가(typed37) → 담음 / 실물 수가 있으면 안 담음', …묶음의 judge/cases.js);
test('같은 충돌인데 적은 사람 이름(who)만 다름 → 담음', …A/07 ⊃ fconf[0].who를 바꾼 A/07);
test('본철만 옮기고 권별 철은 아직 안 맞춘 새 판이 옛 판을 담음', …묶음의 judge/tidy.js 2번);
test('변경분 C/05를 C/04가 담지 않음 / 이력이 빈 철만 든 변경분 / 서가만 바뀐 변경분 → 안 담음', …kind:'변경분');
test('base가 다르거나 없으면 확인 필요', …A/08에 C/05를 kind:'변경분'으로);
test('저장소 원본 C/08을 A/08이 담지 않음(E-0001~0003)', …kind:'저장소 원본');
test('참여 파일 A/01은 A/08이 담음', …kind:'참여');
```
`…`로 줄인 줄은 자료를 만드는 식이고 기대값은 적힌 그대로다. 검증이 끝난 재료가 묶음의 `judge/cases.js, real.js, relax.js, codes.js`에 있다.

- [ ] **Step 3: "규칙을 빼면 실패한다"를 시험한다.** `judge`에 시험 전용 선택값 `off:Set`을 두고, 아래 규칙을 하나씩 끄면 위 시험 가운데 적어도 하나의 결과가 달라지는지 본다: `ledger, zeroTime, uidless, stripMerge, tidyAfter, mapSources, typed37, codesTime, issueKey, dupIgnoreKeys, structure`. `tidyAfter`(합친 뒤 정리)를 가르는 자료는 "A/07에서 A-0002 제목을 진 값으로 고치고 충돌은 남긴 판 ⊃ A/05"다(켜면 담음, 끄면 안 담음). `issueKey`는 위의 `who` 시험이 가른다. 둘 다 `judge/tidy.js`에 있다.

- [ ] **Step 4: FAIL 확인 후 구현한다.** 설계 6.2의 0~5단계 그대로. 고정 시각은 `1800000000000`, 기준 연도는 `meta.year`. B쪽 기준값은 "`migrate` → 싣기 → 합친 뒤 정리", 합친 쪽은 "`migrate` → 싣기 → `prepareStage(A)` → 같은 정리"이고 두 결과를 JSON으로 꺼내 견준다. 문맥의 `crypto.randomUUID`는 세는 대역으로 주고 정리 직전에 같은 값으로 되돌린다(합치기 중에는 다른 머리글). 실제 난수를 쓰면 정리가 만든 이력 줄이 두 쪽에서 늘 달라진다. 변경분·참여·저장소 원본은 0·2·3·4단계만 한다. 변경분은 먼저 `base`와 `sid`를 본다(5967줄). 저장소 원본은 문맥 안에서 `rawWork39`로 바꾼 뒤 쓴다. 조각이 여럿이면 조각마다 판정해 가장 나쁜 결과를 쓰고 철 목록은 합친다.

- [ ] **Step 5: PASS → Commit** `"관리자: 포함 판정"`

---

### Task 9: 무작위 시험

**Files:**
- Create: `admin/tools/make_corpus.js`, `admin/tests/truth.js`, `admin/tests/random.test.js`

**Interfaces:**
- Consumes: `judge`
- Produces: `npm run admin:corpus -- <HTML>` → `admin/tests/corpus/*.jsonl` (한 줄이 한 회차 `{files:[{w,H,k}], ops, tr}`), `truth(B, A) → {lost, drop, set, notice}`

- [ ] **Step 1: 묶음의 `gen.js`를 `make_corpus.js`로 옮기고 `package.json`에 `admin:corpus`를 더한다.** 구성 여덟 가지 × 10회, 50걸음: 보통 / 시계 오차 `[0,3600000,-300000]` / 기호 겹침 / 대장형 / 기준 파일 있음 / 되돌리기·번호 다시 쓰기 / 이름·정원·서가틀·잘못 친 서가 / 배치도. 씨앗은 파일에 적는다.
- [ ] **Step 2: 시험을 쓴다**

```js
test('틀린 "담음"은 0', …모든 쌍에서 result==='담음'이면 truth.lost와 truth.set이 비어 있음);
test('버린 철과 진 설정에는 알림이 있음', …truth.drop은 모두 dropped에, truth.notice는 모두 settings에);
test('모두 합친 끝 판 옆에 옛 판이 남는 회차는 2% 이하', …);
```

`truth.js`는 앱의 합치기 코드와 `judge.js`의 비교를 쓰지 않는다(`normalize.js`의 `itemKey`·`canon`만 함께 쓴다). 같은 잘못을 함께 하지 않게 하기 위해서다.

- [ ] **Step 3: 돌린다** → PASS. 실패하면 규칙을 느슨하게 하지 말고 그 쌍을 작은 시험으로 줄여 Task 8에 더한다.
- [ ] **Step 4: Commit** `"관리자: 포함 판정 무작위 시험"` (자료는 커밋하지 않음)

---

### Task 10: 원본 보관소

**Files:**
- Create: `admin/src/store.js`
- Test: `admin/tests/store.test.js`

**Interfaces:**
- Produces: `createStore(dataDir) →`
  - `newTemp() → {path, sink:Writable, done() → {path,sha,size}}` (쓰면서 해시)
  - `put(tempPath|Buffer, {sha,size,packed}) → Promise<void>` (이미 맞는 실물이 있으면 그대로 둠)
  - `read(sha, packed) → Promise<Buffer>` (해시까지 확인, 틀리면 `StoreError('손상')`, 없으면 `StoreError('없음')`)
  - `probe(sha) → {packed,size}|null`(DB 없이 어떻게 담았는지 알아냄: 그대로의 해시를 먼저 보고 아니면 gzip을 풀어 봄), `stream(sha, packed) → Readable`, `quick(sha, size, packed) → boolean`(크기 점검. 설계 10.1의 5번), `verify(sha, packed) → Promise<boolean>`, `list() → AsyncIterable<sha>`
  - `arrivals.append({sha,origin,name,at,actor,source})`, `arrivals.load() → Map<sha, 줄>`(규칙은 설계 5.2), `arrivals.badLines`
  - `cleanTemp()`

- [ ] **Step 1: 실패하는 시험을 쓴다**

```js
test('A~D의 모든 파일이 바이트까지 같게 되돌아옴', …packed는 inspect가 준 값);
test('해시가 아닌 이름은 거절', () => { for (const s of ['../x','AB'.repeat(32),'',null]) assert.throws(() => store.quick(s, 1, true)); });
test('gzip 끝 4바이트로 크기를 알아챔', …실물을 다른 파일로 바꾸면 quick이 거짓);
test('쓰다 만 줄 뒤에 붙여도 다음 줄을 읽음', () => { fs.appendFileSync(f, '\n{"sha":"ab'); arrivals.append(x); assert.ok(arrivals.load().has(x.sha)); assert.equal(arrivals.badLines, 1); });
test('같은 해시가 여럿이면 "받은 파일" 가운데 가장 먼저', …만듦(at 1) → 받음(at 3) → 받음(at 2) 순으로 넣으면 at 2의 이름);
test('이미 있는 실물이 틀리면 바꿔 넣음', …1바이트 바꾼 뒤 put → verify 참);
```

- [ ] **Step 2: FAIL → 구현 → PASS.** 경로는 `objects/<앞 2자>/<해시>`. 쓰기 순서는 같은 디스크의 `tmp/` → fsync → 이름 바꾸기 → 다시 읽어 해시 확인. 폴더 fsync가 안 되는 Windows에서는 건너뛴다.
- [ ] **Step 3: Commit** `"관리자: 원본 보관소"`

---

### Task 11: DB

**Files:**
- Create: `admin/src/db.js`, `admin/src/schema/001.sql`
- Test: `admin/tests/db.test.js`

**Interfaces:**
- Produces: `openDb(file) → {tx(fn), all(sql,...p), get(sql,...p), run(sql,...p), version, close()}`, `DbError('NEWER'|'OLD_SQLITE'|'BROKEN')`, `quickCheck(db) → boolean`, `peekVersion(file) → number`

- [ ] **Step 1: 시험을 쓴다.** 묶음의 `schema.test.js` 50개를 `node:test`로 옮기고 다음을 더한다.

```js
test('user_version이 하나 높으면 파일이 바뀌지 않음(정상 종료한 DB)', () => { const before = sha(file); assert.throws(() => openDb(file), {code:'NEWER'}); assert.equal(sha(file), before); assert.ok(!fs.existsSync(file+'-wal')); });
test('설정', () => assert.deepEqual([db.get('PRAGMA journal_mode').journal_mode, db.get('PRAGMA synchronous').synchronous, db.get('PRAGMA foreign_keys').foreign_keys], ['wal',2,1]));
test('트랜잭션 안에서 오류가 나면 모두 되돌림', …);
test('스키마가 설계 부록과 같음', () => assert.equal(norm(schema001), norm(sqlBlockOf('docs/superpowers/specs/2026-12-28-survey-admin-design.md'))));
```

- [ ] **Step 2: FAIL → 구현 → PASS.** `001.sql`은 설계 부록 가의 SQL 그대로에 사용자 `local`('이 PC 사용자'), `watch`('감시 폴더') 두 줄을 더한다(시험의 `norm`은 `INSERT` 줄을 뺀다). 판은 쓰기로 열기 전에 `peekVersion(file)`로 본다: `-wal`이 없으면 파일 머리 60~63바이트를 읽고(읽기 전용으로 열기만 해도 `-wal`·`-shm`이 생겨 남는다), `-wal`이 있으면 읽기 전용으로 열어 본다. 시험에 "강제 종료로 `-wal`이 남은 DB"도 넣는다.
- [ ] **Step 3: Commit** `"관리자: DB 구조"`

---

### Task 12: 계산 일꾼

**Files:**
- Create: `admin/src/calc/pool.js`, `admin/src/calc/worker.js`
- Test: `admin/tests/calc.test.js`

**Interfaces:**
- Consumes: `reader, rules, store`
- Produces: `createPool({dataDir}) → {run(name, args) → Promise, close()}`. 자료를 넘기지 않고 **원본의 자리(`ref = {sha, packed, member}`)만 넘긴다.**
  - `run('inspect', {temp, name, year}) → Inspected`(+`summary`: `kind`가 작업일 때), `run('inspectStored', {ref, name, year})`. `year`는 부르는 쪽이 `surveyYear(now())`로 넣음
  - `run('judge', {holder:ref, held:ref, kind}) → judge 결과`
  - 2·3권이 더할 이름: `items, compare, report`
  - 일꾼이 죽으면 그 일만 `CalcError('일꾼이 멈춤')`으로 끝나고 새 일꾼을 띄운다

- [ ] **Step 1: 시험**

```js
test('판정과 읽기는 서로 막지 않음', async () => { const slow = pool.run('judge', 2만 철 두 판); const t = performance.now(); await pool.run('inspect', A/08); assert.ok(performance.now()-t < 3000); await slow; });
test('일꾼이 죽어도 다음 일을 함', async () => { await assert.rejects(pool.run('_crash')); assert.equal((await pool.run('inspect', A08)).kind, '작업'); });
test('2만 철 판정 한 방향 15초 안', …);
```

- [ ] **Step 2: FAIL → 구현 → PASS.** 일꾼의 메모리 한계는 `resourceLimits.maxOldGenerationSizeMb: 2048`. `_crash`는 시험 환경 변수가 있을 때만 등록한다.
- [ ] **Step 3: Commit** `"관리자: 계산 일꾼"`

---

### Task 13: 받기

**Files:**
- Create: `admin/src/library/intake.js`, `admin/src/library/links.js`
- Test: `admin/tests/intake.test.js`

**Interfaces:**
- Consumes: `store, db, pool, now`
- Produces:
  - `intake.receive({temp:{path,sha,size}, name, origPath?, source:'끌어놓기'|'감시'|'다시 처리', actor, at?, keepUnknown?, autosave?, unreadable:'거절'|'기다림'|'격리'}) → Promise<Receipt>`
    - `Receipt = {result:'새 판'|'같은 파일'|'같은 내용'|'딸린 자료'|'격리'|'거절'|'물어보기'|'기다림', message, reason?, surveyId?, versionId?, sha?}`
    - `'물어보기'`(모르는 파일)와 `'기다림'`은 아무것도 저장하거나 DB에 적지 않은 상태다. `'거절'`은 `sha256`이 NULL인 접수 줄만 남긴다
    - `unreadable`은 잘림·형식 오류를 어떻게 끝낼지다. 끌어놓기는 `'거절'`, 감시는 `'기다림'`(24시간째에는 `'격리'`), 다시 처리는 `'격리'`
    - 저장하다 실패하면(공간 부족, 잠김, 네트워크) 결과가 아니라 `IntakeError`로 끝나고 DB에 아무 줄도 없다
    - `at`은 다시 처리할 때 `arrivals`의 받은 때(없으면 `now()`). `source`가 다시 처리이고 이름표에 줄이 이미 있으면 덧붙이지 않는다
    - `autosave`는 `version.autosave`에 적는다. 끌어놓기는 이름 규칙(`목록작성_자동저장_`으로 시작, `_최신.json`으로 끝남)으로 정한다
  - 같은 순간에 하나씩 처리한다(안에 줄을 둠)
  - `links.suggest(name) → surveyId[]`, `links.linkAttachment(sha, surveyId, actor)`, `links.linkQuarantine(sha, surveyId, actor)`
  - 새 판·딸린 자료를 적은 뒤 `onChange(surveyId)`를 부른다(Task 14가 판정을 시작)

- [ ] **Step 1: 시험을 쓴다**

```js
test('손상 파일 표(끌어놓기)', async () => { const want = {'D/01':'같은 파일','D/02':'거절','D/03':'거절','D/20':'거절','D/04':'격리','D/05':'격리','D/06':'격리','D/07':'격리','D/08':'같은 내용','D/09':'같은 내용','D/10':'같은 내용','D/11':'새 판','D/12':'새 판','D/13':'격리','D/21':'격리','D/30':'물어보기'};
  await recv('A/08'); for (const [f,r] of Object.entries(want)) assert.equal((await recv(f)).result, r, f); });
test('04와 06은 서가를 말함', …message가 /01-01/);
test('검사값 없는 것이 먼저 오면 뒤에 일치로 올림', async () => { await recv('D/08'); assert.equal(ver().integrity,'검사값 없음'); assert.equal((await recv('A/08')).result,'같은 내용'); assert.equal(ver().integrity,'일치'); });
test('딸린 자료를 먼저 넣어도 조사가 생기면 이어짐', async () => { for (const order of perms(['C/05','D/04','A/08'])) {…; assert.deepEqual(links(), {'C/05':S,'D/04':S});} });
test('손상 파일의 조사 번호로 새 조사를 만들지 않음', …D/04만 넣으면 survey 0줄, quarantine.sid_hint 있음);
test('다시 저장한 파일은 판이 따로 생기지만 "같은 내용"', async () => { await recv('A/08'); for (const f of ['A/10','C/01']) assert.equal((await recv(f)).result, '같은 내용', f); assert.equal(count('version'), 3); });
test('엑셀은 후보만 보이고 사람이 이어야 붙음', …A/20을 orig 이름으로 → survey_id NULL, suggest에 A 조사. linkAttachment 뒤 confirmed=1);
test('같은 파일 둘을 동시에 넣으면 하나는 새 판, 하나는 같은 파일', async () => assert.deepEqual((await Promise.all([recv('A/08'),recv('A/08')])).map(r=>r.result).sort(), ['같은 파일','새 판'])); // Review Focus 1
test('자모로 풀린 이름과 260자 이름', …receipt.orig_name이 받은 글자 그대로, 꺼내기 때 같은 이름); // Review Focus 5
test('시계 확인', …A/09는 받은 시각이 2026-12-17이면 clock_bad=1);
test('사람이 고친 이름은 새 파일이 와도 그대로', …title_fixed=1);
test('저장에 실패하면 IntakeError로 끝나고 DB에 아무 줄도 없음', …store.put이 ENOSPC. 화면에는 "보관하지 못했습니다. 다시 넣어 주세요");
test('unreadable: D/02', …거절 → 접수 한 줄에 sha256 NULL / 기다림 → 아무 줄도 없음 / 격리 → 원본 보관);
test('없어진 원본을 다시 넣으면 되찾음', …실물을 지우고 blob.state='없음' → recv → message /되찾/ , state='정상', 그 판과 '원본을 읽을 수 없음'이던 상대 판의 judged=0);
```

- [ ] **Step 2: FAIL → 구현 → PASS.** 순서는 설계 5.2의 1~7, 문구는 5.4. 결과 정하기: `content_sha`가 이미 있으면 `version_blob`만 더하고 같은 내용, `content_sha`는 새것이지만 같은 조사에 `fp`가 같은 판이 있으면 판을 새로 만들고 같은 내용, 둘 다 아니면 새 판. `inspect`가 준 요약은 `version.summary`에, 못 받은 기기까지 `devs`를 `device`에 적는다. 거절은 `blob` 없이 `receipt`만 남긴다. 받은 순서와 상관없는 값(`received_at`은 처음 받은 때)을 지킨다.
- [ ] **Step 3: Commit** `"관리자: 파일 받기"`

---

### Task 14: 남은 판, 제외, 최종본, 빠졌을 수 있는 자료

**Files:**
- Create: `admin/src/library/judging.js`, `admin/src/library/heads.js`, `admin/src/library/aside.js`, `admin/src/library/final.js`, `admin/src/library/missing.js`, `admin/src/library/view.js`
- Test: `admin/tests/library.test.js`

**Interfaces:**
- Consumes: `pool.run('judge')`, `db`, `intake.onChange`
- Produces:
  - `judging.start()`, `judging.idle() → Promise`, `judging.kick(surveyId)`. 한 조사씩 받은 순서대로 판정한다
  - `judging.candidate(versionId) → {pending:number}`: 최종본이 아닌 판을 고르려 할 때, 그 판과 이 조사의 모든 판·변경분·저장소 원본·참여 파일 사이에 없는 판정을 뒤에서 구해 **메모리에만** 둔다. `missing.list`와 `canSay`는 DB의 판정을 먼저, 없으면 메모리의 것을 본다. 둘 다 없으면 `'확인 중'`이다. `setFinal`이 같은 트랜잭션에서 메모리의 판정을 옮겨 적는다(판은 `coverage`, 변경분·저장소 원본·참여 파일은 `attachment_coverage`). 열쇠는 두 `sha256`과 `RULES_ID`이고, 원본을 못 읽으면 `확인 필요 "원본을 읽을 수 없음"`으로 두어 끝낸다. 그 원본을 되찾으면(다시 넣기, 백업 사본으로 되돌리기) 그 `sha256`이 든 메모리의 판정을 지운다
  - `heads.computeHeads(versions, coverage, finalVersionId) → Map<id, {head,devHead,sameAs}>` (DB를 모르는 순수 함수), `heads.pickLeader(list, finalVersionId) → version`
  - `final.setFinal({surveyId, versionId|null, prevId, memo, actor}) → {id}`, 어긋나면 `ConflictError`(409)
  - `aside.set({target:{versionId}|{sha}|{surveyId,devId}|{watchKey}, on, reason, prevId, actor})`, `aside.setMany({targets:[{target, prevId}], on, reason, actor})`(한 트랜잭션으로 모두 적거나 모두 거절), `aside.preview(versionId) → Promise<{revive:[판]}>`(없는 짝은 구해서 `candidate`와 같은 메모리에만 둠)
  - `missing.list(surveyId, versionId) → Missing[]`, `missing.canSay(surveyId, versionId) → boolean`
    `Missing = {type:'확인 중'|'담기지 않은 판'|'손상 파일'|'딸린 자료'|'못 받은 기기'|'안 읽은 감시 파일', label, versionId?, sha?, devId?, watchKey?, asidePrevId:number|null, syncAt?, items?:{only,changed}, settings?, why}`. `asidePrevId`는 그 대상의 마지막 확인함 기록 번호(꺼진 것 포함)이며, 없으면 DB의 `prev_id` 제약 때문에 다시 켤 수 없다
  - `missing.unknown() → {broken:number, unreadWatch:string[], hiddenRoots:string[]}` (조사를 모르는 것. 감시 둘은 2권에서 채움)
  - `final.cautions(versionId) → string[]` (검사값 없음, 일부 이상)
  - `view.notices(versionId, holderId) → {dropped:[{id,to,title,shelf,late}], settings:[{k,a,b}], sameDevice:boolean}` (판정의 알림 가·나). `holderId`는 최종본이 그 판을 담으면 최종본, 아니면 그 판을 접은 판이다. 화면에 그 이름을 함께 적는다
  - `view.marks(versionId) → ('시계 확인'|'확인하세요'|'되돌렸거나 갈라진 판'|'자동 저장본'|'검사값 없음'|'일부 이상'|'규칙보다 새 판')[]`
  - `missing.advice(surveyId) → {type:'합치기'|'대장 다름'|'설정만', versions}[]` (설계 6.3의 세 안내문)

- [ ] **Step 1: 순수 함수 시험.** 판정 표를 손으로 준 `computeHeads`: 설계 6.3 표의 다섯 줄, "확인 필요"는 담지 않은 것, 제외한 판은 빠짐, 대표 고르기(최종본 > 같은 기기면 늦은 저장(시계 확인은 뒤로) > `content_sha`).

- [ ] **Step 2: 흐름 시험**

```js
test('A 묶음: 남은 판 08·09, B 묶음: 05', …);
test('여러 순서로 넣어도 같음', …A/08을 최종본으로 정한 뒤, A 02~09 + B 02~05 + C/05 + D/04를 섞은 순서 8가지에서 남은 판·대표·조사 이름과 기관·조사 연결·missing.list(08)이 모두 같음);
test('무작위 자료를 섞은 순서로 넣어도 빠지는 것이 없음', …회차마다 끝 판을 최종본으로 → truth의 lost나 set이 비지 않은 판은 모두 missing.list에 있고 canSay=false. 판정 결과를 미리 구해 computeHeads와 missing만 돌림);
test('기준표 세 판을 여섯 순서로', …남은 판이 늘 A);
test('02를 최종본으로 하면 빠진 것이 보임', async () => { await recvAll('A/02'..'A/08'); setFinal('A/02'); await idle(); assert.equal(canSay('A/02'), false); assert.ok(types('A/02').includes('담기지 않은 판')); });
test('09가 최종이면 02·03·04는 담김, 05~08은 안 담김', …coverage에 09를 뺀 일곱 판이 모두 있음);
test('A/08 최종 + 저장소 원본 C/08', …'딸린 자료' 하나, items.only에 E-0001~0003);
test('가운데 판은 버림, 끝 판은 남김', …남은 판은 하나지만 canSay=false);
for (const [name, put] of [['격리 파일',…A/02 최종 + D/04],['최종본에 없는 변경분',…A/02 최종 + C/05(base가 달라 확인 필요)],['못 받은 기기',…A/08만 받음(devs에 이태블·박현장)],['판정 대기',…A/02 최종 + judged=0]])
  test('하나라도 있으면 "모두 있습니다"가 나오지 않음: '+name, …);
test('확인함으로 처리하면 빠지고 이력에 남음', …위의 앞 셋. 못 받은 기기는 두 대를 setMany로 한 번에 → canSay=true. 켬 → 끔 → 다시 켬도 됨);
test('C/05를 받고 C/04가 최종이면 변경분이 목록에 있음', …);
test('제외: 지문이 같은 판도 함께, 나중에 온 것도', …message /함께 제외했습니다/);
test('제외 → 되돌리기 → 처음과 같은 남은 판', …);
test('제외한 동안 새 판이 온 뒤 되돌림', …A/07 받음 → 제외 → A/08 받음 → 07 되돌림 → 남은 판은 08뿐);
test('최종본이 아닌 판을 골라 봄', …A/02~05·07~09를 받고 candidate(08) → pending이 0이 된 뒤 missing은 09와 박현장뿐이고 DB는 그대로. 이어서 setFinal(08) → 다시 판정하지 않고 coverage에 있음);
test('원본 하나를 잃은 조사에서 골라 봄', …A/03의 실물을 지우고 candidate(08) → pending이 0이 되고, 03은 "담기지 않은 판"(이유: 원본을 읽을 수 없음));
test('제외하면 되살아날 판을 미리 보임', …);
test('다른 판이 담는 옛 판은 되살아나지 않음', …A/03 → 07 → 08을 받고 07을 제외 → 남은 판은 08뿐, preview.revive는 빈 목록);
test('같은 기기의 표시', …A/08과 D/11은 둘 다 "확인하세요". 같은 기기의 두 판이 서로 담지 않으면 "되돌렸거나 갈라진 판");
test('알림 가·나가 남음', …A/08을 최종본으로 정한 뒤 A/06 줄에 B-0003과 A의 값, 서가 실물 수 30과 28);
test('최종본은 제외 못 함, 제외한 판은 최종본 못 함', …);
test('뒤늦은 지정은 거절', () => { const a = setFinal(v1, prev); assert.throws(() => setFinal(v2, prev), ConflictError); });
test('최종본은 새 판이 와도 바뀌지 않음', …07을 최종본으로 한 뒤 08을 받음 → 07은 접히고 최종본은 07, canSay=false, missing에 08);
test('대장이 다르면 합치라고 하지 않음 / 같은 기기 설정만 다르면 되살아난다고 알림', …advice의 type);
test('조사 이름만 고쳐 나중에 저장한 판이 대표', …넣는 순서 둘 다);
```

- [ ] **Step 3: FAIL → 구현 → PASS.** 판정할 짝: 새 판 N과 (남은 판 ∪ N의 기기의 남은 판) 양방향, 그리고 최종본과 이 조사의 모든 판·변경분·저장소 원본·참여 파일. 제외하면 그 지문의 판에 접혀 있던 판을, 되돌리면 되돌린 판(그 지문의 판 모두)과 거기 접혀 있던 판을 같은 트랜잭션에서 `judged=0`으로 만들고, 제외하지 않은 남은 판들과 그 기기의 남은 판들에 양방향으로 다시 견준다(이미 있는 판정은 다시 쓴다). 남은 판·최종본·제외를 적는 트랜잭션에서 `title_fixed=0`·`org_fixed=0`인 조사의 이름과 기관을 최종본의 값, 없으면 `pickLeader`가 고른 판의 값으로 고친다. 판정 결과와 관련 판의 `head·dev_head·same_as·judged=1`은 한 트랜잭션. 판정하는 동안 최종본이나 제외가 바뀌었으면 결과를 적기 직전에 다시 계산한다. `kind`가 엑셀·CSV·모름인 딸린 자료는 판정하지 않는다. 원본을 못 읽으면 `확인 필요 "원본을 읽을 수 없음"`. 감시 파일 조건은 2권에서 채우며 지금은 빈 목록이다.
- [ ] **Step 4: Commit** `"관리자: 남은 판과 최종본"`

---

### Task 15: 꺼졌다 켜졌을 때

**Files:**
- Create: `admin/src/library/recover.js`
- Test: `admin/tests/recover.test.js`, `admin/tests/kill.test.js`

**Interfaces:**
- Consumes: `store.list, store.probe, store.arrivals, intake.receive({source:'다시 처리', at, unreadable:'격리', keepUnknown:true}), judging`
- Produces: `recover.run() → {orphans, requeued, missing}` (서버가 요청을 받기 전에 부름)

- [ ] **Step 1: 시험**

```js
test('주인 없는 원본을 원래 이름으로 다시 받음', …DB만 지우고 시작 → 이름·받은 때·사람이 arrivals와 같음, receipt.source='다시 처리');
test('만든 문서는 다시 받지 않음', …origin='만듦' 줄);
test('다시 처리할 때 잘린 파일은 격리, 모르는 파일은 딸린 자료', …D/02, D/30);
test('줄이 없으면 이름 모름', …);
test('규칙 묶음이 바뀌면 처음부터 다시', …RULES_ID만 바꿔 다시 시작 → version.rules·summary·coverage·attachment_coverage가 모두 새 규칙, 남은 판은 같음);
test('100번 죽이기', {timeout:600000}, …);
```

`kill.test.js`: 자식 프로세스로 서버를 띄우고 A·B·C·D 파일을 이어서 올리다가 0~400ms 뒤 `SIGKILL`을 100번 한다. 끝에 확인할 것: 응답으로 "보관했습니다"를 받은 해시가 모두 `store.verify`를 통과, DB의 모든 `blob`에 실물이 있음, 끝까지 다시 넣은 뒤 남은 판·연결이 한 번도 끄지 않은 경우와 같음, `tmp/`가 비어 있음.

- [ ] **Step 2: FAIL → 구현 → PASS → Commit** `"관리자: 꺼진 뒤 이어서 하기"`

---

### Task 16: HTTP 길

**Files:**
- Modify: `admin/src/web/routes.js`, `admin/src/app.js`
- Test: `admin/tests/api.test.js`

**Interfaces:**
- Produces (모두 JSON, 오류는 `{error, code}`):

| 길 | 할 일 | 주고받는 것 |
|---|---|---|
| `GET /api/state` | `survey.view` | `{token, rev, version, jobs:{judging,intake}, backup:null, warnings:[]}`. `rev`는 자료가 바뀔 때마다 커짐 |
| `GET /api/surveys` | `survey.view` | `[{id,org,title,kind,live,final:{at,device}|null,heads,toCheck,sameTitle}]` |
| `GET /api/surveys/:id` | `survey.view` | `{survey, summary, final, prevFinalId, missing, unknown, canSay, advice, titles}`. `prevFinalId`는 `final_mark`의 번호 |
| `GET /api/surveys/:id/final-check?version=` | `survey.view` | `{missing, unknown, canSay, cautions, pending}` (고르려는 판 기준. `judging.candidate`를 부르고 기다리지 않음. 화면은 `pending`이 0이 될 때까지 "확인 중"으로 1초마다 다시 부름) |
| `GET /api/surveys/:id/files` | `survey.view` | `{devices:[{id,label,code,name,group,versions:[{id,name,savedAt,receivedAt,live,head,marks,notices,sameAs:{kind:'같은 내용'\|'설정만 다름',of,diff}\|null,asidePrevId}]}], attachments, quarantine, excluded}`. 뒤의 세 목록의 줄에도 `asidePrevId`가 있음 |
| `POST /api/import?keep=0\|1` | `file.import` | 몸은 파일 바이트, 이름은 `X-File-Name`(percent-encoding) → `Receipt` |
| `GET /api/blobs/:sha` | `file.download` | 원래 바이트, 늘 `attachment; filename*=UTF-8''…` |
| `POST /api/surveys/:id/final` | `final.set` | `{versionId\|null, prevId, memo}` → 409면 `{current}` |
| `POST /api/surveys/:id/aside` | `version.exclude` | `{targets:[{target, prevId}], on, reason}`, `GET …/aside-preview?version=` |
| `POST /api/surveys/:id` | `survey.edit` | `{title?, org?, rev}` → 409 |
| `POST /api/surveys/:id/groups` | `survey.edit` | `{label, devices:[…]}` / `{ungroup:groupId}` |
| `POST /api/link` | `file.link` | `{sha, surveyId}` |
| `GET /api/inbox` | `survey.view` | 최근 접수 200건, 조사를 모르는 손상 파일·딸린 자료(줄마다 `asidePrevId`) |
| `GET /api/log?before=` | `audit.view` | 기록 100건씩 |
| `POST /api/quit` | `app.quit` | |

- [ ] **Step 1: 시험**

```js
test('모든 길에 할 일 이름이 있음', () => { for (const r of routes) assert.ok(ACTS.includes(r.act), r.path); });
test('한 조사만 허락하면 다른 조사가 어디에도 없음', …policy로 A만 허락 → surveys, files, inbox, blobs(404), log에서 B의 이름·번호가 안 나옴);
test('모든 GET을 불러도 DB와 objects가 그대로', …시험이 따로 열어 둔 읽기 전용 연결의 `PRAGMA data_version`과 폴더 목록 비교. 쓴 연결에서는 이 값이 바뀌지 않는다);
test('올리다가 끊으면 찌꺼기가 없음', …몸의 절반만 보내고 소켓을 끊음 → tmp 비어 있음, receipt 없음); // Review Focus 3
test('300MB가 넘으면 읽다가 멈춤', …Content-Length로 바로 413, 길이를 속이면 300MB에서 끊음);
test('2만 철을 받는 동안 GET /api/surveys가 2초 안', …50ms마다 부르며 가장 긴 시간을 잼); // Review Focus 2
test('2만 철을 넣고 목록에 보이기까지 10초', …);
test('기록이 남음', …최종본 지정·제외·이름 고치기·연결마다 audit 한 줄, detail에 철 제목 없음);
```

- [ ] **Step 2: FAIL → 구현 → PASS → Commit** `"관리자: 화면용 주소"`

---

### Task 17: 화면

**Files:**
- Modify/Create: `admin/ui/index.html`, `admin/ui/app.css`, `admin/ui/js/{api,dom,main,surveys,survey,inbox,settings,log}.js`, `admin/ui/fonts/`
- Test: `admin/tests/e2e/core.test.js`

**Interfaces:**
- Consumes: Task 16의 길
- Produces: `dom.el(tag, attrs, ...children)`(글자는 늘 `textContent`), `dom.when(ms)`(한국 시간 `12-28 17:20`), 주소 `#/surveys`, `#/survey/:id/:tab`(`현황|파일|결과 문서|딸린 자료`), `#/inbox`, `#/settings`, `#/log`. 2·3권이 탭과 메뉴를 더한다

- [ ] **Step 1: 화면 시험을 쓴다**(Chromium, 1366×705)

```js
test('파일을 끌어다 놓으면 한 줄씩 결과가 보임', …A/02~09와 D/02를 한 번에 → 9줄, D/02 줄은 "파일이 중간에 잘렸습니다");
test('폴더를 놓으면 안의 맨 위 파일을 받음', …webkitGetAsEntry로); // Review Focus 4
test('모르는 파일은 [보관만]과 [그만두기]를 물음', …D/30);
test('조사 목록 → 파일 → 최종본 지정', …A/02~05·07~09에서 08을 고르면 "빠졌을 수 있는 자료"(09, 못 받은 기기 박현장)가 보이고, 다시 물은 뒤 지정됨. ★최종본 글자가 보임);
test('검사값이 없거나 일부 이상인 판은 이유를 보이고 다시 물음', …D/08만, D/12만. 막지는 않음);
test('조사를 모르는 손상 파일 수가 최종본 확인 창에 보임', …);
test('담긴 판의 알림', …A/08을 최종본으로 정한 뒤 A/06 줄에 버림 B-0003과 A의 값, 늦게 고쳤으면 "버린 뒤에 고침". 실물 수 30 → 28은 두 값으로, 같은 기기면 접힘. "설정만 다름"은 다른 칸을 두 값으로);
test('못 받은 기기 둘을 골라 이유 하나로 확인함', …줄마다 합친 기록의 때);
test('[프로그램 끝내기] → 확인 → 서버가 꺼지고 끝났다는 글', …);
test('판정 중에는 "확인 중"', …);
test('다른 창에서 먼저 바꾸면 새 상태를 보임', …두 쪽에서 지정 → 두 번째 쪽에 "다른 곳에서 먼저 바꿨습니다");
test('제외할 때 되살아날 판을 고르게 함, 이유가 없으면 못 함', …);
test('합치라는 안내와 합치지 말라는 안내', …);
test('제목·이름·파일 이름의 <img onerror>가 글자로 보이고 CSP 위반 0', …securitypolicyviolation을 셈);
test('마우스 없이', …Tab·Enter로 목록 → 조사 → 최종본 지정까지);
test('화면에 "해시"·"지문"·"노드"가 없음', …모든 화면의 innerText);
```

- [ ] **Step 2: FAIL → 구현 → PASS.** 배치는 설계 12.1의 그림, 색과 크기는 `docs/디자인_체계.md`의 변수 이름을 `app.css`의 `:root`에 옮겨 쓴다. 안내문은 설계 6.3·6.4의 인용문 그대로. "보관 번호" 앞 12자는 자세히 보기에만 둔다. 글꼴은 npm `pretendard-gov` 1.3.9의 `dist/web/static/woff2/PretendardGOV-{Regular,Bold}.woff2`와 `dist/LICENSE.txt`를 `ui/fonts/`에 넣는다(패키지 전체를 의존성으로 두지 않는다).
- [ ] **Step 3: 화면을 1366×705와 1920×1080으로 찍어 눈으로 본다.** 글자가 잘리거나 겹치면 고친다.
- [ ] **Step 4: Commit** `"관리자: 조사와 파일 화면"`

---

### Task 18: 1단계 마무리

**Files:**
- Modify: `admin/tools/build_package.js`(규칙 묶음을 넣고 없으면 멈춤), `docs/관리자_설치확인.md`
- Create: `admin/README.md`(개발하는 사람용: 묶음 만들기, 시험, 꾸러미 만들기)

- [ ] **Step 1: `npm run admin:test && npm run admin:e2e && npm run admin:package`** → 모두 PASS, 설치본에 `rules/v174.js`가 들어 있음
- [ ] **Step 2: 설치본을 푼 폴더에서 서버를 띄워 A 묶음을 넣고 최종본까지 지정하는 e2e를 한 번 더 돌린다**(개발 폴더에만 있는 파일에 기대지 않는지)
- [ ] **Step 3: `git ls-files admin | grep -E '^admin/(rules|dist|tests/(golden|corpus))/'`** → 빈 출력
- [ ] **Step 4: Commit 후 설치본을 사용자에게 보낸다.** 백업이 아직 없으므로 "실제 자료는 2권이 끝난 뒤에 넣어 주세요"라고 적는다.
