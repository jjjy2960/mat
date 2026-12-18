# 기록관리·아카이브 DB/시스템 레퍼런스 (포트폴리오 참고용)

조사일: 2026-12-18 · 범위: ArchivesSpace, AtoM, Archivematica, Preservica, Axiell Collections(+Axiell Move), CollectiveAccess, 한국 표준 RMS/공공기록물법 기록물철 메타데이터, 현장 오프라인 입력 사례

## 0. 출처 읽기 수준 (먼저 읽어 주세요)

- 이 세션의 네트워크 설정 때문에 대부분의 1차 출처 사이트(accesstomemory.org, docs.archivesspace.org, help.collections.axiell.com, axiell.com, manual.collectiveaccess.org, utlib.github.io, groups.google.com)는 **본문을 직접 열지 못했습니다.** 이 사이트들에 대한 내용은 웹 검색이 돌려준 해당 페이지 요약을 근거로 했으며, 표에 **[검색요약]** 으로 표시했습니다.
- 본문을 직접 연 출처는 **[원문확인]** 으로 표시했습니다(GitHub 릴리스 페이지, GitHub 저장소).
- 근거를 찾지 못한 것은 **미확인**으로 적었습니다.
- GitHub 릴리스 페이지는 날짜에 연도를 표시하지 않아, 연도는 버전 순서로 **추정**한 값입니다(추정 표시).
- 원문 확인이 필요하면 위 도메인을 세션 네트워크 허용 목록에 추가한 뒤 다시 열어야 합니다.

---

## 1. 한눈에 비교표

| 시스템 | 성격 | 위치(location) 관리 방식 | 가져오기(CSV/엑셀) | 오프라인 현장 입력 연결 지점 |
|---|---|---|---|---|
| ArchivesSpace | 아카이브 기술·소장 관리(오픈소스, LYRASIS) | 위치 레코드 = 건물·층·실·구역 + 좌표 3쌍(이름+번호), 바코드. 상자(top container)에 위치 연결 | 상자·위치 CSV 가져오기(3.0부터), 대량 스프레드시트 가져오기 | 공식 오프라인 앱 없음. 범용 스캔 앱 → CSV → API/가져오기 구조 |
| AtoM | 기술(description)·공개 열람(오픈소스, Artefactual) | "물리적 보관(physical storage)" = 이름·위치·유형 3칸 | 기술 CSV에 보관 3칸을 함께 넣음. 보관만 따로 가져오기는 없음 | 공식 오프라인 앱 미확인. 스프레드시트 → 기술 CSV |
| Archivematica | 디지털 보존(OAIS) 처리 파이프라인 | 물리 위치 관리 대상 아님(디지털 파일 저장소 위치만) | `metadata.csv`(첫 열 filename) | 해당 없음(디지털 전용) |
| Preservica | 상용 디지털 보존 | 물리 위치 기능 근거 **미확인**. ArchivesSpace·Axiell CALM/Adlib와 목록 동기화 | 커넥터·OAI-PMH | 해당 없음(카탈로그 연동으로 물리+디지털 단일 목록) |
| Axiell Collections | 상용 소장품(박물관·아카이브) 관리 | 위치 계층 + 용기(container), **평소 위치 / 현재 위치** 구분, 이동 기록, 위치 바코드 | 미확인(이 조사에서 근거 못 찾음) | **Axiell Move** 모바일 앱: 카메라 스캔, 와이파이 없이 작업, 독립 실행 가능 |
| CollectiveAccess | 오픈소스 소장품 관리(Providence) | 보관 위치 계층(일반→구체), 현재 위치 = 최근 이동 또는 작업 흐름 기반 | 가져오기 매핑 스프레드시트(XLSX/구글시트)로 위치 계층 생성 | 공식 오프라인 앱 미확인. 스프레드시트 → 매핑 가져오기 |
| 한국 표준 RMS | 공공기관 기록관 업무 시스템 | 서고 위치 기능 근거 **미확인**. 실무 매뉴얼에 "기록관 서고 관리번호" 항목 존재 | 미확인 | 미확인 |

---

## 2. 시스템별 상세

### 2.1 ArchivesSpace

**위치 관리**
- 위치 레코드 필드: building, floor, room, area(각 255자 텍스트) + coordinate_1~3(각각 label+indicator), barcode, classification, temporary, location profile 등. — JSON Schema: Location, https://archivesspace.github.io/archivesspace/doc/location_schema.html (발행일 미표시) [검색요약]
- 실무 지침: 건물은 필수, 실은 큰 건물이면 권장, 좌표가 위치를 다 말해 주면 area는 쓰지 말 것. **일괄 만들기에서는 바코드·분류 입력 불가**, 대신 좌표 3쌍에 시작~끝 범위를 넣음. **일괄 생성은 되지만 일괄 삭제는 안 됨.** — University of New England 컨소시엄 문서(SAA 게시), https://www2.archivists.org/sites/all/files/archivesspace_2020-04-09_university-of-ne-consortium-location-records.pdf (2020-04-09) [검색요약]
- 예시: 건물 "UI Library", 층 "Basement", 실 "Cage 1", 좌표1 이름 "Row" + 번호 1·2·3. — University of Idaho 지침, https://uidaholib.github.io/spec-docs/content/accessions/accession-labels.html (발행일 미확인) [검색요약]
- 최신 판: V4.2.0(4월, 2025년 추정)에서 일괄 위치 만들기 화면에 "Plus One" 단추 추가, 일괄 위치 수정 설명 고침, 상자 기본값 추가. V5.0.0-RC1(12월 8일, 2026년 추정)은 스프레드시트 가져오기 필드·반복 입력 확대, 오류 메시지 개선, 확장 CSV 내보내기(기본 꺼짐), 대량 수정 작업 1,000행 상한. — https://github.com/archivesspace/archivesspace/releases [원문확인, 연도 추정]

**가져오기**
- 일괄 위치 만들기는 화면(SUI)에 있고, CSV 가져오기는 3.0부터. 상자 CSV 서식으로 위치까지 가져와 연결하는 기능은 별도 요청 티켓. — archivesspace.atlassian.net 티켓(https://archivesspace.atlassian.net/wiki/x/AoCEwQ) (날짜 미확인) [검색요약]
- 상자 스프레드시트에 위치·용기 프로필 ID를 넣을 수 있으나 **이미 있는 레코드 번호여야 함**(없으면 오류). [검색요약, 같은 검색 결과]
- 3.5.1에서 상자 유형이 비어 있으면 CSV 가져오기 오류(일리노이대 보고, 2026년 3월). — 사용자 그룹 스레드 https://groups.google.com/a/lyrasislists.org/g/Archivesspace_Users_Group/c/JVBQKk3wZsE [검색요약]
- 커뮤니티 도구 "Collection Control Toolbox": 위치·위치 프로필·용기 프로필 CSV 서식 → 스크립트로 API에 올림, 바코드 목록으로 연결 자료 조회(`barcode_audit.py`). **"엑셀은 바코드를 망가뜨리니 가능하면 피하라"**, LibreOffice 권장. — https://github.com/ucancallmealicia/archivesspace-collection-control-toolbox (마지막 갱신일 미표시) [원문확인]

**장단점**
- 장점: 위치 구조가 표준화되어 있음(건물~좌표), 상자 단위 바코드, 오픈소스·대형 커뮤니티, 보존 시스템(Preservica 등)과 연동.
- 단점: 서가 점검(shelf read) 지원이 약했다는 기록 — 위치로 찾으면 상자가 아니라 기술 항목 목록이 나와 "현재 ArchivesSpace로는 불가능"이라는 예일 블로그 글. https://campuspress.yale.edu/yalearchivesspace/page/3 (발행일 미확인) [검색요약]. 예일 문서는 "예일 container 플러그인과 함께 써도 위치·바코드·용기 요구를 부분적으로만 충족"으로 결론(날짜 미확인) [검색요약]
- 오프라인 현장 앱 없음: 텍사스 주립도서관 아키비스트가 사용자 그룹에 "ArchivesSpace와 쓰는 재고 도구가 뭐냐, 위치 바코드를 스캔해 되돌려 넣고 싶다, API로 작은 앱을 만들까 하지만 유지보수 부담"이라 질문(Snipe-IT 언급). 답글 내용은 **미확인**. — https://groups.google.com/a/lyrasislists.org/g/Archivesspace_Users_Group/c/pj3oZsRiFFc (날짜 미확인) [검색요약]

### 2.2 AtoM (Access to Memory)

**위치 관리**: "물리적 보관"을 이름(physicalObjectName)·위치(physicalObjectLocation)·유형(physicalObjectType: Box/Folder/Digital Folder 등) 3칸으로 다룸. 여러 개는 `|`로 나누고 세 칸의 `|` 개수가 같아야 함. — 토론토대 지침, https://utlib.github.io/discover-archives/documentation/physical-storage/include-physical-storage-new-csv-import (날짜 미확인) [검색요약]

**가져오기**
- 기술 CSV 가져오기로 스프레드시트·다른 DB 자료를 가져옴. 2.8 설명서는 "레거시, 유지보수 중단" 표시. — https://www.accesstomemory.org/docs/2.8/user-manual/import-export/csv-import/ [검색요약]
- 2.3 설명서: 보관 두 칸(이름·위치)을 **모두 채우지 않으면 중복 생성**. — https://www.accesstomemory.org/docs/2.3/user-manual/import-export/csv-import [검색요약]
- 보관 정보만 따로 가져오기·내보내기는 없고 기술 CSV로 넣어야 한다는 사용자 포럼 답. 보관 보고서는 다시 가져올 수 없음(2.6 문서). — https://groups.google.com/g/ica-atom-users/c/oc9HqHKQIy0 , https://www.accesstomemory.org/fr/docs/2.6/user-manual/reports-printing/create-physical-storage-report [검색요약]
- 최신 판: 2.10.2(8월 24일, 2026년 — 같은 글에 2026-07-14 보안 패치 언급), 2.10.1에서 **물리 보관 항목을 클립보드에 담기** 추가, 2.10.0에서 접수(accession) CSV 내보내기 추가. — https://github.com/artefactual/atom/releases [원문확인]

**장단점**: 장점은 국제 기술 표준(ISAD(G) 등) 기반 공개 열람, 오픈소스. 단점은 보관 위치가 문자 3칸 수준이라 서가 좌표 구조·이동 이력이 약함, 보관 단독 왕복(가져오기↔내보내기)이 안 됨.

### 2.3 Archivematica

- 디지털 보존 파이프라인이라 서가 위치 관리 대상이 아님(조사 범위에서 물리 위치 기능 근거 없음).
- 메타데이터 가져오기: `metadata.csv`는 UTF-8, **첫 열은 반드시 `filename`**, 파일·폴더·전송 단위에 맞춰 연결. XML 가져오기는 `source-metadata.csv`(filename, metadata, type). — Scholars Portal 안내 https://learn.scholarsportal.info/all-guides/a-guide-to-user-submitted-metadata-in-archivematica (날짜 미확인) [검색요약]
- 재수집(re-ingest) 시 CSV 경로가 틀리면 색인 실패 사례(2025년 5~6월 메일링 리스트). [검색요약]
- 최신 판: v1.18.0(9월 26일, Latest), v1.17.1(5월 20일), v1.17.0(12월 6일). 연도 미표시. — https://github.com/artefactual/archivematica/releases [원문확인, 연도 미확인]
- Shelf44와의 관계: 직접 관련 낮음. 다만 "첫 열 고정·UTF-8 고정" 같은 CSV 규칙은 가져오기 서식 설계 참고점.

### 2.4 Preservica

- 물리 기록 위치 추적 기능: **미확인**(검색에서 근거 없음).
- 핵심은 카탈로그 연동: ArchivesSpace 커넥터로 계층·기술 메타데이터를 자동 동기화해 **물리+디지털 단일 목록** 유지, 디지털 사본 링크를 카탈로그에 추가. Axiell CALM·Adlib 기본 연동, OAI-PMH API 제공. — https://preservica.com/catalog-integration , https://preservica.com/resources/datasheets/archivesspace-connector-overview (날짜 미확인, 업체 자료) [검색요약]
- 버펄로대 사례: "기술 메타데이터를 다시 입력하거나 계층을 손으로 다시 만들 필요 없음". — https://preservica.com/blog/ub-archives-leveraging-seamless-catalog-integration-to-provide-discoverable-content-to-the-community (날짜 미확인, 업체 블로그) [검색요약]
- 장점: 디지털 보존 성숙도, 카탈로그 연동. 단점: 상용·가격 비공개, 설정·한계 자료는 업체 마케팅 위주.

### 2.5 Axiell Collections (+ Axiell Move)

**위치 관리**
- 위치 레코드 바코드는 저장할 때 자동 부여되는 고유 ID이며, 스캐너(Axiell Move 등)에 필요. — https://help.collections.axiell.com/en/Topics/Documenting%20storage%20locations.htm (날짜 미확인) [검색요약]
- **평소 위치(normal location)**와 **현재 위치(current location)**를 따로 기록. 앞으로의 이동을 적어 두어도 그 날짜에 현재 위치가 자동으로 바뀌지는 않음. — https://help.collections.axiell.com/en/Topics/Locations.htm [검색요약]
- 위치 점검(Collections audit) 기능 존재. — https://help.collections.axiell.com/en/Topics/Collections%20audit.htm [검색요약, 세부 미확인]

**오프라인 현장 입력: Axiell Move**
- 안드로이드·iOS 카메라 또는 전용 스캐너(Linea Pro: 바코드·RFID)로 스캔, 포장·풀기 기록, 실시간 위치 갱신, **와이파이 없이 작업**. App Store 설명: 서버와 연결하거나 네트워크가 없는 곳에서 **독립 실행**. — https://www.axiell.com/solutions/product/axiell-move , https://apps.apple.com/ec/app/axiell-move/id6470654043 (날짜 미확인) [검색요약]
- 프리미엄: 이동·포장 작업을 "미션"으로 묶어 동료에게 나눠 줌. — Axiell Move 3.6 설명서 PDF https://documentation.axiell.com/alm/Adlib/documentation/English/user-guides/Axiell-Move-3.6--iOS-Android-.pdf [검색요약]
- 별도 판매 추가 상품(EMu 도움말 기준). Axiell Collections에서의 정확한 지원·라이선스는 **미확인**. — https://help.emu.axiell.com/latest/en/Topics/Common/Axiell%20Move.htm [검색요약]
- 가져오기(CSV/엑셀): 이번 조사에서 근거 **미확인**.

**장단점**: 장점은 위치 이력·현재/평소 구분·전용 모바일 앱까지 갖춘 가장 완결된 상용 흐름. 단점은 상용·별도 구매, 박물관 소장품 중심 모델.

### 2.6 CollectiveAccess (Providence)

- 보관 위치를 **일반→구체 계층**으로 관리. 가져오기 시 한 줄 위치는 `storageLocationSplitter`, 여러 칸(건물/실/서가 등)은 계층으로 만들 수 있음. 위치 유형 목록은 관리 > 목록과 어휘에서 확인. — https://manual.collectiveaccess.org/providence/user/import/mapping_storage_loc_hierarchy.html , https://docs.collectiveaccess.org/providence/user/import/references/mapping_storage_loc_hierarchy (날짜 미확인) [검색요약]
- 가져오기 매핑 스프레드시트(XLSX·구글시트)로 규칙 정의, 웹 화면 또는 명령줄(대량 권장)로 실행. — https://docs.collectiveaccess.org/providence/user/import/introduction [검색요약]
- 현재 위치: 이동 기록 기반(가장 최근 이동 날짜) 또는 작업 흐름 기반 두 방식, 명확한 정책이 없으면 작업 흐름 기반만 쓰라고 권장. app.conf의 history_tracking_policies로 설정. — https://docs.collectiveaccess.org/providence/user/workflow/history_tracking_current_value [검색요약]
- 최신 판: 2.0.12(11월 8일, Latest — HEIC 지원, XLSX 내보내기 배치 설정 반영 등). 2.0.9에서 가져오기의 열 머리글 읽는 방식 변경. 연도 미표시. — https://github.com/collectiveaccess/providence/releases [원문확인, 연도 미확인]
- 2025년 개정 사용자 설명서 존재(노바스코샤 박물관협회). — https://ansm.ns.ca/wp-content/uploads/2025/11/CollectiveAccess-Manual-English-2025-revision.docx.pdf (2025-11) [검색요약, 내용 미열람]
- 장단점: 장점은 유연한 계층·매핑 가져오기, 오픈소스. 단점은 매핑 설계 난도가 높고, 오프라인 모바일 입력은 공식 근거 **미확인**.

### 2.7 한국: 공공기록물법 기록물철 메타데이터와 표준 RMS

- 기록물철 정의: "기록물관리의 기본단위로서 **단위과제의 범위 안에서** 관련 기록물을 편철한 1개 이상의 묶음". — 공공기록물 관리에 관한 법률 시행령(2024-05-17 시행, 대통령령 제34487호 판 검색), 국회기록보존소 게시 PDF https://archives.nanet.go.kr/upload/RELATED_REGULATION/2024/1/202401190203183361.pdf [검색요약]
- 실무 필수 입력 항목(서울기록원 매뉴얼): 생산부서, 철제목, **생산연도**, 종료연도, 권수, 유형, **보존기간**(1·3·5·10·30년, 준영구, 영구). 관리번호 칸에 기록물철 분류번호, **단위과제 카드 ID**, **기록관 서고 관리번호**. — https://archives.seoul.go.kr/common/fileDownload/11503 (발행일 미확인, 지방기록원 실무 매뉴얼이므로 법령 원문과 대조 필요) [검색요약]
- 시행규칙 현행: 2026-09-11 시행 행정안전부령 제642호(검색 결과 기준). 편철 시 맨 위에 기록물철 표지(별표 2), 다음 색인목록(별지 제1호서식). [검색요약, 국가법령정보센터 원문 미확인]
- 표준 RMS: 처리과 인수 → 기록관 보존·평가·이관·접근·검색 지원, 기준관리(기록관리기준표·분류체계) 포함. 메타데이터는 국가기록원 NAK/S 8:2012 기반. 보존기록 관리 기능은 별도 맞춤 필요라는 연구. — koreascience 논문들(예: https://koreascience.or.kr/article/JAKO201509139906844.page) [검색요약]
- **서고 위치(서가·단) 관리 기능과 엑셀 가져오기 방식: 미확인.**

---

## 3. "현장 오프라인 입력 → 시스템 업로드" 해외 사례

| 사례 | 흐름 | 시사점 | 출처 |
|---|---|---|---|
| Rockefeller Archive Center "Master Shelf List" | 서가 번호까지 적은 엑셀 대장을 오래 사용 → ArchivesSpace 1.5 출시를 계기로 약 2년에 걸쳐 상자·위치를 ArchivesSpace로 이전, 이전 끝날 때까지 엑셀과 병행 | **엑셀 대장 → 구조화 시스템** 전환은 수년짜리, 병행 기간 필요 | https://blog.rockarch.org/the-master-shelf-list-where-we-go-from-here (2010년대, 정확 날짜 미확인) [검색요약] |
| Axiell Move | 수장고에서 앱으로 스캔·이동 기록(네트워크 없이) → 서버 동기화 | 상용 쪽의 완성형 "오프라인 입력 후 반영" | 2.5절 출처 [검색요약] |
| ArchivesSpace + 범용 스캔 앱 | 오프라인 바코드 앱에서 CSV로 스캔 결과 저장 → ArchivesSpace CSV 가져오기 또는 API 스크립트 | 오픈소스 쪽에는 전용 현장 앱이 없어 **빈틈**이 있음 | 사용자 그룹 스레드(2.1절) [검색요약] |
| Collection Control Toolbox | CSV 서식에 위치·용기 작성 → 스크립트로 일괄 등록, 바코드 점검 | CSV 서식 + 검증 스크립트 패턴 | GitHub 저장소 [원문확인] |
| SAA 저장소 프로필(하버드, Quickbase) | "기성 아카이브 재고 관리 시스템 중 우리 요구를 다 하는 것이 없다"며 자체 앱 운영 | 기관이 자체 도구를 만드는 이유의 근거 | https://www2.archivists.org/groups/collection-management-section/local-application-on-quickbase-platform-repository-profile-harv (날짜 미확인) [검색요약] |
| 범용 오프라인 재고 앱(Sortly 등) | 오프라인 수정 → 재연결 시 동기화, 오프라인 전 전체 동기화 권장 | 보존기간·폐기일 같은 기록관리 항목은 없음 | https://help.sortly.com/can-i-use-sortly-in-offline-mode [검색요약] |

---

## 4. Shelf44 포트폴리오에 쓸 수 있는 연결 포인트 (근거 기반 정리)

1. **빈틈 위치 잡기**: 오픈소스 아카이브 시스템(ArchivesSpace·AtoM·CollectiveAccess)에는 공식 오프라인 현장 입력 앱 근거가 없고, 상용(Axiell Move)만 갖춤. Shelf44는 "현장 오프라인 입력 → 엑셀/CSV → 기관 시스템" 사이를 메우는 도구로 설명 가능. (단 "국내 최초·유일" 같은 표현은 근거 없음 — 쓰지 말 것)
2. **위치 모델 대응**: ArchivesSpace의 건물·층·실 + 좌표 3쌍(예: 서가·연·단) 구조와 Shelf44의 서가/단 위치를 열 단위로 대응시키는 표를 포트폴리오에 넣으면 "표준 시스템으로 옮길 수 있다"를 보여 줄 수 있음. 실제 왕복 시험을 하지 않았다면 "대응 가능" 수준으로만 쓸 것.
3. **엑셀 함정 근거**: "엑셀이 바코드(긴 번호)를 망가뜨린다"는 현업 경고(Toolbox)가 있으므로, 번호 열을 텍스트로 내보내는 설계를 했다면 그 이유로 인용 가능.
4. **가져오기 규칙 참고**: Archivematica(첫 열 고정·UTF-8), AtoM(세 칸 `|` 개수 일치, 둘 다 채우지 않으면 중복), ArchivesSpace(참조 레코드가 먼저 있어야 함, 일괄 삭제 불가) — 내보내기 서식 설계와 검증 규칙의 비교 근거.
5. **평소 위치 vs 현재 위치(Axiell)**, **이동 기록 기반 vs 작업 흐름 기반(CollectiveAccess)** — 위치 이력 기능을 확장할 때 참고할 설계 선택지.
6. **한국 항목 대응**: 생산연도·보존기간(1·3·5·10·30년·준영구·영구)·단위과제·기록관 서고 관리번호는 실무 매뉴얼 근거가 있으므로 앱 입력 항목 설명에 인용 가능. 표준 RMS로 바로 올릴 수 있다는 주장은 **근거 미확인**이므로 피할 것.

## 5. 미확인 목록 (후속 확인 필요)

- Preservica의 물리 위치 관리 기능 유무
- Axiell Collections의 CSV/엑셀 가져오기 방식, Axiell Move의 Collections 지원·라이선스
- 표준 RMS의 서고 위치 관리 기능과 엑셀 일괄 등록 방식
- 공공기록물법 시행규칙 기록물철 등록 항목 전체(국가법령정보센터 원문 대조)
- GitHub 릴리스들의 정확한 연도(ArchivesSpace V4.2.0·V5.0.0-RC1, Archivematica 1.18, CollectiveAccess 2.0.12)
- ArchivesSpace 사용자 그룹 "재고 도구" 스레드의 답글 내용
- 2024~2026년에 나온 "현장 오프라인 입력 → ArchivesSpace" 구체 사례 논문(이번 검색에서 못 찾음)
