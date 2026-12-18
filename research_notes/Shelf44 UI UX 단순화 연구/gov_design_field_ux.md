# 정부 디자인 시스템 및 현장 작업 UX 지침 (Shelf44 단순화 연구용)

> **방법 관련 중요 제약:** 이 세션에서는 직접 페이지를 열 수 없었습니다. krds.go.kr, design-system.service.gov.uk, www.gov.uk, nngroup.com, w3.org에 대한 WebFetch가 모두 DNS 실패(ENOTFOUND)로 끝났습니다. 원인은 세션 네트워크 허용 목록입니다. **아래 내용은 모두 웹 검색 결과 요약/스니펫만으로 작성했습니다.** 인용 URL은 검색 결과가 가리킨 페이지이며, 수치와 정확한 문구는 원문으로 다시 확인해야 합니다. 원문 확인이 특히 필요한 항목에는 "(스니펫만 확인)"을 붙였습니다.

## 1. KRDS(대한민국 정부 디자인 시스템 / 디지털 정부서비스 UI/UX 가이드라인)와 KWCAG 2.2

### Takeaway
KRDS는 원칙 → 스타일 → 컴포넌트 → 기본 패턴 → 서비스 패턴의 5단계 체계입니다. 서비스 패턴 가운데 "신청" 패턴의 흐름(탐색 → 정보 확인 → 유의사항/자격 확인 → 작성 → 확인·확정 → 완료 → 결과 확인)과 "되돌릴 수 없는 제출 전 확인·확정 단계" 규칙은 기록물 처리 작업 흐름에 그대로 옮겨 쓸 수 있습니다. 버튼은 터치 기준 44px 이상, 그룹 내 동일 크기라는 규칙을 확인했습니다. 다만 탭, 단계 표시기, 모달의 세부 수치는 확인하지 못했습니다.

### Cited Findings
- 행정안전부는 2024년 2월 「디지털 정부서비스 UI/UX 가이드라인」을 배포했습니다. 5개 수준 가운데 '원칙'은 상위 방향이고, 나머지 4개 수준(스타일, 컴포넌트, 패턴 등)은 세부 구성 요소입니다. — [designcompass.org](https://designcompass.org/2024/04/17/krds/); [mois.go.kr UI/UX 혁신](https://mois.go.kr/frt/sub/a06/b04/uixInnovation/screen.do) (스니펫만 확인)
- 제3자 정리 페이지는 "디지털 정부서비스 UI/UX 가이드라인(2025.08)"을 기준으로 삼습니다. 가이드라인이 2025년에 개정된 것으로 보입니다. — [krdscn-ui KRDS 가이드라인](https://krdscn-ui.js.org/docs/krds-guideline/) (스니펫만 확인)
- 목적은 웹 접근성 지침에 기반해 장애인, 고령자, 어린이, 외국인 등이 동등한 노력으로 서비스를 쓰게 하는 것, 그리고 일관된 UI/UX 기준을 마련해 개발·관리 비용을 줄이는 것입니다. — [KRDS 소개](https://www.krds.go.kr/html/site/utility/utility_01.html); [KRDS eng outline](https://krds.go.kr/html/eng/outline/outline_01.html); [디지털 포용](https://www.krds.go.kr/html/site/utility/utility_04.html) (스니펫만 확인)
- **서비스 패턴(핵심 과업):** 방문, 검색, 로그인, 신청, 정책 정보 확인. — [KRDS 메인](https://www.krds.go.kr/); [서비스 패턴 소개](https://www.krds.go.kr/html/site/service/service_summary.html)
  - 신청 패턴의 하위 단계: 신청 대상 탐색 → 서비스 정보 확인 → 유의 사항/자격 확인 → 신청서 작성 → 확인/확정 → 완료 → 신청 결과 확인. — [KRDS 메인](https://www.krds.go.kr/)
  - 로그인 패턴의 하위 단계: 로그인 기능 찾기 → 안내 → 방식 확인/선택 → 정보 입력 → 완료 → 서비스 이용 → 로그아웃. — [KRDS 메인](https://www.krds.go.kr/); [로그인 안내](https://www.krds.go.kr/html/site/service/service_03_03.html)
  - **확인·확정:** 되돌릴 수 없는 제출에는 제출 전에 확인·확정 단계를 두도록 권고합니다. — [확인·확정](https://www.krds.go.kr/html/site/service/service_04_06.html)
- **기본 패턴 목록:** 개인 식별 정보 입력, 도움, 동의, 목록 탐색, 사용자 피드백, 상세 정보 확인, 오류, 입력 폼, 첨부파일, 필터링·정렬, 확인, 모바일. 핵심 과업에 반복해서 함께 쓰이는 UI 묶음입니다. — [KRDS 메인](https://www.krds.go.kr/); [KRDS 소개](https://www.krds.go.kr/html/site/utility/utility_01.html)
- **버튼:** 버튼을 적절한 크기로 제공해야 합니다. 반응 영역은 마우스 기준 17px, 터치 기준 44px 이상을 권장합니다. 그룹으로 제공되는 버튼은 크기를 모두 같게 맞춥니다. 크기 클래스는 xsmall부터 xlarge까지입니다. — [KRDS 버튼 (component_05_02)](https://www.krds.go.kr/html/site/component/component_05_02.html) (스니펫만 확인, 페이지가 약 700일 전 자료로 표시됨)
- 비공식 정리 자료의 버튼 높이 체계는 32/40/48/56/64px이고 기본값은 48px입니다. 다른 자료는 48~56px을 기본으로 보고, 고령층과 저시력 사용자를 고려한 밀도라고 설명합니다. **공식 원문은 아닙니다.** — [oppadu KRDS 정리](https://www.oppadu.com/tools/design-systems-site/brand/krds.html); [oh-my-design KRDS](https://oh-my-design.kr/design-systems/krds)
- 2차 자료에 따르면 KRDS는 컴포넌트마다 WCAG 2.1 적합성을 명시하고, 주요 행동 유도 색으로 Primary 50(#256EF4)을 씁니다. — [oppadu KRDS 정리](https://www.oppadu.com/tools/design-systems-site/brand/krds.html) (2차 자료)
- 오픈소스 구현체 krds-vue는 하단 고정 탭바에서 선택 항목에 `aria-current="page"`를 부여하고, 포커스 링은 키보드 초점일 때만 보이게 했습니다. — [krds-vue PR #291](https://github.com/Initializer-org/krds-vue/pull/291)
- **KWCAG 2.2:** 방송통신표준심의회가 2022-12-28에 제정했고 현재 준수 기준입니다. — [서울시 행정분야 누리집](https://news.seoul.go.kr/gov/archives/47485). 검사 항목은 2022년에 24개에서 33개로 개편되었습니다. — [요즘IT(위시켓)](https://yozm.wishket.com/magazine/detail/1942)
- 국제 WCAG 2.2(2023-10-05 W3C 권고)는 WCAG 2.1에 성공 기준 9개를 추가했습니다(예: 2.4.11 Focus Not Obscured). — [W3C What's New in WCAG 2.2](https://w3.org/WAI/standards-guidelines/wcag/new-in-22/); [W3C 뉴스](https://www.w3.org/news/2023/web-content-accessibility-guidelines-wcag-2-2-is-a-w3c-recommendation). KWCAG 2.2(2022-12)는 날짜상 이보다 앞섭니다. 따라서 KWCAG 2.2에 이 9개 항목이 들어 있는지는 확인되지 않았습니다.

### Inferences
- 기록물 작업 화면은 KRDS "신청" 흐름 구조를 빌려 쓰는 것이 적합해 보입니다. 즉 작업 대상 선택 → 정보 확인 → 입력 → 확인·확정 → 완료 → 결과 확인 순서입니다. 되돌릴 수 없는 작업(이관, 폐기, 일괄 확정 등)에만 확인·확정 화면을 둡니다.
- 현장용 태블릿과 휴대폰에서는 KRDS 터치 최소치 44px를 하한으로 보고, 주요 행동 버튼은 48~56px로 두는 것이 KRDS 정신(고령자 포용)과 맞습니다.
- 공공기관 납품 도구라면 KWCAG 2.2의 33개 항목 준수가 사실상 요구됩니다. 거기에 WCAG 2.2 신규 항목(포커스 가림 금지, 타깃 크기, 중복 입력 최소화 등)을 추가 목표로 잡을 수 있습니다.

### Gaps
- KRDS의 '원칙' 항목명과 탭, 단계 표시기, 모달, 알림, 표, 타이포그래피, 간격 토큰의 공식 수치는 사이트에 접근하지 못해 확인하지 못했습니다. 원문 PDF나 krds.go.kr에서 확인해야 합니다.
- KWCAG 2.2의 33개 항목 전체 목록과 2.1 대비 신규 항목도 확인하지 못했습니다(NIA 웹 접근성 포털이나 표준 PDF 필요).

## 2. GOV.UK 디자인 시스템 / 서비스 매뉴얼과 USWDS: 다단계 작업 처리

### Takeaway
GOV.UK는 다음을 일관되게 권합니다. 한 페이지에는 하나만 두고(one thing per page) 필요할 때만 합칩니다. 여러 작업은 상태 표시가 붙은 작업 목록(task list)으로 보여 줍니다. 제출 전에는 요약 목록 기반의 답변 확인 페이지를 둡니다. 오류는 상단의 "There is a problem" 오류 요약과 필드별 링크로 알립니다. 단계 표시기는 단계 수가 고정되고 적을 때만 씁니다.

### Cited Findings
- **One thing per page:** 서비스 매뉴얼의 form structure 지침은 먼저 한 페이지에 하나(정보 하나, 결정 하나, 질문 하나)만 두고, 사용자 조사 결과를 보고 페이지를 합치라고 합니다. — [GOV.UK Form structure](https://www.gov.uk/service-manual/design/form-structure); [GDS blog: One thing per page](https://designnotes.blog.gov.uk/2015/07/03/one-thing-per-page/) (스니펫만 확인)
- GDS는 아코디언형 폼을 더 이상 권장하지 않습니다. 절차는 ① 각 질문을 왜 묻는지 알기 ② 가장 흔한 경우부터 설계하기 ③ 한 페이지에 하나로 시작하기입니다. — [GDS user research blog: No more accordions](https://userresearch.blog.gov.uk/2015/08/13/no-more-accordions-how-to-choose-a-form-structure/)
- DWP 접근성 매뉴얼: 여러 필드와 조건부 노출 대신 "항상 한 페이지에 하나로 시작"하라고 합니다. — [DWP Accessibility Manual – Interaction designer](https://accessibility-manual.dwp.gov.uk/guidance-for-your-job-role/interaction-designer). 의회 디자인 시스템은 한 페이지에 여러 항목을 둘 경우 페이지를 짧게 유지하거나, 관련 필드만 점진적으로 노출하라고 합니다. — [UK Parliament Designing forms](https://designsystem.parliament.uk/how-tos/designing-forms/)
- **Question pages 패턴:** 한 페이지에 질문 하나로 시작합니다. — [GOV.UK Question pages](https://design-system.service.gov.uk/patterns/question-pages)
- **Task list(작업 목록):** 작업마다 상태(텍스트나 태그)가 있습니다. 예시 상태는 "Completed"이고, 실무에서는 "Not yet started"/"Not started", "In progress", "Cannot start yet"(회색, 선행 작업 필요, 링크 없음)를 씁니다. 상태 태그는 버튼처럼 보이면 안 됩니다. 작업 목록으로 사용자의 답변을 보여 주지 말고, 답변은 summary list로 보여 줍니다. — [GOV.UK Task list](https://design-system.service.gov.uk/components/task-list); [GOV.UK Rails components – task list](https://govuk-components.x-govuk.org/components/task-list/); [HMRC status tags in task list pages](https://design.tax.service.gov.uk/hmrc-design-patterns/status-tags-in-task-list-pages); [GitHub issue #5990](https://github.com/alphagov/govuk-design-system/issues/5990?timeline_page=1)
- 최소형 task list 연구에서는 'Not started' 상태를 더 분명하게 표시하는 쪽으로 바뀌었습니다. — [tempertemper: minimal task list pattern](https://www.tempertemper.net/portfolio/a-minimal-task-list-pattern-for-govuk)
- **Check answers:** 요약 목록(summary list) 행으로 답변 확인 페이지를 만들고, 사용자가 이미 입력한 답을 바꿀 수 있어야 합니다(행마다 "Change" 링크). — [GOV.UK Check answers](https://design-system.service.gov.uk/patterns/check-answers); [NHS Check answers](https://service-manual.nhs.uk/design-system/patterns/check-answers); [NHS Summary list](https://service-manual.nhs.uk/design-system/components/summary-list) ("Change" 링크의 정확한 문구는 스니펫에서 확인하지 못함)
- **Error summary:** 페이지 상단에 "There is a problem" 제목을 두고 오류를 링크 목록으로 나열합니다. 각 링크는 해당 입력란으로 이동합니다. — [GOV.UK Error summary](https://design-system.service.gov.uk/components/error-summary); [NHS Error summary](https://service-manual.nhs.uk/design-system/components/error-summary); [HSE Error summary](https://service-manual.hse.ie/design-system/components/error-summary)
- **USWDS Step indicator:** "여러 단계와 화면"이 있을 때 씁니다. 공식 페이지 스니펫에서는 최대 단계 수를 확인하지 못했습니다. — [USWDS Step indicator](https://designsystem.digital.gov/components/step-indicator/). VA는 사용자 입력에 따라 단계 수가 바뀔 수 있으면 다른 방법을 고려하라고 하고, 제목 옆에 "[step] of [total]"을 표시하라고 권합니다. — [VA clinical design – Step Indicator](https://department-of-veterans-affairs.github.io/clinical-design/components/step-indicator). USWDS process list는 3~10단계를 권합니다. — [USWDS Process list](https://designsystem.digital.gov/components/process-list). Maersk는 3~6단계, Red Hat은 4단계 이하를 권합니다. — [Maersk](https://designsystem.maersk.com/components/step-indicator/); [Red Hat](https://ux.redhat.com/elements/progress-steps/guidelines)

### Inferences
- 기록물 작업 단위(예: 서가 점검, 상태 기록, 사진 첨부, 확정)를 GOV.UK task list처럼 "시작 전 / 진행 중 / 완료 / 아직 시작할 수 없음" 상태 목록으로 보여 주면 중단했다 다시 이어 가기가 쉬워집니다.
- 단계 수가 서고나 기록물마다 달라진다면 단계 표시기보다 task list가 낫습니다(VA 지침). 단계가 고정된 3~5단계 흐름에만 "2/4단계"식 표시기를 씁니다.
- PC 화면에서는 페이지를 합쳐도 되지만, 휴대폰과 태블릿에서는 한 화면에 한 질문이나 한 결정이 원칙입니다.

### Gaps
- GOV.UK의 내부 업무(back-office, caseworking) 전용 패턴은 이번 검색에서 확인하지 못했습니다(예: MoJ/HMRC 케이스워크 패턴).
- GOV.UK "Save and return later"(저장 후 이어하기) 패턴의 세부 규칙은 검색하지 않았습니다.

## 3. 한국 공공언어 / 마이크로카피(버튼, 오류 메시지)

### Takeaway
국립국어원의 쉬운 공공언어 지침이 디지털 정부 UX 라이팅의 기반으로 쓰이고 있습니다. 다만 버튼 문구와 오류 메시지만을 다룬 공식 국립국어원 지침은 찾지 못했습니다. 오류 메시지는 "무슨 일이 일어났는지와 다음에 할 일"을 간결하게 말해야 한다는 해외 디자인 시스템 원칙이 일관됩니다.

### Cited Findings
- 와이어링크는 국립국어원 쉬운 공공언어 쓰기 지침과 KRDS를 바탕으로 '디지털 정부 서비스 표준 UX 라이팅 가이드라인(공공언어 가이드)'을 만들었습니다. '명확하게 쓰기'에서는 국립국어원 가이드를 참고해 쉬운 말을 쓰라고 합니다. 기사는 쉬운 단어만으로는 서비스 이용이 쉬워지지 않으며 사용자 중심 글쓰기 지침이 부족하다고 지적합니다. — [디지털인사이트(ditoday) 기사](https://ditoday.com/?p=148961)
- 국립국어원은 2022년에 '한눈에 알아보는 공공언어 바로 쓰기'를 발간했고, 이 자료의 행정용어 순화어가 행정 문서 작성에 쓰입니다. — [경기도교육청 자료 PDF](https://www.goe.go.kr/resource/old/BBSMSTR_000000030111/BBS_202405091259178100.pdf); [국립국어원 새국어소식 2022-8](https://www.korean.go.kr/nkview/news_pdf/2022_8.pdf)
- 2026년 2월 문체부와 국립국어원은 '개선이 필요한 공공언어 30선'을 바탕으로 인식 개선 캠페인을 추진한다고 발표했습니다. — [뉴데일리 2026-02-12](https://www.newdaily.co.kr/site/data/html/2026/02/12/2026021200088.amp.html); [문체부](https://www.mcst.go.kr/site/s_policy/comm/studentNews/studentNewsView.jsp?pSeq=5235)
- 국립국어원 누리집에는 어려운 공공언어 제보 창구가 있습니다. — [국립국어원 제보](https://www.korean.go.kr/front/support/supportAdd.do?mn_id=163)
- GOV.UK는 UI 글쓰기 지침을 별도로 둡니다. — [GOV.UK Writing for user interfaces](https://gov.uk/service-manual/design/writing-for-user-interfaces) (내용 미확인)
- 오류 메시지는 간결하고 실행 가능해야 하며, 무슨 일이 일어났는지와 고치기 위한 다음 단계를 말해야 합니다. — [PatternFly Alert design guidelines](https://www.patternfly.org/components/alert/design-guidelines)
- COGA는 "Use Clear Words" 패턴(목표 3: 명확하고 이해하기 쉬운 콘텐츠)을 둡니다. — [W3C COGA Making Content Usable](https://www.w3.org/TR/coga-usable)

### Inferences
- 버튼 문구는 "확인/취소"보다 동작을 드러내는 동사형(예: "점검 완료로 저장", "사진 추가")이 GOV.UK/COGA 정신과 맞습니다. 다만 이는 이번 검색에서 직접 인용 근거를 확보하지 못한 추론입니다.
- 행정 한자어와 기록관리 전문용어(예: "편철", "이관")는 작업자에게 익숙할 수 있습니다. 따라서 업무 용어는 유지하고 시스템 용어(예: "동기화", "캐시")를 쉬운 말로 바꾸는 쪽이 우선일 수 있습니다(추론, 사용자 검증 필요).

### Gaps
- 국립국어원의 버튼과 오류 메시지 전용 지침, 그리고 KRDS 내 '오류' 기본 패턴과 UX 라이팅 원문은 확인하지 못했습니다.
- 와이어링크 가이드 원문은 확인하지 못했습니다.

## 4. 현장 및 체크리스트 UX: 터치 타깃, 장갑, 오류 예방(확인 대 되돌리기), 오프라인/동기화 상태

### Takeaway
터치 타깃은 물리적 크기로 1cm 이상, 장갑 착용 시 약 15mm 이상에 간격을 두는 것이 근거 있는 하한입니다. 되돌릴 수 있는 동작에는 되돌리기(undo)를 쓰고, 확인 대화상자는 되돌릴 수 없거나 결과가 중대한 동작에만 씁니다(습관적 클릭 문제). 오프라인 상태는 오류처럼 보이지 않게 중립색으로 표시합니다. 동기화는 대기, 진행 중, 완료, 실패 상태와 대기 건수, "다시 시도"를 계속 보이게 합니다.

### Cited Findings
- **타깃 크기:** NN/g는 상호작용 요소를 물리적으로 최소 1cm × 1cm로 권합니다(2차 인용). — [Adrian Roselli: Target Size and 2.5.5](https://adrianroselli.com/2019/06/target-size-and-2-5-5.html); [W3C Mobile A11y TF 타깃 크기 연구 요약](https://www.w3.org/WAI/GL/mobile-a11y-tf/wiki/Summary_of_Research_on_Touch/Pointer_Target_Size) (NN/g 원문은 열지 못함)
- 한 손 엄지 사용 연구(Parhi, Karlson, Bederson, MobileHCI 2006)는 단일 동작에 9.2mm, 연속 동작에 9.6mm 타깃을 권합니다. — [Microsoft Research](https://www.microsoft.com/en-us/research/?p=155150); [논문 PDF](https://www.microsoft.com/en-us/research/wp-content/uploads/2008/01/p1399-karlson.pdf)
- **장갑:** 군용 터치 존 연구에서 장갑은 첫 시도 정확도를 낮췄습니다(n=6, 소표본). 최소 터치 존은 15mm 정사각형, 존 간격은 3mm(맨손 기준)를 제시했습니다. — [Touch Zone Sizing for Mobile Devices in Military Applications](https://katalog.lib.cas.cz/KNAV/EdsRecord/edsair,edsair.doi...........9465c900e5780072de7a168d106fd14d); [Springer PDF](https://springerlink.bibliotecabuap.elogim.com/content/pdf/10.1007/978-3-319-40406-6_7)
- **태블릿 파지:** 사람들은 한 손으로 태블릿 아래쪽 1/3을 받치고 다른 손으로 탭하는 경향이 있습니다. 엄지 영역은 자세에 따라 달라집니다. — [A List Apart tablet zones](https://alistapart.com/1-9-tablet-zones-jpg/)
- **확인 대화상자 대 되돌리기:** NN/g는 되돌릴 수 없는 동작이나 심각한 결과가 따르는 단계에만 확인 대화상자를 쓰라고 합니다. — [NN/g Confirmation Dialogs](https://www.nngroup.com/articles/confirmation-dialog/) (스니펫만 확인). GNOME HIG는 사용자가 확인 대화상자를 습관적으로 클릭해 넘기므로 보통 되돌리기가 더 낫고, 되돌리기가 불가능할 때만 확인을 쓰라고 합니다. — [GNOME HIG Dialogs](https://developer.gnome.org/hig/patterns/feedback/dialogs.html). Microsoft는 사용자가 실수를 깨닫지 못한다면 되돌리기만으로는 부족하다고 합니다. — [Microsoft Win32 UX Confirmations](https://learn.microsoft.com/en-ie/Windows/Win32/uxguide/mess-confirm)
- COGA 목표 4(실수 회피와 수정)에는 "Design Forms to Prevent Mistakes"와 "Make it Easy to Undo Form Errors" 패턴이 있습니다. — [W3C COGA (2021 Note)](https://www.w3.org/TR/2021/NOTE-coga-usable-20210429/)
- **오프라인/동기화(Google Open Health Stack, 현장 보건요원용 오프라인 앱 지침):** 상태 표시줄은 오프라인, 동기화 중, 동기화 실패, 동기화 완료의 네 상태를 보여 줍니다. 동기화가 끝나면 내용이 바뀌는 화면에서만 표시합니다. 연결 상태 표시줄을 오류(빨강)처럼 보이게 하지 않습니다. 완료는 연회색 바에 체크 아이콘과 "sync complete" 문구로 알립니다. 진행 표시는 핵심 화면에만 두고, 백분율로 남은 시간을 짐작할 수 있게 합니다. — [Google Open Health Stack: Design Guidelines for Offline & Sync](https://developers.google.com/open-health-stack/design/offline-sync-guideline)
- Oracle 모바일 패턴: 오프라인 메시지는 페이지 상단(브랜딩 영역 아래)에 인라인으로 두고, 데이터를 볼 수 있는지와 제출할 수 있는지를 간단히 설명합니다. 메시지만 단독으로 쓰는 것은 안티패턴입니다. — [Oracle Mobile Offline pattern](https://www.oracle.com/webfolder/ux/mobile/pattern/offline.html)
- 레코드별 상태는 local-only("로컬에 저장됨" 배지), syncing(약한 활동 표시), synced(표시 없음), failed(오류와 다시 시도)로 나눕니다. 전체 상태는 "3건 변경 대기"처럼 보여 주고 "지금 다시 시도", "대기 중 변경 보기"를 제공합니다. 저장된 줄 알았는데 동기화되지 않는 "조용한 실패"는 피해야 합니다. — [Offline-first sync pattern (agents-playbook)](https://agents-playbook.vercel.app/raw/pillars/architecture/offline-first-sync-pattern.md) (출처 신뢰도 중간 이하); [web.dev Offline UX design guidelines](https://Web.dev/articles/offline-ux-design-guidelines)

### Inferences
- 서고에서 쓰는 화면이라면 주요 버튼을 15mm(약 56~60 CSS px, 기기 밀도에 따라 다름) 이상으로 하고 버튼 사이를 3mm 이상 띄우는 것이 장갑 사용에 안전합니다. KRDS 44px는 맨손 기준 하한으로 봅니다.
- 태블릿은 한 손으로 받치고 다른 손으로 누르는 자세가 흔하므로, 주요 행동 버튼을 화면 하단이나 측면 가장자리에 고정 배치하는 것을 검토할 만합니다.
- 상태 변경(점검 완료 표시 등)은 즉시 반영하고 "되돌리기"를 제공합니다. 확인 대화상자는 일괄 확정, 삭제, 이관처럼 되돌릴 수 없는 동작에만 씁니다. 일괄 작업 확인 대화상자에는 대상 건수를 표시하는 것이 바람직합니다(추론).
- 오프라인 전제 도구이므로 "오프라인"은 정상 상태로 표현합니다(회색 또는 정보 색). 강조는 "PC로 옮기지 않은 기록 N건" 같은 대기 건수 쪽에 둡니다.

### Gaps
- NN/g의 일괄 작업(bulk actions) 원문 지침, 장갑용 정전식 터치 크기에 대한 대규모 연구는 확인하지 못했습니다.

## 5. 고령자 및 디지털 리터러시가 낮은 업무 사용자, COGA

### Takeaway
NN/g는 고령 사용자에게 작은 글자, 낮은 대비, 작은 타깃이 주요 장애물이라고 하고, 모든 사이트에서 글자 크기를 키울 수 있게 하라고 권합니다. COGA는 명확한 단어, 실수 예방과 되돌리기, 시간 제한·데이터 손실 회피를 핵심 패턴으로 둡니다.

### Cited Findings
- NN/g: 많은 디지털 제품이 작은 글자, 낮은 색 대비, 작은 타깃을 갖고 있습니다. 모바일 앱 글자는 고령자가 편히 읽기에 너무 작고 흐린 경우가 많았습니다. 고령자를 겨냥하지 않은 사이트라도 사용자가 글자 크기를 키울 수 있어야 합니다. 버튼, 드롭다운, 링크는 고령자가 누르기 어려울 만큼 작게 표시되는 경우가 많습니다. NN/g는 고령자를 65세 이상으로 정의합니다. — [NN/g Usability for Seniors: Improvements](https://www.nngroup.com/articles/usability-seniors-improvements/); [NN/g Why Design for Older Adults](https://www.nngroup.com/alertbox/seniors.html); [NN/g video: 4 Things to Do When Designing for Older Users](https://www.nngroup.com/videos/designing-seniors/) (스니펫만 확인)
- W3C WAI의 고령자 지침 비교에서는 최소 글자 크기를 12pt~14pt로 제시하고 상대 단위 사용을 권합니다. — [W3C WAI-AGE additions](https://www.w3.org/WAI/WAI-AGE/additions.html). usability.gov(2005)는 14~16pt 산세리프 제목을 권하며, 사용성 테스트와 함께 적용하라고 합니다. — [usability.gov 2005 아카이브](https://webarchive.library.unt.edu/web/20090115223157/http://www.usability.gov/pubs/112005news.html) (오래된 자료)
- COGA "Making Content Usable"은 WCAG를 보완하는 W3C 작업그룹 노트입니다. 목표와 디자인 패턴으로 구성되며 "Use Clear Words"(목표 3), "Design Forms to Prevent Mistakes"와 "Make it Easy to Undo Form Errors"(목표 4), 클릭 가능한 이동 경로(breadcrumbs)로 실수 되돌리기를 돕는 방법을 담고 있습니다. — [W3C COGA](https://www.w3.org/TR/coga-usable); [2021 Note](https://www.w3.org/TR/2021/NOTE-coga-usable-20210429/)
- "Avoid Data Loss and Timeouts" 패턴은 2025년 편집자 초안에 있습니다. 영국 교육부 요약은 시간 제한을 피하거나 쉽게 연장할 수 있게 하라고 합니다. — [W3C COGA extension (editor's draft)](https://w3c.github.io/coga/extension/index.html); [DfE Accessibility – COGA](https://accessibility.education.gov.uk/knowledge-hub/coga)

### Inferences
- 기록물 담당자 가운데 고령자가 있다면 본문 16px 이상, 주요 정보 18px 이상, 사용자 글자 크기 조절 지원, 자동 로그아웃과 시간 제한 없음, 입력 자동 저장이 우선 과제입니다(추론, 수치는 위 자료 범위에서 보수적으로 잡은 값).

### Gaps
- AARP 연령 친화 디자인 지침은 검색하지 않았습니다(호출 한도).
- NN/g의 최신 고령자 연구(최신판 "Usability for Older Adults")의 정량 수치는 확인하지 못했습니다.

## 6. 알림: 토스트 대 인라인 메시지, 배너 과다(alert fatigue)

### Takeaway
토스트는 중요하지 않은 일시적 확인에만 쓰고, 토스트만으로 행동을 요구해서는 안 됩니다. 폼 오류는 인라인과 상단 요약으로 알립니다. GOV.UK, USWDS, NN/g의 알림 원문 지침과 "알림 피로" 정량 근거는 이번 검색에서 확보하지 못했습니다.

### Cited Findings
- 토스트는 지금 관련 있는 중요하지 않은 메시지에만 씁니다. — [Shopify App design: Alerts](https://shopify.dev/docs/apps/design/user-experience/alerts)
- 토스트 알림을 어떤 알림 이벤트에 대해 행동하는 유일한 수단으로 써서는 안 됩니다. 오류가 있으면 페이지 상단에 오류 요약을 두고 필드 옆에도 오류를 표시합니다. — [PatternFly Alert design guidelines](https://www.patternfly.org/components/alert/design-guidelines)
- 인라인 알림은 오류가 있는 폼 제출에 맞고, 토스트는 작업 흐름을 막지 않는 짧은 확인에 맞습니다. — [Red Hat UX Alert guidelines](https://ux.redhat.com/elements/alert/guidelines)
- 동기화 상태 표시줄은 관련 화면에서만 보여 줍니다(상시 배너 남발 방지). — [Google Open Health Stack Offline & Sync](https://developers.google.com/open-health-stack/design/offline-sync-guideline)

### Inferences
- 현장 작업에서는 토스트가 장갑을 낀 손이나 시선 이동 중에 쉽게 놓칩니다. 따라서 "저장됨"류 확인만 토스트(또는 항목 옆 체크)로 하고, 실패와 동기화 오류는 해결할 때까지 사라지지 않는 인라인 상태로 남기는 것이 적합합니다.
- 상단 배너는 화면당 하나(가장 중요한 상태)로 제한하는 규칙을 두면 배너 과다를 막을 수 있습니다(추론, 직접 근거는 확보하지 못함).

### Gaps
- GOV.UK notification banner와 USWDS alert의 "드물게 사용하라" 원문 지침, NN/g의 toast 및 indicators/notifications 원문은 확인하지 못했습니다(검색 결과에 나오지 않았고 사이트 접근이 차단됨).
- 알림 피로(alert fatigue)에 관한 UX 연구 근거는 확보하지 못했습니다.
