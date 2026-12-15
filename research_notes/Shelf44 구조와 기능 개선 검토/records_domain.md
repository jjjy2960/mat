# Records-management domain practice for a shelf-listing / ledger-check / relabel / move-planning / floor-plan tool (Korean 기록관·특수기록관, 교육청·학교)

> Method note: This session's network blocked direct fetches of koreascience.kr, kslis.accesson.kr and ko.wikisource.org (DNS not allowed). Most Korean statutes, standards and papers below were **found by web search only**. Their titles and search-result summaries were seen, but the documents were not opened. They are marked **[제목·요약만 확인]**. Article numbers and figures taken from search summaries should be checked against law.go.kr / archives.go.kr before they are quoted in the product or in the UI.

## 1. Korean law, standards and guidelines: what periodic inspections are required, and what do they record?

### Takeaway
Korean law requires 기록관·특수기록관 to run periodic **정수점검** (a count check of the file list against the physical records) and **상태점검/상태검사**. The cycles are set in 시행규칙 제31조·별표 14, and results go on 별지 제7호서식 「보존기록물의 정수점검·상태검사서」. Since 2016 the count check is at least one full check every 4 years (it was every 2 years before), and correcting the errors found is mandatory. Repositories must also mark and register 서고번호·서가번호 so that each record's storage location can be identified, and they must control movements through a 반출입대장. These are exactly the data a shelf/ledger tool should capture.

### Cited Findings
**Legal basis for inspections**
- 시행령 제38조 제3항 (기록관·특수기록관) and 제48조 제3항 (영구기록물관리기관) require 정수점검 and 상태점검 according to standards set by 행정안전부령. 시행규칙 제31조 says "점검주기는 별표 14와 같다". After an inspection, 별지 제7호서식 「보존기록물의 정수점검ㆍ상태검사서」 must be completed. — search summary of [law.go.kr 시행령](https://www.law.go.kr/lsInfoP.do?lsiSeq=93121) and [lbox.kr 시행령 제30조](https://lbox.kr/v2/statute/%EA%B3%B5%EA%B3%B5%EA%B8%B0%EB%A1%9D%EB%AC%BC%EA%B4%80%EB%A6%AC%EC%97%90%EA%B4%80%ED%95%9C%EB%B2%95%EB%A5%A0%EC%8B%9C%ED%96%89%EB%A0%B9/%EB%B3%B8%EB%AC%B8%20%3E%20%EC%A0%9C5%EC%9E%A5%20%3E%20%EC%A0%9C1%EC%A0%88%20%3E%20%EC%A0%9C30%EC%A1%B0?statuteName=%EA%B3%B5%EA%B3%B5%EA%B8%B0%EB%A1%9D%EB%AC%BC+%EA%B4%80%EB%A6%AC%EC%97%90+%EA%B4%80%ED%95%9C+%EB%B2%95%EB%A5%A0+%EC%8B%9C%ED%96%89%EB%A0%B9&statuteType=%EB%8C%80%ED%86%B5%EB%A0%B9%EB%A0%B9&effectiveDate=2024-05-17&proclamationNumber=%EC%A0%9C+34487%ED%98%B8&proclamationDate=2024-05-07&revisionType=%ED%83%80%EB%B2%95%EA%B0%9C%EC%A0%95) [제목·요약만 확인; the article numbers need checking against the current text]
- 시행령 제30조 is the 보존장소 article, not an inspection article. Records with retention of 10 years or less stay in the 기록관/특수기록관 until the end of retention. Records with retention of 30 years or more are transferred to the 영구기록물관리기관. — same search summary ([law.go.kr](https://www.law.go.kr/lsInfoP.do?lsiSeq=93121)). The search engine noted that wording varies between versions [제목·요약만 확인].
- Non-electronic records are graded into 3 levels by material and degree of damage under 시행령 별표 3 「기록물의 상태검사 기준」 (제38조의2제2항·제50조제4항). One search result references the version revised 2026-08-25. — [archives.nanet.go.kr regulation PDF](https://archives.nanet.go.kr/upload/RELATED_REGULATION/2025/4/202504211003344750.pdf) [제목·요약만 확인]
- According to a paper's summary, paper records are re-inspected for condition every 30 years (grade 1), 15 years (grade 2) or 10 years (grade 3) under 시행규칙 별표 14. — [koreascience JAKO202104247923930](https://koreascience.kr/article/JAKO202104247923930.pdf) [제목·요약만 확인]
- **정수점검 cycle change:** Before the change, 기록관·특수기록관·영구기록물관리기관 ran a full check once every 2 years. From 2016-08-29 the rule became "최소 매4년 전수1회". The head of the 영구기록물관리기관 may set a different cycle of up to twice the base cycle. Post-inspection correction of errors found (사후조치) became mandatory. — [Inventory Act legislation analysis, koreascience JAKO201719554996345](https://koreascience.kr/article/JAKO201719554996345.page?lang=en); [KSLIS 51(1):125](https://www.accesson.kr/kslis/assets/pdf/9459/journal-51-1-125.pdf) [제목·요약만 확인]
- 정수점검 is defined as "철 목록과 실제 기록물 간 물리적 수량의 일치여부를 대조하고 주기적으로 점검하는 행위". — [KSLIS 51(1):125](https://www.accesson.kr/kslis/assets/pdf/9459/journal-51-1-125.pdf) [요약만 확인]
- A third-party open-source tool, "Cadence" (changgi/preservation-cadence), calculates the next 정수점검·상태검사 year from a 보존목록 using 시행규칙 제31조·별표 14 and groups the work by 서고. Its accuracy was not verified. — [GitHub](https://github.com/changgi/preservation-cadence)

**서고·서가 위치 관리 and movement control**
- The 기록관 must "서고번호와 서가번호를 표시하고 이를 등록하여 기록물의 보존 위치를 식별할 수 있도록 관리". Movement of records needed for reference is controlled under the supervision of a 기록물관리전문요원, for example by writing a 반출입대장. — [국가기록원 기록관 서고관리](https://www.archives.go.kr/next/newmanager/maintainLibrary.do); [국가기록원 기록관 업무](https://www.archives.go.kr/next/newmanager/archivesWork.do) [search summary]
- Records of 준영구 retention or longer may not leave the 서고 as a rule. Exceptions need 기록관장 approval plus a 반출·반입서 submitted to the 서고 관리책임자. A 관리책임자 is designated for each 서고 to control entry and the movement of records in and out. — [기록관 표준운영절차 SOP NARS-S-2007-06](https://www.archives.go.kr/next/common/downloadBoardFile.do?board_seq=88812&board_file_seq=1) [제목·요약만 확인; dated 2007]
- The 2007 SOP describes this workflow: pick records by the 보존상자 편성기준항목, have the 기록관리시스템 assign a **보존상자번호 automatically**, then register the **서가 위치 정보 with barcodes** in the system. — [SOP NARS-S-2007-06](https://www.archives.go.kr/next/common/downloadBoardFile.do?board_seq=88812&board_file_seq=1) [요약만 확인]
- 국가기록원 「기록물 대여 관리지침」 defines 반출 as moving records out of the 보존서고 for 열람·보존처리·공개재분류·평가·대여. Fragile records must travel in 보존상자 in vibration-free vehicles. — [대여 관리지침 2017](https://www.archives.go.kr/next/common/downloadFile.do?up_filepath=2F6e6578742e646174612F6d616e616765725C313637313639323830363637315f302e706466&up_filename=%EA%B5%AD%EA%B0%80%EA%B8%B0%EB%A1%9D%EC%9B%90+%EA%B8%B0%EB%A1%9D%EB%AC%BC+%EB%8C%80%EC%97%AC+%EA%B4%80%EB%A6%AC%EC%A7%80%EC%B9%A8%28%EA%B5%AD%EA%B0%80%EA%B8%B0%EB%A1%9D%EC%9B%90%ED%9B%88%EB%A0%B9%29%28%EC%A0%9C129%ED%98%B8%29%2820170705%29.pdf) [요약만 확인]
- 국가기록원 서고 관리 work covers keeping the preservation environment, security, disaster planning, **placing records according to an arrangement standard (배열 기준)**, and regular disinfection and inspection. A separate 「국가기록원 서고 관리 지침」 (훈령 제223호, 2023-07-07) exists. 서울기록원 also publishes a 「서고 관리 지침」. — [archives.go.kr preservation](https://archives.go.kr/next/newmanager/preservation.do); [서울기록원 서고 관리 지침](https://archives.seoul.go.kr/common/fileDownload/11863) [제목·요약만 확인]

**Facility standards (shelving, boxes)**
- 국가기록원 standards list: [2021] 기록관 및 특수기록관 시설·환경 표준 (earlier editions 2011 and 2007); [2021] 영구기록물관리기관 시설·환경 기준; 2025 종이기록물 보존 및 복원 표준. The current reference is **NAK 11:2025(v2.0) 기록물관리기관의 보존시설·장비 및 환경 기준**, based on 법 제28조 and 시행령 제60조. Its environmental factors include 서고마감재 and 서가 재질. — [국가기록원 표준 목록](https://www.archives.go.kr/next/newdata/standardCondition.do); [archives.go.kr preservation](https://archives.go.kr/next/newmanager/preservation.do) [제목·요약만 확인; shelf dimensions, 서고 면적 and mobile-shelving numbers were NOT found]

**Arrangement, boxing and labelling (정리·편철·보존상자)**
- Processing-unit (처리과) workflow: put a 보존용 표지 on each bound file, then sort by 생산연도 and 보존기간 into 보존상자, then attach a label to the side of the box. — [인천교육청 기록물관리 자료 2026-02](https://www.ice.go.kr/upload/arc/na/bbs_1669/2026/02/ffd21d252f6237f28df94da171e02b4d.pdf); [ICE 처리과 업무](https://www.ice.go.kr/arc/cm/cntnts/cntntsView.do?mi=10650&cntntsId=153) [요약만 확인]
- The 보존상자 label (시행규칙 별표 6) has fields for **상자번호, 생산연도, 생산기관, 업무명**. — [충북교육청 기록물관리 지침](https://www.cbe.go.kr/download/down250711.pdf) [요약만 확인]
- A 기록물철 should hold no more than 100 pages. When a file is split into volumes, each volume keeps the same title and 분류번호 with a different 권호 in brackets. The 표지 and 색인목록 are printed from the 전자기록생산시스템. — [국가기록원 기록물관리 지침 공통매뉴얼](https://www.archives.go.kr/next/common/downloadBoardFile.do?board_seq=98458&board_file_seq=7); [서울기록원 2025 개정사항](https://archives.seoul.go.kr/upload/files/2025/0819/105854272.pdf) [요약만 확인]
- Transfer (이관): write the **이관목록, check it against the physical records, then form the 이관상자**. Records with retention of 30 years or more are transferred in the year after 10 years have passed from the 기산일. — [충북교육청 지침](https://www.cbe.go.kr/download/down250711.pdf) [요약만 확인]
- Older source: 「기록물 정리 및 이관 지침」 NARS-S-2007-03. — [archives.go.kr](https://www.archives.go.kr/next/common/downloadFile.do?up_filename=%EB%B6%99%EC%9E%84.%EA%B8%B0%EB%A1%9D%EB%AC%BC+%EC%A0%95%EB%A6%AC+%EB%B0%8F+%EC%9D%B4%EA%B4%80%EC%A7%80%EC%B9%A8%28%EC%95%88%293.pdf&up_filepath=2F757046696c652F6d626f6172642F32303037303630343039323435323037382e706466) [제목만 확인]

### Inferences
- Features the law points to directly:
  - (a) An inspection record per 정수점검 run: date, inspector, scope (서고/서가), expected count from the file list, counted count, and discrepancies (missing, extra, misplaced). It should be exportable in the shape of 별지 제7호서식.
  - (b) A 상태등급 (1–3) field per file or box, with a next-inspection-due year computed from 별표 14 (grade 1 → 30 years, grade 2 → 15, grade 3 → 10, unverified).
  - (c) Tracking of 사후조치: each discrepancy should carry a resolution status, because correction is mandatory.
  - (d) A rolling-coverage view: has every shelf been checked within 4 years?
- Location should follow a hierarchy of 서고번호 → 서가번호 → (연/단/칸) → 보존상자번호 → 기록물철. Box labels should at least carry 상자번호·생산연도·생산기관·업무명 (별표 6), and a barcode is also suggested by the 2007 SOP.
- A 반출입대장 module (who took out which file or box, when, why, when returned, with approval for 준영구+ records) would match the movement-control requirement. It also explains apparent "missing" items during a count check.
- Transfer support: generate an 이관목록 from the shelf data, check it against the boxes, and form 이관상자.

### Gaps
- The exact current text of 시행령 제38조·제48조, 시행규칙 제31조, 별표 14 (all cycles, including the 정수점검 cycle by retention or medium) and **the field list of 별지 제7호서식** could not be opened. The fields need checking on law.go.kr.
- 보존문서기록대장 / 기록물등록대장 / 이관목록 field lists were not found in accessible text.
- The 2021 기록관 및 특수기록관 시설·환경 표준 and NAK 11:2025 numbers (서가 단수, 통로 폭, 하중, 보존상자 규격, 서고 면적 산정) were not found. Only the titles were confirmed.
- The text of the 서고 관리 지침 (훈령 제223호) was not read.

## 2. Korean academic literature (서고 관리, 전수조사, 이관 정리, 바코드/RFID, 학교·교육청 기록물)

### Takeaway
Korean papers describe three things. Full surveys (전수조사) are triggered by relocations. Condition inspection is done selectively and only by a limited number of institutions. Education-office and school records suffer from poor processing at the 처리과 level and from a lack of 서고 space, which delays transfers. RFID has been adopted since 2007 (국가기록원; at least 16 public bodies including 교육청 by 2016), but it is mostly used for exit control and 서고 반출입. One case reports that RFID finally made the electronic list and the 서고 holdings match.

### Cited Findings
- 한국보건사회연구원 ran a 기록물 전수조사 before moving to Sejong. The aims were to prevent unauthorized disposal, ensure safe transport, and gather statistics for building the 기록관 infrastructure after the move. — [koreascience JAKO201550252174531](https://koreascience.kr/article/JAKO201550252174531.pdf) [요약만 확인]
- In a survey of Korean institutions on paper-record condition inspection, few institutions actually carry out 상태검사. Those that do use selective inspection (records with similar characteristics or high use) rather than the whole holding. — [koreascience JAKO202104247923930](https://koreascience.kr/article/JAKO202104247923930.pdf) [요약만 확인]
- A survey of local-government 기록관 checked 보존서고 현황, 보존시설·장비, 운영규정, and production and disposal. It found a lack of 문서고 space and preservation facilities to be the main problem. — [koreascience JAKO202033759424915](https://koreascience.kr/article/JAKO202033759424915.pdf) [요약만 확인]
- School and education-office studies:
  - Transfer of records from closed schools (2023): interviews with 기록연구사 identified physical and system problems with where to transfer to. The paper proposes dedicated units and staffing. [JAKO202334555888844](https://koreascience.kr/article/JAKO202334555888844.pdf)
  - 학교역사관 and school records management (2017): uses 3 years of 대전교육청 inspection results of school records management. [JAKO201715048149310](https://koreascience.or.kr/article/JAKO201715048149310.pdf)
  - Transfer of non-electronic records at 함양교육지원청 (2020): transfer was delayed by poor 처리과 processing and a lack of 기록관 space. [JAKO202030861199964](https://koreascience.kr/article/JAKO202030861199964.pdf)
  - Restructuring of education-office 기록관 into an integrated 기록관 model (2018). [JAKO201809240902938](https://koreascience.kr/article/JAKO201809240902938.pdf)
  - School records management system (2009). [JAKO200914852871013](https://koreascience.kr/article/JAKO200914852871013.pdf)
  - [all 요약만 확인]
- RFID at 서울신용보증재단 (한국기록관리학회지, 2020): RFID tags were issued linked to the business system, and the RMS received the metadata automatically. The motive was a backlog in branch 서고 and no assurance that the electronic list matched 서고 holdings. The paper reports that RFID made it possible to know production and holdings accurately and improved efficiency. — [koreascience JAKO202015462842965](https://koreascience.kr/article/JAKO202015462842965.page?lang=en) [요약만 확인]
- 국가기록원 adopted RFID in 2007 ("u-기록물관리 확산사업"). RFID 기록물관리시스템 now runs in the 대전·성남·부산 서고 to control unauthorized removal. By 2016 at least 16 bodies had adopted RFID (local governments, 법무부, 국방부, 교육청), based on 나라장터 bids. Field systems often implement only partial functions such as 서고 관리. — [오진관 외, 한국기록관리학회지 16(4):55 (2016)](https://www.accesson.kr/jksarm/v.16/4/55/1350?lang=en); [JAKO201608967048496](https://koreascience.kr/article/JAKO201608967048496.page); [archives.go.kr](https://archives.go.kr/next/newmanager/preservation.do) [요약만 확인]

### Inferences
- In schools and 교육지원청, space shortage and poorly processed incoming transfers are the core pain points. Strong features would therefore be:
  - a "free capacity / space forecast" view;
  - an intake workflow (receive a 이관목록, check it against the boxes, assign 서가 positions);
  - a relabelling tool that fixes non-standard boxes.
- RFID is expensive and used mostly for exit control. For a small tool, printed barcode or QR labels on boxes and shelves give most of the location-tracking benefit (inference; see §5).

### Gaps
- No Korean paper was found that quantifies error rates in 정수점검 (for example, the percentage of mismatches between the 철 목록 and the physical records), or time savings from barcodes in a 기록관.
- No paper specifically on 서가 배치 or 서고 도면 management in schools was found.

## 3. International practice: location management, inventories / shelf reading, collection moves, ISO

### Takeaway
International practice treats location as a controlled, hierarchical code: area/room → bay/range → shelf. It is cross-referenced both ways (catalogue → location, and location → contents). It is verified by periodic shelf reads against a printed shelf list, or by random location sampling against a pass threshold (Wellcome: 90% found in place). Move planning is done in linear feet or metres with explicit growth allowances, typically leaving shelves about 80% full. ISO 15489-1:2016 includes "location tracking" as a records control. ISO 11799:2024 covers storage furniture and mobile shelving (paywalled).

### Cited Findings
- **Wellcome Collection**: quarterly location sampling for archives. Half of the sample comes from catalogue or box-list data (catalogue → shelf) and half is picked from the shelf (shelf → catalogue). The benchmark to pass is 90% of audited items found in place. — [Wellcome archives inventory](https://docs.wellcomecollection.org/collections-information/lQ0fMyP8xr8hWWJiQkfl/archives-inventory/appendices-and-useful-links); [Wellcome quarterly location sampling](https://docs.wellcomecollection.org/printed-rare-materials-inventory/ZonC4119uHwzGRa9DA1t/printed-rare-materials-inventory-procedure/phase-2-documentation/quarterly-location-sampling)
- **University of Missouri Archives** shelf reading: the physical contents of each shelf are compared to a printed Shelf List, discrepancies are resolved, and the electronic list is corrected. — [MU Archives manual](https://muarchives.missouri.edu/man-p32.html)
- **Norfolk Record Office** guidance: keep a locations list that cross-references the catalogue reference. Use a location code of storage area → bay → shelf. Record the location on the catalogue entry and the catalogue ref on the location list. — [Norfolk Archives](https://www.archives.norfolk.gov.uk/30974)
- Library stocktake modules (OCLC OLIB, Spydus) flag items as mis-shelved or misfiled during a stocktake. — [OCLC OLIB stocktake checks](https://help.oclc.org/Library_Management/OLIB/Catalogue/Stocktake/30Run_stocktake_checks); [Spydus stocktake](https://salfordlibraries.spydus.co.uk/onlinehelp/Stocktake.html)
- UN Archives publishes "Guidelines for records storage facilities". — [UN ARMS PDF](https://archives.un.org/sites/archives.un.org/files/RM_PDFs/guidelines_for_records_storage_facilities.pdf) [제목만 확인]
- **Collection moves**:
  - Bucknell's six-step spreadsheet method: measure the collection (split large ranges into subclasses), staffing, shelf space, layout, logistics, and preparing shelves. If you measure long before the move, project future linear feet. — [C&RL News 19472](https://crln.acrl.org/index.php/crlnews/article/view/19472/22855)
  - Worked example: 2,000 linear feet on 7-shelf, 3-ft sections needs about 95 sections when full and about 119 at 80% fill (about 20% growth). — [C&RL News 26427](https://crln.acrl.org/index.php/crlnews/article/view/26427/34367) [search summary]
  - Howard University Health Sciences Library planned its move in linear feet, comparing existing collections against new shelving. — [PMC385307](https://pmc.ncbi.nlm.nih.gov/articles/PMC385307)
  - The LRTS review "Clear the Floor": some libraries measure linear feet, others count occupied shelves. Counting shelves is less exact but needs less staff time. — [LRTS](https://journals.ala.org/index.php/lrts/article/view/8032/11193)
  - University of Portland: growth ratings by call-number range, with gaps left on shelves to reduce future shifts. — [UW iSchool capstone poster](https://ischool.uw.edu/sites/default/files/capstone/posters/80Creating%20a%20Shelving%20Plan%20for%20the%20Collection%20of%20the%20University%20of%20Portland%27s%20Clark%20Memorial%20Library.pdf)
  - Harvard Library Lab "shifting tool" interim report. — [Harvard](https://osc.hul.harvard.edu:443/liblab/sites/default/files/508_shiftingtoolinterimreport.pdf) [제목만 확인]
- **ISO 15489-1:2016**: records controls include capture, registration, classification, storage, access, **tracking** (action tracking and location tracking) and disposition. The standard was confirmed in 2021. — [ISO 62542](https://www.iso.org/standard/62542.html); [Wikipedia ISO 15489](https://en.wikipedia.org/wiki/ISO_15489). Clause 9.8.3 "location tracking" comes from a marked-up table of contents and is unverified ([BSI tracked changes](https://knowledge.bsigroup.com/products/information-and-documentation-records-management-concepts-and-principles/tracked-changes)).
- **ISO 11799:2024** (3rd edition, replacing 2015) covers storage-repository requirements, including furniture configuration, types of storage furniture (7.1.4) and mobile shelving systems (7.1.5). DIN ISO 11799:2026-10 adds planning, construction and operation requirements. — [ISO 82306](https://committee.iso.org/standard/82306.html?browse=ics); [iTeh preview](https://standards.iteh.ai/catalog/standards/iso/05204cca-90fe-4587-8878-3db636580e75/iso-11799-2024); [DIN Media](https://www.dinmedia.de/en/standard/din-iso-11799/403266471). The specific numbers (for example, the bottom-shelf height above the floor) are paywalled and were not verified.
- SAA "Section 6 – Equipment" PDF covers archival shelving equipment. — [SAA](https://www2.archivists.org/sites/all/files/Section%206%20-%20Equipment.pdf) [제목만 확인]

### Inferences
- The tool could add these features:
  - **two-direction audit sampling** (ledger → shelf and shelf → ledger) with a pass rate and a threshold, as a lighter alternative to a full 전수조사 between the 4-year full checks;
  - **printable shelf lists** for each 서가 for paper-based shelf reading;
  - a **discrepancy log**;
  - a **move planner** that works in linear metres, with a target fill ratio (for example 80%) and growth reserve per series or retention class;
  - "shelf count" and "measured length" modes.

### Gaps
- No NARA or TNA UK document on location registers or stocktakes was found in this pass.
- ISO 16175 was not researched (it is about software functional requirements, not specifically physical locations).
- The full ISO 11799 shelving clauses were not accessible.

## 4. Features in archival collection-management systems for physical locations

### Takeaway
ArchivesSpace models physical holdings as follows:
- **Top Containers** (with a barcode, linked to a Container Profile that holds the dimensions);
- **Locations** (building/room/area/coordinates, with an optional **Location Profile** that holds capacity);
- a **space calculator** that combines the two to find shelves with room for N boxes of a given profile;
- an **extent calculator** that derives linear feet;
- bulk operations: **Rapid Barcode Entry** and bulk location assignment.

AtoM is simpler: physical storage records have a type from a taxonomy and a free-text location, plus a physical storage report in CSV (which flags containers with no linked records) and box-label reports.

### Cited Findings
- ArchivesSpace container profiles record the dimensions of a container type and are used to calculate linear extent. Combined with Location Profiles (location capacity), they enable the ArchivesSpace space calculator. — [Yale ASpace Container Management guide](https://guides.library.yale.edu/ASpaceContainerManagement); [DMAC container profile policy](https://dmac-data-docs.readthedocs.io/en/latest/policies/container_profile_policy.html); [Orbis Cascade](https://www.orbiscascade.org/?p=3133)
- The Extent Calculator computes linear footage at any level of description once container dimensions are known. The "Calculate Extent" button creates a draft extent when all material is in profiled top containers. — [Yale guide](https://guides.library.yale.edu/ASpaceContainerManagement); [U. Hawaii guide](https://guides.library.manoa.hawaii.edu/archival_description/resources)
- Rockefeller Archive Center's MatchBox lists container profiles with their dimensions and calculates cubic footage. — [GitHub MatchBox](https://github.com/RockefellerArchiveCenter/MatchBox)
- Rapid Barcode Entry is reached from Manage Top Containers → Bulk Operations. At NYPL, barcodes must be exactly 14 characters or empty. Smith College's student workflow: select boxes → Rapid Barcode Entry → bulk-set location. Harvard proposed enhancements (delete barcode in Rapid Barcode Entry, bulk location merge). — [NYPL bulk container management](https://nypl.github.io/archival-processing/aspace/bulk-container-management); [Smith wiki](https://github-wiki-see.page/m/smith-special-collections/sc-documentation/wiki/Student-Barcoding-Project); [Harvard proposal PDF](https://archivesspace.atlassian.net/wiki/download/attachments/991657985/Harvard+Library+ArchivesSpace+Container+Management+Enhancement+Proposal_v2_20191210.pdf?version=1)
- Users find bulk location updates of 100+ containers slow in the UI and suggest CSV location import plus batch updates. — [ASpace Users Group thread 1](https://groups.google.com/a/lyrasislists.org/g/Archivesspace_Users_Group/c/mBDfrqMvyAs); [thread 2](https://groups.google.com/a/lyrasislists.org/g/Archivesspace_Users_Group/c/Gai1SgO7rb4); [Harvard wiki: linking locations](https://harvardwiki.atlassian.net/wiki/x/om90Ag)
- Related ArchivesSpace material:
  - "Beyond Boxes: Managing Containers and Spaces in ArchivesSpace" (JMU). [JMU Commons](https://commons.lib.jmu.edu/letfspubs/237)
  - Dartmouth container_management_labels plugin for box labels. [GitHub](https://github.com/dartmouth-dltg/container_management_labels)
  - SAA/consortium webinar on location records. [SAA PDF](https://www2.archivists.org/sites/all/files/archivesspace_2020-04-09_university-of-ne-consortium-location-records.pdf)
  - ArchivesSpace forum on Locations. [ASpace forum PDF](https://archivesspace.atlassian.net/wiki/download/attachments/802127927/20190318_ASOnlineForum_Locations.pdf?api=v2)
  - [제목만 확인]
- AtoM:
  - physical storage = container type (Physical Object Type taxonomy) + name + free-text location;
  - a global physical storage report as CSV that can flag containers with no linked descriptions;
  - box label reports;
  - reports limited to logged-in users.
  - [AtoM 2.9 physical storage](https://accesstomemory.org/en/docs/2.9/user-manual/add-edit-content/physical-storage); [AtoM 2.6 report](https://accesstomemory.org/docs/2.6/user-manual/reports-printing/create-physical-storage-report); [ICA-AtoM wiki](https://wiki.ica-atom.org/Physical_storage)

### Inferences
- Ideas a small tool could copy:
  - (1) a **box-type profile** (보존상자 규격: W×D×H) and a **shelf profile** (서가 단 width, depth, height, number of 단), which give automatic capacity per 칸 and a "where do N boxes fit?" search (space calculator);
  - (2) **extent roll-up** (boxes / linear metres per 서고, 서가, 생산기관, 생산연도);
  - (3) **rapid barcode entry**: scan a location barcode, then scan box barcodes, to record a move or check a shelf;
  - (4) a **CSV bulk location update**;
  - (5) an **orphan report**: boxes with no ledger entries, and ledger entries with no box or location, mirroring AtoM's "containers with no linked records";
  - (6) **label templates** with a barcode.
- Move history (previous location with dates) is useful for audits. ArchivesSpace's container-location link carries a status and dates, but this was not verified in this pass. It is listed as a gap.

### Gaps
- The official ArchivesSpace Help Center pages (location profiles, the space-calculator UI, previous-location handling) were not directly fetched.
- Preservica and CollectiveAccess physical-location features were not researched in this pass.

## 5. Evidence on error rates and time savings: manual listing vs barcode or RFID

### Takeaway
Hard, peer-reviewed numbers are scarce. The widely repeated "1 error per 300 keystrokes" for manual entry versus "about 1 in 3 million" (or 1 in 1 million) for barcode scanning comes from vendor and trade sources without a traceable primary study. Library RFID reports show large time savings for inventory (Vatican Library: from about a month to several hours), but these are case anecdotes confounded with self-service adoption.

### Cited Findings
- Manual keying error of about 1 per 300 characters is attributed to "studies" in The Bar Code Book (Palmer). — [AbeBooks listing](https://www.abebooks.com/Bar-Code-Book-Fifth-Edition-Comprehensive/5050451806/bd) [secondary]
- Barcode error rates: Wasp says about 1 in 3 million (about 10,000× better than keyboard) and mentions University of Pittsburgh/GS1 research without details ([Wasp](https://waspbarcode.com/buzz/why-barcodes-almost-never-fail)). Quality Magazine says 1 in 1 million ([Quality Magazine](https://www.qualitymag.com/articles/90797-case-study-linking-barcode-technology-to-quality-control)). Ambir says 1 in 36 trillion ([Ambir](https://ambir.com/blog/the-professional-guide-to-barcode-reader-technology-and-enterprise-integration/)). These figures conflict and come from vendors. A USPTO patent notes that accuracy still depends on the correct data being encoded in the first place ([US6027022](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6027022)).
- RFID in libraries:
  - handheld wands scan whole shelves in seconds and flag misshelved items;
  - Vatican Library inventory went from about a month to several hours;
  - Norfolk (VA) Public Library found only 388 items missing after RFID, against a previous estimate of about 10%.
  - [Public Libraries Online](https://publiclibrariesonline.org/?p=28777)
- Library Technology Reports: handheld readers make shelf reading take "a fraction of the time". Savings are hard to attribute to RFID alone because RFID is often introduced together with self-service. — [ALA LTR](https://journals.ala.org/ltr/article/download/4513/5298)
- Vendor case (CircTRAK/Joplin Public Library): an annual full inventory became feasible. — [Tech Logic PDF](https://uploads-ssl.webflow.com/5dfcf65cd9df4b6e43be0ece/5e40e2bbf77105f1a7d914bd_CircTRAK%20SM%20Case%20Studies%20E%C6%92.pdf) [promotional]
- Korean case: RFID at 서울신용보증재단 resolved the mismatch between the electronic list and 서고 holdings. — [koreascience JAKO202015462842965](https://koreascience.kr/article/JAKO202015462842965.page?lang=en) [요약만 확인]

### Inferences
- The case for barcode or QR scanning in a 정수점검 rests on three things: removing transcription errors when matching 철/상자 numbers to the ledger, scan-driven auto-match against the expected list for each shelf, and faster coverage. The tool should present these as qualitative benefits rather than cite the 1-in-3-million figure as fact.
- A tool could produce its own evidence by logging scan vs manual entry and the discrepancy rates for each audit run.

### Gaps
- No peer-reviewed study was found that compares manual listing to barcode scanning for archival box or file inventories (error rate or staff hours).
- No Korean data was found on 정수점검 mismatch rates or the time cost per 서가.
