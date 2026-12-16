# v15 기능 목록과 정리 후보 (서가전수조사 프로그램 12-15R20)

- 대상: `/home/user/mat/output/shelf44-dev/src/` (shell.html + app/00~58 조각 + styles/base.css)
- 방법: 코드만 읽었습니다. 브라우저, 시험, 빌드는 돌리지 않았습니다(회귀 시험이 돌고 있었음). 그래서 "화면에 보인다/안 보인다"는 판단은 CSS와 JS 조건을 읽고 추론한 것입니다. 실제 화면 확인이 필요한 곳에는 **(화면 확인 필요)**라고 적었습니다.
- 표기: `파일:줄`. app 파일은 한 줄이 아주 길어서, 줄 번호는 그 기능이 시작하는 줄입니다.
- 시험 참조는 `tests/*.js`에서 id나 이름을 grep한 결과입니다. `run_all.sh`에 들어 있는 시험인지도 함께 적었습니다(t_audit은 묶음 밖 점검 도구입니다).

---

## 0. 요약: 정리 효과가 큰 순서

| 순위 | 후보 | 하는 일 | 근거 | 위험 |
|---|---|---|---|---|
| 1 | **입력 화면 모드 정리**: [집중 입력](`#uxFocus`)과 [연속 입력 화면](`fast27`)을 하나로, [묶음 등록](`#series`)을 [여러 철 한 번에](`#batch9`)로 합침 | 같은 결과를 내는 단추가 2쌍 있음 | 두 모드의 CSS가 같음(shell.html:853-855). `#series`(44-boot.js:184)는 `e9Batch`에서 첫 해=끝 해인 경우와 같음(57-entry9.js:137) | 낮음. `#series`·`fast27`을 확인하는 시험 0건 |
| 2 | **보고서 3종을 1종으로**: 보고서 미리보기(ReportsP), 관리자 결과보고서(`uxReport`), 조사 종합보고서(`report27`) | 요약·서가별·작업자별을 각각 다시 계산함 | 51-reports.js:4, 45-prefs-nav.js:175, 46-paste-cells.js:279 | 중간. `t_outcards`, `t_xlsx`가 `#rep48`과 `opRun('report')`를 씀 |
| 3 | **진단 이름 겹침 정리**: "상태 진단" 이름이 서로 다른 두 기능에 붙어 있음. 진단 입구는 7곳 | 기기 진단(R13)과 조사 상태 진단 | 57t-frame16.js:17(`diagnostic13`), 46-paste-cells.js:156(`diagnose`), 47-ooxml-writer.js:116(`health:'상태 진단'`) | 낮음 |
| 4 | **개발·연구용 도구를 사용자 화면에서 뺌**: 현장 사용성 평가, 버튼 사용 통계, 성능 진단·경량 조회 | 최종 사용자에게 의미 없는 측정 도구 | 53-access-lock.js:44, 47-ooxml-writer.js:186, 47-ooxml-writer.js:74 | 낮음. 시험 참조 0건(성능 진단은 t_tools 도구 수 34에 포함) |
| 5 | **복구 지점 입구 5곳을 1곳으로** | 같은 저장소(`snapIndex`)를 다섯 화면이 따로 보여 줌 | 05-store-helpers.js:81, 00-core-state-bus.js:39, 20-start.js:93, 46-paste-cells.js:130, 46-paste-cells.js:424(`rounds29`) | 낮음(화면만 바뀜, 자료는 그대로) |
| 6 | **변경분·분할 내보내기 4가지를 접기**: 변경분 JSON, 변경분 ZIP, 분할 JSONL, 분할 Excel | 여러 기기 고급 기능이 3곳에 흩어져 있음 | 46-paste-cells.js:115, 56-delta-export.js:2, 47-ooxml-writer.js:82, 46-paste-cells.js:167 | **높음**: `slr-delta/1`, `slr-stream/1` 파일 형식을 읽는 코드는 반드시 남겨야 함 |
| 7 | **2D 배치도 편집기 2개를 1개로**(작업 현황의 `uxMapDraw`, 대장 점검의 `renderMap`). 3D 도면(`studio38`)은 따로 저장됨 | 같은 `M.map`을 두 화면이 각각 고침 | 45-prefs-nav.js:133, 40-stack-map.js:912 | 중간. 3D 도면은 기기 localStorage에만 있음 |
| 8 | **이름 사전 3벌**: 이름 정리(`M.alias`), 부서 통합(`M.alias.dept` m:1), 대장 정렬 동의어 사전(`dict52`/TermsP, localStorage) | 부서명·과제명 정규화를 세 곳에서 함 | 26-names-dict.js, 27-dept-merge.js, 36-check-helpers.js:107, 48-terms.js:4 | **높음**: 저장 위치가 둘(작업 파일, 기기)이라 합치려면 옮기는 코드가 필요 |
| 9 | **죽은 코드**: `#simple32`·`#focus36`·`#chipMode`(CSS로 숨김, 설정값을 읽는 곳 없음), 목록 조사의 [한 손 연속 입력] | 눌러도 뜻 없는 단추, 닿지 않는 경로 | base.css:671, 47-ooxml-writer.js:173, 41-moves.js:309, 53-access-lock.js:80-98 | 낮음. `t_layer`가 "안 보이는지"를 봄(지워도 통과) |
| 10 | **시연에서 바로 보이는 문구 오류**: 대장 점검 조사의 시작 화면에 "이 앱은 대장이 없을 때"라는 옛 도움말이 뜸. 재조사 메모가 브라우저 기본 `prompt()` 창으로 뜸 | 옛 2-앱 구성 때 쓴 문구, 확인 창 통일에서 빠진 곳 | shell.html:1133-1140 + 20-start.js:114, 46-paste-cells.js:96 | 낮음 |

---

## 1. 탭(화면)별 목록

탭 순서와 숨김은 13-tabs.js에서 정합니다. 조사 종류에 따라 앞에 오는 탭이 다릅니다(`TAB_MAIN`, 13-tabs.js:4). 현장 모드에서 보이는 탭은 `FIELD_TABS`입니다(13-tabs.js:12). 목록 조사는 시작·현황·라벨·입력·이동·도면, 대장 조사는 시작·현황·점검·입력·이동·도면입니다. 조사를 열기 전에는 [시작] 탭만 누를 수 있습니다(12-header-banner.js:24).

### 1-1. 시작 (`data-t="start"`, shell.html:1085, 그리기 20-start.js:47)
- **조사 없을 때** (`#startNew`, shell.html:1104)
  - 새 조사: 종류 고르기(목록 만들기 / 대장 점검), `#nsName` `#nsOrg` `#nsWho` `#nsCode`, `#nsGo`(이 조사 만들기)
  - 보관한 조사 `#nsArch`
  - `#nsImport`: 다른 PC 작업 파일(JSON/JSONL/ZIP)로 시작
- **조사 있을 때** (`#startHome`, 20-start.js:52~)
  - 오늘 할 일 카드 `#stTodo`(내 서가, 보완 필요, 합치기, 자동 저장 파일, 오늘 저장 안 함 → "지금 저장"). 20-start.js:25-41
  - 조사 KPI 5칸과 단계 안내 `ol.steps`, `#goNext`, `#goInput`. 20-start.js:4-20
  - 서가 진행 지도·서가 점검 지도 `#stMap`(칸을 누르면 입력·점검으로)
  - 저장·합치기: `#stSave` 작업 파일 저장, `#stImport` 합치기, `#stDirQ` 공유 폴더 합치기, `#stDeskB/#stDeskE`(Tauri 데스크톱판만), `#stFsRe` `#stFs` 자동 저장 파일, `#stSetup` 접힘, `#stSnapD` 자동 사본(되돌리기) 20-start.js:85-93
  - 이 기기·조사: `#stSetD`(입력자·라벨 기호·조사 이름 `#stDev` `#stSv`, 검토함 표시 `#stRv`, 큰 글자·고대비 `#stHc`), 보관한 조사 `#stArch` `#stArchGo`, 조사 지우기 `#stWipe`. 20-start.js:96-108
  - 도움말 `details.apphelp` "휴대폰 점검 화면과 무엇이 다른가요?"(shell.html:1133). **대장 조사일 때만 보임**(20-start.js:114). 아래 5-4 참고
- 작업 바로가기 줄 `#quick54`(49-work-panel.js). PC·태블릿에서는 시작 탭에만 보임(49-work-panel.js:15). 3절 참고

### 1-2. 작업 현황 (`hub`, 그리기 44-boot.js:92 `hub()`)
- 머리 단추(44-boot.js:95): `#hRefresh` 현황 갱신, `#hSave` 작업 파일 저장(주 단추), `#hZip31` 검증 ZIP 백업, `#hImport31` 파일 병합, `#allHistory49` 이력, `#uxReport` 관리자 보고서
- 처리할 일 `#board46`: 숫자를 누르면 서가 목록을 거르거나(`data-f46`) 대장 정렬(`data-st46`)·목록 정리(`#conf46`)로 감
- 관리번호 철 이력 `#hId` + `#hLog`(44-boot.js:101)
- 서고 배치도 접힘 `#uxMap`/`#uxMapInner`(44-boot.js:102, 그리기 45-prefs-nav.js:133 `uxMapDraw`). 관리 모드에서는 위치 저장·회전·표지 추가로 **편집도 됨**
- 서가별 수량과 마감 `#hTiles`(거르기 `#hFind` `#hState` `#hGroup`, `#hPrev/#hNext`, `#hAll46`)
- `#today50` 오늘 처리, `#people50` 담당자별 진척, 배정자별 진척·입력자별 실적 접힘, 도움말 접힘

### 1-3. 양식·서가 (`codes`, shell.html:1144, 21-shelves-rules.js / 33-forms.js)
- 목록 양식: `#fmSel` 고르기, `#fmLoad` 양식 엑셀 불러오기, `#fmPrev` 미리보기, `#fmMapBox` 열마다 들어갈 값
- 서가·칸 만들기: `#rkRows` `#rkAdd`, 번호 모양 접힘(`#rkPa` `#rkSep` `#rkPc` `#rkFaces`), `#legacy49` 이전 붙임번호 구분하기(옛 3자리 서가 번호가 있을 때만 보임, 21-shelves-rules.js:218), `#rkGo`
- 붙여넣기 `#shPaste` + `#shPasteGo`
- 입력자 배정 `#asRk` `#asWho` `#asGo` `#asClr`
- 지금 서가 `#shNow`(칸 수 고치기 `bulk47`, ± 단추는 고치기를 켰을 때만)
- 부서·단위과제 기준표 `#cdPaste` `#cdPasteGo` `#cdFile` `#cdReplace`, `#cdNow`

### 1-4. 임시라벨 출력 (`labels`, shell.html:1198, 22-labels.js)
- `#lbCode` `#lbSheets` `#lbFrom` `#lbTo`, `#lbPreset`(라벨지 규격), 사용자 규격 `#lbCustom`, `#lbSkip` `#lbOx` `#lbOy`(보정), `#lbName` `#lbFrame`, `#lbList`(골라서 다시 찍기)
- 단추: `#lbPrint` 라벨 인쇄, `#lbTest` 맞춤 시험, `#lbCal` 보정 시험지, `#lbCalIn` 잰 값으로 보정. `#lbLog` 찍은 기록, `#lbPrev` 미리보기

### 1-5. 입력 (`input`, shell.html:1247, 23-input.js + 57-entry9.js + 46-paste-cells.js `*27`)
- 세로 태블릿·휴대폰 전환 `#switch50`(철 입력 / 등록 목록 / 서가·설정)
- `#uxBar`: `#uxWhere`, **`#uxFocus` 집중 입력**, `#uxPast` 이 철 이력, `#uxGoMap` 배치도(→ 작업 현황 `#uxMap`, 45-prefs-nav.js:81)
- 서가 줄 `.ibar`: `#shPrevB` `#inShelf` `#shNextB`, `#shPick` 서가 판, **`#series` 묶음 등록**, 상자 담기 `#boxToggle` `#boxNo` `#boxNew`, `#todayCnt`, `#shDone` 이 서가 끝
- 서가 탐색 옆 칸 `#uxSide`(`#uxFilter` `#uxMine` `#uxShelfRows` 쪽 넘김)
- 입력 설정 줄 `.bar27`(46-paste-cells.js:194): `#route27` 위치(서가·면·칸), **`#pin27` 입력 설정**(유지할 칸 + **연속 입력 화면 `fast27`** + **한 손 조작 `hand27` → `#dock27`**), `#cmp27` 실물 대조(번호 붙여넣어 순서 비교), `#last27` 이어서 입력
- 번호·저장: `#fId`, `#fSave`, `#lastI32` 직전 저장 미리보기
- 입력칸: 제목·연도·권호·부서·단위과제·보존기간, 접힘 `#moreBox`(등록·형태·상태·비고·추가 칸)
- R10 덧붙임(57-entry9.js:186-201): 핀 `#pins9`, 표시 칩 `#mk9`, 제안 `#sug9`, 입력 묶음 칩 `#tpl9`, 그리고 `#more9` 안의 **`#batch9` 여러 철 한 번에 · `#tpl9b` 입력 묶음 · `#line9t` 한 줄 입력 · `#rev9` 서가 검토**
- 빠른 단추 `#quickNew`: `#qYear` 다음 해, `#qVol` 다음 권, `#qClear` 비우기, `#inputTools13` 도구(펼치면 `#more9` `#qClear`, 57r-r13.js:64)
- 고치기 `#quickEdit`: `#eCancel`, `#eDel`
- 오른쪽 목록 `.list`: `#find50` `#prev50` `#next50` `#listBody`

### 1-6. 대장 점검 (`check`, `#ckBody`, 34-ledger-check.js + 35 + 36~40)
- 보기 6개 `CKV`(36-check-helpers.js:4): **점검하기 · 대장 정렬 · 자리 찾기 · 짝 찾기 · 지난 점검과 비교 · 서고 배치도**
- 점검하기: `#ckLoad` 대장 엑셀 불러오기, `#ckShelf` `#ckPrev` `#ckNext`, `#ckQ` `#ckFind` 대장에서 찾기, `#ckSeqBtn` 한 철씩 보기, `#ckAllOk` 남은 철 모두 있음, 상자 `#ckPack` `#ckPackNo` `#ckPackNew` `#ckPackPrint`(상자 표지·목록 인쇄, 34-ledger-check.js:163), `#ckNew` 대장에 없는 철 입력, `#ckXlsx` 점검 결과 엑셀 저장(34-ledger-check.js:304)
- 한 철씩 카드 `#ckSeq` 안의 `#tools36`: `#focus36` 집중 모드(CSS로 숨김), `#refresh36` 갱신, `#save36` 마감 점검(41-moves.js:309). `#routeMove33` 이 서가 재배치(47-ooxml-writer.js:220)
- 대장 정렬(`renderSort44`): 묶음·거르기·엑셀/CSV, `#edit52` 사전 편집, `#suggest53` 동의어 추천, `#org54` 사전 범위, `#vqOpen` 검색 창(36-check-helpers.js:503-509)
- 서고 배치도(`renderMap`, 40-stack-map.js:912): 2D 배치 편집 + `#floorEdit38` 도면·3D

### 1-7. 목록 정리 (`tidy`, shell.html:1314, 25-tidy.js)
- 거르기 20개 `#tdFilters`(25-tidy.js:3): 전체, 보완 필요, 연도 이상, 제목 연도와 다름, 보존기간 미정, 기준표와 다름, 중복 후보, 권호 빈틈, 상자 섞임, 상자 위치 다름, 상자 없음, **이름 정리**, 미확정, 검토 대기, 되돌린 철, 확정 뒤 바뀜, 확정, 번호 겹침, **같은 칸 충돌**, 지운 철
- `#tdSearch`, `#tdSort`(10가지 + 저장한 정렬), 표 줄 높이 `#tdDens`(19-design-prefs.js:30), 일괄 `#tdSerial` 일련번호, `#tdBoxPlan` 상자 자동 배정
- 고른 철: `#bkField` `#bkVal` `#bkApply` `#bkOk` `#bkUnok` `#bkDel` `#bkNone`. 오른쪽 서랍 `#drawer`

### 1-8. 서가 이동 (`move`, `#move33`·`#mvBody`, 41-moves.js:403)
- 간편 이동: 흐름 3단계 `data-mode33` plan/wait/done, `#back33`, **`#advanced33` 고급 · 상자**(옛 화면 `renderClassic33`, 41-moves.js:561로 바꿈), `#map34` 배치도, `#plan38` 도면 · 3D, 재검수, 이동 이력, `#src33` `#to33` `#cap33` `#q33` `#bulk33`, `#apply33` `#cancel33`, `#sheet33` 이동 지시서 Excel
- 고급(옛) 화면: `#simple33` 간편 이동으로 돌아가기 + 상자 단위 이동(42-boxes.js)

### 1-9. 서가 도면 (`draw`, `#draw44` → `studio38()`, 40-stack-map.js:87)
- 3D·평면·정면도, 랙 끌기·회전·복제, 칸 번호 지정, 공간 설정, `#mapTools13` 도면 설정, `#full13` 크게 보기(57r-r13.js:38-46), `#json38` 도면 JSON, `#apply38` "서가 좌표만 실제 배치도에 반영", `#drawSave` 초안 저장
- **저장 위치 주의**: 도면 초안은 `localStorage[uxKey()+':drawing43']`(40-stack-map.js:90, 861). 기기·작업자마다 따로 있고 **작업 파일에 들어가지 않습니다**. 2D 배치도 `M.map`은 작업 파일에 들어갑니다. 둘을 잇는 것은 `#apply38` 한 방향뿐입니다

### 1-10. 출력 (`out`, shell.html:1349, 29-output.js + 30~33 + 43)
카드 5개 `#cards48`(29-output.js:135-147). 고른 카드의 판만 보입니다.
- **목록대장**: `name=outScope`, `#outSort`, `#outSplit45`, `#outForm` 엑셀, `#outFormCsv` CSV
- **이관목록**(`#tfPan48`로 옮겨짐): `#colTpl`, `#tplReset`, `#outTransfer`
- **점검 결과**(대장 조사만, `#outLed`): `#outLedX` 엑셀(=`ledXlsx`), `#outLedCsv`, `#outMoved`
- **보고서**: `#rep48`(맨 위 `data-p54="preview"` 보고서 미리보기 · 인쇄/PDF, `#rep48a` 관리자 결과보고서, `#rep48b` 조사 종합보고서), `#rpPan` 일일 작업 보고(`#rpDate` `#rpNote` `#rpPrint` `#rpXlsx`), `#auPan` 표본 검수(`#auBody`)
- **그 밖의 출력**: `#soPan` 분류 목록(`#soPreset` `#soXlsx`, 접힘 안에 `#soScope` `#soGroup` `#soFk` `#soFv` `#soName` `#soSave` `#soDel`, `#soLog`), `#outMore` 접힘(보존상자표지 `#cvPrint` `#blPrint`, 보존기간 경과 `#exYear` `#exWhat` `#exXlsx`, 다른 저장 `#outWork` 전체 작업목록 · `#outLedger` 2차 대조용 대장, **진행 현황 `#progress`**)

---

## 2. 그 밖의 입구

### 2-1. 머리줄 `#hd` (shell.html:1074-1083)
- `#svInfo`: 조사 이름, 기관, `#chipDev` 이 기기 칩(→ 시작 `#stSetD`, 12-header-banner.js:30), `#chipMode`(CSS로 숨김, base.css:671)
- `#gsBtn` 찾기(Ctrl+K). 현장 모드에서는 숨김(R12)
- `#kbBtn` 단축키(F1). PC·태블릿은 설정 메뉴 안으로 옮김(57t-frame16.js:18)
- `#opOpen` 작업 도구. 현장 모드에서 숨김(base.css:672 `body.field #opOpen`)
- `#uxPrefs` 화면 설정, `#skin28` 화면 색(기본 → 다크 → 고대비). PC·태블릿은 `#more16p` 안으로 옮김
- `#saveSt` 저장 상태 단추 `sv60`: 누르면 작업 파일 저장(12-header-banner.js:20-21)
- 태블릿·PC는 `#layer45` 모드 띠가 머리줄 안 칩으로 들어옴(57t-frame16.js:9-10)

### 2-2. 설정 팝오버 `#more16b`/`#more16p` (57t-frame16.js:12-20, PC·태블릿만)
| 항목 | 하는 일 |
|---|---|
| 상태 진단 `.diag16` | `diagnostic13()`: 화면 크기, 저장소, 초안 수, 최근 예외 8개를 보여 주는 "기기 진단 · R13" 창(57r-r13.js:9) |
| 단축키 `#kbBtn` | `kbHelp()` 단축키 목록(18-global-search.js:103) |
| 화면 설정 `#uxPrefs` | 화면 방식, 대형 터치, 저자극 색상, 마지막 위치로 복귀, 메뉴 순서(45-prefs-nav.js:62-79) |
| 화면 색 `#skin28` | 기본/다크/고대비 돌려 가며 바꾸기(46-paste-cells.js:309-311) |

### 2-3. 작업 도구 창 (`operationHome`, 46-paste-cells.js:66; 묶음 `tools28`, 46-paste-cells.js:324-331)
34개입니다. `t_tools`가 정확히 34개인지 확인합니다(tests/t_tools.js:16). 묶음은 [보통 | 고급]으로 나뉩니다.

| 묶음 | data-op | 화면 이름 | 실제 함수 | 비고 |
|---|---|---|---|---|
| 저장·백업 | backupMenu | 저장·백업 안내 및 실행 | `actions49('backupMenu')` 10-workfile-merge.js:17 | 작업 JSON·검증 ZIP·ZIP 시험 복원·복구 지점으로 다시 보냄(**중간 메뉴**) |
| | zip | 검증 ZIP 백업 | `package23` | |
| | trial | ZIP 시험 복원 | `package23(true)` | |
| | points | 복구 지점 | `points23` 05-store-helpers.js:81 | |
| | backup | 공간·백업 진단 | `storageCheck` 46-paste-cells.js:130 | 사본 생성·전체 JSON도 있음 |
| | changes | 이력 조회·복원 | `changes23`→`actions49('history')` | |
| | undo | 일괄 실행 취소 | `opRows('undo')` | 이력 창 안에도 같은 단추 |
| 여러 기기 합치기 | import | 작업 파일 병합 | `importWork` | |
| | compare | 충돌 전후 비교 | 목록 정리 `fconf` 거르기로 이동 | **화면 이동일 뿐** |
| | trash | 휴지통·삭제 충돌 | `opRows('trash')` | |
| | rounds | 병합 회차 및 복구 | `rounds29` 46-paste-cells.js:424 | 병합 직전 사본 복구 포함 |
| 〃 고급 | base | 전체 기준본 저장 | `bundleExport(true)` 46-paste-cells.js:115 | `M.base` 새로 발급 |
| | delta | 변경분 저장 | `bundleExport(false)` | 파일 형식 `slr-delta/1` |
| | excel | 분할 Excel | `excelParts(false)` 46-paste-cells.js:167 | |
| | stream | 분할 JSONL 저장 | `export29` 47-ooxml-writer.js:82 | 형식 `slr-stream/1` |
| | resume | 분할 파일 재개·정리 | 46-paste-cells.js:78 | |
| 검사 | health | 상태 진단 | `diagnose(false)` 46-paste-cells.js:156 | **설정 메뉴의 "상태 진단"과 다른 기능** |
| | final | 납품 전 검사 | `diagnose(true)` | 통과하면 납품용 Excel(`excelParts(true)`) |
| | qa | 이상·유사 제목 검사 | `anomalies27` | 목록 정리 "중복 후보·연도 이상"과 겹침 |
| | sample | 무작위 표본검수 | `sample27` 46-paste-cells.js:267 | 출력 > 보고서 > 표본 검수로 보냄 |
| | report | 조사 종합보고서 | `report27` 46-paste-cells.js:279 | |
| 〃 고급 | performance | 성능 진단 · 경량 조회 | `perf29` 47-ooxml-writer.js:74 | 개발자용 수치(ms, KB) |
| 현장 작업 관리 | zone | 구역·번호 배정 | `zones` 46-paste-cells.js:107 | 양식·서가 [입력자 배정]과 같은 `asg`를 씀 |
| | handoff | 인수인계 | `handoff` 46-paste-cells.js:163 | 텍스트 파일 |
| | again | 재조사 | `opRows('again')` | 메모에 **브라우저 `prompt()`**(46-paste-cells.js:96) |
| | insert | 중간 삽입 | `insertOne` 46-paste-cells.js:100 | |
| | drafts | 초안 관리 | `opRows('drafts')` | |
| | plan | 인력·일정 계산 | `plan27` 46-paste-cells.js:274 | 계산기(저장 안 함) |
| 설정 | projects | 프로젝트 전환 | `projects27` 46-paste-cells.js:261 | 시작 `#stArch`와 같은 보관함 |
| | rules | 기관별 검사 기준 | `policy27` | `M.policy27` |
| | dmerge | 부서 통합 | `deptMerge58` | |
| | lock | 모드 잠금 | 숨은 `data-p54=workQ` 단추를 만들어 누름(46-paste-cells.js:78) | 아래 2-7 "작업 설정" 창 전체가 열림 |
| | prefs | 화면 설정 | `#uxPrefs` 누름 | 입구 중복 |
| | dev | 작업자 설정 | `#chipDev` 누름 | 입구 중복 |

### 2-4. 즐겨찾기 줄 `#bar32` (그리기 47-ooxml-writer.js:162-183)
- 고를 수 있는 18가지 `choices32`(47-ooxml-writer.js:116): 서가 이동, 철 찾기, 대장 점검, 입력, 작업 현황, 배치도, 전체 JSON, 검증 ZIP, 초안, 변경분, 파일 병합, 충돌 검토, 분할 Excel, 상태 진단, 종합 보고서, 일괄 취소, 휴지통, 인수인계. 기본은 목록 조사 `find input move zip`, 대장 조사 `find check input zip`(47-ooxml-writer.js:127). 현장 모드는 `SAFE45`만(47-ooxml-writer.js:126)
- 조절 단추 `.ctl32`: `#simple32` 간편 작업(**CSS로 숨김**, 누르면 `light_…` 값을 저장하지만 읽는 곳이 없음, 47-ooxml-writer.js:173), `#edit32` 맞춤(즐겨찾기 5개, 왼손·오른손, 버튼 사용 통계, 47-ooxml-writer.js:184-196), `#safe321` 갱신(`refresh321`), `#end32` 마감 점검(`finish32`, 47-ooxml-writer.js:367)
- R17부터 시작 탭이나 [바로가기]를 눌렀을 때만 보임. 태블릿·현장 모드는 위 탭·메뉴와 겹치는 즐겨찾기를 뺌(47-ooxml-writer.js:171)
- [바로가기] 토글 `.tools13`와 [진단] `.diag13`는 모드 띠 안에 있음(57r-r13.js:15-21). `.diag13`는 PC·태블릿에서 CSS로 숨김(base.css:1042). **휴대폰에서는 보임 (화면 확인 필요)**

### 2-5. 휴대폰·현장 위 줄 `#mobile44` (shell.html:1074, 45-prefs-nav.js:26-56)
휴대폰이거나 현장 모드(`simple32`)이거나 대장 한 철씩(`field36`)일 때 보입니다. 태블릿 가로에서는 왼쪽 레일로 갑니다(57s-frame15.js).
- `#view44` "모바일 ▾" → 화면 설정(`#uxPrefs`). **화면 설정 입구가 하나 더 생김**
- `#task44` 점검 또는 입력, `#move44` 이동, `#find44` 찾기(→ `#gsBtn`), `#menu44` 메뉴

### 2-6. 메뉴 시트 `#sheet44` (45-prefs-nav.js:48)
- 즐겨찾기(`fav32`), 전체 메뉴(현장 모드에서 숨긴 탭은 빠짐)
- 작업 도구: `studio44` 도면 · 3D, `uxGoMap` 서고 배치도, `opOpen` 전체 도구(관리 모드만), `chipDev` 작업자 설정, `uxPrefs` 화면 설정, `edit32` 왼손·오른손, `skin28` 색상 전환, `end32` 마감 점검, `chipMode` 관리/현장 모드로(숨은 `#chipMode`를 누름), `safe321` 화면 갱신

### 2-7. 바로가기 줄 `#quick54`과 `data-p54` 동작
- 49-work-panel.js:12. 대장 조사는 한 손 모드, 그 밖에는 철 입력/점검 계속, 현황, 대장 정렬(대장), 이력·보고서(관리 모드), 작업 설정, 저장·복구. 휴대폰은 2개, 태블릿은 4개만 보이고 나머지는 [더보기]
- `data-p54` 동작 목록: `backup`(긴급 JSON), `retry`, `safety`(저장·복구 창, 00-core-state-bus.js:39), `extras`, `history`, `preview`(보고서 미리보기, 51-reports.js:20), `workQ`(작업 설정 창, 53-access-lock.js:74), `handQ`, `exitHandQ`
- **작업 설정 창 `workQ`**(53-access-lock.js:32-44)에는 세 가지가 함께 있습니다: ① 모드 잠금(PIN, 입력도 막기), ② 변경분 분할 ZIP 저장(`splitQ`), ③ **현장 사용성 평가**(측정 시작/종료, 평가 JSON 저장, 평가 기록 지우기)

### 2-8. 저장 실패 띠·배너
- `#recover54`(shell.html:1098): `data-p54=retry` 다시 저장, `data-p54=backup` 긴급 JSON
- `#banner`(12-header-banner.js:41-51): 휴대폰 미저장 경고 + `data-a=save`, 자동 저장 다시 연결, 번호 겹침 보기
- `#help321`: 안드로이드 `content://`로 열었을 때만 뜨는 안내

### 2-9. 현장 모드가 바꾸는 것
`uiMode()==='field'`(13-tabs.js:13). 정해진 값이 없으면 관리 모드입니다. 바뀌는 것은 다음과 같습니다.
- `FIELD_TABS` 밖의 탭 숨김(`fhide`, 13-tabs.js:25)
- `#opOpen` 숨김, 작업 도구의 hot 순서 바뀜(46-paste-cells.js:333-338)
- `#mobile44` 보임, 즐겨찾기는 `SAFE45`만
- 이력 창에서 일괄 되돌리기 숨김(10-workfile-merge.js:11), 관리자 보고서 막음(45-prefs-nav.js:176), 배치도 편집 막음(45-prefs-nav.js:141)
- 모드 잠금 PIN(13-tabs.js:17-23, 53-access-lock.js)
- 대장 한 철씩일 때 `field36`

### 2-10. 키보드
Ctrl+S 저장, Ctrl+K 찾기, Ctrl+F, Ctrl+P, Ctrl+Z(방금 저장한 철 되돌리기), Alt+1~8, Ctrl+PgUp/PgDn, F1(18-global-search.js:103-125). 입력 탭에서는 Alt+↓·Alt+V·Alt+X·Alt+B·Alt+N·F2·Esc. 그리고 **목록에 없는** Alt+T·F4(위치)·F6(실물 대조)·Ctrl+Enter도 있습니다(46-paste-cells.js:286). F5·Ctrl+R은 안드로이드에서 `refresh321`로 바꿔 씁니다(47-ooxml-writer.js:156-161).

---

## 3. 겹치는 기능 (같은 일을 3곳 넘게, 또는 두 기능이 거의 같은 일)

### 3-1. 작업 파일(JSON) 저장: 12곳 이상
| 입구 | 근거 |
|---|---|
| 머리줄 `#saveSt` 단추 | 12-header-banner.js:21 |
| Ctrl+S | 18-global-search.js:120 |
| 작업 현황 `#hSave` | 44-boot.js:95, 138 |
| 시작 `#stSave` | 20-start.js:85, 112 |
| 시작 오늘 할 일 "지금 저장" | 20-start.js:39 |
| 휴대폰 배너 `data-a=save` | 12-header-banner.js:46 |
| 즐겨찾기 `save` "전체 JSON" | 47-ooxml-writer.js:180 |
| 마감 점검 "전체 JSON" | 47-ooxml-writer.js:375 |
| 공간·백업 진단 "전체 JSON" | 46-paste-cells.js:133 |
| 저장·백업 안내 "작업 JSON" | 10-workfile-merge.js:18 |
| 두 창 경고 "작업 파일로 내보내기" | 44-boot.js:43 |
| 저장·복구 "현재 작업 JSON", `#recover54` "긴급 JSON" → `RecoveryP.backup` | 00-core-state-bus.js:31-33 |

**결함 의심(코드로 확인):** `RecoveryP.backup`은 내용이 같은 작업 파일을 `작업보관_…json` 이름으로 내려받습니다. 하지만 `M.lastExport`와 `dirtyAtExport`를 고치지 않습니다(`exportJson49`와 다름, 10-workfile-merge.js:23). 그래서 이 단추로 저장해도 머리줄은 계속 "저장 안 함 · N건"으로 남습니다. 합칠 때는 `saveWork()` 하나로 모으기를 권합니다.

### 3-2. 백업·복구 지점(같은 `snapIndex` 저장소): 5곳
- 작업 도구 `points` 복구 지점(05-store-helpers.js:81)
- 바로가기 `safety` 저장·복구 → 복원 지점 만들기 + 목록(00-core-state-bus.js:39-48)
- 시작 `#stSnapD` 자동 사본(되돌리기)(20-start.js:93, `paintSnaps`)
- 공간·백업 진단 "사본 생성"(46-paste-cells.js:133)
- 병합 회차 및 복구 "병합 직전으로 전체 복구"(46-paste-cells.js:424-430)
- 이름도 다릅니다: 복구 지점 / 복원 지점 / 자동 사본 / 사본 / 병합 직전

### 3-3. 이력·되돌리기: 입구 13곳
- 이력 창(`actions49('history')`, 10-workfile-merge.js:10-14). 다음 곳에서 엽니다: 작업 현황 `#allHistory49`, 바로가기 `history`, 작업 도구 `changes`, 입력 `#uxPast`(철 번호가 있으면 바로 철 이력)
- 철 이력 바로 열기: 작업 현황 `#hLog`(44-boot.js:139)
- 일괄 되돌리기: 작업 도구 `undo`, 즐겨찾기 `undo`, 이력 창 안 단추(`UndoP.compare`, 50-undo.js)
- 알림의 되돌리기(묶음 취소, 부서 통합 `undo58`, `undoNew`), Ctrl+Z, 도면 실행 취소, 휴지통 복원
- R4에서 "이력 창 하나"로 모았지만, 그 창으로 가는 입구는 여전히 4곳입니다. 철 이력 입구도 2곳(`#hLog`와 `#uxPast`)입니다

### 3-4. 진단·검사: 9가지
| 이름 | 실제로 하는 일 | 입구 |
|---|---|---|
| 상태 진단(기기 진단 · R13) | 화면·저장소·초안·예외 기록 | 설정 메뉴 `.diag16`(57t-frame16.js:17), 모드 띠 `.diag13`(휴대폰) |
| 상태 진단(조사 상태 진단) | 미점검·충돌·미마감 등 `auditData` | 작업 도구 `health`, 즐겨찾기 `health`, 마감 점검 "전체 진단" |
| 납품 전 검사 | 같은 `auditData` + 납품용 Excel | 작업 도구 `final` |
| 공간·백업 진단 | 저장 용량, 사본 수 | 작업 도구 `backup` |
| 성능 진단 · 경량 조회 | ms·KB 측정, 경량 모드 | 작업 도구 `performance` |
| 이상·유사 제목 검사 | `anomalies27` | 작업 도구 `qa` |
| 마감 점검 | `audit37` 9칸 요약 | 즐겨찾기 `#end32`, 메뉴 시트, `#save36` |
| 처리할 일 | `board46` | 작업 현황 |
| 목록 정리 거르기 20개 | `checks()` 표시 | 목록 정리 |

**"상태 진단"이라는 같은 이름이 서로 다른 두 창에 붙어 있습니다.** 시연 때 헷갈릴 수 있는 곳 1순위입니다.

### 3-5. 보고서: 5종 + 현황판 4곳
| 보고서 | 내용 | 입구 |
|---|---|---|
| 보고서 미리보기(ReportsP) | 작업 요약 / 서가별 현황 / 확인 필요 / 작업자별 실적, 인쇄·PDF | 출력 `#rep48` 맨 위 단추, 바로가기 `preview`(51-reports.js) |
| 관리자 결과보고서(`uxReport`) | Excel 4시트: 조사 요약·서가별 현황·작업자별 실적·예외 목록 | 작업 현황 `#uxReport`, 출력 `#rep48a`, 미리보기 안 `#excel54`(45-prefs-nav.js:175) |
| 조사 종합보고서(`report27`) | Excel 6시트: 개요·서가 현황·작업자 실적·납품 검사·품질 후보·실물 위치 | 작업 도구 `report`, 출력 `#rep48b`, 미리보기 안 `#full54`, 즐겨찾기 `report`(46-paste-cells.js:279) |
| 일일 작업 보고 | 고른 날, 입력자별 | 출력 `#rpPrint` `#rpXlsx` |
| 인수인계 | 텍스트 | 작업 도구 `handoff`, 즐겨찾기 |

처음 세 가지는 "요약·서가별·작업자별"이 똑같이 들어 있습니다. 차이는 형식(인쇄 vs Excel)과 덧붙는 시트(예외 / 납품 검사·품질·위치)뿐입니다.

진행 현황도 4곳에서 따로 셉니다: 시작 KPI·단계, 작업 현황 현황판, **출력 > 그 밖의 출력 > 진행 현황 `#progress`**(29-output.js:160-165), 보고서 미리보기 "작업 요약".

### 3-6. 대장 점검 결과 출력: 4가지
- `ledXlsx` 점검 결과 엑셀: 대장 탭 `#ckXlsx`와 출력 `#outLedX` 두 곳에서 같은 함수(34-ledger-check.js:304, 29-output.js:158)
- `ledCsv`(출력 `#outLedCsv`)
- `fastLedger32` "점검표 Excel": 마감 점검 안에만 있음. **열 구성이 `ledXlsx`와 다른 별도 19열 표**입니다(47-ooxml-writer.js:405-417)
- 대장 정렬 엑셀/CSV(`renderSort44`)
- 보고서 근거에서 말한 "점검 결과 3곳 → 1곳"은 아직 안 됐습니다

### 3-7. 목록 전체 내보내기: 비슷한 표 3가지
- 출력 `#outWork` 전체 작업목록(25열 이상, 29-output.js:93)
- 작업 도구 `excel` 분할 Excel(16열, 시트당 행 수, 46-paste-cells.js:167)
- 납품 전 검사 통과 시 "납품용 기본 목록"(같은 `excelParts(true)`)
- 분할 Excel은 큰 자료를 시트로 나누는 것만 다릅니다. 앱의 엑셀 작성기가 이미 5천 행이 넘으면 자체 작성기로 나눠 씁니다(`excel30`). 그래서 분할 Excel은 `#outWork`에 "시트 나누기" 선택을 하나 더하는 것으로 바꿀 수 있습니다

### 3-8. 여러 기기 전송 형식: 6가지
작업 JSON(`slr-work/1`), 검증 ZIP, 전체 기준본(JSON + `M.base`), 변경분 JSON(`slr-delta/1`), **변경분 ZIP(`splitQ`, 56-delta-export.js:2, 입구는 작업 설정 창)**, 분할 JSONL(`slr-stream/1`). 그리고 공유 폴더 합치기, 자동 저장 파일, Tauri 자동 백업도 있습니다. 변경분 ZIP만 작업 도구가 아니라 "작업 설정" 창 안에 있습니다. 다른 변경분 도구와 떨어져 있습니다.

### 3-9. 입력 방식: 10가지
| 방식 | 입구 | 근거 | 겹침 |
|---|---|---|---|
| 일반 입력 | 입력 탭 | 23-input.js | |
| **집중 입력**(`ux.focus` → `.focusWork`) | `#uxFocus` | 45-prefs-nav.js:80 | 아래 연속 입력 화면과 **CSS가 같음**(shell.html:853-855: `#t-input.focusWork .iwrap,#t-input.fast27 .iwrap{display:block!important}`). 두 모드 모두 목록·옆 칸을 숨기고 입력칸을 가운데로 넓힘(shell.html:55-56, 113) |
| **연속 입력 화면**(`M.cur.p27.fast` → `.fast27`) | `#pin27` 창 안 체크 | 46-paste-cells.js:203-206 | 위와 같음. 저장 위치만 다름(ux=기기 localStorage, p27=조사 메타) |
| 한 손 조작 dock(`hand27`) | `#pin27` 창 안 | 46-paste-cells.js:194-203 | 즐겨찾기 맞춤의 "왼손·오른손"(`prefs32.hand`, 대장 [있음] 위치)과 이름이 비슷하지만 다른 설정 |
| 한 손 모드(`handQ`) | 바로가기(대장 조사만) | 53-access-lock.js:80 | 대장 쪽만 닿음. 아래 4-1 |
| 한 줄 입력 | `#line9t` | 57-entry9.js:114, 134 | |
| **여러 철 한 번에**(연도 범위 × 해마다 권 수) | `#batch9` | 57-entry9.js:137 | 첫 해=끝 해이면 아래 묶음 등록과 같음 |
| **묶음 등록**(같은 제목 n권) | `#series` | 44-boot.js:184-203 | 위에 포함됨. 차이는 "첫 권/전체 권수"로 3/5부터 시작하는 것 정도 |
| 입력 묶음(값 묶음 저장) | `#tpl9b`, 칩 `#tpl9` | 57-entry9.js:93-112 | |
| 다음 해 / 다음 권 | `#qYear` `#qVol` | shell.html:1287-1288 | |

### 3-10. 배치도·도면: 입구 10곳, 데이터 2벌
- 2D 배치도 `M.map`(작업 파일에 포함)을 **편집하는 화면이 둘**입니다:
  - 대장 점검 > 서고 배치도 `renderMap`(40-stack-map.js:912)
  - 작업 현황 > 서고 배치도 `uxMapDraw`(45-prefs-nav.js:133. 안내문에 "대장 점검 배치도와 공유합니다"라고 적혀 있음)
- 3D 도면 `studio38`(기기 localStorage)
- 서가 이동 `#map34`(고르기용 지도)
- 입구: 서가 도면 탭, 입력 `#uxGoMap`(→ 작업 현황), 즐겨찾기 `map`, 메뉴 시트 `studio44`·`uxGoMap`, 이동 `#map34`·`#plan38`, 대장 보기 "서고 배치도", 그 안 `#floorEdit38`, 바로가기 `draw` 바인딩
- 서가 고르기 화면도 따로 있습니다: 입력 `#shPick` 서가 판, `#uxSide` 서가 탐색, 시작 `#stMap`, 작업 현황 `#hTiles`, 양식·서가 `#shNow`

### 3-11. 화면 보기 설정: 6가지가 3곳에 흩어짐
| 설정 | 위치 | 저장 |
|---|---|---|
| 화면 색 기본/다크/고대비 `skin28` | 설정 메뉴, 메뉴 시트 | `slr-skin28` |
| 큰 글자·고대비 `#stHc` | **시작 > 이 기기·조사 접힘** | `hcSet`(19-design-prefs.js:34) |
| 대형 터치 모드 `ux.big` | 화면 설정 | `slr-ux21` |
| 저자극 색상 `ux.calm` | 화면 설정 | `slr-ux21` |
| 표 줄 높이 | 목록 정리 `#tdDens` | 19-design-prefs.js:29-30 |
| 메뉴 순서 바꾸기 | 화면 설정 접힘 | `ux.order` |

"고대비"가 두 곳에 있고 서로 다른 장치(`data-skin=high`와 `html.hc`)로 동작합니다. CSS 규칙은 고대비 스킨 50개, hc 12개입니다.

### 3-12. 화면 설정 입구: 5곳
`#uxPrefs`(설정 메뉴), `#view44`(휴대폰 "모바일 ▾"), 작업 도구 `prefs`, 메뉴 시트 `uxPrefs`, 머리줄(휴대폰). 작업자 설정도 `#chipDev`, 작업 도구 `dev`, 메뉴 시트 `chipDev`, 시작 `#stSetD`로 4곳입니다.

### 3-13. 보관한 조사: 2곳
작업 도구 `projects` 프로젝트 전환(46-paste-cells.js:261)과 시작 `#stArch` + `#stArchGo`(20-start.js:105-106)는 같은 `archIndex`입니다. 이름도 "프로젝트"와 "조사"로 다릅니다.

### 3-14. 이름 정규화: 3벌
| 기능 | 저장 | 화면 |
|---|---|---|
| 이름 정리(`nmDict`) | `M.alias.dept/task`(작업 파일) | 목록 정리 > 이름 정리 거르기 |
| 부서 통합(`deptMerge58`) | `M.alias.dept[옛]={to,t,m:1,d}`(작업 파일) | 작업 도구 > 설정 > 부서 통합 |
| 사전 편집·동의어 추천(`dict52`, TermsP) | **localStorage** `vocab52:…` 또는 `vocab54:org:…`(36-check-helpers.js:107-112, 48-terms.js:4) | 대장 점검 > 대장 정렬 |
앞 둘은 같은 저장 칸을 씁니다. 세 번째는 기기에만 있어서 다른 PC로 퍼지지 않습니다.

### 3-15. 갱신·마감 점검 단추 중복
- 갱신: `#safe321`(즐겨찾기), 메뉴 시트 `safe321`, `#refresh36`(대장 한 철씩), `#hRefresh`(현황)
- 마감 점검: `#end32`, 메뉴 시트 `end32`, `#save36`

---

## 4. 필요 없어 보이는 것

### 4-1. 죽은 코드(화면에서 닿지 않거나 눌러도 효과 없음)
| 항목 | 근거 | 판단 |
|---|---|---|
| `#simple32` 간편 작업 | base.css:671에서 숨김. 누르면 `set32({light_…})`(47-ooxml-writer.js:173)인데 `light_`를 읽는 코드가 없음(grep 1건뿐). `light32()`는 `uiMode()`만 봄(47-ooxml-writer.js:128) | 단추 만드는 코드 삭제. `body.simple32` 클래스는 CSS 32곳에서 "현장 모드" 뜻으로 쓰므로 **클래스는 남김** |
| `#focus36` 집중 모드 | base.css:671에서 숨김. `prefs32.focus36`은 단추 글자 말고는 읽는 곳 없음(41-moves.js:309-311) | 삭제. 같은 줄의 `#refresh36` `#save36`은 즐겨찾기 갱신·마감 점검과 겹침 |
| `#chipMode` | base.css:671에서 숨김. 메뉴 시트가 숨은 단추를 `click()`으로 부름(45-prefs-nav.js:48, 55) | 메뉴 시트가 `setLayer45()`를 바로 부르게 바꾸고 칩 삭제 |
| 목록 조사의 [한 손 연속 입력] 창(`handQ` else 갈래) | 단추는 `led`일 때만 만들어지는데(49-work-panel.js:12), `LG()`가 있으면 대장 갈래로 감(53-access-lock.js:81-84). 그래서 입력 갈래(53-access-lock.js:86-98)는 닿지 않음 | 삭제(시험 0건. `t_ux8`은 "목록 조사에 한 손 모드 없음"만 확인) |
| `.diag13` [진단](모드 띠) | PC·태블릿은 CSS로 숨김(base.css:1042). 휴대폰만 남음 | 설정 메뉴의 상태 진단과 같은 함수. 휴대폰에서도 빼고 메뉴 시트에 넣으면 됨 |
| `#uxFocus` "숨김" | README 12-15e에는 "CSS로 숨김"이라고 되어 있지만, shell.html:852 `#t-input #uxFocus{display:inline-flex!important}`가 이겨서 **입력 탭에서는 보임** | 문서가 사실과 다름. 3-9의 합치기 대상 |
| `window.__slr` 디버그 꾸러미 | 46-paste-cells.js:185. 함수 60여 개를 전역에 노출. 시험이 실제로 쓰는 것은 `I, M, workText, ver, tdRows, importWork`뿐 | 꾸러미는 남기고(시험이 씀) 나머지는 줄여도 됨. 화면 영향 없음, 우선순위 낮음 |

### 4-2. 개발·연구용 도구가 사용자 화면에 있음
| 항목 | 입구 | 근거 | 권고 |
|---|---|---|---|
| 현장 사용성 평가(측정 시작·평가 JSON·지우기) | 작업 설정 창(바로가기 [작업 설정], 작업 도구 [모드 잠금]) | 53-access-lock.js:44, 64-72 | 시연판에서는 숨김. 사용성 연구 때만 `?research=1` 같은 숨은 스위치로 |
| 버튼 사용 통계(누른 횟수 기록·초기화) | 즐겨찾기 [맞춤] 접힘 | 47-ooxml-writer.js:186, 197-203 | 기록은 남기더라도 화면에서는 숨김(UI/UX 보고서가 "통계로 검증"을 권했으므로 수집은 유지 가능) |
| 성능 진단 · 경량 조회 | 작업 도구 > 검사 > 고급 | 47-ooxml-writer.js:74-81 | 고급 안에 있으니 그대로 두되 이름을 "큰 자료 빠른 보기"로. ms 수치 숨김 |
| 기기 진단 · R13 | 설정 메뉴 "상태 진단" | 57r-r13.js:9-14(제목에 판 번호 "R13"이 그대로 있음) | 이름을 "기기 점검"으로 바꾸고 제목에서 R13 빼기 |
| 감사 이력 저장 | 작업 설정 | 53-access-lock.js:39 | 관리 모드에서만 |

### 4-3. 거의 아무도 바꾸지 않을 설정
- 메뉴 순서 바꾸기(`ux.order`): 이미 접힘. 그대로 둠
- 저자극 색상, 대형 터치 모드: 고대비·큰 글자와 하나로 "보기 쉽게" 설정 하나로 합칠 후보
- 사전 범위(조사별 / 기관 공용 `#org54`): 관리자만 씀
- 인력·일정 계산(`plan27`): 저장하지 않는 계산기. 출력 > 보고서나 현황판 끝으로 옮기거나 삭제 후보
- 중간 삽입(`insertOne`): 번호 두 개를 손으로 치는 창. 목록 정리 표에서 끌어 옮기는 방식이 없어서 남아 있음. 사용 빈도를 확인한 뒤 결정

### 4-4. 다른 화면과 겹치는 화면
- 출력 > 진행 현황 `#progress`: 작업 현황과 같은 숫자(철·확정·상자·끝낸 서가, 오늘 입력자별, 서가별 막대). 삭제하고 작업 현황 링크로
- 작업 현황 > 서고 배치도(`uxMapDraw`): 대장 점검 > 서고 배치도와 같은 데이터를 편집. 하나는 "보기 전용 + 편집하러 가기"로
- 서가 이동 [고급 · 상자](옛 화면 `renderClassic33`): 간편 이동이 새 화면이고 옛 화면은 상자 단위 이동 때문에 남아 있음. 상자 이동만 새 화면 안 단추로 옮기면 옛 화면을 걷을 수 있음. **다만 `M.boxes`, `it.to/mvd` 형식을 그대로 써야 함**

### 4-5. 옛 기능·옛 문구(주석의 옛/이전/R숫자)
- `#legacy49` 이전 붙임번호 구분하기: 옛 자료가 있을 때만 보이는 이전용 도구 → **유지**(자료 이전)
- `MIGS` 1→2(14-data-format.js): **유지**(형식 변환)
- `apphelp` "휴대폰 점검 화면과 무엇이 다른가요?"(shell.html:1133-1140): 별도 휴대폰 앱(서가전수조사.html, 주소방식/점검자웹)과 나눠 쓰던 때의 문구입니다. "이 앱은 **대장이 없을 때**"라고 말하는데, 이 단락은 **대장 점검 조사일 때만** 보입니다(20-start.js:114). 시연 화면에서 바로 모순이 보입니다. 삭제하거나 고쳐 써야 합니다
- 머리줄 제목 "서가 목록 작성"(shell.html:1077)과 파일 이름 "서가전수조사 프로그램": 앱 이름이 여러 개(UI/UX 보고서의 용어표 항목이 아직 안 됨)
- `OFF_LAUNCHER`(12-header-banner.js:38) 바로가기 경고와 Tauri `DESK`: 설치판(`/home/user/mat/desktop/src-tauri`)이 있으므로 **유지**
- 단축키 도움말의 "다른 곳"(18-global-search.js:110). 지금 용어는 "위치다름". 그리고 Alt+T·F4·F6·Ctrl+Enter가 목록에 없음
- 재조사 메모 `prompt()`(46-paste-cells.js:96): R5에서 `confirm()`을 모두 `ask61()`로 바꿨는데 `prompt()` 한 곳이 남음. 태블릿에서 브라우저 기본 창이 뜸

---

## 5. 정리 후보별 판정

판정 기호: **삭제** / **설정 안으로**(또는 고급 접힘) / **합치기 → X** / **유지**
가치: 현장=현장 작업자, 관리=관리자(PC)

### 5-1. 화면 단추·모드
| 후보 | 현장 가치 | 관리 가치 | 지울 때 위험(자료·시험) | 판정 |
|---|---|---|---|---|
| `#simple32` 간편 작업 단추 | 없음(숨김) | 없음 | 자료 없음. `t_layer`·`t_csv`·`t_sort`는 `body.simple32` **클래스**를 봄(단추가 아님) | **삭제**(단추만, 클래스 유지) |
| `#focus36` 집중 모드 + `prefs32.focus36` | 없음 | 없음 | `prefs32`의 한 칸, 기기 localStorage. `t_layer`는 "안 보임"만 확인 | **삭제** |
| `#refresh36` `#save36` | 낮음(같은 단추가 즐겨찾기에) | — | 시험 0건 | **합치기 → 즐겨찾기 갱신·마감 점검**. 다만 대장 한 철씩 화면에서 `#bar32`가 보이는지 먼저 확인(화면 확인 필요) |
| `#chipMode` | 없음 | 없음 | `t_layer` "안 보임" 확인 | **삭제**, 메뉴 시트는 `setLayer45` 직접 호출 |
| `.diag13` 모드 띠 [진단] | 낮음 | 낮음 | 시험 0건 | **삭제**(설정 메뉴·메뉴 시트로) |
| 목록 조사 [한 손 연속 입력] 갈래 | 없음(닿지 않음) | — | 시험 0건 | **삭제** |
| 집중 입력 `#uxFocus` ↔ 연속 입력 화면 `fast27` | 중간 | 낮음 | `ux.focus`(기기)와 `M.cur.p27.fast`(조사 메타). 시험: `t_layer`가 `uxFocus` "안 보임"을 봄(대장 점검 탭이 기준이라 영향 적음) | **합치기 → 집중 입력 하나**. `p27.fast`는 읽기만 해서 `ux.focus`로 옮김(옛 값이 있으면 켜진 것으로 봄) |
| 묶음 등록 `#series` ↔ 여러 철 한 번에 `#batch9` | 중간 | — | 자료 형식은 같음(`batch` 묶음 id). 시험: `#series` 0건, `#batch9`는 `t_entry10`·`t_kb14` | **합치기 → 여러 철 한 번에**(첫 권 번호 칸 하나를 더함). `#series` 단추 삭제 |
| 한 손 조작 dock `hand27` ↔ 왼손·오른손 `prefs32.hand` | 중간 | — | 다른 저장 칸 2개(`M.cur.p27.hand`, `prefs32.hand`) | **합치기 → "손 방향" 설정 하나**(화면 설정 안). 옛 값 둘 다 읽기 |
| 입력 묶음, 한 줄 입력, 서가 검토 | 중간~높음 | 중간 | `t_entry10` | **유지**(`#more9` 접힘 안이라 이미 가벼움) |
| 실물 대조 `#cmp27`(F6) | 낮음 | 중간 | 자료 안 바꿈. 시험 0건 | **설정 안으로**: 입력 설정 줄에서 빼고 `#inputTools13` 도구 안으로 |
| 위치 `#route27`(면·칸) | 중간 | — | `M.cur.p27.side/level`, 철의 `place27` | **유지** |

### 5-2. 작업 도구(34개 → 약 22개 목표. `t_tools` 34개 확인과 README 표를 같이 고쳐야 함)
| 후보 | 현장 | 관리 | 위험 | 판정 |
|---|---|---|---|---|
| `backupMenu` 저장·백업 안내 | 낮음 | 낮음 | 다른 도구로 보내기만 함 | **삭제**(같은 묶음에 zip·trial·points가 바로 있음) |
| `prefs` 화면 설정, `dev` 작업자 설정 | — | 낮음 | 단추를 누르는 연결뿐 | **삭제**(머리줄에 있음). 휴대폰은 메뉴 시트에 있음 |
| `compare` 충돌 전후 비교 | — | 중간 | 목록 정리 `fconf`로 화면 이동만 | **유지하되 이름을 "같은 칸 충돌 보기"로**(목록 정리 거르기 이름과 같게) |
| `projects` 프로젝트 전환 | — | 중간 | 시작 `#stArch`와 같은 저장소 | **합치기 → 시작 화면 "보관한 조사"**, 도구 항목은 그쪽으로 가는 링크 |
| `health` / `final` | — | 높음 | `t_tools`가 `health`를 누름 | **합치기 → "조사 검사" 하나**(창 안에서 "납품용 Excel"은 통과했을 때만). 마감 점검 "전체 진단"도 같은 창 |
| `qa` 이상·유사 제목 | — | 중간 | 자료 안 바꿈 | **합치기 → 목록 정리 "중복 후보"**(같은 서가·연도·부서 비교를 거르기 하나로). 도구 항목은 링크로 |
| `backup` 공간·백업 진단 | — | 중간 | 자료 안 바꿈 | **합치기 → 복구 지점 창**(용량 한 줄과 사본 목록을 한 창에) |
| `points` / 바로가기 `safety` / 시작 `#stSnapD` | 낮음 | 높음 | 같은 `snapIndex`, 지우면 안 되는 복원 기능 | **합치기 → "복구 지점" 창 하나**. 시작·바로가기에서는 그 창을 엶 |
| `performance` 성능 진단 | — | 낮음 | `lite29` 경량 모드 진입로이므로 기능은 남겨야 함 | **설정 안으로**(이미 고급). 이름에서 "진단" 빼기 |
| `base` `delta` `stream` `resume` `excel` | — | 낮음(여러 기기 + 5만 철 규모일 때만) | **높음**: `slr-delta/1`·`slr-stream/1`·`rounds29`를 읽는 병합 코드(10-workfile-merge.js, 47-ooxml-writer.js:95-112)는 **반드시 유지**. 쓰는 단추만 접음 | **설정 안으로**: 이미 고급. `excel`은 **합치기 → 전체 작업목록(`#outWork`)의 "시트 나누기"**. 변경분 ZIP(`splitQ`)은 작업 설정 창에서 **이 고급 묶음으로 옮기기** |
| `plan` 인력·일정 계산 | — | 낮음 | 저장 없음 | **삭제** 또는 작업 현황 "완료 예상일" 옆 링크로(이미 `hEta`가 있음) |
| `insert` 중간 삽입 | 낮음 | 낮음 | `pos` 칸만 바꿈 | **유지**(대체 수단이 없음). 쓰임을 보고 판단 |
| `handoff` 인수인계 | 중간 | 중간 | 텍스트 파일만 | **합치기 → 보고서**(일일 작업 보고 옆) |
| `sample` 무작위 표본검수 | — | 중간 | `M.au`(작업 파일). 출력 표본 검수와 같은 자료 | **삭제(도구 항목만)**. 출력 > 보고서 > 표본 검수 하나로 |
| `report` 조사 종합보고서 | — | 높음 | `t_xlsx`가 `opRun('report')`를 부름 | 5-3 참고 |
| `lock` 모드 잠금 | — | 높음 | `t_lock`이 `data-op=lock`을 누름 | **유지**. 다만 작업 설정 창에서 사용성 평가·변경분 ZIP을 떼어 "모드 잠금" 창만 남김 |
| `rules`, `dmerge`, `zone`, `again`, `drafts`, `trash`, `undo`, `rounds`, `import`, `zip`, `trial`, `changes` | 섞임 | 높음 | 자료를 고치거나 복구함 | **유지**. `again`의 `prompt()`는 `modal`로 바꿈 |

### 5-3. 출력·보고서
| 후보 | 현장 | 관리 | 위험 | 판정 |
|---|---|---|---|---|
| 보고서 미리보기 / 관리자 결과보고서 / 조사 종합보고서 | — | 높음(하나만 있으면 됨) | `t_outcards`(`#rep48`), `t_xlsx`(`report27`), base.js `card()`. 저장 자료 없음 | **합치기 → "결과보고서" 하나**: 미리보기 창(인쇄/PDF)에 [Excel 저장] 하나. Excel은 report27의 6시트 + uxReport의 "예외 목록" 시트. 작업 현황 `#uxReport`는 이 창을 엶 |
| 진행 현황 `#progress` | 낮음 | 낮음 | 시험 0건 | **삭제**(작업 현황과 같음) |
| `fastLedger32` 점검표 Excel(마감 점검) | — | 중간 | 큰 대장용 빠른 작성기 | **합치기 → `ledXlsx`**(크면 자동으로 `excel30`). 열이 다른 표 두 가지를 두지 않음 |
| `#ckXlsx`(대장 탭) ↔ `#outLedX`(출력) | 중간 | 높음 | 같은 함수 | **유지**: 대장 탭 단추는 출력 카드 링크로 바꾸는 것만 검토(UI/UX 보고서 권고). 급하지 않음 |
| `#outLedger` 2차 대조용 대장 | — | 중간 | 시험 12개가 참조(대장 조사 준비에 씀) | **유지** |
| `#ckPackPrint` ↔ 출력 보존상자표지 | 중간 | 중간 | 같은 `coverPages/listPages`, 범위만 다름(포장 박스 vs 보존상자) | **유지**(현장에서 바로 찍는 단추) |

### 5-4. 화면·데이터 이중 구조(저장 형식 주의)
| 후보 | 위험 | 판정 |
|---|---|---|
| 2D 배치도 편집기 2개(`uxMapDraw`·`renderMap`) | 같은 `M.map`. 형식 그대로 | **합치기 → 대장 점검 > 서고 배치도**(편집). 작업 현황은 보기 전용 + [배치도 편집]. `#uxGoMap`·즐겨찾기 `map`·메뉴 시트 `uxGoMap`은 그쪽으로. 시험: `t_map`은 시작 `#stMap`만 봄 |
| 3D 도면(기기 localStorage) ↔ 2D 배치도(작업 파일) | **높음**: 3D 초안은 다른 PC로 안 퍼짐. 지우면 기기 안 초안을 잃음 | **유지**. 다만 시연에서 "도면은 이 기기에만 저장됩니다"를 분명히 알리고, 다음 판에서 `M.map`으로 옮길지 결정(이전 코드 필요, `VER` 올림) |
| 이름 사전 3벌 | **높음**: `M.alias`(작업 파일)와 `vocab52/54`(localStorage) | **이번에는 유지**. 다음 판에서 `dict52` 규칙을 `M.alias`에 넣는 이전 작업(읽기 → 합치기 → `VER` 올림)을 계획 |
| 서가 이동 옛 화면(`renderClassic33`) | `M.boxes`, `it.to/mvd/mvFrom`은 두 화면이 함께 씀 | **설정 안으로**(이미 [고급 · 상자]). 상자 이동을 새 화면에 넣은 뒤 삭제 검토 |
| 대장 점검 보기 "자리 찾기·짝 찾기·지난 점검과 비교" | `cmp:조사번호`는 기기 kv에만 있음. 자료를 바꾸지 않는 제안 화면 | **유지**(대장 조사 마감에 쓸모가 큼). 현장 모드에서는 이 보기 단추를 숨기는 것만 검토 |

### 5-5. 설정·문구
| 후보 | 판정 |
|---|---|
| 큰 글자·고대비 `#stHc`(시작 화면 깊숙이) ↔ 화면 색 고대비 | **합치기 → 화면 설정 "보기 쉽게"**(고대비·큰 글자·대형 터치·저자극을 한 묶음). 옛 키(`hcGet`, `slr-skin28`, `ux.big`, `ux.calm`) 모두 읽기 |
| 표 줄 높이 `#tdDens` | **유지**(그 표 바로 위에 있어야 맞음) |
| 현장 사용성 평가, 버튼 사용 통계 | **설정 안으로**(숨은 연구 스위치) |
| "상태 진단" 이름 두 개 | 설정 메뉴 쪽은 **"기기 점검"**, 작업 도구 쪽은 **"조사 검사"**로 이름 바꾸기 |
| 시작 `apphelp` 옛 2-앱 도움말 | **삭제**(또는 "휴대폰 점검용 대장 만들기 → [출력] 2차 대조용 대장"으로 한 줄) |
| 재조사 메모 `prompt()` | **고치기**(`modal` 입력칸) |
| 단축키 도움말 | 입력 설정의 Alt+T·F4·F6·Ctrl+Enter 넣기, "다른 곳" → "위치다름" |
| `RecoveryP.backup`(작업보관_ 이름, 저장 표시 안 바뀜) | **합치기 → `saveWork()`**(긴급 JSON은 저장 실패 때 쓰는 것이므로 `lastExport` 갱신 조건만 같게) |

---

## 6. 지우기 전에 고칠 시험·문서

| 바꿈 | 고칠 곳 |
|---|---|
| 작업 도구 수가 34에서 바뀜 | `tests/t_tools.js:16`(`r.all!==34`), README 4절 t_tools 설명, README 1절 "작업 도구(12-15g)" 줄 |
| `#rep48a/#rep48b` 합침 | `tests/t_outcards.js`, `tests/t_xlsx.js`, `tests/base.js`의 `card()` |
| `#chipMode` `#simple32` `#focus36` 삭제 | `tests/t_layer.js:17`의 `old:[…]` 목록(없는 id는 걸리지 않으므로 그대로 둬도 통과) |
| 출력 `#progress` 삭제 | 시험 0건. `t_monkey`는 보이는 단추만 누르므로 영향 없음 |
| `handQ` 입력 갈래 삭제 | `tests/t_ux8.js:10`은 "목록 조사에 한 손 모드 없음"만 봄 → 통과 |
| `excel`→`#outWork` 합침 | `tests/t_out.js`, `t_tidy.js`, `t_xlsx.js`가 `#outWork`를 씀(열 구성을 바꾸면 기대값 확인) |
| 저장 자료 칸을 옮기는 변경(`p27.fast`→`ux.focus`, `hand27`·`prefs32.hand`, `hc`→스킨) | 기기 localStorage나 `M.cur`(작업 파일 밖)라서 `VER`를 올릴 필요는 없음. 옛 값 읽기는 필요 |
| 이름 사전 통합, 3D 도면을 작업 파일로 | **`VER` 올림**(README 3절 19번). `MIGS`나 열 때 옮기는 코드, 옛 판과 왕복 시험(`t_roundtrip`) |

---

## 7. 이번에 확인하지 못한 것
- 실제 화면에서 보이는지: `.diag13`(휴대폰), `#uxFocus`(태블릿 가로·세로), 대장 한 철씩에서 `#bar32`가 보이는지. 시험 묶음이 끝난 뒤 `t_audit`으로 확인을 권합니다.
- 버튼을 실제로 얼마나 누르는지: 앱이 `count32`로 기기마다 모으고 있습니다. 현장 기기의 `…:count32` 값을 받아 보면 5-2 판정(특히 `insert`, `plan`, `handoff`, 대장 보조 보기)을 숫자로 확정할 수 있습니다.
- 휴대폰 별도 프로그램(서가전수조사.html)이 아직 쓰이는지: `#outLedger`와 `apphelp`를 정리할 범위가 여기에 달려 있습니다.
