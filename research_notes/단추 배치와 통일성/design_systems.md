# 단추 위계·배치·통일성 — 주요 디자인 시스템 근거 모음

- 조사일: 2026-12-21. 모든 인용은 이날 공식 페이지를 직접 받아 확인함(아래 "확인 방법" 참고).
- 대상: 오프라인 자료 입력 웹앱 — 현장용 가로 태블릿(Galaxy Tab S7+, 약 1120×610 CSS px), 관리자용 PC 화면.
- 형식: 규칙(한국어 요약) → 짧은 원문 인용 → 출처 URL. 끝에 "우리 앱에 적용" 정리.

---

## 1. 강조 단계(채움 / 톤 / 윤곽선 / 텍스트)와 주 단추 개수

### Material Design 3 (Google)
- 강조 순서: FAB > 채움(filled) > 톤(tonal) > 윤곽선(outlined) > 텍스트(text). 채움 단추는 흐름을 끝내는 최종 동작용.
  > "The filled button style has the most visual impact after the FAB, and should be used for important, final actions that complete a flow, like Save, Join now, or Confirm."
  — https://m3.material.io/components/buttons/guidelines
- 채움 단추는 **한 화면에 하나가 이상적**.
  > "the filled style should be used sparingly, ideally for only one action on a page." — 같은 페이지
- 톤: 우선순위가 낮지만 윤곽선보다 조금 더 강조가 필요할 때(예: 온보딩의 Next).
  > "useful in contexts where a lower-priority button requires slightly more emphasis than an outline would give" — 같은 페이지
- 윤곽선: 중요하지만 주 동작은 아닌 것.
  > "medium-emphasis buttons which contain actions that are important, but aren't the primary action" — 같은 페이지
- 텍스트: 가장 낮은 우선순위, 선택지가 여럿일 때.
  > "Text buttons are used for the lowest priority actions, especially when presenting multiple options."
  — https://github.com/material-components/material-web/blob/main/docs/components/button.md
- 단추 남발 금지.
  > "Too many buttons on a screen can disrupt the visual hierarchy." — https://m3.material.io/components/buttons/guidelines
- 버튼 묶음 안에서 주 동작은 크기·색·모양으로 더 강조.
  > "Buttons with primary actions should have a higher visual emphasis through size, color, or shape." — 같은 페이지
- Android 개발 문서의 표: 채움=Submit/Save, 윤곽선=Cancel/Back 같은 대안 동작, 텍스트=Learn more/View details.
  — https://developer.android.com/develop/ui/compose/components/button
- FAB: 화면에서 가장 중요한 **긍정적** 동작 하나. 사소하거나 파괴적인 동작엔 쓰지 않음.
  > "Use a FAB for the most important action on a screen" / "Don't use FABs for minor, overflow, unclear, or destructive actions"
  — https://m3.material.io/components/floating-action-button/guidelines

### Apple HIG
- 강조(prominent) 단추는 **보기 하나당 1~2개**까지.
  > "Keep the number of prominent buttons to one or two per view."
  — https://developer.apple.com/design/human-interface-guidelines/buttons
- 선호 선택지는 **크기가 아니라 스타일**로 구분(같은 크기 = 한 묶음의 선택지).
  > "Use style — not size — to visually distinguish the preferred choice among multiple options." — 같은 페이지
- 파괴적 동작에는 주(primary) 역할을 주지 않음 — 사람들이 읽지 않고 누르기 때문.
  > "Don't assign the primary role to a button that performs a destructive action, even if that action is the most likely choice." — 같은 페이지

### GOV.UK Design System
- 기본(녹색) 단추는 페이지의 주 행동 하나, 여러 개 두지 말 것.
  > "Avoid using multiple default buttons on a single page." — https://design-system.service.gov.uk/components/button/
- 보조 행동은 secondary 단추.
  > "Use secondary buttons for secondary calls to action on a page." — 같은 페이지

### US Web Design System (USWDS)
- 표준 단추 = 다음 단계로 가는 동작, 윤곽선 = 현재 페이지 안의 동작.
  > "Use standard buttons for actions that go a next step." / "Use outline buttons for actions that happen on the current page."
  — https://designsystem.digital.gov/components/button/
  > "Avoid using too many buttons on a page." — 같은 페이지

### KRDS (대한민국 디지털정부 디자인 시스템)
- 채운 버튼=강조, 윤곽선=기본(중간), 텍스트=가장 낮은 강조. 중요도가 같은 기능이 여럿이면 윤곽선.
  > "윤곽선 버튼은 기본 버튼으로 중간 수준의 강조가 필요한 경우에 사용한다. … 중요도가 동일한 여러 개의 기능이 제공되어야 하는 경우에 적합하다."
  — https://www.krds.go.kr/html/site/component/component_05_02.html
- **한 페이지에 최상위 강조 버튼은 한 번만.**
  > "한 페이지에 최상위 수준의 강조 버튼은 한 번만 사용한다." — 같은 페이지
- 그룹 안 버튼 크기는 동일, 강조는 크기가 아닌 스타일로.
  > "버튼이 그룹으로 제공될 때 모든 버튼의 크기를 동일하게 제공한다." — 같은 페이지

### IBM Carbon
- 페이지당 주 단추 하나(임시 흐름만 예외). 보조(secondary) 단추는 단독 사용·긍정 동작 사용 금지.
  > "Each page should have only one primary button." / "Do not use a secondary button in isolation" — https://carbondesignsystem.com/components/button/usage/
- 고스트: 가장 약한 동작, 주 단추와 함께 자주 씀. 행동이 3개를 넘으면 메뉴 단추로 묶기.
  > "Any more than three actions should be grouped meaningfully using menu buttons" — 같은 페이지
- 관련 단추 묶음(고스트 제외)은 같은 너비.

### Atlassian
  > "Only include one primary button or call to action (CTA) in a page or area." — https://atlassian.design/components/button/usage

### Microsoft Fluent 2
  > "Only use one primary button in a layout for the most important action." — https://fluent2.microsoft.design/components/web/react/core/button/usage
- 비중이 같은 단추들만 있을 땐 모두 중립(neutral) 배경.

### Samsung One UI
- 한 화면에 플랫(flat)·컨테인드(contained) 단추를 섞어 쓰지 않음. 컨테인드는 복잡한 화면에서 놓치기 쉬운 기능 강조용.
  > "한 화면에 플랫 버튼과 컨테인드 버튼을 혼용하여 사용하지 않습니다."
  — https://www.design.samsung.com/kr/contents/one-ui/download/oneui_design_guide_kor.pdf (05. Buttons)

**합의점:** 화면(또는 영역)당 채움/주 단추 1개(Apple만 1~2개 허용). 같은 묶음 안에서는 크기를 맞추고 스타일로만 위계를 구분.

---

## 2. 배치 순서 — 대화상자·양식, 플랫폼 관례

| 시스템 | 대화상자/모달 | 전체 페이지 양식 |
|---|---|---|
| Material 3 | 오른쪽 끝 정렬, **확인이 가장 바깥(오른쪽)**, 취소는 그 왼쪽 | 큰 창에서는 시작(왼쪽) 정렬도 예시 |
| Apple | 기본 단추 **오른쪽(trailing)**, 취소 왼쪽 / 세로 쌓기면 기본이 위 | — |
| Windows (WinUI) | **"실행" 단추가 왼쪽, 안전(닫기/취소)이 오른쪽** | — |
| Fluent 2 (웹) | 주 단추를 위쪽 또는 **왼쪽**에 | 동일 |
| Carbon | 주 단추 **오른쪽**(마법사·대화상자) | 주 단추 **왼쪽** |
| Atlassian | 오른쪽 정렬, 주 단추가 보조의 오른쪽 | 단일 페이지 양식은 왼쪽 정렬 |
| GOV.UK | — | 주 단추를 양식 **왼쪽 끝**에 |
| KRDS | 세로로 쌓을 땐 강조 버튼이 맨 위 | — |

인용:
- M3: "The confirmation button is always closest to the edge." / "Don't place dismissive actions (1) to the right of confirming actions." / 세로 쌓기: "Confirming actions appear above dismissive actions."
  — https://m3.material.io/components/dialogs/guidelines
- M3 대화상자 단추는 **최대 2개**(확인 1 + 닫기 1). 1개면 반드시 '확인(인지)' 동작. 세 번째(Learn more 등) 비권장.
  > "Dialogs should contain a maximum of two actions." — 같은 페이지
- M3: 확인 동작은 선택 전까지 비활성 가능, **닫기 동작은 절대 비활성 안 함**. "Dismissive actions are never disabled." — 같은 페이지
- Apple: "Always place the default button on the trailing side of a row or at the top of a stack. Cancel buttons are typically on the leading side"
  — https://developer.apple.com/design/human-interface-guidelines/alerts
- Windows: "The \"do it\" action button(s) should appear as the leftmost buttons. The safe, nondestructive action should appear as the rightmost button."
  — https://learn.microsoft.com/en-us/windows/apps/design/controls/dialogs-and-flyouts/dialogs
- Fluent 2: "Always give the primary button action prominent placement, either on top of or to the left of other actions." — 위 Fluent URL
- Carbon: 전체 페이지에서는 주 단추가 "left-aligned and positioned to the left of the secondary/tertiary button", 마법사·대화상자에서는 "right-aligned and appear to the right" ("This guidance has changed"라고 명시). — 위 Carbon URL
- Atlassian 모달: "If you have more than 1 button, place the primary button to the right of the secondary button." — https://atlassian.design/components/modal-dialog/usage
  버튼 정렬: "Right align buttons for focussed tasks, series of tasks." / "Left align buttons for single-page forms and other full-page tasks." — https://atlassian.design/components/button/usage
- GOV.UK: "Align the primary action button to the left edge of your form." — https://design-system.service.gov.uk/components/button/
- KRDS: "버튼 그룹을 수직으로 배열할 때 최상위 수준의 강조 버튼을 첫 번째로 배치한다." — KRDS 버튼 URL
- KRDS 모달: 액션 버튼이 있는 푸터는 스크롤 끝에 묻히지 않고 모달 하단에 늘 보이도록(component_04_05).
  — https://www.krds.go.kr/html/site/component/component_04_05.html

**정리:** Android(M3)·Apple·Atlassian·Carbon(대화상자)은 "**취소 왼쪽 / 확인 오른쪽**". Windows 대화상자와 Fluent 웹만 반대(주 단추 왼쪽). 양식 전체 페이지는 GOV.UK·Carbon·Atlassian 모두 **왼쪽 정렬**. 우리 앱은 Android 태블릿이 주 기기이므로 대화상자는 M3 방식이 자연스럽고, PC 관리자 화면도 같은 순서로 통일하는 편이 혼란이 적음(Windows 관례와는 다름을 인지).

---

## 3. 파괴적 동작(삭제 등)과 확인 대화상자

- GOV.UK: 경고(빨강) 단추는 되돌리기 어려운 심각한 동작에만, 아주 드물게. 첫 단계는 다른 스타일, **최종 확인 단계에서만 경고 단추**. 색에만 의존하지 말 것.
  > "Only use warning buttons for actions with serious destructive consequences that cannot be easily undone by a user." / "Do not only rely on the red colour of a warning button"
  — https://design-system.service.gov.uk/components/button/
- Carbon: 삭제가 흐름의 주 단계면 primary danger, 아니면 tertiary/ghost danger 같은 약한 스타일. **아이콘만 있는 danger 단추 금지.**
  > "Danger buttons cannot be used in an icon only form." — https://carbondesignsystem.com/components/button/usage/
- USWDS: 파괴적·비파괴적 동작을 한 묶음에 섞지 말 것 — 입력 실수 유발.
  > "When mixing destructive and non-destructive actions." (사용하지 말 경우) / "can lead to input mistakes" — https://designsystem.digital.gov/components/button-group/
- Apple: 흔하고 되돌릴 수 있는 삭제에는 경고창을 띄우지 말 것; 드물고 되돌릴 수 없는 파괴적 동작에만. 파괴적 동작이 있으면 반드시 "Cancel" 제공, Cancel을 기본 단추로 만들지 말 것.
  > "Avoid displaying alerts for common, undoable actions, even when they're destructive." — https://developer.apple.com/design/human-interface-guidelines/alerts
- Apple: 사용자가 스스로 고른 파괴적 동작(예: 휴지통 비우기)의 확인 단추에는 destructive 스타일을 굳이 안 씀 — 의도하지 않았을 파괴 동작에만 표시. — 같은 페이지
- Windows: 모든 대화상자에 안전한 닫기 단추 1개 이상 필수.
  > "All dialogs should contain at least one safe action button to close the dialog." — 위 Windows URL
- One UI: 가치가 낮고 복구 쉬운 항목은 확인 팝업 없이 즉시 삭제; 단순 피드백용 팝업 금지.
  > "정보의 가치가 낮은 항목을 삭제할 경우 확인 팝업 없이 즉시 삭제합니다." — One UI PDF (07. Dialog)
- M3: FAB에 파괴적 동작 금지(1절). 전체 화면 대화상자를 저장 없이 닫으면 '버리기' 확인용 기본 대화상자.

---

## 4. 레이블 — 동사형, 일관된 말, 아이콘

- M3: 레이블이 단추의 가장 중요한 요소, **1~3단어**, 줄바꿈·잘림 금지.
  > "It should be very brief, ideally 1–3 words." / "Don't truncate or wrap label text." — https://m3.material.io/components/buttons/guidelines
- M3 대화상자: 다음에 일어날 일을 말하는 확인 레이블(Send, Create). "Avoid using vague terms like Done, OK, or Close." — https://m3.material.io/components/dialogs/guidelines
- Apple: 1~2단어, 결과를 묘사하는 동사; 정보성 경고 외엔 "OK" 피하기; 취소는 언제나 "Cancel".
  > "Aim for a one- or two-word title that describes the result of selecting the button." — Apple alerts URL
  > "consider starting the label with a verb" — Apple buttons URL
- KRDS: 기능을 예측할 수 있게 **동사형**. '완료·닫기·취소·추가·삭제' 같은 일반 작업은 예외.
  > "버튼의 텍스트 레이블은 … 명확한 내용을 동사형으로 제공한다." — KRDS 버튼 URL
- USWDS: "Keep button text short." / "Lead with a verb." — USWDS 버튼 URL
- Carbon: {동사}+{명사} 공식(일반 동작 제외), 잘림 비권장. — Carbon URL
- Atlassian: "Start with the verb and specify what is being acted on." / 모달 주 단추는 제목을 반영("Select a template" → "Select"). — Atlassian 두 URL
- Windows: 질문에 대한 **구체적 응답**을 레이블로("Allow"/"Block"). — Windows URL
- Fluent 2: 다단계 흐름은 Next/Previous, 오류 메시지엔 OK 대신 Close. — Fluent URL
- GOV.UK: 문장형 대소문자, 동작을 묘사("Save and continue", "Add another"). — GOV.UK URL

**아이콘 + 텍스트 vs 아이콘만**
- Carbon: 아이콘만 있는 단추는 드물게, 표준·인지 가능한 아이콘이어야 하고 **툴팁 필수**. 연구 인용: "users learn correct interpretations better with text alone than with icons alone." 묶음 안에서는 모두 아이콘 있거나 모두 없거나. — Carbon URL
- KRDS: 아이콘은 핵심 동작에만, 텍스트 없는 아이콘 단추는 널리 학습된 경우(설정·닫기 등) 외엔 지양. **아이콘 있는 단추가 없는 단추보다 강조 수준이 높아야** 함. — KRDS 버튼 URL
- Apple: 짧은 글이 더 분명하면 텍스트 사용; 툴바는 기호 선호하되 편집 같은 건 텍스트. — Apple buttons / toolbars URL
- Atlassian: 대부분 단추에 아이콘 불필요, 의미가 확립된 경우만. — Atlassian 버튼 URL
- M3: 아이콘은 레이블 앞(leading)에, 아이콘·글자는 함께 가운데 묶음 유지. — M3 버튼 URL

---

## 5. 툴바·앱 바 — 넘침(더보기) 전 몇 개까지, 묶는 법

- M3 앱 바: 동작 **1개, 필요하면 2개**. 동작이 많으면 툴바로, 앱 바에 오버플로 메뉴는 가급적 피함. 강조 아이콘(채움/톤)은 1개만.
  > "App bars should only have one action, two if necessary." / "Avoid placing an overflow menu in the app bar when possible."
  — https://m3.material.io/components/app-bars/guidelines
- M3 검색 앱 바: 모바일 최대 2개, **큰 화면 최대 4개** 뒤쪽 아이콘. 좁아지면 뒤쪽 동작이 오버플로로 접힘. — 같은 페이지
- M3 툴바: 많은 동작 수용, 큰 창에서 더 보여줌; 안 맞으면 메뉴. **한 번에 하나만 강조**. 서로 다른 종류 컨트롤 혼용 자제.
  > "Avoid emphasizing more than one action at a time." — https://m3.material.io/components/toolbars/guidelines
- Apple 툴바: 과밀 금지, More 메뉴는 정말 필요할 때만, 덜 중요한 동작부터 넣음. 그룹은 **최대 3개**, 기능·빈도로 묶음. 주 동작(Done/Submit)은 **하나만, 뒤쪽(오른쪽)**에. 텍스트 단추끼리는 간격을 두어 한 덩어리로 보이지 않게.
  > "Minimize the number of groups. … In general, aim for a maximum of three." / "Only specify one primary action, and put it on the trailing side of the toolbar."
  — https://developer.apple.com/design/human-interface-guidelines/toolbars
- Apple: 저장·닫기·완료 같은 핵심 동작은 **전용의 익숙한, 시각적으로 구분된 구역**에. — 같은 페이지
- One UI 앱 바: 액션 버튼은 **제목 포함 3개 이하**, 아이콘 권장(어려우면 텍스트). 나머지는 더보기. 공간 부족 시 오른쪽 액션부터 더보기로 이동.
- One UI 하단 바: 중요도 높은 액션 우선 배치, **아이콘+텍스트 최대 5개**, 하단 바에는 더보기·가로 스크롤 없음. 상세 보기/액션 화면은 하단에, 목록/격자(탐색) 화면은 상단에 액션.
  — One UI PDF (01. App bar, 03. Bottom bar)
- Carbon: 3개 초과 동작은 메뉴 단추로 묶기(1절).
- USWDS: 3개 넘는 분할 단추 묶음이면 다른 컨트롤 고려. — USWDS 버튼 그룹 URL

---

## 6. 손 닿는 위치(Reachability)와 큰 화면

- One UI: 손가락이 닿기 쉬운 높이 기준으로 **위=보는 영역, 아래=인터랙션 영역**. 자주 쓰는 기능 버튼·탭·액션이 필요한 다이얼로그는 아래.
  > "화면 위쪽을 보는 영역(Viewing area), 아래쪽을 인터랙션 영역(Interaction area)으로 나누었습니다." — One UI PDF (01. Structure)
  > "Components that require touch interaction are avoided here." — https://developer.samsung.com/one-ui/layout/basic.html
- One UI 큰 화면: 팝업을 누른 단추 가까이 띄워 손 이동 줄이기; 가로 태블릿은 3분할 레이아웃.
  > "Keeping the pop-up near the button reduces finger travel distance" — https://developer.samsung.com/one-ui/largescreen-and-foldable/intro.html
- M3 FAB: 소형·중형 화면은 오른쪽 아래, 확장(태블릿 가로 등) 화면은 왼쪽 위(내비게이션 레일)도 고려. — M3 FAB URL
- M3: 큰 화면에서 단추 위치·정렬은 달라져도 **순서는 유지**(스크린리더·키보드 일관성). — M3 버튼 URL
- 터치 크기: Apple 44×44pt, KRDS 터치 44×44px·마우스 17×17px 이상. — Apple buttons / KRDS 버튼 URL
- 두 번 누름 방지: GOV.UK `data-prevent-double-click`, KRDS "사용자가 실수로 버튼을 두 번 이상 누르는 상황을 고려한다." — 두 URL

---

## 7. 통일성 — 같은 동작은 같은 자리·같은 모양

- Apple: 묶음과 배치를 플랫폼 간에도 일관되게; 표준 Back/Close 사용, 커스텀이면 앱 전체에서 일관되게.
  > "Keep consistent groupings and placement across platforms." — Apple toolbars URL
- M3 FAB: 화면 전환 후 다시 나타날 땐 **같은 위치**에.
  > "It should reappear in the same position, if possible." — M3 FAB URL
- M3: 화면 크기가 바뀌어도 요소 순서 유지. — M3 버튼 URL
- Carbon: 변형(variant)을 제품 전반에 일관되게 써야 올바른 행동을 전달. "the different variants are implemented consistently across products" — Carbon URL
- One UI: One UI를 따르면 기기 내 다른 앱과 일관된 경험. 한 화면 단추 스타일 혼용 금지. — One UI PDF
- Windows: 기본 제공 단추 사용 시 "will make the dialog look consistent with other dialogs." — Windows URL
- KRDS: 같은 크기 = 동질적 선택지 — 크기를 흩뜨리면 위계가 흐려짐. — KRDS 버튼 URL

---

## 8. 우리 앱(가로 태블릿 + PC 관리자)에 적용할 규칙 초안

1. 화면(또는 독립 영역: 입력 패널, 대화상자)마다 **채움 단추 1개** — 그 화면의 흐름을 끝내는 동작(예: "저장", "다음 칸").
2. 단계: 채움(주) → 윤곽선(보조·현재 화면 동작) → 텍스트(드문/부가). 톤은 "다음" 같은 준주요 동작에만. 같은 줄 단추는 **같은 높이·너비**, 위계는 색/채움으로만.
3. 대화상자: **[취소] [확인 동작]** — 확인이 오른쪽 끝, 최대 2개, 취소는 비활성 금지. PC 화면도 같은 순서로 통일.
4. 삭제: 기본 화면에선 약한 danger(윤곽선/텍스트 빨강)로 다른 단추와 떨어뜨려 배치 → 되돌릴 수 없을 때만 확인 대화상자에서 빨강 채움. 되돌리기 가능한 삭제는 확인 대신 "실행 취소" 고려. 아이콘만 있는 삭제 단추 금지.
5. 레이블: 동사형 2~4글자 수준("저장", "대장 열기", "칸 추가"), "확인/OK" 대신 결과를 말하기. 같은 동작은 모든 화면에서 같은 말.
6. 아이콘만 쓰는 단추는 누구나 아는 것(닫기, 설정, 검색)만, 나머지는 아이콘+글자. 묶음 안은 전부 아이콘 있거나 전부 없거나.
7. 툴바/상단 바: 상시 노출 동작 3~4개 이내, 그룹 최대 3개, 나머지는 "더보기". 주 동작은 상단이면 오른쪽 끝, 태블릿 입력 화면이면 **하단(인터랙션 영역)**.
8. 610px 높이를 고려해 대화상자·입력 패널의 버튼 줄은 스크롤에 묻히지 않게 고정(KRDS 모달 푸터 원칙).
9. 터치 대상 44px 이상, 데이터 저장 단추는 두 번 누름 방지.

---

## 확인 방법 메모
- m3.material.io는 JS 렌더링 페이지라 브라우저(Playwright)로 띄워 본문 텍스트를 추출해 확인.
- Apple HIG는 공식 JSON(`developer.apple.com/tutorials/data/design/human-interface-guidelines/<page>.json`)에서 본문 추출.
- One UI는 공식 한국어 PDF(93쪽)를 pdftotext로 추출. 영문판 PDF/One UI 7 이후 최신 문서는 미확인.
- M3 앱 바/툴바 규칙은 M3 Expressive(2025~) 개정판 기준 — 예전 M2의 "오버플로 메뉴" 관례와 다름.
- 원문 전체를 직접 받아 확인: M3, Apple, Windows(Microsoft Learn), KRDS, One UI PDF.
- GOV.UK·USWDS·Carbon·Atlassian·Fluent 2·Samsung 개발자 페이지는 웹 가져오기 도구가 뽑아 준 인용문을 썼음(요약 모델 경유). 짧은 영어 인용은 정확할 가능성이 높지만 글자 하나까지 같은지는 각 URL에서 다시 확인 권장.
