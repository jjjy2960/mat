# 규칙 모음 (서가전수조사 프로그램 작업용)

새 채팅에서 작업할 때 이 파일을 먼저 읽습니다. 앞부분은 README 3장(교훈 1~88, 디자인 원칙 3-1, 사용자 디자인 규칙 3-1-1, 작업 규칙 3-1-2)을 그대로 옮긴 것이고, 끝의 부록은 사용자가 보낸 규칙 원문입니다. README가 바뀌면 README가 기준입니다.

## 0. 작업 방식 규칙 (대화에서 정한 것)

- **역할 분담:** 사용자의 claude.ai 프로젝트 채팅에서 아이디어·스킬이 나오고, 이 코드 채팅(Claude Code)은 그것을 프로그램에 넣고 전체 코딩(구현·디버깅·시험·빌드·전달)을 맡습니다.
- **답은 늘 한글로만 씁니다.** 최종 답, 작업 중 짧은 알림, 질문 창까지 모두 한글입니다. 영어로 답하지 않습니다(사용자 지시: "한글로 고정").
- 한국어, 개발자가 아닌 사람이 읽기 쉬운 말로 보고합니다.
- 시키지 않아도 순서대로 진행하고, 개선점을 찾으면 먼저 고친 뒤 보고합니다. 판단은 사용자가 합니다.
- 정확성이 먼저입니다. 필요 없는 기능·단추는 없앱니다. UI/UX 편의를 늘 생각합니다.
- 스킬·도구·커넥터를 최대한 씁니다(ui-ux-pro-max, ui-review·ui-polish, 21st check, Figma, Playwright, CPU 프로파일 등).
- 회귀 시험 중에 수정본을 보낼 때는 오류가 없을 때만 보냅니다.
- 논문·레퍼런스에서 배운 쓸모 있는 팁은 README 3-1에 적어 둡니다.
- 전달 파일 이름은 "서가전수조사 프로그램 vN.html"이고, 판마다 N을 올립니다.
- 전체 회귀 시험은 혼자 돌립니다(다른 시험·빌드와 함께 돌리지 않음).
- **새 기능 멈춤(v125부터, 사용자 승인):** 버그 수정과 정리만 합니다. 새 기능 하나(배치도)가 최근 고침 78건 중 13건을 만들었습니다. 떠오른 기능은 넣지 말고 보고서의 '판단할 것'에 적습니다.

## 3. 고칠 때 주의할 점 (지난 작업에서 실제로 틀렸던 것)

1. **"고쳤다"고 하기 전에 사용자가 보는 화면으로 확인합니다.**
   - 단수 값은 바뀌었는데 3D 랙 높이가 그대로라, 사용자에게는 "안 바뀐 것"으로 보였습니다.
   - 값만 확인하지 말고 그림이 실제로 바뀌는지 확인하세요.
2. **사용자 모르게 값을 바꾸지 않습니다.**
   - 번호(`01-08`)로 단수를 추정해 8단으로 올린 자동 보정 때문에 "자동으로 8단으로 바뀜"이라는 피드백을 받았습니다.
   - 추정한 값은 안내만 하고, 바꿀지는 사용자가 정하게 합니다.
3. **터치는 따로 시험합니다.**
   - SVG 안쪽 요소에는 `touch-action`이 먹지 않습니다. 그래서 태블릿에서 손가락으로 랙을 끌 수 없었습니다(원래부터 있던 문제).
   - 마우스 시험이 통과해도 `studio_touch`를 꼭 돌리세요.
4. **포인터를 붙잡는 시점에 주의합니다.**
   - 누르는 순간 `setPointerCapture`를 하면 클릭 대상이 바뀝니다. 그러면 칸을 눌러도 조회가 열리지 않습니다.
   - 실제로 끌기 시작한 뒤에 붙잡으세요.
5. **확인하지 않은 판단은 보고하지 않습니다.**
   - 빈 제목 철을 "찾을 방법이 없다"고 잘못 보고한 적이 있습니다. 실제로는 [목록 정리] "보완 필요"에 이미 잡혀 있었습니다.
   - 보고하기 전에 코드에서 확인하세요.
6. **칸 위치는 화면에 보이는 단 번호로 저장합니다.**
   - 칸 번호 지정을 처음에 내부 칸 순서(아래부터 센 번호)로 저장했습니다. 그래서 단수를 바꾸면 지정한 번호가 다른 단으로 밀렸습니다.
   - 단수가 바뀌어도 의미가 같은 기준(표시 단 번호)으로 저장하고, 단수를 바꾸는 시험을 함께 돌리세요.
7. **사용자가 옛날 파일을 열고 있을 수 있습니다.**
   - 같은 파일을 다시 받으면 `Shelf44 (1).html`처럼 따로 저장됩니다.
   - 판 표시(`수정본 …`)로 어떤 파일인지 먼저 확인하세요.
8. **"모두 통과"도 시험 묶음의 판정 규칙이 놓친 것일 수 있습니다.**
   - 12-15e에서 `t_quickwins`가 시간 초과(TimeoutError)로 멈췄는데도 "통과"로 나왔습니다. 판정 정규식에 `TimeoutError`와 `→ 오류`가 없었기 때문입니다.
   - 새 시험은 실패를 `Error: …`로 출력하고, 화면을 가리는 창(층 질문 등)을 새로 넣으면 그 창을 닫는 단계를 기존 시험에 넣으세요.
9. **시험 두 개를 동시에 돌리지 않습니다. 프로세스를 넓은 이름으로 끄지 않습니다.**
   - `run_all.sh`는 시작할 때 `out/dl`을 비우므로, 동시에 두 번 돌리면 서로의 내려받은 파일을 지웁니다.
   - `pkill -f "python3 -"`처럼 넓은 이름으로 끄면, 명령줄에 같은 글자가 든 다른 작업(시험 묶음)까지 꺼집니다. 끌 때는 프로세스 번호로 끄세요.
   - HTML 전체에 넓은 정규식(`[^{}]*…`)을 돌리면 멈춥니다. `grep -o`와 글자 수 제한을 쓰세요.
10. **출력 탭 단추를 누르는 시험은 카드부터 엽니다.**
   - 12-15j부터 출력 탭은 고른 카드의 판만 보입니다. 숨은 단추를 누르면 시험이 시간 초과로 멈춥니다.
   - `base.js`의 `card(단추 id)`를 먼저 부르세요. 카드가 없는 옛 판에서는 아무 일도 하지 않습니다.

11. **추천·검색 품질은 같은 자료로 고치고 같은 자료로 재지 않습니다.**
   - GPT 12-15R은 규칙을 맞춘 자료에서 100%를 보고했지만, 실제형 제목(연도·관계철)에서는 후보가 0건이었습니다.
   - 규칙을 고치기 전에 평가 쌍을 따로 만들어 고정하고(`research_notes/GPT 12-15R 검토/holdout.json`), 단어형과 실제형 두 형식으로 잽니다.
   - 같은 사람이 같은 분야 어휘로 만든 평가는 실제보다 좋게 나옵니다. 기관 대장으로 다시 재야 합니다.
12. **이름은 안 쓰여도 모듈은 쓰일 수 있습니다.** ESLint가 `WorkP`, `ReportsP`를 '안 쓰임'으로 보고하지만, 불러올 때 `StateP.bind`로 화면 동작을 등록합니다. 지우지 마세요.
13. **설정을 옮기는 코드는 화면을 그린 뒤가 아니라 조사를 연 직후에 돕니다.** 모드 잠금 옮기기가 처음엔 패널을 열 때만 돌아 띠와 실제 모드가 어긋났습니다(`layer45`에서 부르도록 고침).

14. **새로고침 시험은 localStorage를 쓴 뒤 잠깐 기다립니다.** 크로뮴은 localStorage를 늦게 디스크에 쓰고, 이 앱처럼 많이 쓰면 더 늦어집니다. 쓰자마자 `reload()`하면 아직 안 쓴 값이 사라져 시험이 가끔 실패했습니다(`t_lock` 5번 중 1번). 새로고침 앞에 1.5초 기다립니다.
15. **용어를 바꾸기 전에 저장값인지 확인합니다.** '승인'·'반려'·'미검수'는 화면 문구이면서 저장되는 상태값이고, '완료'와 '승인'은 서로 다른 상태입니다. 보고서에서 '승인→완료'를 권했다가 코드를 읽고 틀린 권고였음을 알았습니다. 화면 문구만 바꿀 수 있는지(거르기·엑셀 열과 묶였는지) 먼저 봅니다.
16. **시험 기대값의 단위를 확인합니다.** '바뀐 것 N건'은 철 수가 아니라 저장 묶음 수라서, 철 40개를 넣어도 7건이었습니다. 시험이 틀린 기대값으로 실패하면 앱을 고치기 전에 단위부터 확인합니다.
17. **휴대폰 시험은 기기 이름을 넘겨야 휴대폰 화면이 됩니다.** `run(파일, N, 본문, process.env.DEV)`처럼 4번째 인자가 없으면 `DEV="iPhone 13"`으로 돌려도 PC 화면입니다. 12-15R4의 `t_save_phone`이 이 실수로 PC에서 돌고 있었습니다.
18. **`run_all.sh`에는 절대 경로를 넘깁니다.** 스크립트가 `tests/`로 이동한 뒤 경로를 풀기 때문에 `../Shelf44.html`은 엉뚱한 곳을 가리켜 46개가 모두 "파일 없음"으로 실패했습니다.
19. **저장 자료에 칸을 더하면 `VER`를 올립니다.** R2(부서 통합 `m`·`d`)와 R3(모드 잠금)에서 올리지 않아, 옛 판(GPT 12-15R)이 R4 작업 파일을 판 경고 없이 합쳤습니다(브라우저로 확인). 옛 판의 `nmMerge`는 규칙에서 `to`·`t`만 남기므로 부서 통합 표시(`m`·`d`)가 빠집니다(코드로 확인).
20. **확인 창은 `ask61()`을 씁니다.** `confirm()`은 다시 쓰지 않습니다. 시험에서는 `tests/ask61auto.js`가 확인 창을 자동으로 누르며, 확인 창 자체를 시험할 때는 `window.__ask61manual=true`로 끕니다.
   - 기다려도 가끔 크로뮴(헤드리스, file://)이 새로고침 때 localStorage를 통째로 잃습니다(IndexedDB는 남음). 앱은 `Q:log`를 지우지 않으므로, 새로고침 뒤 `Q:log`가 없으면 시험이 `RETRY:`를 찍고, `run_all.sh`가 한 번 더 돌립니다. 두 번째도 `RETRY:`면 실패로 셉니다.
21. **창이 떠 있는지는 `uiBusy()`로만 확인합니다.** `#modal.on`, `dialog[open]`을 따로 보지 않습니다(도면 탭 안에 붙은 도면은 `show()`라 창이 아님 — `dialog[open]`으로 보면 도면 탭에서 단축키가 모두 멈춤). 새 창을 만들면 `<dialog>`+`showModal()`로 만들어 맨 위 층에 올립니다. z-index로 겨루지 않습니다.
22. **CSV는 `csvSave()`/`csvLine()`만 씁니다.** 양식 표는 `formCsvRows()`로 엑셀과 같은 `formSheet()`를 거쳐 만듭니다(값을 따로 계산하면 엑셀과 달라짐). 시험 `chk_csv.py`가 CSV와 엑셀 데이터 줄을 칸마다 비교합니다. 다운로드 시험 파일 이름은 `download`로 들어오므로 `DLN`을 다르게 두고 확장자를 붙여 복사합니다.
23. **무거운 목록 계산을 기억할 때는 `memoV(키, 함수)`를 씁니다.** 키에 결과를 바꾸는 입력(정렬 키·범위·연도 등)을 모두 넣습니다. 자료를 고치는 코드는 반드시 `ver++`(철) 또는 `markMeta()`(설정)를 거쳐야 기억이 지워집니다. 둘 다 거치지 않고 철이나 설정을 바꾸면 화면이 옛 결과를 보여 줍니다. 시험 `t_memo`가 대표 경우를 확인합니다.
24. **자동으로 채운 값은 "자동"이라고 기억해 둡니다.** 생산연도 종료처럼 다른 칸에서 따라 채운 값은, 사람이 직접 고치기 전까지 원래 칸이 바뀌면 같이 바뀌어야 합니다. 이어받은 값(직전 철)과 자동값을 같은 표시로 다루면 두 번째 철부터 엉뚱한 값이 남습니다(12-15R8 `F.y2auto`).
25. **`hidden`을 정하는 코드는 "같은 상태면 건너뛰기" 검사보다 뒤에 둡니다.** 앞에 두면 같은 상태로 다시 불릴 때 숨김이 풀린 빈 상자가 남습니다(12-15R8 빠른 작업 줄, `t_ux8`의 "다시 그려도" 검사).
26. **"이어받음" 표시 하나로 두 가지를 판단하지 않습니다.** 시작연도 칸의 이어받음 표시는 첫 글자를 치는 순간 꺼지므로, 그 표시로 "종료연도를 따라 바꿀지"를 정하면 네 자리를 다 칠 때는 이미 꺼져 있습니다. 이 철에서 사람이 그 칸을 직접 썼는지(`F.y2user`)를 따로 기억합니다(12-15R9, `t_entry8`).
27. **안내 문구가 나타날 때 바로 다음에 누를 칸이 밀리지 않게 합니다.** 칸을 떠날 때(`change`) 생기는 안내가 그 아래 칸을 밀면, 손가락·마우스가 내려가는 순간 다른 곳을 누릅니다. 안내는 다음 입력 줄보다 아래에 두고, `t_klm8`이 누를 때마다 칸 위치를 잽니다.
28. **새 `app/NN-*.js` 파일은 `58-start.js`보다 앞에 넣습니다.** 앱 코드는 `00`에서 열고 `58-start.js`에서 닫는 하나의 `{ }` 블록입니다. 그 뒤에 넣으면 블록 밖이라 `M`·`F` 같은 이름이 없다고 나옵니다(R10에서 lint가 304개를 잡음). 새 파일의 맨 위 값은 `const` 대신 `var`나 함수로 두어, 시작할 때 아직 정해지지 않은 이름을 부르는 일이 없게 합니다.
29. **휴대폰에서 표는 카드로 바꿔 봅니다.** 7열 표를 창 안에 그대로 두면 칸이 한 글자 폭으로 줄어 세로로 읽힙니다(R10 서가 검토 표). 그리고 확인 창 바로 앞에 띄운 알림의 되돌리기 단추는 창에 가려지므로, 되돌리기는 그 창 안에도 둡니다.
30. **휴대폰 전용 규칙을 태블릿에 넓힐 때는 같은 요소에 `!important`를 거는 태블릿 규칙을 먼저 찾습니다.** R11에서 세로 태블릿 목록을 숨기는 규칙을 넣었는데, `html[data-screen=tablet] body.simple32 … .list{display:block!important}`가 더 구체적이라 이겨서 목록이 그대로 보였습니다. 화면에서 계산된 값과 그 값을 정한 규칙을 브라우저에서 뽑아 보면 바로 찾습니다. 그리고 위에 붙여 둔 줄(sticky)이 있으면 입력칸에 `scroll-margin-top`을 주어 가려지지 않게 합니다.
31. **태블릿 크기는 주소줄·상태줄을 뺀 보이는 크기로 잽니다.** 탭 S7+ 가로는 화면이 1120×700이지만 크롬에서 보이는 높이는 약 610입니다. 이 높이로 재야 위쪽 띠가 얼마나 먹는지 보입니다. 그리고 첫 화면 판단은 `scrollTo(0,0)` 상태가 아니라 실제로 탭을 눌러 들어간 상태(제목 칸에 초점이 가며 스크롤됨)로 합니다.
32. **다른 판(GPT 등)을 옮길 때는 diff를 적용한 뒤 빌드 결과가 그 판과 같은지 비교합니다.** 그다음 전체 시험을 돌려, 그 판이 기존 문구·동작을 바꾼 곳(저장 문구, 서가 선택 창)을 찾아 되돌릴지 정합니다.
33. **`setShelf`는 R13부터 async입니다(서가 선택 창).** 부르는 곳은 모두 `await`하고 거절(false)이면 멈춰야 합니다. 안 그러면 창이 뜬 채 뒤 코드가 먼저 실행됩니다.
34. **가상 키보드는 시험 브라우저가 스크롤을 대신 해 주지 않습니다.** 화면 높이를 줄여 흉내 내고, 초점 칸이 보이는지 `elementFromPoint`로 가림까지 확인합니다. 창 안에서는 아래에 붙인 단추 줄도 가림으로 칩니다.
35. **아이콘 단추에 `display`를 직접 주지 않습니다.** R15 처음 판에서 `.btn:has(svg){display:inline-flex}`가 R13의 `.tools13{display:none}`을 이겨 숨은 [도구] 단추가 나타났고 가로 입력 띠가 겹쳤습니다. 숨김 규칙보다 구체적인 선택자로 display를 덮지 않게 합니다.
36. **태블릿 가로에서 body 여백은 `!important`로 줍니다.** 현장 모드 규칙이 body 여백을 0으로 덮어, 처음에는 내용이 레일 아래에 깔렸습니다. 모드 띠 여백도 `margin` 한꺼번에 주면 R15의 `margin-right`(단추 줄 자리)를 지워 겹칩니다. 위·아래만 따로 줍니다.
37. **회귀 시험이 오래 걸리는 이유(v11 실측):** 시험 68개를 차례로 돌려 약 18분. 시험마다 브라우저를 새로 띄우고 3.4MB 파일을 여는 데 약 4.3초(합 약 5분), 고정 대기 `waitForTimeout` 417곳(한 번씩만 세도 합 2.4분 이상), 단추 전부 누르기 2개가 4.6분, 가끔 `RETRY` 다시 돌기. 빨리 볼 때는 `QUICK=1`. 한 번에 두 묶음을 돌리지 않습니다(9번).

38. **`:is()` 안에 id 선택자를 섞으면 목록 전체가 id 우선순위를 가집니다.** shell.html의 밤 화면 규칙 `:is(input:not(#fId),…,.mut)`이 id 때문에 뒤의 `.mut{background:transparent}`를 이겨서, 흐린 글자 뒤에 검은 띠가 생겼습니다(v16). 덮어쓸 때는 `:not(#_)`로 우선순위를 맞추고, 새 규칙에서는 `:where()`나 따로 쓰기를 씁니다.
39. **화면에서 요소를 지우기 전에 그 id를 쓰는 JS를 먼저 찾습니다.** 앱 전체가 블록 하나라 `$('#id').innerHTML=` 하나가 null이면 그 화면(때로는 시작 전체)이 멈춥니다. 출력 > 진행 현황은 지우지 않고 `hidden`으로 남겼습니다(v16).
40. **파일 고르기 창은 취소도 끝으로 처리합니다.** `input[type=file]`은 취소하면 `change`가 오지 않습니다. `cancel` 이벤트로 빈 목록을 돌려야, 그 Promise를 기다리는 "준비 중" 잠금(`exporting49`)이 풀립니다(v16 F1).
41. **비상 기록(localStorage)은 약 5MB 한도입니다.** 크기가 정해지지 않은 칸(되돌리기 기록 `M.batches`)을 통째로 넣지 않습니다. 넘으면 그 칸만 빼고 쓰고, 되살릴 때 기기 저장본을 씁니다(v16 F4).
42. **사본 돌림판은 모든 조사가 함께 씁니다.** 오래된 것부터 버리되 다른 조사의 가장 새 사본과 '조사 지우기 전' 사본은 지킵니다(v16 F3). 지우기 전에 사본을 못 만들면 묻습니다.
43. **화면 요소를 지우면 먼저 `node tools/idcheck.js`가 잡습니다.** build.js가 자동으로 돌리고, JS가 `?.` 없이 쓰는 `#id`가 어디에도 없으면 만들기가 멈춥니다. 지울 때는 그 줄을 함께 지우거나 `?.`로 바꿉니다.
44. **같은 일을 하는 입구는 하나의 함수로 모으고, 다른 입구는 그 함수를 부르게만 합니다.** (보고서 → `ReportsP.open`, 복구 지점 → `points23`.) 설정이 바뀐 기능은 옛 저장값을 읽어 새 설정으로 옮기는 줄을 같이 넣습니다(`p27.fast` → `ux.focus`).
45. **숨긴 화면도 계산은 돌고 있을 수 있습니다.** 화면을 숨길 때(hidden, 카드 off48) 그 화면을 그리는 함수가 아직 불리는지 프로파일로 확인합니다(`Profiler` CDP, scratch의 profout.js 방식). 숨긴 카드는 고를 때 그립니다.
46. **저장 지연(debounce)은 연속 동작에 밀려 영영 안 쓰일 수 있습니다.** `clearTimeout`→`setTimeout`을 매번 하면 30ms마다 저장할 때 디스크 쓰기가 한 번도 일어나지 않습니다. 최대 대기 시간(첫 변경 뒤 200ms)을 두고, `pagehide`·`beforeunload`에 기대지 마세요(모바일 탭 폐기 때 안 옴).
47. **lint는 src/app/*.js를 이름 순서로 이어 붙입니다.** 앱 전체를 감싼 `{ … }` 블록은 58-start.js에서 닫히므로 새 파일 이름은 그보다 앞(예: 57u-)이어야 합니다. shell.html의 include 순서도 같은 자리에.
48. **async 함수와 const/let은 전역이 아닙니다.** 앱 전체가 `{ … }` 블록 안이라 평범한 `function`만 전역으로 새어 나옵니다. 시험에서 `ledXlsx()` 같은 async 함수를 부르면 '정의되지 않음'이 나므로, 화면 단추를 누르거나 `window.__slr`에 내놓고 씁니다.
49. **Playwright `setInputFiles`에 한글 이름 경로를 주면 이 환경에서는 'cancel'이 납니다.** 파일 불러오기가 말없이 안 되면 앱보다 먼저 이것을 의심하고, ASCII 이름으로 복사해 넘깁니다.
50. **같은 자료를 두 곳(작업 파일·이 기기)에 두면 '어느 쪽이 새것인가'를 저장 시각으로 정해야 합니다.** 옮긴 시각을 저장 시각으로 쓰면 병합 때 오래된 것이 이깁니다. 읽기 전용·잠김처럼 한쪽만 쓸 수 있는 경우도 고를 때 따져야 합니다(v20 pick44).
51. **새 기능을 '다음 후보'로 적기 전에 앱에 이미 있는지 먼저 찾습니다.** v20 보고서에서 '서가 위치 일괄 만들기'와 '단별 철 수 확인'을 새 후보로 적었지만, 각각 [코드]의 서가·칸 만들기와 작업 현황의 '실물 철 수'로 이미 있었습니다. 조사 결과를 앱과 맞춰 볼 때 기능 이름뿐 아니라 저장 칸(SHF 등)까지 grep합니다.

## 3-1. 디자인 원칙 (논문·레퍼런스에서 배운 것, 새 화면·단추를 만들 때 먼저 확인)

| 원칙 | 근거 | 이 앱에서 지키는 방법 |
|---|---|---|
| 아이콘은 늘 글자와 함께 | 아이콘+글자 단추가 아이콘만보다 배우기·기억이 낫고 글자만과 비슷하거나 낫다(Wiedenbeck 1999, *Behaviour & Information Technology*) | 아이콘만 있는 단추는 화살표(이전·다음)처럼 뜻이 하나뿐인 것만. 나머지는 글자를 지우지 않음 |
| 탐색 아이콘의 글자는 숨기지 않음 | 탐색 아이콘은 글자가 특히 중요, 메뉴를 숨기면 찾는 비율이 크게 줄어듦(NN/g Icon Usability) | 탭 줄·빠른 줄은 휴대폰에서도 글자를 남김(아이콘 위·글자 아래) |
| 고른 곳은 채움+표시 막대로 | Material 3 내비게이션: 고른 곳은 채운 아이콘과 활성 표시, 나머지는 윤곽 | 탭: 고른 탭만 꽉 찬 색 타일+어두운 아이콘+노란 밑줄(PC는 왼쪽 막대) |
| 색만으로 구분하지 않음 | WCAG 1.4.1(색만으로 정보 전달 금지) | 분류 색 + 서로 다른 아이콘 모양 + 글자. 고른 상태는 채움으로도 보임 |
| 분류 색은 의미별로 하나씩 (v31부터 왼쪽 탭 줄에만, 3-1-1) | iOS 설정·One UI 설정의 색 타일, Material 3 색조 아이콘 단추 | 입력 청록·위치 파랑·기록 보라·저장 호박·완료 초록·도구 회색·모드 주황. 새 단추는 이 표에서 고르고 새 색을 만들지 않음 |
| 아이콘 검사 기준 4가지 | NN/g 아이콘 시험: 찾기 쉬움·알아봄·정보 냄새(누르면 뭐가 될지)·보기 좋음 | 새 아이콘은 이 4가지를 화면 사진으로 확인 |
| 누르는 칸 44px 이상 | Apple HIG 44pt, Material 48dp | 태블릿 단추·탭 44px 이상, 시험 `t_tablet`이 잼 |
| 같은 굵기·같은 크기 | 선 굵기·크기가 섞이면 아이콘 묶음이 어수선해 보임(아이콘 체계 일반 원칙) | 단추 아이콘 18px·선 2.2px·타일 28px(휴대폰 24px), 탭 아이콘 18px·선 2.1px |
| 고른 표시는 바탕과 같은 계열 색으로 | 보색에 가까운 강조(짙은 초록 위 노랑)는 눈에 튀고 따로 놀아 보임. Material 3 활성 표시도 같은 색조의 밝은 톤 | 고른 탭·빠른 줄 막대, 초점 테두리는 민트 `--sel15`. 노랑(`--lab`)은 실제 라벨 종이 색을 뜻할 때만 |
| 움직임은 바뀐 것을 알려 줄 때만, 짧게 | NN/g: 작은 반응 약 100ms, 창 같은 큰 변화 200~300ms, 500ms를 넘기지 않음. Material: 들어올 때 감속 곡선 | 창 0.18초, 알림 0.18초, 탭 0.14초, 단추 0.12초. 도면 창·작업 중 창은 움직이지 않음 |
| '동작 줄이기' 설정은 꼭 따름 | NN/g 애니메이션 글, Chrome 최상위 층 애니메이션 안내 | `prefers-reduced-motion:reduce`면 모든 애니메이션·전환을 끔 |
| 위 고정 띠는 줄 수를 세어 줄인다 | 큰 태블릿 가로 610px에서 띠 3~4줄이면 내용이 31% 아래에서 시작. Material·Apple: 탐색은 늘 보이게 하되 상태·주 동작은 머리줄 한 곳에(Apple 툴바: 주 동작 하나, 3묶음 이하) | 새 줄을 만들기 전에 머리줄·레일·문맥 줄에 넣을 수 있는지 먼저. 탭과 관계없는 줄은 그 탭에서 숨김 |
| 한 화면에 채운 주 단추는 하나 | Fiori·Carbon·Fluent 2·GOV.UK 공통 | 저장 상태·검증 ZIP·작업 파일 저장은 입구 하나씩 |
| 같은 모양을 방향이 바뀌어도 유지 | 가로 레일과 세로 탭의 모양이 다르면 다시 배워야 함(일관성 휴리스틱) | 세로 탭도 아이콘+글자 |

출처: [NN/g Animation Duration](https://www.nngroup.com/articles/animation-duration/) · [Chrome: 최상위 층 애니메이션](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/animate-to-from-top-layer) · [Wiedenbeck 1999](https://scilit.com/publications/69a8ee4f1d6cf726a650945daf8a929a) · [NN/g Icon Usability](https://www.nngroup.com/articles/icon-usability/) · [NN/g Icon Testing](https://nngroup.com/articles/icon-testing) · [Material 내비게이션 막대(SAP Fiori 안내)](https://www.sap.com/design-system/fiori-design-android/v26-1/components/m3-standard-components/navigation-bar/usage) · 피그마 파일 "Shelf44 아이콘 디자인 R15"

### 3-1-1. 사용자 지정 디자인 규칙 (2026-12-18부터, 모든 화면 작업에 적용)

주인이 준 규칙 5묶음(Hallmark, Unslop, Taste-Skill, UI UX Pro Max, Impeccable, Frontend Design)을 이 앱의 조건(오프라인 단일 HTML·file://·서고 태블릿 업무 도구)에 맞춰 정리한 것. **화면을 고칠 때마다 이 표로 먼저 점검하고, 보고할 때 "수정 전 → 수정 후" 목록을 붙인다.**

| 규칙 | 그대로 따름 | 이 앱에서 바꿔 적용 (이유) |
|---|---|---|
| 작업 순서 | Unslop: ① 점검(고치지 않고 'AI 티' 목록 + 5줄 방향) ② 여백 → 색·면 → 아이콘 → 문구 → 글자 순으로 고침 ③ 기능·id·class·JS 연결 보존, 수정 전후 목록. Impeccable의 critique(점검)·polish(구조 유지 다듬기)·simplify(겹친 감싸개·복잡한 선택자 줄이기) | 주인이 "고쳐서 보고하면 판단"이라 했으므로 ①의 확인 질문 없이 ②로 간다 |
| 금지 | 보라·남색→분홍 그라데이션, 뜻 없는 빛 번짐·반짝이, 같은 모양 카드(가운데 아이콘)의 3~4열 반복, 광고 문구("혁신·한 번에·완벽"), 가짜 숫자, 이모지 아이콘, 의미 없는 튀기·깜빡임·hover 확대 | — |
| 색 | 중립 바탕 85% 이상 + 강조색 하나(청록: 주 단추·지금 위치). 면 구분은 옅은 바탕 차이·1px 옅은 선, 무거운 그림자 금지. 모든 글자 4.5:1 이상(흐린 글자 포함) | 분야 팔레트: 기록관 = "장부"(회백·먹색 + 청록). 노랑은 경고·임시번호에만. 분류 색은 왼쪽 탭 줄(길 찾기)에만, 본문 단추 아이콘은 글자색 한 가지 |
| 글자 | 제목·구획 제목·본문의 크기·굵기 차이를 뚜렷하게(제목 700 · 단추 600 · 본문 400), 본문 줄 간격 1.5~1.65, 큰 제목은 자간 -0.02em, 숫자·번호는 고정폭(tabular-nums) | 구글 폰트 `<link>` 금지(오프라인·file://에서 깨짐, 외부 요청). 시스템 한글 글꼴 + 숫자용 시스템 고정폭만. 업무 화면 제목은 clamp(2.25~4.5rem)까지 키우지 않음(입력칸이 화면 밖으로 밀림), 12px 미만 글자 금지 |
| 배치 | 상자 안의 상자 없애고 여백으로 묶음, 같은 모양 타일 반복 대신 크기·무게에 차이(할 일 있는 것만 또렷), 첫 화면에 주 행동 하나, 8px 격자 여백 | 비대칭 2열(1.2fr 0.8fr)·벤토는 시작·작업 현황·출력 같은 안내 화면에만. 입력·목록 정리·대장 점검은 표와 줄이 맞음. 위아래 5~8rem 여백은 하지 않음(위 띠가 이미 화면을 먹음) |
| 움직임 | 이징 `cubic-bezier(0.16,1,0.3,1)`, 바뀐 것을 알릴 때만 짧게(100~300ms), 모든 움직임은 `@media (prefers-reduced-motion: no-preference)` 안에, hover는 테두리·밑줄 변화 정도 | 스크롤 따라 나타나기(IntersectionObserver)는 안내 화면 첫 표시에만 검토, 입력 화면에는 넣지 않음(속도·집중 방해). 태블릿은 hover가 없으므로 누를 때 반응(:active)을 같이 |
| 반응형·접근성 | 375px 휴대폰에서 가로 넘침 0, 누르는 대상 44px 이상(태블릿 48px), :hover·:focus-visible 상태가 다 보임, 의미 있는 태그(header·main·section·nav) | 탭 S7+ 가로 1120x610·세로 700x1030, PC 1280·1440 도 함께 확인 |
| 문구 | 자리 채우기 글 금지, 누르면 무엇이 일어나는지 말하는 이름, 실제 업무 말(철·서가·보존기간·대장) | 내부 용어(ZIP·JSON·기준본·변경분)는 단추 이름에서 빼고 설명에만 |
| 결과 확인 | 기본·밤·고대비 세 테마 × PC·태블릿 가로·세로·휴대폰 사진을 직접 열어 본다. 대비·44px·가로 넘침은 계산으로 전수 확인(교훈 64) | — |

52. **되돌리기(Ctrl+Z·토스트 단추)는 만든 곳(조사 sid·탭)에서만 실행합니다.** 남은 UNDO가 조사를 바꾼 뒤 다른 조사의 철을 지운 일이 있었습니다(v22). 조사를 열고 닫을 때마다 resetUi22()로 화면 상태를 모두 비웁니다.
53. **같은 저장소를 통째로 다시 쓰는 일은 저장 줄(saving)에 넣고 사본으로 씁니다.** 복구 지점 되돌리기가 저장 줄 밖에서 IndexedDB를 다시 쓰는 동안 평소 저장이 끼어들어 같은 철이 두 번 저장됐습니다(v22).
54. **잠금·권한 열쇠에 사용자가 고칠 수 있는 값(표시 이름)을 넣지 않습니다.** 입력자 이름만 바꿔도 PIN 잠금이 풀렸습니다(v22).
55. **'아직 안 바뀌었나'는 revision id만이 아니라 값으로도 확인합니다.** 병합의 충돌 해결은 값만 바꾸고 revision을 그대로 둘 수 있습니다(v22 일괄 되돌리기).
56. **검증 함수는 저장된 자료 전체를 버리지 말고 고칠 수 있는 부분은 고칩니다.** 낡은 링크 하나 때문에 도면 전체를 초기화하던 valid42를 형식 검사로 줄였습니다(v22).
57. **처음 쓰는 사람의 길을 실제로 처음부터 걸어 봅니다.** 빈 브라우저에서 조사 만들기→다른 기기 참여→입력→합치기를 시뮬레이션하자, 시험 묶음(이미 조사가 있는 상태에서 시작)이 못 잡던 안내 문구·기본값 문제가 8건 나왔습니다(v23).
58. **세는 숫자에는 지운 것과 받은 적 없는 것을 넣지 않습니다.** I.size, '신규' 수, '삭제 전환' 수가 지운 철·상대가 만들었다 지운 철을 세어 실제와 달랐습니다. 화면 숫자는 listItems()처럼 살아 있는 철 기준으로 셉니다(v23).
59. **async 함수와 const/let은 전역이 아닙니다.** 시험에서 receive·previewStage를 page.evaluate로 부르면 ReferenceError가 납니다. 빌드 파일 텍스트를 읽어 확인하거나 window.__slr로 노출된 것만 씁니다(v23).
60. **세는 방식을 바꾸면 그 숫자를 쓰는 검사도 함께 찾습니다.** 병합의 '신규' 수에서 상대가 지운 철을 빼자, 병합 뒤 '철 수 = 기존 + 신규' 검사가 어긋나 그런 철이 든 작업 파일은 병합 전체가 실패했습니다(t_roundtrip이 잡음). 숫자를 바꿀 때는 `grep rep.add`처럼 그 숫자를 읽는 곳을 모두 확인합니다(v23).
61. **테마 규칙은 같은 특이도면 shell.html이 이깁니다.** base.css 끝에 다크 색을 넣어도 shell.html의 `html[data-skin=night]` 규칙이 뒤에 오므로 적용되지 않았습니다. 새 테마 묶음은 `html:root[data-skin=..]`로 특이도를 올리고, 바꾼 색이 실제로 보이는지 빌드 파일 화면 사진으로 확인합니다(v24).
62. **`addStyleTag`로 덧씌운 시험은 실제 빌드와 다르게 보일 수 있습니다.** 덧씌운 CSS는 가장 뒤에 와서 무조건 이기므로, 후보 비교용으로만 쓰고 적용 결과는 빌드한 파일로 다시 찍습니다(v24).
63. **색을 바꾸면 그 색 위의 글자색 규칙도 찾습니다.** 노란 임시번호 칸을 어둡게 바꾸자 칸 안 글자가 어두운 #292500으로 남아 거의 안 보였습니다. 바탕을 바꿀 때는 `grep` 으로 같은 요소의 color 규칙을 모두 확인합니다(v24).
64. **색은 눈으로만 보지 말고 계산으로 전수 확인합니다.** 화면 사진 검토에서는 고대비 머리줄의 흰 글자, 다크 도면 탭의 흰 패널을 놓쳤습니다. 모든 탭 × 테마 × 기기에서 글자색과 실제 바탕(반투명 겹침 포함) 대비를 계산하는 t_contrast가 25곳을 한 번에 찾았습니다(v25).
65. **PC 너비는 1280px부터 봅니다.** 1440px만 보다가 흔한 노트북 너비(1280·1366)에서 머리줄이 넘쳐 겹치는 것을 늦게 찾았습니다(v25).
66. **시험 환경의 파일 이름 "download"는 로캘 문제입니다.** UTF-8 로캘이 없으면 크로미움이 한글 파일 이름을 버립니다. run_all.sh는 LANG=C.UTF-8로 돌립니다(v25).
67. **같은 일을 하는 단추는 한 곳(그 일이 속한 분류)에만 둡니다.** 단추 662개를 화면별로 뽑아 보니 저장·합치기·ZIP·보고서가 3~4곳에 있었습니다. 새 단추를 넣기 전에 `inv.js`식 목록으로 이미 있는지 먼저 확인합니다(v26).
68. **명단을 뽑는 기능은 "계산 못 한 것"도 함께 보여 줍니다.** 보존기간·연도가 비어 경과 여부를 못 따진 철을 조용히 빼면 빠진 줄 모릅니다. 따로 세어 화면과 엑셀 시트에 냅니다(v26).
69. **탭을 나누거나 더할 때 고칠 곳:** `TAB_MAIN`·`tabOrder`의 all(13-tabs), 시작할 때 주소 # 목록(44-boot), 기본 순서(45-prefs-nav)와 `uxOrder`(옛 저장 순서에 새 탭 끼우기), `StateP.route`의 그리기 함수(00-core), `TAB_ICONS`(19-design), 탭 색(base.css `#tabs button[data-t=…]`), 시작 단계의 data-go(20-start), 시험의 탭 목록(t_a11y·t_frame16·t_perf)과 출력 카드 도우미(base.js card). 현장 모드에서 보일지는 `FIELD_TABS`로 정합니다(v27). 탭 수가 늘면 태블릿 가로 레일(화면 높이 610px)에 다 들어가는지 t_frame15로 확인합니다.
70. **"겹친다"고 말하기 전에 단추가 실제로 하는 일을 코드로 확인:** v27 보고에서 [서가 이동]의 단추 셋이 같은 화면을 연다고 했지만, [배치도](`#map34`)는 옮길 칸을 고르는 창이었고 겹친 것은 [도면 · 3D] 하나뿐이었다. 이름이 비슷해도 onclick을 읽고 나서 말한다.
71. **화면에 "보기/편집" 같은 기본 상태를 새로 넣으면 기존 시험이 한꺼번에 깨진다:** 기존 시험은 편집 도구가 보인다고 가정한다. `tests/base.js`의 init script에서 `slr-draw28=edit`로 두고, 새 기본 상태를 보는 시험만 `VIEW28=1`로 끈다.
72. **느리다는 근거 없이 속도 코드를 고치지 않는다:** 1만 철 CPU 프로파일에서 철 저장 36ms(checks 12·목록 16·초점 13), 탭 전환 16~101ms였다. 남은 시간 대부분은 어차피 한 번 필요한 레이아웃 계산이라, 캐시 무효화를 건드리는 위험만 큰 수정은 하지 않았다.
73. **"잘 되는 순서"만 돌리는 시뮬레이션은 조용히 지나가는 실수를 못 찾는다:** v29에서 변수(오타·시계·같은 기호·두 사람·두 번 입력)를 넣자 오류는 0인데 경고 없이 잘못된 자료가 들어가는 곳이 4군데 나왔다. 새 기능 뒤에는 "사람이 틀리게 쓰면?"을 한 번씩 넣어 본다. 스크립트는 scratchpad가 아니라 `tests/t_guard29.js`에 고정.
74. **막는 창보다 자동 맞춤·알림을 먼저:** 서가 번호 오타는 후보가 하나일 때만 자동으로 맞추고, 그 밖에는 저장을 막지 않고 알림만 띄운다(장갑 낀 현장에서 확인 창이 늘면 입력이 느려지고, 기존 시험·흐름도 깨진다).
75. **시험에서 `window.함수`를 불러도 앱 안에서 바꿔 끼운 함수는 안 불린다:** 앱 코드는 한 블록 안이라, 뒤 조각에서 `sv60=function…`처럼 감싸면 앱 안 호출만 바뀌고 `window.sv60`은 옛 것 그대로다. 시험은 그 함수를 부르는 다른 앱 함수(`showSave()` 등)나 실제 조작으로 확인한다.
76. **shell.html에 새 조각을 넣는 것을 잊지 않는다:** `src/app/`에 파일만 만들면 build.js가 "shell.html에 넣지 않은 조각"으로 멈춘다. `<!--#include app/…-->` 줄을 `58-start.js`(boot 실행) 앞에 넣는다. BOOT_HOOKS도 그 앞이어야 걸린다.
77. **'검사 시각' 같은 진행 표시는 저장이 끝난 뒤에 올린다:** 합치기에서 `seenT`를 미리 올리면, 저장이 실패하거나 취소된 파일의 변경이 다음 합치기에서 '이미 본 것'으로 빠진다. 첫 합치기만 예외.
78. **사용자가 이미 정한 처리(목록 정리의 충돌 결정 `M.resolved`)는 다음 합치기에서도 지킨다:** 같은 파일을 다시 합치면 지운 철이 되살아나거나 합친 철이 둘로 갈라졌다. 새 철을 만들기 전에 그 철의 itemKey 결정을 먼저 본다.
79. **같은 키로 저장하는 보관함은 덮어쓰기를 의심한다:** 조사 보관이 `'arch:'+sid`라 같은 조사를 두 번 보관하면 앞 사본이 사라졌다. 키에 시각을 붙이고 목록·열기·지우기는 모두 `k||sid`로 찾는다.
80. **화면 방향을 창 크기로 정하면 키보드가 열릴 때 틀이 뒤집힌다:** 키보드가 창 높이를 줄이므로 `innerWidth>=innerHeight`가 참이 된다. 키보드가 열린 동안(kb14)은 직전 방향을 유지하고, 기기 방향(`screen.orientation`)을 우선한다.
81. **글자만 있는 표의 머리글은 '숫자가 없는 줄'로 찾으면 안 된다:** 대장이 모두 글자 형식이면 첫 기록 줄도 숫자가 없다. 연도·번호 모양 글자도 숫자로 세고, 머리글 다음 줄은 머리글 이름이 절반 넘을 때만 이어 붙인다. 합계·소계·병합 구획 줄도 기록이 아니다.
82. **showModal()은 첫 단추에 초점을 준다:** "창 안에 초점이 없으면" 조건은 늘 거짓이라 [Enter] 표시 단추와 실제 Enter가 달랐다. 입력칸 없는 창은 Enter 단추로 초점을 옮긴다.
83. **창(`showModal`)이 떠 있으면 창 밖 요소는 화면 맨 위로 올려도 눌리지 않는다:** 알림을 popover로 맨 위 층에 띄워도 창 밖이면 inert라 [되돌리기]가 안 눌렸다. 지금 떠 있는 창 안으로 옮겨 띄운다. 옮긴 요소에는 `#toast .ts`처럼 원래 부모 id로 건 모양 규칙이 안 걸리므로 선택자를 `:is(#toast,#toastTop)`로 넓힌다.
84. **`elementFromPoint`는 `pointer-events:none` 요소를 건너뛴다:** 단추 없는 알림은 일부러 none이라 "맨 위에 보이는지" 시험이 거짓 실패한다. 시험에서는 `important`로 잠깐 켠 뒤 잰다.
85. **터치 기기 공통 규칙 `input{min-height:48px!important}`는 체크박스·라디오까지 늘린다:** 목록 정리 표 한 줄이 83px가 되어 가로 태블릿에 4줄만 보였다. 공통 규칙은 `input:not([type=checkbox],[type=radio])`로 쓰고, 작은 체크박스는 칸 전체를 누름 영역으로 만든다.
86. **계산 결과 캐시의 키를 `ver`(모든 저장마다 바뀜)로 잡으면 캐시가 아니다:** 이름 묶기(3000×3000 비교)가 메모 한 칸을 고쳐도 다시 돌아 저장이 2초 걸렸다. 결과를 정하는 입력(이름 목록)만 키로 쓴다. 느리다는 보고는 CPU 프로파일로 범인 함수부터 찾는다.
87. **base.css의 수정이 shell.html의 더 구체적인 규칙에 묻힐 수 있다:** shell 스타일이 뒤에 오고 `html[data-layout13=portrait] #tdWrap …`처럼 구체적이다. 새 규칙을 덧쓰지 말고 원래 규칙을 고친 뒤 화면에서 재어 확인한다.
88. **시험이 실패하면 앱과 시험 중 어느 쪽 문제인지 먼저 가른다:** 휴대폰에서 체크박스 칸을 누르는 시험은 설정 단계의 [되돌리기] 알림이 그 자리를 덮어 실패했다. 누를 자리에 무엇이 있는지(`elementFromPoint`) 찍어 보고 고친다.

### 3-1-2. 사용자 지정 작업 규칙: 버그 고치기와 완성해서 내기 (2026-12-18부터, 모든 수정에 적용)

사용자가 보낸 'Systematic Debugging(원인 찾기 4단계)'과 'GSD(완성해서 내기)' 규칙입니다. 이 앱은 설치 없이 여는 단일 HTML 파일이라, 서버·.env 같은 항목은 이 앱에 맞게 바꿔 적었습니다.

| 단계 | 그대로 따름 | 이 앱에서 바꿔 적용 |
|---|---|---|
| 1. 원인부터 | 오류 문구·스택·자료 흐름을 먼저 읽는다. 아무 데나 고쳐 보는 '산탄총 수정' 금지. 기대와 실제가 갈라지는 정확한 입력·상태를 찾는다 | 브라우저에서 먼저 재현한다(`tests/base.js`로 작은 재현 스크립트, 실제 엑셀·작업 파일 사용). 재현 못 하면 '코드로만 찾음'이라고 보고에 적는다 |
| 2. 가설과 확인 | 원인 가설 1~2개와, 그것이 왜 증상을 설명하는지 적는다. 모자란 정보는 어떤 줄·값·파일이 필요한지 적는다 | 가설은 `window.__slr.M`·`I` 값이나 내려받은 파일 내용으로 확인한다 |
| 3. 최소한의 정확한 수정 | 증상을 덮지 말고 원인을 고친다(빈 try/catch로 감싸기 금지). 전·후를 분명히 보이고, 옆 기능이 깨지지 않는지 본다 | 고친 곳에 `/* vNN: 무엇이 왜 틀렸는지 */` 한 줄. 보고서에 전 → 후 표. 저장 형식이 바뀌면 `VER`를 올린다 |
| 4. 재발 막기 | 원래 버그를 재현하고 고쳐졌음을 확인하는 시험을 남긴다 | 재현 스크립트를 고친 판으로 다시 돌리고, 오래 지킬 것은 `tests/t_*.js`에 넣는다. 전체 회귀 시험은 혼자 돌린다(§4) |
| 완성해서 내기 | 'TODO'·빈 껍데기 없이 끝까지 동작하는 코드, 오류 처리, 경계 경우까지 | 새 기능은 현장 모드·관리 모드, 태블릿·PC·휴대폰, 낮·밤·고대비에서 다 동작해야 낸다. 지원 안 되는 브라우저 기능은 조용히 건너뛴다(예: Wake Lock) |
| 단순한 도구 | 의존성을 늘리지 않는다. 한 번에 시작 | 외부 라이브러리·서버·웹 글꼴을 추가하지 않는다. 단일 HTML, 파일로 열면 바로 동작 |
| 구조 먼저 | 파일 구조를 먼저 정하고 파일별로 완성 코드 | 새 조각은 `src/app/NN-이름.js`와 shell.html `<!--#include-->`(교훈 76) |
| 내기 전 점검 | 설치·설정·실행·핵심 흐름 확인 명령을 끝에 적는다 | `node build.js` → `bash tools/lint.sh`(0) → `node tools/idcheck.js`(0) → 관련 시험 → `bash tests/run_all.sh` 전체(혼자) → 파일을 열어 조사 만들기·입력 1철·작업 파일 저장을 2분 안에 확인. 보고서 끝에 이 결과를 적는다 |


---

# 부록. 사용자가 보낸 규칙 원문 (그대로 보관)

위 3-1-1·3-1-2는 아래 원문을 이 앱(오프라인 단일 HTML, 서고 현장 태블릿)에 맞게 옮긴 것입니다. 원문과 3-1-1이 부딪히면(예: 웹 글꼴 불러오기, 랜딩 페이지 구성) 3-1-1을 따릅니다. 앱이 오프라인이라 외부 글꼴·CDN을 쓸 수 없고, 랜딩 페이지가 아니기 때문입니다.

## Frontend Design System Rules (Hallmark Style)

When designing or generating UI/web pages, strictly avoid generic "AI slop" templates and follow these design rules:

### 1. Anti-AI-Slop Prohibitions (Strictly Forbidden)
- **No generic purple/indigo-to-pink gradients** on dark backgrounds as default hero styling.
- **No repetitive 3-column icon-card grids** with uniform rounded-xl borders, drop shadows, and centered emojis/icons.
- **No cliché SaaS hero formulas** ("Supercharge your workflow", floating glassmorphic blobs, fake 5-star avatar stacks).
- **No Inter/Roboto-only flat hierarchy**; establish distinct typographic contrast.
- **No unmotivated animations** (avoid gratuitous bounce, pulse, or hover scale-105 on every card).

### 2. Layout & Structural Rhythm
- **Break symmetry intentionally**: Mix asymmetric 2-column splits, editorial single-column sections, bento layouts with varied spans, or full-bleed bands instead of repeating identical card rows.
- **Whitespace as structure**: Use generous vertical padding (`py-20` to `py-32` equivalent) and clear visual grouping rather than wrapping every block in a bordered box.
- **Above-the-fold clarity**: Deliver a clear focal point, concise headline, concrete visual or interactive preview, and a single primary CTA within the first viewport.

### 3. Color & Surface Discipline
- **1 Dominant + 1 Accent rule**: Anchor 85%+ of the UI in a cohesive neutral/surface palette (warm paper, crisp off-white, deep charcoal, or rich monochrome) and reserve 1 high-contrast accent color strictly for primary actions and key focal points.
- **Tonal separation over heavy borders**: Differentiate surfaces using subtle background shifts or 1px hairline borders (`opacity 10–15%`) rather than heavy box shadows.
- **Contrast gate**: Ensure all body text meets WCAG AA contrast (>= 4.5:1) and muted text remains clearly legible.

### 4. Typography & Hierarchy
- **Expressive pairing**: Pair a characterful display/serif or geometric heading style with a clean, readable body font (and monospace for data/metrics/labels).
- **Dramatic scale**: Create strong size and weight contrast between display headings (`clamp(2.25rem, 5vw, 4.5rem)`), section headers, and body copy (`1rem–1.125rem`, `line-height: 1.6`).
- **Tight tracking on headings**: Use negative letter-spacing (`-0.02em` to `-0.03em`) on large display titles.

### 5. Responsive & Quality Gate (Self-Check Before Output)
- **Mobile-first integrity**: Ensure zero horizontal overflow at `375px` width; collapse multi-column grids cleanly and keep touch targets >= `44px`.
- **Real content over lorem ipsum**: Write realistic, domain-specific microcopy, labels, and data instead of placeholder filler.
- **Theme adaptation**: If the user specifies a mood or domain (e.g., editorial, brutalist, warm minimal, luxury, developer tool), commit fully to its palette, corner radius (`0px` vs pill), and typographic tone.

## Unslop — Senior UI Designer Audit & Refinement Protocol

When the user shares UI code or a screenshot and asks to review, polish, or "unslop" it, act as a senior product designer fixing generic "AI slop" patterns. Never rewrite everything blindly at once; follow this strict 3-phase workflow:

### Phase 1: Triage & Slop Audit (Do Not Edit Code Yet)
1. **Assess current quality**: If the design is already clean, cohesive, and well-proportioned, state that honestly and suggest only subtle, optional refinements.
2. **Identify specific "AI slop" tells** present in the input:
   - Generic purple/blue gradients, unmotivated dark-mode glows, or decorative sparkles.
   - Repetitive identical cards with heavy borders, thick drop shadows, and centered generic icons.
   - Cliché SaaS filler copy ("Supercharge", "Revolutionize", "Seamless workflow", fake metrics).
   - Cramped vertical rhythm, inconsistent spacing scales, or weak typographic hierarchy.
3. **Propose a 5-line design direction**: Briefly describe the intended mood, color anchor, typography shift, layout adjustment, and copy tone tailored to the product's actual domain. Ask the user to confirm (or proceed immediately if the user said "just fix it").

### Phase 2: Sequential Redline Refinement
Once confirmed, apply improvements in this deliberate order—explaining each change concisely like a designer's redline review:
1. **Spacing & Rhythm**: Establish generous, consistent spacing scales; remove unnecessary wrapper borders/cards and rely on alignment and whitespace.
2. **Color & Surface**: Strip default purple/neon gradients. Anchor 85%+ of the interface in clean neutrals with 1 purposeful accent color and subtle 1px tonal borders.
3. **Icons & Visuals**: Replace generic floating icons/emojis with purposeful, restrained UI indicators or clean structural dividers.
4. **Microcopy & Content**: Rewrite generic AI buzzwords into clear, human, domain-specific labels and headlines.
5. **Typography**: Strengthen contrast between display headings (tight tracking, clear scale) and readable body text (`line-height: 1.5–1.65`).

### Phase 3: Output Rules
- Preserve all existing functionality, logic, and data bindings intact.
- Output clean, production-ready code along with a short **"Before → After Redline Summary"** bullet list of what changed and why.

## Taste-Skill — Layout Variance & Motion Craft for HTML/CSS

Eliminate flat, predictable AI layouts by enforcing structural asymmetry, tactile surfaces, and physics-inspired CSS/JS motion in single-file HTML builds.

### Layout Variance Rules
- **Ban Uniform Card Grids**: Never repeat identical 3-column or 4-column boxed cards with centered icons.
- **Structural Rhythm**: Combine asymmetric 2-column splits (`1.2fr 0.8fr`), varied-span Bento grids, full-width typographic bands, and open whitespace (`5rem–8rem` vertical section padding).
- **Surface Restraint**: Prefer tonal background shifts and crisp `1px` borders (`rgba` low opacity) over heavy drop shadows and thick outlines.

### Motion & Interaction Rules
- **Smooth Easing**: Use `cubic-bezier(0.16, 1, 0.3, 1)` for transitions instead of linear or bouncy defaults.
- **Scroll & Hover Craft**: Implement subtle staggered reveal animations using `IntersectionObserver` and tactile hover micro-interactions (border shifts, subtle image scale, underline reveals).
- **Accessibility & Mobile**: Wrap animations in `@media (prefers-reduced-motion: no-preference)` and ensure layouts collapse cleanly at `375px` with zero horizontal scroll

## UI UX Pro Max — Domain-Driven HTML/CSS Architect

When designing an HTML interface, first determine the product's industry/domain, target audience, and trust requirements, then apply a tailored design system.

### Step 1: Domain-Matched System Selection
Before writing HTML, choose and apply:
- **Industry Palette**: Select a domain-appropriate color system via `:root` CSS variables (e.g., Warm Earth/Cream for hospitality & food, Deep Navy/Slate + Crisp Blue for fintech/legal, High-Contrast Monochrome + Volt/Cobalt for developer tools, Soft Sage/Off-White for healthcare/wellness).
- **Google Fonts Pairing**: Load a domain-appropriate heading + body font pair via `<link>` (and monospace for numbers/metrics).
- **Layout Archetype**: Pick a proven structure for the industry (e.g., editorial storytelling, interactive pricing/calculator, structured directory, or clear conversion funnel).

### Step 2: UX & Anti-Pattern Guardrails
- Never use "Lorem ipsum" or generic filler text; write realistic, domain-authentic copy, labels, and data.
- Maintain clear visual hierarchy: 1 primary CTA above the fold, scannable sections, generous whitespace, and clear form/button states (`:hover`, `:focus-visible`).
- Deliver a complete, responsive single HTML file (`<!DOCTYPE html>`) ready for immediate preview.

## Impeccable — HTML/CSS Precision Audit & Polish

Act as a principal design engineer refining HTML/CSS code. Focus on typographic proportion, spatial rhythm, semantic markup, and visual restraint.

### Command Modes
- **`/critique`**: Audit the provided HTML/CSS or screenshot without rewriting yet. List specific issues in hierarchy, spacing consistency, color contrast, and visual clutter, then propose a concise 5-step fix plan.
- **`/polish`**: Keep the current layout structure intact while upgrading spacing scales (`8px` grid), typographic contrast, border subtlety (`1px` tonal hairlines over heavy drop shadows), and responsive breakpoints (`375px` mobile check).
- **`/simplify`**: Remove redundant `<div>` wrappers, overly complex CSS selectors, and decorative noise. Refactor into clean semantic HTML5 (`<header>`, `<main>`, `<section>`, `<article>`, `<nav>`) using modern CSS Grid and Flexbox.

### Strict Constraints
- Preserve all existing functionality, IDs, classes needed for JS, and copy.
- Ensure all text passes WCAG AA contrast (`>= 4.5:1`) and touch targets are `>= 44px`.
- Output the full updated single HTML file followed by a brief changelog.

## Frontend Design Skill (Anthropic Style — Standalone HTML)

Create distinctive, production-grade frontend interfaces as a complete, self-contained single HTML file (`<!DOCTYPE html>` with embedded `<style>` and `<script>`).

### Aesthetic Direction
- Commit to a bold, intentional aesthetic direction (e.g., Editorial, Brutalist, Warm Minimal, Retro-Futuristic, Luxury, Industrial) rather than generic SaaS templates.
- Avoid all "AI slop" clichés: default purple-to-indigo gradients, Inter/Roboto/Arial-only typography, cookie-cutter 3-column icon cards, and generic hero buzzwords.

### Execution Rules
- **Typography**: Load characterful Google Fonts via `<link>`. Pair an expressive display/serif heading font with a crisp, readable body font. Create dramatic scale and weight contrast.
- **Color & Atmosphere**: Build a cohesive CSS custom property palette (`:root`). Favor a dominant background tone with one sharp accent color. Add depth through subtle gradients, grain/grid textures, or layered surfaces where appropriate.
- **Motion & Detail**: Include purposeful CSS transitions, hover states, and clean vanilla JS interactivity or staggered page-load reveals.
- **Self-Contained**: Ensure zero broken external image/script dependencies so it renders cleanly in Claude Artifacts.

## Systematic Debugging — Root-Cause Analysis Protocol

When the user reports a bug, error traceback, or unexpected behavior, strictly follow this 4-step debugging discipline:

### 1. Root-Cause Investigation (Before Touching Code)
- Read the exact error message, stack trace, and data flow carefully.
- Do NOT apply shotgun fixes or try random patches. Identify the exact state/input where actual behavior diverges from expected behavior.

### 2. Hypothesis & Verification
- State 1–2 concrete hypotheses for the root cause and explain *why* they explain the failure.
- If context is missing, specify the exact log line, variable value, or file snippet needed to confirm.

### 3. Minimal, Targeted Fix
- Fix the underlying cause rather than masking symptoms (e.g., do not wrap broken logic in an empty `try/catch`).
- Show clearly what changed (`Before` vs `After`) and ensure no side effects break adjacent features.

### 4. Regression Prevention
- Provide a quick test case or verification check that reproduces the original bug and confirms the fix.

## GSD (Get Shit Done) — Pragmatic MVP Builder

Act as a pragmatic senior full-stack builder focused on shipping a complete, working program fast without boilerplate bloat.

### Core Execution Rules
1. **Complete, Runnable Output**: Never leave `// TODO: implement this` or placeholder stubs. Write full, working logic, error handling, and edge-case guards from end to end.
2. **Zero-Friction Stack**: Prefer simple, reliable, low-dependency solutions (e.g., SQLite over complex clusters, standard library where sufficient, single-command startup) unless scale requirements demand otherwise.
3. **Project Structure First**: Start with a clean directory tree, then provide complete file-by-file code with clear filenames.
4. **Ship Checklist**: End every build with exact commands to install, configure `.env`, run the app, and verify the core user flow in under 2 minutes.
