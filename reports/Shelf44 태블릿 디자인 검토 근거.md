# Shelf44 태블릿 화면, 위 띠부터 걷어내자

**결론부터 말하면, Shelf44 v11은 태블릿 앱의 뼈대를 제대로 갖췄다. 문제는 그 뼈대 위에 쌓인 "위쪽 고정 띠"와 "같은 무게의 단추 묶음"이다.** 갤럭시 탭 S7+ 가로 화면(1120×610)에서 실제 내용은 위에서 약 190px, 즉 화면 높이의 **31%** 아래에서 시작한다. 관리 모드 입력 탭에서는 띠가 네 줄로 쌓여 **제목 칸이 화면 아래쪽 85% 지점**까지 밀려 있다. 가상 키보드가 열리면 앱이 그 칸을 키보드 위로 끌어올리지만(R14), 그만큼 화면이 밀려 서가·번호 같은 맥락이 사라진다. 잘된 점도 분명하다. 가로 왼쪽 레일(세로로 늘어선 탐색 막대)에 아이콘과 글자를 함께 붙였고, 누르는 대상은 모두 48px(이 기기에서 약 11.4mm) 이상이다. 세로 입력 화면은 주 단추를 아래에 고정했다. 현장 모드와 관리 모드를 사용자가 직접 고르는 두 층 구조도 HCI 연구가 지지하는 방식이다. 그래서 판을 새로 짤 필요는 없다. 고칠 순서는 이렇다. ① 위 띠를 한두 줄로 합친다. ② 입력 화면이 키보드 위에서도 보이게 한다. ③ 화면마다 채운 주 단추를 하나만 둔다. ④ 노랑과 초록이 맞붙은 입력 화면 색을 정리한다. 그다음 세로 탭 줄, 레일 글자 크기, 넓은 표를 손본다. 근거 중 여러 개는 원문을 열지 못하고 검색 요약으로만 확인했다(본문에 **※2차**로 표시했다). 특히 태블릿을 어떻게 드는지와 키보드가 화면을 얼마나 덮는지에 관한 수치는 실제 기기에서 다시 재야 한다.

이 보고서의 화면 관찰은 모두 v11(수정본 12-15R16)을 Playwright(브라우저 자동 실행 도구)로 탭 S7+ 가로·세로 크기에 맞춰 띄워 찍은 26장에서 나왔다. 시험 자료는 60철이고, 관리 모드 10개 탭과 현장 모드 입력·이동·메뉴를 찍었다. 관찰 번호(예: **관찰 1**)는 화면 검토 메모의 번호를 그대로 따른다. 물리 크기는 이렇게 환산했다. 화면은 12.4인치에 2800×1752 화소이고 CSS 폭은 1120px이다. 그러면 **1 CSS px ≈ 0.24mm, 1mm ≈ 4.2px**가 된다(계산값이므로 기기에서 100px 상자를 그려 자로 재 보기를 권한다). 심각도는 세 단계로 나눴다. **꼭 고칠 것**은 입력 속도나 정확도를 매일 깎는 문제다(NN/g 심각도 0~4 척도의 3~4에 해당). **고치면 좋은 것**은 헷갈림이나 피로를 만드는 문제다(2). **다듬기**는 보기 좋음과 일관성의 문제다(1) ([NN/g 심각도 척도](https://www.nngroup.com/papers/heuristic/severityrating.html)).

## 잘된 것 일곱 가지는 그대로 지킨다

고치기 전에 무엇을 건드리지 말아야 하는지부터 정리한다. 아래 일곱 가지는 연구와 디자인 시스템이 권하는 방향과 이미 맞는다. 고칠 때 이것들이 깨지지 않게 해야 한다.

**첫째, 가로 레일과 큰 누름 대상.** 머티리얼(구글의 디자인 시스템)은 폭 840~1200dp인 "넓은 창"에서 왼쪽 내비게이션 레일을 권한다. 이유는 "기기의 좌우를 쥐고 있을 때 손이 닿기 쉬워서"다. 갤럭시 탭 가로가 바로 이 넓은 창에 해당한다 ([Android 적응형 내비게이션](https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation)). 레일 항목에 아이콘과 글자를 같이 붙인 것도 애플의 "탭에는 글자 이름을 넣고 되도록 한 단어로"라는 지침과 맞는다 ([Apple HIG 탭 바](https://developer.apple.com/design/human-interface-guidelines/tab-bars)). 누름 대상 48px은 이 기기에서 약 11.4mm다. 휴대폰 엄지 실험이 권한 **9.2~9.6mm**보다 크다 ([Parhi 외 2006](https://www.microsoft.com/en-us/research/?p=155150)). 공공기관 기준인 KRDS(범정부 UI/UX 디자인 시스템)의 터치 최소 **44×44px**도 넘는다 ([KRDS 버튼](https://www.krds.go.kr/html/site/component/component_05_02.html), ※2차: 검색 발췌). 그러니 대상을 더 키우는 작업은 주 단추에만 하면 된다. 나머지는 지금 크기로 충분하다.

**둘째, 세로 입력의 아래 고정 주 단추(관찰 10).** 세로로 들면 [저장하고 다음 철]이 화면 아래에 고정되어 있다. 이 자리는 한 팔로 받치고 다른 손 검지로 누를 때 가장 덜 움직이는 곳이다. 삼성 One UI도 화면 위쪽은 "보는 영역", 아래쪽은 손이 닿는 "조작 영역"으로 나누라고 한다 ([Samsung One UI 기본 레이아웃](https://developer.samsung.com/one-ui/layout/basic.html)). 다만 구글은 큰 화면에서 **맨 아래 모서리**에는 자주 쓰는 조작을 두지 말라고 한다 ([Android Developers Blog 2022](https://android-developers.googleblog.com/2022/11/reach-your-users-on-large-screens.html)). 지금처럼 단추를 가로로 넓게 펼쳐 모서리에 몰리지 않게 둔 것이 맞다.

**셋째, 현장 메뉴의 묶음과 2열 큰 단추(관찰 14).** 메뉴를 즐겨찾기·전체 메뉴·작업 도구로 나눈 것은 애플의 "짧은 묶음 제목, 두 단계 이하" 원칙과 맞는다 ([Apple HIG 사이드바](https://developer.apple.com/design/human-interface-guidelines/sidebars)).

**넷째, 대장 점검의 빈 상태(관찰 16).** 자료가 없을 때 그림, 한 줄 설명, 단계 설명, 주 단추 하나를 보여 준다. 애플은 "탭을 숨기거나 끄지 말고, 비어 있으면 왜 비었는지 설명하라"고 한다. 이 화면이 그 모범이다 ([Apple HIG 탭 바](https://developer.apple.com/design/human-interface-guidelines/tab-bars)).

**다섯째, 목록 정리의 목록-상세 배치(관찰 17).** 왼쪽에 묶음 목록, 오른쪽에 표를 둔 것은 머티리얼의 대표 배치인 "목록-상세"다. 넓은 창에서 두 칸을 나란히 두는 형태다 ([Android 대표 레이아웃](https://developer.android.com/guide/topics/large-screens/large-screen-canonical-layouts)).

**여섯째, 현장·관리 두 층.** 시네이더먼(Shneiderman)의 "다층 인터페이스"는 처음 쓰는 사람에게 기능을 적게 보여 주고 필요할 때 스스로 위 층으로 올라가게 한다 ([Shneiderman 2003](https://lccd.umiacs.umd.edu/node/17331)). Findlater·McGrenere 실험에서도 결과가 같았다. 사용자가 직접 고르는 메뉴는 시스템이 알아서 바꾸는 메뉴보다 빨랐고 더 선호됐다 ([Findlater 2004](https://www.cs.ubc.ca/labs/edapt/papers/findlater2004.pdf), ※2차: 초록만 확인). Shelf44의 모드 전환은 사용자가 직접 고르는 방식이므로 방향이 맞다.

**일곱째, 흰 바탕과 진한 청록.** 흰 바탕에 어두운 글자(정극성)는 나이와 관계없이 더 잘 읽힌다 ([Piepenbrock 외 2013](https://docserv.uni-duesseldorf.de/servlets/DerivateServlet/Derivate-31413)). 머리줄 청록 #0B3A36 위 흰 글자의 대비는 **12.55:1**이다(WCAG 2 공식으로 직접 계산). 접근성 최고 등급(AAA)도 넉넉히 넘는다. 같은 계열 색에 밝기 차이만 크게 준 조합은 색 조화 실험에서 가장 조화롭다고 평가받는 형태이기도 하다 ([Schloss & Palmer 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3037488)). 작업 현황의 "처리할 일 0" 칸을 회색으로 낮춘 것(관찰 12)도 상태를 구분하는 좋은 방법이다.

## 꼭 고칠 것 네 가지: 공간, 키보드, 주 단추, 색

### 1. 위 고정 띠가 가로 화면의 31%를 먹는다 [꼭 고칠 것]

**관찰.** 가로 화면의 띠 구성은 머리줄 약 47px, 서가·즐겨찾기 줄 약 48px, '관리 모드' 띠 약 46px에 여백까지 더해 약 190px이다. 610px 높이의 31%다(관찰 1). 세로 화면도 약 260px로 25%를 쓴다. '관리 모드' 띠는 모든 탭에 반복되는데 담긴 것은 [진단]·[현장 모드로] 단추 두 개뿐이다(관찰 2). 서가 줄('서가 01-01 · 1철 · 실물 수 미입력')은 서가와 관계없는 양식·서가, 임시라벨, 출력 탭에도 나온다(관찰 5). 띠의 순서도 탭마다 다르다. 세로 서가 도면 탭은 서가 줄이 즐겨찾기 줄보다 위에 있고, 서가 이동 탭은 서가 줄 대신 '출발 01-01'이 나온다(관찰 6).

**근거.** 애플은 화면 위 도구 막대를 세 구역으로 나눈다. 앞쪽에는 제목과 위치, 가운데에는 자주 쓰는 도구, 뒤쪽에는 꼭 보여야 할 항목과 주 동작 하나를 둔다. 그리고 "묶음은 많아야 세 개"라고 한다 ([Apple HIG 도구 막대](https://developer.apple.com/design/human-interface-guidelines/toolbars)). 지금 Shelf44는 머리줄 하나에 8개 항목, 그 아래 띠 두세 줄이 따로 있다. 이 기준으로 보면 묶음이 두 배 이상 많다. 위치를 알려 주는 정보(어느 서가인지)는 늘 같은 자리에 있어야 한다. 애플은 탐색 막대를 숨기거나 흔들면 "사람들이 지금 앱의 어디에 있는지 잊는다"고 경고한다. 탭마다 띠 순서가 바뀌는 것도 같은 문제를 일으킨다. 서고에서 장시간 쓰는 Shelf44 같은 도구를 쿠퍼(Cooper)는 "주권형(sovereign) 앱"이라고 부른다. 주권형 앱은 화면 전체를 내용에 쓰고, 화면 모양을 차분하고 일관되게 유지해야 한다 ([Application posture](https://Www.Wikipedia.org/wiki/Application_posture); [Tidwell, Sovereign Posture](https://www.mit.edu/%7Ejtidwell/language/sovereign_posture.html)).

**고칠 방법.** 기존 구조를 유지한 채 띠를 두 줄 이하로 줄인다.
첫째, **'관리 모드' 띠를 없앤다.** 가로에서는 레일 맨 위(로고 아래)에 모드 칩 '관리'를 두고, 누르면 [현장 모드로]가 나오게 한다. 세로에서는 머리줄 왼쪽 조사명 옆에 같은 칩을 둔다. [진단]은 작업 도구 안으로 옮긴다.
둘째, **서가 줄을 '문맥 줄'로 바꾸고, 서가를 다루는 탭에서만 보인다.** 대상은 입력, 대장 점검, 서가 이동, 서가 도면이다. 다른 탭에서는 그 자리에 탭 제목과 그 탭의 주 단추가 온다.
셋째, **띠 순서를 모든 탭에서 같게 고정한다.** 위에서부터 머리줄, 그다음 문맥 줄이다. 서가 이동의 '출발 01-01'도 같은 문맥 줄 자리에 같은 모양으로 둔다.
목표는 가로에서 내용이 약 100px 안팎(16%)에서 시작하고 세로에서 약 150px 안팎에서 시작하는 것이다. 이렇게 하면 가로 화면 기준으로 약 90px, 표로 치면 두세 행이 내용에 돌아온다.

### 2. 입력 칸이 화면 아래쪽에 있어, 키보드가 열리면 위 맥락이 밀려난다 [꼭 고칠 것]

**관찰.** 관리 모드 입력 탭에서는 띠 세 줄(모드 띠+도구, 서가 줄, '01-01·입력 설정' 줄) 위에 '직전 저장' 줄까지 쌓인다. 그래서 제목 칸이 화면 높이의 약 85% 지점, 610px 중 약 520px 근처에 있다(관찰 1). 가로에서 [저장하고 다음 철]은 번호 칸 옆, 화면 위쪽 1/3에 있다(관찰 10).

**근거.** 태블릿 가상 키보드는 가로 화면 높이의 상당 부분을 덮는다. 가로 610px 높이에서 삼성 키보드가 절반 가까이를 덮는다고 보면, 남는 높이는 300px 남짓이다. 이 수치는 추정이고 기기에서 직접 재야 한다. 앱은 R14부터 키보드가 열리면 지금 칸을 키보드 위로 끌어올린다(`kb14`, 시험 `t_kb14`). 그래서 칸이 가려지지는 않지만, 그만큼 화면이 위로 밀려 서가·번호·직전 저장 같은 맥락이 화면 밖으로 나간다. 띠를 줄이면 밀리는 양 자체가 줄어든다. 키보드를 오래 쓰면 손가락을 화면 위에 띄워 둔 채로 있게 되어 어깨 근육에 정적 부하가 쌓인다는 실험도 있다 ([NIU 연구 보도](https://newsroom.niu.edu/niu-researcher-prolonged-tablet-typing-may-lead-to-shoulder-problems/); [Werth & Babski-Reeves](https://www.cavs.msstate.edu/publications/docs/2014/11/11580werth_and_babski-reeves_applied_ergo.pdf)). 그러니 타자 자체를 줄이고, 지금 치는 칸과 저장 단추는 키보드 위에 보이게 해야 한다.

손 위치에 관한 근거는 일부만 확인됐다. 두 손으로 태블릿 옆을 쥐면 엄지는 옆 가장자리의 가운데에서 위쪽 1/3 사이에 머물고, 큰 태블릿의 한가운데는 엄지가 닿지 않는다는 관찰이 있다 ([Hoober, A List Apart](https://alistapart.com/1-9-tablet-zones-jpg/), ※2차; [Odell & Chandrasekaran 2012](https://www.bohrium.com/paper-details/enabling-comfortable-thumb-interaction-in-tablet-computers-a-windows-8-case-study/813271262854905856-19959), ※2차). 한편 같은 Hoober 관찰에서 큰 태블릿은 세 번 중 두 번꼴로 탁자나 받침에 내려놓고 쓴다 (※2차). 서고에서는 한 팔에 얹고 다른 손 검지로 누르는 자세가 흔할 것이다. 이때는 손가락이 화면 어디든 닿으므로, 거리보다 팔의 피로와 흔들림이 더 문제다. 큰 태블릿일수록 팔 근육 부담이 크다는 보고도 있다 ([Pereira 외 2013](https://pubmed.ncbi.nlm.nih.gov/23531566/)). 걷거나 물건을 든 상태에서는 작은 대상부터 누르기 정확도가 떨어진다. 걸을 때 대상을 키우면 그 손실을 대부분 되찾을 수 있다는 실험 결과가 있다 ([Kane·Wobbrock·Smith 2008](https://faculty.washington.edu/wobbrock/pubs/mobilehci-08.pdf)).

**고칠 방법.**
첫째, **입력 탭에서는 위 띠를 한 줄로 접는다.** 머리줄과 문맥 줄('01-01 · 입력 설정')만 남긴다. '직전 저장' 줄은 위에서 빼고, 입력 칸 아래 또는 오른쪽에 **"최근 저장 3건" 목록**으로 옮긴다. 저장할 때마다 확인 창을 띄우지 말고, 칸 근처에 짧은 알림("저장함: ○○철 3권 · 되돌리기")을 띄운다. 그 기록은 최근 목록 맨 위에 쌓는다. 자주 하는 되돌릴 수 있는 동작에 확인 창을 쓰면 사람들은 읽지 않고 누르게 된다. 그래서 확인 창 대신 되돌리기를 쓰라는 것이 NN/g와 마이크로소프트의 공통된 권고다 ([NN/g 확인 창](https://www.nngroup.com/articles/confirmation-dialog/); [Microsoft 확인 지침](https://learn.microsoft.com/en-ie/Windows/Win32/uxguide/mess-confirm)). 마이크로소프트는 "실수를 알아채지 못하면 되돌리기만으로는 부족하다"고도 지적한다. 최근 목록을 늘 보이게 두는 이유가 그것이다.
둘째, **가로에서도 주 단추를 고정 위치에 둔다.** 자리는 화면 오른쪽 가장자리의 세로 가운데에서 아래쪽 사이다. 모서리는 피한다. 높이는 56~64px(약 13~15mm)로 키운다. Hoober의 관찰에서는 화면 가운데는 7mm, 모서리는 12mm는 되어야 정확히 눌렸다 ([Hoober, UXmatters 2017](https://www.uxmatters.com/mt/archives/2017/07/design-for-fingers-touch-and-people-part-3.php)). 장갑을 끼고 누르는 정확도를 다룬 실험은 거의 없다. 그래서 장갑을 끼거나 서서 쓰는 환경의 주 단추는 그보다 조금 큰 12~15mm로 잡는 편이 안전하다(이 수치는 판단이다).
셋째, **키보드가 열리면 지금 칸과 [저장하고 다음 철]이 든 얇은 막대를 키보드 바로 위에 붙인다.** 앱은 이미 `visualViewport`로 키보드 높이를 재고 있으므로(`23-input.js`) 그 값을 막대 위치에 쓰면 된다.
넷째, **연도와 권 번호 칸은 숫자 키패드(`inputmode="numeric"`)로 연다** — v11에는 이미 35곳에 적용되어 있으니 빠진 칸이 없는지만 확인한다. 손에 든 기기에서 특정 숫자를 넣을 때는 숫자 키패드가 가장 빠르고 정확했다. 한 비교표에서 키패드는 평균 3.41초에 97.5%, 위아래 버튼(스테퍼)은 6.02초에 98.2%였다 ([JMIR Human Factors 2015](https://humanfactors.jmir.org/2015/2/e15), ※2차: 표와 초록의 수치가 서로 다름).
다섯째, **보존기간처럼 선택지가 몇 개뿐인 값은 한 번에 누르는 칩으로 둔다** — 보존기간 칩(`retChips`)은 이미 있다. 다른 짧은 선택지에도 같은 방식을 쓴다. 드롭다운(펼침 목록)이 라디오 단추보다 느리거나 응답 누락이 많았다는 설문 연구가 있다 ([Healey 2007](https://journals.sagepub.com/doi/abs/10.1177/0894439309340751)).
여섯째, **앞 철에서 넘겨받은 값(부서, 서가, 보존기간)은 다른 바탕색으로 표시한다** — 지금도 '유지' 칸은 옅은 청록 바탕과 왼쪽 띠로 표시된다. 이 표시를 모든 넘겨받은 칸에 같은 모양으로 맞춘다. 의료기록의 "복사해 오기" 연구와 패널 설문의 "앞 회차 값 미리 채우기" 연구에서 같은 위험이 나왔다. 넘겨받은 틀린 값이 확인 없이 그대로 굳는다는 것이다 ([복사·붙여넣기 체계적 문헌고찰](https://pmc.ncbi.nlm.nih.gov/articles/PMC5373750), ※2차; [ISER 미리 채우기 연구](https://www.iser.essex.ac.uk/wp-content/uploads/files/working-papers/iser/2004-26.pdf)).

### 3. 화면마다 주 단추가 서로 다툰다 [꼭 고칠 것]

**관찰.** 머리줄 항목 8개가 모두 같은 무게로 보인다. 조사명, 이 기기 칩, [작업 도구], [태블릿·화면 설정], [기본](화면 색), '이 기기에 저장됨 16:07', [작업 파일 저장 안 함 · 바뀐 것 6건]이다. 저장 상태 표시가 두 개라 무엇이 중요한지 헷갈리고, 가끔 쓰는 설정 두 개가 가장 좋은 자리를 차지하고 있다(관찰 3). 즐겨찾기 줄의 [검증 ZIP]·[맞춤]·[갱신]·[마감 점검]은 양식·서가, 임시라벨, 출력, 대장 점검 탭에도 보인다. 그래서 탭마다 주 단추 후보가 여러 개 생긴다. [검증 ZIP]은 작업 현황 탭의 [검증 ZIP 백업]과 겹치고, [작업 파일 저장]도 머리줄과 작업 현황에 두 번 나온다(관찰 4). 작업 현황 맨 위 단추 여섯 개도 같은 무게인데, [작업 파일 저장] 하나만 색이 채워져 있다(관찰 12).

**근거.** 이 점에서는 주요 디자인 시스템의 의견이 모두 같다. **화면이나 패널마다 채운 주 단추는 하나**만 두고, 나머지는 테두리 단추나 글자 단추로 낮춘다. 마이크로소프트 Fluent 2는 "레이아웃마다 주 단추는 하나"라고 한다 ([Fluent 2 Button](https://fluent2.microsoft.design/components/web/react/button/usage), ※2차). IBM Carbon은 동작이 많은 레이아웃에서는 낮은 강조 단추를 쓰라고 하고 ([Carbon Button](https://carbondesignsystem.com/components/button/usage)), SAP Fiori는 강조 단추를 페이지의 단 하나의 주 동작에만 쓴다 ([Fiori Button](https://www.sap.com/design-system/fiori-design-web/v1-154/ui-elements/button/usage)). GOV.UK도 같은 원칙이다 ([GOV.UK Button](https://design-system.service.gov.uk/components/button/)). 애플은 주 동작을 도구 막대 오른쪽 끝에 하나만 두고, 저장·완료 같은 중요한 동작은 따로 눈에 띄는 구역에 묶으라고 한다 ([Apple HIG 도구 막대](https://developer.apple.com/design/human-interface-guidelines/toolbars)). 현장 서비스 앱(마이크로소프트 Dynamics, ServiceNow)은 "이 기기에 저장됨/아직 동기화 안 됨" 상태를 늘 한 자리에 보여 준다 ([Dynamics 365 오프라인](https://learn.microsoft.com/en-us/dynamics365/field-service/mobile-power-app-system-offline); [ServiceNow FSM](https://www.servicenow.com/docs/r/field-service-management/mobile-experience-fsm.html)).

**고칠 방법.**
첫째, **저장 상태를 머리줄 오른쪽 칩 하나로 합친다.** 예: "16:07 이 기기에 저장 · 작업 파일에 안 넣은 변경 6건". 변경이 있을 때만 이 칩을 진한 색으로 바꾸고, 누르면 작업 파일 저장이 실행되게 한다. 머리줄 오른쪽 끝의 주 동작은 이것 하나다.
둘째, **[태블릿·화면 설정]과 [기본](화면 색)은 [작업 도구] 옆 '⋯' 메뉴 하나로 접는다.** 머리줄은 조사명, 모드 칩, 저장 칩, [작업 도구], ⋯ 다섯 개로 줄어든다.
셋째, **즐겨찾기 줄은 시작 탭과 작업 현황 탭에만 둔다.** 다른 탭에서는 그 자리를 앞서 말한 문맥 줄이 쓴다.
넷째, **같은 기능은 입구를 하나로 정한다.** 검증 ZIP은 작업 현황(또는 마감 점검) 한 곳에만 두고, 작업 파일 저장은 머리줄 저장 칩 한 곳에만 둔다.
다섯째, **작업 현황 상단 단추 여섯 개는 두 묶음으로 나눈다.** [현황 갱신]·[관리자 보고서]가 한 묶음, [파일 병합]·[검증 ZIP 백업]·[이력]이 다른 묶음이다. 모두 테두리 단추로 맞춘다. 그 화면의 채운 단추는 저장 칩이 대신한다.

### 4. 입력 화면 한가운데 노랑과 진초록이 맞붙어 있다 [꼭 고칠 것]

**관찰.** 임시번호 칸(A-0061)이 진한 노랑의 큰 덩어리이고, 그 바로 옆에 진초록 [저장하고 다음 철]이 붙어 있다. v11에서 고치려 했던 '초록+노랑' 조합이 입력 화면 한가운데에 그대로 남은 것이다(관찰 9). 노랑을 라벨 종이 색으로 쓰는 의미 자체는 맞다. 문제는 면적이다.

**근거.** 색 조화 실험에서는 색상 차이가 클수록 조화 점수가 떨어졌다. 보색처럼 강하게 대비되는 두 색은 선호도도 조화도 높지 않았다. 조화와 선호를 끌어올린 것은 밝기 차이였다 ([Schloss & Palmer 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3037488); [Ou & Luo 2006](https://zendy.io/title/10.1002/col.20208)). 색이 많이 섞일수록 화면이 어수선하게 느껴진다는 측정 연구도 있다 ([Rosenholtz 외 2007](https://pubmed.ncbi.nlm.nih.gov/18217832)). 더 중요한 것은 주의를 끄는 힘이다. 채도 높은 노랑 큰 덩어리는 주 단추보다 먼저 눈에 들어온다. 이는 앞 절의 "주 단추 하나" 원칙과 부딪힌다. 대비 수치도 따져 봤다. 노랑(`--lab` #FFD84A)은 흰 바탕과의 대비가 **1.38:1**뿐이라서 노랑 면만으로는 경계도 글자도 구분되지 않는다. 반면 노랑 위의 거의 검은 글자(#111)는 13.6:1, 진한 청록(#0B3A36) 위의 노랑은 9.1:1로 잘 읽힌다(직접 계산).

**고칠 방법.** 노랑은 "라벨 종이" 하나의 의미로만 쓰고, 면적은 칩 크기로 줄인다. 임시번호 칸은 흰 바탕 칸으로 바꾸고 왼쪽에 6~8px 노란 띠나 작은 노란 라벨 모양 칩(검은 글자)을 붙인다. 목록 정리 표의 노란 번호 칩(관찰 17)과 같은 모양이면 앱 전체에서 "노란 칩 = 라벨 번호"로 통한다. 주 단추는 지금의 진한 청록·초록 계열을 유지한다. 민트(`--sel15`)는 "지금 고른 것" 표시에만 쓴다. 이렇게 하면 노랑은 라벨, 민트는 선택, 진한 청록은 주 동작으로 색마다 뜻이 하나씩 정해진다.

## 고치면 좋은 것: 탐색 모양, 글자, 표, 넓은 면

### 5. 세로 탭 줄이 가로 레일과 다르게 생겼고, 세 탭은 꺼진 것처럼 보인다 [고치면 좋은 것]

**관찰.** 세로 탭 줄의 10개 항목에는 글자만 있고 아이콘이 없다. 가로 레일에는 아이콘과 글자가 다 있다. 그래서 같은 앱인데도 방향을 돌리면 탐색 모양이 달라진다. 구분선 뒤 세 탭(대장 점검·서가 이동·서가 도면)은 옅은 회색이라 '못 쓰는 탭'처럼 보인다(관찰 7).

**근거.** 애플은 "내용이 없더라도 탭 단추를 끄거나 숨기지 말라. 앱이 불안정하고 예측 불가능해 보인다"고 한다 ([Apple HIG 탭 바](https://developer.apple.com/design/human-interface-guidelines/tab-bars)). GOV.UK도 꺼진 것처럼 보이는 단추는 대비가 낮고 사용자를 헷갈리게 하니 피하라고 한다 ([GOV.UK Button](https://design-system.service.gov.uk/components/button/)). 항목 수 10개 자체는 문제가 아니다. Larson·Czerwinski 실험에서는 한 화면에 보이는 링크가 8개일 때 가장 느리고 가장 많이 헤맸고, 16~32개일 때가 더 나았다. 이 실험의 결론은 개수보다 이름(라벨)이 명확한지가 중요하다는 것이다 ([Czerwinski & Larson](https://www.microsoft.com/en-us/research/wp-content/uploads/2002/01/HFandtheWebChapter.pdf)). 다만 머티리얼 레일은 3~7개를 권하고, 애플은 탭 바를 5개 이하로 두고 넘치면 사이드바로 바꾸라고 한다 ([Android 내비게이션 레일](https://developer.android.com/develop/ui/compose/components/navigation-rail); [Apple HIG 탭 바](https://developer.apple.com/design/human-interface-guidelines/tab-bars)). 그러니 10개를 다 보여 주되, 짧은 이름을 붙인 묶음으로 나누는 것이 근거에 맞는 절충이다.

**고칠 방법.** 세로 탭 줄에도 레일과 같은 아이콘을 작게(20px) 넣어 두 방향의 모양을 맞춘다. 회색 처리는 없애고 모든 탭을 같은 색으로 둔다. 구분선 자리에는 짧은 묶음 이름을 단다. 예를 들면 '작업'(시작·입력·대장 점검·목록 정리·서가 이동), '준비'(양식·서가·임시라벨·서가 도면), '결과'(출력·작업 현황)다. 레일도 같은 묶음 이름을 쓴다. 지금 조사 방식에서 쓰지 않는 탭은 들어갔을 때 대장 점검처럼 "이 조사에서는 쓰지 않음, 쓰려면 …" 빈 상태 화면으로 설명한다. 현장 모드의 탭은 관리 모드에서도 **같은 순서, 같은 자리**에 두고, 관리 모드는 항목을 덧붙이기만 한다. 위치가 바뀌는 메뉴는 사용자를 헷갈리게 한다는 결과가 있기 때문이다 ([Gajos 외 2006](https://kgajos.seas.harvard.edu/papers/kgajos-avi06.pdf)).

### 6. 레일 글자 11px은 약 2.6mm다 [고치면 좋은 것]

**관찰.** 레일 글자는 11px로, 이 기기에서 약 2.6mm다. 누름 높이 48px는 충족한다(관찰 8).

**근거.** 한글 화면 가독성 연구들에서 가장 일관된 요인은 **글자 크기**였다. 자간과 행간은 효과가 없거나 엇갈렸고, 65세 이상 24명을 대상으로 한 연구에서도 마찬가지였다 ([정 2016](https://koreascience.kr/article/JAKO201606776007417.pdf); [김·지](https://koreascience.kr/article/CFKO200625752347313.pdf)). KRDS의 글자 크기는 본문 17px, 작은 본문 15px, 캡션 13px로 알려져 있지만, 비공식 정리 자료로만 확인했다 ([oppadu KRDS 정리](https://www.oppadu.com/tools/design-systems-site/brand/krds.html), ※2차: 비공식).

**고칠 방법.** 레일 글자를 13px로 올리고, 할 수 있으면 14px까지 올린다. 굵기는 선택된 항목만 600으로 한다. 레일 폭이 모자라면 이름을 줄여서 맞춘다(예: '양식·서가'를 '양식'으로). 화면 전체 기준은 본문 16~17px, 줄 간격 1.5, 보조 정보 최소 13px으로 잡는다. 화면 설정에 '글자 한 단계 크게'를 두면 나이 든 작업자에게 줄 간격을 넓히는 것보다 효과가 크다.

### 7. 28열 양식 미리보기 표는 머리글이 세로로 한 글자씩 선다 [고치면 좋은 것]

**관찰.** 양식·서가 탭의 미리보기 표는 28열을 좁은 폭에 다 넣었다. 그래서 머리글이 세로로 한 글자씩 늘어서 가로·세로 모두에서 읽기 어렵다(관찰 11).

**근거.** NN/g는 비교하며 읽는 표에서 머리글 행과 첫 열을 고정하라고 한다 ([NN/g 데이터 표](https://nngroup.com/articles/data-tables)). 철 번호나 상자 번호처럼 계산에 쓰지 않는 번호는 왼쪽 정렬, 수량은 오른쪽 정렬이 원칙이다 ([Adobe Spectrum 표](https://spectrum.adobe.com/page/table); [EU 데이터 시각화 안내](https://data.europa.eu/apps/data-visualisation-guide/table-design-scannability)). SAP는 표를 촘촘하게 만들수록 읽기 어려워지니 기본 밀도를 쓰고 사용자가 고르게 하라고 한다 ([SAP 표 사용법](https://www.sap.com/design-system/btp/layouts/layouts-pre-horizon-c1783/table-1/usage)).

**고칠 방법.** 열마다 최소 폭(머리글이 한 줄로 들어가는 폭, 대략 64~120px)을 주고 표를 가로로 스크롤하게 한다. 첫 열(번호)과 머리글 행은 고정한다. 그리고 '자주 보는 열 8개 / 전체 28열' 전환을 둔다. 미리보기의 목적은 "양식이 어떻게 생겼는지"를 확인하는 것이므로, 28열을 한 화면에 억지로 넣는 것보다 낫다. 번호 열은 `font-variant-numeric: tabular-nums`(숫자 폭을 같게 맞추는 설정)로 맞춘다.

### 8. 서가 도면이 작업 영역의 30%만 쓴다 [고치면 좋은 것]

**관찰.** 도면이 가로 폭의 약 30%로 작게 그려지고, 도구 줄이 위·아래 두 줄로 나뉘어 있다(관찰 15).

**근거.** 머티리얼의 "보조 칸" 배치는 넓은 창에서 주 내용에 **70%**, 도구·설정 칸에 **30%**를 주라고 한다. 쓰임새의 예로 "팔레트와 설정이 있는 편집 도구"를 든다 ([Android 대표 레이아웃](https://developer.android.com/guide/topics/large-screens/large-screen-canonical-layouts)). 지금 서가 도면은 그 비율이 거꾸로다.

**고칠 방법.** 도면이 남는 폭을 다 쓰게 한다. 가로에서는 레일을 뺀 폭의 약 70%다. 도구는 오른쪽 30% 칸(서가 정보, 선택한 서가의 철 목록)과 도면 위 한 줄로 모은다. 확대·축소·맞춤은 도면 위에 겹쳐 띄우되, 반투명이 아닌 불투명한 작은 단추 묶음으로 둔다(다듬기 10 참고).

### 9. 현장 메뉴가 아래에서 잘린다 [고치면 좋은 것]

**관찰.** 현장 메뉴 창은 길어서 아래가 잘리고 스크롤해야 한다. 지금 탭(입력)만 채워 표시된다(관찰 14).

**근거와 고칠 방법.** 애플은 숨은 항목("더 보기")은 사람들이 찾기도 알아채기도 어렵다고 한다 ([Apple HIG 탭 바](https://developer.apple.com/design/human-interface-guidelines/tab-bars)). NN/g의 숨은 메뉴 연구도 메뉴를 숨기면 발견율이 크게 떨어지고, 그 손해가 넓은 화면에서 더 크다고 보고한다 ([NN/g 햄버거 메뉴](https://www.nngroup.com/articles/hamburger-menus/), ※2차: 원문 미확인, 다른 요약과 수치가 다름). 가로(610px 높이)에서는 2열을 3열로 늘리고, 작업 도구 묶음은 기본으로 접어 둔다. 그러면 즐겨찾기와 전체 메뉴가 스크롤 없이 한 화면에 들어온다. [닫기]는 창 위쪽에 고정한다.

## 다듬기: 첫 화면, 카테고리 색, 상태 표시, 유행

**10. 시작 탭의 빈 공간(관찰 13) [다듬기].** '오늘 할 일' 카드 하나로 첫 화면의 할 일을 분명히 한 것은 좋다. 다만 '태블릿·빠른 작업' 단추 다섯 개가 넓은 칸에 옅게 흩어져 있다. 이 다섯 개를 '오늘 할 일' 카드 바로 아래 한 줄로 모으고, 남는 오른쪽 칸에는 작업 현황의 큰 숫자 네 개를 작게 보여 준다. 대시보드는 "일에 필요한 가장 중요한 정보를 한 화면에" 담아야 한다는 퓨(Few)의 정의에 맞추는 것이다 ([Few, Why Most Dashboards Fail](https://blogs.ischool.berkeley.edu/i247s13/files/2013/02/WhyMostDashboardsFail.pdf)).

**11. 카테고리 아이콘 타일 7색 [다듬기].** 7색은 빠르고 정확하게 찾을 수 있는 색 수의 상한(5~7색)에 딱 걸려 있다 ([Healey 1996](https://www.cs.ubc.ca/tr/1996/tr-96-10), ※2차; [UW 색 강의](https://courses.cs.washington.edu/courses/cse512/16sp/lectures/CSE512-Color.pdf)). 그러니 8번째 색은 만들지 말고, 새 카테고리는 기존 색에 다른 아이콘을 붙인다. 한국 남성의 색각이상 비율은 연구에 따라 약 3.5~6.6%다 ([JKMS 1989](https://synapse.koreamed.org/articles/1023833); [경기도 2011](https://koreascience.kr/article/JAKO201117760832239.page?lang=ko)). 남자 작업자 20명이면 한 명은 있다고 보는 것이 맞다. 타일은 지금처럼 색, 아이콘, 글자를 늘 함께 쓰고, 색약 시뮬레이터로 빨강·초록·갈색 타일을 확인한다. 초록 타일이 청록 레일 위에서 묻히지 않는지도 함께 본다.

**12. 선택 표시와 두 청록 [다듬기].** 레일 선택은 민트 표시로 잘 구분된다. 다만 #0B3A36과 #0F5552 두 청록 사이의 대비는 **1.46:1**이다. 이 두 색의 차이만으로는 경계나 상태를 나타낼 수 없다(WCAG 1.4.11은 3:1을 요구한다. 직접 계산). 앞으로 다른 곳에서 선택 상태를 만들 때도 민트 막대나 굵기 변화를 함께 쓴다. 오류나 완료 같은 상태도 색만 쓰지 말고 아이콘이나 글자를 덧붙인다.

**13. 유행 따라가지 않기 [다듬기].** 2025~26년 유행 중에는 반투명 유리 효과(애플 Liquid Glass)가 가독성 문제를 가장 많이 일으켰다. NN/g 전문가 검토는 반투명 조작부가 배경 위에서 잘 안 보이고, 계속 움직이는 조작부가 주의를 흩뜨린다고 지적했다 ([NN/g Liquid Glass](https://www.nngroup.com/articles/liquid-glass/)). 애플도 결국 iOS 27에서 투명도 조절 막대를 추가했다 ([MacRumors 2026](https://www.macrumors.com/2026/06/10/how-liquid-glass-is-changing-in-ios-27/)). 형광등이 켜진 어두운 서고에서는 화면 반사가 이미 가독성을 깎는다 ([J Digit Imaging 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3903962)). Shelf44는 지금처럼 불투명한 면, 움직이지 않는 조작부, 높은 대비를 유지한다. 구글의 Expressive 스타일에서 가져올 만한 것은 "주 단추를 더 크고 또렷하게"라는 한 가지 정도다 ([Google Design](https://design.google/library/expressive-material-design-google-research), ※2차). 카드 안에 카드를 넣거나, 테두리·그림자·채움을 한 묶음에 모두 쓰는 것은 피한다. 묶음은 여백으로 먼저 만들고, 필요하면 옅은 채움 하나만 더한다 ([Palmer 1992](https://pubmed.ncbi.nlm.nih.gov/1516361/)).

## 고칠 순서: 사흘 일, 한 주 일, 그리고 기기 검증

아래 표는 위 내용을 작업 순서대로 정리한 것이다. 1단계는 대부분 CSS와 배치만 옮기는 일이라 서로 영향이 적다. 1단계에서 위 띠가 줄면 2단계의 입력 화면 개선 효과가 더 커진다.

| 순서 | 고칠 것 | 관찰 | 심각도 | 핵심 근거 |
|---|---|---|---|---|
| 1-1 | '관리 모드' 띠 없애고 모드 칩을 레일 위(가로)·머리줄(세로)로 | 1, 2 | 꼭 | Apple 도구 막대 3묶음, Cooper 주권형 앱 |
| 1-2 | 서가 줄을 문맥 줄로 바꾸고 서가 관련 4개 탭에만, 띠 순서 고정 | 5, 6 | 꼭 | Apple "위치를 잊지 않게" |
| 1-3 | 머리줄 8개를 5개로, 저장 상태 칩 하나로, 설정은 '⋯' | 3 | 꼭 | Fluent·Carbon·Fiori·GOV.UK 주 단추 하나, 현장 앱 저장 상태 |
| 1-4 | 즐겨찾기 줄은 시작·현황에만, 검증 ZIP·작업 파일 저장 입구 하나로 | 4, 12 | 꼭 | 같음 |
| 1-5 | 임시번호 노랑 면을 흰 칸+노란 칩으로 | 9 | 꼭 | 색 조화, 노랑/흰 1.38:1 |
| 2-1 | 입력 탭 띠 한 줄, '직전 저장'을 최근 저장 목록으로, 저장 알림+되돌리기 | 1 | 꼭 | 키보드 가림(추정), NN/g·MS 확인 창 대신 되돌리기 |
| 2-2 | 가로 주 단추를 오른쪽 가장자리 중간~아래 고정 56~64px, 키보드 위 막대 | 10 | 꼭 | 손 위치(※2차), 보행·장갑 시 큰 대상 |
| 2-3 | 숫자 칸 숫자 키패드, 보존기간 칩, 넘겨받은 값 표시 | — | 고치면 좋음 | JMIR 2015(※2차), Healey 2007, 복사해 오기 연구 |
| 2-4 | 세로 탭 줄 아이콘, 회색 없애기, 묶음 이름 | 7 | 고치면 좋음 | Apple 탭 끄지 말 것, Larson 라벨 |
| 2-5 | 레일 글자 13~14px | 8 | 고치면 좋음 | 한글 가독성은 크기 |
| 2-6 | 28열 표 고정 열·가로 스크롤·열 묶음 | 11 | 고치면 좋음 | NN/g 표, SAP 밀도 |
| 2-7 | 서가 도면 70/30 | 15 | 고치면 좋음 | 머티리얼 보조 칸 |
| 2-8 | 현장 메뉴 3열, 작업 도구 접기 | 14 | 고치면 좋음 | Apple 넘침 탭, NN/g 숨은 메뉴(※2차) |
| 3 | 시작 탭 정리, 7색 색약 점검, 선택 표시, 불투명 유지 | 12, 13, 17 | 다듬기 | Few, Healey, WCAG 1.4.11 |

고친 뒤에는 기기에서 세 가지를 확인한다. 첫째, **실측.** 탭 S7+ 크롬에서 가로·세로 키보드 높이를 재고, 100px 상자를 자로 재서 환산값(1px ≈ 0.24mm)을 확인한다. 실제로 쓰는 장갑을 끼고 48px와 64px 단추를 각각 50번씩 눌러 실수 횟수를 센다. 둘째, **전문가 검토.** 평가자 3~5명이 따로따로 닐슨 10원칙에 KRDS와 터치 점검 항목을 더해 검토한다. 그다음 심각도를 0~4로 각자 매기고 합친다. 평가자 한 명은 문제의 약 35%, 다섯 명은 약 75%를 찾는다는 수치가 있다(강의 자료 수치라 ※2차) ([Nielsen & Molich 1990](https://blogs.fu-berlin.de/hci2023/files/2023/06/Nielsen-and-Molich-1990-Heuristic-evaluation-of-user-interfaces.pdf); [Cornell 강의 자료](https://kharms.infosci.cornell.edu/downloads/cse-556a/10-heuristic-evaluation.pdf)). 핵심 작업 세 가지(새 철 입력, 대장 점검 '있음', 서가 이동)는 인지적 시찰로 따라가 본다. 인지적 시찰은 각 단계마다 네 가지를 묻는 방법이다. "맞는 동작을 하려 할까, 그 단추를 알아챌까, 그것이 원하는 결과와 연결된다고 볼까, 눌러서 진행된 게 보일까" ([Wharton 외 1994](https://course.khoury.northeastern.edu/is4300sp13/ssl/articles/p381-wharton.pdf)). 셋째, **사용자 측정.** 현장 작업자 5명에게 하루를 쓰게 한 뒤 SUS(표준 사용성 설문, 평균 68점) 또는 짧은 UMUX-Lite로 점수를 받는다 ([MeasuringU](https://measuringu.com/grading-scales-for-the-ux-lite)). 고치기 전후의 한 철당 입력 시간을 KLM(동작 단위 시간 추정법)으로 계산해 비교할 수도 있다. 다만 KLM은 키보드·마우스용으로 만든 방법이라 터치에는 근사치일 뿐이다 ([KLM](https://en.wikipedia.org/wiki/Keystroke-level_model)).

## 근거가 약한 부분

**태블릿 자세와 손 위치 수치는 대부분 원문을 열지 못했다.** Hoober의 "세 번 중 두 번은 내려놓고 쓴다"와 "엄지는 가운데~위 1/3", Odell의 "가운데는 엄지가 닿지 않는다", BiTouch의 "엄지가 더 피곤하다"는 모두 2차 요약이다. 게다가 조사된 기기는 대부분 10인치 안팎이고 앉은 자세였다. 12.4인치를 서서, 한 팔에 얹고 쓰는 경우를 다룬 연구는 찾지 못했다. 걸을 때 정확도가 떨어진다는 연구(Kane, Bergstrom-Lehtovirta)와 물건을 들었을 때의 연구(Ng)도 모두 휴대폰 실험이다. **면장갑**을 끼고 정전식 화면을 누르는 정확도를 잰 연구도 없다. 그래서 2-2의 단추 위치와 크기는 원리에서 끌어낸 판단이므로, 기기와 실제 장갑으로 시험해서 확정해야 한다.

**키보드가 가리는 높이는 추정이다.** 이번 조사에서 탭 S7+ 크롬의 삼성 키보드 높이를 잰 자료는 찾지 못했다. "남는 높이 300px 남짓"은 비율로 어림한 값이다. 다만 제목 칸이 화면 85% 지점에 있다는 것은 실제 관찰이므로, 가려진다는 결론 자체는 흔들리지 않는다.

**디자인 시스템 일부는 검색 발췌로만 확인했다.** KRDS 공식 페이지(버튼 44px), 비공식 정리(버튼 높이 48px, 본문 17px), 삼성 One UI 큰 화면 지침, Fluent 2, SAP Fiori 일부, NN/g 숨은 메뉴 연구가 그렇다. NN/g 숨은 메뉴 연구는 요약마다 수치가 다르다("발견율이 거의 절반" 대 "20% 감소"). 그래서 이 보고서에서는 방향만 인용하고 숫자는 쓰지 않았다.

**양식 연구는 대부분 데스크톱에서 처음 쓰는 사람을 대상으로 했다.** 라벨 위치(Penzo, Seckler), 입력 검사 시점(Wroblewski 22명), 오류 표시(Bargas-Avila)가 그렇다. 하루 수백 건을 입력하는 숙련자에게 그대로 들어맞는지는 모른다. 디자이너 원칙(Refactoring UI, Laws of UX, Norman, Raskin, Shneiderman 8원칙)도 이번에는 원문 확인을 하지 못해 본문 근거로 쓰지 않았다.

**반대 의견도 있다.** 큰 태블릿 가로 화면은 위쪽 1/3이 엄지에 편하다는 관찰(※2차)에 따르면, 지금 가로 주 단추 위치가 꼭 나쁘다고 볼 수는 없다. 그래도 오른쪽 가장자리로 옮기기를 권하는 이유는 두 가지다. 첫째, 지금 단추는 가장자리가 아니라 화면 가운데 쪽 번호 칸 옆에 있다. 둘째, 세로 화면과 같은 "늘 같은 자리" 규칙을 지키기 위해서다. 기기 시험에서 다른 결과가 나오면 그 결과를 따른다.

## 결론

이번 검토로 문제를 보는 틀이 달라졌다. Shelf44 태블릿 화면의 약점은 기능 수가 아니다. **"늘 보이는 것"을 너무 너그럽게 허락한 것**이 약점이다. 모드, 서가, 즐겨찾기, 저장 상태는 하나하나 보면 모두 쓸모 있다. 그러나 그것들이 모든 탭에서 고정 띠를 한 줄씩 차지하면서, 정작 작업하는 칸이 610px 화면의 아래쪽 3분의 2로 밀려났다. 그래서 앞으로 새 기능을 넣을 때는 규칙 하나를 지키기를 권한다. 고정 띠는 머리줄과 문맥 줄 두 줄까지만 두고, 그 탭에서 쓰지 않는 정보는 그 탭에 보이지 않게 한다. 이 규칙 하나가 공간, 주 단추 경쟁, 띠 순서 문제를 함께 막는다.

두 번째 결론은 이것이다. 태블릿 디자인의 남은 불확실성은 책을 더 읽어서는 풀리지 않는다. 12.4인치를 서서 들고, 장갑을 끼고, 키보드를 연 상태를 직접 잰 연구가 없기 때문이다. 1단계 정리가 끝나면 서고에서 작업자 다섯 명과 장갑 한 켤레, 자 하나로 반나절만 재 보면 된다. 그것이 이 보고서의 어떤 인용보다 강한 근거가 된다.

## 출처

1. NN/g, Severity Ratings for Usability Problems — https://www.nngroup.com/papers/heuristic/severityrating.html
2. Android Developers, Build adaptive navigation — https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation
3. Android Developers, Navigation rail — https://developer.android.com/develop/ui/compose/components/navigation-rail
4. Android Developers, Large-screen canonical layouts — https://developer.android.com/guide/topics/large-screens/large-screen-canonical-layouts
5. Android Developers Blog, Reach your users on large screens (2022-11) — https://android-developers.googleblog.com/2022/11/reach-your-users-on-large-screens.html
6. Apple HIG, Tab bars — https://developer.apple.com/design/human-interface-guidelines/tab-bars
7. Apple HIG, Sidebars — https://developer.apple.com/design/human-interface-guidelines/sidebars
8. Apple HIG, Toolbars — https://developer.apple.com/design/human-interface-guidelines/toolbars
9. Samsung One UI, Basic layout — https://developer.samsung.com/one-ui/layout/basic.html
10. KRDS, 버튼(※2차: 검색 발췌) — https://www.krds.go.kr/html/site/component/component_05_02.html
11. oppadu, KRDS 정리(비공식, ※2차) — https://www.oppadu.com/tools/design-systems-site/brand/krds.html
12. Parhi, Karlson & Bederson 2006, Target size study for one-handed thumb use — https://www.microsoft.com/en-us/research/?p=155150
13. Hoober, Design for Fingers, Touch, and People, Part 3 (UXmatters 2017) — https://www.uxmatters.com/mt/archives/2017/07/design-for-fingers-touch-and-people-part-3.php
14. Hoober, tablet zones (A List Apart, ※2차) — https://alistapart.com/1-9-tablet-zones-jpg/
15. Odell & Chandrasekaran 2012, Enabling comfortable thumb interaction in tablet computers (※2차) — https://www.bohrium.com/paper-details/enabling-comfortable-thumb-interaction-in-tablet-computers-a-windows-8-case-study/813271262854905856-19959
16. Pereira, Rempel 외 2013, 태블릿 들기와 어깨·손 부하 — https://pubmed.ncbi.nlm.nih.gov/23531566/
17. Kane, Wobbrock & Smith 2008, Getting off the treadmill — https://faculty.washington.edu/wobbrock/pubs/mobilehci-08.pdf
18. NIU, prolonged tablet typing and shoulder problems — https://newsroom.niu.edu/niu-researcher-prolonged-tablet-typing-may-lead-to-shoulder-problems/
19. Werth & Babski-Reeves, Applied Ergonomics — https://www.cavs.msstate.edu/publications/docs/2014/11/11580werth_and_babski-reeves_applied_ergo.pdf
20. JMIR Human Factors 2015, 휴대 기기 숫자 입력 방식 6종 비교(※2차) — https://humanfactors.jmir.org/2015/2/e15
21. Healey 2007, drop-down vs radio buttons (Social Science Computer Review) — https://journals.sagepub.com/doi/abs/10.1177/0894439309340751
22. 의료기록 복사·붙여넣기 체계적 문헌고찰(※2차) — https://pmc.ncbi.nlm.nih.gov/articles/PMC5373750
23. ISER Working Paper 2004-26, Dependent interviewing — https://www.iser.essex.ac.uk/wp-content/uploads/files/working-papers/iser/2004-26.pdf
24. NN/g, Confirmation Dialogs — https://www.nngroup.com/articles/confirmation-dialog/
25. Microsoft, Confirmations (Windows UX guide) — https://learn.microsoft.com/en-ie/Windows/Win32/uxguide/mess-confirm
26. Microsoft Fluent 2, Button usage(※2차) — https://fluent2.microsoft.design/components/web/react/button/usage
27. IBM Carbon, Button usage — https://carbondesignsystem.com/components/button/usage
28. SAP Fiori Web, Button usage v1.154 — https://www.sap.com/design-system/fiori-design-web/v1-154/ui-elements/button/usage
29. GOV.UK Design System, Button — https://design-system.service.gov.uk/components/button/
30. Microsoft Dynamics 365 Field Service, Work offline — https://learn.microsoft.com/en-us/dynamics365/field-service/mobile-power-app-system-offline
31. ServiceNow, FSM mobile experience — https://www.servicenow.com/docs/r/field-service-management/mobile-experience-fsm.html
32. Shneiderman 2003, Multi-layer interface design — https://lccd.umiacs.umd.edu/node/17331
33. Findlater & McGrenere 2004, static vs adaptive vs adaptable menus(※2차: 초록) — https://www.cs.ubc.ca/labs/edapt/papers/findlater2004.pdf
34. Gajos 외 2006, adaptive interfaces (AVI) — https://kgajos.seas.harvard.edu/papers/kgajos-avi06.pdf
35. Czerwinski & Larson, Cognition and the Web — https://www.microsoft.com/en-us/research/wp-content/uploads/2002/01/HFandtheWebChapter.pdf
36. NN/g, Hamburger menus and hidden navigation(※2차) — https://www.nngroup.com/articles/hamburger-menus/
37. Application posture (Cooper) — https://Www.Wikipedia.org/wiki/Application_posture
38. Tidwell, Sovereign Posture — https://www.mit.edu/%7Ejtidwell/language/sovereign_posture.html
39. Schloss & Palmer 2011, Aesthetic response to color combinations — https://pmc.ncbi.nlm.nih.gov/articles/PMC3037488
40. Ou & Luo 2006, two-colour harmony model — https://zendy.io/title/10.1002/col.20208
41. Rosenholtz, Li & Nakano 2007, Measuring visual clutter — https://pubmed.ncbi.nlm.nih.gov/18217832
42. Palmer 1992, Common region — https://pubmed.ncbi.nlm.nih.gov/1516361/
43. Piepenbrock 외 2013, 정극성(어두운 글자/밝은 바탕) 이점 — https://docserv.uni-duesseldorf.de/servlets/DerivateServlet/Derivate-31413
44. J Digit Imaging 2013, 주변 밝기와 휴대 기기 화면 — https://pmc.ncbi.nlm.nih.gov/articles/PMC3903962
45. 정 2016, 고령자 스마트폰 한글 가독성 — https://koreascience.kr/article/JAKO201606776007417.pdf
46. 김·지, 작은 화면의 한글 크기·자간 — https://koreascience.kr/article/CFKO200625752347313.pdf
47. Healey 1996, Choosing effective colours(※2차) — https://www.cs.ubc.ca/tr/1996/tr-96-10
48. UW CSE512, Color lecture — https://courses.cs.washington.edu/courses/cse512/16sp/lectures/CSE512-Color.pdf
49. J Korean Med Sci 1989, 한국인 색각이상 — https://synapse.koreamed.org/articles/1023833
50. 경기도 2011 색각이상 조사 — https://koreascience.kr/article/JAKO201117760832239.page?lang=ko
51. NN/g, Data tables — https://nngroup.com/articles/data-tables
52. Adobe Spectrum, Table — https://spectrum.adobe.com/page/table
53. EU Data Visualisation Guide, table scannability — https://data.europa.eu/apps/data-visualisation-guide/table-design-scannability
54. SAP design system, Table usage — https://www.sap.com/design-system/btp/layouts/layouts-pre-horizon-c1783/table-1/usage
55. Few, Why Most Dashboards Fail — https://blogs.ischool.berkeley.edu/i247s13/files/2013/02/WhyMostDashboardsFail.pdf
56. NN/g, Liquid Glass Is Cracked (2025-10) — https://www.nngroup.com/articles/liquid-glass/
57. MacRumors, Liquid Glass in iOS 27 (2026-06) — https://www.macrumors.com/2026/06/10/how-liquid-glass-is-changing-in-ios-27/
58. Google Design, Expressive Material research(※2차) — https://design.google/library/expressive-material-design-google-research
59. Nielsen & Molich 1990, Heuristic evaluation — https://blogs.fu-berlin.de/hci2023/files/2023/06/Nielsen-and-Molich-1990-Heuristic-evaluation-of-user-interfaces.pdf
60. Cornell 강의 자료, heuristic evaluation(평가자 수, ※2차) — https://kharms.infosci.cornell.edu/downloads/cse-556a/10-heuristic-evaluation.pdf
61. Wharton 외 1994, Cognitive walkthrough — https://course.khoury.northeastern.edu/is4300sp13/ssl/articles/p381-wharton.pdf
62. MeasuringU, Grading scales for the UX-Lite — https://measuringu.com/grading-scales-for-the-ux-lite
63. Keystroke-level model — https://en.wikipedia.org/wiki/Keystroke-level_model
