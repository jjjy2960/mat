# Shelf44.html 현재 기능과 내부 구조 (로컬 코드 분석)

Source notation: `g13.js:N` = line N of the extracted app script `/tmp/claude-0/s/152202815852/scratchpad/rv/g13.js` (byte-identical to the 4th `<script>` block of `/home/user/mat/output/Shelf44.html`; HTML line = g13 line + 1823). `HTML` = `/home/user/mat/output/Shelf44.html`. `README` = `/home/user/mat/output/shelf44-dev/README.md`. `tests/` = `/home/user/mat/output/shelf44-dev/tests/`. Analysis method: grep/sed over the files; no browser tests were run.

## 1. Tabs/screens and features per tab (incl. import/export formats)

### Takeaway
The app has 10 tabs plus a large modal "작업 도구" (about 30 admin tools) and a full-screen floor-plan "studio". It serves two survey types: list-building (`list`, 목록 만들기: no ledger exists) and ledger audit (`ledger`, 대장 점검). Tab order and emphasis change with the survey type. Imports are xlsx/xls, JSON, JSONL and ZIP. Exports are xlsx (several kinds), JSON work files, a verified ZIP, SVG/PNG/JSON floor plans and browser printing (labels, box covers, reports). There are no barcodes or QR codes.

### Cited Findings
- **Tab list (HTML `<nav id="tabs" role="tablist">`):** 시작(start), 작업 현황(hub), 양식·서가(codes), 임시라벨 출력(labels), 입력(input), 대장 점검(check), 목록 정리(tidy), 서가 이동(move), 서가 도면(draw), 출력(out). (HTML)
- **Routing:** `go(t)` maps each tab to one render function: `{start:renderStart, hub:hub, draw:renderDraw44, codes:renderCodes, labels:renderLabels, input:renderInput, check:renderCheck, tidy:renderTidy, move:renderMove, out:renderOut}`. It also writes the URL hash. (g13.js:809)
- **Tabs by survey type:** `TAB_MAIN={list:['start','hub','codes','labels','input','tidy','out'], ledger:['start','hub','check','input','move','draw','out']}`. The remaining tabs are moved behind a separator and dimmed (`tabOrder()`). (g13.js:795-800)
- **Field mode tabs:** `FIELD_TABS={list:['start','hub','labels','input','move','draw'], ledger:['start','hub','check','input','move','draw']}`. Other tabs are hidden (`applyMode`). (g13.js:803-807)
- **시작 (start):** "새 조사 시작" asks for the survey type (radio list/ledger), survey name, organization name, inputter name for this device and a label prefix (1–2 letters, e.g. A-0001), so several devices can enter data without colliding IDs. Other panels: "이 PC에 보관한 조사" (archived surveys) and "다른 PC에서 만든 조사를 이어서 하기" (import a work file as JSON / JSONL / ZIP to start). There is also a "오늘 할 일" card home and a step guide (`renderStart` g13.js:1215; comments g13.js:1170-1189). (HTML t-start)
- **작업 현황 (hub):** stats (registered/audited count, total, rate, approved shelves) with a progress bar. Buttons: 관리자 보고서, 현황 갱신, 파일 병합, 검증 ZIP 백업, 작업 파일 저장. Per-ID change history and restore (`showHistory`). A same-field conflict count button. A floor-plan map summary. Shelf tiles with state filter and 80-per-page paging; tapping a tile opens `shelfPanel` (enter physical count, request/approve/return closing). Per-inputter output table. Per-assignee progress with an ETA based on a user-entered daily rate (weekends excluded). On-screen text says "관리 모드는 사용자 인증을 제공하지 않습니다". (`hub()` g13.js:5136-5160)
- **양식·서가 (codes):** list template (load an xlsx template; view/edit per-column values); shelf/bay creation with an ID pattern and paste one-per-line; inputter assignment per shelf row; department / unit-task reference table (paste or pick an xlsx). (HTML t-codes; `renderCodes` g13.js:1457; reference-table header detection g13.js:1332-1334)
- **임시라벨 출력 (labels):** prints temporary ID labels on A4 sheet-label presets. There are 10 Formtec LS-31xx presets, 4 generic A4 presets and a custom geometry. Options: range or explicit list, skip used cells, alignment test sheet, calibration test sheet with measured offsets saved per PC, and a reprint log. Labels show text IDs only. (`PRESETS`, `lblPages`, `renderLabels` g13.js:1469-1530; "위치 보정 … 이 PC에 저장" g13.js:1527)
- **No barcodes or QR:** grep for barcode / QR / Code128 / 바코드 in the app code returns 0 matches. (g13.js grep)
- **입력 (input):** shelf navigator (◀ ▶, 서가 판); batch registration; box filling toggle (상자 담기, 새 상자); "이 서가 끝"; focus mode (집중 입력); change history; floor-plan button; save-and-next. Shortcuts include Alt+↓ (copy the previous record with year+1), Alt+V (next volume of the same record), Alt+X (clear) and Esc. Also: autocomplete (`제안 목록` g13.js:1776), validation messages under the field (`fieldErr` in `saveForm`), carry-over pins (`carry27`), draft recovery on tab switch (`rememberDraft`/`recoverDraft` g13.js:5425-5440) and zone/number-range warnings (`zoneOK` g13.js:5443). (HTML t-input)
- **대장 점검 (check):** imports a ledger xlsx, auto-detects result columns ("점검결과…" round columns) and appends a 6-column "전수조사 결과" block if none exists. Records per item: 있음/없음/위치다름, items not in the ledger (대장외), physical volume count (`qty`), packing boxes (`pack`) and a one-at-a-time sequential mode. Exports a result xlsx. Sub-views `CKV`: 점검하기, 대장 정렬 (v45 sort/group by dept, retention, year, unit task, shelf, check result), 자리 찾기 (statistical location guessing for items without a shelf number, with a hit-rate test), 짝 찾기 (pair "없음" ledger items with ad-hoc entries), 지난 점검과 비교, 서고 배치도. (g13.js:2658-3393; `CKV` g13.js:3145; `HVIEW` g13.js:3156; `renderSort44` g13.js:3172)
- **목록 정리 (tidy):** check filters (missing required values, year problems, retention, unconfirmed, changed after confirm, returned in review, number collisions, field conflicts). Bulk menu: 일련번호 매기기, 상자 자동 배정, 적용 (bulk field set), 확정/확정 풀기, 지우기. Row-edit drawer. Name dictionary for departments and unit tasks (`nmApply`). Review workflow: 입력됨 → 검토 중 → 확정 / 되돌림 (a reason is required). Sorting by `SORT_DT` with v45 group headings. (`renderTidy` g13.js:1827; review g13.js:2110-2137; names g13.js:2009-2108)
- **서가 이동 (move):** has a simple mode and an advanced mode (`classic`, "고급 계획 · 상자 이동"). Planning: move whole shelves (01-04 > 05-01) or fill a range in order, with shelf capacity counted in volumes. While moving, the user checks off items (`mvd`, `mvBy`, `mvFrom`). Items not in the ledger get a new shelf number; ledger items keep the ledger shelf and track the current location (`locOf`). Box locations and box-level moves are kept in `M.boxes`. Produces a move-list xlsx. (g13.js:4303-4340; `renderMove` g13.js:4705; boxes g13.js:4928-4970)
- **서가 도면 (draw):** `renderDraw44` embeds `studio38()` inside the tab (`EMBED44`). Views: plan, 3D (isometric SVG), elevation (정면도) and detail. Rack configuration (`plan42`/`make42`), levels per rack (`bound43`/`change43`/`grow43`), drag with mouse or touch, nudge with buttons or arrow keys, rotate/duplicate (R/D keys), room dimensions in mm with walls, a 1 m grid, out-of-room warnings and auto-pack, custom cell numbering from the elevation view (`map44`), and undo. Element types: 벽, 출입구, 통로, 책상, 기둥, 메모, 화살표. Exports: SVG, PNG (2880×2000 via canvas), JSON (`shelf-drawing/1..6`), A4 landscape print through an iframe. "적용" writes rounded grid coordinates into the shared coarse map `M.map`. (g13.js:3479-4302, esp. 4200-4235; README table)
- **출력 (out):** 목록대장 엑셀 (양식대로, template-based via ExcelJS, optional per-department sheets `split45`, column value replacement such as 영구=40); 이관목록 엑셀 (user-picked columns); 일일 작업 보고 (print/xlsx); 표본 검수 (random or systematic sample, Wilson 95% CI, xlsx); 정렬해서 내보내기 (4-level sort, saved sorts, per-category xlsx, export history of the last 30); 보존상자표지 and per-box list (print); 보존기간 경과 목록 (xlsx); 전체 작업목록 xlsx; 2차 대조용 대장 xlsx; 진행 현황. (HTML t-out; `renderOut` g13.js:2271; `formXlsx` g13.js:2610; sample g13.js:4970-4997)
- **"작업 도구" modal (`operationHome`, header button `#opOpen`):** 프로젝트 전환, 기관별 검사 기준, 이상·유사 제목 검사, 무작위 표본검수, 인력·일정 계산, 조사 종합보고서, 검증 ZIP 백업, ZIP 시험 복원, 복구 지점, 변경 전후 대조, 상태 진단, 초안 관리, 휴지통·삭제 충돌, 재조사, 중간 삽입, 일괄 실행 취소, 구역·번호 배정, 전체 기준본 저장, 변경분 저장, 작업 파일 병합, 공간·백업 진단, 인수인계, 분할 Excel, 납품 전 검사, 병합 회차 및 복구, 충돌 전후 비교, 성능 진단·경량 조회, 분할 JSONL 저장, and more (the list is truncated past 900 chars in the grep). (g13.js:5476)
- **Header:** global search Ctrl+K (title, ID, serial, registration number, department, task), shortcut list F1, 작업 도구, 화면 설정, theme toggle 기본 → 다크 → 고대비 (`skin28`), save status. The phone quick bar `#mobile44` has 점검, 이동, 찾기, 메뉴. (HTML header; search g13.js:990-1027)
- **Office shortcuts:** Ctrl+F (tab search), Ctrl+P (tab-appropriate print), Ctrl+Z (undo the last saved record in input), Ctrl+D / Ctrl+' (copy the same field from the record above), keyboard row selection in tidy, F1/? for the shortcut list. (g13.js:1028-1091)
- **Import formats:** `parseFile` accepts `.jsonl` (`stream29`), `.zip` or PK-magic files (`archiveRead23`, which reads ZIP via `XLSX.CFB`), and JSON otherwise, parsed in a Worker when ≤8 MB. Ledger and template import use xlsx, with old .xls converted through SheetJS (`XLSX.read` → `XLSX.write` xlsx). (g13.js:556-562, 2692-2693)
- **Export formats:** work file JSON `schema:'slr-work/1'` (`workFile`/`saveWork` g13.js:405-412); delta JSON `slr-delta/1` and full baseline (`bundleExport` g13.js:5523); verified ZIP containing `work.json` + `manifest-sha256.txt`, written by a custom ZIP writer using `CompressionStream('deflate-raw')` (`zip30` g13.js:5857-5897); a streaming xlsx writer in a Worker for ≥5000 rows (`excel30`); SheetJS-in-Worker split Excel (`excelParts` g13.js:5575); ExcelJS template output (`formXlsx`).

### Inferences
- The feature surface is very wide: full field-survey lifecycle, QA sampling, review/approval, moves, a 3D floor-plan editor and admin reporting. Much of the admin depth sits in modal tools instead of tabs, which may hurt discoverability.
- Labels carry text IDs only, so data entry relies on typing or reading IDs. Barcode/QR labels with camera scanning would be a natural addition. Nothing in the code supports it today.

### Gaps
- The full `operationHome` options list was cut off at the grep limit; about 30 items were confirmed and the tail was not enumerated.
- I did not trace every 출력 sub-feature's exact column set.

## 2. Data storage, persistence, sync/merge, conflicts, audit trail, undo

### Takeaway
All data lives in the browser: IndexedDB `shelf-register` v3, falling back to localStorage. On close, unsaved changes are journaled to localStorage, and a daily snapshot keeps up to 12 full copies. Data reaches the disk only through optional File System Access auto-save, the Tauri desktop shell, or manual downloads. Multi-PC work is offline file exchange (USB or shared folder) with field-level last-writer-wins merge using per-field timestamps, conflict lists, a SHA-256 integrity check and a merge preview. Per-item change logs, bulk-operation undo (last 12) and snapshot restore exist. There is no server sync and no user authentication.

### Cited Findings
- **IndexedDB:** `indexedDB.open('shelf-register',3)` with stores `kv` (meta, settings, snapshots) and `items` (keyPath `id`, indexes such as `rack29` and `seq29`). Items are packed in blocks of 250 per shelf (`plan30`/`pack30`/`block30`). If IndexedDB fails, the app falls back to `mode='ls'` and stores everything in localStorage `slr-doc`. (g13.js:55-160, 166-180)
- **Write scheduling:** each `markItem` triggers a debounced flush after 120 ms (`schedule`/`flush`/`doFlush`). (g13.js:170-185)
- **Close journaling:** on `pagehide` and `visibilitychange`, `journal()` writes unsaved items and meta to localStorage `slr-pend`. On the next boot `journalRecover()` restores them if newer. `beforeunload` warns when data is at risk. (g13.js:156-169, 191-192, 5483)
- **Auto-save file (Chrome/Edge PC):** `showSaveFilePicker` sets a JSON file, and `autoWrite` rewrites it at most once a minute when dirty (`setInterval(autoWrite,60000)`). The handle is kept in IDB, but permission must be re-granted after a browser restart (`fsReconnect`). (g13.js:194-213; banner g13.js:785)
- **Tauri desktop shell:** when `window.__TAURI__` exists, `deskBackup` writes to Documents\서가목록작성\자동백업 (14 dated copies) and `deskSave` exports without a dialog. (g13.js:214-233; `/home/user/mat/docs/전용프로그램.md`)
- **Shared-folder merge:** `showDirectoryPicker({id:'slr-share'})` merges the latest file of each PC in a folder (section g13.js:895-939).
- **Snapshots:** `SNAP_MAX=12` full-survey copies in IDB kv, taken once a day and before bulk operations or merges (at most once per 5 min unless forced), each with a SHA-256. `snapRestore` snapshots the current state first. (g13.js:846-875)
- **Survey archive and delete recovery:** archive several surveys on this PC; restore a deleted survey from its latest snapshot (g13.js:940-989).
- **Data-format migration:** `FMT=2` with a `MIGS` table. An older app version opening newer data is blocked (`READONLY`). (g13.js:820-845)
- **Single-tab lock:** `navigator.locks` lock with steal; a losing tab stops saving (`LOCK_LOST`). (g13.js:5057-5080)
- **Storage persistence request:** `navigator.storage.persist()` (g13.js:5101); quota estimate in `storageCheck` (g13.js:5538).
- **Merge model:**
  - The work file carries everything: meta, codes, shelves, labels, boxes, devices, templates, sorts, conflicts and items (`workFile` g13.js:405).
  - `mergeFields` compares per-field timestamps `ft[f]`. The later one wins; ties are broken deterministically by JSON order. Field "bundles" (check, move, ok/review, pack) merge as a group.
  - When both sides changed since the last sync with that device (`MCTX.prev`, `meta.sync[fid]`), the loser goes to `M.fconf` (같은 칸 충돌) for manual resolution. Same-ID different-record collisions go to `M.conflicts` (번호 겹침); the earlier creation is kept.
  - The meta merge uses the newest-`t` rule per object.
  - Sources: g13.js:420-470 (`mergeFields`, `problem`); `mergeItem` g13.js:605-628; `mergeMeta` g13.js:629-648.
- **Merge pipeline:** `receive()` performs schema and integrity checks (`check23`), row validation, migration, newer-app warning, clock-skew warning (`CLOCK_TOL` 2 min), baseline/delta checks (`M.base`, `M.applied`), other-survey confirmation, staged simulation (`prepareStage`), a preview (신규/수정/동일/번호 충돌), a snapshot before merge and an atomic commit with count and version verification (`commitStage`). (g13.js:540-600, 650-716)
- **Clock-dependence:** comments state that merge picks "나중에 고친 값" by PC clock, so wrong clocks are warned about (`clockCheck`). A causal mode (`ctx.causal`, `clock29`) is used when both sides share the same baseline (`base`). (g13.js:886-894, 562)
- **Audit trail:** per-item `a.log` entries `{uid,t,by,f,b(before),v(after)}` are written by `hist()`/`track()` and merged by uid. Merge entries are tagged '병합 · 이름'. `versionItem` stamps `revision{n,id,by}` and `localSeq`. Shelf sign-off states (요청/승인/재검토) auto-revert to 재검토 on change (`invalidate`). (g13.js:424-433, 5411-5413)
- **Undo:**
  - Bulk-operation undo: `startGroup`/`endGroup` record before-values. `M.batches` keeps the last 12. `undoGroup` restores only rows whose revision has not changed since. (g13.js:5450-5470)
  - Ctrl+Z undoes the last saved record in the input tab (g13.js:1055).
  - The floor-plan studio has its own `undo38` history (g13.js:3479+).
  - Snapshot restore is the coarse undo.
- **Floor-plan draft storage is device-local:** the detailed drawing (`doc`) is saved only to localStorage key `slr-position:<sid>:<devid>:drawing43` (`drawSave`). It is shared between devices only by exporting/importing `shelf-drawing/*` JSON. "적용" pushes only rounded grid coordinates into `M.map`, which does merge. (g13.js:4205-4220, 5224)
- **No sync service:** zero `fetch(`, `XMLHttpRequest`, `WebSocket` or `sendBeacon` in the app code. The header comment says: "여러 PC: [작업 파일 저장] → USB → 다른 PC에서 [불러오기]. 칸마다 나중에 바꾼 값이 이김." (g13.js:11-14)

### Inferences
- Many separate safety layers (journal, snapshots, auto-save file, lock, integrity hash, migration guard) have been added over time. This is unusually defensive for a single HTML file, but it is also complex. Data-loss risk still depends on browser storage eviction and on users remembering to export files.
- Last-writer-wins by wall clock plus manual file exchange is the main architectural weak point for multi-user work. A small sync server or shared database would remove clock skew and file shuffling, at the cost of needing infrastructure.
- Floor-plan drafts not travelling in work files is a functional inconsistency that users may trip over.

### Gaps
- Exact behaviour of `clock29` / causal merge was not fully traced.
- Folder-merge details (g13.js:895-939) were read only at the comment level.

## 3. Vendor libraries, code size and organization

### Takeaway
The 3.27 MB file is about 72% vendor payload: an embedded Korean font (~462 KB), SheetJS (~952 KB) and ExcelJS (~948 KB). The app itself is a single 763 KB script of 6,289 lines (some lines are up to 60 KB), plus about 110 KB of CSS in roughly 20 `<style>` blocks appended per version. Feature code uses version-number suffixes (…21 to …45) instead of modules.

### Cited Findings
- **File size:** 3,274,466 bytes, 8,114 lines; `<title>서가 목록 작성 (수정본 12-15c)</title>`, `<meta name="app-version" content="2026-12-15-44">`, and in code `const VER='2026-12-15-42'` (g13.js:15). (HTML)
- **Script blocks by byte offset:**
  1. Fonts: `new FontFace('Pretendard GOV', …base64 woff2…)`, 462,278 B.
  2. `/*! xlsx.js (C) 2013-present SheetJS */` (cptable 1.15.0 included), 951,906 B.
  3. `/*! ExcelJS 19-10-2023 */`, 947,704 B.
  4. App code, 763,212 B.
  - The sizes match the scratchpad splits b00–b03 and g13. (HTML parse; scratchpad `rv/` listing)
- **CSS:** first `<style>` 50 KB, followed by many small per-version blocks (`#move33`, `#studio38`, `#rack39`, `#loc40`, `#nav42`, `#bar43`, `#mobile44`…), about 110 KB in total. (HTML parse)
- **Code shape:**
  - One block `{ 'use strict'; … }` with shared mutable globals (`M` meta, `I` Map of items, `TAB`, `CKS`, `TD`…).
  - 147 `innerHTML` uses build UI from template strings.
  - The longest line is g13.js:2435 at 60,606 chars; other lines are 4,252 / 2,184 chars.
  - Tests reach into the app through `window.__slr`. (g13.js:50-53, 5596; awk line-length scan)
- **Naming convention:** README says "함수와 변수 이름 끝의 숫자는 그 기능이 들어간 판 번호입니다 … 새 기능은 `…45`처럼". It also records a real collision: "`out44`가 이미 함수 이름으로 쓰이고 있었습니다." Examples: `studio38`, `plan42`, `heal43`, `renderSort44`, `split45`, `zip30`, `excel30`, `browse29`, `status28`, `place27`. (README §1; g13.js function list)
- **Workers:** heavy work runs in Workers created from Blob URLs (`workerTask`). `excelParts` locates the SheetJS `<script>` text in `document.scripts` and injects it into a Worker. (g13.js:550-554, 5588)
- **Repo source:**
  - `/home/user/mat/app/` holds a modular fragment source: `shell.html` + `body.html` + `css/*.css` + 26 `js/NN-*.js` files (424 KB JS) + `vendor/` (exceljs.min.js 947,703 B; xlsx.full.min.js 881,728 B; fonts.css 462,172 B).
  - `tools/build_app.js` concatenates them via `<!--#include-->` into `src/서가목록작성.html` (2.78 MB) and `_태블릿.html`, with a `--check` byte-equality mode. `tools/check_fragments.js` runs ESLint-based duplicate/undefined-name checks and writes a dependency map (`docs/조각_의존.md`).
  - `app/VERSION` = `2026-12-12-16`.
  - Sources: `/home/user/mat/app/README.md`, `/home/user/mat/tools/build_app.js`, `/home/user/mat/package.json`.
- **Shelf44 diverged from the repo source:**
  - The repo fragments contain none of `studio38`, `move33`, `hubData` or `bar32` (grep of app/ and src/ found only `app/js/tablet.js` with an unrelated match).
  - Shelf44 was first committed as a whole file in 544ef14 (2026-12-14, "도면·3D 단수 조절 버그 수정본 (Shelf44)", +7,860 lines). After that it was edited by Python patch scripts (`shelf44-dev/patches/patch.py`…`patch11.py`) and directly.
  - README: "앞으로는 `Shelf44.html`을 직접 고치세요."
  - The code references versions `2026-12-14-23` / `2026-12-14-29` (g13.js integrity/causal checks), which are not in the repo changelog (`src/변경내역.md` tops out at 2026-12-12-16).
  - Sources: git log; README §2.
- **Repo history:** 63 commits from 2026-12-08 to 2026-12-15. They include NSIS installer (`installer/setup.nsi`), Edge app-window install, Solo install, Tauri desktop app (`desktop/src-tauri`, 4 Rust commands), a tablet build, a Figma design system doc and field manuals (PDF/HTML) in `docs/`. (git log; `/home/user/mat/docs/전용프로그램.md`)

### Inferences
- The project had a working modular source and build pipeline (fragments, build, lint check, tests) but abandoned it for Shelf44. Shelf44's roughly 340 KB of extra app code (versions 17–45) exists only inside the built HTML. This is the biggest architectural risk: no source of truth, edits by patch scripts, version-suffix naming to avoid collisions in one global scope, and CSS appended per version.
- The vendor payload is fixed overhead. SheetJS and ExcelJS overlap: both read and write xlsx (SheetJS reads xls/xlsx and the ZIP CFB; ExcelJS does styled template output). A rebuild could drop one or lazy-load it.

### Gaps
- Exact SheetJS version string was not extracted (only cptable 1.15.0 seen). The ExcelJS build is dated 19-10-2023 (likely 4.4.0, unverified).
- I did not diff the repo `src/서가목록작성.html` against Shelf44's original b03.js line by line.

## 4. Device support, modes, accessibility, offline

### Takeaway
One HTML adapts to PC, tablet and phone through runtime detection (with manual override). It has a field/admin "mode", which is a display filter rather than a security boundary. It runs fully offline from file:// and has explicit handling for Android `content://` openings. Accessibility work includes ARIA roles, auto-labelling of unnamed inputs, a skip link, high-contrast/dark themes and 44 px touch targets.

### Cited Findings
- **Device detection:** `mode44()` returns phone, tablet or pc from viewport and pointer: phone if w ≤ 620 or touch with h ≤ 500; tablet if w < 960 or touch with w < 1280. Users can override via `ux.device` ("화면 설정"). It sets `data-screen`, `.tablet`, `body.phone32`, vertical tabs on PC ≥ 1024 px, and options `bigTouch`, `calm` and focus mode. (g13.js:5226-5243)
- **Phone mode:** quick nav `#mobile44` (모바일 ▾, 점검, 이동, 찾기, 메뉴) (HTML). "간편 작업" fast-check bar `bar32` (`fast32`, `enter32`, `fastLedger32` g13.js:6215-6266). The sort view uses a card layout on phones (README 12-15a). The header comment covers "PC·태블릿·휴대폰" (g13.js:11).
- **Field vs admin mode:** `uiMode()` reads localStorage `slr-mode` (default field on tablet, admin otherwise). Field mode hides non-field tabs. The comment says "잠금이 아니라 화면 정리" (it is a screen filter, not a lock). (g13.js:802-807)
- **Separate phone app:** the start screen explains a separate "서가 점검 (휴대폰)" app. IDB names do not collide with the phone app's `shelf-survey`/`ss-*` (g13.js:12; HTML t-start). The ledger xlsx export omits result columns so the phone admin screen can read it (g13.js:2242, 2583).
- **Offline:** `<p>이 기기 브라우저에 저장합니다. 인터넷 없이도 사용할 수 있습니다.</p>` (HTML t-start). No network APIs are used (see Q5). Fonts are embedded. There is no service worker (0 matches).
- **file:// and Android handling:** `content321=location.protocol==='content:'` and `local321` (file:// on Android) change the reload behaviour (`reopen321`). `STORE_BAD` shows a banner when the browser blocks storage. `OFF_LAUNCHER` warns when the installed build is opened outside its shortcut profile, because storage would differ. (g13.js:772-783)
- **Accessibility:**
  - `<html lang="ko">`.
  - Skip link `본문으로 건너뛰기` → `#main44`.
  - `role="tablist"`/`tab` with `aria-selected`.
  - 180 `aria-` uses and 36 `role=` in app code.
  - `aria-live` toasts; `role="alert"` banners.
  - The "v44 접근성" MutationObserver block auto-assigns `aria-label` to unnamed inputs (g13.js:1395+).
  - `aria-keyshortcuts`; one `prefers-reduced-motion` rule.
  - Themes: default, dark, high-contrast (`skin28`); large text plus high contrast; 3-level row height (g13.js:1134-1168).
  - Sources: HTML; grep counts.
- **Touch:** README lessons: SVG inner elements ignore `touch-action`; capture the pointer only after a drag starts (`setPointerCapture`); touch buttons are 44 px (commit 5c619f9). The test `studio_touch` (s19) uses a Galaxy Tab S4 emulation. (README §3, §4)
- **Browser support:** SHA-256 needs `crypto.subtle` ("최신 Chrome 또는 Edge로 여세요"). Auto-save file and folder merge need the File System Access API (Chromium only). ZIP needs `CompressionStream`. (g13.js:196, 241, 898, 5897)

### Inferences
- Under file:// the File System Access API and IndexedDB work in Chromium, but storage is origin-scoped to file paths. The repeated warnings about re-downloaded copies (`Shelf44 (1).html`) and launcher profiles show that storage identity is fragile in this deployment model.
- Field/admin mode offers no access control. Any user can approve shelves or run admin tools.

### Gaps
- Screen-reader testing results were not available beyond the t_a11y script's scope.
- Firefox and Safari behaviour was not examined. The code assumes Chrome/Edge.

## 5. Security-relevant aspects

### Takeaway
The app makes no network calls, uses no eval or new Function, and escapes HTML via `esc()` (725 call sites). However, it builds UI with about 147 `innerHTML` assignments, has no Content-Security-Policy, and creates Blob-URL Workers from code strings, including the SheetJS source text. Imported files are integrity-checked and validated, and prototype-pollution keys are filtered. There is no authentication or authorization.

### Cited Findings
- **Network:** 0 occurrences of `fetch(`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `serviceWorker` or `https://` in the app code. The only `http://` strings are XML namespaces (SVG, OOXML). (g13.js grep; g13.js:3918, 5873, 5889)
- **Dynamic code:** 0 `eval(` and 0 `new Function`. `workerTask` builds Workers from code strings via `URL.createObjectURL(new Blob([code]))`. `excelParts` injects the SheetJS script text, and `bundleExport` serializes app functions with `.toString()`. (g13.js:550-554, 5532, 5588)
- **HTML injection:** `esc` escapes `& < > " '` (g13.js:18). There are 725 `esc(` calls and 144 `.innerHTML=` assignments plus 8 `insertAdjacentHTML`. The floor-plan SVG uses its own `xml()` (19 calls). The smoke test enters titles like `<b>태그</b> 철` and `"따옴표"&철` and counts injected `<b>` in main, i.e. "위험한 글자 처리". (g13.js; `tests/smoke2.js`; README §4)
- **CSP:** no `Content-Security-Policy` in Shelf44.html (0 matches). The inline scripts would need `unsafe-inline` or hashes anyway. (HTML grep)
- **Import validation:**
  - schema `slr-work/1` / `slr-delta/1`
  - SHA-256 `integrity23` per shelf, required for files from app ≥ 2026-12-14-23
  - `validRows23`
  - a sandbox round-trip into a temporary IDB (`sandbox23`)
  - a check that ZIP `manifest-sha256.txt` matches `work.json`
  - `BADK` excludes `__proto__`/`constructor`/`prototype` (`safeEntries`)
  - file size limits (drawing JSON ≤ 6 MB)
  - Sources: g13.js:240-300, 556-562, 629-630, 4220.
- **CSV formula injection:** an earlier repo commit f9f5761 added "CSV 수식 막기" (git log). Whether Shelf44's xlsx output neutralizes `=`-leading cells was not verified.
- **Auth:** the hub text says "관리 모드는 사용자 인증을 제공하지 않습니다" (g13.js:5149). The repo removed admin/permission-key licensing in 2d27e9d ("관리자·사용 허가 방식 삭제").
- **SHA-256 limits:** the integrity check protects against corruption but not against tampering, since anyone can recompute it. No signing key is involved (`proof23` g13.js:244).

### Inferences
- The attack surface is small because everything is offline. The main residual risks are stored XSS through imported work files or xlsx cells if any `innerHTML` path misses `esc`, and the lack of identity or authorization for approvals and audit logs. Audit entries carry a free-text `by` name chosen per device.

### Gaps
- I did not audit all 147 `innerHTML` sites for unescaped interpolation. ESLint output `rv/lint.json` (818 KB) exists in the scratchpad but was not analysed.

## 6. Known limitations, past bugs and test coverage (shelf44-dev)

### Takeaway
README documents 12 revision steps on 2026-12-14/15 (mostly the floor-plan/3D studio, ledger sorting and per-department Excel sheets) and 7 lessons from real mistakes. The regression suite is 30 Playwright scripts (Chromium, file://, about 4–5 min) driven by `run_all.sh`, covering studio interactions on PC, tablet and phone, smoke tests across 4 devices × 9 tabs, and per-feature tests. There are no unit tests of merge logic in shelf44-dev, though the repo's older `tests/` has merge tests for the older build.

### Cited Findings
- **Change log (README §2):**
  - 1차: level change blocked after a higher number registered.
  - 2차: rack height follows levels.
  - 3차: tablet tab row, touch sizes, unreadable draft notice, 3D order.
  - 4차: empty-title warning, 300-character limit, shelf paste check, merge result text, extensionless ZIP, input a11y names, shelf map search, skip link.
  - 12-14b–f: levels input, version label, split-out "서가 도면" tab, removal of automatic level changes, drag/touch, room settings, rotate/duplicate, cell relabel.
  - 12-15a: 대장 정렬.
  - 12-15b: tidy sorts dept/retention/year.
  - 12-15c: per-department sheets.
- **Lessons (README §3):**
  1. Verify visually (values changed but the 3D height did not).
  2. Never auto-change values ("자동으로 8단으로 바뀜" complaint).
  3. Test touch separately (SVG `touch-action`).
  4. Pointer-capture timing broke cell clicks.
  5. Do not report unverified claims (empty-title records were already in "보완 필요").
  6. Store cell positions by displayed level (relabels shifted when levels changed).
  7. Users may open old copies (`Shelf44 (1).html`); check the `수정본` label.
- **Version label maintenance:** the version string lives in 3 places (`<title>`, header, drawing header) that must be bumped together (README §1).
- **Patch history:** `patches/patch.py…patch11.py` "기록용 … 처음 받은 원본 파일과 작업 폴더 경로를 전제로" (README §2).
- **Tests (`tests/run_all.sh`):**
  - studio_levels (s14), studio_angles (s3), studio_drag (s18), studio_room (s17), studio_relabel (s22), studio_rotate_dup (s21)
  - studio_touch (s19, Galaxy Tab S4), studio_levelin (s12), studio_phone (s9, iPhone 13)
  - draw_tab_devices; smoke on PC / iPad gen 7 / Galaxy Tab S4 / iPhone 13 × 9 tabs (errors, overflow, small targets < 36 px, escaping)
  - t_input, t_tidy, t_out, t_hub, t_rest, t_check, t_sort, t_tidysort, t_outsplit (+ `chk_outsplit.py` xlsx check), t_a11y, t_map, t_skip, t_zipnoext, t_sort_phone, reload_pc
  - Pass/fail is decided by grepping logs for error patterns, with `timeout 600`.
  - Sources: `tests/run_all.sh`; README §4.
- **Test harness:** `base.js`/`studio_pc.js` launch Chromium, set `slr-mode=admin`, create a survey, seed N shelves (`seed.js`), auto-accept dialogs and capture downloads into `tests/out/dl`. (`tests/base.js`)
- **Repo tests:** `/home/user/mat/tests/*.test.js` (22 files: merge_shelf, safety, survey, export, desk, tablet…) are run by `tests/run-all.js`. They target the repo build `src/서가목록작성.html`, not Shelf44. (repo listing; package.json `"test": "node tests/run-all.js"`)
- **In-app limitations:**
  - The 300-row paging in the sort view is checked manually (README t_sort row).
  - "Precise drawing" coordinates cannot be applied if they overlap on the coarse grid ("정밀 도면은 JSON으로 저장하세요").
  - Hub ETA excludes holidays ("공휴일과 검수 시간은 별도").
  - Sources: g13.js:4210, 5146.

### Inferences
- Test coverage is UI-level and centred on recent studio changes. Core data-integrity paths (field-level merge, conflict resolution, journal recovery, migration) are covered in shelf44-dev only indirectly (t_rest, t_zipnoext, reload_pc), so regressions there would rely on the older repo tests, which do not run against Shelf44.
- The lessons list suggests recurring problems from patching a huge file without a clear model: hidden coupling between data and 3D rendering, and silent auto-corrections.

### Gaps
- The contents of t_rest, t_hub and t_check were not read line by line. Their exact assertions are summarized from README only.
- No test results were run or inspected (`tests/out/` logs were not examined), so the current pass/fail state is unknown.
