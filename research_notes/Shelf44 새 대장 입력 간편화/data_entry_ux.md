# 반복 기록 입력(새 목록대장 작성)의 속도·정확도를 높이는 HCI·UX 근거

> 조사 방법 메모: 웹 검색 결과(초록·요약)를 바탕으로 정리함. 이 세션에서는 nngroup.com, psnet.ahrq.gov 등 원문 페이지 가져오기가 네트워크 정책으로 막혀(`ENOTFOUND`) 원문을 직접 읽지 못한 출처가 많음. 수치는 검색 결과에 나온 원문 인용 기준이며, 인용 전 원문 확인 권장.

## 1. KLM/GOMS와 자료 입력 연구: 시간은 어디서 쓰이고, 무엇을 바꿔야 가장 크게 줄어드나

### Takeaway
KLM의 연산자 시간으로 보면 "생각(M) 1.35초"가 키 하나(K 0.2~0.28초)의 5~7배, 마우스 지점 이동(P 1.1초)과 손 옮기기(H 0.4초)도 키 여러 개 값이라서, 키 수를 더 줄이는 것보다 **결정·확인(M)과 손 이동(H/P)을 없애는 설계**가 다음 단계 이득이 가장 큼. 또 키 수를 줄이는 예측 기능은 목록을 훑고 고르는 인지 비용 때문에 실제 시간 단축으로 이어지지 않을 수 있음.

### Cited Findings
- KLM 표준 연산자 시간(Card·Moran·Newell): K(키 입력) 숙련 타자 0.12초, 보통 숙련 0.20초, 비전문 타자 0.28초(일반 사용자 권장값 0.28초), 키보드 미숙자 최대 1.2초; P(마우스로 가리키기) 1.1초; H(키보드↔마우스 손 이동) 0.4초; M(정신적 준비) 1.35초; B(버튼 누름) 0.1초; R(시스템 응답) 시스템마다 다름. 작업 시간은 연산자 시간의 합 — [Wikipedia: Keystroke-level model](https://en.wikipedia.org/wiki/Keystroke-level_model); [UMD 강의자료 KSM.pdf](https://www.cs.umd.edu/~golbeck/INST631/KSM.pdf); [NPTEL 자료](https://archive.nptel.ac.in/content/storage2/courses/106103115/module3/2.pdf)
- 단어 예측(자동완성)은 키 절약(keystroke savings)이 생겨도 의사소통 속도 향상은 "기껏해야 미미, 최악은 오히려 느려짐"이라는 연구들이 있음. 예측 목록을 훑는 부담 때문 — [Trnka 외 2008 (U. Delaware)](https://www.eecis.udel.edu/~mccoy/publications/2008/trnka08at.pdf)
- Koester·Levine(IEEE): 단어 예측 사용 시 척수손상 사용자는 입력 속도가 **감소**, 일반 사용자는 **소폭** 향상. 예측 사용의 인지 비용이 키 절약을 상쇄했다고 해석 — [IEEE Xplore 331567](https://ieeexplore.ieee.org/document/331567)
- 최근 dwell 키보드 연구: 예측 후보 개수를 늘려 키 절약이 커져도 입력 속도는 개선되지 않음 — [arXiv 2312.01532](https://arxiv.org/html/2312.01532v1)

### Inferences
- Shelf44가 이미 약 12.5키/철까지 줄였으므로(엑셀 약 25키), 같은 KLM 단가(K≈0.28초)로 남은 키 입력은 철당 약 3.5초 수준. 반면 철마다 "이 칸 고쳐야 하나?"를 판단하는 M이 2~3번 들어가면 그것만으로 3~4초. 다음 단계 개선은 키 수보다 **판단 횟수**(이월값 확인, 칩 고르기, 보존기간 결정)를 줄이는 쪽이 효과가 클 것.
- 손 이동 비용: PC에서 키보드→마우스→키보드 왕복(H+P+H ≈ 1.9초)은 키 7개쯤과 같음. "같은 제목 다음 해" 같은 단추는 **단축키(예: Alt+숫자, Ctrl+Enter 변형)**를 반드시 같이 두고, 화면에 단축키를 표시해야 PC 사용자가 손을 떼지 않음.
- 최근 제목 칩·자동완성은 "후보가 맞으면 바로 Tab/Enter, 아니면 그냥 계속 입력"이 되도록 해서 **고르기를 강요하지 않는 것**이 중요(예측 연구에서 손해가 나는 원인이 후보 훑기). 후보 수는 적게(3~5개), 위치는 항상 같은 곳, 1순위는 키 하나로 확정.
- 측정 제안: 앱 안에서 철당 키 수뿐 아니라 **철당 경과 시간**과 "이월값을 고친 횟수"를 기록하면 M이 어디서 생기는지 보임.

### Gaps
- 기록물 목록 작성처럼 "실물을 보고 옮겨 적는" 과제에 KLM을 적용해 검증한 연구는 찾지 못함. 실물 확인(눈을 철 표지↔화면으로 옮기는 시간)은 KLM 표준 연산자에 없음.
- Koester·Levine 원 논문의 정확한 수치(몇 % 감소)는 확인하지 못함.

## 2. 폼 vs 격자(스프레드시트) vs 혼합형(인라인 표, 한 줄 빠른 입력)

### Takeaway
직접 비교 연구는 적지만, 등록부(registry) 입력 교차 연구에서 **구조화된 폼이 스프레드시트보다 빨랐고 정확도는 비슷**했음. 스프레드시트는 셀 단위 오류가 꾸준히 1~5% 발생한다는 연구가 많아, 격자 입력을 쓸 경우 검증이 필요함.

### Cited Findings
- JMIR 2016 교차(crossover) 연구: 응급환자 등록 자료를 웹 기반 EDC(REDCap 폼)와 Excel로 각각 입력 → EDC가 더 빠르고, 정확도 차이는 없음. 단일 기관 연구 — [PMC4917733](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4917733/); [JMIR 2016;18(6):e141](https://www.jmir.org/2016/6/e141)
- Panko 스프레드시트 오류 연구: 실험실 연구의 셀 오류율(CER) 대체로 1~4.6%, 14개 연구(967명) 평균 3.9%; 현장 감사 13개 연구 요약에서 평균 CER 5.2%, 검토된 88개 시트 중 94%에 오류 1개 이상 — [Panko, Spreadsheet Errors: What We Know (arXiv 0802.3457)](https://arxiv.org/pdf/0802.3457); [Panko 2016 (arXiv 1602.02601)](https://arxiv.org/pdf/1602.02601) (주의: 대부분 수식 작성 오류 중심이며 단순 자료 입력과는 성격이 다름)
- Excel 단일 입력 vs 종이 양식 광학인식(OCR): 약 2만 필드에서 Excel 단일 입력 오류율이 유의하게 낮음 — [PMC2409998](https://pmc.ncbi.nlm.nih.gov/articles/PMC2409998)

### Inferences
- Shelf44의 현재 "한 철씩 폼 + Enter로 다음" 방식은 근거와 맞음. 다만 이미 입력한 목록을 **표(격자)로 보면서 바로 고치는 인라인 편집**을 검토 화면에 두면, 폼의 입력 속도와 격자의 훑어보기·일괄 수정 장점을 함께 얻을 수 있음(혼합형).
- 격자의 장점(위 칸 복사, 세로로 같은 값 확인)은 Shelf44의 이월값 기능이 이미 대신함. 격자 쪽으로 바꾸는 것보다 "검토용 표"를 추가하는 편이 위험이 적음.

### Gaps
- "한 줄 빠른 입력(quick add)"과 다필드 폼의 속도를 직접 비교한 통제 실험은 찾지 못함(3절 참조).
- 일반 사무 자료 입력에서 폼 vs 격자의 대규모 비교 연구는 찾지 못함. 근거가 의료·연구 분야 소규모 연구에 한정됨.

## 3. 기본값·이월값·예측·"스마트 기본값": 이득과 위험, 대응책

### Takeaway
기본값·이월값은 입력을 크게 줄이지만, 의료 분야 사고 분석에서 **가장 흔한 오류 원인이 "기본값을 바꾸지 않은 것"**이었음. 사용자는 미리 채워진 값을 그대로 두는 경향이 있으므로, 이월값은 "바뀌기 쉬운 칸"과 "거의 안 바뀌는 칸"을 구분해 다루고, 바뀌었어야 할 신호를 앱이 잡아줘야 함.

### Cited Findings
- 펜실베이니아 환자안전국(Patient Safety Authority): EHR·처방입력(CPOE) 기본값 관련 위해사례 324건 분석. 오류 유형은 시간 오류 200건, 용량 오류 71건, 자동 중지 기능 부적절 사용 28건. 원인이 보고된 168건 중 **기본값을 바꾸지 않음 128건**, 사용자가 입력한 값을 시스템이 덮어씀 19건. 설계 문제(사용자 입력을 기본값이 덮어씀, 바꿀 수 없는 기본값)도 원인 — [NLM 디지털 저장소](https://digirepo.nlm.nih.gov/catalog/nlm:nlmuid-101617002-pdf); [AHRQ PSNet 요약](https://psnet.ahrq.gov/issue/spotlight-electronic-health-record-errors-errors-related-use-default-values); [FierceHealthcare 보도](https://www.fiercehealthcare.com/ehr/inappropriate-use-ehr-default-values-harms-patients)
- 대응책으로 기본값이 실제 업무와 맞는지 **정기 점검**하는 유지관리 정책 권고 — [Clinician.com](https://www.clinician.com/articles/64679-default-values-in-electronic-health-records-pose-patient-safety-and-liability-risks)
- 복사·이월(copy-forward): "상황이 안 바뀌었다"고 가정하고 앞 내용을 가져와 잘못된 정보가 퍼지는 사례(배우자 병력이 환자 기록에 붙어 이월됨) — [AHRQ PSNet WebM&M](https://psnet.ahrq.gov/web-mm/copy-and-paste-notes-and-autopopulated-text-electronic-health-record)
- 자동화 편향(automation bias)은 EHR 위험 요소로 꼽힘 — [AHRQ PSNet EHR 입문](https://psnet.ahrq.gov/primer/electronic-health-records). 다만 이월값과 자동화 편향을 직접 연결한 연구는 검색에서 찾지 못함.
- 폼 설계 지침: 정적 기본값은 사용자의 약 90%가 고를 값일 때만, 특히 필수 칸에는 피할 것(오류 유발). 단 사용자에 대해 이미 아는 정보로 정한 "스마트 기본값"은 예외로, 더 빠르고 정확하게 만듦 — [Smashing Magazine, Designing Efficient Web Forms](https://www.smashingmagazine.com/2017/06/designing-efficient-web-forms) (NN/g 자료 인용); 사용자는 미리 선택된 칸을 그대로 두는 경향 — [Adobe XD 폼 모범 사례](https://xd.adobe.com/ideas/principles/web-design/best-practices-form-design)

### Inferences
- Shelf44에 맞는 대응책(모두 순수 JS로 구현 가능):
  1. **칸별 이월 정책 분리**: 부서·단위과제·보존기간·형태는 이월(같은 서가에서 거의 안 바뀜), 제목·권호는 이월하지 않거나 "다음 값 예측"(권호 2/3→3/3, 연도+1)으로. 지금처럼 모든 이월칸을 같은 음영으로 두면 "확인해야 할 칸"이 묻힘.
  2. **변화 감지 경고(부드러운 표시)**: 제목은 바뀌었는데 단위과제·보존기간은 이전 값 그대로면, 그 제목이 과거에 다른 단위과제/보존기간과 짝지어진 적이 있는지 확인하고 해당 칸을 노란색으로 표시. (예: "예산서"는 이전에 5년이었는데 지금 이월값은 영구)
  3. **덮어쓰기 금지**: 사용자가 손으로 고친 값을 이월/자동채움이 다시 덮지 않도록(PSNet 사례의 19건 유형). 제목 연도→생산연도 자동채움도 사용자가 생산연도를 직접 고친 뒤에는 멈춰야 함.
  4. **이월 연속 횟수 표시**: "부서 이월 23번째" 같은 작은 숫자로 오래 안 바뀐 값을 의식하게 함.
  5. **스마트 기본값**: 제목→(단위과제, 보존기간) 짝을 학습해 제목 입력 후 제안. 같은 기관 기존 대장(가져온 엑셀)에서 짝 사전을 만들 수 있음.

### Gaps
- 기록물 분야나 사무 자료 입력에서 이월값 오류율을 잰 연구는 찾지 못함. 근거는 의료 분야에서 빌려온 것임.
- "음영 표시된 이월값"이 확인 행동을 실제로 늘리는지에 대한 실험 근거는 찾지 못함.

## 4. 한 줄 자연어/구조 입력("2016 예산서 행정실 5년" → 칸 분해)

### Takeaway
한 줄 입력을 폼과 직접 비교한 통제 실험은 찾지 못함. 가장 가까운 근거는 의료 기록에서 **받아쓰기+NLP 분해가 구조화 폼 입력보다 2~3배 빨랐지만 품질 점수는 더 낮았다**는 연구이며, 개인 기록 앱 연구는 "여러 칸 한 번에 말하기"와 "터치로 칸별 입력"을 함께 주는 혼합형을 선호함을 보임.

### Cited Findings
- Kaufman 외 2016(JMIR Med Inform): 의사 31명, 기록 118건. NLP 받아쓰기 방식 중앙값 5.2/7.3/8.5분(심장/신장/신경) vs 표준 구조화 입력 16.9/20.7/21.2분. 품질(PDQI-9) 중앙값 합계 NLP 24.5 vs 표준 29 → 빠르지만 품질은 낮음. 사용성 점수는 NLP가 높음. 형성 평가 연구 — [PMC5106560](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5106560/)
- NoteWordy(스마트폰 개인 기록): 여러 자료 칸을 개별 또는 한꺼번에, 터치나 음성 중 원하는 방식으로 입력하게 함. 참여자는 여러 칸을 한 번에 넣는 음성 입력의 편리함을 좋아했고, 터치의 빠른 입력 경로도 높이 평가 — [NSF PAR 10394083](https://par.nsf.gov/servlets/purl/10394083)

### Inferences
- 기록물철 항목은 형식이 뚜렷해(연도 4자리/2자리, "N년"·"영구"·"준영구", "1/3" 같은 권호, 부서명 사전) 규칙 기반 분해가 쉬움. 오프라인 단일 HTML에서 정규식+부서/과제 사전으로 구현 가능. 예: `16 예산서 행정실 5년 1/2` → 연도=2016, 보존기간=5년, 권호=1/2, 부서=사전 일치 "행정실", 나머지=제목.
- 위 의료 연구의 "빠르지만 품질 저하" 결과를 고려하면, **분해 결과를 각 칸에 즉시 미리 보여주고(입력 중 실시간 색 표시), Enter 전 한눈에 확인**할 수 있어야 함. 분해가 애매한 토큰(사전에 없는 부서명 등)은 제목에 남기고 경고.
- 한 줄 입력은 기존 폼을 대체하지 말고 **추가 입력 경로**로 두는 것이 안전(NoteWordy의 혼합형 선호). 숙련자는 한 줄, 초보자는 칸별.
- 키 절약 효과는 크지 않을 수 있음: 이미 이월값이 있으면 한 줄 입력은 "바뀐 것만" 적는 방식이어야 이득이 남(예: `17` 만 치면 연도만 바꿔 다음 철).

### Gaps
- Todoist·Fantastical 같은 빠른 추가(quick add)의 속도·오류를 측정한 공개 연구는 찾지 못함(제품 사례만 존재).
- 한국어 제목 안에 연도·부서명이 섞여 있을 때(예: "2016 행정실 업무계획") 분해 오류율에 대한 근거 없음 — 실제 목록으로 시험 필요.

## 5. 모바일·태블릿 입력: 엄지 영역, 키보드 종류, 칩/선택 vs 타이핑, 한 손·선 자세

### Takeaway
휴대폰은 한 손 사용이 약 절반이며, 터치 대상은 최소 44pt(Apple)·48dp(Material, 약 9mm)·NN/g 약 1cm가 기준. 보기가 적은 항목(보존기간 7개)은 드롭다운보다 **한 번에 다 보이는 단추/칩**이 맞고, 숫자 칸에는 `inputmode="numeric"`, Enter 키 이름은 `enterkeyhint="next"`로 바꿀 수 있음.

### Cited Findings
- Hoober 2013 관찰: 한 손 49%, 한 손으로 받치고 다른 손가락으로 터치 36%, 양손 15% — [Smashing Magazine, The Thumb Zone](https://smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users); [UXmatters, Hoober](https://uxmatters.com/mt/archives/2013/11/design-for-fingers-and-thumbs-instead-of-touch.php)
- 태블릿에서는 엄지가 화면 가운데~위쪽 3분의 1 높이 가장자리에 머무는 경향. 사용자는 작업에 따라 쥐는 방식을 바꿈(Hoober 후속 인터뷰) — [A List Apart 태블릿 영역 그림](https://alistapart.com/1-9-tablet-zones-jpg/); [Addy Osmani, Touch-Friendly Design](https://addyosmani.com/blog/touch-friendly-design/)
- 화면 가장자리·모서리, 엄지에서 먼 대상은 선택이 어려움 → 그 영역 대상의 높이를 키우라는 제안 — [arXiv 2512.16472](https://arxiv.org/pdf/2512.16472)
- 터치 대상 최소 크기: Apple 44×44pt, Material 48×48dp(약 9mm, 대상 간 간격 8dp 이상), WCAG 2.5.5(AAA) 44×44 CSS px, NN/g 약 1cm를 "최소"로 권고 — [NN/g Touch Target Size](https://www.nngroup.com/articles/touch-target-size/); [Google 접근성 도움말](https://support.google.com/accessibility/android/answer/7101858); [W3C 제안 SC](https://www.w3.org/WAI/GL/mobile-a11y-tf/wiki/Proposed_SC_Target_Size)
- 선택지 수: NN/g는 적은 선택지에는 모두 보이고 한 번에 고르는 라디오 버튼이 낫다고 함(약 15개 이상이면 많음). 다른 지침은 6개 미만, 2~5개 등 기준이 다름 — [NN/g Dropdown](https://nngroup.com/articles/dropdown-list); [Balsamiq](https://balsamiq.com/learn/radio-buttons/); [Baymard 드롭다운](https://baymard.com/blog/drop-down-usability)
- `inputmode="numeric"`은 숫자 키패드를 띄움(검증이나 값 변경은 하지 않음). `enterkeyhint`(next/done 등)는 Enter 키 표시만 바꾸고 기능은 바꾸지 않음(기본적으로 여전히 제출) — [web.dev Learn Forms](https://web.dev/learn/forms/attributes.md.txt); [MDN inputmode](https://developer.mozilla.org/docs/Web/HTML/Reference/Global_attributes/inputmode); [Jeremy Keith, Three attributes](https://dev.to/adactio/three-attributes-for-better-web-forms-22do)

### Inferences
- 서고에서는 한 손에 철을 들고 서서 입력하는 경우가 많으므로 **한 손 휴대폰 사용이 기본 조건**. 저장(다음) 단추·보존기간 칩·"다음 해/다음 권" 단추는 화면 아래쪽 엄지 영역에 고정하고, 제목 입력칸은 위에 둬도 됨(키보드가 뜨므로).
- 연도·권호 칸: `inputmode="numeric"`(권호의 "/"는 숫자 키패드에 없을 수 있으므로 권호는 "번호"와 "전체" 두 숫자칸으로 나누거나 `inputmode="decimal"`/`tel` 시험 필요). 각 칸 `enterkeyhint="next"`, 마지막 칸 `"done"`, 그리고 JS로 Enter=다음 칸 처리.
- 보존기간 7개(1/3/5/10/30년/준영구/영구)는 한 줄 칩(분절 버튼)으로 — 키보드를 띄우지 않고 한 번 탭. 부서·단위과제는 최근 사용 3~5개 칩 + 자동완성.
- 칩·단추 크기 최소 44~48px, 간격 8px 이상. 장갑 착용·먼지 있는 서고라면 더 크게.
- 키보드가 화면 절반을 가리므로, 휴대폰에서는 "필요한 칸만 위로" 또는 한 줄 입력(4절)이 이득이 클 수 있음.

### Gaps
- 서서 일하는 서고 환경(한 손에 철, 조명, 장갑)에서의 입력 연구는 찾지 못함.
- 한국어 IME(천지인/두벌식) 환경에서 칩 vs 타이핑 속도 비교 근거 없음.

## 6. 오류 예방과 검토: 일괄 검토, 실행 취소 vs 확인창, 이중 입력, 이상값 표시

### Takeaway
확인창은 습관화돼 효과가 떨어지므로 **실행 취소(undo)가 우선**. 이중 입력(double entry)은 오류를 확실히 줄이지만(약 절반~그 이상) 시간이 두 배라 전체 적용은 과함 — 핵심 칸만 또는 표본 검사에 적합. 눈으로 대조하는 시각 검토는 이중 입력보다 훨씬 효과가 낮았음. 입력 즉시 검증(인라인 검증)은 오류·시간을 줄였다는 실험 근거가 있음.

### Cited Findings
- 메타분석 통합 오류율: 단일 입력 0.29%(95%CI 0.24–0.35), 이중 입력 0.14%(0.08–0.20), 광학 스캔 0.74%, 수작업 기록 검토(medical record abstraction) 6.57% — [PMC10775420](https://pmc.ncbi.nlm.nih.gov/articles/PMC10775420/)
- 환자보고결과 자료: 이중 입력 1,000필드당 0.046 오류 vs 단일 입력 0.370 (p=0.020) — [PMC3320865 (PLoS ONE 2012)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3320865/)
- Barchard & Pace 2011(Computers in Human Behavior): 시각 대조 검토는 이중 입력보다 오류가 2958% 많았고 단일 입력보다 유의하게 낫지 않음. 학생 대상 소규모 실험 — [Barchard abstract CHB 2011](https://online210.psych.wisc.edu/wp-content/uploads/PSY-210_Unit_Materials/PSY-210_Unit05_Materials/Barchard_abstract_CHB_2011.pdf)
- 반론: CHART 방사선치료 임상시험에서 단일 입력 오류율 0.15%(핵심 변수 0.025%)로, 이중 입력의 이득이 비용을 정당화하지 못한다고 결론 — [PMC3320865 내 문헌 고찰](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3320865/)
- 인라인 검증(Wroblewski·Etre 2009, 22명, 6가지 폼): 가장 좋은 인라인 검증 폼은 대조군 대비 성공률 22%↑, 오류 22%↓, 만족도 31%↑, 완료 시간 42%↓, 시선 고정 47%↓. 표본 작음 — [A List Apart, Inline Validation in Web Forms](https://alistapart.com/article/inline-validation-in-web-forms/); [Wroblewski MIX10 슬라이드](https://static.lukew.com/MIX10_WebForms_Lukew_03152010.pdf)
- 확인창 vs 실행 취소: 반복되는 경고는 습관적으로 "확인"을 누르게 되어 힘을 잃음. "실행 취소를 뜻할 때 경고를 쓰지 말라" — [Aza Raskin, A List Apart](https://alistapart.com/article/neveruseawarning); [CACM, Designing Effective Warnings](https://cacm.acm.org/blogcacm/designing-effective-warnings); NN/g도 가능하면 실행 취소 제공이 더 낫다고 함 — [NN/g Confirmation Dialog](https://www.nngroup.com/articles/confirmation-dialog/); Smashing은 사용자가 확인창을 읽지 않고 습관적으로 누른다고 지적 — [Smashing 2024, Dangerous Actions](https://www.smashingmagazine.com/2024/09/how-manage-dangerous-actions-user-interfaces)
- 현장 조사(CAPI/ODK): 범위 제한·자동 건너뛰기 같은 제약을 입력 단계에 넣을 수 있음. 다만 잘 관리된 종이 조사 대비 품질 향상의 실증은 아직 제한적이라는 평가. 나이지리아 ODK 연구 입력 오류 2/1706(0.12%) — [World Bank 블로그](https://blogs.worldbank.org/en/impactevaluations/electronic-versus-paper-based-data-collection-reviewing-debate); [PMC4169412](https://pmc.ncbi.nlm.nih.gov/articles/PMC4169412)

### Inferences
- Shelf44 적용안:
  1. **저장은 확인창 없이 즉시, 대신 "방금 저장한 철 되돌리기"(Ctrl+Z / 토스트의 [되돌리기])** — 확인창 습관화를 피함.
  2. **입력 즉시 이상값 표시(인라인 검증)**: 생산연도 끝<시작, 미래 연도, 권호 n/m에서 n>m, 같은 제목·연도·권호 중복, 보존기간이 그 단위과제의 평소 값과 다름, 생산연도가 앞뒤 철과 크게 동떨어짐. 막지 말고 노란색으로 표시만.
  3. **이중 입력은 전체가 아니라 선택적으로**: 오류 비용이 큰 칸(보존기간)만, 또는 서가 하나 끝날 때 무작위 표본 5~10%를 다시 확인하는 "표본 검사" 모드.
  4. **서가 단위 일괄 검토 화면**: 표 형태로 보여주되, 시각 대조만으로는 효과가 낮다는 근거가 있으므로 **이상값으로 표시된 줄만 먼저 모아 보기**, 연번 빠짐(임시 번호표와 대조) 표시.
  5. 임시 번호표 번호와 앱 연번이 같은지 확인할 수 있게 연번을 크게 표시(실물 대조 오류 예방).

### Gaps
- 기록물 목록 작성에서 실제 오류율(제목 오타, 보존기간 오기 등) 자료는 찾지 못함.
- 이상값 "부드러운 표시"(막지 않는 경고)가 무시되는 비율에 대한 근거 없음.

## 7. 앱 안 생산성 측정(시간당 철 수)과 피드백 효과

### Takeaway
작업량 피드백과 목표는 입력량을 늘리지만, **속도 강조 기준은 오류 증가와 스트레스**를 동반한 연구가 있음. 따라서 속도와 함께 정확도 지표(경고·수정 수)를 같이 보여주고, 감시가 아닌 자기 점검용으로 설계하는 것이 근거에 맞음.

### Cited Findings
- Rudd 1986(Virginia Tech 학위논문): 어려운 목표 + 잦은 피드백 조건에서 입력량이 가장 많았고 과제·피드백 만족도도 높았음 — [VTechWorks](https://vtechworks.lib.vt.edu/handle/10919/76493)
- Galinsky 외 1995: 전자 감시+피드백으로 입력 속도는 올랐지만 오류도 증가. 기준이 속도를 정확도보다 강조하면 품질 손실이 속도 이득을 상쇄할 수 있음 — [검색된 서지 정보](https://acnpsearch.tweb-dev.unibo.it/singlejournalindex/26202805)
- NIOSH(Schleifer 외 1997): 분당 200타 기준에서, 기준에 가깝지만 못 미치는 작업자에게 스트레스 영향이 가장 큼. 기준은 생산 요구와 작업자 능력의 균형을 맞춰야 함 — [CDC Stacks](https://stacks.cdc.gov/view/cdc/189421)

### Inferences
- Shelf44 적용안: 화면 구석에 "이번 작업: 철 N개 · 시간당 약 M철 · 표시된 경고 K건"을 작게 표시. 외부 목표치를 강요하지 말고 **자기 이전 기록과 비교**만(스트레스 근거). 기관 보고용 통계는 작업자가 원할 때만 내보내기.
- 서가 하나 마칠 때 요약(철 수, 소요 시간, 이월값 수정 횟수, 경고 수)을 보여주면 4·6절의 검토 단계로 자연스럽게 이어짐.

### Gaps
- 자기 점검용(감시 아님) 생산성 표시가 자료 입력에 미치는 효과에 대한 최근 연구는 찾지 못함. 위 근거는 1980~90년대 사무 입력 연구.

## 부록: 한국 공공 가이드(KRDS) 관련

### Takeaway
KRDS(디지털 정부서비스 UI/UX 가이드라인)의 입력 필드 기본값·반복 입력 관련 세부 규정은 이번 조사에서 확인하지 못함.

### Cited Findings
- KRDS는 KWCAG 2.2, 전자정부 웹사이트 품질관리 지침, WCAG 2.1을 따르는 UI/UX 설계 표준이며 스타일·컴포넌트·기본 패턴·서비스 패턴으로 구성 — [KRDS 개요](https://www.krds.go.kr/html/eng/outline/outline_01.html); [행정안전부 UI/UX 혁신](https://mois.go.kr/frt/sub/a06/b04/uixInnovation/screen.do)

### Gaps
- KRDS 컴포넌트(텍스트 입력·선택) 페이지 원문 확인 필요. 한국HCI학회의 반복 입력 관련 논문은 찾지 못함.
