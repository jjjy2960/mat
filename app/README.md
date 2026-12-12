# 서가목록작성.html 원본 조각

`src/서가목록작성.html`(현장에 주는 한 파일)은 **여기 조각을 합쳐 만든 결과물**입니다.
고칠 때는 이 폴더의 조각을 고치고 다시 만드세요. `src/서가목록작성.html`을 직접 고치면 다음에 만들 때 사라집니다.

```
node tools/build_app.js          # 만들기 → src/서가목록작성.html
node tools/build_app.js --check  # 결과물이 조각과 같은지 확인
node tools/check_fragments.js    # 조각 사이 이름 겹침·정의 안 된 이름 검사 + docs/조각_의존.md
node tests/run-all.js            # 확인 + 조각 검사 + 모든 시험
```

처음 한 번 저장소 맨 위에서 `npm install`을 실행하세요(조각 검사용 ESLint, 개발용만. 배포 HTML에는 들어가지 않음).

### 조각을 ES 모듈로 나누지 않은 까닭
모든 조각이 한 블록의 상태(`M`, `I` 등)를 같이 쓰고 다시 대입합니다. 모듈로 나누면 이 공유 상태를 모두 객체로 바꿔야 해서 고치는 양에 비해 위험이 큽니다.
대신 `tools/check_fragments.js`가 빌드 전에 (1) 두 조각이 같은 이름을 선언하거나 (2) 어디에도 없는 이름을 쓰는 것을 막고, 의존 지도를 남깁니다.

## 구성

| 조각 | 내용 |
|---|---|
| `shell.html` | 뼈대. `<!--#include 경로-->` 줄이 그 조각으로 바뀜 |
| `VERSION` | 판 번호 한 곳. 조각의 `@VER@`(머리 meta, `const VER`)가 이 값으로 바뀜 |
| `body.html` | 화면 HTML (머리줄·탭·각 탭 화면) |
| `css/base.css` | 색·글자 크기 토큰(`:root`), 공통·입력·정리·출력 화면 |
| `css/print.css` | 인쇄(라벨·상자 표지·목록), mm 단위 |
| `css/codes.css` | 양식·서가 화면 |
| `css/later.css` | 그 뒤 판마다 더한 화면 다듬기(알림, 상자 스위치, 순서 안내, 접는 설명 등) |
| `js/01-core.js` | 시작 `{`·상태·저장(IndexedDB)·자동 저장 파일 |
| `js/03a-migrate.js` | 자료 형식 판(`fmt`)과 차례 변환. 저장 모양을 바꿀 때 `FMT`를 올리고 `MIGS`에 변환을 적음 |
| `js/03b-safe.js` | 자료 안전: 판 확인, 자동 사본·되돌리기, 시계 경고 |
| `js/03e-search.js` | 전체 검색 (Ctrl+K): 제목·번호·연번으로 찾아 그 철로 이동 |
| `js/03d-surveys.js` | 조사 여러 개: 이 PC 안에 보관·다시 열기·지우기 |
| `js/03c-folder.js` | 공유 폴더 한 번에 합치기 (PC마다 최신 파일만) |
| `js/02-kv.js` | 작은 저장 도우미(kv 읽기·쓰기, 작업 파일 내용) |
| `js/03-data.js` | 공통 화면 도구·임시번호·철·조사·작업 파일 합치기·검사·머리줄·탭 |
| `js/04-start.js` | [시작] (순서 안내, 서가 진행 지도) |
| `js/05-shelves.js` | 기준표·서가·칸 만들기·입력자 배정 |
| `js/06-labels.js` | 임시라벨 |
| `js/07-input.js` | [입력]·자동완성 |
| `js/08-tidy.js` | [목록 정리] |
| `js/09-output.js` | [출력]·일일 작업 보고·보존기간 경과 목록 |
| `js/10-forms.js` | 목록 양식(엑셀 양식 읽기·쓰기) |
| `js/12-survey.js` | [대장 점검]: 명단 엑셀 불러오기, 있음·없음·위치다름, 대장외, 점검 결과 엑셀 |
| `js/13-move.js` | [이동]: 서가에서 다른 서가로 옮길 계획·체크·이동 목록 엑셀 |
| `js/11-boot.js` (12·13 뒤에 넣음) | 처음 띄우기, 시험용 `window.__slr`, 닫는 `}` |
| `vendor/` | 남이 만든 것 — **고치지 않음**: 글꼴(Pretendard GOV), SheetJS(엑셀 읽기, 옛 .xls 포함), ExcelJS(엑셀 쓰기) |

`js/01`~`11`은 한 `<script>` 안에서 차례로 이어지는 **하나의 블록**입니다(01이 `{`로 열고 11이 `}`로 닫음).
그래서 조각끼리 `const`·함수를 그대로 함께 씁니다. 조각 순서를 바꾸면 선언보다 먼저 쓰는 곳이 생길 수 있습니다.

## 지켜야 할 것

- 판을 올릴 때는 `VERSION`만 고치고 `src/변경내역.md`에 적습니다.
- 조각을 새로 만들면 `shell.html`에 넣어야 합니다(안 넣으면 만들기가 멈춤).

## 태블릿 판
`app/shell-tablet.html` → `src/서가목록작성_태블릿.html`. 조각은 PC 판과 같고 `css/tablet.css`, `js/tablet.js`만 더 넣습니다(`html.tablet` 아래 규칙만 씀). `js/tablet.js`의 `tabletAfterBoot()`는 `11-boot.js`의 `boot()` 끝에서 불립니다. 두 결과물은 `node tools/build_app.js` 한 번에 함께 만들어집니다.
