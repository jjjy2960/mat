# 웹 디자인 시스템 조사 — 오프라인 단일 HTML 현장 전수조사 앱용 (v93)

조사일: 2026-12-21. 대상: 갤럭시 탭 S7+ 가로(약 1120×610 CSS px, 터치, 가끔 블루투스 키보드) 현장 입력 + PC 관리자.
현재 모습: 청록(teal) 주색, 둥근 카드, 왼쪽 세로 탭 레일, 낮/밤/고대비 스킨.

## 표기 규칙
- **[읽음]**: 제가 해당 URL 본문을 직접 받아 읽었습니다(WebFetch 또는 curl). 단, WebFetch는 요약 모델을 거치므로 원문 문장 그대로는 아닙니다.
- **[CSS 직접]**: 사이트가 실제로 내려주는 CSS·JS 토큰 파일을 curl로 받아 값을 직접 확인했습니다(가장 믿을 만합니다).
- **[스니펫]**: 검색 결과 요약만 보았고 본문은 열지 못했습니다.
- **[기억·미확인]**: 제 사전 지식이며 이번 조사에서 원문을 확인하지 못했습니다. 적용 전에 원문 확인이 필요합니다.
- 읽지 못한 페이지: SAP Fiori 사이트(sap.com, HTTP 403 차단), m3.material.io·m2.material.io(자바스크립트 렌더링이라 본문이 비어 옴), KoboToolbox 도움말(404), 요즘IT KWCAG 글(405).

---

## 1. KRDS (한국 디자인 시스템, 구 「디지털 정부서비스 UI/UX 가이드라인」)

### 1.0 위상과 버전
- 2025년 1월 "디지털 정부서비스 UI/UX 가이드라인"에서 "KRDS"로 이름을 바꾸었고, 행정안전부 주관·NIA 운영 공식 누리집이며 자가 진단용 검증 체크리스트를 제공합니다. [스니펫] https://ditoday.com/?p=138343
- 2024년 6월 정부24·고용노동부·국립중앙도서관·국민건강보험공단·복지로 5곳에 시범 적용되었습니다. [스니펫] https://m.boannews.com/html/detail.html?idx=130321
- 대부분의 컴포넌트·스타일 페이지는 "최초 등록 2025-01-15", Figma 라이브러리 v1.0.0, HTML Component Kit v1.0.1로 표시됩니다. 제가 읽은 것은 2026-12 시점 krds.go.kr 현행판입니다. [읽음] https://www.krds.go.kr/html/site/style/style_02.html
- 개요 페이지는 대상을 "정부 웹·앱 디지털 서비스"로만 적고, **의무 여부·법적 근거·내부 업무시스템 언급은 없습니다.** [읽음] https://www.krds.go.kr/html/site/outline/outline_01.html
- 기관이 에셋을 바꿔 쓰더라도 W3C 웹 콘텐츠 접근성 지침 AA 이상을 충족하는지 확인해야 한다고 적혀 있습니다. 토큰은 primitive / semantic / mode / responsive 컬렉션으로 나뉘고, mode는 light와 high-contrast(선명한 화면 모드) 두 가지입니다. 확장형 스타일을 쓰는 기관은 래디어스 비율 가이드에 맞춰 숫자 변수만 바꾸라고 합니다. [읽음] https://www.krds.go.kr/html/site/outline/outline_02.html
- 검색 결과에서도 법적 의무 적용 근거는 찾지 못했습니다("참고 자료로 배포"라는 표현 위주). [스니펫] https://mois.go.kr/frt/sub/a06/b04/uixInnovation/screen.do

### 1.1 색상 토큰과 대비 규칙
- 팔레트: Primary, Secondary, Gray, Accent(사용 면적 5% 이하), Graphic, System(danger/warning/success/information). 명도 기준 13단계(0~100)입니다. [읽음] style_02
- **"매직 넘버" 대비 규칙**: 단계 차이 40 → 3:1, 50 → 4.5:1, 70 → 7:1, 90 → 15:1. 글자는 기본 모드에서 최소 40, 본문 50 이상이고, 선명한 화면 모드에서는 70, 본문 90입니다. 아이콘은 기본 40 / 선명 70, **입력 폼 테두리는 두 모드 모두 50**입니다. [읽음] https://www.krds.go.kr/html/site/style/style_02.html
- 배경 층 순서: 기본 모드 gray10 → gray0 → gray5 → gray0, 선명한 화면 모드 gray90 → gray100 → gray95 → gray90. 선명 모드에서는 Secondary-70이 Primary와 구분되지 않아 밝은 유사색으로 조정했다고 합니다. [읽음] style_02
- 실제 값 [CSS 직접] https://www.krds.go.kr/resources/css/token/krds_tokens.css (2026-12 수신):
  - primary-5 `#ecf2fe`, primary-10 `#d8e5fd`, **primary-50 `#256ef4`**, primary-60 `#0b50d0`, primary-70 `#083891`, primary-80 `#052561`
  - gray-0 `#ffffff`, gray-5 `#f4f5f6`, gray-10 `#e6e8ea`, gray-20 `#cdd1d5`, gray-50 `#6d7882`, gray-70 `#464c53`, gray-90 `#1e2124`, gray-95 `#131416`, gray-100 `#000000`
  - danger-50 `#de3412`, warning-50 `#9e6a00`, success-50 `#228738`, information-50 `#0b78cb`, point-50 `#d63d4a`
  - 고대비 모드 시맨틱: background-white → gray-100(순수 검정), background-gray-subtle → gray-90, subtler → gray-95, border-gray → gray-70. **KRDS의 고대비 모드는 순수 검정 배경을 씁니다.**

### 1.2 타이포그래피 [읽음] https://www.krds.go.kr/html/site/style/style_03.html
- 서체: 표준형은 국문·영문 모두 **Pretendard GOV**(Pretendard가 아니라 GOV 변형)입니다. 확장형은 고딕 계열(노토 산스, 나눔고딕, 스포카 한 산스)을 권장합니다. krds.go.kr 자체도 jsDelivr의 pretendard-gov v1.3.9 서브셋을 불러옵니다. [CSS 직접] (button 페이지 HTML의 link 태그)
- 굵기: 400/700이 기본입니다. 이상적인 조합은 400·500·700이고 최대 4종까지입니다.
- 줄 간격 150% 이상(em/%로 지정), rem 기준 10px(html 62.5%)입니다.
- **본문 최소 16px 권장, Pretendard GOV가 작게 보여서 기본은 17px**입니다.
- 스케일(PC/모바일, 모두 700·150%): Display L 60/44, M 44/32, S 36/28; Heading XL 40/28, L 32/24, M 24/22, S 19, XS 17, XXS 15.
- Body: L 19, M 17, S 15, XS 13(400/700). Label: 19/17/15/13. Navigation title L 24/22, S 19/17, depth M 17, S 15.
- 큰 텍스트 기준: 24px 이상 또는 굵게 18.66px 이상입니다. 선명 모드 본문은 15:1입니다.
- 15px·13px는 보조 설명·주석용입니다(본문 최소 16px과 구분).

### 1.3 간격과 그리드 [읽음] https://www.krds.go.kr/html/site/style/style_05.html
- 8-point grid입니다. 브레이크포인트: small 360~, medium 768~, **large 1024~**, xlarge 1280~, xxlarge 1440~.
- large: 12~16칼럼, 거터 16(최소)~24(적정), 화면 마진 24px입니다. 표준형 콘텐츠 최대 폭은 1200px입니다.
- 간격 토큰 예: 카드 리스트 gap-7 = 24px, 인풋 가로 조합 gap-5 = 16px, 입력 필드 내부 gap-3 = 8px, 입력 박스 padding-6 = 16px.
- 숫자 스케일 [CSS 직접]: number-3 4px, 5 8px, 7 12px, 8 16px, 9 20px, 10 24px, 12 32px, 14 40px, 16 48px, 17 56px, 18 64px, 20 80px.
- 래디어스 [CSS 직접]: small 4px, medium1·2 6px, medium3·4 8px, large 10px, xlarge 12px.
- 탭 S7+ 가로(1120px)는 KRDS "large" 구간입니다 → 12칼럼, 마진 24, 거터 16~24를 그대로 쓸 수 있습니다.

### 1.4 컴포넌트 규칙
**버튼** [읽음] https://www.krds.go.kr/html/site/component/component_05_02.html
- 위계 3단계: primary(주색으로 채움) / secondary(윤곽선) / tertiary(텍스트)입니다. **채운 버튼은 한 페이지에 한 번만** 씁니다. 그룹 안에서는 크기를 같게 두고 강조는 스타일로 구분합니다.
- 최소 영역은 마우스 17×17px, **터치 44×44px**입니다.
- 포커스링을 바꾸면 인접 배경과 3:1 이상이어야 합니다. **데이터를 보내는 버튼은 두 번째 누름을 무시합니다.** 레이블은 동사형("완료·닫기·취소·추가·삭제"는 예외)입니다.
- 아이콘만 있는 버튼은 설정·닫기처럼 널리 아는 경우에만 씁니다. 아이콘이 있는 버튼이 없는 버튼보다 강조가 높아야 합니다.
- 높이 [CSS 직접] (output.css의 .krds-btn): xsmall 32 / small 40 / **medium 48** / large 56 / xlarge 64px. 텍스트 버튼은 20/24/32/40px. medium 좌우 패딩은 16px, 래디어스는 6px입니다.
- 비활성 상태의 시각 규칙은 페이지에 없습니다. [읽음]

**텍스트 입력** [읽음] https://www.krds.go.kr/html/site/component/component_09_03.html
- 모든 필드에 레이블을 붙이고 가능하면 `<label>`을 씁니다. placeholder는 레이블·도움말을 대신할 수 없습니다. 길이가 예측 가능한 값(우편번호·전화)은 최대 길이에 맞춰 폭을 고정합니다.
- 상태: `.is-error`, `.is-success`, 정보 메시지가 있습니다. 필드와 인접 배경 대비는 3:1 이상입니다. 복사·붙여넣기를 막지 않고, 반복 입력 정보는 자동완성을 지원합니다.
- 높이 [CSS 직접]: small 40 / **medium 48** / large 56 / xlarge 80px, textarea 144px. 셀렉트도 40/48/56입니다.

**탭** [읽음] https://www.krds.go.kr/html/site/component/component_04_10.html
- 6개를 넘기지 않습니다. 선택 상태는 색만으로 표시하지 않고 밑줄·1px 이상 테두리 차이·인디케이터를 함께 씁니다. tablist/tab/tabpanel, aria-selected, aria-controls를 씁니다. 키보드는 Tab/Enter만 명시되어 있고 화살표 키 규정은 없습니다.
- 높이 [CSS 직접]: 기본 48px, full형 56px.
- 비교가 필요하거나 순서가 중요한 단계(마법사)에는 쓰지 말라고 합니다.

**사이드 메뉴** [읽음] https://www.krds.go.kr/html/site/component/component_03_04.html (최근 변경 2025-03-05)
- 계층은 최대 2수준입니다. 화면이 5개 미만이거나 넓은 본문이 필요하면 쓰지 않습니다. 화면 폭이 부족하면 숨깁니다.
- 현재 위치는 시각 표시와 함께 `aria-current="page"`로 알립니다. `nav` + `aria-label="사이드 메뉴"`, 펼침 상태는 aria-expanded로 전달합니다. 너비 수치는 없습니다.

**표** [읽음] https://www.krds.go.kr/html/site/component/component_04_11.html
- 수량(개수·%·용량)은 오른쪽 정렬, 명목값(텍스트·날짜·전화·우편번호)은 왼쪽 정렬입니다. **빈 셀은 비워 두지 않고 "-"로 표시합니다.** 셀 텍스트는 3줄 이내입니다.
- 행은 디바이더로 구분하고 **열 구분선은 지양합니다.** 줄무늬 규정은 없습니다. 행·셀은 기본적으로 대화형이 아닙니다.
- caption, th scope를 씁니다. 복잡한 표는 가로 스크롤과 첫 열 고정으로 처리하고, 스크롤은 버튼으로도 조작할 수 있어야 합니다. 데이터가 많으면 정렬·검색·필터를 제공합니다. 행 높이 수치는 없습니다.

**배지** [읽음] https://www.krds.go.kr/html/site/component/component_04_06.html (변경 2025-02-04, 2025-04-22)
- outline / solid(bg) / pastel(bg-light) 3종에 primary·secondary·gray·point·danger·warning·success·information·disabled 변형이 있습니다. 크기는 large·medium·small입니다.
- **주색을 배지 배경으로 쓰지 않습니다(버튼으로 오인).** 한 항목에 배지는 하나, 줄바꿈 금지, 999 초과는 "999+"로 씁니다. **클릭 가능하게 만들지 않습니다.** 텍스트 대비는 4.5:1입니다.
- 높이 [CSS 직접]: 기본 24px, large 32px.

### 1.5 접근성(KWCAG 2.2)
- KWCAG 2.2 = KS X OT0003:2022, 4원칙·14지침·33검사항목입니다. [스니펫] https://glama.ai/mcp/servers/SWJoong/SWWA , https://yozm.wishket.com/magazine/detail/1942
- 컨트롤은 "대각선 6.0mm 이상" 크기와 간격으로 제공하고, 문자 단축키는 끄기·재지정·초점 시에만 활성 중 하나를 만족해야 합니다. [스니펫] (위 요즘IT 글. 단, 그 글의 조항 번호 표기가 어긋나 보입니다)
- 2.2판에서 초점 표시, 드래그 대체, 일관된 도움말 등이 강화되었습니다. [스니펫]
- 조항 번호(6.1.2 초점 이동과 표시, 6.1.3 조작 가능, 6.1.4 문자 단축키, 7.3.3 접근 가능한 인증, 7.3.4 반복 입력 정보 등)는 [기억·미확인]입니다. KS 원문 대조가 필요합니다.
- KRDS 각 컴포넌트 페이지는 KWCAG 2.2 항목과 WCAG 2.1 항목을 함께 근거로 듭니다(예: 입력 필드 → "초점 이동과 표시", Focus Visible). [읽음] component_09_03

### 1.6 내부 행정·업무 도구 관련 언급
- KRDS 개요·디자이너 시작하기 페이지에는 내부 업무시스템 언급이 **없습니다.** [읽음] outline_01, outline_02
- 컴포넌트 목록에도 데이터 그리드·밀도 모드·관리자 대시보드 같은 업무 도구용 항목이 없습니다(표·구조화 목록·도움 패널 정도). [읽음] https://www.krds.go.kr/html/site/component/component_summary.html

### 1.7 공공기관이 이 앱에 기대할 만한 것 (제 판단)
1. **접근성 AA 수준**: 대비 4.5:1(본문)·3:1(테두리·아이콘·포커스), 키보드 조작, 보이는 포커스, 레이블 연결. 기관 감사·인증(웹 접근성 품질 인증)에서 가장 먼저 보는 부분입니다. 내부 도구라도 이것이 가장 기본적인 기대입니다.
2. **Pretendard GOV 17px 본문**과 KRDS 스케일: "정부 화면처럼 보인다"는 인상을 줍니다. 단일 HTML·오프라인이라 폰트를 내장해야 하며, 크기 부담이 있으면 시스템 폰트 폴백도 허용 범위로 봅니다.
3. **선명한 화면 모드(고대비)** 제공: KRDS에 정식 모드로 있어서, 앱의 고대비 스킨이 이 요구를 이미 충족하는 셈입니다.
4. 버튼 3위계·채운 버튼 1개, 배지 비대화형, 표의 정렬·"-" 규칙: 비용이 거의 없어 바로 맞출 수 있습니다.
5. 청록 주색을 KRDS 파랑(#256ef4)으로 바꿀 의무는 없습니다. 확장형은 기관 색을 허용하되 **대비 규칙(매직 넘버)을 지키는 것**이 핵심입니다. [읽음 기반 추론]

---

## 2. 고밀도 업무·데이터 입력 디자인 시스템 — 수치 비교

| 항목 | Carbon | Fiori | Fluent 2 | Atlassian | GOV.UK | M3 | KRDS |
|---|---|---|---|---|---|---|---|
| 입력 높이 | 24/32/40/48 | cozy 44 / compact 32(행·툴바) | 24/32/40* | 32* | 40* | 56(텍스트 필드)* | 40/48/56/80 |
| 버튼 높이 | 24/32/40/48/64/80 | 위와 같음 | 24/32/40* | 32·compact 24* | 40* | XS32/S40/M56/L96/XL136* | 32/40/48/56/64 |
| 표 행 높이 | 24/32/40/48/64 | compact 32 | — | — | — | — | 수치 없음 |
| 기준 단위 | 8(2·4 보조) | rem | 4 | 8* | 5* | 4dp | 8 |
(* = [기억·미확인] 또는 본문 미확인)

### 2.1 IBM Carbon (v11, @carbon/themes 11.88.0, 페이지 최종 수정 2026-09-30)
- 데이터 테이블 행: xs 24 / sm 32 / md 40 / lg 48 / xl 64px. 열 간격·헤더 좌우 패딩은 16px($spacing-05)입니다. 열 머리글 14px SemiBold, 행 14px Regular입니다. **행 구분은 하단 1px `$border-subtle`**, 줄무늬는 `$layer-accent`입니다. [읽음] https://carbondesignsystem.com/components/data-table/style/
- 텍스트 입력: 24/32/40/48px. **아래 테두리 1px만**($border-strong) 두고 배경은 `$field` 채움입니다. 포커스·오류는 2px입니다. 레이블·도움말은 12px입니다. [읽음] https://carbondesignsystem.com/components/text-input/style/
- 버튼 위계: primary(페이지당 1개, 헤더·모달·사이드패널 제외) / secondary(primary와 짝지어 "취소·뒤로"용, 단독·긍정 행동 금지) / tertiary(윤곽선) / ghost(가장 약함, 투명 배경) / danger(primary·tertiary·ghost 3형). 데이터 테이블·마법사·대화상자의 버튼은 오른쪽 정렬, 전체 페이지 폼은 왼쪽 정렬입니다. [읽음] https://carbondesignsystem.com/components/button/usage/
- 버튼 높이: XS 24, S 32, M 40, L 48, XL 64, 2XL 80. ghost는 `$link-primary` 글자에 hover 시 `$background-hover` 배경이 깔립니다. 포커스는 `$focus` 테두리와 1px `$focus-inset` 안쪽 그림자입니다. [읽음] https://carbondesignsystem.com/components/button/style/
- 층(layering): base → layer-01 → 02 → 03을 차례로 쌓고, 필드·테두리 토큰도 층 번호에 맞춥니다(예: field-03 + border-strong-03). [읽음] https://carbondesignsystem.com/elements/color/usage/
- 실제 값 [CSS 직접] (unpkg @carbon/themes 11.88.0 js/generated/themes):
  - White: background #ffffff, layer-01 #f4f4f4, layer-02 #ffffff, layer-03 #f4f4f4, border-subtle-01 #c6c6c6, focus #0f62fe ([읽음] tokens 페이지)
  - **g100: background #161616, layer-01 #262626, layer-02 #393939, layer-03 #525252**, border-subtle-01 #525252, text #f4f4f4 / #c6c6c6, focus #ffffff, focus-inset #161616
  - g90: background #262626, layer 01/02/03 #393939 / #525252 / #6f6f6f
  - → 다크 테마는 **순수 검정이 아니며, 위 층일수록 밝아집니다.** 라이트 테마는 흰색↔회색을 번갈아 씁니다.

### 2.2 SAP Fiori (cozy / compact)
- 사이트가 403으로 막혀 본문은 읽지 못했습니다. 아래는 검색 요약입니다. [스니펫] https://www.sap.com/design-system/fiori-design-web/v1-151/foundations/visual/cozy-compact
  - cozy 기본 터치 영역은 **2.75rem(44px)**이고, compact에서는 행·툴바가 **2rem(32px)**까지 줄며 컴포넌트도 작아 보입니다(v1.151). 구판(v1.71)은 cozy 3rem → compact 2rem이었습니다.
  - **cozy = 터치, compact = 마우스·키보드**입니다. 밀도 클래스(`sapUiSizeCozy`/`sapUiSizeCompact`)는 컨트롤이 아니라 부모 컨테이너에 붙이고, `Device.support.touch`로 고릅니다. **한 페이지 안에서 밀도를 섞지 않습니다.**
  - 시각 크기가 최소 터치 영역보다 작아도 되며, 터치 영역은 보통 보이는 요소보다 큽니다.
- 버튼 유형(Emphasized / Default / Transparent / Accept·Reject / Attention)은 [기억·미확인]입니다.
- → 이 앱에 대입하면 **현장 태블릿 = cozy(44), PC 관리자 = compact(32)**이고, 기기 감지로 루트 클래스를 바꾸는 방식입니다.

### 2.3 Microsoft Fluent 2
- 버튼: primary는 레이아웃당 하나이고, 다른 동작의 위 또는 왼쪽에 둡니다. 우선순위가 같은 버튼이 셋 이상이면 모두 중립 배경으로 두고, 사소한 동작이 많으면 모두 outline / subtle / transparent로 둡니다. [읽음] https://fluent2.microsoft.design/components/web/react/core/button/usage
- 간격 램프(4px 기준): 0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 36, 40, 48, 52, 56. 브레이크포인트 x-large 1024–1365입니다. 터치 최소 44×44(웹·iOS), 48×48(Android)입니다. [읽음] https://fluent2.microsoft.design/layout
- **"간격으로 그룹을 나타내며, 올바른 간격이면 선이나 구분 요소 없이 논리적 구획이 생긴다"**고 적혀 있습니다. [읽음] 같은 페이지
- 포커스는 컨트롤 색을 바꾸지 않고 **컨테이너에 더 두꺼운 스트로크**를 줍니다(마우스와 키보드를 구분). [읽음] https://fluent2.microsoft.design/color
- 그림자는 key + ambient 2겹이고 shadow2/4/8/16/28/64 램프입니다. 다크 모드는 그림자 불투명도를 높입니다(예: 14% → 28%). **Windows에서는 key 그림자 대신 스트로크로 외곽을 그립니다.** [읽음] https://fluent2.microsoft.design/elevation
- 다크 중립 배경 [CSS 직접] (unpkg @fluentui/tokens lib/alias/darkColor.js, global/colors.js): Background1 = grey16 #292929, Background2 = grey12 #1f1f1f, Background3 = grey8 #141414, Background4 = grey4 #0a0a0a, Background5 = black, Background6 = grey20 #333333. 포커스 스트로크(colorStrokeFocus2)는 white입니다. → **기본 표면은 #292929이고, 검정은 가장 아래층에만 씁니다.**
- 컨트롤 높이 small 24 / medium 32 / large 40은 [기억·미확인]입니다(사용법 페이지에 수치 없음).
- 접근성: AA, 큰 텍스트 18.5px bold / 24px, 비텍스트 3:1, 400% 확대 재배치, 대화상자를 닫은 뒤 포커스를 잃지 않기. 고대비 언급은 없습니다. [읽음] https://fluent2.microsoft.design/accessibility

### 2.4 Atlassian
- "페이지나 영역에 primary 버튼(CTA)은 하나만" 둡니다. 좁은 레이아웃에는 compact 버튼을 씁니다. 집중 작업·모달은 오른쪽 정렬, 전체 페이지 폼은 왼쪽 정렬입니다. [읽음] https://atlassian.design/components/button/usage
- 표면 4단계: sunken(칸반 열 같은 바탕 웰, 기본 표면 위에서만) / default / raised(움직이는 카드, 반드시 shadow.raised와 짝) / overlay(모달·드롭다운, shadow.overlay와 짝). [읽음] https://atlassian.design/foundations/elevation
- **"그룹핑에는 raised 대신 여백이나 테두리를 우선한다. raised 표면은 시각 소음을 더한다."** 평평한 카드는 surface + 테두리로 만듭니다. 스크롤 콘텐츠(고정 헤더 등)에는 테두리를 기본으로 씁니다. [읽음] 같은 페이지
- **다크 모드에서는 그림자가 잘 안 보이므로 표면 색이 높이를 표현하고, 높을수록 밝아집니다.** [읽음] 같은 페이지
- 버튼 높이 32 / compact 24, 8px 간격 기준은 [기억·미확인]입니다.

### 2.5 GOV.UK Design System (GOV.UK Frontend v6.4.0, 2026-07)
- 버튼: 기본(초록, 주 행동)은 페이지당 하나이고, secondary·warning(되돌리기 어려운 행동, 확인 단계 추가, 빨강에만 의존 금지)·inverse가 있습니다. **비활성 버튼은 가급적 피합니다(대비가 낮고 혼란을 줌).** 주 버튼은 폼 왼쪽 끝에 맞춥니다. `data-prevent-double-click="true"`로 중복 제출을 막되 서버에서도 막습니다. v6.0.0(2026-02)부터 기본이 `<button>`입니다. [읽음] https://design-system.service.gov.uk/components/button/
- 텍스트 입력: 레이블은 위, 콜론 없음. **고정 폭 클래스 width-20/10/5/4/3/2(글자 수)**와 유동 폭(full~one-quarter)이 있습니다. 오류는 입력 위에 두고 aria-describedby로 연결합니다. 참조번호에는 `spellcheck="false"`, 정수에는 `inputmode="numeric"`, 소수에는 `decimal`을 씁니다(음수 가능하면 inputmode 생략). 단위 접두·접미사는 입력 밖에 둡니다. [읽음] https://design-system.service.gov.uk/components/text-input/
- 질문 페이지: 한 페이지에 하나씩 묻습니다. 레이블·legend를 페이지 제목으로 씁니다. 버튼은 "Next"가 아니라 "Continue"이고 왼쪽 정렬입니다. **진행 표시는 연구로 필요가 확인될 때만** 넣습니다. 같은 정보를 두 번 묻지 않고 앞 답을 미리 채웁니다. 선택 항목은 "(optional)"로 표시하고 별표는 쓰지 않습니다. [읽음] https://design-system.service.gov.uk/patterns/question-pages/
- 포커스: 노랑+검정, 링크는 두꺼운 밑줄, 입력은 두꺼운 검정 테두리입니다. 어떤 배경에서도 WCAG 2.2 1.4.11(3:1)을 만족하도록 설계되었고, `$govuk-focus-width` 변수를 씁니다. #ffdd00 값은 이 페이지에 없어 [기억·미확인]입니다. [읽음] https://design-system.service.gov.uk/get-started/focus-states/

### 2.6 Material 3 / M3 Expressive
- 밀도: 0 / −1 / −2 / −3 단계이고 한 단계에 4dp씩 줄어듭니다. **터치가 주된 곳에는 적용하지 않습니다.** 터치 목표는 48dp 이상입니다. [읽음 — 단, 페이지가 JS 렌더링이라 짧은 요약만 받았습니다] https://m3.material.io/foundations/layout/understanding-layout/density
- 버튼 5종(강조 순): elevated → filled → filled tonal → outlined → text. Expressive 업데이트로 크기 5종(XS / S(기본) / M / L / XL)이 생겼고, S 버튼 좌우 패딩은 16dp를 권장합니다(24dp는 폐기). [CSS 직접 아님, 원문 md 직접 읽음] https://github.com/material-components/material-components-android/blob/master/docs/components/CommonButton.md
- 크기별 높이 XS 32 / S 40 / M 56 / L 96 / XL 136dp는 [기억·미확인]입니다.
- **톤 표면**: M3는 1.11.0-alpha02부터 "Surface와 Primary를 섞던 elevation overlay" 대신 surfaceContainerLowest/Low/(기본)/High/Highest, surfaceDim/Bright 역할을 씁니다. 다크 톤: surface N6, Lowest N4, Low N10, Container N12, High N17, Highest N22, Bright N24. 라이트: N98 / 흰색 / N96 / N94 / N92 / N90. [원문 md 직접 읽음] https://github.com/material-components/material-components-android/blob/master/docs/theming/Color.md
  → **다크에서도 검정(N0)이 아니라 N4~N24 범위의 톤을 쓰고, 층이 높을수록 밝게** 합니다.

### 2.7 Samsung One UI (태블릿)
- 창 크기: Compact <600dp / Medium 600–840 / **Expanded ≥840dp(태블릿 가로·세로)**. "600dp 이상이면 대화면 레이아웃"을 씁니다. 메뉴를 콘텐츠와 함께 보이게 둡니다(화면 전환 없이). 그리드로 정보를 더 보여 줍니다. 짧은 작업은 전체 화면 대신 작은 팝업으로 처리합니다. 큰 기기를 쥔 손이 닿는 곳에 컨트롤을 둡니다(카메라 앱은 하단 대신 오른쪽). 버전·날짜 표기는 없습니다(© 2026). [읽음] https://developer.samsung.com/one-ui/largescreen-and-foldable/large_screen_layout.html
- 화면 위쪽은 보기 영역(제목), 아래쪽은 상호작용 영역입니다. 팝업은 그것을 연 요소 근처에 띄워 손가락 이동을 줄입니다. 태블릿 가로에서는 3분할, 내비게이션 레일·드로어를 씁니다. [스니펫] https://developer.samsung.com/one-ui/overview.html , https://developer.samsung.com/one-ui/largescreen-and-foldable/intro.html
- One UI 7/8 전용 태블릿 지침은 찾지 못했습니다. 한국어 One UI 가이드 PDF는 구판으로 보입니다. [스니펫] https://www.design.samsung.com/kr/contents/one-ui/download/oneui_design_guide_kor.pdf
- → 1120px 가로 = Expanded입니다. 왼쪽 레일 + 목록 + 상세 구성이 삼성 지침과 맞습니다. 다만 주요 버튼을 **오른쪽 아래(엄지 영역)**에 두는 것을 검토할 만합니다.

---

## 3. 태블릿 현장 입력 UX 사례

### 3.1 ODK Collect (KoboToolbox도 ODK/Enketo 계열 — Kobo 문서는 404로 미확인)
- 이동: 좌우 스와이프 또는 Next/Back 버튼(둘 다 기본 켜짐)이고 설정으로 하나만 쓸 수 있습니다. [읽음] https://docs.getodk.org/collect-filling-forms/
- **저장: 화면을 넘길 때마다 자동 저장하고, 앱 전환·강제 종료 때도 저장합니다.** 비정상 종료 뒤 다음에 열면 "복구/폐기"를 묻습니다. 초안(Drafts) → 완료(Finalize, 잠금) → 전송 대기(Ready to send) 흐름입니다. [읽음] 같은 페이지
- 진행 표시는 따로 없고, 오른쪽 위 "점프" 화면(전체 질문 요약 목록)에서 아무 질문으로나 이동합니다. 반복 그룹은 "추가"로 늘리고 길게 눌러 삭제합니다. v2023.2.0부터 "오류 확인(Check for errors)"이 있습니다. [읽음] 같은 페이지
- **반복 입력 핵심 기능 `${last-saved#필드}`**: 직전에 저장한 기록의 값을 기본값으로 채웁니다(예: 같은 구역·같은 거리). 첫 기록은 빈칸입니다. 기본값에만 쓰기를 권장합니다. 직전 기록 전체가 기기에 **암호화 없이** 남으므로 민감 정보에는 쓰지 않습니다. Collect v1.21.0+입니다. [읽음] https://docs.getodk.org/form-logic/
- 앞 답에서 기본값을 만들 때 calculation만 쓰면 사용자 수정을 덮어쓰므로 trigger와 함께 씁니다. [읽음] 같은 페이지

### 3.2 Esri Survey123 / Field Maps
- Survey123 "즐겨찾기 답(Set as favorite answers)": 평소 답으로 한 건을 채우고 지정하면 별 아이콘이 붙고, "Paste answers from favorite"로 새 건에 붙여 넣습니다. 반복·위치 질문은 제외됩니다. [읽음] https://doc.esri.com/en/arcgis-survey123/latest/capture/field-app/quickreferencegetanswers.html
- 폴더: **Drafts(주황 숫자) / Outbox(초록 숫자, Send로 일괄 전송) / Sent**. 이름·제출일·거리로 정렬하고 값으로 검색합니다. 바코드로 기존 기록을 찾아 채운 상태로 엽니다. [읽음] 같은 페이지
- Field Maps: 이전 피처를 선택해 "피처 복사(속성·도형·둘 다)"로 반복 입력합니다. Field Maps Designer의 Feature actions에서 켭니다. "직전 값 자동 채움"은 기본 기능이 아니라 사용자 요청 상태입니다(2023 아이디어 글). [스니펫] https://community.esri.com/t5/arcgis-field-maps-questions/quot-load-last-quot-capability-when-collecting/m-p/1239497 , https://community.esri.com/t5/arcgis-field-maps-ideas/store-previous-recurring-values-in-field-maps/idi-p/1252881

### 3.3 박물관·도서관 소장품 점검 앱
- Argus Mobile: 소장품 바코드 → 위치 바코드 순으로 스캔한 뒤 탭 한 번으로 위치를 지정합니다. 점검 목록은 공유 "저장된 검색(preset)"으로 씁니다. [스니펫] https://apps.apple.com/app/id1469290659
- Lucidea Inventory Manager: 위치 바코드나 위치 ID로 여러 소장품의 점검 결과를 한 번에 기록하고 발견 여부·점검자·날짜·메모를 남깁니다. [스니펫] https://appadvice.com/app/lucidea-inventory-manager/6698850105
- 앨버타대 바코드 프로젝트(2016–17): 상자에 바코드를 붙여 상자 안 물품이 위치를 **상속**하게 했습니다(Axiell Move). 소장번호의 길이·특수문자 인코딩 문제를 지적했습니다. [스니펫] https://ualberta.ca/museums/news/2017/january/barcoding-project-using-containers-and-assessing-the-database.html
- MuseumPlus Scan: 온·오프라인 모두 동작합니다. [스니펫] https://apps.apple.com/mx/app/museumplus-scan/id6737059842
- (대부분 업체 소개 자료라 자기 주장입니다.)

### 3.4 정리 — 반복 입력 / 키보드 / 저장 피드백 / 진행
- **반복 입력**: ① 직전 값 기본 채움(ODK last-saved) ② 즐겨찾기 묶음 붙여넣기(Survey123) ③ 직전 건 복사(Field Maps) ④ 상위(위치·상자) 값 상속(박물관 앱). 이 앱의 "서가·칸" 같은 상위 맥락은 ④ 방식으로 고정하고 한 건마다 다시 묻지 않는 것이 맞습니다.
- **키보드가 올라올 때**: Chrome 108(2022-11)부터 안드로이드 크롬은 화상 키보드가 떠도 **레이아웃 뷰포트를 줄이지 않고 visual viewport만 줄입니다.** 그래서 `position:fixed` 하단 버튼이 키보드에 가려질 수 있습니다. `<meta name="viewport" content="..., interactive-widget=resizes-content">`로 예전 동작(레이아웃까지 줄임)을 고를 수 있습니다(값: resizes-visual 기본 / resizes-content / overlays-content). iOS·WebView는 해당하지 않습니다. [읽음] https://developer.chrome.com/blog/viewport-resize-behavior
  - 610px 높이에서 키보드가 올라오면 남는 높이는 약 250~300px로 추정됩니다(삼성 키보드 높이에 따라 다름, [추정]). 저장 버튼과 현재 필드만 보이도록 상단 헤더를 접는 설계가 필요합니다.
- **저장 피드백**: ODK = 화면 넘김마다 조용히 자동 저장 + 복구 프롬프트. Survey123 = 폴더별 색 숫자 배지(초안 주황·보낼 것 초록). GOV.UK = 저장하면 버튼 레이블을 "Save and continue"로 하고, 중복 제출을 막고, 느리면 로딩 표시. KRDS = 전송 버튼 두 번째 누름 무시.
- **진행**: ODK는 진행 막대 대신 "점프" 요약 목록을 쓰고, GOV.UK는 진행 표시를 선택 사항으로 둡니다. → 현장 전수조사에는 "%"보다 **"이 서가 23/40칸 완료"처럼 셀 수 있는 단위의 남은 양**이 더 쓸모 있다고 판단합니다(제 판단).

---

## 4. 무거운 테두리 없이 위계 만들기

- Fluent 2: 간격이 기본 그룹핑 수단이고, 올바른 간격이면 선·구분 요소가 필요 없습니다. 주변 여백이 크면 중요도가 올라갑니다. [읽음] https://fluent2.microsoft.design/layout
- Atlassian: 그룹핑에는 raised 대신 여백·테두리를 씁니다. sunken 웰(바탕보다 한 단계 어두운 면)로 묶습니다. sunken은 기본 표면 위에서만 쓰고 카드 안에 중첩하지 않습니다. [읽음] https://atlassian.design/foundations/elevation
- Carbon: 층 토큰을 번갈아 쓰고(흰 ↔ #f4f4f4) 필드도 채움 배경 + 아래 테두리 1px만 둡니다. 표 행은 하단 1px subtle 디바이더만 둡니다. [읽음] data-table/style, text-input/style, color/usage
- KRDS: 표는 행 디바이더만 쓰고 열 구분선은 지양합니다. 배경 층은 gray10 → gray0 → gray5 → gray0 순서로 **톤으로** 구분합니다. [읽음] component_04_11, style_02
- M3: 톤 표면(surfaceContainer Low~Highest)으로 영역을 구분하고 그림자·오버레이 대신 씁니다. [원문 md 읽음] Color.md
- **조용한 버튼 단계**: Carbon ghost(투명, hover 시 배경 깔림) / Fluent subtle·transparent(사소한 동작이 많을 때 전부) / KRDS tertiary(텍스트) / M3 text / GOV.UK secondary. 공통점은 "채운 버튼 하나 + 나머지는 윤곽 또는 투명"입니다.
- 이 앱에 대입(제안):
  1. 카드 안의 카드는 테두리 대신 **한 단계 다른 표면 톤**으로 처리합니다. 바깥 카드는 테두리 없이 그림자 0 + 바탕과 톤 차이만 둡니다.
  2. 필드는 Carbon처럼 **채움 배경 + 1px 아래선** 또는 KRDS처럼 **gray-50급(바탕 대비 3:1) 테두리 하나**만 둡니다. 둘 중 하나를 고르되 KRDS "입력 테두리 50" 규칙(3:1)은 반드시 지킵니다.
  3. 표 행은 하단 1px 디바이더만 두고 열 선은 없앱니다. 숫자는 오른쪽 정렬, 빈칸은 "-"입니다.
  4. 무리 사이 간격 24px, 무리 안 간격 8~16px(KRDS gap-7 / gap-5 / gap-3)입니다.

---

## 5. 다크 모드·고대비 모드

### 5.1 다크 표면
- 순수 검정을 피하고 층이 오를수록 밝아집니다:
  - Carbon g100: #161616 → #262626 → #393939 → #525252 [CSS 직접]
  - Fluent dark: 기본 #292929, 아래층 #1f1f1f / #141414, 최하층만 검정 [CSS 직접]
  - M3 dark: surface N6, 컨테이너 N4~N22 [원문 md 읽음]
  - Atlassian: 다크에서는 표면 색이 높이를 표현하고 높을수록 밝습니다 [읽음]
  - Material 2의 #121212 권장, 고도별 흰 오버레이, 텍스트 87% / 60% / 38%는 [기억·미확인]입니다(m2 사이트 렌더링 실패).
- 다크에서는 그림자 불투명도를 높이거나(Fluent 14% → 28%) 그림자 대신 표면 톤을 씁니다. [읽음] fluent elevation

### 5.2 고대비(선명한 화면) 모드
- KRDS 선명한 화면 모드: **배경은 순수 검정(gray-100)**, 본문 15:1(90단계 차이), 글자 최소 70단계(7:1), 아이콘 70, 입력 테두리 50입니다. [읽음 + CSS 직접] → "다크 = 짙은 회색, 고대비 = 검정"으로 **두 스킨을 구분하는 근거**가 됩니다.
- Windows 강제 색상(forced-colors: active): color·background·border·outline 색을 시스템 색으로 덮어쓰고, **box-shadow·text-shadow는 none으로 강제**됩니다. 시스템 색은 Canvas / CanvasText / LinkText / GrayText / Highlight / HighlightText / ButtonText / ButtonFace입니다. 별도 디자인을 만들지 말고 작은 보정만 하라고 권합니다. Baseline 2022-09입니다. [읽음] https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors , https://blogs.windows.com/msedgedev/2020/09/17/styling-for-windows-high-contrast-with-new-standards-for-forced-colors/
- **투명 outline 기법**: 포커스를 box-shadow로만 그리면 강제 색상에서 사라집니다. `outline: 2px solid transparent`를 함께 두면 강제 색상에서 시스템 색으로 바뀌어 보입니다. [읽음] Edge 블로그
- 주의 [CSS 직접]: **KRDS 자체 포커스가 `box-shadow: 0 0 0 0.4rem`(4px) 방식**이라(output.css `--krds-box-shadow-outline`) 그대로 베끼면 강제 색상에서 포커스가 사라질 수 있습니다. 투명 outline을 함께 둬야 합니다.
- WCAG 2.2 포커스 외관(2.4.13, AAA): 포커스 표시 면적이 **2 CSS px 두께 테두리 이상**이고, 포커스 전후 같은 픽셀의 대비 변화가 3:1 이상이어야 합니다. 안쪽에 그리면 더 두꺼워야 합니다. [읽음] https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html
- WCAG 2.2 목표 크기(2.5.8, AA): 24×24 CSS px 이상 또는 24px 원 간격 예외가 있고, 2.5.5(AAA)는 44×44입니다. [읽음] https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- Carbon 다크 포커스: #ffffff 테두리 + #161616 안쪽선(2색 포커스로 어떤 배경에서도 보임). [CSS 직접] g100.js

---

## 이 앱에 바로 쓸 만한 점 10개

1. **입력·버튼 높이를 기기별 2단계 밀도로 나눕니다.** 태블릿(터치) = 48px(KRDS medium 입력·버튼, 터치 최소 44), PC 관리자 = 32~40px(Fiori compact 2rem, Carbon sm/md). 밀도 클래스는 `<html>`에 한 번만 붙이고 한 화면에서 섞지 않습니다. 근거: KRDS output.css [CSS 직접], KRDS 버튼 44×44 [읽음], Fiori cozy 2.75rem / compact 2rem [스니펫 v1.151].
2. **본문 17px / 줄 간격 150% / 굵기 400·700(최대 4종)**을 씁니다. 보조 글자는 15px, 주석은 13px까지만 씁니다. 표 셀은 15~17px입니다. 근거: KRDS 타이포 style_03 [읽음].
3. **대비는 "단계 차이" 규칙으로 점검합니다.** 본문 4.5:1(50단계), 입력 테두리·아이콘·포커스 3:1(40~50단계), 고대비 스킨 본문 15:1(90단계)·최소 7:1입니다. 청록 주색 위 흰 글자가 4.5:1 미만이면 주색을 한 단계 진하게 씁니다. 근거: KRDS style_02 [읽음].
4. **채운(주색) 버튼은 화면당 1개**(보통 "저장")만 둡니다. 나머지는 윤곽(secondary) 또는 투명(tertiary/ghost)입니다. 같은 무리 버튼은 크기를 같게 하고 강조는 스타일로만 구분합니다. 근거: KRDS 버튼, Carbon·Atlassian·Fluent·GOV.UK 버튼 페이지 [모두 읽음].
5. **저장 버튼은 두 번째 누름을 무시하고, 화면을 넘기거나 앱이 숨겨질 때 자동 저장**합니다(visibilitychange). 다음 실행 때 "복구/버리기"를 묻습니다. 근거: KRDS 버튼 [읽음], GOV.UK prevent-double-click [읽음], ODK 자동 저장·복구 [읽음].
6. **반복 입력은 직전 값을 기본으로 채우고, 위치(서가·칸)는 상위에서 상속**합니다. 사용자가 고친 값은 덮어쓰지 않습니다(calculation + trigger 원칙). 근거: ODK `${last-saved#}` [읽음], 앨버타대 상자 위치 상속 [스니펫], Survey123 즐겨찾기 답 [읽음].
7. **키보드가 올라올 때 하단 고정 버튼이 가려지지 않게** `interactive-widget=resizes-content`를 viewport 메타에 넣거나, visualViewport 높이에 맞춰 저장 바를 옮깁니다. 610px 높이에서는 키보드가 뜨면 헤더를 접습니다. 근거: Chrome 108 viewport 변경 [읽음].
8. **테두리 중첩을 톤 차이로 바꿉니다.** 바탕(gray10급) → 카드(흰색) → 카드 안 묶음(gray5급) 순서로 쌓고, 무리 사이 24px·무리 안 8~16px 간격을 둡니다. 표는 행 하단 1px 디바이더만 두고 열 선은 없앱니다. 근거: KRDS 배경 층·표 [읽음], Fluent 레이아웃 "간격으로 그룹" [읽음], Atlassian elevation [읽음].
9. **밤 스킨은 순수 검정이 아니라 #161616~#292929 바탕에, 위 층일수록 밝게**(예: #161616 → #262626 → #393939) 둡니다. **고대비 스킨은 검정 바탕 + 15:1 본문**으로 둡니다. 두 스킨의 역할을 분명히 나눕니다. 근거: Carbon g100 [CSS 직접], Fluent dark [CSS 직접], M3 톤 표면 [원문 읽음], KRDS 선명 모드 gray-100 배경 [CSS 직접].
10. **포커스는 2px 이상 실선 outline + 3:1**로 그리고, box-shadow를 쓰더라도 `outline: 2px solid transparent`를 함께 둡니다. `@media (forced-colors: active)`에서는 카드·선택 상태를 box-shadow 대신 border로 보정합니다. 탭·레일 선택 상태도 색만이 아니라 밑줄·막대(1px 이상 차이)로 표시합니다. 근거: WCAG 2.4.13 [읽음], MDN forced-colors·Edge 블로그 [읽음], KRDS 탭 [읽음], KRDS 포커스가 box-shadow 방식이라는 점 [CSS 직접].

(덧붙임: 배지는 클릭할 수 없게 하고, 주색 배경을 쓰지 않으며, 999+ 표기를 씁니다 — KRDS 배지 [읽음]. 사이드 메뉴(레일)는 2수준 이하로 두고 `aria-current="page"`를 붙입니다 — KRDS 사이드 메뉴 [읽음].)
