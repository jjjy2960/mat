# 서가 목록(상자 목록·철 목록·위치 대장) 해외 사례: 도구와 방법 조사 노트

- 목적: 서가별로 기록물철(제목, 연도, 보존기간, 부서, 서가 위치, 권수)을 입력해 엑셀 목록대장으로 내보내는 오프라인 태블릿 앱(shelf44)의 개선점 찾기.
- 범위 제외: 바코드 스캔, 사진·OCR 입력(사용자 요청).
- 작성일: 2026-12-17.

## 출처 표기 규칙
- **(원문)**: 원본 파일을 직접 읽음. 이번 세션에서 직접 읽을 수 있었던 곳은 GitHub뿐입니다. ArchivesSpace 소스 코드(github.com/archivesspace/archivesspace)와 AtoM 공식 문서 저장소(github.com/artefactual/atom-docs)를 받아서 읽었습니다.
- **※2차**: 검색 결과 요약(스니펫)만 봤고 원문은 못 읽음. archives.gov, nationalarchives.gov.uk, naa.gov.au, bundesarchiv.de, cao.go.jp, archives.go.kr, nypl.github.io, docs.archivesspace.org, journal.code4lib.org, american-archivist 같은 사이트는 이 세션의 네트워크 설정이 막고 있었습니다. 숫자나 서식 항목을 앱에 반영하기 전에 원문을 한 번 확인해야 합니다.

---

## 1. 위치를 어떻게 나누어 적나 (위치 모델)

### 1-1. ArchivesSpace (원문: 스키마 코드)
- 위치(location) 레코드 필드: `building`(필수), `floor`, `room`, `area`, 그리고 **좌표 3단계** `coordinate_1_label/indicator`, `coordinate_2_…`, `coordinate_3_…`. 예를 들면 label=“Range”, indicator=“12” 식으로, **단계 이름(label)과 값(indicator)을 따로 저장**합니다. `title`은 읽기 전용이고 이 필드들을 이어 붙여 자동으로 만듭니다.
  - 출처: https://github.com/archivesspace/archivesspace/blob/master/common/schemas/location.rb
- **위치 일괄 생성(location batch)**: 좌표 1~3 각각에 `label`, `start`, `end`, `prefix`, `suffix`를 주면 범위를 곱해서 위치를 한꺼번에 만듭니다. 예: 서가 A1~A20 × 단 1~6 = 120개 위치. 만들기 전에 “미리 보기(preview-locations)” 단추로 만들어질 목록을 먼저 보여 줍니다.
  - 출처: https://github.com/archivesspace/archivesspace/blob/master/common/schemas/location_batch.rb, frontend/app/assets/javascripts/locations.batch.js
- 상자(top_container): `indicator`(상자 번호, 필수), `type`(상자 종류, 관리 어휘), `container_profile`(상자 규격), `container_locations`(위치 연결 목록). 위치 연결에는 `status`(현재/이전), `start_date`(필수), `end_date`, `note`가 있어 **위치 이동 이력**이 남습니다.
  - 출처: common/schemas/top_container.rb, container_location.rb
- 하위 단위(sub_container): `type_2/indicator_2`(예: 폴더 3), `type_3/indicator_3`. 즉 **상자 > 폴더 > 하위폴더**를 상자 레코드 하나에 매달아 표현합니다.
- 상자 규격(container_profile): 이름, 단위, 가로·세로·깊이(필수), `extent_dimension`(분량 계산에 쓸 변), `stacking_limit`(몇 개까지 쌓는지). 규격 × 상자 수로 **선반 공간 계산**을 합니다.
- “Manage Top Containers” 화면에서 상자를 여러 개 골라 위치·규격을 **한 번에 바꿉니다**. 다만 100개가 넘으면 느리고 350개 넘게 하다가 멈췄다는 사용자 보고가 있습니다. ※2차
  - https://guides.library.yale.edu/ASpaceContainerManagement , https://groups.google.com/a/lyrasislists.org/g/Archivesspace_Users_Group/c/mBDfrqMvyAs

### 1-2. AtoM (원문: 공식 문서)
- 물리적 보관(physical storage)은 **이름(Name), 위치(Location), 종류(Type)** 세 칸뿐입니다. 이름과 위치는 자유 입력이고, 종류는 관리 어휘(분류표)에서 고릅니다. 이미 있는 상자는 **입력하는 동안 자동완성**으로 제안합니다.
- 중요한 함정: CSV로 가져올 때 `physicalObjectName`만 넣고 `physicalObjectLocation`을 비우면, 이름이 같은 “Box 1”을 서로 다른 것으로 보고 **중복 레코드를 만듭니다**. 문서는 “Box 1 + Shelf 1”처럼 **위치와 짝지어야 같은 상자가 구분된다**고 설명합니다. 잘못 합치는 것보다 중복을 만드는 쪽을 기본으로 택했다고 적혀 있습니다.
  - 출처: https://github.com/artefactual/atom-docs/blob/2.10/user-manual/import-export/csv-import.rst (Physical object-related import columns)
- 한 칸에 `|`로 여러 값을 넣을 수 있는데, 한 열을 `|`로 나누면 관련 열도 같은 개수로 나눠야 합니다.
- **보관 보고서**: 상자 목록을 CSV로 받거나, 인쇄용 HTML(상자 내용 목록)을 만듭니다. **어디에도 연결되지 않은 상자**를 찾는 옵션이 있습니다.
  - 출처: atom-docs/user-manual/add-edit-content/physical-storage.rst (Generate a physical storage report)

### 1-3. 기타
- 도서관 재고 점검(Koha): 위치와 청구기호 범위로 **“있어야 할 목록(shelf list)”을 먼저 뽑아** 인쇄하거나 노트북에 띄워 놓고 하나씩 지웁니다. “서가 순서가 어긋난 자료(Shelved out of order)” 표시와 “마지막 확인 날짜(last seen)”를 기록합니다. ※2차 (바코드 부분은 제외하고 흐름만 참고)
  - https://help.bywatersolutions.com/portal/en/kb/articles/taking-inventory-in-koha , https://git.koha-community.org/Koha-community/Koha/raw/branch/main/tools/inventory.pl
- OCLC OLIB 재고 점검은 불일치를 이름 붙여 분류합니다: 서가에 있는데 목록에 없음 / 목록에 있는데 서가에 없음(missing) / 잘못 꽂힘(misshelved). ※2차
  - https://help.oclc.org/Library_Management/OLIB/Stocktake/30Run_stocktake_checks
- 미주리대 기록관 “Shelf Read”: 1년에 두 번(1월·7월) 인쇄한 서가 목록과 실물을 대조하고, 다른 점을 표시한 뒤 전자 목록을 고칩니다. **전자 서가 목록을 원본(record copy)으로 봅니다**. ※2차
  - https://muarchives.missouri.edu/man-p32.html
- 일본 行政文書ファイル管理簿: 법이 정한 기재 항목은 분류, 명칭, 보존기간, 보존기간 만료일, 만료 시 조치(이관/폐기), **보존장소**입니다. 지자체 예에서는 대·중·소분류, 작성 연도, 관리자, 기록 매체를 더 적습니다. 종이 문서는 보존장소를 특정하기 어려워 **관리자가 보존장소 일람을 따로 만들어 갱신**하라는 내용이 있습니다. 보존기간 기산일이 정해지지 않았으면 “미정”으로 적고 나중에 채웁니다. ※2차
  - https://www8.cao.go.jp/chosei/koubun/about/shikumi/h_bun/h_bungaiyou.pdf , https://www.pref.aomori.lg.jp/kensei/jkoukai/gyouseibunshofairu.html

---

## 2. 목록에 꼭 들어가는 항목 (국가기록원·기록관 서식 비교)

| 기관 | 목록 이름 | 필수 항목 / 규칙 | 근거 |
|---|---|---|---|
| 미국 NARA | SF-135 + folder title list | 영구·미정 기록은 **철 제목 목록 필수**, 한시 기록은 **상자별 첫 철~끝 철 범위만 적어도 됨(box list)**. 철 목록은 상자 번호 + 간결한 철 제목. 제목 없는 철은 알맞은 제목을 붙임. **제본된 책·바인더는 1철로 셈**. 손글씨 금지(타자). 승인된 SF-135 사본을 **1번 상자에 넣음**. 공개 기록이므로 비밀·개인정보(FOIA B6)를 목록에 적지 말 것. 시리즈마다 SF-135를 따로 씀 | ※2차 https://www.archives.gov/frc/forms/sf-135-instructions , https://www.archives.gov/records-mgmt/accessioning/finding-aid , 36 CFR 1233.10 https://www.ecfr.gov/current/title-36/chapter-XII/subchapter-B/part-1233/section-1233.10 |
| 영국 TNA | Transfer template (XLSX) | 정해진 칸과 형식으로 넣어야 Discovery에 올라감. 다른 업로드 양식(MYC)은 날짜를 **YYYY 또는 YYYYMMDD**로, 시작일+종료일 또는 기간(covering dates) 중 하나는 반드시 | ※2차 https://www.nationalarchives.gov.uk/information-management/manage-information/selection-and-transfer/cataloguing-and-preparation-of-records/ , MYC 팁 https://groups.google.com/a/norah-df.org.uk/group/norfolk-archives-network/attach/50697f91a1daf/MYC%20tips%20guide_Jan%202021.pdf |
| 호주 NAA | item list (consignment list) | 형식별 항목 목록, 비밀 아님. **기록 번호(control symbol) 순서**대로. 목록 내용이 실물과 그 상자에 맞아야 하고 이관 전 직원이 대조함 | ※2차 https://www.naa.gov.au/node/466 |
| 호주 NSW | consignment list | 상자 번호, 항목 이름·날짜 필수. **목록 순서 = 상자에 넣은 순서** | ※2차 Fact sheet 3 https://sara-backup.mhnsw.au/www.records.nsw.gov.au/sites/default/files/Agency%20Services/Fact%20sheet%203%20-%20Creating%20a%20consignment%20list.pdf |
| 호주 SA | listing | 파일·권 번호, 정해진 날짜 형식, **날짜가 불확실하면 정해진 한정어 사용**, 목록이 상자 내용과 일치 | ※2차 https://archives.sa.gov.au/managing-information/the-archive/transfers/listing-information-assets-for-transfer |
| ANU 노엘 버틀린 | 이관 목록 템플릿 | 상자 번호, 항목 번호, 항목 제목, 기간 (4칸) | ※2차 https://archives.anu.edu.au/collections/noel-butlin-archives-centre/transferring-records-noel-butlin-archives-centre/procedure |
| 캐나다 LAC | Inventory Template | 현재 템플릿은 이관 요청서 안에 있음. 2006년 지침: 상자 번호, 파일 번호, **파일 부(part) 번호**, 파일 제목, 각 부의 시작·끝 날짜 | ※2차 https://www.canada.ca/en/library-archives/services/government/information-disposition/management/guidelines/procedures-transfer-government-records/physical.html |
| 캐나다 BC주 | box content file list | 상자마다 표준 파일 목록. 모든 파일 이름 필요, **약어는 풀어 씀**, 분류 코드 | ※2차 https://www2.gov.bc.ca/gov/content/governments/services-for-government/policies-procedures/government-records/rim-manual/rim-manual-2-3-4 |
| 독일 연방기록관 | Abgabeverzeichnis | 서류철마다 Aktenzeichen(문서 번호)이 다르면 **한 줄에 하나**. 기록관 서명·번호 칸은 비워 두고 기록관이 채움. 표 형식: 격자선 보이게, RegR 부록 7b에 정한 열만. 전자기록은 엑셀 표를 철·건·문서 단계별 시트로 나눔 | ※2차 https://www.bundesarchiv.de/assets/bundesarchiv/de/Downloads/Unterlagen_abgeben/Aussonderung/aussonderung-analog-b2-hinweise-zum-ausfuellen-des-formulars.pdf , https://www.bundesarchiv.de/assets/bundesarchiv/de/Downloads/Unterlagen_abgeben/Aussonderung/aussonderung-analog-zwarch-auss-uebernahme-anforderungen-an-das-abgabeverzeichnis-gemaess-regr-juni-2022.pdf |
| 일본 | 行政文書ファイル管理簿 | 1-3절 참조. 보존기간 1년 이상만 적음, 비공개 정보는 적지 않음 | ※2차 |
| 한국 | 생산현황 통보 / 기록물철 | 서울기록원 매뉴얼: 관리번호(기록물철 분류번호 등), 철 제목, 생산연도, 권수, 보존기간 필수(시행규칙 21조·27조 근거). 시행령: “기록물철”은 단위과제 범위 안에서 관련 기록물을 묶은 1개 이상의 묶음 | ※2차 https://archives.seoul.go.kr/common/fileDownload/11503 , https://ko.wikisource.org/wiki/공공기록물_관리에_관한_법률_시행규칙 |
| 기록 보관 업체형 | box inventory | 대학·주 기록관 템플릿: 상자 ID, 제목·설명, 기간, **보존 일정 코드(record code)**, 철 제목, 폐기 예정일, 위치. 유타주는 상자 목록과 **폐기 기록을 따로** 둠 | ※2차 https://www.nova.edu/records/documents/box-field-descriptions-bulk-upload.pdf , https://archives.utah.gov/knowledge-base/where-can-i-find-templates/ , https://www.ucop.edu/information-technology-services/_files/records-retention-management/listing-storage-box-contents.pdf |

**공통점 정리**
1. 거의 모든 곳이 **상자(또는 서가) 번호 + 철 번호 + 제목 + 기간** 4가지를 최소로 요구합니다.
2. **목록 순서 = 실물 순서**(NSW, NAA). 정렬을 다시 해서 순서를 바꾸면 안 된다는 뜻입니다.
3. 날짜는 **기계가 읽는 시작·끝 연도**와 **사람이 읽는 표시용 문구**를 나눕니다(ArchivesSpace `begin/end` + `expression`, AtoM `eventStartDates/eventEndDates` + `eventDates`, TNA 시작/끝 또는 covering dates).
4. 불확실한 날짜는 **정해진 한정어**로 표시합니다(SA, ArchivesSpace `certainty`).
5. 제본책·바인더는 1철(NARA). 한 철이 여러 권이면 **부(part)/권호** 번호를 씁니다(LAC).
6. 기록관이 채울 칸은 비워 두게 합니다(독일). 즉 내보내기 양식에 “접수 기관이 채울 칸”을 미리 만들어 두는 방식입니다.

---

## 3. 입력을 빠르게 하는 장치

### 3-1. ArchivesSpace Rapid Data Entry(RDE) (원문: frontend/app/assets/javascripts/rde.js)
- **고정 열(sticky column)**: 열 제목을 누르면 그 열이 “고정”되어 **새 줄에 같은 값이 자동으로 따라옵니다**. 고정 상태는 쿠키에 저장되어 다음에 열어도 유지됩니다(코드 32·273행).
- **열 채우기(Fill column) 두 가지**
  - 기본 채우기: 열 하나를 골라 값 하나를 모든 줄에 넣음.
  - **순번 채우기(Sequence fill)**: 접두어 + 시작~끝 + 접미어로 번호를 만들어 열에 차례로 넣음. 넣기 전에 **미리 보기**가 있고, 번호 개수가 줄 수보다 적으면 경고(`sequenceTooSmallMsg`)를 띄움(코드 629~740행).
- **템플릿**: 열 구성과 기본값을 이름 붙여 저장했다가 다시 불러옴(rde_template 스키마). 웨인주립대 매뉴얼은 “Inventory” 템플릿을 씀. ※2차 https://rs4.reuther.wayne.edu/SuperManual/02_arrangement/02_04_archival_objects/
- **키보드**: Shift+Enter = 아래에 줄 추가 후 같은 열로 이동, Shift+화살표 = 칸 이동, Esc로 창이 닫히지 않게 막음(코드 204~265행).
- 열 숨기기·순서 바꾸기·너비를 사람마다 저장. **줄 단위 자동 검증**: 칸 값이 바뀌면 그 줄만 바로 검사(`initAutoValidateFeature`).
- 여러 줄 한꺼번에 추가(“Add Row” 옆 화살표로 개수 입력). ※2차
- 한계: 한 단계(같은 부모 아래)만 만들 수 있고 계층 입력은 안 됨. ※2차 NYPL https://nypl.github.io/archival-processing/aspace/rapid-data-emtry

### 3-2. 상속(위에서 아래로 물려받기)
- ArchivesSpace 상자-폴더 구조: 폴더 줄은 상자를 가리키기만 하고 위치는 상자에 한 번만 적습니다. 상자 위치를 바꾸면 그 안 모든 폴더 위치가 따라 바뀝니다(1-1 참조).
- AtoM: 위치 정보를 바꾸면 그 상자에 연결된 모든 기록에 반영된다고 경고합니다. (원문 physical-storage.rst)

### 3-3. 범위·연속 생성
- ArchivesSpace 위치 일괄 생성(1-1)과 순번 채우기(3-1).
- NARA: 한시 기록은 상자별 “첫 철~끝 철” 범위만 적어도 됨. 즉 **철 하나하나 대신 범위 한 줄**도 허용되는 상황이 있음. ※2차

### 3-4. 음성 입력
- 기록관 실무에서 철 제목을 받아쓰기로 입력한 체계적인 사례는 찾지 못했습니다. 남플로리다 기록관 모임이 음성인식 워크숍을 한 정도입니다. ※2차 https://digitalcommons.fiu.edu/glworks/148
- 주의: 구글·OS 받아쓰기는 보통 **음성을 클라우드로 보내** 처리합니다. ※2차 https://support.emerson.edu/hc/en-us/articles/52748268515099 → 오프라인 앱이라도 키보드 마이크 버튼은 인터넷을 쓸 수 있음. 비공개 철 제목이면 주의 문구가 필요.

### 3-5. 오프라인 양식 도구(KoboToolbox/ODK)
- 태블릿에서 오프라인으로 양식을 채우고 나중에 모아서 올림. 문화유산 현장 조사(ASOR)에서 사용. ※2차 https://www.asor.org/wp-content/uploads/2022/05/ASOR_Tutorial_01-05_KoBo-Collect-Data-App.pdf
- 기록관 서가 목록에 쓴 직접 사례는 못 찾음. (ODK 유실 방지 구조는 `내보내기 통합과 입력 누락 검토/entry_loss.md` 2-1 참조)

---

## 4. 검증과 대조

### 4-1. ArchivesSpace 일괄 가져오기 검증 (원문: backend/app/lib/bulk_import/)
- **검증만 하기 모드(`validate_only`)**: 실제로 넣지 않고 오류 보고서만 만듭니다(bulk_import_mixins.rb).
- 오류 메시지에 **줄 번호**를 붙입니다(`:row_num => @counter`). 예: 상자 번호와 레코드 번호 둘 다 없음, 같은 상자 번호·종류가 이미 있음, 바코드가 다른 상자와 겹침, 위치·규격이 없음(top_container_linker_validator.rb).
- 날짜: 종류(inclusive/single 등)·라벨·확실성(certainty)은 **관리 어휘에 없는 값이면 오류**. 종류가 single인데 끝 날짜가 있으면 **경고**(row_field_builders.rb 49행). 즉 오류와 경고를 나눕니다.

### 4-2. AtoM CSV 검증 (원문: atom-docs/user-manual/import-export/csv-validation.rst)
- 가져오기와 따로 돌릴 수 있는 검사 목록: 열 개수 검사, **열 이름 중복**, **빈 줄**, UTF-8 인코딩, BOM 유무, 줄바꿈 문자, 그리고 **표본 값 검사**(첫 데이터 줄의 열 이름-값 쌍을 보여 줘서 열이 밀렸는지 눈으로 확인).
- 결과를 INFO / WARNING / ERROR 단계로 나눠 보여 줌.
- 엑셀로 CSV를 저장하면 UTF-8이 아니고 줄바꿈이 다를 수 있어 깨진다고 명시(csv-import.rst 260~305행).

### 4-3. 재고 대조에서 쓰는 분류 (※2차)
- 있어야 할 목록 vs 실제: “목록에만 있음 / 서가에만 있음 / 잘못된 자리 / 순서 어긋남” (OCLC OLIB, Koha).
- “다시 찾기” 단계: 못 찾은 항목에 “점검 시 없음” 상태를 붙이고 한 번 더 찾아본 뒤 나오면 상태를 풂(Spydus). https://salfordlibraries.spydus.co.uk/onlinehelp/Stocktake.html
- 뉴질랜드 국립도서관: **먼저 서가 순서를 바로잡아 두면** 나중 누락 확인이 빠르다. https://natlib.govt.nz/schools/school-libraries/library-systems-and-operations/library-operations/stocktaking-guide

---

## 5. 내보내기 형식과 엑셀 함정
- AtoM: 날짜는 표시용(`eventDates`)과 ISO 8601 시작·끝(YYYY, YYYY-MM, YYYY-MM-DD)을 나눠 열로 냄. (원문 csv-import.rst 732~739행)
- 독일: 정한 열만, 격자선 보이게, 기록관이 채울 칸은 비움. ※2차
- 엑셀이 값을 멋대로 바꾸는 문제(※2차, 잘 알려진 사례):
  - 앞자리 0이 사라짐(00123 → 123). 철번호·분류번호·기관코드가 위험.
  - “1-2”, “3/4”, “SEPT6” 같은 글자가 날짜로 바뀜. 한 번 바뀌면 되돌릴 수 없음. 유전학 논문의 약 1/5에서 이런 오류가 발견됨(Ziemann 외 2016, Genome Biology). https://pubmed.ncbi.nlm.nih.gov/27552985
  - 해결: CSV 대신 **셀 서식이 ‘텍스트’로 지정된 XLSX**를 쓰거나, 가져올 때 텍스트로 지정. Microsoft도 자동 변환 끄기 옵션을 추가함. https://support.microsoft.com/en-gb/excel/set-automatic-data-conversions
- shelf44는 이미 CSV 수식 막기를 하고 있음(커밋 6a0f61d). 위 항목 중 앞자리 0·날짜 변환 검사는 따로 확인 필요.

---

## 6. 함정과 교훈
1. **같은 이름 다른 상자**: “1번 상자”는 서가마다 있음. 상자 이름만으로 묶으면 합쳐지거나 중복이 생김 → 항상 위치와 짝지어 식별(AtoM 원문).
2. **목록 순서와 실물 순서가 달라짐**: 정렬 후 내보내면 실물 대조가 어려움(NSW ※2차).
3. **날짜 표기가 제각각**: “1990-1995”, “1990~95”, “90년대”, “연도 미상”. 나중에 OpenRefine으로 형태별로 모아 고치는 일이 흔함. 자동화로 전부 못 고친다고 함. ※2차 https://archival-integration.blogspot.com/2015/06/normalizing-dates-with-openrefine.html
4. **약어·줄임말**: BC주는 약어를 풀어 쓰라고 함. 같은 부서가 여러 이름으로 들어가면 대장 집계가 쪼개짐.
5. **제목 없는 철**: NARA는 알맞은 제목을 지어 붙이라고 함(대괄호 등으로 “부여 제목” 표시하는 관행은 DACS 등에서 일반적, 이번에 원문 확인 못함).
6. **일괄 작업이 느리거나 멈춤**: ArchivesSpace 상자 수백 개 일괄 수정 시 멈춤 보고. ※2차
7. **엑셀 저장으로 인코딩·줄바꿈 깨짐**(AtoM 원문).

---

## 7. 생산성 수치 (모두 ※2차, 서가 목록 작성만의 수치는 거의 없음)
- ARL SPEC Kit 314: 철 수준 처리 **시간당 6~10 linear feet** 라고 답한 기관이 있고, 다른 기관은 linear foot당 20시간. 설문 기준표: 낱장 수준 40시간/ft, 정리 거의 안 함 30, 보통 20, 문제없음 10. https://publications.arl.org/Processinng-Decisions-SPEC-Kit-314/103
- CLIR 보고서: 목표 7~8시간/ft였던 컨소시엄이 실제 평균 **2.9시간/ft** 달성. 측정 단위(linear/cubic ft)조차 업계 합의가 없음. https://www.clir.org/wp-content/uploads/sites/6/UCECfinalRev.pdf
- Greene & Meissner(2005, American Archivist 68(2) 208–263) MPLP: 철 수준을 넘는 낱장 작업을 피하면 처리 속도를 약 3배로 올릴 수 있다는 주장. 목록은 철 단위로 충분하다는 근거로 자주 인용됨.
- Santamaria, *Extensible Processing*(2015): 먼저 **모든 소장물에 기본 수준(상자·철 목록)** 접근을 주고, 이용 요구에 따라 자세히 더함. https://www.alastore.ala.org/sites/default/files/book_samples/santamaria_sample.pdf
- UNLV(2020): 처리량 기록 방식에 업계 공통 지침이 없음. https://digitalscholarship.unlv.edu/lib_datasets/2
- 앱 시사점: 1 ft ≈ 서가 30cm 분량. 철 기준으로 “시간당 철 수”를 앱이 스스로 재서 보여 주는 편이 외부 수치보다 쓸모 있음.

---

## 8. shelf44에 넣을 수 있는 개선 아이디어 (바코드·사진 제외)

> 이미 있는 기능과 겹칠 수 있습니다. 반영 전에 `v15_feature_inventory.md`와 현재 코드를 한 번 대조하세요.

1. **고정 칸(sticky)을 칸마다 켜고 끄기**: 부서·보존기간·생산연도 칸 옆에 작은 핀 단추를 두어, 켜진 칸은 다음 철로 넘어갈 때 값이 그대로 남게 함. 핀 상태는 기기에 저장. 다만 핀이 켜진 칸은 색을 달리 해서 “따라온 값”임을 보이게 함(잘못 따라온 값 방지). — 출처: ArchivesSpace RDE sticky column (rde.js 원문)
2. **순번 채우기 + 미리 보기**: 철번호·권호수 열에 “시작 번호~끝 번호, 앞 글자/뒤 글자”를 넣으면 선택한 줄들에 차례로 채움. 채우기 전에 결과를 보여 주고, 번호 수가 줄 수와 다르면 경고. — 출처: ArchivesSpace RDE Sequence fill (rde.js 629~740행)
3. **서가 위치 일괄 만들기**: “서가 A~F × 연 1~10 × 단 1~6”을 입력하면 위치 목록을 미리 보기로 보여 준 뒤 만들어, 조사 계획(있어야 할 위치 목록)으로 씀. 위치는 “단계 이름 + 값”으로 저장해 기관마다 서고·서가·연·단 이름이 달라도 됨. — 출처: ArchivesSpace location_batch, location 스키마(원문)
4. **위치 + 번호로만 같은 상자·철 판단**: 철 번호나 상자 번호가 같아도 서가 위치가 다르면 다른 것으로 취급하고, 같은 위치·같은 번호가 두 번 나오면 “중복 의심”으로 표시(합치지 않음). — 출처: AtoM physicalObjectName/Location 규칙(원문)
5. **내보내기 전 “검증만 하기” 보고서**: 대장을 만들기 전에 줄 번호(서가-단-순번)가 붙은 문제 목록을 오류/경고/참고 3단계로 보여 줌. 예: 필수 칸 빈칸(오류), 끝 연도 < 시작 연도(오류), 단일 연도인데 끝 연도 있음(경고), 보존기간이 어휘 밖 값(오류). — 출처: ArchivesSpace validate_only·row_num, AtoM CSV validation(원문)
6. **날짜를 두 칸으로 저장**: 사람이 적은 그대로(“1990~95”, “연도 미상”, “1990년대 추정”)는 표시용 칸에 두고, 앱이 해석한 시작·끝 연도(1990, 1995)와 “추정/미상” 표시는 따로 저장. 대장에는 둘 다 낼 수 있게. 해석 못 한 표기는 검증 보고서에 “날짜 해석 불가”로 올림. — 출처: ArchivesSpace date(begin/end/expression/certainty), AtoM eventDates/StartDates, SA “불확실 날짜 한정어”
7. **목록 순서 = 서가 실물 순서 유지**: 각 철에 “서가 안 순번”을 저장하고, 대장 기본 정렬을 위치순(서고→서가→연→단→순번)으로 고정. 다른 정렬로 볼 때도 내보내기는 실물 순서 옵션을 기본으로. — 출처: NSW consignment list, NAA control symbol 순서(※2차)
8. **서가 단위 대조 화면(shelf read)**: 서가 하나를 고르면 “지난번 목록”과 “이번 입력”을 나란히 보여 주고 목록에만 있음 / 이번에만 있음 / 자리 바뀜 / 순서 어긋남으로 나눠 표시. “다시 찾기” 상태를 붙였다가 찾으면 해제. — 출처: Koha inventory, OCLC OLIB 재고 분류, Spydus, 미주리대 Shelf Read(※2차)
9. **단별 철 수 확인(통제 합계)**: 단 입력을 끝낼 때 “이 단에 몇 철 있나요?”를 한 번 묻고, 입력한 줄 수와 다르면 바로 알림. — 출처: NAA “목록이 실물·상자와 일치”, SA “목록이 상자 내용과 일치”(※2차), entry_loss.md 4-1 통제 합계
10. **범위 한 줄 입력(상자/단 단위 간이 목록)**: 같은 제목의 연속 철(예: “지출결의서 1~12권”)을 한 줄로 적고, 대장 내보낼 때 철별로 펼치거나 범위로 두는 것을 고르게 함. — 출처: NARA box list(첫 철~끝 철, 한시 기록), MPLP 철 수준 목록(※2차)
11. **제본책·여러 권은 1철 + 권호**: “제본/바인더” 체크 시 1철로 세고, 한 철이 여러 권이면 권호수(1/3, 2/3…)를 자동으로 매기기. — 출처: NARA(바인더=1철), LAC 파일 부(part) 번호(※2차)
12. **부여 제목 표시**: 표지에 제목이 없어 조사자가 지은 제목은 체크박스로 표시해 대장에 [ ] 같은 기호로 구분. — 출처: NARA “제목 없는 철은 알맞은 제목을 붙임”(※2차)
13. **약어·표기 사전 경고**: 부서명·제목에서 등록된 약어(예: “총무”→“총무과”)가 나오면 정식 이름을 제안하고, 내보내기 전 검증에서 사전 밖 부서명을 경고. — 출처: BC주 RIM “약어를 풀어 쓸 것”(※2차), OpenRefine 정리 사례
14. **엑셀 안전 칸 지정**: 철번호·분류번호·권호수·“1-2” 같은 값이 든 칸은 XLSX에서 셀 서식을 텍스트(@)로 쓰고, 내보낸 파일을 다시 읽어 앞자리 0과 날짜 변환이 없는지 자동 비교. CSV를 낼 때는 “엑셀에서 두 번 눌러 열지 말 것” 안내와 UTF-8 BOM. — 출처: AtoM 인코딩·줄바꿈 경고(원문), Ziemann 2016 엑셀 변환 오류(※2차)
15. **접수 기관이 채울 빈 칸 + 공개 주의**: 대장 양식에 “기록관 관리번호”, “인수 확인” 같은 빈 열을 미리 두고, 대장이 외부로 나가는 경우 비공개 정보가 제목에 들어가지 않게 “제목에 개인정보 포함” 체크·경고. — 출처: 독일 Abgabeverzeichnis(기록관 칸 비움), NARA(목록에 FOIA B6 정보 금지), 일본 관리부(비공개 정보 미기재)(모두 ※2차)
16. **작업량 자동 측정**: 서가·작업자별로 “시간당 철 수”를 앱이 재서 보여 줌(입력 시작~끝 시각). 외부 수치는 처리 수준이 달라 비교가 어렵기 때문. — 출처: CLIR 처리량 보고서, UNLV(업계 공통 기준 없음)(※2차)

---

## 9. 확인 못 한 것 (다음에 원문 확인 필요)
- NARA SF-135 지침, TNA 이관 템플릿 XLSX의 실제 열 이름, NAA item list 열, 독일 Anlage 7b RegR 열 목록, 국가기록원 생산현황 통보 서식 원문. 모두 이 세션에서 사이트 접속이 막혀 검색 요약만 봤습니다.
- Infolinx, O’Neil RIM, FileTrail, Zasio, Gimmal, Iron Mountain Connect의 입력 화면: 검색에서 공개 문서를 찾지 못함.
- 서가 목록 작성만 따로 잰 “시간당 철 수” 수치: 찾지 못함.
