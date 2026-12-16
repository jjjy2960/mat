# Shelf44 테마·색·디자인 레퍼런스 노트

- 작성일: 2026-12-16
- 대상: 서가 조사용 오프라인 단일 HTML 앱(갤럭시 탭 S7+ / 휴대폰 / PC, 크롬)
- 목적: 기본 테마와 전체 디자인을 바꿀 때 바로 쓸 수 있는 수치(hex, 글자 크기, 간격, 모서리, 그림자, 부품 패턴)를 출처와 함께 정리
- 범위: 국내 공공 기록물 앱에 한정하지 않고, 잘 만든 도구형 앱과 디자인 시스템 전반

## 0. 읽기 전에 — 근거 등급 표시

이 세션의 네트워크는 대부분의 문서 사이트를 막고 있었다(m3.material.io, primer.style, carbondesignsystem.com, polaris-react.shopify.com, radix-ui.com, linear.app, design.google, developers.google.com 모두 접속 불가). 그래서 근거를 세 등급으로 나눠 적는다.

| 표시 | 뜻 |
|---|---|
| **[1차·패키지]** | 디자인 시스템이 npm에 공식 배포한 토큰 패키지를 내려받아 값을 직접 읽음. hex는 이 등급만 "공식 값"으로 믿어도 된다 |
| **[1차·문서]** | 공식 문서 본문을 직접 읽음 (developer.android.com 한 곳만 성공) |
| **※2차** | 검색 결과 요약만 확인. 원문 미확인 |
| **※기억** | 이 세션에서 확인하지 못한, 작성자의 사전 지식. 틀릴 수 있으니 결정 근거로 쓰기 전에 확인 필요 |

읽은 패키지 버전: `@radix-ui/colors 3.0.0`, `@primer/primitives 11.10.1`, `@carbon/themes 11.88.0`, `@shopify/polaris-tokens 9.4.2`, `tailwindcss 4.3.5`, `@atlaskit/tokens 20.15.2`.

대비(명암비)는 전부 WCAG 2.x 상대 휘도 공식으로 직접 계산했다. 후보 토큰의 hex 중 Radix 등에서 그대로 가져오지 않은 값은 "자체 조정"이라고 적었다.

**확인하지 못한 것**: Material 3 Expressive 공식 수치, One UI 8 세부 규격, Apple HIG 본문, Linear·Notion·Airtable·Stripe 실제 화면의 색상 값, Fulcrum·ODK Collect·KoboCollect·Sortly의 현재 화면. 이 항목들은 아래에서 ※2차 또는 ※기억으로만 다룬다.

---

## 1. 한눈에 보는 결론

1. **추천 방향은 A안 "차분한 청록 정리"**: 지금 브랜드 청록(`#0F5552`)은 그대로 두고, 헤더를 밝은 면으로 바꾸고, 강조색을 3개(청록·민트·노랑)에서 사실상 1개(청록)+라벨 전용 노랑으로 줄인다.
2. **지금 색은 이미 Radix 척도와 거의 같다.** 현재 헤더색 `#0B3A36`류는 Radix teal 12단계 `#0D3D38`, 민트 `#7EEAD4`는 Radix mint 9단계 `#86EAD4`와 거의 일치한다 [1차·패키지]. 즉 색 자체가 낡은 게 아니라 **쓰는 자리와 개수**가 문제다.
3. **어두운 진한 헤더는 "기본값"에서는 밀려났지만 틀린 것은 아니다.** Material 3은 상단 바를 surface(밝은 면)로 둔다(※2차). 반면 Primer는 지금도 `header-bgColor #25292E`, Polaris는 `bg-inverse #1A1A1A`, Carbon은 `background-inverse #393939` 같은 어두운 띠 토큰을 유지한다 [1차·패키지]. 유지되는 쪽은 모두 **채도 없는 중립 어두운 색**이고, 채도 높은 브랜드색 헤더는 최근 시스템에서 보기 어렵다.
4. **면 구분은 그림자가 아니라 "배경 톤 차이 + 1px 선"으로** 한다. Polaris·Primer·Atlassian의 기본 카드 그림자는 모두 1~3px, 투명도 3~7% 수준으로 거의 안 보인다 [1차·패키지].
5. **한 화면에 채운(filled) 주 버튼은 1개.** Primer·Polaris·Carbon 모두 기본 버튼은 흰 바탕+테두리이고 주 버튼만 색을 채운다 [1차·패키지 토큰 구조].
6. **글자는 시스템 글꼴만.** 탭 S7+ 기준 본문 16px, 표 15px, 보조 13px 이상, 입력칸 높이 48px, 주 버튼 52~56px.

---

## 2. 레퍼런스별 실제 값

### 2.1 중립색·브랜드색·의미색 비교표 (밝은 테마) [1차·패키지]

| 시스템 | 페이지 배경 | 카드/면 | 본문 글자 | 보조 글자 | 기본 선 | 강한 선 | 주 버튼 채움 | 포커스 |
|---|---|---|---|---|---|---|---|---|
| Shopify Polaris | `#F1F1F1` | `#FFFFFF` | `#303030` | `#616161` | `#E3E3E3` | `#8A8A8A` | `#303030` (검정 계열) | `#005BD3` |
| GitHub Primer | `#FFFFFF` (muted `#F6F8FA`) | `#FFFFFF` | `#1F2328` | `#59636E` | `#D1D9E0` | `#818B98` | `#1F883D` (녹색) | 파랑 계열 |
| IBM Carbon (White) | `#FFFFFF` | layer-01 `#F4F4F4`, layer-02 `#FFFFFF` | `#161616` | `#525252` | `#C6C6C6` | `#8D8D8D` | `#0F62FE` | `#0F62FE` |
| Atlassian | `#FFFFFF` (sunken `#F8F8F8`) | `#FFFFFF` | `#292A2E` | `#505258` / `#6B6E76` | `#0B120E` 14% 투명 | `#7D818A` | `#1868DB` | `#4688EC` |
| Radix (slate) | 1단계 `#FCFCFD` | 2단계 `#F9F9FB` | 12단계 `#1C2024` | 11단계 `#60646C` | 6단계 `#D9D9E0` | 8~9단계 `#B9BBC6`/`#8B8D98` | 9단계 | — |
| Tailwind v4 (slate) | 50 `#F8FAFC` / 100 `#F1F5F9` | 흰색 | 900 `#0F172B` | 500~600 `#62748E`/`#45556C` | 200 `#E2E8F0` | 400 `#90A1B9` | — | — |

직접 계산한 대비:
- Polaris 본문 `#303030` / `#F1F1F1` = **11.69**, 보조 `#616161` / 흰색 = **6.19**, 흰 글자 / `#303030` 버튼 = **13.20**
- Primer 본문 / 흰색 = **15.80**, 보조 `#59636E` / 흰색 = **6.11**, `#F6F8FA` 위 = **5.74**, 흰 글자 / 녹색 버튼 = **4.52**
- Carbon 본문 / `#F4F4F4` = **16.45**, 보조 = **7.10**, 흰 글자 / `#0F62FE` = **5.00**
- Atlassian 본문 / 흰색 = **14.34**, 보조 = **7.81**, 흰 글자 / `#1868DB` = **5.20**
- 강한 선(입력칸 테두리용): Primer `#818B98` = **3.45**, Carbon `#8D8D8D` = **3.32**, Atlassian `#7D818A` = **3.90** → 네 시스템 모두 **입력칸 테두리는 3:1 이상**을 맞춘다
- 기본 선(카드 구분용): Primer `#D1D9E0` = **1.43** → 장식 선은 1.4:1 안팎으로 매우 옅다

**읽어낼 점**
- 본문 글자는 순수 검정이 아니라 `#161616`~`#303030`. 대비 11~16:1.
- 보조 글자는 **6:1 이상**이 공통. 4.5:1 턱걸이는 아무도 안 쓴다. 서서 보는 현장 화면이면 이 기준을 그대로 따르는 게 맞다.
- 페이지 배경과 카드의 차이는 아주 작다(약 1.1:1). 구분은 선이 맡는다.

### 2.2 의미색(성공·주의·위험·정보) [1차·패키지]

| 시스템 | 성공 | 주의 | 위험 | 정보 |
|---|---|---|---|---|
| Polaris (채움) | `#047B5D` | `#FFB800` (caution `#FFE600`) | `#C70A24` | `#91D0FF` |
| Polaris (옅은 면 / 그 위 글자) | `#CDFED4` / `#014B40` | `#FFF1E3` / `#5E4200`, caution `#FFF8DB` / `#4F4700` | `#FEE8EB` / `#8E0B21` | `#EAF4FF` / `#003A5A` |
| Primer (채움 / 글자) | `#1F883D` / `#1A7F37` | `#9A6700` / `#9A6700` | `#CF222E` / `#D1242F` | `#0969DA` / `#0969DA` |
| Carbon | `#24A148` | `#F1C21B` | `#DA1E28` | `#0043CE` |
| Atlassian (채움 / 글자) | `#5B7F24` / `#4C6B1F` | `#FBC828` / `#9E4C00` | `#C9372C` / `#AE2E24` | `#1868DB` |
| Radix (9단계 / 11단계 글자) | green `#30A46C` / `#218358` | amber `#FFC53D` / `#AB6400` | red `#E5484D` / `#CE2C31` | blue `#0090FF` / `#0D74CE` |

**읽어낼 점**
- 모든 시스템이 의미색을 **"옅은 면 + 진한 글자"** 쌍으로 쓴다. 진한 채움은 배지·경고 띠 같은 좁은 자리에만.
- 노랑 계열 주의색은 어디서나 **어두운 글자**와 짝을 이룬다(흰 글자 금지). 지금 앱의 노랑 라벨 `#FFD84A` + `#3A2E00`(대비 9.66)은 이 관례에 맞는다.
- 노랑은 흰 바탕 위에서 경계가 안 보인다(`#FFD84A` / 흰색 = 1.38). 노랑 칩에는 테두리를 주거나 진한 글자에 의존해야 한다.

### 2.3 어두운 테마 [1차·패키지]

| 시스템 | 배경 | 면 | 떠 있는 면 | 글자 | 보조 | 선 |
|---|---|---|---|---|---|---|
| Polaris | `#1A1A1A` | `#303030` | — | `#E3E3E3` | `#B5B5B5` | `#4A4A4A` |
| Primer | `#0D1117` (inset `#010409`) | `#151B23` | — | `#F0F6FC` | `#9198A1` | `#3D444D` |
| Carbon (Gray 100) | `#161616` | `#262626` | `#393939` | `#F4F4F4` | `#C6C6C6` | `#525252` |
| Atlassian | `#1F1F21` (sunken `#18191A`) | raised `#242528` | overlay `#2B2C2F` | `#CECFD2` | `#A9ABAF` | 12% 흰색 |
| Radix slateDark | `#111113` | `#18191B` | `#212225` | `#EDEEF0` | `#B0B4BA` | `#363A3F` |

**읽어낼 점**
- 순수 검정 `#000`은 아무도 배경으로 안 쓴다. `#0D~#1F` 범위.
- 어두운 테마에서는 **높이 올라갈수록 밝아진다**(그림자 대신 면 밝기로 층을 표현).
- 글자도 순백이 아니라 `#CECFD2`~`#F4F4F4`.
- 브랜드색은 어두운 테마에서 **더 밝고 덜 진한 단계**로 바꾼다(Primer `#0969DA` → `#4493F8`, Atlassian `#1868DB` → `#669DF1`).

### 2.4 Radix 12단계 척도의 쓰임 (※2차, 일부 확인)

| 단계 | 쓰임 |
|---|---|
| 1 | 앱 배경 |
| 2 | 옅은 배경 |
| 3 | 부품 배경 |
| 4~5 | 부품 hover·선택 배경 (※기억) |
| 6 | 옅은 선 (※기억) |
| 7~8 | 부품 테두리·강한 선 (※기억) |
| 9 | 가장 순도 높은 채움색. 흰 글자를 올리도록 설계 |
| 10 | 채움 hover (※기억) |
| 11 | 낮은 대비 글자 |
| 12 | 높은 대비 글자 |

Radix 문서는 "11·12단계 글자는 같은 척도의 3단계 배경 위에서 4.5:1을 넘는다"고 적는다(※2차, GitHub 이슈 인용). 다만 실제 계산으로는 예외가 있다: amber 11 `#AB6400` / amber 3 `#FFF7C2` = **4.25**, 흰 글자 / teal 9 `#12A594` = **3.07**. → **Radix 값을 그대로 쓰지 말고 쓰는 쌍마다 계산해야 한다.** 아래 후보 토큰에서 의미색을 조금 더 어둡게 조정한 이유다.

현재 앱과 가장 가까운 Radix 척도 [1차·패키지]:
- teal: `#FAFEFD #F3FBF9 #E0F8F3 #CCF3EA #B8EAE0 #A1DED2 #83CDC1 #53B9AB #12A594 #0D9B8A #008573 #0D3D38`
- sage(청록 기운의 회색): `#FBFDFC #F7F9F8 #EEF1F0 #E6E9E8 #DFE2E0 #D7DAD9 #CBCFCD #B8BCBA #868E8B #7C8481 #5F6563 #1A211E`
- mint: … 9단계 `#86EAD4`, 11단계 `#027864`, 12단계 `#16433C`
- 어두운 쪽 tealDark: `#0D1514 #111C1B #0D2D2A #023B37 #084843 #145750 #1C6961 #207E73 #12A594 #0EB39E #0BD8B6 #ADF0DD`

### 2.5 크기·모서리·그림자·간격 [1차·패키지]

| 항목 | Polaris | Primer |
|---|---|---|
| 모서리 | 2 / 4 / 6 / 8 / 12 / 16 / 20px | 3 / **6(기본)** / 12px |
| 간격 척도 | 1·2·4·6·8·12·16·20·24·32·40·48px | (4px 기반) |
| 글자 크기 | 11 / 12 / 13 / 14 / 16 / 18 / 20 / 22 / 24 / 30px | — |
| 조작부 높이 | — | 28 / **32** / 40 / 48px |
| 터치 최소 영역 | — | 손가락(coarse) **44px**, 마우스 16px |
| 쌓인 조작부 간격 | — | 손가락일 때 12~16px |
| 카드 그림자 | `0 1px 0 rgba(26,26,26,.07)` | `0 1px 1px #1F23280A, 0 1px 2px #1F232808` |
| 떠 있는 면 그림자 | `0 4px 6px -2px rgba(26,26,26,.20)` | `0 0 0 1px #D1D9E040, 0 6px 12px -3px #25292E0A, 0 6px 18px #25292E1F` |
| 글꼴 | Inter → 시스템 | Mona Sans → 시스템 |

Atlassian 기본 카드 그림자: `0 1px 1px #1E1F21 25%, 0 0 1px #1E1F21 31%` — 사실상 1px 테두리 역할.

**읽어낼 점**: 카드에는 그림자를 거의 안 쓴다. 그림자는 **떠 있는 것**(메뉴, 대화상자, 토스트)에만 쓴다.

### 2.6 제품·글에서 가져올 원칙

- **Linear (2024 재설계)** ※2차: 테마 색 변수 98개를 **기준색·강조색·대비** 세 값으로 줄이고, HSL 대신 지각적으로 고른 LCH에서 색을 만든다. 대비 값 하나로 고대비 테마도 자동 생성. → Shelf44도 테마를 "토큰 16개 세트" 단위로 만들고, 고대비는 같은 구조에 값만 바꾼 세트로 둔다(지금 CSS에 이미 고대비 변수 묶음이 있으므로 구조는 유지 가능).
- **Linear (2026-03 UI 새단장)** ※2차: 원칙 "얻지 못한 주의를 두고 경쟁하지 말라." 사이드바를 여러 단계 어둡게/옅게 낮추고, 아이콘 수와 크기를 줄이고, **색 있는 아이콘 배경(타일)을 없애고**, 선을 더 부드럽게 했다. → 지금 앱의 "색 타일 아이콘"을 걷어낼 직접 근거.
- **Stripe "Designing accessible color systems"** ※2차: 색상마다 같은 단계 번호는 같은 대비를 갖도록 지각 균등 색공간에서 조정. → 의미색 4개를 같은 밝기 수준으로 맞춘다(아래 후보에서 4색 모두 흰 면 위 5.4~6.3:1로 맞춤).
- **Material 3 Expressive 연구(Google, 2025)** ※2차: 핵심 버튼을 크고 눈에 띄게 하면 사용자가 4배 빨리 찾았고, 나이에 따른 차이도 사라졌다. 단 "미디어·메일 앱에서 통한 것이 금융 같은 화면에는 안 맞을 수 있다"는 단서가 있다. → **주 버튼 하나만 크게**, 나머지는 조용하게.
- **Refactoring UI (Wathan·Schoger)** ※2차: (1) 색 배경 위에 회색 글자를 쓰지 말 것 — 배경 색조를 띤 밝은 색으로. (2) 선을 줄이고 간격·배경 차이·그림자로 대체. (3) 작고 선명한 그림자 = 살짝 뜬 것, 크고 흐린 그림자 = 높이 뜬 것.
- **NN/g 점진적 공개** ※2차: 드물게 쓰는 기능은 2차 화면으로 미루면 배우기 쉽고 실수가 준다. 조건 두 가지 — 1차/2차 구분이 맞아야 하고, 2차로 가는 길이 **분명히 보여야** 한다. 같은 2차 기능으로 가는 길을 여러 개 두지 말 것.
- **Google Open Health Stack 데이터 수집 지침** ※2차: 여러 쪽짜리 양식은 이전/다음 버튼을 **아래에 고정**, 아이콘만 있는 버튼은 피하고 **글자 라벨**을 붙인다.
- **현장 사용 연구(UTS, 현장 기술자 대상)** ※2차: 검정 바탕의 파란 버튼처럼 대비가 낮은 조합은 강한 빛·반사 아래에서 읽기 어려웠다. → 서서 쓰는 화면에서는 밝은 테마 + 높은 대비가 기본값으로 안전.
- **Samsung One UI** ※2차: 화면 위쪽은 "보는 영역"(제목), 아래쪽은 "조작 영역". 작은 글자 4.5:1, 큰 글자(18dp 이상 또는 굵은 14dp 이상) 3:1. 중간 폭(600~840)에서는 내비게이션 바 또는 레일, 넓은 폭(840 이상)에서는 레일 또는 서랍.
- **Notion / Airtable / Things / Todoist / Sortly / Fulcrum / ODK Collect** ※기억(이 세션에서 미확인): Notion은 따뜻한 먹색 글자(`#37352F`로 알려짐)와 거의 무채색 화면, 색은 태그에만. Airtable은 중립 화면에 필드 종류별 옅은 색 칩. Things는 흰 화면 + 파란 강조 하나. 현장 수집 앱(ODK 계열)은 한 화면 한 질문, 아래 고정 "다음" 버튼. → 공통점은 "중립 바탕 + 강조색 하나 + 색은 상태에만"이지만 **확인되지 않은 서술이므로 근거로 인용하지 말 것.**

---

## 3. 질문별 답

### 3.1 서서 쓰는 조밀한 도구 화면의 대비·면·선·모서리

| 항목 | 권장 | 근거 |
|---|---|---|
| 본문 글자 대비 | **12:1 이상** | Polaris 11.7, Atlassian 14.3, Primer 15.8, Carbon 16.5 [1차·패키지 계산] |
| 보조 글자 대비 | **6:1 이상** (최저 5.5) | 네 시스템 6.1~7.8 [계산] |
| 입력칸·체크박스 테두리 | **3:1 이상** | Primer 3.45, Carbon 3.32, Atlassian 3.90 [계산]; WCAG 1.4.11 |
| 카드·표 구분선 | 1.3~1.5:1 (옅게) | Primer 1.43 [계산] |
| 면 층 | **3단**: 페이지 배경 → 카드(흰색) → 카드 안 옅은 면 | Carbon layer 모델, Polaris bg/surface/surface-secondary [1차·패키지] |
| 그림자 | 카드 0~1단, 메뉴·대화상자만 큰 그림자 | Polaris shadow-100/300, Primer resting/floating [1차·패키지] |
| 모서리 | 조작부 **8px**, 카드 **12px**, 칩 999px(알약) | Polaris 8/12, Primer 6/12 [1차·패키지] |
| 강조색 수 | **브랜드 1 + 의미색 4**. 장식용 두 번째 강조색 없음 | Polaris·Primer·Carbon 모두 상호작용 색은 1개 [1차·패키지] |
| 간격 | 4px 배수. 카드 안쪽 16px, 카드 사이 12px, 구역 사이 24px | Polaris 간격 척도 [1차·패키지] |

현재 앱의 측정값(참고): 본문 `#16191D` / 배경 `#EEF1F2` = 15.53, 보조 `#59616A` / 배경 = 5.53, 흰 글자 / 브랜드 `#0F5552` = 8.60, 민트 / 어두운 헤더 = 8.15. → **대비는 이미 충분하다.** 손볼 곳은 대비가 아니라 색의 개수와 헤더의 무게다.

### 3.2 어두운 진한 헤더는 아직 현역인가

**밝은 헤더 쪽 근거**
- Material 3 상단 앱 바: 기본 색이 surface이고, 내용이 밑으로 스크롤되면 surface-container로 바뀐다(※2차 — SAP Fiori의 M3 정리 문서와 구현 라이브러리 설명. m3.material.io 원문 미확인).
- M3 Expressive: 내비게이션 레일이 접힘/펼침 두 형태로 바뀌고, 펼친 레일이 서랍을 대체(※2차).
- Linear 2026 새단장: 사이드바를 일부러 덜 눈에 띄게 낮춤(※2차).
- Primer 밝은 테마: 페이지 머리 배경 토큰 `page-header-bgColor`가 옅은 회색 `#F6F8FA` [1차·패키지].
- Polaris: 내비게이션 배경 `nav-bg #EBEBEB`, 선택 항목 `#FAFAFA` — 밝은 회색 레일 [1차·패키지].

**어두운 헤더 쪽 근거**
- Primer에 `header-bgColor #25292E`(글자 `#FFFFFF` 70%) 토큰이 지금도 있다 [1차·패키지].
- Polaris `bg-inverse #1A1A1A`, Carbon `background-inverse #393939` [1차·패키지]. Shopify 관리자 화면의 검정 상단 바, IBM 제품의 검정 UI 셸은 ※기억.

**판단**
- 어두운 띠 자체는 살아 있다. 다만 살아남은 것은 **채도 없는 중립 어두운 색**이고, 화면 전체에서 유일하게 무거운 요소로 쓴다.
- 지금 앱은 어두운 청록 헤더 + 민트 선택 + 노랑 라벨 + 색 타일 아이콘이 한 화면에서 함께 주의를 끈다. Linear의 원칙("얻지 못한 주의를 두고 경쟁하지 말라")에 비추면 과하다.
- **권장**: 기본 테마는 밝은 헤더(흰 면 + 아래 1px 선). 브랜드 청록은 주 버튼·선택 표시·현재 탭에만. 익숙함을 원하는 사용자를 위해 "어두운 머리띠" 옵션을 테마 변수 하나(`--header-bg`)로 남긴다. 이 경우 헤더색은 `#0D3D38`(흰 글자 12.06, 민트 8.39)로 두되 헤더 안에 노랑·민트 장식은 넣지 않는다.

**탭 S7+ 배치** [1차·문서: developer.android.com 창 크기 분류]
- 폭 600dp 미만(휴대폰 세로) → 아래 내비게이션 바
- 600~840dp(태블릿 세로) → 레일
- 840~1200dp(태블릿 가로의 97%) → 레일(+ 2단 화면)
- 1200dp 이상 → 큰 태블릿·PC
- CSS로는 `@media (min-width: 600px)`, `(min-width: 840px)`, `(min-width: 1200px)` 세 지점. dp와 CSS px는 크롬에서 거의 같은 단위로 봐도 된다(탭 S7+ 가로의 CSS 폭은 화면 확대 설정에 따라 달라지므로 실제 기기에서 `window.innerWidth` 확인 필요 — 미측정).
- 레일 권장: 폭 72~80px, 배경은 페이지 배경과 같거나 한 단계 어둡게, 선택 항목만 브랜드 옅은 면(`--brand-tint`) + 브랜드 글자. (폭 수치는 M3 관례로 ※기억)

### 3.3 버튼 위계

| 등급 | 모양 | 개수 | 예 |
|---|---|---|---|
| 주 | 브랜드색 채움 + 흰 글자, 높이 52~56px | **한 화면 1개** | 저장, 다음 서가 |
| 보조 | 흰 면 + 3:1 테두리 + 본문색 글자, 48px | 2~3개 | 대장 대조, 복사 |
| 조용한 | 테두리 없음, 브랜드색 글자 | 자유 | 취소, 더 보기 |
| 위험 | 평소엔 보조 모양에 빨간 글자, 확인 대화상자에서만 빨강 채움 | 드물게 | 삭제, 초기화 |

근거: Primer는 기본 버튼이 중립이고 `button-primary`만 채움색을 가진다. Polaris는 채움 브랜드가 `#303030` 하나. Carbon은 `button-primary` 하나 [1차·패키지 토큰 구조]. M3 Expressive 연구의 "핵심 버튼 하나를 크게"(※2차).

### 3.4 아이콘

- **선 아이콘, 굵기 2px(24px 기준), 끝과 모서리 둥글게.** 작은 16~20px에서는 1.5px. 단일 HTML에 인라인 SVG로 넣고 `stroke="currentColor"`로 글자색을 따라가게 한다.
- **색 타일 배경은 없앤다.** 근거: Linear 2026 새단장이 색 있는 아이콘 배경을 제거(※2차). 타일은 종류가 4개를 넘으면 색 자체가 뜻을 잃는다.
- 채운 아이콘은 **"선택됨" 상태 표시**에만(현재 탭 등). M3의 활성 아이콘 관례(※기억).
- 아이콘만 있는 버튼은 피하고 글자 라벨을 붙인다(Open Health Stack ※2차). 태블릿에서는 아이콘+라벨, 휴대폰 좁은 폭에서만 아이콘 단독(이때 `aria-label` 필수, 터치 영역 48px 유지).

### 3.5 한글 글자

**글꼴 스택 (웹폰트 없이)**

```css
--font: "Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, system-ui,
        Roboto, "Noto Sans KR", "Segoe UI", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
--font-num: ui-monospace, "SF Mono", "Cascadia Mono", "Roboto Mono", Consolas, monospace;
```

- Pretendard 공식 문서가 권하는 스택 순서를 따랐다(※2차: Pretendard 1.3.9 README). Pretendard는 **기기에 설치돼 있을 때만** 쓰이고, 없으면 탭에서는 Roboto + Noto Sans CJK, 윈도우에서는 맑은 고딕으로 내려간다. CDN 요청은 없다.
- 탭 S7+ 크롬에서 실제로 어떤 한글 글꼴이 잡히는지는 미확인. 기기에서 확인 필요.

**크기 (태블릿 기준, rem 대신 px로 표기)**

| 용도 | 크기 / 줄높이 / 굵기 |
|---|---|
| 화면 제목 | 22px / 1.3 / 700 |
| 구역 제목 | 18px / 1.35 / 600 |
| 본문·입력값 | **16px** / 1.5 / 400 |
| 표 셀 | 15px / 1.4 / 400 |
| 버튼 라벨 | 16px / 1 / 600 |
| 필드 라벨 | 14px / 1.4 / 600 |
| 보조·도움말 | 13px / 1.4 / 400 (이보다 작게 쓰지 않음) |
| 휴대폰 | 본문 16px 유지, 제목만 20px로 |

- 근거: Polaris 글자 척도 11~30px 중 본문 14, 강조 16 [1차·패키지]. 서서 팔 길이로 보는 태블릿이라 책상용 14px보다 한 단계 올렸다(자체 판단).
- 줄높이: 본문 120~160%, 제목 80~110%(※2차: Krafton 브랜드 가이드의 Pretendard 지침). 한글은 받침 때문에 라틴보다 줄높이를 넉넉히.
- 한글 전용 설정: `word-break: keep-all; overflow-wrap: anywhere;`(단어 중간 줄바꿈 방지), 자간은 0 또는 -0.01em까지만, 굵기 300 이하 금지(맑은 고딕에서 뭉개짐 — 자체 판단).
- 숫자 열(권수, 서가 번호, 생산연도)은 `font-variant-numeric: tabular-nums;`로 자릿수 정렬.
- 입력칸 글자는 16px 미만으로 내리지 않는다(작은 글자 입력은 오타 확인이 어렵다).

### 3.6 터치 영역

| 기준 | 값 | 등급 |
|---|---|---|
| WCAG 2.2 최소(2.5.8, AA) | 24×24 CSS px, 또는 주변 24px 여유 | ※2차 |
| WCAG 권장(2.5.5, AAA) | 44×44 CSS px | ※2차 |
| Apple HIG | 44pt | ※2차 |
| Material | 48dp | ※2차 |
| Primer 손가락 최소 | 44px, 쌓인 조작부 간격 12~16px | [1차·패키지] |

**Shelf44 권장**: 모든 조작부 최소 **48×48px**, 주 버튼 52~56px, 표 행 높이 48px(조밀 모드 40px), 조작부 사이 간격 8px 이상, 위험 버튼은 다른 버튼과 16px 이상 띄움. 장갑 착용 시 크기 기준은 찾지 못했다 — 장갑을 낀다면 실제 기기에서 시험해 56px 이상으로 올릴지 정해야 한다.

`@media (pointer: coarse)`로 손가락 기기에서만 크게, 마우스 PC에서는 36~40px로 줄이는 방식이 Primer의 `size-coarse` / `size-fine` 구조다 [1차·패키지].

### 3.7 단순함을 위해 숨기는 것

| 패턴 | 적용 방법 | 근거 |
|---|---|---|
| 넘침 메뉴(⋯) | 한 화면에 드러난 버튼은 주 1 + 보조 2까지. 나머지(내보내기 옵션, 초기화, 가져오기)는 ⋯ 안으로 | NN/g 점진적 공개(※2차), One UI 긴 제목 시 동작을 넘침 메뉴로(※2차) |
| 2차 경로는 하나만 | 같은 기능을 헤더·카드·메뉴 세 곳에 두지 않는다 | NN/g(※2차) |
| "고급" 접기 | 드문 필드(비고, 예외 표시 등)는 "더 보기" 안에. 값이 들어 있으면 자동으로 펼침 | NN/g(※2차) |
| 설정은 한 화면에 모음 | 테마·글자 크기·조밀도는 설정 화면에만. 헤더에 토글을 늘어놓지 않음 | Linear "주의 경쟁 금지"(※2차) |
| 선택했을 때만 나오는 막대 | 행을 고르면 아래에 "n건 선택 · 삭제 · 이동" 막대가 나타남. 평소엔 없음 | Polaris·Gmail류 일괄 작업 막대(※기억) |
| 명령 팔레트 | PC 전용 보너스(Ctrl+K). 태블릿 기본 경로로 삼지 않는다 — 키보드가 없으면 발견이 안 됨 | Linear·GitHub 관례(※기억) |
| 파괴적 동작 | 확인 대화상자 + 실행 후 "되돌리기" 토스트. 버튼 자체는 메뉴 안으로 | 자체 판단 |
| 빈 상태 | 표가 비면 설명 한 줄 + 주 버튼 하나만 | Polaris 빈 상태 패턴(※기억) |
| 아이콘·색 줄이기 | 장식 아이콘과 색 타일 제거, 색은 상태에만 | Linear 2026(※2차) |

---

## 4. 후보 테마 토큰 세트 (3안)

모든 대비는 직접 계산. 표기 `글자 / 바탕 = 대비`.
의미색 4개(`#18794E`, `#8A5300`, `#C62A2F`, `#0D68BA`)는 Radix green·amber·red·blue 11단계를 **조금 더 어둡게 자체 조정**한 값이다(페이지 배경 위에서도 4.5:1을 넘기기 위해).

### A안 — 차분한 청록 정리 (추천)

지금 브랜드를 지키면서 무게만 덜어낸다. 중립색은 Radix sage(청록 기운 회색), 브랜드는 현재 값 유지.

| 토큰 | 밝은 테마 | 어두운 테마 | 출처 |
|---|---|---|---|
| `--bg` | `#F1F4F3` | `#101211` | 자체(sage 2~3 사이) / sageDark 1 |
| `--surface` | `#FFFFFF` | `#171918` | — / sageDark 2 |
| `--surface-2` | `#F7F9F8` | `#202221` | sage 2 / sageDark 3 |
| `--border` | `#D7DAD9` | `#373B39` | sage 6 / sageDark 6 |
| `--border-strong` | `#7C8481` | `#717D79` | sage 10 / sageDark 10 |
| `--text` | `#1A211E` | `#ECEEED` | sage 12 / sageDark 12 |
| `--text-muted` | `#5F6563` | `#ADB5B2` | sage 11 / sageDark 11 |
| `--brand` | `#0F5552` | `#7EEAD4` | 현재 브랜드 / 현재 민트 |
| `--brand-on` | `#FFFFFF` | `#06201D` | — / 자체 |
| `--brand-tint` | `#E0F8F3` | `#0D2D2A` | teal 3 / tealDark 3 |
| `--brand-text` | `#0B6E63` | `#7EEAD4` | 자체(teal 11보다 어둡게) |
| `--accent` (라벨 전용) | `#FFD84A` + 글자 `#3A2E00` | 같음 | 현재 값 |
| `--success` | `#18794E` | `#3DD68C` | 자체 / greenDark 11 |
| `--warning` | `#8A5300` | `#FFCA16` | 자체 / amberDark 11 |
| `--danger` | `#C62A2F` | `#FF9592` | 자체 / redDark 11 |
| `--info` | `#0D68BA` | `#70B8FF` | 자체 / blueDark 11 |
| `--focus` | `#005BD3` | `#70B8FF` | Polaris border-focus / blueDark 11 |

의미색 옅은 면: 밝은 테마 `#E6F6EB` / `#FFF7C2` / `#FEEBEC` / `#E6F4FE`(Radix 3단계), 어두운 테마 `#132D21` / `#302008` / `#3B1219` / `#0D2847`.

**대비 (밝은 테마)**
- 본문 / 카드 **16.40**, / 페이지 14.82, / 옅은 면 15.51
- 보조 / 카드 **5.95**, / 페이지 5.38, / 옅은 면 5.63
- 흰 글자 / 브랜드 버튼 **8.60** (AAA)
- 브랜드 글자 `#0B6E63` / 카드 6.13, / 브랜드 옅은 면 5.52; 본문 / 브랜드 옅은 면(선택된 행) 14.76
- 라벨 글자 / 노랑 **9.66**; 노랑 / 흰색 1.38 → 노랑 칩에는 테두리 `#E9C162`(amber 7) 권장
- 성공 5.41, 주의 6.33, 위험 5.57, 정보 5.67 (카드 위) / 4.89, 5.72, 5.03, 5.12 (페이지 위)
- 의미색 글자 / 자기 옅은 면: 4.83, 5.83, 4.85, 5.06; 흰 글자 / 위험 채움 5.57, 성공 채움 5.41
- 강한 선 / 카드 **3.84**, / 페이지 3.47 (입력칸 테두리 3:1 충족); 기본 선 / 카드 1.41
- 포커스 고리 / 카드 6.11, / 페이지 5.52

**대비 (어두운 테마)**
- 본문 / 면 **15.16**, / 배경 16.14; 보조 / 면 **8.44**
- 어두운 글자 `#06201D` / 민트 버튼 **11.86**; 민트 글자 / 면 12.29, / 브랜드 옅은 면 10.24
- 성공 9.42, 주의 11.54, 위험 8.38, 정보 8.40 (면 위); 자기 옅은 면 위 7.86, 10.26, 7.75, 7.08
- 강한 선 / 면 4.13; 포커스 / 면 8.40

**쓰는 법**: 헤더 = `--surface` + 아래 `--border` 1px. 레일 = `--bg`. 민트(`#7EEAD4`)는 밝은 테마에서 쓰지 않고 어두운 테마의 브랜드색으로만 쓴다. 노랑은 "라벨 출력/상자 라벨" 한 가지 뜻에만.

### B안 — 중립 슬레이트 + 강조색 하나

Polaris·Primer·Linear 계열의 가장 "요즘 도구" 같은 모습. 브랜드 청록을 버리고 남색 하나만 쓴다.

| 토큰 | 밝은 테마 | 어두운 테마 | 출처 |
|---|---|---|---|
| `--bg` | `#F0F0F3` | `#111113` | slate 3 / slateDark 1 |
| `--surface` | `#FFFFFF` | `#18191B` | — / slateDark 2 |
| `--surface-2` | `#F9F9FB` | `#212225` | slate 2 / slateDark 3 |
| `--border` | `#D9D9E0` | `#363A3F` | slate 6 / slateDark 6 |
| `--border-strong` | `#80838D` | `#777B84` | slate 10 / slateDark 10 |
| `--text` | `#1C2024` | `#EDEEF0` | slate 12 |
| `--text-muted` | `#60646C` | `#B0B4BA` | slate 11 |
| `--brand` | `#3358D4` | `#3E63DD` | indigo 10 / indigo 9 |
| `--brand-on` | `#FFFFFF` | `#FFFFFF` | |
| `--brand-tint` | `#EDF2FE` | `#182449` | indigo 3 / indigoDark 3 |
| `--brand-text` | `#3A5BC7` | `#9EB1FF` | indigo 11 / indigoDark 11 |
| `--accent` | 브랜드와 같음 | 같음 | 별도 강조색 없음 |
| `--success` | `#18794E` | `#3FB950` | 자체 / Primer dark |
| `--warning` | `#8A5300` | `#D29922` | 자체 / Primer dark |
| `--danger` | `#C62A2F` | `#F85149` | 자체 / Primer dark |
| `--info` | `#0D68BA` | `#4493F8` | 자체 / Primer dark |
| `--focus` | `#3358D4` | `#9EB1FF` | |

**대비**: 밝은 — 본문 / 카드 16.39, 보조 / 카드 5.94(페이지 5.22), 흰 글자 / 브랜드 **6.02**, 브랜드 글자 / 카드 6.00(옅은 면 5.35), 의미색 / 카드 5.41·6.33·5.57·5.67(페이지 4.75·5.56·4.89·4.98), 강한 선 3.78. 어두운 — 본문 15.15, 보조 8.45, 흰 글자 / 브랜드 **5.21**, 브랜드 글자 / 면 8.53, 의미색 6.93·6.97·5.25·5.68, 강한 선 4.15.

주의: Primer 밝은 테마 의미색을 그대로 쓰면 페이지 배경 `#F0F0F3` 위에서 성공 4.47, 주의 4.28로 4.5에 못 미친다(계산). 그래서 A안과 같은 조정값을 썼다.

**장단점**: 가장 깔끔하고 유행에 맞다. 그러나 정보색(파랑)과 브랜드(남색)가 가까워 "정보 알림"과 "누를 수 있는 것"이 헷갈릴 수 있고, 기존 사용자가 익숙한 청록 정체성이 사라진다.

### C안 — 따뜻한 종이 + 먹

종이 대장을 옮긴 느낌. 주 버튼은 먹색, 청록은 선택·링크에만.

| 토큰 | 밝은 테마 | 어두운 테마 | 출처 |
|---|---|---|---|
| `--bg` | `#F1F0EF` | `#111110` | sand 3 / sandDark 1 |
| `--surface` | `#FDFDFC` | `#191918` | sand 1 / sandDark 2 |
| `--surface-2` | `#F9F9F8` | `#222221` | sand 2 / sandDark 3 |
| `--border` | `#DAD9D6` | `#3B3A37` | sand 6 |
| `--border-strong` | `#82827C` | `#7C7B74` | sand 10 |
| `--text` | `#21201C` | `#EEEEEC` | sand 12 |
| `--text-muted` | `#63635E` | `#B5B3AD` | sand 11 |
| `--brand` (주 버튼) | `#21201C` | `#EEEEEC` | Polaris식 먹색 버튼 |
| `--brand-on` | `#FFFFFF` | `#191918` | |
| `--brand-tint` | `#E9E8E6` | `#2A2A28` | sand 4 |
| `--accent` (선택·링크) | `#0F5552` + 흰 글자 | `#0BD8B6` + `#06201D` | 현재 브랜드 / tealDark 11 |
| `--success` / `--warning` / `--danger` / `--info` | A안과 같음 | A안과 같음 | |
| `--focus` | `#005BD3` | `#70B8FF` | |

**대비**: 밝은 — 본문 / 카드 16.02, 보조 5.93(페이지 5.31), 흰 글자 / 먹 버튼 **16.30**, 청록 / 카드 8.45, 흰 글자 / 청록 8.60, 의미색 5.31·6.22·5.47·5.57, 강한 선 3.80. 어두운 — 본문 15.14, 보조 8.39, 어두운 글자 / 밝은 버튼 15.14, 청록 / 면 9.65, 강한 선 4.14.

**장단점**: 오래 봐도 눈이 편하고 기록물 성격과 어울린다. 그러나 먹색 주 버튼은 본문 글자와 같은 색이라 "눌러야 할 곳"이 A안보다 덜 튄다. 형광등 아래에서 따뜻한 회색 배경이 누렇게 보일 수 있다(실기 확인 필요).

### 세 안 비교

| 기준 | A 청록 정리 | B 슬레이트+남색 | C 종이+먹 |
|---|---|---|---|
| 기존 사용자 적응 | 가장 쉬움 | 색이 바뀜 | 버튼 색이 바뀜 |
| 주 버튼이 눈에 띄는 정도 | 높음(8.60, 유일한 색) | 높음(6.02) | 보통(글자와 같은 색) |
| 의미색과 겹침 | 성공(녹색)과 청록이 가까움 → 성공은 항상 아이콘+글자 병기 | 정보(파랑)와 가까움 | 겹침 없음 |
| 고친 양 | 적음 | 중간 | 중간 |

**A안을 고른 이유**: 지금 값이 이미 대비 기준을 넘고 Radix 척도와 맞아떨어져서, 색을 갈아엎을 근거가 없다. 바꿔야 할 것은 헤더 무게·강조색 개수·아이콘 타일이며, A안이 이를 가장 적은 변경으로 해결한다. A안의 약점(청록과 성공 녹색이 가까움)은 "성공 상태는 색만으로 알리지 않고 체크 아이콘과 글자를 함께 쓴다"로 막는다 — 색각 이상 대응으로도 어차피 필요한 규칙이다.

---

## 5. 바로 붙일 수 있는 CSS (A안)

```css
:root{
  /* 색 */
  --bg:#F1F4F3; --surface:#FFFFFF; --surface-2:#F7F9F8;
  --border:#D7DAD9; --border-strong:#7C8481;
  --text:#1A211E; --text-muted:#5F6563;
  --brand:#0F5552; --brand-hover:#0A3F3D; --brand-on:#FFFFFF;
  --brand-tint:#E0F8F3; --brand-text:#0B6E63;
  --accent:#FFD84A; --accent-on:#3A2E00; --accent-border:#E9C162;
  --success:#18794E; --success-tint:#E6F6EB;
  --warning:#8A5300; --warning-tint:#FFF7C2;
  --danger:#C62A2F;  --danger-tint:#FEEBEC;
  --info:#0D68BA;    --info-tint:#E6F4FE;
  --focus:#005BD3;
  --header-bg:var(--surface); --header-fg:var(--text);

  /* 모양 */
  --r-control:8px; --r-card:12px; --r-pill:999px;
  --sp-1:4px; --sp-2:8px; --sp-3:12px; --sp-4:16px; --sp-5:24px; --sp-6:32px;
  --shadow-card:0 1px 0 rgba(26,33,30,.06);
  --shadow-float:0 0 0 1px rgba(26,33,30,.08), 0 6px 12px -3px rgba(26,33,30,.10), 0 6px 18px rgba(26,33,30,.12);

  /* 글자 */
  --font:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,system-ui,Roboto,"Noto Sans KR","Segoe UI","Apple SD Gothic Neo","Malgun Gothic",sans-serif;
  --fs-title:22px; --fs-section:18px; --fs-body:16px; --fs-cell:15px; --fs-label:14px; --fs-help:13px;

  /* 조작부 */
  --h-control:40px; --h-primary:44px; --h-row:40px;
}
@media (pointer:coarse){
  :root{ --h-control:48px; --h-primary:56px; --h-row:48px; }
}
[data-theme="dark"]{
  --bg:#101211; --surface:#171918; --surface-2:#202221;
  --border:#373B39; --border-strong:#717D79;
  --text:#ECEEED; --text-muted:#ADB5B2;
  --brand:#7EEAD4; --brand-hover:#ADF0DD; --brand-on:#06201D;
  --brand-tint:#0D2D2A; --brand-text:#7EEAD4;
  --success:#3DD68C; --success-tint:#132D21;
  --warning:#FFCA16; --warning-tint:#302008;
  --danger:#FF9592;  --danger-tint:#3B1219;
  --info:#70B8FF;    --info-tint:#0D2847;
  --focus:#70B8FF;
  --shadow-card:none;
  --shadow-float:0 0 0 1px #373B39, 0 8px 24px rgba(0,0,0,.5);
}
[data-header="dark"]{ --header-bg:#0D3D38; --header-fg:#FFFFFF; }

body{ background:var(--bg); color:var(--text); font:400 var(--fs-body)/1.5 var(--font);
      word-break:keep-all; overflow-wrap:anywhere; }
.card{ background:var(--surface); border:1px solid var(--border); border-radius:var(--r-card);
       box-shadow:var(--shadow-card); padding:var(--sp-4); }
.btn{ min-height:var(--h-control); padding:0 var(--sp-4); border-radius:var(--r-control);
      border:1px solid var(--border-strong); background:var(--surface); color:var(--text); font-weight:600; }
.btn-primary{ min-height:var(--h-primary); border-color:transparent; background:var(--brand); color:var(--brand-on); }
.btn-quiet{ border-color:transparent; background:transparent; color:var(--brand-text); }
input,select,textarea{ min-height:var(--h-control); border:1px solid var(--border-strong);
      border-radius:var(--r-control); background:var(--surface); color:var(--text); font:inherit; padding:0 var(--sp-3); }
:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
tr.is-selected, .nav-item[aria-current="page"]{ background:var(--brand-tint); color:var(--text); }
.nav-item[aria-current="page"]{ color:var(--brand-text); font-weight:600; }
.chip-label{ background:var(--accent); color:var(--accent-on); border:1px solid var(--accent-border); border-radius:var(--r-pill); }
.num{ font-variant-numeric:tabular-nums; }
```

- 포커스 고리는 3px 실선 + 2px 띄움. 파랑(`#005BD3`)을 써서 브랜드 청록과 구분한다.
- 어두운 테마의 카드에는 그림자가 없고 면 밝기 차이로만 층을 만든다(2.3절 근거).
- 고대비 테마는 같은 변수에 값만 바꾼 세트로 유지(본문 `#000`, 선 `#8A939B` 등 현재 고대비 값 그대로 써도 무방).

---

## 6. 적용 순서 제안

1. 변수 이름을 위 16개로 정리하고 값만 A안으로 교체(현재 `--brand`, `--ink`, `--mut`, `--line`, `--bg`와 1:1 대응 가능).
2. 헤더를 밝은 면으로 바꾸고 `data-header="dark"` 옵션을 설정 화면에 남김.
3. 아이콘의 색 타일 배경 제거 → 선 아이콘 + 글자 라벨.
4. 화면마다 채운 버튼을 1개로 줄이고 나머지는 보조/조용한 버튼 또는 ⋯ 메뉴로.
5. 민트를 밝은 테마에서 걷어내고, 선택 표시는 `--brand-tint` 면으로 통일.
6. 실제 탭 S7+에서 확인할 것: 실제 CSS 폭, 잡히는 한글 글꼴, 형광등 아래 `#F1F4F3` 배경과 흰 카드의 구분, 보조 글자 13px 가독성, 장갑 착용 시 48px 충분 여부.

---

## 7. 출처

**직접 읽은 것**
- `@radix-ui/colors` 3.0.0 (npm) — https://www.radix-ui.com/colors
- `@primer/primitives` 11.10.1 (npm) — https://primer.style
- `@carbon/themes` 11.88.0 (npm) — https://carbondesignsystem.com/elements/color/tokens/
- `@shopify/polaris-tokens` 9.4.2 (npm) — https://polaris.shopify.com
- `tailwindcss` 4.3.5 theme.css (npm, oklch 값을 hex로 변환) — https://tailwindcss.com/docs/colors
- `@atlaskit/tokens` 20.15.2 (npm) — https://atlassian.design
- Android 개발자 문서 "Use window size classes" — https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes

**검색 요약으로만 본 것 (※2차)**
- Linear "How we redesigned the Linear UI" — https://linear.app/now/how-we-redesigned-the-linear-ui
- Linear "Behind the latest design refresh" (2026-03) — https://linear.app/now/behind-the-latest-design-refresh , 변경 기록 https://linear.app/changelog/2026-03-12-ui-refresh
- Google Design "Expressive Material Design: Google research" — https://design.google/library/expressive-material-design-google-research
- SAP Fiori for Android의 M3 내비게이션 레일·상단 앱 바 정리 — https://www.sap.com/design-system/fiori-design-android/v26-4/components/m3-standard-components/navigation-rail/usage
- Radix "Understanding the scale" — https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale
- Samsung One UI 디자인 지침(색, 접근성, 큰 화면) — https://developer.samsung.com/one-ui/color/system.html , https://developer.samsung.com/one-ui/accessibility/color-contrast.html , https://developer.samsung.com/one-ui/largescreen-and-foldable/intro.html
- Samsung One UI 디자인 가이드(국문 PDF) — https://www.design.samsung.com/kr/contents/one-ui/download/oneui_design_guide_kor.pdf
- NN/g "Progressive Disclosure" — https://nngroup.com/articles/progressive-disclosure/
- Stripe "Designing accessible color systems" — https://stripe.com/blog/accessible-color-systems
- Smashing Magazine, WCAG 최소 조작부 크기 — https://smashingmagazine.com/2024/07/getting-bottom-minimum-wcag-conformant-interactive-element-size/
- Google Open Health Stack "Design Guidelines for Data Capture" — https://developers.google.com/open-health-stack/design/data-capture-guideline
- UTS 현장 기술자용 모바일 앱 설계 연구(OzCHI 2016) — https://opus.lib.uts.edu.au/bitstream/10453/106060/4/ozchi2016-short-library-version.pdf
- Pretendard README — https://github.com/orioncactus/pretendard
- Krafton 브랜드 타이포그래피 — https://brand.krafton.com/ko/Typograhpy
- Refactoring UI (독자 요약본만 확인, 책 원문 미확인) — https://www.refactoringui.com

**접속이 막혀 원문을 못 본 사이트**: m3.material.io, primer.style, carbondesignsystem.com, polaris-react.shopify.com, www.radix-ui.com, linear.app, design.google, developers.google.com. 원문 확인이 필요하면 세션 네트워크 설정에서 이 호스트들을 허용해야 한다.
