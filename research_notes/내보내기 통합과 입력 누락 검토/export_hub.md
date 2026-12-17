# 내보내기(엑셀·CSV·인쇄) 통합 설계 조사 노트

작성 2026-12-17. 대상: Shelf44(오프라인 단일 HTML, 현장 태블릿 + 관리자 PC). 내보내기 버튼 약 15개가 탭마다 흩어져 있음.

## 출처 표기 규칙
- 표시 없음: 원문 또는 공식 문서 본문을 직접 확인함(이번 세션에서는 Microsoft Learn 문서만 본문 확인 가능).
- **※2차**: 이 세션 네트워크가 sap.com, owasp.org, carbondesignsystem.com, nngroup.com, support.microsoft.com 등을 막아서 검색 결과 요약(스니펫)으로만 봄. 원문 문장 그대로 인용하기 전에 다시 확인 필요.

---

## 1. 큰 그림: "한 곳에 모으기" vs "그 화면에서 바로" — 결론은 둘 다

대부분의 제품은 **두 층**을 같이 둔다.
1. **그 자리 내보내기(contextual)**: 지금 보고 있는 표·목록·보고서 바로 위(툴바, 머리 영역)에 "내보내기" 하나. 필터가 걸려 있으면 필터된 그대로 나감.
2. **모아 보기(hub / export log / 전체 내보내기)**: 설정 메뉴나 별도 화면에서 "무엇을 내보낼 수 있는지 전체 목록 + 지난 내보내기 기록".

| 제품/디자인 시스템 | 그 자리 내보내기 | 모아 보기(허브) | 메모 |
|---|---|---|---|
| SAP Fiori "Export to Spreadsheet" ※2차 | 표 툴바의 메뉴 버튼. 아이콘 누르면 기본 설정으로 즉시, 드롭다운에 "Export" / "Export As…" | 없음(목록 보고서 표준 기능으로 기본 켜짐) | Export As 대화상자에서 파일 이름 등 설정. 진행 중엔 **모달 진행 표시 + 취소 가능**, 끝나면 자동 다운로드. 화면 서식이 아니라 **원본 데이터 기준**으로 나감. 권장 한도: PC 100만 칸, 태블릿·폰 10만 칸. 목록 항목은 "한 데이터 = 한 열"로 펼쳐 엑셀에서 정렬·필터 가능하게. https://www.sap.com/design-system/fiori-design-web/v1-145/ui-elements/export-to-spreadsheet/usage |
| IBM Carbon 데이터 테이블 ※2차 | 표 툴바 = "전역 동작(설정, 복합 필터, **내보내기**, 편집)" 자리. 툴바 아이콘 5개 이하 권장(v9) | – | 선택 행 일괄 동작(batch action) 막대는 행을 고르면 나타남. 내보내기는 원칙적으로 툴바(전역) 쪽. https://carbondesignsystem.com/components/data-table/usage/ |
| Carbon Export pattern ※2차 | – | – | (a) 기본 이름이 직관적이고 저장 위치 선택이 없으면 **버튼 누르면 바로 내보내고 끝**, (b) 이름을 바꿀 수 있으면 기본 이름이 미리 채워진 입력창 대화상자, (c) 형식이 2~5개면 **라디오 버튼 + 무난한 기본값 미리 선택 + 어떤 형식을 고를지 안내**, (d) 오류는 대화상자 안에 표시, 성공은 알림. https://carbondesignsystem.com/community/patterns/export-pattern |
| AWS Cloudscape ※2차 | "한 항목에 붙는 동작"은 in-context, "여러 개/전체에 적용되는 동작"은 global → 표 머리나 페이지 머리 버튼/드롭다운 | – | 여러 행에 반복할 수 있는 동작은 전역 동작으로 두어 한 줄씩 반복하지 않게. https://cloudscape.design/patterns/general/actions/global-actions/ |
| Microsoft Power BI (본문 확인) | 각 시각화의 "… → Export data". **필터가 걸려 있으면 필터된 대로** 나가고, 엑셀 첫 줄에 "Applied filters: …"를 적어 줌. "요약 데이터 / 원본(underlying) 데이터 / 현재 배치 그대로" 중 선택 | 관리자 설정에서 내보내기 허용 여부 제어 | 한도: xlsx 150,000행, CSV 30,000행. 한도에 걸리면 **엑셀 파일 맨 아래에 "Exported data exceeded the allowed volume. Some data might have been omitted."** 문구를 붙임 → "잘린 줄 모르고 쓰는 사고" 방지. 모바일에서는 파일 이름 = 시각화 이름(없으면 data). https://learn.microsoft.com/power-bi/visuals/power-bi-visualization-export-data , https://learn.microsoft.com/power-bi/explore-reports/mobile/mobile-apps-view-phone-report#export-data-to-excel |
| Google Sheets ※2차 | File > Download > xlsx / PDF / CSV(**"current sheet"이라고 범위를 이름에 표시**) | – | PDF는 인쇄 설정에서 "현재 시트/전체 통합문서/선택한 셀" 범위 선택. CSV·PDF는 수식이 값으로 바뀜. https://support.google.com/docs (3자 가이드 경유) |
| Airtable ※2차 | 보기(view) 메뉴의 "Download CSV" | – | **보이는 필드·필터 적용된 행만** 나감. 전부 받으려면 필터 없는 전용 보기를 만들라고 공식 도움말이 안내. → "조용히 일부만 나가는" 함정의 대표 사례. https://support.airtable.com/docs/download-a-view-to-csv |
| Notion ※2차 | 페이지 "… → Export"(Markdown & CSV / PDF, "하위 페이지 포함" 선택) | 설정 > 워크스페이스 > "Export all workspace content" → 메일 링크(7일 만료) | 하위 폴더가 깊으면 Windows 경로 길이 초과 → "하위 페이지 폴더 만들기" 끄기 옵션. https://www.notion.com/help/export-your-content |
| Jira ※2차 | 이슈 검색 화면의 Export(CSV 현재 필드/전체 필드, Excel) | – | 기본 1,000건 한도(서버 보호용), 클라우드는 비동기로 1만 건까지. **한도 때문에 일부만 나가는 문제**가 KB 단골 주제. https://support.atlassian.com/jira/kb/filter-export-only-contains-1000-issues-in-jira-server/ |
| HubSpot ※2차 | 레코드 목록 화면의 Export | **내보내기 기록(export log)**: 사용자별 지난 내보내기 목록, 30일 안 파일 재다운로드, 기록은 3년 보존, 관리자는 누가 언제 받았는지 확인 | 대용량 내보내기 알림 기준을 관리자가 설정. https://knowledge.hubspot.com/import-and-export/view-a-log-of-your-users-exports-in-your-account |
| Zendesk Explore ※2차 | 보고서/대시보드 내보내기 | "Dataset exports" 페이지에서 **진행 상태** 확인, 완료 메일, 7일 뒤 파일 삭제 | https://support.zendesk.com/hc/en-us/articles/6037992005914 |
| Salesforce 보고서 ※2차 | 보고서 "Export…" → "Formatted Report(묶음·소계·합계 유지, 공유·인쇄용)" vs "Details Only(원자료, 분석용)", 인코딩 선택(한중일 문자용) | – | "보기 좋은 보고서"와 "다시 가공할 원자료"를 **명시적으로 나눠서** 고르게 함. (3자 가이드: xlsx 10만 행에서 조용히 잘린다는 주장 — 미확인) |
| Stripe ※2차 | 보고서 각 구역 오른쪽 위 "Download"(CSV), 열 세트 "기본 / Custom" | 예약 보고서 | 날짜는 계정 시간대 기본, UTC 열은 사용자 선택. 필터된 활동 내보내기는 **보이는 페이지가 아니라 필터에 맞는 전체**. https://docs.stripe.com/reports/options |
| GOV.UK / 스코틀랜드 정부 ※2차 | 파일 다운로드 링크에 **제목 + 형식 + 크기**를 같이 표기(스크린리더도 읽음) | – | https://designsystem.gov.scot/components/file-download , https://components.publishing.service.gov.uk/component-guide/attachment_link |

Material Design, Atlassian Design System에는 "내보내기 전용" 지침을 찾지 못함(Atlassian은 드롭다운 메뉴·버튼 이름 지침만: "버튼 이름은 누르면 무슨 일이 생기는지 알게" ※2차 https://atlassian.design/components/dropdown-menu ).

### 정리
- 업계 공통: **"그 화면 내보내기"는 지우지 않는다.** 사람은 지금 보고 있는 목록을 그대로 받기를 기대함(Power BI, Airtable, Stripe 모두 "현재 필터 그대로").
- 허브는 (1) 전체 목록 한눈에 보기(찾기 쉬움), (2) 지난 내보내기 기록·재다운로드, (3) 여러 개 한 번에(묶음/결과보고서) 용도. HubSpot·Zendesk·Notion 모두 허브는 "기록 + 전체 백업" 성격.
- 범위를 **버튼 이름이나 대화상자에 글자로** 드러냄("current sheet", "Applied filters", "Formatted vs Details only").

---

## 2. 내보내기 대화상자 모범 사례(근거별)

| 항목 | 권장 | 근거 |
|---|---|---|
| 기본은 한 번 클릭 | 기본값으로 바로 나가는 버튼 + "설정 후 내보내기"는 따로 | SAP Export / Export As ※2차, Carbon export pattern (a) ※2차 |
| 범위 | 전체 / 현재 필터 / 선택한 것. 화면에 필터가 걸려 있으면 **기본값 = 필터 그대로**, 그리고 그 사실을 문구로 표시 | Power BI(본문), Airtable·Stripe ※2차 |
| 형식 | 2~5개면 라디오, 무난한 기본값(xlsx) 미리 선택, 형식별 한 줄 설명("CSV: 다른 프로그램에 넣을 때") | Carbon ※2차 |
| "보기 좋은 보고서" vs "원자료" | 서식·소계·제목줄 있는 xlsx와, 머리글 1줄 + 데이터만 있는 표를 구분 | Salesforce ※2차, SAP(목록은 한 데이터 = 한 열) ※2차 |
| 열 선택 | 기본 열 세트 + 사용자 지정. 숨긴 열이 빠진다는 사실을 표시 | Stripe ※2차, Airtable 함정 ※2차 |
| 파일 이름 | 기본 이름 미리 채움, 수정 가능, 확장자는 고정 | Carbon ※2차. Windows 경로 길이 문제(Notion) ※2차 |
| 행 수 미리 보기 | 내보내기 전에 "N건이 나갑니다" | 직접 지침 문서는 못 찾음. Semrush 내보내기 팝업은 "처음 100/500/…건" 선택으로 건수를 명시 ※2차 |
| 진행 표시 | 오래 걸리면 진행 표시 + 취소 | SAP ※2차, Zendesk 진행 상태 페이지 ※2차 |
| 한도·잘림 알림 | 잘렸으면 파일 안에도, 화면에도 알림 | Power BI 바닥글 문구(본문), Jira 1,000건 문제 ※2차 |
| 오류 | 대화상자 안에 오류 표시(닫지 않음), 성공은 알림 | Carbon ※2차 |
| 기록 | 최근 내보내기 목록(무엇을·언제·몇 건·누가), 재다운로드 | HubSpot·Zendesk ※2차 |
| 다운로드 링크 표기 | 이름 + 형식 + 크기 | GOV.UK·스코틀랜드 ※2차 |

---

## 3. 데이터가 망가지지 않게 — 엑셀 함정 체크리스트

### 3-1. 숫자처럼 생긴 글자
- **앞자리 0 사라짐, 긴 숫자 지수표기·뒷자리 0으로 바뀜**: 엑셀은 숫자를 **유효숫자 15자리**까지만 저장(IEEE 754). 16자리 이상은 반올림되어 뒷자리가 0이 됨. 본문 확인: https://learn.microsoft.com/troubleshoot/microsoft-365-apps/excel/floating-point-arithmetic-inaccurate-result
- Microsoft 지원 "앞자리 0과 큰 숫자 유지" ※2차: CSV를 열 때 엑셀이 자동으로 앞자리 0을 지우고 큰 수를 1.23E+15처럼 바꿈. 해결: 데이터 > 텍스트/CSV에서 열을 "텍스트"로 지정해 불러오기. https://support.microsoft.com/en-us/office/keep-leading-zeros-and-large-numbers-1bf7b935-36e1-4985-842f-5dfa51f85fe7
- "자동 데이터 변환 설정"(Microsoft 365, ※2차): 앞자리 0 제거 / 15자리 넘는 수 지수표기 / 'E' 들어간 글자 지수 변환 / 글자+숫자 날짜 변환을 각각 끌 수 있음. 단 **이미 바뀐 값은 되돌리지 못함**, 그리고 받는 사람 PC 설정이라 우리가 제어 못 함. https://support.microsoft.com/en-us/excel/set-automatic-data-conversions , https://support.microsoft.com/en-us/excel/stop-automatically-changing-numbers-to-dates
- 결론: **xlsx는 셀 형식을 '텍스트(@)'로, 값 타입을 문자열로 직접 써 주면 안전**. CSV는 형식 정보가 없어 받는 쪽 엑셀이 다시 추측하므로 근본 해결 불가 → 관리번호·철 번호·분류번호·"1-2" 같은 값은 xlsx를 기본으로 권장.
- 문서번호 "1-2", "3/4" 같은 값은 CSV에서 날짜(1월 2일)로 바뀔 위험 ※2차(위 Microsoft 문서).

### 3-2. 날짜
- 날짜를 글자로 쓸지 날짜 값으로 쓸지 열마다 정하기. Power BI는 내보낸 날짜 형식이 **받는 PC의 지역 형식**으로 바뀐다고 명시(본문). → 대장 제출용이면 "2026-12-17" 글자, 계산용이면 날짜 값 + 표시 형식 yyyy-mm-dd.

### 3-3. 한글 CSV
- UTF-8 CSV는 **BOM이 있어야 엑셀이 더블클릭으로 바르게 엶**. 없으면 데이터 > 텍스트/CSV로 불러와야 함 ※2차. https://support.microsoft.com/en-us/office/opening-csv-utf-8-files-correctly-in-excel-8a935af5-3416-4edd-ba7e-3dfd2bc4a032
- 일부 구버전·Mac 엑셀에서 BOM이 있어도 잘못 읽는 사례 보고(커뮤니티, ※2차) → CSV 옆에 "엑셀용은 xlsx를 쓰세요" 안내가 안전.

### 3-4. CSV 수식 주입(OWASP)
- 셀 값이 `=`, `+`, `-`, `@`, 탭(0x09), CR(0x0D), LF(0x0A)(및 전각 형태)로 시작하면 엑셀이 수식으로 실행할 수 있음. 권장: 모든 칸을 큰따옴표로 감싸고 위 문자로 시작하면 앞에 작은따옴표 `'`를 붙임 ※2차. https://owasp.org/www-community/attacks/CSV_Injection
- 한계: 엑셀에서 저장 후 다시 열면 따옴표·이스케이프가 사라져 수식이 다시 살아날 수 있음, 모든 프로그램에 안전한 단일 방법은 없음 ※2차. OWASP 테스트 가이드는 **"엑셀에서 저장→다시 열기" 후 확인**을 권함 ※2차. https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/07-Input_Validation_Testing/21-Testing_for_CSV_Injection
- xlsx는 셀을 문자열 타입으로 쓰면 수식으로 실행되지 않음(수식은 별도 `<f>` 요소). 단, 사용자가 그 셀을 편집하고 엔터 치면 수식이 됨 → 위험은 낮지만 0은 아님.

### 3-5. 엑셀 한도(본문 확인: Microsoft Learn Fabric "Excel Advanced data destination")
- 시트당 1,048,576행 × 16,384열, **셀당 32,767자**, **시트 이름 31자**, 시트 이름에 `\ / ? * [ ]` 불가(`:`도 엑셀 UI에서 불가), 작은따옴표로 시작·끝 불가, 같은 이름 중복 불가(대소문자 무시).
  https://learn.microsoft.com/fabric/data-factory/dataflow-gen2-data-destinations-excel-advanced#notes-and-limitations
- Office JS: "시트 이름은 32자 미만". https://learn.microsoft.com/javascript/api/excel/excel.worksheet
- 셀 32,767자 넘으면 잘림(IBM Cognos 문서 ※2차).

### 3-6. 다 나갔는지 확인하는 방법
- **건수 바닥글/요약**: 파일 안에 "총 N건, 필터: …, 만든 날짜, 앱 버전" 줄 또는 별도 '정보' 시트. Power BI가 첫 줄에 적용 필터, 한도 초과 시 바닥글 문구를 넣는 방식이 선례(본문).
- **화면 건수와 파일 건수 대조**: 내보내기 직후 토스트에 "N건 저장"(현재 앱 CSV는 이미 함).
- **체크섬**: 행 수 + 핵심 열(예: 철 ID) 정렬 후 해시(SHA-256, Web Crypto `crypto.subtle.digest`)를 정보 시트에 적어 두면, 같은 데이터에서 다시 뽑았을 때 같은지 비교 가능. 업계 표준 UI 사례는 못 찾음(데이터 공학 관행) — 관리자 PC용 고급 기능 정도로.
- 내보내기 직후 자체 검증: 만든 파일을 다시 읽어(SheetJS로 파싱) 행 수·빈 필수칸 수를 세서 원본과 비교 → 불일치 시 경고.

---

## 4. HCI 근거: 왜 흩어진 버튼이 힘든가

- **정보 수렵 이론(Information Foraging), Pirolli & Card 1999**, Psychological Review 106(4):643–675, DOI 10.1037/0033-295X.106.4.643 ※2차. 사람은 단서(글자·아이콘)의 "냄새(information scent)"가 강한 길을 따라감. 탭 이름(예: "점검", "이동")에서 "여기에 엑셀이 있겠다"는 냄새가 약하면 사용자는 탭을 하나씩 열어 보는 비용을 치름. → 허브 + 각 탭의 같은 자리·같은 아이콘이 냄새를 일정하게 만듦.
- **찾기(findability) vs 발견(discoverability)**, NN/g ※2차: 찾기 = 있다고 아는 것을 찾아가는 것, 발견 = 몰랐던 기능을 우연히 만나는 것. 둘은 평가 방법도 다름(찾기는 트리 테스트, 발견은 첫 클릭·관찰). https://www.nngroup.com/videos/findability-vs-discoverability/ , https://www.nngroup.com/articles/navigation-ia-tests/
  - 이 앱 상황: "보존기간경과", "표본검수", "7시트 결과보고서"는 **존재 자체를 모르는(발견 문제)** 내보내기. 허브의 전체 목록이 발견을 해결, 각 탭 버튼이 찾기를 해결.
- **기능 비대(bloat)**, McGrenere & Moore, Graphics Interface 2000, pp.187–196, DOI 10.20380/GI2000.25 ※2차. 객관적 비대에는 (1) 안 쓰는 기능 제거, (2) 소수만 쓰는 기능은 상위 화면에서 내리기를 권함. 주관적 비대(사용자가 느끼는 복잡함)는 더 어려운 설계 문제. https://www.dgp.toronto.edu/~joanna/papers/gi_2000_bloat.pdf
  - 적용: 현장(태블릿)에서 거의 안 쓰는 관리자용 내보내기(결과보고서, 대장 정렬 분할 등)는 현장 화면에서 빼고 허브(관리자)로.
- **적응형 메뉴는 오히려 느릴 수 있음**, Findlater & McGrenere 2004 (CHI), Findlater & Gajos 2009 리뷰 ※2차: 사용 빈도로 메뉴 순서를 자동으로 바꾸는 방식은 정적 메뉴보다 성능·만족도가 떨어질 때가 많음. https://www.cs.ubc.ca/labs/edapt/papers/findlater2004.pdf
  - 적용: 허브 목록 순서는 **고정**(업무 순서대로), "자주 쓰는 것"은 순서 재배치 대신 별도 "최근 내보내기" 칸으로.
- NN/g 메뉴 설계 체크리스트(17개) ※2차 — 관련 원칙: 메뉴는 보이게, 관련 항목 묶기(구분선), 현재 위치 표시. https://www.nngroup.com/articles/menu-design/
- NN/g 일괄 동작 3원칙 ※2차: 전체 선택 제공, 선택 시 나타나는 동작 막대, 명확한 피드백·되돌리기. https://www.nngroup.com/videos/bulk-actions-design-guidelines/

---

## 5. 현재 앱 코드 상태 메모(src/app, 2026-12-17 확인)

이미 잘 되어 있는 것:
- CSV: UTF-8 BOM, CRLF, 모든 칸 따옴표, `= + @ 탭 CR`과 "숫자 아닌 `-`" 앞에 `'` 붙임(수식 주입 방지), 제어문자 제거 — `29-output.js` `csvCell`. OWASP 권장 수준과 맞음(LF 시작, 전각 `＝＋－＠` 는 미포함 → 추가 검토).
- xlsx: 32,767자 초과 시 잘라서 "…(잘림)" 표시(`29-output.js` 57행), 시트 이름 31자·금지문자·중복 처리(`xlName`), `33-forms.js`도 31자 처리.
- 파일 이름 대부분 `종류_조사이름_stamp().xlsx` 규칙.

주의할 것(통합 시 손볼 곳):
- **xlsx 만드는 엔진이 셋**: ExcelJS(`xlsxSave`/`formXlsx`/`hlpXlsx`), SheetJS(`41-moves.js`, `46-paste-cells.js`), 자체 OOXML 작성기(`47-ooxml-writer.js`). 같은 값이 출력물마다 다르게(문자열/숫자, 날짜 형식, 잘림 처리) 나갈 수 있음. 32,767 초과 처리도 다름: 29-output은 잘라서 표시, 41-moves는 **오류로 중단**.
- 파일 이름 규칙 불일치: 분류목록은 `ymd()`, 일일보고는 `r.day`, 보존기간경과는 `Y`, 나머지는 `stamp()`. 납품_/분할_ 은 조사 이름이 뒤에.
- 내보내기 함수가 약 20개 파일에 흩어져 있어(29, 30, 31, 32, 33, 34, 36, 41, 43, 46, 47 등) 허브가 부를 **단일 등록표(registry)** 가 없음.

---

## 6. 이 앱에 대한 구체 권장 사항(구현 가능한 것만)

1. **내보내기 등록표 1개 만들기**: `EXPORTS = [{id, 이름, 설명, 형식:['xlsx','csv'], 대상:'현장|관리자', 탭, 건수(): number, 실행(opt)}]`. 각 탭 버튼과 허브가 모두 이 표의 `실행`을 부르게 해서 버튼은 여러 곳, 코드는 한 곳.
2. **"내보내기 센터" 화면(관리자 PC 기본, 태블릿은 메뉴 안)**: 업무 순서로 고정 묶음 — ①현장 진행(일일보고, 작업목록, 이동목록) ②대장(목록대장, 대장 정렬, 2차 대조용, 양식 대장) ③점검·검수(점검 결과, 표본검수, 보존기간경과) ④제출(이관목록, 분류 정렬 목록, 7시트 결과보고서). 각 줄에 이름·한 줄 설명·**지금 나갈 건수**·형식 버튼. 순서는 사용 빈도로 자동 재배치하지 않음(Findlater & McGrenere).
3. **그 자리 버튼은 남기되 모양 통일**: 모든 탭에서 같은 위치(표 머리 오른쪽), 같은 아이콘+"내보내기" 한 버튼 → 누르면 그 탭 항목이 미리 선택된 작은 대화상자. 탭마다 xlsx/CSV 버튼 두 개씩 늘어놓지 않기(Carbon 툴바 5개 이하).
4. **대화상자 = 범위 + 형식 + 이름 + 건수**: 범위 라디오(전체 / 지금 필터 "보존기간=영구, 132건" / 선택한 것), 형식 라디오(xlsx 기본, CSV는 "다른 프로그램용"), 파일 이름 미리 채움(수정 가능, 확장자 고정), 버튼 문구에 건수 "132건 내보내기". 필터가 걸린 상태면 노란 줄로 "필터 적용 중" 표시(Airtable 함정 방지).
5. **모든 xlsx에 '정보' 시트(또는 마지막 줄) 추가**: 조사 이름, 만든 시각, 앱 버전, 범위·필터 조건, 총 건수, 빈 필수칸 수, 잘린 셀 수, 데이터 해시(SHA-256 앞 12자리). Power BI의 "Applied filters"·한도 초과 바닥글 방식.
6. **내보낸 뒤 자동 검증**: 만든 Blob을 다시 읽어(SheetJS) 데이터 행 수 = 원본 건수인지, 32,767 잘림·빈 필수칸이 있는지 확인 → 다르면 경고 토스트 + 기록에 "⚠ 불일치". 태블릿에서 느리면 1만 건 이상일 때만 생략하고 행 수만.
7. **식별자 열은 xlsx에서 항상 텍스트 형식(@)+문자열 값**: 철 번호, 관리번호, 분류번호, 상자 번호, 생산연도처럼 앞자리 0·하이픈·16자리 이상이 생길 수 있는 열. 세 엔진(ExcelJS·SheetJS·OOXML)에 같은 열 타입 표를 적용하고, 날짜는 "제출용=yyyy-mm-dd 글자" 하나로 통일.
8. **xlsx 작성 경로 하나로 모으기(또는 공통 셀 변환 함수)**: 값 정리(제어문자 제거, 32,767 처리, 날짜·숫자 판단)를 `xlVal` 하나로 통일하고 SheetJS/OOXML 경로도 이 함수를 거치게. 32,767 초과는 "중단" 대신 "잘라서 표시 + 정보 시트에 개수 기록"으로 통일.
9. **CSV 수식 방지 보강**: 시작 문자에 LF(`\n`)와 전각 `＝ ＋ － ＠` 추가(OWASP 목록). CSV 버튼 옆에 "엑셀에서 열면 0으로 시작하는 번호가 바뀔 수 있어요. 엑셀용은 xlsx" 안내 한 줄.
10. **파일 이름 규칙 통일**: `{종류}_{조사이름}_{범위요약}_{YYYYMMDD-HHmm}.{확장자}`(예: `목록대장_2026본청_필터-영구_20261217-1430.xlsx`). 금지문자 제거, 전체 80자 이내로 잘라 Windows 경로 길이 문제 예방(Notion 사례). 일일보고처럼 날짜가 의미인 것은 `{업무일}`을 넣고 뒤에 생성시각 유지.
11. **최근 내보내기 기록(로컬)**: IndexedDB에 최근 30건 — 종류, 시각, 범위, 건수, 해시, 결과(성공/경고/실패), 누가(현장 기기 이름). 허브 맨 위에 "최근" 칸으로 보여 주고 "같은 설정으로 다시" 버튼. 파일 자체는 저장하지 않음(용량). HubSpot export log 방식의 축소판.
12. **실패·진행 메시지 규칙**: 2초 넘게 걸리는 것(7시트 결과보고서, 대장 정렬 분할)은 진행 표시 + 취소, 실패 시 대화상자를 닫지 말고 "무엇이 / 왜 / 어떻게" 세 줄(예: "엑셀 도구를 불러오지 못했습니다 → 앱을 다시 열거나 CSV로 저장하세요"). 0건이면 버튼을 비활성화하고 이유("해당하는 철이 없습니다")를 미리 표시.

검증 방법 제안: 각 내보내기마다 (a) 앞자리 0 번호, (b) "1-2" 문서번호, (c) `=1+1` 제목, (d) 3만 자 비고, (e) 한글·이모지, (f) 0건/1건/1만 건 데이터로 자동 테스트 → 파일을 다시 읽어 값이 같은지 비교(tests 폴더에 회귀 테스트로).

---

## 확인 못 한 것 / 한계
- SAP, Carbon, OWASP, NN/g, Microsoft 지원(support.microsoft.com) 원문은 네트워크 차단으로 직접 열지 못함(※2차). 문장 인용이 필요하면 해당 도메인 허용 후 재확인.
- "내보내기 전 행 수 미리 보기", "체크섬"을 명시적으로 권하는 공식 디자인 시스템 문서는 찾지 못함 — 위 권장 5·6번은 Power BI 선례와 일반 데이터 관행에 기반한 제안.
- Material Design·Atlassian에는 내보내기 전용 지침 없음(찾은 범위 내).
