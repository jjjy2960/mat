# 현장 입력 앱의 데이터 유실·입력 오류 방지와 대장 출력 검증 — 조사 노트

작성 2026-12-17. 대상: 오프라인 단일 HTML 앱(IndexedDB + localStorage, JSON 작업 파일), 갤럭시 탭 S7+, 기록물철 전수 입력 → 관리자가 목록대장 엑셀 출력.

**출처 표기**
- 표시 없음 = 1차 출처 원문을 직접 읽음. MDN·web.dev·ODK 문서는 공식 GitHub 원본 저장소(raw.githubusercontent.com)에서 받아 읽음.
- ※2차 = 검색 결과 요약이나 발췌만 봄. 원문은 확인하지 못함.
- 이 세션 프록시가 막은 곳: developer.mozilla.org, web.dev, developer.chrome.com, docs.getodk.org, pmc.ncbi.nlm.nih.gov, law.go.kr, ko.wikisource.org. 그래서 논문 수치와 한국 법령 조문은 대부분 ※2차다.

---

## 1. 브라우저 저장소가 데이터를 잃는 경우 (Android Chrome / 삼성 인터넷)

### 1-1. 저장 방식은 두 가지: 최선 노력(best-effort)과 지속(persistent)
- **최선 노력이 기본값이다.** 데이터는 아래 세 조건이 모두 맞을 때만 남는다.
  - 출처(origin)가 할당량 안에 있다.
  - 기기에 공간이 충분하다.
  - 사용자가 직접 지우지 않았다.
- **브라우저는 알리지 않고 지운다.** MDN 원문: "when the browser needs to evict best-effort data, it does so without interrupting the user". 출처: MDN *Storage quotas and eviction criteria* — https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria (원본: github.com/mdn/content)
- **삭제가 일어나는 경우**
  - 저장 공간 부족(storage pressure): 가장 오래 안 쓴 출처부터 LRU 방식으로 지운다.
  - 브라우저 전체 저장 한도 초과.
  - Safari는 7일 동안 상호작용이 없으면 스크립트로 저장한 데이터를 지운다. 갤럭시 탭에서는 해당 없음.
- **지울 때는 출처 단위로 전부 지운다.** 원문: "all of its data, not parts of it, is deleted at the same time". IndexedDB와 Cache가 함께 사라진다.
  - 그래서 "일부만 남은 상태"보다 "통째로 없어진 상태"를 먼저 대비해야 한다.
- **Chromium 할당량**
  - 출처당 디스크 전체 용량의 60%까지 쓸 수 있다.
  - localStorage는 출처당 5 MiB이고, 넘으면 `QuotaExceededError`가 난다.
  - 할당량은 디스크 "전체" 크기로 계산한다. 그래서 실제 남은 공간보다 클 수 있고, 남은 공간이 적으면 할당량 안에서도 쓰기가 실패할 수 있다.
- **Chrome 팀 연구에 따르면 브라우저가 자동으로 지우는 일은 드물다.** 원문: "It is far more common for users to manually clear storage."
  - 즉 실제 위험은 사용자가 "인터넷 사용 기록 삭제"나 기기 정리 앱 같은 기능으로 직접 지우는 쪽이 더 크다.
  - 출처: web.dev *Persistent storage* — https://web.dev/articles/persistent-storage

### 1-2. `navigator.storage.persist()`의 실제 효과
- **Chrome은 묻지 않고 자동으로 판단한다.** 허용이든 거부든 사용자에게 창을 띄우지 않는다. 판단 기준은 세 가지다.
  - 사이트 참여도(site engagement)
  - 설치했거나 북마크했는지
  - 알림 권한이 있는지
- **거부돼도 다시 요청할 수 있다.** 같은 기준으로 다시 평가한다.
- **허용되면 저장 공간이 부족해도 지우지 않는다.** 하지만 사용자가 사이트 설정에서 지우는 것은 막지 못한다.
- **보호 대상**: IndexedDB, localStorage(DOM Storage), Cache, OPFS 등. 출처: web.dev 같은 글.
- **삼성 인터넷은 지원 여부가 분명하지 않다.**
  - 설치형 PWA에서 `persist()`가 항상 false를 돌려준다는 보고가 있다.
  - 삼성 DevRel은 "현재 지원 못 함"이라고 답했다.
  - 이후 27.x에서는 동작한다는 댓글이 있다. ※2차 — https://forum.developer.samsung.com/t/pwa-persistent-data-storage/364
- **file:// 로 연 페이지는 판단 기준(설치·북마크·참여도)에 들기 어렵다.** 그래서 허용되지 않을 가능성이 높다는 것이 내 추론이다. 실제 기기에서 `persisted()` 값을 확인해야 한다.
- **결론: `persist()`는 보조 수단일 뿐 백업을 대신하지 못한다.**

### 1-3. IndexedDB 트랜잭션 실패
- **중단(abort)되는 원인** (MDN *IDBTransaction*):
  - 잘못된 요청(같은 키 `add()`, 유일 인덱스 위반)
  - 명시적 `abort()`
  - success/error 핸들러 안에서 잡히지 않은 예외
  - 디스크 I/O 오류
  - **할당량 초과**
  - 브라우저 비정상 종료(이 경우에만 abort 이벤트가 오지 않는다)
  - 출처: https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction
- **함정: 요청 하나가 실패하면 트랜잭션 전체가 롤백된다.** 화면에는 "저장됨"으로 보이는데 실제로는 롤백된 경우를 잡으려면 `oncomplete`를 받은 뒤에만 "저장 완료"로 표시해야 한다.
- **내구성(durability) 힌트**
  - `relaxed`: OS에 쓰기를 넘기면 바로 완료로 본다.
  - `strict`: 실제 저장 매체에 쓰였는지 확인한 뒤 완료로 본다.
  - `db.transaction(stores,'readwrite',{durability:'strict'})`로 지정한다. 출처: https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/durability
  - Firefox 40+는 완료 이벤트 뒤에도 전원이 끊기면 트랜잭션이 사라질 수 있다고 문서에 적혀 있다.
  - 정리: 중요한 커밋(세션 종료, 대량 편집)에는 `strict`를 고려할 만하다.

### 1-4. 백그라운드에서 탭이 종료·폐기되는 경우
- **화면이 숨겨질 때가 확실히 감지되는 마지막 순간이다.**
  - MDN 원문: `visibilitychange`→hidden은 "the last event that's reliably observable by the page"
  - `pagehide`, `beforeunload`, `unload`는 모바일에서 신뢰할 수 없다.
  - 출처: https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event 와 …/Window/pagehide_event
- **Chrome이 탭을 폐기(discard)할 때는 beforeunload·pagehide·unload가 하나도 발생하지 않는다.**
  - 폐기 직전에 미리 알 수 없다.
  - 다시 열렸을 때 `document.wasDiscarded`로 폐기됐었는지만 알 수 있다.
  - `chrome://discards`에서 폐기를 시험해 볼 수 있다. ※2차 — https://developer.chrome.com/blog/memory-and-energy-saver-mode
- **Android는 앱을 바꾸는 순간 브라우저 프로세스 전체가 종료될 수 있다.** 그래서 입력 중인 값은 숨겨질 때가 아니라 바뀔 때마다 저장해야 한다.
  - ODK도 같은 방식을 쓴다: 화면을 넘길 때마다 자동 저장하고, 앱 전환이나 강제 종료가 감지되면 저장을 시도한다(아래 2-1).

### 1-5. file:// 로 열었을 때의 동작
- Storage 표준은 출처가 opaque이면 저장 작업이 실패하도록 정한다. ※2차 — https://storage.spec.whatwg.org/
- Safari는 file:// 에서 `indexedDB.open`이 InvalidAccessError로 실패한 기록이 있다. ※2차 — WebKit bug 153783
- Chrome 데스크톱은 file:// 에서도 저장이 된다는 보고가 있다. 하지만 공식 문서는 찾지 못했다. ※2차
- **Android의 실제 위험(추론)**
  - 파일 앱에서 HTML을 열면 `content://` URI로 열리거나, 경로가 바뀌어 다른 출처로 취급될 수 있다.
  - 출처가 바뀌면 같은 앱이라도 **이전 데이터가 보이지 않는다**.
  - 그래서 "같은 파일을 늘 같은 경로·같은 브라우저로 연다"를 운영 규칙으로 두고, 앱 화면에 현재 출처(`location.origin`/`href`)를 표시하는 것이 좋다.
- **검증 방법:** 실제 탭 S7+에서 다음을 직접 확인해야 한다.
  - Chrome과 삼성 인터넷 각각에서 `location.origin`, `indexedDB.open` 성공 여부, `navigator.storage.persisted()` 값
  - 파일을 다른 폴더로 옮긴 뒤에도 같은 데이터가 보이는지

### 1-6. 사용자가 직접 지우는 경우
- KoboToolbox(Enketo 웹폼)는 IndexedDB에 양식과 응답을 저장한다.
  - 공식 지원 문서에 "브라우저 캐시를 지우면 업로드되지 않은 양식·임시저장·대기 제출이 지워지고 복구할 수 없다"고 경고한다.
  - 기기가 사이트 데이터를 자동으로 지우지 않게 하라고 안내한다.
  - 대기 건수(queue counter)를 표시하고, 대기 제출을 ZIP으로 내보낼 수 있게 했다. ※2차 — https://support.kobotoolbox.org/data_through_webforms.html
- Enketo FAQ: 서버가 받았다고 확인한 뒤에만 브라우저에서 지운다. ※2차 — https://enketo.org/faq/
- CommCare: 기기에서 데이터를 지우면 보내지 않은 양식이 사라질 수 있다. 그래서 먼저 업로드하라고 하고, 서버에서 하는 Force Full Refresh를 권한다. ※2차 — https://dimagi.atlassian.net/wiki/spaces/commcarepublic/pages/2143944848/CommCare+Android+Troubleshooting
- Survey123: 앱이 자동 업데이트되면서 Outbox의 약 120건이 사라졌다는 보고, 임시저장에 실패해 마지막 저장 이후 수정분을 잃었다는 보고가 있다(2016–18년 포럼). 앱은 `autosave.json`을 남기고, 다시 열 때 복구할지 묻는다. ※2차 — https://community.esri.com/thread/174355 , https://community.esri.com/t5/arcgis-survey123-questions/data-lost-when-saved-as-draft/td-p/768690

---

## 2. 현장 데이터 수집 도구는 유실과 오류를 어떻게 막나

### 2-1. ODK Collect (원문: github.com/getodk/docs)
- **자동 저장과 복구**
  - 질문 화면을 넘길 때마다 자동으로 저장한다.
  - 다른 앱으로 전환하거나 강제 종료가 감지될 때도 저장을 시도한다.
  - 다음에 열면 "Recover your work?"(복구/버리기)를 묻는다.
  - 버리기를 고르면 영구 삭제된다.
  - 출처: https://docs.getodk.org/collect-filling-forms/#recovering-data-after-collect-quits
- **상태 3단계: Draft → Finalized(Ready to send) → Sent**
  - 보낼 것이 남아 있으면 메인 메뉴의 Ready to send 버튼에 **파란 배지**가 뜨고 글자가 굵어진다.
  - 임시저장 목록에서는 각 항목에 상태 표시가 붙는다. 빨강 "Errors"는 필수 항목 누락이나 제약 위반, 파랑 "No errors"는 문제 없음이다.
  - "Finalize all drafts"(일괄 확정)를 하면 오류가 있는 건과 **비정상 종료 후 복구된 건은 확정되지 않고 남는다**. 사람이 확인하게 하려는 것이다.
  - 출처: https://docs.getodk.org/collect-forms/
- **보낸 건(Sent)도 지운 기록이 남는다.** 내용을 지워도 삭제일과 이름은 목록에 남아 "이미 보냈는지"를 확인할 수 있다.
- **필수 항목(required)과 제약(constraint)**
  - 화면을 넘길 때 검사한다. 통과하지 못하면 다음 화면으로 갈 수 없고 `constraint_message`를 보여 준다.
  - 경고는 하되 막지는 않는 "soft" 검사도 있다. note로 표시만 하는 방식이다.
  - 출처: https://docs.getodk.org/form-logic/#validating-and-restricting-responses
- **직전 값 재사용(last-saved)**
  - `${last-saved#field}`를 기본값으로 쓰면 직전 레코드의 값을 가져온다. 예: 같은 종의 나무가 모여 있을 때.
  - 연속 입력에 맞는 기능이다. 단, 기본값을 그대로 두는 오류가 생길 수 있다(2-4 참조).
- **바코드**
  - "바코드 질문은 필수로 하지 말라"고 권한다. 스캔이 안 될 수 있으니 직접 입력할 수 있는 대안을 두라는 것이다.
  - 출처: https://docs.getodk.org/form-question-types/#barcode-widget
- **감사 로그(audit)**
  - 누가, 언제, 왜 값을 바꿨는지 남긴다. 화면별 소요 시간도 기록한다.
  - 확정할 때 걸린 제약 오류도 이벤트로 남는다.
  - 출처: https://docs.getodk.org/form-audit-log/

### 2-2. CommCare ※2차
- 홈 화면의 동기화 버튼 아래에 **보내지 않은 양식 수**를 표시한다.
- 손상된 양식은 자동으로 **격리(quarantine)** 한다. 지우지 않고 전송 대기열에서만 뺀다.
- **중복 케이스 규칙**: 지정한 속성이 "모두 일치"할 때 또는 "하나라도 일치"할 때 중복으로 본다. 결과는 Duplicate Cases 보고서로 확인한다.
- 같은 양식을 두 번 보내 생기는 중복 제출은 보관 처리로 정리하고, 내보내기에서 뺄 수 있다.
- 출처: https://dimagi.atlassian.net/wiki/spaces/commcarepublic/pages/2154922056 (Case Deduplication), …/2143954054 (Designing for Data Quality)

### 2-3. REDCap ※2차
- **이중 입력(DDE) 모듈**
  - 입력자 #1과 #2가 같은 레코드를 따로 입력한다.
  - 검토자가 비교 도구로 서로 다른 값만 골라 어느 쪽을 남길지 정한다.
  - 병합한 뒤에는 레코드를 잠근다.
  - 출처: https://health.uconn.edu/clinical-research-center/wp-content/uploads/sites/50/2023/10/REDCap-Double-Data-Entry.pdf
- **Data Quality 모듈**: 사용자 규칙과 기본 규칙(빈 값, 범위 밖 값 등)으로 결과를 뽑는다.
  - 복잡한 검사는 규칙 대신 보고서로 눈으로 확인하는 편이 낫다는 안내가 있다.
  - 출처: https://help.redcap.ualberta.ca/help-and-faq/project-best-practices/data-quality

### 2-4. 기본값과 이전 값 자동 채움의 위험 ※2차
- 펜실베이니아 환자안전국이 EHR 사고 보고를 분석했다. 원인 1위가 **"기본값을 바꾸지 않음"(128건)** 이었다.
- 권고는 두 가지다. 사용자가 입력한 값과 시스템이 채운 값을 눈으로 구분할 수 있게 하고, 기본값을 정기적으로 점검한다.
- 출처: https://psnet.ahrq.gov/web-mm/copy-and-paste-notes-and-autopopulated-text-electronic-health-record , https://www.healthdatamanagement.com/news/study-links-medical-errors-to-ehr-default-values
- **이 앱에 적용:** "직전 값 반복"(생산부서, 보존기간, 서가 위치)은 시간을 크게 줄여 주므로 쓰는 것이 맞다. 다만 아래 두 가지를 함께 두는 것이 좋다.
  - 자동으로 채운 칸은 연한 색이나 "↺" 표시로 구분한다.
  - 같은 값이 N건 넘게 연속되면 "아직 같은 부서가 맞습니까?" 하고 가볍게 확인한다.

### 2-5. USHER (Chen, Hellerstein 외, ICDE 2010)
- 과거 입력 데이터로 확률 모델을 학습해 세 단계에서 쓴다. 입력 전에는 질문 순서를 정하고, 입력 중에는 피드백을 주고, 입력 후에는 의심스러운 값만 다시 묻는다.
- 구체적인 감소 수치는 원문을 읽지 못했다. ※2차 — https://people.csail.mit.edu/harr/papers/icde2010.pdf
- **이 앱에 적용:** 같은 부서에서 드문 보존기간이 나오는 등 통계적으로 튀는 값만 다시 확인하게 하는 방식으로 쓸 수 있다.

---

## 3. 수기 입력 오류율 연구 (모두 ※2차, 원문 수치 확인 필요)

### 3-1. 이중 입력과 눈으로 대조하기 비교
- **Barchard & Pace (2011)**, *Preventing human error: The impact of data entry methods on data accuracy and statistical results*, Computers in Human Behavior 27(5):1834–1839.
- 학부생 195명을 무작위로 나눴다: 이중 입력, 눈으로 대조(visual checking), 한 번 입력.
- 결과
  - **이중 입력이 오류가 가장 적었다.**
  - 눈으로 대조한 경우는 한 번 입력과 유의한 차이가 없었다.
  - 눈으로 대조한 경우의 오류는 이중 입력보다 수십 배 많았다. 같은 연구실 포스터들에 "28배", "26배", 초록 발췌에 "2958% 더 많다"는 수치가 있는데 서로 일관되지 않으므로 원문을 확인해야 한다.
  - 초록: "A single data entry error can make a moderate correlation turn to zero and a significant t-test non-significant."
  - 후속 연구: 소리 내어 읽기(read aloud)도 눈으로 대조하기보다 오류를 더 많이 찾았다. 이중 입력은 시간이 더 걸린다.
- 출처: https://img.faculty.unlv.edu/lab/wp-content/uploads/2021/01/Double-entry-and-read-aloud-identify-more-errors-than-visual-checking-Heather-Jenya-Spencer-27-poster-7-Kim-May-9-2011-CONTENT-AND-FORMATTING-DONE.pdf

### 3-2. 임상 데이터 오류율
- **Nahm, Pieper, Cunningham (2008)**, PLoS ONE 3(8):e3049.
  - EDC 임상시험에서 원자료와 데이터베이스 사이 오류율은 **1만 필드당 14.3건**이었다.
  - 의무기록 초록(abstraction)이 가장 큰 오류원이라고 결론지었다.
  - 출처: https://ideas.repec.org/a/plo/pone00/0003049.html
- **체계적 문헌고찰** (PMC10775420, 2023년경)
  - 통합 오류율: 한 번 입력 **0.29%**, 이중 입력 **0.14%**, 의무기록 초록 **6.57%**.
  - 오류를 세는 기준에 따라 수치가 2배 이상 달라진다고 지적한다.
  - 출처: https://pmc.ncbi.nlm.nih.gov/articles/PMC10775420/
- **Mays & Mathias (JAMIA 2019)**
  - 외래 현장검사(혈당) 수기 전사 오류율 **3.2%**(223/6930).
  - 같은 글이 정리한 다른 연구: 키 입력당 오류 0.83%(Shaw), ICU 검사 전사 8.8%, 소아 예방접종 10.2%, 한 번 입력 2.02%와 이중 입력 1.01%(Paulsen).
  - 출처: https://academic.oup.com/jamia/article/26/3/269/5287977
- **Hong 외**
  - 전립선암 병리 데이터베이스의 필드별 오류율은 0.5–6.4%였다.
  - **텍스트 필드가 숫자 필드보다 오류가 유의하게 많았다.**

### 3-3. 이 앱에 주는 시사점
- **한 번 입력의 오류율은 대략 0.3–3%다.**
  - 철 1만 건이면 30–300건 정도가 틀린다고 봐야 한다.
  - 제목처럼 긴 텍스트 필드가 가장 취약하다.
- **"출력한 대장을 눈으로 훑어보기"는 효과가 낮다는 근거가 있다.** 대신 다음이 효과적이다.
  - 형식·범위 검사
  - 목록에서 고르기(자유 입력 줄이기)
  - 통계적 이상치만 다시 확인하기
  - 핵심 필드(생산연도, 권호수)만 표본으로 이중 입력하거나 소리 내어 읽기

---

## 4. 대장 출력이 빠짐없고 정확한지 검증하기

### 4-1. 감사 분야의 통제 합계(control totals) ※2차 (교재·감사 자료 수준)
- **레코드 건수(record count)**: 배치에 들어 있는 레코드 수.
- **금액 합계(financial total)**: 의미 있는 수치 필드의 합. 이 앱에서는 총 권수가 해당한다.
- **해시 합계(hash total)**: 원래는 더하지 않는 필드(번호 등)의 합. 의미는 없지만 누락이나 변조를 잡는다.
- **절차**: 처리 전에 합계를 구하고, 처리 후에 다시 구해 비교한다. 다르면 오류다.
- **연번이 미리 매겨진 문서(prenumbered)**: 일련번호에 빠진 번호가 있으면 누락이다.
- 출처: https://oig.justice.gov/archives/reports/BOP/a0325/app3.htm , Oracle 문서 https://docs.oracle.com/cd/E18727_01/doc.121/e13471/T2650T428617.htm

### 4-2. 이 앱에 적용하는 방법(제안)
- **출력 직전에 화면 요약을 보여 준다**: 총 철 수, 총 권수, 부서별 건수, 생산연도별 건수, 서가별 건수.
- **엑셀 마지막 행이나 별도 '검증' 시트에 같은 값을 넣는다.**
  - 엑셀 수식(`=COUNTA`, `=SUM`)으로 다시 계산되게 하면 사람이 앱 값과 엑셀 값을 맞춰 볼 수 있다.
- **해시 값**: 레코드 ID나 철 번호의 합, 또는 내보낸 행 문자열로 만든 짧은 체크섬(예: CRC32 앞 8자리)을 JSON 작업 파일과 엑셀에 함께 적는다.
  - 서로 다른 파일이 같은 데이터에서 나왔는지 확인할 수 있다.
- **빠진 번호 찾기**
  - 서가 위치(열-연-단-칸) 순서에서 빈칸이 있는지
  - 권호수 1/n, 2/n … 에서 빠진 권이 있는지
  - 철 일련번호에서 건너뛴 번호가 있는지
- **필터 확인**: 출력 범위가 "전체"인지 "필터 적용"인지 머리말에 적는다. 필터 때문에 빠진 건수(전체 N, 출력 M, 제외 N−M)도 표시한다.
- **내보내기를 한곳으로 모으면** 이런 검사를 공통 함수 하나로 묶을 수 있다. 내보내기 기능마다 따로 짜면 빠지는 검사가 생긴다.

### 4-3. 한국 공공기록물 규정 (모두 ※2차, 원문 미확인)
- **기록물철의 정의(시행령)**: "기록물관리의 기본단위로서 단위과제의 범위 안에서 관련 기록물을 편철한 1개 이상의 묶음".
- **시행규칙 제8조**: 전자적으로 생산되지 않은 기록물철은 전자기록생산시스템에서 출력한 **기록물철 표지(별표 2)** 를 쓰고, 그 아래 **색인목록(별지 제1호서식)** 을 둔다. 표지, 보존상자·봉투, 색인목록에는 **분류번호**를 표시한다.
- **보존기간**: 영구, 준영구, 30년, 10년, 5년, 3년, 1년(시행령 제26조).
  - 2026년에 **NAK 39:2026 보존기간 책정표준(공통업무)** 이 새로 제정됐다. 출처: https://www.archives.go.kr/next/newnews/announcementDetail.do?board_seq=103315
  - 기산일은 일반적으로 "생산 다음 해 1월 1일"이지만, 이 노트에서 조문을 직접 확인하지는 못했다.
- **서울기록원 생산현황 통보 매뉴얼(v1.1)**
  - 생산연도는 **4자리 숫자**로 적는다.
  - 보존기간은 1/3/5/10/30/준영구/영구 가운데 하나만 쓴다.
  - **필수 항목**: 생산부서, 철제목, 생산연도, 종료연도, 권수.
  - 관리번호에는 기록물철 분류번호, 단위과제 카드 ID, 서고 관리번호를 적는다.
  - 출처: https://archives.seoul.go.kr/common/fileDownload/11503
- **생산현황 통보 근거**: 시행령 제33조, 제42조, 제71조(서울기록원 자료에 인용). 통보 내용과 실제 목록이 일치하지 않는 문제를 실증 분석한 연구가 있다. 출처: https://koreascience.kr/article/JAKO202106763001954.pdf
- **시행규칙·시행령 PDF(국회기록보존소 게시본)**: https://archives.nanet.go.kr/upload/RELATED_REGULATION/2025/4/202504211003344750.pdf
  - 별표 2 표지 항목과 별지 서식 항목은 이 PDF나 law.go.kr에서 직접 확인해야 한다. 이 세션에서는 둘 다 접근이 막혔다.
- **ISO 15489-1:2016**: 기록, 기록의 메타데이터, 기록관리 시스템의 원칙을 다룬다. 최소 필드 목록은 ISO 23081 쪽에 있다. 원문은 유료여서 확인하지 못했다. https://www.iso.org/standard/62542.html
- **이 앱에 적용**
  - **허용값 제한**: 생산연도는 4자리 숫자, 범위는 1900년부터 올해까지로 둔다. 보존기간은 7개 값만 고를 수 있게 한다(자유 입력 금지).
  - **연도 순서 검사**: 종료연도가 생산연도보다 크거나 같아야 한다.
  - **필수 항목 5개**(부서, 제목, 생산연도, 종료연도, 권수)가 비어 있으면 '미완' 상태로 둔다.

---

## 5. 지금 shelf44 코드에서 확인한 것 (간단 점검, `src/app/`)
- **이미 있는 것**
  - `44-boot.js:49`: 시작할 때 `persist()`를 자동으로 호출한다.
  - `05-store-helpers.js:91`: 보호 요청 버튼. 거부되면 "JSON을 자주 저장하세요"라고 안내한다.
  - `03-storage-idb.js:150-151`: 화면이 숨겨질 때(`visibilitychange`→hidden)와 `pagehide` 때 journal·flush를 실행하고, localStorage에 비상 저장 기록(`slr-pend`)을 남긴다.
  - `55-batch-journal.js`: 1200건이 넘는 대량 편집은 복구용 기록을 먼저 남긴다.
  - 저장이 실패하면 오류 상태를 화면에 표시한다.
- **찾지 못한 것** (grep 결과 0건)
  - `navigator.storage.persisted()` 결과 표시
  - `storage.estimate()`로 저장 공간 여유 감시
  - `durability:'strict'`
  - `QuotaExceededError`를 이름으로 구분해 처리하는 코드
  - 마지막 JSON 백업 이후 경과 시간이나 백업 안 된 건수 표시는 이번에 확인하지 않았다. 확인이 필요하다.

---

## 6. 이런 앱이 갖춰야 할 점검·기능 12가지

1. **저장 상태 배지를 항상 표시한다.** 표시할 내용: "기기에 저장됨 HH:MM", "백업 안 된 변경 N건", "마지막 JSON 백업 N시간 전".
   - ODK의 Ready to send 배지나 CommCare의 미전송 건수처럼 **아직 안전하지 않은 데이터가 있다**는 사실이 늘 보여야 한다.
   - 기준을 넘으면(예: 50건 또는 2시간) 배지를 주황, 빨강으로 바꾼다.
2. **입력 칸마다 즉시 저장하고, 완료가 확인된 뒤에만 '저장됨'으로 표시한다.**
   - 값을 바꿀 때마다(디바운스 0.5–1초) IndexedDB에 쓴다.
   - `oncomplete`가 와야 저장됨으로 표시한다. `onabort`나 `onerror`가 오면 붉은 경고를 띄우고 다시 시도한다.
   - `pagehide`나 `beforeunload`에 기대지 않는다. Chrome이 탭을 폐기할 때는 이 이벤트가 오지 않는다.
3. **두 군데에 기록하고 시작할 때 맞춰 본다.**
   - 마지막 미반영 변경을 localStorage(작은 journal)와 IndexedDB 양쪽에 둔다.
   - 시작할 때 두 곳을 비교해 차이가 있으면 ODK처럼 "복구할까요?"를 묻는다.
   - 복구된 건에는 '복구됨' 표시를 붙여, 확정 전에 사람이 확인하게 한다.
4. **저장소 상태를 진단하는 화면을 둔다.** 보여 줄 값:
   - `persisted()` 결과
   - `storage.estimate()`로 본 사용량과 할당량
   - 현재 출처(`location.origin`, 파일 경로)
   - 브라우저 종류(Chrome인지 삼성 인터넷인지)
   - persist가 false이거나 출처가 지난번과 다르면 경고한다. 예: "다른 경로로 열렸습니다. 이전 데이터가 안 보일 수 있습니다."
5. **할당량·쓰기 실패를 처리한다.**
   - `QuotaExceededError`, `UnknownError`, `InvalidStateError`를 구분해 사용자가 할 일을 안내한다. 예: "지금 JSON 저장 → 저장 공간 확보".
   - 중요한 커밋(세션 종료, 대량 붙여넣기)에는 `durability:'strict'`를 쓴다.
6. **백업 내보내기를 주기적으로 강제한다.**
   - 하루 작업을 마칠 때나 N건마다 JSON 작업 파일 저장을 유도한다.
   - 파일 이름에 기기·날짜·건수·체크섬을 넣는다.
   - KoboToolbox가 대기 제출을 ZIP으로 내보내게 한 것과 같은 취지다. 브라우저 저장소는 사용자가 지우면 끝이다.
7. **입력할 때 막는 검사(hard)와 경고만 하는 검사(soft)를 나눈다.**
   - 막는 검사: 생산연도 4자리 숫자와 범위, 종료연도 ≥ 생산연도, 보존기간 7개 허용값, 권호 i ≤ n, 필수 5개 항목.
   - 경고만 하는 검사: 제목이 너무 짧거나 "..."만 있음, 미래 연도, 같은 서가 칸에 너무 많은 철.
   - 저장은 막지 않는다. 대신 레코드마다 '미완/오류' 상태 표시를 붙인다. ODK의 Errors/No errors 표시와 같은 방식이다.
8. **직전 값 반복을 쓰되, 자동으로 채운 값은 눈에 띄게 한다.**
   - 부서, 보존기간, 서가 위치는 직전 값을 기본으로 채운다. ODK의 last-saved와 같다.
   - 자동으로 채운 칸은 색으로 구분한다.
   - 같은 값이 N건 넘게 연속되면 가볍게 다시 확인한다. EHR에서 사고 원인 1위가 "기본값을 바꾸지 않음"이었다.
9. **중복과 빠진 번호를 찾는다.**
   - 중복 후보 규칙(CommCare 방식): "부서 + 정규화한 제목 + 생산연도 + 권호"가 일치하면 강한 후보, 제목 유사도만 높으면 약한 후보.
   - 서가 위치, 권호수 1..n, 철 일련번호에서 빠진 번호를 목록으로 보여 준다.
10. **대장을 출력할 때 통제 합계를 함께 낸다.**
    - 엑셀에 '검증' 시트를 두거나 바닥글에 다음을 적는다: 총 건수, 총 권수, 부서별·연도별·보존기간별 건수, 출력 범위·필터와 제외 건수, 데이터 체크섬, 출력 시각, 앱 버전.
    - 앱 화면의 요약과 같은 값이어야 한다.
    - 모든 내보내기 기능을 **공통 함수 하나**로 거치게 해서 이 검사가 빠지지 않게 한다.
11. **출력 전에 확인 목록을 보여 준다.** 보여 줄 내용:
    - 미완·오류 레코드 수
    - 중복 후보 수
    - 빠진 번호 수
    - 백업 안 된 변경 수
    - 0이 아닌 항목이 있으면 "그래도 출력" 또는 "목록 보기"를 고르게 한다.
12. **표본 이중 확인을 하고 감사 기록을 남긴다.**
    - 관리자가 무작위 표본(예: 5% 또는 50건)을 골라 원본 철과 대조하거나, 핵심 필드(생산연도, 권호수)를 다시 입력해 일치율을 기록한다. 근거는 Barchard & Pace다: 눈으로 대조하는 것보다 이중 입력이나 소리 내어 읽기가 훨씬 정확하다.
    - 수정 이력(누가, 언제, 이전 값에서 새 값으로)을 남긴다. ODK의 audit log와 REDCap의 DDE 병합·잠금과 같은 취지다.
