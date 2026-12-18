# v18 조사: 최신 웹 플랫폼 기능 + 디자인 시스템 동향 (2026-12 기준)

대상: Shelf44 (단일 HTML 약 3.4MB, 바닐라 JS, file:// 오프라인 실행, Galaxy Tab S7+ Chrome Android 가로 1120x700 CSS px, Windows Chrome/Edge 관리자 PC)

## 0. 조사 방법과 신뢰도 표시

- 이번 세션에서는 developer.mozilla.org, caniuse.com, developer.chrome.com, web.dev, krds.go.kr 직접 열람(fetch)이 **네트워크 정책으로 모두 차단**되었다. 그래서 아래 근거는 전부 검색엔진 결과 요약/스니펫 수준이며 **원칙적으로 전부 ※2차**다. 출처 URL은 검색 결과에 나온 원문 주소를 적었다. 원문 확인이 필요하면 위 도메인을 허용한 뒤 재확인할 것.
- "(배경지식)"은 검색으로 확인하지 못하고 기존 지식으로 쓴 내용. 검증 전에는 확정 사실로 쓰지 말 것.
- 버전 표기: Chrome/Edge는 같은 Chromium 번호로 출시되는 것이 보통이다. Chrome Android는 대개 데스크톱과 같은 번호지만, 예외(아래 customizable select, closedby의 caniuse 데이터)는 따로 적었다.
- 하드웨어 전제: Galaxy Tab S7/S7+의 마지막 메이저 OS는 One UI 5.1.1(Android 13)이다. 따라서 OS는 더 안 올라가지만 Chrome 앱은 Play 스토어로 계속 최신을 받는다. ※2차 https://www.sammobile.com/news/galaxy-tab-s7-lineup-one-ui-5-1-1-update/
- 현재 코드에서 이미 쓰는 것(소스 grep 결과): `:has()` 76곳, `CompressionStream`, `navigator.locks`, `navigator.storage.persist`, `color-scheme`, `:focus-visible`, `prefers-reduced-motion`, `::backdrop`. 아직 안 쓰는 것: `content-visibility`, `scheduler.*`, `startViewTransition`, `popover`, `closedby`, `@starting-style`, `field-sizing`, `commandfor`, `@container`, `requestIdleCallback`.

### file:// 동작에 관한 공통 메모
- Secure Contexts 명세에서 file: URL은 "potentially trustworthy"로 취급되어 Chrome에서 `isSecureContext`가 true다(배경지식). 실제로 이 앱이 file://에서 `navigator.locks`와 `storage.persist()`(둘 다 SecureContext 전용)를 이미 쓰고 있다는 점이 간접 증거다.
- 다만 file://의 origin은 명세상 opaque라서, opaque origin에서는 `navigator.storage.getDirectory()`가 SecurityError로 거부된다는 설명이 있다. ※2차 https://grokipedia.com/page/OPFS_software . Chrome이 file://에 실제로 어떤 storage key를 주는지는 확인하지 못했다. **OPFS와 Storage Buckets는 반드시 실기기 file://에서 런타임 테스트 후 판단**할 것.
- 순수 CSS/HTML 기능(content-visibility, popover, dialog, @starting-style 등)은 origin과 무관하므로 file://에서 똑같이 동작한다(배경지식).

---

## Part A. 웹 플랫폼 기능별 평가

표기: 지원 = Chrome desktop / Chrome Android / Edge. "앱 용도"는 이 앱에서 쓸 구체적 자리.

### A1. `content-visibility: auto` + `contain-intrinsic-size`
- 기능: 화면 밖 요소의 레이아웃/페인트를 건너뛴다. `contain-intrinsic-size: auto 500px`이면 처음엔 placeholder 크기, 한 번 그려진 뒤엔 마지막 실제 크기를 기억한다.
- 지원: Chrome 85(배경지식). 2024-09 Baseline Newly available. ※2차 https://web.dev/blog/css-content-visibility-baseline . `contain-intrinsic-size`는 2023-09부터 크로스 브라우저. ※2차 https://developer.mozilla.org/docs/Web/CSS/contain-intrinsic-size . c-v:auto이면 contain-intrinsic-size:auto가 강제된다. ※2차 https://groups.google.com/a/chromium.org/g/blink-dev/c/aYpmS8hP2UQ
- file://: 무관하게 동작.
- 앱 용도: 출력 탭 5만 건 목록. 행 하나하나보다는 **100~200행 단위 블록 래퍼**에 `content-visibility:auto; contain-intrinsic-size:auto 4800px`처럼 걸면 스타일/레이아웃 비용이 크게 준다.
- 한계: DOM 생성 비용(현재 `innerHTML` 180곳)은 줄이지 못한다. 0.74초 중 DOM 생성 몫이 크면 A2(분할 렌더)와 같이 써야 효과가 난다.
- 위험: 낮음. 건너뛴 영역은 Ctrl+F 찾기와 접근성 트리에 남지만, 스크롤바 길이가 추정값이라 흔들릴 수 있다. 그리고 "N번째 행으로 스크롤" 같은 코드가 offsetTop에 의존하면 값이 틀릴 수 있다.
- 대체: 미지원이면 그냥 무시되어 지금처럼 동작한다.

### A2. `scheduler.yield()` / `scheduler.postTask()`
- 기능: 긴 작업 중간에 메인 스레드를 양보하되, 이어지는 작업을 큐 앞쪽에 두어 setTimeout보다 빨리 재개된다. postTask는 우선순위(user-blocking/user-visible/background)를 지정한다.
- 지원: yield는 Chrome 129, Firefox 142, Safari 미지원(Baseline 아님). ※2차 https://developer.chrome.com/blog/use-scheduler-yield , https://developer.mozilla.org/docs/Web/API/scheduler/yield . postTask는 Chrome 94 이상. ※2차 https://caniuse.com/mdn-api_scheduler_posttask
- file://: 무관.
- 앱 용도: (1) 5만 건 목록을 1~2천 행씩 나눠 만들면서 첫 화면 200행을 먼저 그리고 `await scheduler.yield()`. (2) XLSX/CSV 작성 루프, 병합(10/16/27번 모듈), 검사(11/34번) 같은 무거운 루프에서 진행률 표시와 입력 반응성 확보.
- 위험: 낮음. 양보 중에 상태가 바뀔 수 있으므로 렌더 세대 번호(토큰)로 중단 처리가 필요하다.
- 대체: `globalThis.scheduler?.yield ? scheduler.yield() : new Promise(r=>setTimeout(r,0))`. MDN도 이 감지 방식을 권한다. ※2차 위 MDN URL

### A3. View Transitions (같은 문서)
- 기능: `document.startViewTransition(cb)`로 DOM 변경 전후를 스냅샷해 크로스페이드/모핑을 한다.
- 지원: Chrome/Edge 111. Firefox 144로 2025-10-14 Baseline Newly available(Firefox는 초기 구현에 transition types가 없음). ※2차 https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available , https://developer.chrome.com/docs/web-platform/view-transitions/same-document
- file://: 무관.
- 앱 용도: 탭 전환, 상세 패널 열기 같은 작은 영역 전환 정도.
- 위험: 중. 5만 행 탭 전환에 걸면 스냅샷과 애니메이션이 오히려 비용을 늘리고, 콜백이 끝날 때까지 화면이 얼어 있다. 현장 입력 도구에선 효용이 작다.
- 대체: 미지원이면 cb만 실행. `prefers-reduced-motion`이면 생략.
- 판단: **보류(낮은 우선순위)**.

### A4. Popover API, `popover="hint"`
- 기능: `popover` 속성으로 top layer에 띄우고, light dismiss(바깥 클릭/Esc)와 포커스 관리를 브라우저가 맡는다. `hint`는 툴팁용 모드로, 열린 auto 팝오버를 닫지 않는 별도 스택이다.
- 지원: popover 기본은 Chrome 114(배경지식). `hint`는 Chrome 133. ※2차 https://developer.chrome.com/blog/popover-hint . caniuse는 Chrome 133~150을 partial, 151부터 full로 표시한다(차이 원인 미확인). ※2차 https://caniuse.com/mdn-html_global_attributes_popover_hint
- file://: 무관.
- 앱 용도: 행 메뉴(…), 자동완성(24-suggest) 드롭다운, 저장 완료 토스트, 도움말 툴팁. `<dialog>` 위에도 뜬다(둘 다 top layer).
- 위험: 낮음. 자동완성에 `popover="manual"`을 쓰면 입력 포커스를 뺏지 않게 직접 관리해야 한다.
- 대체: 기존 절대위치 div 방식 유지.

### A5. CSS anchor positioning
- 기능: `anchor-name` / `position-anchor` / `position-area` / `position-try`로 팝오버를 트리거 옆에 JS 없이 붙이고, 화면 끝에서 자동으로 뒤집는다.
- 지원: Chrome 125. ※2차 https://developer.chrome.com/blog/anchor-positioning-api . Safari 26 지원, Firefox 145 시점에는 플래그 뒤에 있었다. ※2차 https://www.oddbird.net/2025/10/13/anchor-position-area-update/
- file://: 무관.
- 앱 용도: A4 팝오버(행 메뉴, 자동완성 목록)의 위치 계산 JS 제거. 태블릿 가상키보드가 올라올 때 `position-try: flip-block`.
- 위험: 중하. Chrome만 대상이므로 실사용 위험은 낮지만, 스크롤 컨테이너 안 앵커에서 엣지 케이스가 있다.
- 대체: `@supports (anchor-name: --a)` 바깥에 기존 JS 위치 계산 유지.

### A6. `<dialog closedby>`
- 기능: `any`(바깥 클릭+Esc/뒤로), `closerequest`(Esc/Android 뒤로가기만), `none`(코드로만 닫힘). 지정하지 않은 모달은 closerequest처럼 동작한다.
- 지원: Chrome/Edge 134, Firefox 141, Safari 미지원. ※2차 https://web-platform-dx.github.io/web-features-explorer/features/dialog-closedby , https://developer.mozilla.org/docs/Web/API/HTMLDialogElement/closedBy . caniuse 일부 항목이 Chrome Android를 151로 표시해 데이터가 엇갈린다. ※2차 https://caniuse.com/mdn-html_elements_dialog_closedby
- file://: 무관.
- 앱 용도: 현재 코드에 closedby와 cancel 처리가 없다. 그래서 **입력 중인 모달이 Esc나 Android 뒤로 제스처로 바로 닫힐 수 있다.** (1) 입력/편집 대화상자는 `closedby="none"`으로 두고 명시적 [취소]만 허용하거나, `cancel` 이벤트에서 "변경사항 폐기?"를 확인한다. (2) 정보/도움말 대화상자는 `closedby="any"`로 바깥 탭으로 닫는다.
- 위험: 낮음. `none`이면 Android 뒤로가기로도 안 닫히므로 반드시 닫기 버튼이 보여야 한다.
- 대체: 미지원 브라우저는 속성을 무시한다. `cancel` 이벤트에서 `preventDefault()`하는 기존 방식을 같이 두면 동작이 동일하다.

### A7. `@starting-style` + `transition-behavior: allow-discrete`
- 기능: `display:none`에서 나타날 때의 시작 스타일을 정의하고, display/overlay 같은 이산 속성도 전환에 포함해 dialog/popover의 등장·퇴장 애니메이션을 CSS만으로 만든다.
- 지원: Chrome/Edge 117, Firefox 129, Safari 17.4. 2024-08 Baseline. ※2차 https://web.dev/blog/baseline-entry-animations , https://developer.mozilla.org/docs/Web/CSS/transition-behavior
- file://: 무관.
- 앱 용도: 8곳의 `showModal()` 대화상자와 `::backdrop`, 토스트에 150~200ms 페이드+약간의 이동. `prefers-reduced-motion: reduce`이면 0ms.
- 위험: 낮음. shorthand 순서 주의. `transition-behavior`를 `transition` shorthand보다 앞에 쓰면 무시된다. ※2차 위 web.dev
- 대체: 미지원이면 애니메이션 없이 즉시 표시.

### A8. `field-sizing: content`
- 기능: textarea/input/select가 내용에 맞춰 자동으로 크기를 바꾼다.
- 지원: Chrome/Edge 123. Firefox 152와 Safari 26.2로 2026-06 Baseline Newly available. ※2차 https://developer.chrome.com/docs/css-ui/css-field-sizing , https://web.dev/blog/web-platform-06-2026
- file://: 무관.
- 앱 용도: 비고/메모 textarea가 자동으로 늘어나 스크롤 박스가 생기지 않게 한다. `min-block-size: 2lh; max-block-size: 8lh`로 상하한을 둔다.
- 위험: 낮음. 그리드 셀 안의 input에 걸면 열 폭이 흔들리므로 textarea에만 쓴다.
- 대체: 미지원이면 고정 높이(현재 동작).

### A9. Customizable `<select>` (`appearance: base-select`)
- 기능: select와 option을 CSS로 완전히 스타일링하고, option 안에 아이콘이나 리치 콘텐츠를 넣는다.
- 지원: 데스크톱 Chrome 135. ※2차 https://developer.chrome.com/blog/a-customizable-select . **Chrome Android 지원 버전은 caniuse 항목마다 149, 155, 157로 엇갈린다.** ※2차 https://caniuse.com/customizable-select , https://caniuse.com/mdn-css_properties_appearance_base-select_single_dropdown
- file://: 무관.
- 앱 용도: PC 관리자 화면의 상태 선택(색 점 + 라벨) 정도.
- 위험: **높음(태블릿)**. base-select는 모바일 OS 네이티브 피커를 띄우지 않는다. ※2차 위 Chrome 블로그. 현장 태블릿에서는 큰 네이티브 목록 피커가 오히려 쓰기 편하다.
- 대체: 기본 select 유지. 쓰더라도 `@media (pointer:fine)`에서만 쓴다.
- 판단: **태블릿 비적용**.

### A10. `interestfor` (interest invokers)
- 기능: hover, 키보드 포커스, 터치 길게 누르기로 "관심"을 감지해 popover(주로 hint)를 연다. `interest-delay-start/end` CSS로 지연을 조절한다.
- 지원: Chrome/Edge 142(2025-10-28), Firefox와 Safari 미지원. ※2차 https://developer.chrome.com/release-notes/142 , https://web.dev/blog/web-platform-10-2025 . 터치에서는 길게 누르기나 `::interest-button` 탭으로 동작한다. ※2차 https://open-ui.org/components/interest-invokers.explainer/ , https://web.dev/articles/taking-interest
- file://: 무관.
- 앱 용도: PC의 열 머리글이나 약어 설명 툴팁.
- 위험: 중. 태블릿의 길게 누르기는 텍스트 선택이나 컨텍스트 메뉴와 충돌한다. 현장 사용자는 hover가 없으므로 정보가 숨겨지는 셈이다.
- 대체: 눈에 보이는 (i) 버튼 + `popovertarget`.
- 판단: PC 전용 보조 기능으로만 쓴다.

### A11. `command` / `commandfor` (invoker commands)
- 기능: `<button commandfor="dlg" command="show-modal">`로 JS 없이 dialog/popover를 열고 닫는다. `--`로 시작하는 커스텀 명령은 `command` 이벤트로 받는다.
- 지원: Chrome/Edge 135, Firefox 144, Safari 26.2. 2025-12 Baseline Newly available. ※2차 https://developer.mozilla.org/docs/Web/API/Invoker_Commands_API , https://web-platform-dx.github.io/web-features-explorer/features/invoker-commands/
- file://: 무관.
- 앱 용도: 정적 마크업(shell.html)의 열기/닫기 버튼, `request-close` 명령으로 cancel 확인 흐름 통일. innerHTML로 만드는 동적 대화상자에도 이벤트 바인딩 없이 쓸 수 있다.
- 위험: 낮음. 구형 Chrome(134 이하)이 남아 있으면 버튼이 무반응이 된다.
- 대체: `if(!('command' in HTMLButtonElement.prototype))`이면 click 위임 핸들러로 같은 동작을 한다.

### A12. Navigation API
- 기능: `navigation.addEventListener('navigate')`로 모든 내비게이션을 가로채고 history 항목을 관리한다.
- 지원: Chrome 102. Firefox 147과 Safari 26.2로 2026-01 Baseline Newly available. ※2차 https://web.dev/blog/baseline-navigation-api , https://web-platform-dx.github.io/web-features-explorer/features/navigation
- file://: 동작은 하겠지만 단일 파일 앱이라 실익이 작다. file://에서 해시 기반 동작은 확인하지 못했다.
- 앱 용도: Android 뒤로가기를 "탭 이동 되돌리기"에 매핑하는 정도. 대화상자의 뒤로가기는 A6(close request)이 이미 처리한다.
- 위험: 중. 뒤로가기를 잘못 가로채면 사용자가 앱을 못 빠져나간다고 느낀다.
- 판단: 보류.

### A13. Web Locks
- 기능: 같은 origin의 탭/워커 사이에서 이름 기반 상호배제. `ifAvailable`이면 잠금을 못 얻을 때 null을 받고, `steal`이면 기존 잠금을 빼앗는다(둘을 같이 쓰면 오류).
- 지원: Chrome 69, Edge 79, Firefox 96, Safari 15.4. Widely available. SecureContext 전용. ※2차 https://developer.mozilla.org/docs/Web/API/Web_Locks_API , https://web-platform-dx.github.io/web-features-explorer/features/web-locks
- file://: 이미 사용 중(54-window-lock.js 등)이므로 동작한다.
- 앱 용도: 현행 유지. 저장 트랜잭션(IndexedDB 쓰기, 자동저장)도 같은 잠금 이름으로 직렬화했는지 점검한다.
- 위험/대체: 현행 대체(localStorage 하트비트)가 있다면 유지.

### A14. Storage Buckets API
- 기능: `navigator.storageBuckets.open(name,{persisted,durability:'strict'|'relaxed'})`로 데이터를 버킷별로 나누고, 축출(eviction) 단위와 내구성을 따로 지정한다. relaxed는 정전 시 마지막 몇 초의 쓰기를 잃을 수 있다.
- 지원: Chromium 122만 지원. ※2차 https://developer.chrome.com/docs/web-platform/storage-buckets , https://wicg.github.io/storage-buckets/explainer
- file://: 미확인. opaque origin 이슈 가능성이 있다.
- 앱 용도: 이론상 "원본 기록(strict, persisted)"과 "캐시/검색 인덱스(relaxed)" 분리.
- 위험: 높음. Chromium 전용이고 기존 IndexedDB 데이터를 이전해야 한다.
- 판단: **도입하지 않음**. 대신 기존 기본 버킷의 IndexedDB 쓰기에 `{durability:'strict'}` 트랜잭션 옵션을 거는 쪽이 같은 이득을 낮은 위험으로 얻는다. 이 옵션은 IDB 표준 옵션이고 Chrome 83부터 지원한다(배경지식).

### A15. `navigator.storage.persist()` / `estimate()`
- 기능: 저장공간 부족 시 축출 대상에서 제외해 달라고 요청한다. Chromium은 프롬프트 없이 휴리스틱으로 자동 허용하거나 거부한다(사이트 참여도, 설치/북마크, 알림 권한). 거부된 뒤에도 다시 요청할 수 있다. ※2차 https://web.dev/articles/persistent-storage , https://groups.google.com/a/chromium.org/d/msg/blink-dev/5Sihi1iAXYc/SISKuRppAwA
- 지원: Chrome 55 이상(배경지식).
- file://: 이미 코드에서 호출 중이지만, **file://는 참여도 점수나 설치 개념이 없어 휴리스틱 결과를 예측할 수 없다.** 실기기에서 `navigator.storage.persisted()` 결과를 기록해야 한다.
- 앱 용도: 시작 시 persist를 요청하고 결과(✔/✖)와 estimate 사용량을 "데이터 안전" 화면(15-data-safety)에 상시 표시한다. ✖이면 "내보내기 백업 주기"를 강하게 안내한다.
- 위험: 낮음.

### A16. OPFS (Origin Private File System)
- 기능: origin 전용 가상 파일시스템. 워커의 `createSyncAccessHandle()`로 빠른 동기 I/O를 한다(전용 워커에서만).
- 지원: OPFS 진입점은 Chrome 86으로 소개되나 108로 적은 자료도 있다. 동기 핸들은 2023-03부터 크로스 브라우저. ※2차 https://web.dev/articles/origin-private-file-system , https://developer.mozilla.org/en-US/docs/Web/API/FileSystemFileHandle/createSyncAccessHandle
- file://: **미확인, 실패 가능성이 있다**(opaque origin이면 SecurityError). 또 file://에서는 `new Worker('x.js')`가 막히므로 Blob URL 워커가 필요하다(배경지식).
- 앱 용도: 백업 스냅샷(압축 JSON)을 IndexedDB와 별도 매체에 이중 보관.
- 위험: 중상. 같은 origin 저장소라서 "사이트 데이터 삭제" 한 번에 IDB와 OPFS가 같이 지워진다. 진짜 백업은 결국 파일 내보내기다.
- 판단: 실기기 테스트 결과가 좋을 때만 2차 사본으로 쓴다.

### A17. Compression Streams
- 기능: 내장 gzip/deflate/deflate-raw 압축.
- 지원: Chrome/Edge 80, Safari 16.4, Firefox 113. 2023-05 Baseline. **`deflate-raw`는 Chrome 103부터.** ※2차 https://developer.mozilla.org/en-US/docs/Web/API/Compression_Streams_API , https://caniuse.com/mdn-api_compressionstream_compressionstream_deflate-raw
- file://: 이미 사용 중.
- 앱 용도: XLSX(zip) 작성에 deflate-raw를 쓰면 파일 크기가 크게 준다. 현재 47-ooxml-writer가 STORE 방식인지 확인할 것. 백업 JSON gzip.
- 위험: 낮음. 미지원이면 STORE(무압축)로 대체한다.

### A18. `text-wrap: balance / pretty`
- 기능: balance는 제목 줄 길이를 균등화한다(Chromium 6줄 이하). pretty는 마지막 줄 고아 단어를 방지한다.
- 지원: balance는 Chrome 114(배경지식), 2024 Baseline. pretty는 Chrome 117. ※2차 https://developer.mozilla.org/docs/Web/CSS/text-wrap , https://developer.chrome.com/docs/css-ui/css-text-wrap-balance
- 앱 용도: 대화상자 제목, 빈 상태 안내 문구, 경고 배너. 한국어는 `word-break: keep-all`과 함께 써야 의미가 있다.
- 위험: 매우 낮음. 대량 셀에 pretty를 걸지 말 것(성능).

### A19. `light-dark()` + `color-scheme`
- 기능: `color-scheme: light dark`일 때 한 선언으로 두 테마 색을 지정한다.
- 지원: Chrome/Edge 123, 2024 Baseline. ※2차 https://web.dev/articles/light-dark , https://web-platform-dx.github.io/web-features-explorer/features/light-dark
- 앱 용도: 19-design-prefs의 테마 토큰을 `--surface: light-dark(#fff,#1c1c1e)` 형태로 단순화. 강제 다크 대신 사용자 선택을 존중한다. 야외 현장은 라이트 고대비가 기본.
- 위험: 낮음. 기존 테마 클래스 체계와 이중 정의가 생기지 않게 한 번에 전환한다.

### A20. CSS nesting
- 지원: Chrome 112, 완화 문법(lookahead) Chrome 120. ※2차 https://developer.chrome.com/blog/css-nesting-relaxed-syntax-update
- 앱 용도: 113KB base.css의 컴포넌트별 정리(빌드 없이). 런타임 이득은 없고 유지보수용이다.
- 위험: 낮음. Chrome 120 미만이 없다는 전제가 필요하다. 대량으로 기계적 변환하다 선택자 특이도가 바뀌지 않게 주의한다.

### A21. `:has()`
- 지원: Chrome 105(배경지식). 이미 76곳에서 사용 중.
- 메모: 큰 목록 컨테이너 상위에 `:has()`를 걸면(예: `body:has(.row.selected)`) 행 변경마다 무효화 비용이 생긴다. 5만 행 영역에 걸린 `:has()`가 있는지 성능 패널로 점검할 것.

### A22. Container queries (size) / container style queries
- 기능: 뷰포트가 아니라 부모 크기나 커스텀 속성 값에 따라 스타일을 정한다.
- 지원: size 쿼리는 Chrome 105(배경지식). style 쿼리(커스텀 속성)는 Chrome 111(caniuse는 partial로 표기), Firefox 151로 2026-05 Baseline Newly available. ※2차 https://web.dev/blog/baseline-digest-may-2026 , https://caniuse.com/css-container-queries-style
- 앱 용도: One UI 8부터 태블릿 가로에서 3앱 분할이 가능해 앱이 폰 폭으로 렌더될 수 있다. ※2차 https://r2.community.samsung.com/t5/Tablets/One-UI-8-0-Android-16/td-p/21242048 (Tab S7+는 One UI 5.1.1이라 해당이 없지만 2분할은 가능하다). 입력 패널과 목록 카드는 `container-type:inline-size`로 폭에 반응하게 한다. style 쿼리로 `--density: compact` 토글을 할 수 있다.
- 위험: 낮음(size), 중하(style).

### A23. Scroll-state queries
- 기능: `container-type: scroll-state`인 요소가 stuck/snapped/scrollable 상태일 때 스타일을 준다.
- 지원: Chrome 133. ※2차 https://developer.chrome.com/blog/css-scroll-state-queries
- 앱 용도: sticky 표 머리글이 붙었을 때만 그림자를 주거나, 목록이 스크롤 가능할 때만 "맨 위로" 버튼을 표시. 장식 목적이다.
- 위험: 낮음. 미지원이면 그림자가 항상 있거나 없다.

### A24. CSS `if()`
- 기능: 속성 값 안에서 `if(style(--x: y): a; else: b)`, `media()`, `supports()`로 조건을 건다.
- 지원: Chrome 137, 타 엔진은 미정. 명세는 초안(Values 5). ※2차 https://developer.chrome.com/blog/if-article , https://www.infoq.com/news/2025/08/chrome-css-if-function
- 판단: **도입하지 않음**. 같은 일을 커스텀 속성과 style 쿼리로 할 수 있다.

### A25. `requestIdleCallback`
- 지원: Chrome 47. Safari는 여전히 미지원. ※2차 https://caniuse.com/mdn-api_window_requestidlecallback , https://web-platform-dx.github.io/web-features-explorer/features/requestidlecallback
- 앱 용도: 검색 인덱스 사전 구축(18-global-search), 통계 갱신, 오래된 저널 정리 같은 비긴급 작업. `{timeout: 2000}`을 반드시 지정한다.
- 위험: 낮음. 태블릿에서 사용자가 계속 스크롤하면 영영 실행되지 않을 수 있으므로 timeout이 필수다.
- 대체: `setTimeout(fn, 200)`. Chromium만 대상이면 `scheduler.postTask(fn,{priority:'background'})`가 더 일관적이다.

### A. Top 8 (가치/위험 순)

| 순위 | 기능 | 가치 | 위험 | 한 줄 이유 |
|---|---|---|---|---|
| 1 | content-visibility:auto + contain-intrinsic-size (블록 단위) | 상 | 하 | 5만 행 레이아웃/페인트 절감, CSS 몇 줄 |
| 2 | scheduler.yield 분할 렌더 + 내보내기 루프 양보 | 상 | 하 | 첫 화면 200행 즉시 표시, 0.74초 체감 제거 |
| 3 | dialog closedby + cancel 확인 | 상 | 하 | 입력 중 Esc/뒤로가기로 인한 데이터 손실 방지 |
| 4 | storage.persist 결과 표시 + IDB `durability:'strict'` | 상 | 하 | 데이터 축출/정전 손실 대비, 상태 가시화 |
| 5 | Popover API(auto/manual/hint) | 중상 | 하 | 메뉴/토스트/자동완성의 z-index·닫기 버그 제거 |
| 6 | @starting-style + allow-discrete (dialog/popover 150~200ms) | 중 | 하 | 상태 변화 인지 개선, JS 없이 |
| 7 | field-sizing:content (textarea) | 중 | 하 | 메모 입력 시 내부 스크롤 제거 |
| 8 | Compression Streams deflate-raw로 XLSX 압축 | 중 | 하 | 내보내기 파일 크기 축소(현재 STORE라면) |

차순위: command/commandfor, anchor positioning, container size queries, light-dark().
비권장: Storage Buckets, CSS if(), 태블릿용 base-select, 태블릿 핵심 정보의 interestfor, 대량 목록 View Transitions.

---

## Part B. 디자인 시스템 동향 (2025-2026)과 채택 가능한 규칙

### B1. Material 3 Expressive (Google, 2025)
- 핵심: duration+easing 대신 스프링(stiffness/damping) 모션을 쓴다. spatial 스프링은 위치·크기·모양 변화에 쓰고 오버슈트가 있을 수 있다. effects 스프링은 색·투명도에 쓰고 튕김이 없다. 약 35개의 모양 토큰과 모핑이 있다. ※2차(전부 제3자 정리, 공식 문서 미확인) https://m3e.kyralabs.dev/foundations/motion/ , https://www.setproduct.com/blog/material-3-expressive-guide , https://ux.detroit3d.com/design-systems/material-design-summary.html
- 터치 타겟: 48x48dp. 시각 요소는 더 작아도 되지만 터치 영역은 48을 유지한다. ※2차 https://saglitz.com/design/material-3 , https://github.com/minop1205/m3-expressive-react/pull/339
- State layer 불투명도: hover 8%, focus 10%, pressed 10%, dragged 16%이고 한 번에 하나만 적용한다. ※2차 https://flutter.googlesource.com/mirrors/flutter/+/95e9bdf0934ff01f80eed685cb17cdbb19b59522/dev/tools/gen_defaults/data/state.json , https://m2.material.io/go/design-states
- 이징: emphasized decelerate = `cubic-bezier(0.05, 0.7, 0.1, 1)`. 지속시간 토큰은 short1 50ms부터 extraLong4 1000ms까지. ※2차 https://camoa.github.io/dev-guides/css/css-craft/motion-design-tokens , https://skill-wiki.github.io/atom/android-compose/rule-motion-easing-tokens
- 채택: 48px 타겟, state layer 수치(`color-mix(in srgb, currentColor 8%, transparent)`, color-mix는 Chrome 111, 배경지식), 감속 이징.
- 회피: 모양 모핑, 튕기는 스프링, 버튼 모양이 상태에 따라 바뀌는 표현. 반복 입력 작업에서 시선이 분산되고, 저사양 태블릿에서 프레임 저하가 생긴다.

### B2. Samsung One UI (7/8) 대형 화면
- 폭 600dp 이상에서는 대화면 레이아웃을 쓰고 폰 레이아웃을 늘리지 않는다. 가로 태블릿은 3분할(triple-pane), 대화면은 표준 내비게이션 드로어. 멀티윈도우에서는 드래그앤드롭을 지원한다. ※2차 https://developer.samsung.com/one-ui/largescreen-and-foldable/large_screen_layout.html
- One UI 8: 가로 3앱 분할(각 앱은 폰 세로형으로 표시), 앱 컨트롤을 측면 확장 메뉴로 이동. ※2차 https://r2.community.samsung.com/t5/Tablets/One-UI-8-0-Android-16/td-p/21242048 , https://www.androidauthority.com/one-ui-8-tablet-ui-improvement-3604214/
- 채택: 1120px 가로에서 "목록 | 상세/입력" 2분할을 기본으로 한다. 입력 버튼 군은 엄지가 닿는 화면 하단과 좌우 가장자리에 둔다(One UI의 "보기 영역 위 / 조작 영역 아래" 원칙, 배경지식). 폭 600px 미만(분할 화면)에서는 container query로 1단 전환.

### B3. Apple Liquid Glass (2025)와 데이터 입력 도구
- NN/g(Raluca Budiu, 2025-10) "Liquid Glass Is Cracked, and Usability Suffers in iOS 26": 위에 겹친 것은 무엇이든 보기 어려워지고, 반짝이는 표면과 움직이는 컨트롤이 사용을 방해한다. NN/g 2025 최다 열람 글 1위. ※2차 https://nngroup.com/articles/liquid-glass , https://www.nngroup.com/articles/top-articles-2025/
- 투명도와 블러로 대비가 떨어진다는 보고가 있다. Reduce Transparency는 부분적인 완화에 그친다. 핵심 텍스트와 컨트롤을 블러 위에 두지 말 것. ※2차 https://developer.apple.com/forums/thread/811219 , https://infinum.com/blog/apples-ios-26-liquid-glass-sleek-shiny-and-questionably-accessible/
- **판단: 이 앱에는 부적합하다.** 현장(서고, 창고 조명, 반사 화면)에서 대비 손실이 치명적이고, `backdrop-filter` 블러는 큰 목록 위에서 스크롤마다 재합성 비용이 든다(배경지식). 현재 base.css에는 backdrop-filter가 없으므로 그대로 유지한다. 허용선은 `::backdrop`의 단색 반투명 딤(블러 없음)까지.

### B4. Microsoft Fluent 2 (PC 관리자 화면 기준)
- 모서리: 기본 4px, 32px 미만의 작은 요소는 2px, 큰 컴포넌트는 8/12px. 선 두께 토큰은 thin 1px, thick 2px. ※2차 https://fluent2.microsoft.design/shapes , https://fluent2.microsoft.design/design-tokens
- 타입 램프는 토큰화(Minus2~Plus6)되어 있다. ※2차 https://learn.microsoft.com/en-us/fluent-ui/web-components/getting-started/styling
- Fluent의 모션 수치와 포커스 링 사양은 검색으로 확인하지 못했다(https://fluent2.microsoft.design/motion 는 원칙만 확인).
- 채택: PC에서는 `@media (pointer:fine)`일 때 행 높이 32~40px와 4px 반경으로 밀도를 높인다.

### B5. GOV.UK Design System / 한국 KRDS
- GOV.UK: 포커스 색은 노랑, 포커스 외곽선 3px. 노랑 + 검정 하단 굵은 테두리로 어떤 배경에서도 WCAG 2.2 1.4.11 비텍스트 대비를 충족한다. ※2차 https://design-system.service.gov.uk/get-started/focus-states , https://frontend.design-system.service.gov.uk/v5/sass-api-reference . 2025-06에 브랜드 리프레시를 시작했고, Frontend 5.13.0(2025-10-10)에서 @media/@container용 Sass 함수를 추가했다. ※2차 https://design-system.service.gov.uk/
- KRDS: 행정안전부 주관, NIA 운영. 2025-01 개시, 디자인 토큰 코드화, KWCAG 2.2 / WCAG 2.1 기반. 서체는 Pretendard GOV. ※2차 https://designcompass.org/2025/01/22/krds-start/ , https://krds.go.kr/html/eng/outline/outline_02.html . 본문 17px/1.5, 버튼 5단계 크기(32/40/48/56/64px, 기본 48)라는 정리도 있으나 **비공식 자료**다. ※2차 https://www.oppadu.com/tools/design-systems-site/brand/krds.html
- 채택: 공공기관 기록물 업무 도구이므로 KRDS 톤(단색 강조 1개, 17px 본문, 48px 기본 버튼)이 사용자 기대와 맞다. 포커스 링은 GOV.UK식 3px 고대비로 통일한다.

### B6. IBM Carbon 데이터 테이블과 상태 패턴
- 행 높이: xs 24, sm 32, md 40, lg 48px(구버전에는 tall 64). 툴바와 배치 액션 바 높이는 행 높이와 맞춘다. 행을 하나 이상 선택하면 표 상단에 배치 액션 바가 나타나고, 취소하거나 선택을 해제하면 종료된다. ※2차 https://carbondesignsystem.com/components/data-table/style , https://v10.carbondesignsystem.com/components/data-table/usage/ , https://github.com/carbon-design-system/carbon/issues/8875
- 스켈레톤: 데이터 테이블처럼 컨테이너나 데이터 기반 컴포넌트에만 쓰고, 토스트·모달·드롭다운에는 쓰지 않는다. 표시 시간은 1~3초. ※2차 https://v9.carbondesignsystem.com/patterns/loading/ . 빈 상태 패턴은 텍스트만 쓰는 편이 나을 때도 있다. ※2차 https://carbondesignsystem.com/patterns/empty-states-pattern/
- 타 시스템 보강: 스켈레톤은 첫 3~5행만 보여 주고, 빈 상태에서도 머리글과 정렬 아이콘을 유지한다. 상태 전환은 `aria-live="polite"`로 알린다. ※2차 https://developer.semrush.com/intergalactic/table-group/table-states/table-states , https://docs.guidewire.com/jutro/documentation/10.13/table-states

### B7. 이 앱에 채택할 구체 규칙 (정리)

| 항목 | 규칙 | 근거 |
|---|---|---|
| 터치 타겟 | 태블릿 주요 조작 48px, 보조 최소 40px. 시각 크기가 작아도 히트 영역은 48. WCAG 2.2 2.5.8 최소 24px(배경지식) | M3 / KRDS(비공식) |
| 현재 상태 | min-height 값이 32~62px 사이 16종으로 흩어져 있다 → 3단계(40/48/56)로 통합 | 소스 grep |
| 밀도 | 태블릿 행 48px, PC 행 32~40px. 밀도 토글은 PC에만 | Carbon, Fluent |
| 모서리 | 현재 3~14px 11종 → 4(입력·표)/8(카드·버튼)/12(대화상자)/999(칩) 4개 토큰 | Fluent 2 |
| 모션 | 피드백 100ms, 등장 150~200ms, 퇴장 100~150ms. 이징 `cubic-bezier(0.05,0.7,0.1,1)`(등장)과 `cubic-bezier(0.3,0,1,1)`(퇴장, 배경지식). 스프링/오버슈트 금지. reduce-motion이면 0 | M3 |
| State layer | hover 8%, focus 10%, pressed 10%, drag 16%. 겹치지 않게 | M3 |
| 포커스 | `:focus-visible { outline: 3px solid #ffdd00(또는 테마 고대비색); box-shadow: 0 0 0 5px #0b0c0c }`처럼 이중 대비. 터치 탭에는 표시하지 않음(focus-visible) | GOV.UK |
| 타이포 | 본문 17px/1.5(태블릿), PC 15~16px. 숫자 열 `font-variant-numeric: tabular-nums`. 한국어 `word-break: keep-all`. 크기 단계 12/14/17/20/24 정도의 5단계 | KRDS(비공식) |
| 데이터 테이블 | sticky 머리글, 선택 시 상단 배치 액션 바(행 높이와 동일), 숫자 우측 정렬, 행 단위 블록 c-v:auto | Carbon |
| 빈 상태 | 머리글 유지 + 한 줄 설명 + 주 행동 1개(예: "새 기록 입력"). 일러스트 없음 | Carbon, Semrush |
| 로딩 | 300ms 미만이면 아무것도 보이지 않게, 300ms~3초면 스켈레톤 3~5행, 3초 이상이면 진행률 + 건수 표시(5만 건 내보내기) | Carbon |
| 오류 | 필드 옆 인라인 오류 + 상단 요약, `aria-live` polite. 저장 실패는 모달이 아니라 지속 배너 + 재시도 | GOV.UK 관행(배경지식) |

### B8. 현장 입력 도구에서 피할 트렌드
1. 반투명/글래스(Liquid Glass): 야외 대비 손실, 블러 합성 비용. NN/g가 사용성 저하를 지적했다.
2. Expressive 모양 모핑과 튕기는 스프링: 반복 입력에서 주의를 분산시키고 저사양 기기 프레임 저하를 부른다.
3. hover 전용 정보(interestfor 툴팁 등): 태블릿에서 정보가 숨겨진다.
4. 커스텀 select로 네이티브 피커 대체: 태블릿에서 큰 피커를 잃는다.
5. 대량 목록의 페이지 전환 애니메이션(View Transitions): 비용만 늘린다.
6. 과도한 여백의 "에어리" 레이아웃: 1120x700에서 한 화면 정보량이 줄어 스크롤이 늘어난다. 밀도는 Carbon md(40)~lg(48) 사이가 적당하다.
7. 저대비 회색 텍스트와 얇은 서체(300 웨이트): 현장 가독성이 떨어진다.

---

## 결론: 이 앱의 우선순위별 구체 변경 10가지

1. **출력 탭 분할 렌더**: 첫 200행을 즉시 그리고 나머지를 1~2천 행씩 `scheduler.yield()`(대체 setTimeout 0)로 이어 붙인다. 렌더 세대 토큰으로 탭을 바꾸면 중단한다. 목표는 첫 표시 0.15초 이하. (A2)
2. **목록 블록화 + `content-visibility:auto; contain-intrinsic-size:auto <블록 예상 높이>`**: 행 100~200개를 블록 div로 묶는다. 스크롤 위치 계산 코드(찾아가기 등)를 함께 점검한다. (A1)
3. **대화상자 닫힘 정책**: 입력/편집 dialog는 `closedby="none"` 또는 `cancel` 이벤트에서 "변경사항 폐기?" 확인. 정보성 dialog는 `closedby="any"`. 지금은 Esc나 Android 뒤로가기로 입력 dialog가 즉시 닫힐 수 있다. (A6)
4. **저장 내구성 가시화**: `storage.persisted()`와 `estimate()` 결과를 데이터 안전 화면과 헤더에 상시 표시하고, 핵심 IDB 쓰기 트랜잭션에 `{durability:'strict'}`를 건다. 실기기 file://에서 persist 결과를 기록한다. (A15, A14 대안)
5. **포커스와 state layer 토큰 통일**: `:focus-visible` 3px 고대비 이중 링, hover 8% / pressed 10% state layer를 `color-mix()` 토큰으로 정리해 17곳 focus-visible 규칙을 하나로 합친다. (B1, B5)
6. **크기·반경 토큰 정리**: min-height 16종을 40/48/56 세 개로, radius 11종을 4/8/12/999 네 개로 통합한다. 태블릿 주요 버튼은 48px 이상. (B7)
7. **팝오버 이관**: 행 메뉴, 토스트, 자동완성 목록을 Popover API(auto/manual)로 옮겨 dialog 위 z-index 문제와 바깥 탭 닫기 코드를 없앤다. 위치는 `@supports`로 anchor positioning, 미지원이면 기존 JS. (A4, A5)
8. **dialog/popover 등장 모션**: `@starting-style` + `transition: opacity .18s cubic-bezier(.05,.7,.1,1), translate .18s, display .18s allow-discrete, overlay .18s allow-discrete`. reduce-motion이면 0. (A7)
9. **XLSX deflate-raw 압축 + 내보내기 진행률**: 47-ooxml-writer가 무압축이라면 `CompressionStream('deflate-raw')`를 적용(미지원이면 STORE)하고, 5만 건 내보내기에 건수 진행률과 취소 버튼을 단다. (A17, A2)
10. **메모 textarea `field-sizing:content`(2~8lh) + 숫자 열 `tabular-nums` + 한국어 `keep-all`·제목 `text-wrap:balance`**: 저위험 CSS 묶음. 덧붙여 입력 패널에 `container-type:inline-size`를 걸어 분할 화면(폭 600px 미만)에서 1단으로 전환한다. (A8, A18, A22)

검증 메모: 위 수치와 버전은 모두 ※2차다. 적용 전에 MDN, caniuse, chromestatus 접근이 허용된 환경에서 3번(closedby의 Android 버전), 4번(file://에서의 persist), A16(OPFS file://)을 우선 재확인할 것.
