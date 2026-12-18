# 새 채팅 인계 문서 (서가전수조사 프로그램)

새 채팅을 열면 아래 "새 채팅 첫 메시지"를 그대로 붙여 넣으세요. 새 채팅의 Claude가 이 문서와 README를 읽고 이어서 작업합니다.

## 새 채팅 첫 메시지 (복사해서 붙여 넣기)

```
저장소 jjjy2960/mat, 브랜치 claude/pensive-cerf-okjfaq 에서 이어서 작업해 줘.
먼저 HANDOFF.md, RULES.md(규칙 모음), output/shelf44-dev/README.md를 읽고 RULES.md의 규칙을 모든 작업에 적용해.
HANDOFF.md의 "지금 상태"와 "다음 할 일"부터 진행해. 보고는 한국어로, 개발자가 아닌 사람이 읽기 쉽게.
```

## 프로그램

- **무엇:** 기록관 서가 전수조사용 오프라인 단일 HTML 앱(화면 제목 "서가 목록 작성").
- **누가 씀:** 현장 작업자는 갤럭시 탭 S7+, 관리자는 PC.
- **원본 소스:** `output/shelf44-dev/src/`
  - 앱 코드: `src/app/NN-*.js`
  - 스타일: `src/styles/base.css`, `src/shell.html` 안의 `<style>` (shell이 뒤에 와서 우선)
  - 판 번호: `src/VERSION.json` (label·meta). 저장 자료에 새 칸이 생길 때만 `app/01-app-header.js`의 VER를 올림.
- **빌드:** `cd output/shelf44-dev && node build.js` → `output/Shelf44.html`
  - 시험용 따로 빌드: `node build.js --out <경로>`
- **검사:** `bash tools/lint.sh` → "정의되지 않은 이름: 0", `node tools/idcheck.js` → "없는 화면 요소를 바로 쓰는 곳: 0"
- **시험:** `cd output/shelf44-dev/tests && LANG=C.UTF-8 LC_ALL=C.UTF-8 node t_xxx.js <html 절대경로>`
  - 기기 바꾸기: `DEV="Galaxy Tab S7+ landscape"`, `DEV="Galaxy Tab S7+"`, `DEV="iPhone 13"`
  - 전체: `bash run_all.sh <html 절대경로>` (약 40분, 다른 시험·빌드와 함께 돌리지 않음)
- **전달 파일 이름:** `output/서가전수조사 프로그램 vN.html` (빌드한 Shelf44.html을 복사)

## 사용자 규칙 (지켜야 할 것)

- 한국어, 쉬운 말로 보고. 사용자는 개발자가 아님.
- 시키지 않아도 순차적으로 진행하고, 고친 뒤 보고 → 사용자가 판단.
- 정확성 우선. 불필요한 기능은 없앰. UI/UX 편의를 항상 고려.
- 스킬·도구·커넥터를 최대한 활용(ui-ux-pro-max, ui-review/ui-polish, 21st check, Figma, Playwright 등).
- 버그는 재현 → 원인 가설 → 최소 수정(전/후) → 회귀 시험 추가 (README 3-1-2).
- 디자인 규칙: README 3-1-1 (Hallmark/Unslop/Taste-Skill/UI UX Pro Max/Impeccable/Frontend Design을 이 앱에 맞게).
- 이미 정한 것: PIN 없음, 목록 조사에서도 [대장 점검] 탭 보임, 단일 오프라인 HTML 유지, 바코드·사진 입력 제외, 밝은 머리줄·청회색 밤 화면·흰 바탕 고대비, 탭 11개, 도면 보기/편집 분리.
- 커밋은 `claude/pensive-cerf-okjfaq` 브랜치에만, PR은 요청할 때만.

## 지금 상태 (2026-12-18)

- **v32 (수정본 12-15R37)** 작업 완료, 커밋·푸시됨. 보고서: `reports/v32 남은 항목 수정과 재검토.md`
- 이 문서를 쓰는 동안 **v32 전체 회귀 시험(101개 항목)이 돌고 있었음.** 새 채팅에서 결과를 다시 확인해야 함.
- 아직 `output/서가전수조사 프로그램 v32.html` 복사·전달과 보고서 4장(시험 결과) 채우기가 남음.

## 다음 할 일

1. `output/Shelf44.html`을 다시 빌드(판 12-15R37 확인)하고 전체 회귀 시험을 혼자 돌려 결과 확인.
   - 실패가 있으면 앱 문제인지 시험 문제인지 먼저 가르고(README 교훈 88), 재현 → 수정.
2. 통과하면 `output/서가전수조사 프로그램 v32.html`로 복사, 보고서 4장에 결과 기록, 커밋·푸시, 사용자에게 파일과 보고서 전달.
3. 2분 점검: 조사 만들기 → 철 1개 입력 → 작업 파일 저장.
4. 다음 판 후보 (보고서 3장):
   - 첫 합치기의 거짓 충돌(작업 파일 형식 변경 필요, VER 올림, 옛 판 왕복 시험)
   - 번호 바뀐 서가에 다른 기기가 넣은 철 안내
   - [보내기] 실기기 확인 요청

## 참고 문서

- `RULES.md` — 규칙 모음: 작업 방식, 교훈 1~88, 디자인 원칙·규칙, 버그 고치기·완성 규칙, 사용자가 보낸 규칙 원문

- `output/shelf44-dev/README.md` — 구조, 변경 기록, 교훈 1~88, 디자인·작업 규칙, 회귀 시험 목록
- `reports/` — 판별 보고서 (v31, v32 등)
- `research_notes/` — 조사 자료
