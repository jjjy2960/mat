# 비슷한 도구들의 반복 입력 가속 패턴 (Shelf44 새 대장 입력에 빌려 올 것)

> 조사 환경 메모: 이 세션에서는 웹 페이지 직접 열기(WebFetch)가 nypl.github.io, rs4.reuther.wayne.edu, docs.getodk.org 모두 네트워크 차단으로 실패했다. 따라서 아래 인용은 검색 결과의 요약·발췌에 근거하며, 원문 화면을 직접 확인하지 못했다. 스크린샷 주소는 확보하지 못했고 문서 링크만 적는다. 중요한 항목은 링크를 열어 한 번 더 확인할 것.

## 1. 기록관리·도서관 목록 도구의 빠른 입력 (ArchivesSpace RDE 상세, Koha Fast Add 등)

### Takeaway
ArchivesSpace의 Rapid Data Entry(RDE)는 "한 화면에 여러 행을 표로 입력 → 고정(sticky) 열로 값 이월 → 열 채우기(같은 값/일련번호) → 템플릿으로 열 구성·기본값 저장 → 행 검증 → 일괄 저장"의 흐름이며, Shelf44의 "철 목록 처음부터 만들기"와 구조가 거의 같다. 특히 **열 채우기의 '일련번호(Sequence) + 미리보기'**, **템플릿(보이는 열 + 기본값 묶음)**, **저장 전 일괄 검증**은 Shelf44에 아직 없는, 바로 빌려 올 만한 기능이다.

### Cited Findings
**ArchivesSpace RDE 작동 방식**
- RDE는 한 단계 계층만 만든다. 시리즈 아래 파일·아이템 목록처럼 "같은 수준의 목록"에 맞고, 계층 구조 기술에는 못 쓴다 — [NYPL Rapid Data Entry 안내](https://nypl.github.io/archival-processing/aspace/rapid-data-emtry) (검색 요약 근거)
- 폼은 빈 행 하나로 열리고, "Add Row" 버튼으로 행을 추가하며, 드롭다운으로 여러 행을 한꺼번에 추가할 수 있다 — [NYPL Rapid Data Entry 안내](https://nypl.github.io/archival-processing/aspace/rapid-data-emtry)
- **고정(sticky) 열**: 열 이름을 클릭하면 그 열이 "고정"되어, 새 행에 앞 행 값이 반복된다. 클릭으로 켜고 끈다 — [Reuther Library SuperManual](https://rs4.reuther.wayne.edu/SuperManual/02_arrangement/02_04_archival_objects/); [Smith College RDE 위키](https://github.com/smith-special-collections/sc-documentation/wiki/Rapid-Data-Entry-(RDE))
- Reuther 안내는 기술 수준(Level of Description), 공개 여부(Publish), 날짜 라벨(Date Label) 같은 열을 고정하라고 권하고, 자주 쓰는 열을 앞쪽으로 옮기라고(열 순서 바꾸기) 권한다 — [Reuther Library SuperManual](https://rs4.reuther.wayne.edu/SuperManual/02_arrangement/02_04_archival_objects/)
- **템플릿**: 폼 구성을 템플릿으로 저장해 다음에 불러 쓴다. 템플릿은 보이는 열을 줄이고 기본값을 넣어 주며, "Apply an RDE Template" 버튼으로 고른다 — [Reuther](https://rs4.reuther.wayne.edu/SuperManual/02_arrangement/02_04_archival_objects/); [NYPL](https://nypl.github.io/archival-processing/aspace/rapid-data-emtry)
- **열 채우기(Fill Column) - Basic**: 대상 열을 고르고 채울 값(Fill Value)을 넣은 뒤 Apply Fill을 누르면 그 열 전체가 같은 값이 된다 — [ArchivesSpace 화면 문구 파일 en.yml](https://github.com/archivesspace/archivesspace/blob/master/frontend/config/locales/en.yml)
- **열 채우기 - Sequence**: 먼저 행을 추가한 뒤 Fill Column → Sequence 탭 → 열 선택 → "Preview Sequence Values"로 번호를 미리 보고 적용한다. RIT 처리 매뉴얼은 이를 폴더 번호 매기기에 쓴다("Apply Sequence") — [하와이대 ArchivesSpace 지침](https://guides.library.manoa.hawaii.edu/archival_description/resources); [RIT Archives Processing Manual (PDF)](https://www.rit.edu/archives/sites/rit.edu.archives/files/2024-09/RIT%20Archives_Processing%20Manual_092724.pdf)
- 버튼 이름은 문서마다 "Apply Fill"/"Apply Sequence"로 다르게 적혀 판(version)에 따라 다를 수 있다 — 위 두 출처 비교
- **행 검증(Validate Rows)**: 저장 전에 "Validate Rows"로 모든 행이 제대로 입력됐는지 확인한 뒤 저장하라고 Getty 매뉴얼이 안내한다 — [Getty Institutional Records and Archives 매뉴얼 (PDF)](https://www2.archivists.org/sites/all/files/finding_aid_manual_9thEdition_0.pdf)
- ArchivesSpace 설계 명세에 RDE 항목으로 "Add/Reorder Rows", "Add Keystroke Shortcuts"가 들어 있다(세부 동작은 발췌에 없음) — [ArchivesSpace Data Entry and Editing 명세 (PDF)](https://archivesspace.atlassian.net/wiki/download/attachments/369557505/4+Data+Entry+and+Editing.pdf?version=1)
- RDE 대신 엑셀 시트를 채워 올리는 방식("Load a Spreadsheet")도 널리 쓰이며, 엑셀에서 셀을 끌어 복사하면 값 복사 대신 "연속 데이터 채우기"가 되어 버리는 함정이 있다는 경고가 있다 — [Wisconsin Historical Society KB](https://kb.wisconsin.edu/ceoel/118508)
- 기본값을 이용한 효율적 입력에 대한 Yale 내부 공지도 있다(세부 미확인) — [Yale ArchivesSpace 메일링](https://mailman.yale.edu/pipermail/yulaspace/2020-June/000424.html)

**Koha Fast Add**
- Fast Add는 저장에 꼭 필요한 필드만 보이는 간소 서지 입력 방식이며, 보이는 필드는 "Fast Add 프레임워크"(코드 FA)가 정한다. 최근 판은 여러 프레임워크를 Fast Add용으로 지정할 수 있다 — [ByWater Fast Add Cataloging](https://help.bywatersolutions.com/portal/en/kb/articles/fast-add-cataloging); [Koha Bug 32773](https://bugs.koha-community.org/bugzilla3/show_bug.cgi?id=32773)
- 대출 화면에서 모르는 바코드를 찍으면 바로 Fast Add로 넘어가 등록 후 대출하게 한다(작업 흐름 중간에 등록 진입) — [ByWater Fast Add Cataloging](https://help.bywatersolutions.com/portal/en/kb/articles/fast-add-cataloging)

**Koha 스테이징(검토 후 반영)**
- MARC 반입은 "Stage MARC Records for Import"로 배치 번호를 붙여 임시 보관 → "Manage Staged MARC Records"에서 반영(commit) → 필요하면 배치 단위로 되돌리기(revert). 일부만 반영된 배치는 되돌릴 수 없다는 논의가 있었다 — [Koha commit_file.pl](https://git.koha-community.org/Koha-community/Koha/raw/commit/037619ab95d502086fe9727536fad9496301d2e1/misc/commit_file.pl); [Koha 메일링 2010 (bug 5332)](https://lists.koha-community.org/pipermail/koha-commits/2010-November/001738.html)

**Libib (소규모 장서 앱)**
- 웹에서는 입력칸에 커서를 두고 바코드 스캐너로 연달아 찍으면 차례로 추가된다. 일괄은 CSV 반입이며 유효 식별자 없는 행은 건너뛴다 — [Libib Add Items](https://support.libib.com/libib/website/add-items.html); [Libib CSV 반입](https://support.libib.com/?p=201)

### Inferences
- Shelf44에 맞는 RDE 차용안:
  1. **열(필드)별 "고정" 토글**: 지금은 이월이 일괄 동작인데, 필드 이름 옆 핀 아이콘으로 "이 필드는 다음 철에 이월/비우기"를 골라 두게 하면 RDE의 sticky와 같다. 상태는 localStorage에 저장.
  2. **"번호 채우기" 미리보기**: 권호(1/3, 2/3, 3/3)나 생산연도처럼 규칙적으로 늘어나는 값을, 선택한 여러 행에 "시작값·증가폭"으로 채우되 적용 전 미리보기 목록을 보여 준다(RDE Preview Sequence Values).
  3. **입력 템플릿(시리즈별)**: "부서+단위과제+보존기간+보이는 필드" 묶음을 이름 붙여 저장하고 한 번에 적용. Koha의 Fast Add 프레임워크처럼 "필수 필드만 보기" 모드도 같은 틀로 구현 가능.
  4. **저장 전 일괄 검증**: 표 아래 "검사" 버튼 → 연도 역전, 권호 분모 불일치(1/3 다음 2/4), 보존기간 누락 같은 행에 빨간 표시. RDE Validate Rows에 해당.
  5. **스테이징 표**: 엑셀 붙여넣기 결과를 곧바로 대장에 넣지 말고 "임시 표 → 검사 → 반영", 반영 묶음 단위 되돌리기(Koha revert)를 두면 대량 실수 복구가 쉽다.
- RDE가 "한 수준 목록만" 다룬다는 제약은 Shelf44의 철 목록(평면 목록)과 정확히 맞으므로, 표(그리드) 입력 화면 자체를 PC용 보조 모드로 두는 것도 고려할 만하다.

### Gaps
- Alma Quick Cataloging, MarcEdit(작업 템플릿·Task), LibraryThing, Archivists' Toolkit, AtoM CSV import는 검색 결과에 쓸 만한 1차 자료가 잡히지 않았다(도구 호출 한도 내에서 미조사).
- RDE의 단축키 목록, "행 복사(앞 행 복제)" 기능 존재 여부, 열 순서 초기화 기능은 확인하지 못했다.
- RDE 화면 스크린샷 URL은 차단으로 확보하지 못했다. NYPL·Reuther 안내 페이지에 화면 그림이 있는 것으로 보이나 미확인.

## 2. 현장 자료 수집 앱 (ODK/KoboToolbox, Survey123, Fulcrum)

### Takeaway
현장 수집 앱의 핵심 무기는 "직전 값 기본값(필드 단위 선택)", "레코드 통째 복제(무엇을 복사할지 선택)", "즐겨찾기 답안 묶음 붙여넣기", "반복 묶음 개수 지정", "제약 + 맞춤 오류 문구"다. Shelf44는 이월은 이미 있으므로, **필드 단위 이월 선택**, **이름 붙인 즐겨찾기 묶음 여러 개**, **오류 문구가 친절한 제약 규칙**이 추가 후보다.

### Cited Findings
**ODK / KoboToolbox**
- `${last-saved#필드명}`을 XLSForm의 default 열에 넣으면 그 폼의 마지막 저장 기록 값이 기본값으로 들어간다. 첫 기록에서는 빈값이다. 마지막 저장 기록은 보통 최신이지만, 옛 기록을 고쳐 저장했다면 그것이 될 수 있다 — [ODK Form Logic](https://docs.getodk.org/form-logic) (검색 요약 근거)
- 계산 기본값 예: `if(${last-saved#patient_count} == '', 0, ${last-saved#patient_count} + 1)` 처럼 직전 값 +1로 일련번호를 매긴다 — [ODK 포럼 XLSForm 제안 스레드](https://forum.getodk.org/t/xlsform-spec-proposal-add-syntax-to-make-it-easy-to-use-a-value-from-the-last-saved-instance/18814/25)
- Collect v1.21.0 / Central v1.3.0부터 지원. 앞 기록에서 비워 둔 필드는 다음에도 비게 된다는 사용자 보고가 있다 — [ODK 포럼](https://forum.getodk.org/t/last-saved-updated/37294); [Kobo 커뮤니티](https://community.kobotoolbox.org/t/last-saved-value-from-last-saved-form/40361)
- last-saved는 반복 묶음(repeat)의 "직전 반복"에는 적용되지 않는다. 대신 `indexed-repeat()`이나 `position(..) - 1` 참조로 직전 반복 값을 가져오는 우회가 쓰인다 — [ODK 포럼](https://forum.getodk.org/t/use-a-value-from-the-last-entry-of-a-repeat/37068); [ODK 포럼](https://forum.getodk.org/t/dynamic-default-within-a-repeat-group/54826)
- KoboToolbox: repeat_count 열에 고정 숫자나 앞 답에 따른 계산값을 넣어 반복 횟수를 정하고, `count(${반복묶음})` 계산으로 개수를 센다 — [KoboToolbox Repeat groups in XLSForm](https://support.kobotoolbox.org/repeat_groups_xls.html)
- 제약(constraint)에서 `.`은 "이 문항"을 뜻하며, 맞춤 constraint message를 붙인다. 값이 없는 문항은 제약 검사를 하지 않는다는 ODK 포럼 설명이 있다 — [Kobo 커뮤니티](https://community.kobotoolbox.org/t/restrict-a-value/17228/4); [ODK 포럼](https://forum.getodk.org/t/repeat-group-and-relevance/27530)

**Survey123**
- 답을 채운 뒤 메뉴에서 "즐겨찾기 답안(favorite answers)"으로 지정하고, 새 설문에서 붙여넣는다. 한 세트만 저장되고 설문 전체 단위다 — [Survey123 Quick reference](https://doc.arcgis.com/en/survey123/capture/field-app/quickreferencegetanswers.htm); [Esri 커뮤니티 아이디어](https://community.esri.com/t5/arcgis-survey123-ideas/add-dynamically-persistent-answers-in-survey123/m-p/925396)
- 보낸편지함(Sent)에서 기존 제출을 복사해 새 설문을 만들 수 있다(보낸편지함 사용 설정 필요) — [Esri 커뮤니티](https://community.esri.com/t5/arcgis-survey123-questions/is-it-possible-to-copy-answer-from-one-survey/m-p/1227309)
- 알려진 버그: 즐겨찾기를 기존 설문에 붙이면 이미 있는 값을 덮어쓰지 않음, 계산 문항은 채워지지 않음 — [Esri BUG-000169326](https://support.esri.com/en-us/bug/when-pasting-favorite-answers-to-an-existing-survey-in-bug-000169326); [Esri BUG-000179469](https://support.esri.com/en-us/bug/paste-answers-from-favourite-does-not-populate-fields-f-bug-000179469)
- "제출 후 자동 갱신되는 지속 답안" 요청은 있으나 구현 근거는 찾지 못했다 — [Esri 커뮤니티 아이디어](https://community.esri.com/t5/arcgis-survey123-ideas/add-dynamically-persistent-answers-in-survey123/m-p/925398)

**Fulcrum**
- 필드별 "Default to previous value" 옵션: 그 필드에 마지막으로 입력한 값으로 채운다. 대부분의 필드 형식에 있고, 값은 입력한 기기(앱)에만 남는다 — [Fulcrum 도움말](https://help.fulcrumapp.com/en/articles/74901-default-to-previous-value); [Fulcrum 블로그 Sticky defaults](https://fulcrumapp.com/blog/sticky-defaults)
- 레코드 복제 시 세 가지 선택: 값+위치 / 값만 / 위치만 — [Fulcrum Android 복제 도움말](https://help.fulcrumapp.com/en/articles/462380-duplicating-a-record-in-the-android-app)
- 사용자 불만: 복제하면 복사되면 안 되는 필드까지 복사됨, 기존 레코드를 열람할 때 직전 값 기능이 끼어듦 — [Fulcrum 기능 요청](https://feedback.fulcrumapp.com/feature-requests/p/duplicate-record-from-desktop); [Fulcrum 기능 요청](https://feedback.fulcrumapp.com/feature-requests/p/disable-autofill-function-when-viewing-existing-records)

### Inferences
- **필드 단위 이월 설정**(Fulcrum식): 제목은 비우고 부서·단위과제·보존기간은 이월, 비고는 비우기처럼 필드별로 고르게. 1장의 RDE sticky와 같은 기능이므로 하나로 구현하면 된다.
- **복제 시 "무엇을 복사할지"**(Fulcrum식): "이 철 복제" 버튼에 "분류만 / 제목까지 / 전체" 선택. Fulcrum 불만처럼 비고·라벨번호처럼 철마다 달라야 하는 값은 기본 제외.
- **즐겨찾기 묶음 여러 개**(Survey123의 한계 보완): Survey123은 한 세트만 저장된다는 불만이 있으므로, Shelf44는 이름 붙인 묶음을 여러 개 두고 칩으로 고르게(=1장 템플릿과 통합).
- **수정 모드에서 이월 끄기**: 기존 철을 고칠 때는 이월·자동 채우기가 동작하지 않게(Fulcrum 불만 사례 회피).
- **직전 값 +1**(ODK 계산 예): 권호 "2/3" 다음에 "3/3"을 제안하는 기존 "다음 권" 버튼과 같은 원리. 연도·상자번호 등 다른 숫자 필드로 넓힐 수 있음.
- **제약 + 맞춤 문구**: 생산연도 종료<시작, 권호 분자>분모, 보존기간 목록 외 값 등에 한국어 안내 문구를 붙이고, 빈값이면 검사하지 않는 ODK식 규칙.

### Gaps
- ODK 공식 문서 원문(docs.getodk.org)은 차단으로 직접 확인 못함. Survey123의 repeat 관련 "직전 반복 값 복사" 공식 기능은 찾지 못했다.

## 3. 재고·실사 앱 (Sortly 등)

### Takeaway
Sortly에서 빌릴 만한 것은 **"속성 조합으로 여러 항목을 한 번에 생성 → 각 항목에 개별 ID·라벨 → 전체 선택 후 라벨 일괄 출력"** 패턴이다. Shelf44의 "권호 1/3~3/3 한 번에 만들기 → 임시 번호 라벨 일괄 출력"과 그대로 대응한다.

### Cited Findings
- Sortly 변형(variants): 새 항목을 만들 때만 추가 가능, 항목당 최대 3개 속성. 속성 선택지를 넣으면 가능한 조합을 모두 나열해 주고 조합마다 수량을 넣는다 — [Sortly How to Create Item Variants](https://help.sortly.com/how-to-create-item-variants)
- 변형마다 고유 ID가 생겨 개별 라벨이 가능하며, 변형을 전체 선택한 뒤 일괄 메뉴에서 Create Label을 고른다 — [Sortly How to Create Item Variants](https://help.sortly.com/how-to-create-item-variants)
- 일괄 반입은 새 항목 추가만 가능(기존 갱신 불가). 예전 Quick Import는 AI Bulk Import로 대체 — [Sortly Bulk Importing](https://help.sortly.com/bulk-importing-new-items-folders)
- Libib 웹: 커서를 입력칸에 두고 스캐너로 연속 입력(스캔 즉시 추가) — [Libib Add Items](https://support.libib.com/libib/website/add-items.html)

### Inferences
- **조합 생성기**: "제목 X, 연도 2010~2015, 권호 각 1권" → 6행, 또는 "연도 2019, 권 1~3" → 1/3, 2/3, 3/3. Sortly처럼 생성될 목록을 먼저 보여 주고 확인 후 추가.
- **생성 직후 라벨 일괄 출력**: 방금 만든 묶음을 자동 선택 상태로 두어 "라벨 인쇄" 한 번으로 끝나게.
- **스캔/번호 연속 입력**: 이미 붙은 임시 번호 라벨이 있는 경우 번호 입력칸에 커서를 고정하고 Enter마다 다음 철로 넘어가는 Libib식 연속 입력.

### Gaps
- 소매 재고 실사 앱(카운트 모드, "+1" 탭 등)의 구체 문서는 이번 조사에서 확보하지 못했다.

## 4. 스프레드시트·DB 도구 (Excel Flash Fill·Form, Google Sheets Smart Fill, Airtable, Notion)

### Takeaway
"예시 한두 개로 규칙을 배워 나머지를 제안하고, 사용자가 수락/거절한다"(Flash Fill·Smart Fill), "표의 열 머리를 그대로 라벨로 쓴 한 건짜리 입력 창 + Enter로 다음 빈 창"(Excel 데이터 폼), "기본값이 든 템플릿"(Notion), "주소로 미리 채운 폼"(Airtable)이 빌릴 만하다.

### Cited Findings
- Excel Flash Fill: 패턴이 있는 열을 골라 데이터 > 빠른 채우기 또는 Ctrl+E. 이름 분리처럼 데이터 패턴으로 열을 채운다 — [Microsoft: Flash fill a column of data](https://support.microsoft.com/en-au/office/flash-fill-a-column-of-data-3a9337e2-ccd9-4203-bec5-027d255f0d0e); [Microsoft: Using Flash Fill](https://support.microsoft.com/en-us/Excel/using-flash-fill-in-excel)
- 패턴이 복잡하면 예시를 두세 개 넣어야 인식한다. 원본이 바뀌어도 자동 갱신되지 않는다 — [TechRepublic](https://www.techrepublic.com/article/6-ways-to-save-time-using-flash-fill-in-microsoft-excel/); [Excel Easy](https://www.excel-easy.com/examples/flash-fill.html)
- Excel 데이터 폼: 범위/표의 열 머리를 라벨로 한 대화상자를 자동 생성. 리본에는 없고 빠른 실행 도구 모음에 "양식(Form)" 명령을 추가해야 한다 — [Microsoft: data form으로 행 추가·편집·찾기·삭제](https://support.microsoft.com/en-us/excel/add-edit-find-and-delete-rows-by-using-a-data-form); [Microsoft: What happened to the data form?](https://support.microsoft.com/en-us/excel/what-happened-to-the-data-form)
- 데이터 폼에서 "새로 만들기" 후 Enter를 누르면 표에 행이 추가되고 다음 빈 폼이 열린다 — [Microsoft Tech Community 답변](https://techcommunity.microsoft.com/discussions/excelgeneral/automated-form-for-use-with-microsoft-excel-table/3771595/replies/3785085); [Dummies](https://www.dummies.com/article/how-to-add-records-to-data-lists-via-the-data-form-in-excel-2013-170987)
- Google Sheets Smart Fill: 열에 입력하면 패턴을 찾아 수식을 만들고 나머지를 자동 완성 제안. 제안 말풍선을 눌러 수락, 취소 아이콘으로 거절. 도구 > 자동 완성에서 끈다 — [Google 도움말 Smart Fill](https://support.google.com/docs/answer/9914525); [Workspace Updates 2020](https://workspaceupdates.googleblog.com/2020/10/smart-fill-google-sheets-automate-data-entry.html)
- Gemini판 Smart Fill은 예시 행 3개 이상, 텍스트 열만, 영어만 지원 — [Google 도움말 enhanced Smart Fill](https://support.google.com/docs/answer/14226603)
- Airtable: 폼 주소에 `prefill_필드명=값`을 붙여 미리 채우고, `hide_필드명=true`로 미리 채운 필드를 숨긴다 — [Airtable Prefilling a form via encoded URL](https://support.airtable.com/docs/prefilling-a-form-via-encoded-url)
- Notion 데이터베이스 템플릿은 기본 속성값을 갖고, 템플릿으로 만들면 그 값이 자동으로 들어간다. 기본(default) 템플릿 지정 가능 — [Notion 가이드: database templates](https://www.notion.com/help/guides/using-database-templates-for-teams); [Notion API creating pages from templates](https://developers.notion.com/guides/data-apis/creating-pages-from-templates)

### Inferences
- **간이 Flash Fill**: 제목 열에서 "2019년 예산서" 예시 두 개를 보고 "연도만 다르고 나머지 같음" 같은 단순 패턴(앞뒤 고정 문자열 + 숫자 변수)을 찾아 다음 행을 제안. AI 없이 공통 접두·접미사 비교로 구현 가능. 제안은 회색 미리보기로 보이고 Tab/클릭으로 수락(Smart Fill식 수락·거절).
- **Excel 데이터 폼은 Shelf44의 현 입력 화면과 같은 모델**임을 확인: "Enter → 저장 후 빈 폼"이 사용자가 엑셀에서 기대하는 동작이다. 차이는 Shelf44가 이월을 제공하는 점이므로 이를 강점으로 안내.
- **주소 미리 채우기**(Airtable식): 단일 파일 앱이라도 `shelf44.html#dept=총무과&task=...` 같은 해시로 입력 화면을 미리 채워, 팀장이 부서별 링크/북마크를 나눠 주는 방식이 가능.
- **기본 템플릿 지정**(Notion식): 템플릿 여러 개 중 하나를 "기본"으로 표시해 새 대장 시작 시 자동 적용.

### Gaps
- Excel "연속 데이터 채우기(Fill Series)", "데이터 유효성 검사 드롭다운"의 Microsoft 공식 문서는 이번에 검색하지 못했다(일반 지식으로는 잘 알려진 기능이지만 출처 미확보).
- Airtable 그리드 키보드 동작(Shift+Enter 새 행 등)은 커뮤니티 글 제목 수준만 확인 — [Airtable 커뮤니티](https://community.airtable.com/show-and-tell-15/add-new-row-where-you-are-in-the-table-with-shift-enter-2761)

## 5. 한 줄 빠른 입력 파서 (Todoist, Fantastical, Things)

### Takeaway
Todoist·Fantastical은 한 줄 문장을 입력하는 동안 **인식된 토큰을 즉시 강조 표시하고, 결과 미리보기를 실시간으로 갱신**해 사용자가 "앱이 이렇게 이해했다"를 저장 전에 확인하게 한다. Shelf44에는 "제목 2019 1/3 총무과" 같은 한 줄을 받아 연도·권호·부서를 칩으로 뽑아 보여 주는 입력칸으로 응용할 수 있다.

### Cited Findings
- Todoist: 작업 이름과 날짜를 함께 입력하면 Quick Add가 날짜를 자동 인식해 **강조 표시**하고 저장 시 적용한다 — [Todoist 도움말: 날짜와 시간](https://todoist.com/help/articles/205325931)
- 입력하는 동안 "today" 같은 말을 강조해 마감일로 인식했음을 보여 준다. 한 줄로 날짜·프로젝트(#)·라벨(@)·우선순위(p1)를 함께 파싱 — [The Sweet Setup](https://thesweetsetup.com/using-natural-language-with-todoist/); [usecarly 블로그](https://www.usecarly.com/blog/how-to-use-natural-language-in-todoist/)
- 인식된 날짜를 지우려면 일정 선택기에서 "날짜 없음"을 고른다(강조 토큰을 눌러 인식 취소하는 공식 설명은 찾지 못함) — [Todoist 도움말](https://www.todoist.com/help/todoist/features/schedule-a-date-and-time-for-your-todoist-tasks-q7VobO)
- Fantastical: 문장을 입력하기 시작하면 이벤트 미리보기가 생기고, 미리보기를 다른 날·시간으로 끌면 입력 내용이 자동 갱신된다 — [Flexibits 도움말: Adding events and tasks](https://flexibits.com/fantastical/help/adding-events-and-tasks)
- 입력 중 미리보기는 "앱과 사용자가 같은 것을 이해했는지" 확인하는 장치이며, Return을 눌러야 확정된다 — [Daring Fireball 2011](https://daringfireball.net/linked/2011/05/17/fantastical); [MacStories 리뷰](https://www.macstories.net/reviews/fantastical-for-iphone-review/)
- Things의 자연어 입력은 앱 자체보다 Workflow(단축어)로 만든 파서 사례가 있다 — [MacStories: Things Automation](https://www.macstories.net/ios/things-automation-building-a-natural-language-parser-in-workflow/)

### Inferences
- **Shelf44 한 줄 입력칸**: 정규식으로 `\d{4}(~|-)\d{2,4}`(생산연도), `\d+/\d+`(권호), 부서 목록 일치, 보존기간 목록(영구/준영구/30년/10년/5년/3년/1년) 일치를 뽑고, 남는 글자를 제목으로 본다. 입력칸 아래에 "제목 | 2019 | 1/3 | 총무과 | 10년" 칩을 실시간으로 보여 주고, 칩의 ×를 누르면 그 토큰을 제목 글자로 되돌린다(Todoist의 빈틈을 보완).
- 기존 "제목 속 연도 → 생산연도" 기능을 이 파서로 일반화할 수 있다.
- 입력칸 안 강조는 contenteditable 대신 "투명 textarea 뒤에 같은 글자를 색칠한 div를 겹치는" 방식이 IME(한글 조합) 문제를 덜 일으킨다(구현 관점 추론, 출처 없음).

### Gaps
- Todoist에서 강조된 토큰을 눌러 인식을 취소하는 동작은 공식 출처로 확인 못함. Fantastical 한국어 파싱 지원 여부 미확인.

## 6. 일괄 생성 패턴 (범위로 N건 만들기, 증가 복제, 시리즈 템플릿, 검토 후 반영)

### Takeaway
조사한 도구들은 일괄 생성을 모두 **"규칙 입력 → 결과 미리보기 → 확정"** 3단계로 처리한다(RDE Preview Sequence Values, Sortly 조합 목록, Koha 스테이징, Fantastical 미리보기). Shelf44의 "연도 범위 → 여러 철", "권 1~N → 1/N…N/N"도 미리보기 표를 거쳐 추가하고, 묶음 단위 되돌리기를 두는 것이 정석이다.

### Cited Findings
- RDE: 행을 여러 개 추가(Add Row 드롭다운) → Sequence로 번호 채우기 → 미리보기 후 적용 — [NYPL](https://nypl.github.io/archival-processing/aspace/rapid-data-emtry); [하와이대 지침](https://guides.library.manoa.hawaii.edu/archival_description/resources)
- Sortly: 속성 선택지 → 모든 조합 나열 → 수량 입력 → 생성 — [Sortly](https://help.sortly.com/how-to-create-item-variants)
- ODK: 직전 값 +1 계산 기본값, repeat_count로 반복 횟수 지정 — [ODK 포럼](https://forum.getodk.org/t/xlsform-spec-proposal-add-syntax-to-make-it-easy-to-use-a-value-from-the-last-saved-instance/18814/25); [KoboToolbox](https://support.kobotoolbox.org/repeat_groups_xls.html)
- Koha: 스테이징 배치 → 반영 → 배치 단위 되돌리기 — [Koha commit_file.pl](https://git.koha-community.org/Koha-community/Koha/raw/commit/037619ab95d502086fe9727536fad9496301d2e1/misc/commit_file.pl)
- 엑셀 끌어 채우기는 값 복사 대신 연속 데이터로 바뀌는 함정이 있다(의도와 다른 증가) — [Wisconsin Historical Society KB](https://kb.wisconsin.edu/ceoel/118508)
- Fulcrum: 복제 시 복사 범위 선택 — [Fulcrum](https://help.fulcrumapp.com/en/articles/462380-duplicating-a-record-in-the-android-app)

### Inferences
- **"여러 철 만들기" 창** (권장 우선순위 높음):
  - 입력: 제목(연도 자리표시 `{연도}` 허용), 연도 범위 2010~2015, 연도당 권수(또는 권 범위), 나머지 필드는 현재 폼 값 이월.
  - 미리보기 표: 6행(또는 연도×권 조합) 표시, 각 행 개별 수정·제외 체크 가능.
  - 확정 → 대장에 추가, 방금 추가한 묶음을 선택 상태로 → "라벨 인쇄"/"이 묶음 되돌리기" 버튼 제공.
- **증가 복제 규칙을 명시적으로**: 엑셀 끌기 함정처럼 "복사인지 증가인지" 모호하지 않게, 버튼을 "같은 값 복제"와 "+1 복제(연도/권)"로 분리(이미 있는 '같은 제목 다음 해', '다음 권' 버튼이 이 원칙에 맞음).
- **구현 난이도**: 모두 일반 JS 배열 생성 + 표 렌더 + localStorage로 가능하며 서버나 외부 라이브러리가 필요 없다.

### Gaps
- "검토 후 반영" 스테이징 화면의 실제 UI 사례(스크린샷)는 확보하지 못했다. 실무자 발표·블로그(RDE 사용 후기 등)도 이번 한도 안에서 찾지 못했다.
