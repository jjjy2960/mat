# Shelf44.html 현재 UI·정보구조(IA) 실측 감사

**Method.** The app (`/home/user/mat/output/Shelf44.html`, "수정본 12-15c") was driven with Playwright Chromium on 2026-12-15. Four devices were used, all with deviceScaleFactor 1:

| Device | Viewport | App screen mode |
|---|---|---|
| PC | 1440×900 | `pc` |
| iPad (gen 7) | 810×1080 | `tablet` |
| Galaxy Tab S4 | 712×1138 | `tablet` |
| iPhone 13 | 390×664 | `phone` |

**Test data.** For the 목록 만들기 (list) survey, 300 items were seeded with `tests/seed.js`. For the 대장 점검 (ledger) survey, a new survey was created and a 300-row 목록대장 xlsx exported from the list survey was loaded through `#ckLoad`.

**What was counted.**
- Only *visible* elements were counted: non-zero bounding box and not `display:none` / `visibility:hidden`.
- "Help text" is the summed `innerText` length of `p.sm`, `.mut`, `small`, `.hint` and `.note` elements.
- "Screens" is `scrollHeight / innerHeight`.

**Where things are.**
- Scripts and raw JSON: `…/Shelf44 UI UX 단순화 연구/raw/` (`lib.js`, `main.js`, `modals.js`, `first.js`, `extra.js`; `r_<dev>_<kind>_<mode>.json`, `m_<dev>.json`, `first.json`).
- Screenshots: `…/Shelf44 UI UX 단순화 연구/shots/` (243 PNG files).
- Naming: `<dev>_<kind>_<mode>_<tab>.png`, with a `_full.png` variant for full-page captures. Check-tab sub-views are `<dev>_ledger_<mode>_check_<view>.png`. Modals are `<dev>_modal_<id>.png`. First run is `first_<dev>.png`.

**Code references.** `g13.js:N` refers to `/tmp/claude-0/s/152202815852/scratchpad/rv/g13.js`, which is the extracted app script; HTML line = g13 line + 1823. The earlier note `Shelf44 구조와 기능 개선 검토/app_inventory.md` already covers features and storage, so this note does not repeat them.

**Caveats.**
- The harness forces `localStorage['slr-mode']='admin'` unless the note says "default" or "field".
- Button totals include repeated per-shelf or per-row buttons (shelf tiles, "서가 빼기" and so on). Where it matters, the "control buttons" count gives the number with those data-row buttons excluded.

---

## 1. Navigation structure: layers, entry points, depth

### Takeaway
There are about 7 overlapping navigation layers:
- header buttons
- the left sidebar or top tab bar (10 tabs)
- the "bar32" quick bar (favorites, 간편 작업, 맞춤, 갱신, 마감 점검)
- the phone bottom/top bar `#mobile44`
- the phone "메뉴" sheet
- in-tab sub-tabs (대장 점검 has 6 views)
- the 작업 도구 modal (29 tools in 5 groups)

On top of that, the 현장/관리 mode toggle, the 간편 작업 mode and the PC/태블릿/모바일 screen mode each change which of these layers are visible. Core tasks are 1–2 clicks deep. Admin tools are 2 clicks deep on PC and 3 on phone. Many functions can be reached from 3 to 7 places.

### Cited Findings

**Layer A: header `#hd`.** Measured on PC after a survey is created (`r_pc_*`, `chrome.header`):
- Buttons: `이 기기 A · 김` (`#chipDev`), `관리 모드` / `현장 모드` (`#chipMode`), `찾기 Ctrl+K` (`#gsBtn`), `단축키 F1` (`#kbBtn`), `작업 도구` (`#opOpen`), `PC · 화면 설정` (`#uxPrefs`), theme `기본` (`#skin28`), plus the save state "이 기기에 저장됨 HH:MM".
- 7 buttons in all.
- On tablets, 단축키 is hidden (6 buttons).
- On iPhone the whole header is hidden (`hdRect null`). Only the theme button `기본` shows before a survey exists.
- Before any survey exists, only 3 header buttons show: 작업 도구, 화면 설정, theme (`first.json`).
- Sources: HTML:1396-1398; `[g13.js:5225-5240](uxDevice)`.

**Layer B: tabs `#tabs`.** There are 10 tabs: 시작, 작업 현황, 양식·서가, 임시라벨 출력, 입력, 대장 점검, 목록 정리, 서가 이동, 서가 도면, 출력.
- PC uses a vertical sidebar 184 px wide. Tablets use a 2-row horizontal bar (101 px high in admin mode, 56 px in field mode). iPhone has none.
- Tab order depends on survey type, via `TAB_MAIN` (g13.js:795). The other tabs go after a separator `#tabSep` and are dimmed:
  - list: start, hub, codes, labels, input, tidy, out | check, move, draw
  - ledger: start, hub, check, input, move, draw, out | codes, labels, tidy
- Measured `visibleTabs`: `r_pc_list_admin` and `r_pc_ledger_admin`.
- Before a survey exists, all 10 tabs are shown and clickable on PC and tablets (`first.json`).

**Layer C: quick bar `#bar32`**, rendered by `draw32()` (g13.js:6015-6030).
- Contents: up to 5 favorites, then `간편 작업` / `전체 화면 보기`, `★ 맞춤`, `↻ 갱신`, `마감 점검`.
- Default favorites are `['find','check','input','zip']` = 철 찾기, 대장 점검, 입력, 검증 ZIP, for both survey types (g13.js:5976).
- So a 목록 만들기 survey shows a "대장 점검" favorite. That tab is secondary or hidden for that survey type (`pc_list_admin_start.png`).
- Visible on PC and tablets: 8 buttons. On iPhone: 4 (favorites hidden).

**Layer D: `#mobile44`**, shown on phone, in 간편 작업 and in 집중 모드.
- Buttons: `모바일 ▾` (opens 화면 설정), `점검` or `입력` depending on survey type, `이동`, `찾기`, `메뉴`. Source: HTML:1390, `update44()` g13.js:5241.

**Layer E: phone "작업 메뉴" sheet** (`#menu44`, g13.js:5262). Measured in `m_iphone13.json`: 25 buttons in 3 groups.
- 즐겨찾기 (4)
- 전체 메뉴: all 10 tabs
- 작업 도구 (10): 도면 · 3D, 서고 배치도, 전체 도구, 작업자 설정, 화면 설정, 왼손·오른손, 색상 전환, 마감 점검, 관리/현장 모드로, 화면 갱신
- The sheet is 908 px high on a 664 px viewport, so it scrolls.
- **In 현장 모드 this menu still lists all 10 tabs**, including 양식·서가, 임시라벨 출력, 목록 정리 and 출력. So the field-mode filter does not apply on phone (`iphone13_field_menu44.png`; extra.js output).

**Layer F: sub-tabs inside 대장 점검** (`CKV`, g13.js:3145): 점검하기, 대장 정렬, 자리 찾기, 짝 찾기, 지난 점검과 비교, 서고 배치도. They are rendered as a `.cknav` button group with counts (g13.js:3153). Other tabs have their own internal mode switches:
- 서가 이동: `고급 · 상자`, `이동 계획`, `배치 대기 n`, `완료 n`, `재검수`, `이동 이력`.
- 서가 도면: `평면`, `3D`, `정면도`, `한 랙 보기`, `시점 회전`.
- 목록 정리: filter chips and `일괄 작업 ▾`.

**Layer G: 작업 도구 modal** (`operationHome`, g13.js:5474). It holds 29 tools: 36 buttons, including group filters 전체 / 병합·전달 / 검수·출력 / 백업·복구 / 현장 작업 / 관리·진단 (`m_pc.json`, `pc_modal_opOpen.png`).

| Group | Tools |
|---|---|
| 병합·전달 | 작업 파일 병합, 검증 ZIP 백업, 충돌 전후 비교, 분할 Excel, 병합 회차 및 복구, 전체 기준본 저장, 변경분 저장, 분할 JSONL 저장, 분할 파일 재개·정리 |
| 검수·출력 | 이상·유사 제목 검사, 무작위 표본검수, 납품 전 검사, 조사 종합보고서 |
| 백업·복구 | 복구 지점, ZIP 시험 복원, 공간·백업 진단, 휴지통·삭제 충돌, 변경 전후 대조 |
| 현장 작업 | 초안 관리, 재조사, 중간 삽입, 일괄 실행 취소, 구역·번호 배정, 인수인계 |
| 관리·진단 | 프로젝트 전환, 기관별 검사 기준, 상태 진단, 성능 진단 · 경량 조회, 인력·일정 계산 |

Most tools open a further modal (`opRun` g13.js:5485).

**Other modals reachable from the chrome** (`m_pc.json`):

| Modal | Opened by | Buttons | Inputs / details | Text length (chars) | Notes |
|---|---|---|---|---|---|
| 마감 점검 | `#end32` → `finish32`, g13.js:6215 | 29 | 1 input | 824 | 14 status counters; a 300-item paged list (38 pages); actions 전체 진단 / 점검표 Excel / 검증 ZIP / 전체 JSON |
| ★ 맞춤 | `settings32` | 23 | 1 details | 233 | 18 favorite candidates, max 5; 왼손/오른손; usage-statistics details |
| 찾기 | Ctrl+K | 1 | 1 input | 87 | — |
| 단축키 | F1 | — | — | 703 | 6 groups, about 30 shortcuts |
| 화면 설정 | `#uxPrefs` | 23 | 4 inputs | 332 | screen mode select (자동/PC/태블릿/모바일), 대형 터치, 저자극 색상, 마지막 위치 복귀; 10-row 메뉴 순서 reorder with ↑↓; 918 px high, overflowing the 900 px PC viewport |

The `#chipDev` click produced no modal in the test, so its target is unverified.

**Modal / dialog counts in code** (grep of g13.js):

| Call | Count |
|---|---|
| `modal(` | 94 |
| `confirm(` | 28 |
| `prompt(` | 1 |
| `toast(` | 244 |
| `<details` in templates | 18 |

The studio floor plan is a separate full-screen `<dialog id="studio38">` (g13.js:5603).

**Mode switches that change the IA.** There are 9 independent toggles:

| Toggle | Effect | Stored | Source |
|---|---|---|---|
| ① 관리 / 현장 모드 (`#chipMode`, `slr-mode`) | Field mode hides non-`FIELD_TABS` tabs. Field tabs: list = start, hub, labels, input, move, draw; ledger = start, hub, check, input, move, draw. Comment: "잠금이 아니라 화면 정리" | Per device | g13.js:802-808 |
| ② 화면 방식 자동/PC/태블릿/모바일 (`ux.device`) | Changes layout | — | `mode44` g13.js:5226 |
| ③ 간편 작업 (`#simple32`) | Hides the sidebar and tabs entirely and shows `#mobile44` + bar on PC too | Per screen mode, `light_<mode>` | `pc_simple32_check.png`; `m_pc.json.simple.vis=[]` |
| ④ 집중 입력 (`#uxFocus`) | Input tab | — | — |
| ⑤ 집중 모드 (`#focus36`) | Check one-by-one view | — | — |
| ⑥ 대형 터치 모드 | — | — | — |
| ⑦ 저자극 색상 | — | — | — |
| ⑧ theme 기본→다크→고대비 | — | — | — |
| ⑨ 왼손/오른손 | — | — | — |

**Default mode depends on the device.** With no stored value, `uiMode()` returns `field` when the `tablet` class is set (g13.js:804).
- Measured: a fresh iPad or Tab S4 opens in **현장 모드** with 6 tabs. A fresh PC opens in **관리 모드** with 10 tabs. A fresh iPhone is also 현장 모드, but its menu shows all tabs (extra.js output).
- The test harness of the repo itself forces admin, so field-mode UI is less exercised by the existing tests (`tests/base.js`).

**Depth: clicks from the tab bar or home** (measured paths; PC unless noted):

| Task | Clicks |
|---|---|
| 대장 점검 있음 | 1 (tab) + 1 (있음). After a survey is created, the app auto-lands on 대장 점검 (`afterCreateTab: check`). |
| Ledger first load | 대장 점검 → `대장 엑셀 불러오기` → file → 1 confirmation modal (auto column mapping) = 3 + file picker (`ledgerModals` length 1) |
| 목록 만들기 after creation | Lands on **양식·서가** (`afterCreateTab: codes`), not 입력. The toast says "기준표와 서가를 넣거나, 바로 [입력]으로 가도 됩니다" (`pc_list_admin_00home.png`). |
| 대장 정렬 / 자리 찾기 / 짝 찾기 / 비교 / 배치도 | 2 (tab + sub-tab) |
| Any 작업 도구 item | 2 on PC/tablet (작업 도구 → item); 3 on phone (메뉴 → 전체 도구 → item); many then show a further modal |
| 화면 설정 / 메뉴 순서 | 1; phone: `모바일 ▾` 1 |
| Floor-plan editing | 서가 도면 tab, 1. Detailed editing panels are behind 5 `<details>` (랙 구성 변경, 서고 공간 설정, 통로 폭 설정 및 서가 정렬, 규격 근거 및 도면 읽기, 표제란 · 자동 범례), so 2–3 clicks. |

### Inferences
- Navigation has accreted. The quick bar, phone bar, phone menu, header and 작업 도구 each re-expose subsets of the same functions under different labels. A new user meets 4–5 different "menus".
- Four separate "simplify" concepts (현장 모드, 간편 작업, 집중 입력, 집중 모드) plus 화면 방식 overlap. 현장 모드 is not honored by the phone menu. These could be merged into one role/device-driven layout.
- The default favorites ignore survey type: "대장 점검" appears in list surveys.

### Gaps
- The `#chipDev` target was not captured (no modal appeared after a programmatic click).
- Each 작업 도구 sub-modal was not opened one by one, so its own control count is unknown.

---

## 2. Per-tab density by device

### Takeaway
Measured density is dominated by three screens:
- **양식·서가**: 620–820 buttons with 200 shelves, 30 selects, 43–46 inputs.
- **작업 현황**: about 4,000 chars of text, 2,700 of it help text; 12 screens tall on iPhone.
- **대장 점검 > 대장 정렬**: 315 buttons, 14,400 chars, 24–41 screens tall.

The core field screens are lighter:
- 대장 점검/점검하기: 17 control buttons on PC, 8 on phone.
- 입력: about 48 controls, mostly value chips.

Chrome takes 19% (PC) to 27% (iPad) of the viewport before content starts.

### Cited Findings

**Chrome height**: the top of the active `section.tab` with a fresh ledger survey (extra.js):

| Device | Content starts at | Share of viewport |
|---|---|---|
| PC | y=171 of 900 | 19% |
| iPad | y=289 of 1080 | 27% |
| Tab S4 | y=287 of 1138 | 25% |
| iPhone 13 | y=154 of 664 | 23% |

On iPhone there is also a sticky bottom action bar in check mode (`iphone13_ledger_admin_check.png`).

Tablet chrome stack, measured rects in `r_tabs4_ledger_admin.json`: header 116 px (2 rows) + tabs 101 px (2 rows) + bar32 59 px + status strip, before the yellow "작업 파일을 아직 한 번도 저장하지 않았습니다" banner.

**PC 1440×900, ledger survey** (`r_pc_ledger_admin.json`). Columns: btn total (above fold) / control btns excluding per-shelf/row repeats; inputs (text/number/search); checks (checkbox/radio); selects; textareas; details (open); text chars; help chars; screens.

| Tab | Btn (fold) / ctl | Inp | Chk | Sel | TA | Det | Text | Help | Screens |
|---|---|---|---|---|---|---|---|---|---|
| 시작 start | 218 (10) / 18 | 5 | 3 | 0 | 0 | 5 | 3137 | 1035 | 1.9 |
| 작업 현황 hub | 103 (14) / 11 | 4 | 1 | 2 | 0 | 3 | 3986 | 2718 | 3.9 |
| 양식·서가 codes | 820 (6) / 20 | 46 | 9 | 31 | 2 | 2 | 5242 | 261 | 2.4 |
| 임시라벨 labels | 4 (4) / 4 | 8 | 2 | 1 | 0 | 0 | 1255 | 428 | 1.3 |
| 입력 input | 108 (29) / 48 | 20 | 1 | 0 | 0 | 2 (1) | 1645 | 692 | 1.3 |
| 대장 점검 check (점검하기) | 26 (25) / 17 | 1 | 0 | 1 | 0 | 0 | 3231 | 367 | 1.2 |
| 목록 정리 tidy | 9 / 9 | 1 | 1 | 1 | 0 | 1 | 276 | 57 | 1.0 |
| 서가 이동 move | 17 / 13 | 3 | 0 | 1 | 0 | 0 | 2643 | 0 | 1.2 |
| 서가 도면 draw | 39 (16) / 37 | 21 | 0 | 14 | 1 | 5 (1) | 2065 | 414 | 1.2 (internal scroll) |
| 출력 out | 53 (5) / 15 | 26 | 23 | 17 | 1 | 4 | 1332 | 684 | 1.9 |

**PC list survey** differences (`r_pc_list_admin.json`):

| Tab | Btn / ctl | Other |
|---|---|---|
| start | 221 / 21 | 6-step guide |
| codes | 619 / 19 | — |
| check (empty state) | 1 | 513 chars |
| tidy | 14 / 14 | **101 checkboxes** (row selection), 5,029 chars |
| out | 52 / 14 | — |

**대장 점검 sub-views, PC** (`r_pc_ledger_admin.json.ckv`). Columns: buttons / inputs / selects / text chars / screens.

| View | Btn | Inp | Sel | Text | Screens |
|---|---|---|---|---|---|
| 점검하기 | 26 | 1 | 1 | 3231 | 1.2 |
| **대장 정렬** | **315** | 1 | 3 | **14434** | **24.1** (41 on iPhone) |
| 자리 찾기 | 6 | 0 | 0 | 77 | 1 |
| 짝 찾기 | 6 | 0 | 0 | 191 | 1 |
| 지난 점검과 비교 | 7 | 0 | 0 | 120 | 1 |
| 서고 배치도 | 32 | 0 | 0 | 355 | 1 |

Three of the six sub-views (자리 찾기, 짝 찾기, 비교) render as near-empty states with 77–191 chars until data or a past-result file exists (`pc_ledger_admin_check_place.png` etc.).

**Tablets.** iPad and Tab S4 have the same element counts as PC; layout differs (`r_ipad_*`, `r_tabs4_*`).

| Measure | iPad | Tab S4 |
|---|---|---|
| hub screens | 4.5 | 5.4 |
| codes screens | 2.7 | 2.6 |
| draw screens | 3.1 | 2.8 |
| Buttons above fold, start / hub / labels | 7 / 7 / 0 | 7 / 7 / 0 |

In field mode, tidy shows 5 buttons and start shows 3 details instead of 5 (`r_*_ledger_field.json`).

**iPhone 13** (`r_iphone13_ledger_admin.json`):

| Tab | Screens | Notes |
|---|---|---|
| hub | **12.2** | — |
| draw | 5.1 | — |
| codes | 4.8 | — |
| out | 4.1 | 1 button above fold |
| start | 3.8 | 0 buttons above fold |
| check | 1.3 | 11 buttons; one-card-at-a-time layout with a bottom bar 없음/다른 곳…/있음 + 권수/메모 (`iphone13_ledger_admin_check.png`) |
| 대장 정렬 | 41 | — |

**One-by-one check (한 철씩 점검, `#ckSeqBtn`), PC.** 25 buttons (22 above fold), 3,253 chars. Labels: 있음 1, 없음 2, 다른 곳… 3, 권수 4, 메모 5, ◀ 앞 철, 건너뛰기 ▶, 집중 모드, 이 서가 재배치 →, and others (`m_pc.json.seq`, `pc_check_seq.png`).

**Input tab, PC.** Measured three shelf navigators at once:
- ◀ / shelf box / ▶ (`#inShelf`)
- `서가 판`
- the left `서가 탐색` list, which is open on PC wide (`uxSide.open`)

The shelf is also shown in the status strip "서가 01-01". There are 8 보존기간 chips (1년 … 모름) and 5 유형 chips, plus a `<details>` "등록여부·형태·상태·비고·양식의 다른 칸" for the remaining template fields (`pc_list_admin_input.png`).

**Help-text heavy screens** (help chars / total chars, PC):

| Screen | Help / total | Share |
|---|---|---|
| hub | 2718 / 3986 | 68% |
| start | 1035 / 3137 | 33% |
| out | 684 / 1332 | 51% |
| input | 692 / 1645 | — |
| labels | 428 / 1255 | — |
| 단축키 modal | 703 total | — |
| 마감 점검 modal | 824 total | includes 3 explanatory paragraphs |

### Inferences
- Simplification payoff is highest in 양식·서가 (per-shelf ± buttons ×200), 대장 정렬 (an unpaginated 24–41-screen grouped list), and 작업 현황 (help-text dominated, 12 phone screens).
- The core loop (점검하기 one-by-one; 입력) is already reasonably lean. Its main costs are chrome height on tablets (about 290 px) and duplicate navigators.

### Gaps
- Counts are for 300 items / 200 shelves. Scaling with 5,000+ items was not measured, though paging such as hub's 80 per page exists.
- WCAG target sizes and contrast were not measured.

---

## 3. Duplicated functions and inconsistent labels

### Takeaway
At least 10 functions are reachable from 3 to 7 places, often under different names. Terminology mixes 철 / 기록물철, 서가 / 랙 / 칸, 확정 / 승인 / 완료 / 마감, 도면 / 배치도 / 서고 도면 / 평면도, 점검 / 검수, and four names for the full save.

### Cited Findings

**Duplicate entry points** (labels as rendered; sources are `r_pc_*` labels and `m_pc.json`):

| Function | Entry points (count) |
|---|---|
| Save full work file | hub `작업 파일 저장`; start `지금 저장`; yellow banner `작업 파일 저장`; 마감 점검 `전체 JSON`; favorite `전체 JSON`; Ctrl+S; 작업 도구 `전체 기준본 저장` (a variant) — **7** |
| 검증 ZIP | bar32 favorite `검증 ZIP`; hub `검증 ZIP 백업`; 작업 도구 `검증 ZIP 백업`; 마감 점검 `검증 ZIP` — **4** |
| Merge files | hub `파일 병합`; 작업 도구 `작업 파일 병합`; favorite `파일 병합` — **3** |
| Search | header `찾기 Ctrl+K`; bar32 `철 찾기`; phone `찾기`; check `대장에서 찾기` (scoped); Ctrl+F per-tab search; hub ID box — **4–6** |
| Floor plan / layout map | 서가 도면 tab; check sub-view `서고 배치도`; hub details `서고 배치도 · 위치와 마감 현황`; input `배치도`; move `배치도` and `도면 · 3D`; phone menu `도면 · 3D` and `서고 배치도`; favorite `배치도` — **7+** |
| Reports | hub `관리자 보고서`; out `보고서 인쇄` / `보고서 엑셀` (일일 작업 보고); 작업 도구 `조사 종합보고서`; favorite `종합 보고서` — **4** |
| Sampling QA | out `표본 뽑기`; 작업 도구 `무작위 표본검수` — **2** |
| History / undo | hub `변경 이력·복원`; input `변경 이력`; 작업 도구 `변경 전후 대조`, `복구 지점`, `일괄 실행 취소`; favorite `일괄 취소`; start details `자동 사본 (되돌리기)`; toast `되돌리기`; Ctrl+Z; draw `실행 취소` — **8+** |
| Conflicts | hub `같은 칸 충돌 0`; 작업 도구 `충돌 전후 비교` and `휴지통·삭제 충돌`; favorite `충돌 검토`; 마감 점검 counter `작업자 충돌` — **4–5** |
| Diagnostics | 작업 도구 `상태 진단`, `납품 전 검사`, `공간·백업 진단`, `성능 진단`; 마감 점검 `전체 진단` — **5** |
| Check-result Excel | check `점검 결과 엑셀 저장`; out `점검 결과 엑셀 저장`; 마감 점검 `점검표 Excel` — **3** |
| Screen settings | header `PC · 화면 설정`; phone `모바일 ▾`; phone menu `화면 설정` — **3** |
| Reduce clutter | `현장 모드`, `간편 작업`, `집중 입력`, `집중 모드`, 화면 방식 — **5 concepts** |

**Terminology counts**: string occurrences in g13.js, which include internal strings.

| Term group | Counts | Example of conflict |
|---|---|---|
| Item | 철 727, 기록물철 65 | Field label `단위과제카드명 (기록물철 제목)`; tidy column `기록물철 제목`; elsewhere `철` |
| Shelf | 서가 534, 랙 42, 칸 251, 단 206, 열 109 | Map labels "서가 랙 01"; draw tab "랙 구성", "한 랙 보기"; codes "서가·칸 만들기" and "01 칸 더하기", while the same thing is "단 수" in the creator and "한 단 늘리기" in draw |
| Completion | 확정 61, 승인 35, 마감 18; also 서가 완료 and 재검토 10 | Items are 확정 in tidy. Shelves are 승인 in hub ("서가 승인 현황", "승인 서가 0 / 200"). Input uses `서가 완료`. The end-of-day check is `마감 점검`, and the hub details are "마감과 복원 사용법". Return is 되돌림 15 vs 반려 8 (the 작업 도구 재조사 list shows "반려") |
| Floor plan | 도면 42, 배치도 21, 서고 배치도 8, 평면도 1 | Tab is "서가 도면", but the in-tab heading is "서고 도면" and the title block says "시험 배치도 / 평면 배치도" (`pc_*_draw.png`) |
| Check | 점검 244, 검수 64 | 마감 점검 shows 미검수, 중복 검수, 재검수 (move) next to 미점검 |
| Container | 상자 137, 박스 50 | `상자 담기` in input; `포장 박스 담기` in check |
| Not in ledger | 대장외 41, 대장에 없는 6, 대장 외 | Hub text "대장 외 철" |
| Location mismatch | 위치다름 93, 다른 곳… 7 | Buttons are "다른 곳…", but the result value and counters are "위치다름" |
| Full save | — | `작업 파일` 54, `전체 JSON` 6, `전체 기준본` 4, `지금 저장` |

**App identity**: three different names.
- Sidebar brand: "서가 관리 / 44".
- Header: "서가 목록 작성".
- `<title>`: "서가 목록 작성 (수정본 12-15c)".
- Screenshot: `pc_ledger_admin_check.png`.

**Icons**: the sidebar tab "서가 도면" has no icon while the other 9 do (`pc_ledger_admin_hub.png`).

**Counter label inconsistency**: in a ledger survey with 300 ledger rows, the 출력 tab button reads `목록대장 엑셀 저장 (0철)` (`r_pc_ledger_admin.json` out labels). The count likely reflects only non-ledger or confirmed items, which reads as "nothing to export".

### Inferences
- A glossary that fixes one term per concept, and one canonical home per function, would remove most duplication. Candidate set: 철, 서가 + 칸, 확정 (item) / 서가 완료 (shelf), 배치도, 점검, 상자, 대장외, 위치다름, 작업 파일 저장.
- The "save" story (작업 파일 / 전체 JSON / ZIP / 기준본 / 변경분 / JSONL) is the most confusing cluster for non-expert users.

### Gaps
- I did not verify whether `목록대장 엑셀 저장 (0철)` is intended (it may count only 확정 items).

---

## 4. First run, onboarding and empty states

### Takeaway
The first screen is a single "새 조사 시작" form: a type radio, 4 inputs, 1 primary button, 1 secondary import button and 1 FAQ details element. It fits one PC screen; on iPhone it is 1.9 screens and the create button is below the fold.

After creation:
- Ledger surveys land on an empty 대장 점검 with a single "대장 엑셀 불러오기" button.
- List surveys land on 양식·서가, a dense template table and shelf creator.

Guidance is a numbered step bar on 시작 (5 steps for ledger, 6 for list), plus a "오늘 할 일" card and a persistent unsaved-file banner.

### Cited Findings

**First screen** (`first.json`, `first_<dev>.png`):
- `#t-start` holds 2 buttons (`이 조사 만들기`, `작업 파일 불러와서 시작 · JSON / JSONL / ZIP`).
- Inputs: 조사 이름, 기관명 (이관목록 ‘기관구분’), 이 기기 입력자 이름, 이 기기 라벨 기호 (영문 1~2자).
- 2 radios and 1 details ("휴대폰 점검 화면과 무엇이 다른가요?").
- 485 chars of text, 316 of it help.
- Screens: PC 1.0, iPad 1.1, Tab S4 1.0, iPhone 1.9.
- Each survey-type radio carries a 1–2-line explanation.

**Chrome during first run**: all 10 tabs are visible and enabled on PC and tablets before any survey exists. The header shows only 작업 도구, 화면 설정 and theme. Clicking 작업 도구 here returns the toast "조사를 먼저 시작하세요" (g13.js:5475).

**Post-creation landing**:
- Ledger: `afterCreateTab: check`. The empty state is 1 button, 513 chars, 207 of them help (`*_ledger_*_check_empty.png`).
- List: `afterCreateTab: codes` (양식·서가), with toast "조사를 만들었습니다. 기준표와 서가를 넣거나, 바로 [입력]으로 가도 됩니다." (`pc_list_admin_00home.png`).
- No modal appears after creation (`createModals: []`).

**Start / home after setup** (`pc_list_admin_start.png`, `pc_ledger_admin_00home.png`):
- "오늘 할 일" card, for example 작업 파일 "오늘 저장 안 함" with `지금 저장`.
- Survey KPI cards.
- Step bar. List: 양식 확인 → 서가·칸 만들기 → 임시라벨 출력 → 입력 → 정리·확정 → 출력. Ledger: 대장 불러오기 → 서가별 점검 → 대장외 입력 (없으면 건너뜀) → 이동 (옮길 때만) → 결과 엑셀.
- A primary "다음: …" button and a secondary one.
- A full shelf map with 200 tile buttons (hence 218 buttons).
- 5 collapsed details:
  - 처음 한 번 설정 — 자동 저장 파일 · 공유 폴더
  - 자동 사본 (되돌리기)
  - 입력자·라벨 기호·조사 이름 바꾸기
  - 조사 지우기
  - (ledger only) 휴대폰 점검 화면과 무엇이 다른가요?

**Persistent warning banner**: "작업 파일을 아직 한 번도 저장하지 않았습니다. USB에 저장해 두세요. [작업 파일 저장]". It appears at the top of every tab until the first save (`pc_ledger_admin_check.png`, `pc_ledger_admin_hub.png`). It sits next to the header save state "이 기기에 저장됨 HH:MM" and the bar "기기 저장". That makes three save indicators with different meanings: browser storage vs file.

**Empty states, fresh ledger survey without a loaded ledger** (extra.js, PC):
- hub shows a full dashboard with zeros ("점검률 —", "승인 서가 0 / 0") and "저장된 작업이 없습니다".
- move: "해당하는 서가 없음 … 선택할 철이 없습니다. 점검 상태와 배치 대기를 확인하세요." with all controls still rendered.
- tidy: "해당하는 철이 없습니다", with 17 filter chips and sort options still rendered.
- out: full option set with "(0철)" counts.
- draw: full editor with a default title block.
- In other words, empty states keep their full control sets instead of showing one next-step action.

### Inferences
- Onboarding works as a checklist, but the first action differs by type: a file import for ledger, a template/shelf setup screen for list. Some steps are optional (라벨 기호, 기준표, 서가·칸 미리 만들기; the toast itself says "바로 [입력]으로 가도 됩니다"), yet the setup screen is shown first.
- Hiding non-applicable tabs before a survey exists, and collapsing empty tabs to a single next-step CTA, would cut first-run noise.

### Gaps
- I did not test resuming via "작업 파일 불러와서 시작", the archived-survey list, or the survey-type switch after creation.

---

## 5. Core daily tasks vs. likely rarely used features

### Takeaway
The code marks the core loops explicitly:
- ledger: 대장 점검 (점검하기, one-by-one) → 대장외 입력 → (이동) → 결과 엑셀
- list: 입력 → 목록 정리 (확정) → 출력

The code also marks field tabs (`FIELD_TABS`), default favorites (찾기, 대장 점검, 입력, 검증 ZIP) and a phone task button (점검 or 입력). Everything in 작업 도구 and most of the 서가 도면 editor and 출력 options is administrative or occasional. The app even records per-button usage counts locally, which could validate this.

### Cited Findings

**Signals of core use:**
- `TAB_MAIN` and `FIELD_TABS` (g13.js:795, 803).
- The phone `#task44` primary button is `점검` for ledger, `입력` for list (`update44`, g13.js:5245).
- Favorites default to `['find','check','input','zip']` (g13.js:5976).
- Auto-landing on check after a ledger survey is created.
- Start step bars, with "없으면 건너뜀" for 대장외 입력 and "옮길 때만" for 이동, marking those as optional (`pc_ledger_admin_00home.png`).
- The one-by-one check has numbered keys 1–5 and a left/right-hand preference (`settings32`), which shows it is designed for high-frequency use.

**Usage telemetry, local only.** `count32` records labelled clicks via `statNames32` (g13.js:6045-6050) and shows them under "버튼 사용 통계" in ★ 맞춤. Tracked labels include 서가 재배치, 이동 처리, 이동 지시서, 철 저장, 앞 철, 건너뛰기, 점검 보기 전환, 철 찾기, 작업 도구, 마감 점검, 전체 JSON, 검증 ZIP, 파일 병합, 대장 Excel, 다음 서가 and 서가 완료. These are the actions the author considered worth tracking.

**Signals of rare/admin use:**
- 작업 도구 groups 병합·전달 and 관리·진단 (분할 JSONL 저장, 분할 파일 재개·정리, 성능 진단 · 경량 조회, 병합 회차 및 복구, 전체 기준본 / 변경분 저장, 프로젝트 전환, 인력·일정 계산). The modal footnote "변경분은 동일한 전체 기준본을 사용하는 기기에서 병합하세요." assumes expert knowledge.
- The comment says 현장 모드 shows "서고에서 쓰는 탭만" (g13.js:802). So 양식·서가, 목록 정리 and 출력 are office/admin, plus labels in ledger surveys.
- In the 서가 도면 editor, the 5 details panels (규격 근거 및 도면 읽기, 표제란 · 자동 범례, 통로 폭 …) and exports (도면 JSON, PNG, SVG, 인쇄 / PDF, 초안 저장) are setup-time features.
- 대장 점검 sub-views 짝 찾기, 지난 점검과 비교 and 자리 찾기 are empty until special data exists (§2).
- 출력: 23 checkboxes and 17 selects. 이관목록 column picker with 19 ↑/↓ pairs; saved sorts; 내보낸 기록 (최근 30개); 그 밖의 출력 (보존상자표지, 상자별 철 목록, 경과 목록, 전체 작업목록, 2차 대조용 대장).

### Inferences
- A two-tier IA would cover the evidence:
  - (a) A "today" field surface: per survey type, check or input, find, next shelf, end-of-day save.
  - (b) An office/admin surface: setup, review/확정, outputs, floor-plan editor, tools.
- The existing `count32` data could be exported to confirm which of the 29 tools are actually used before any are removed.

### Gaps
- No real usage data was available; the counts live only in users' localStorage.
- Frequency claims are inferred from code structure and defaults, not observed.
