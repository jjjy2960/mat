# 편집본 만들기: manual.html 을 복사하고 배치·여백·굵기만 바꾼다. 글자는 하나도 바꾸지 않는다.
import re
D='/home/user/mat/output/manual/'
s=open(D+'manual.html',encoding='utf-8').read()
orig=s
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:60]); s=s.replace(a,b)

# 쪽마다 id (목차 링크·쪽별 범위 지정용)
k=0
def sid(m):
    global k; k+=1; return '<section class="pg" id="p%d">'%k
s=re.sub(r'<section class="pg">',sid,s); assert k==10

# 목차 9개: 기존 글자를 그대로 링크로 감쌈
toc=re.search(r'<ol class="toc">(.*?)</ol>',s,re.S)
def lk(m):
    inner=m.group(1); pg=re.search(r'<span>(\d+)</span>',inner).group(1)
    return '<li><a href="#p%s">%s</a></li>'%(pg,inner)
newtoc=re.sub(r'<li>(.*?)</li>',lk,toc.group(1))
s=s.replace(toc.group(1),newtoc)

# 2쪽: 같은 이미지의 표시 폭과 높이만 조정해 입력자 이름·라벨 기호 칸이 보이게
rep('<div class="crop" style="height:78mm"><img src="img/14_new_start.png"','<div class="crop" style="height:84.4mm;width:155mm"><img src="img/14_new_start.png"')
# 6쪽: 납품 전 검사의 두 사유를 기존 문구 안에서 굵기로만 구분
rep('는 납품할 수 없는 사유(미확정, 서가 미마감, 내용 오류)와 확인만 필요한 사유(권호 누락, 중복 의심)를',
    '는 <strong class="k1">납품할 수 없는 사유</strong>(미확정, 서가 미마감, 내용 오류)와 <strong class="k2">확인만 필요한 사유</strong>(권호 누락, 중복 의심)를')
# 9쪽: 단축키와 동작이 줄 끝에서 갈라지지 않게
rep('<p>Ctrl+K 철 찾기 · F1 단축키 목록 · 입력 칸에서 Enter 다음 칸</p>',
    '<p><span class="nw">Ctrl+K 철 찾기</span> · <span class="nw">F1 단축키 목록</span> · <span class="nw">입력 칸에서 Enter 다음 칸</span></p>')

CSS=r'''
/* ===== 편집본: 배치·여백·굵기만 (글자 변경 없음) ===== */
:root{--ink:#182421;--acc:#00665E;--acc2:#00544D;--paper:#FFFFFF;--mut:#4F5B57;--line:rgba(24,36,33,.13);--warn:#6B3D00}
.pg{background:#fff}
a{color:inherit;text-decoration:none}
table{font-variant-numeric:tabular-nums}
.nw{white-space:nowrap}
/* 탭은 대괄호+진한 초록, 버튼은 칩 없이 굵은 글씨 */
.btn{border:0;border-radius:0;padding:0;background:none;font-size:1em;font-weight:700;color:var(--ink)}
.tab{color:var(--acc2)}
/* 역할 표지: 누르는 칩처럼 보이지 않게 작은 글자 표지로 */
.who{border:0;padding:0;border-radius:0;font-size:7.6pt;letter-spacing:.04em;margin-right:2mm;vertical-align:.5px}
.who::after{content:"";display:inline-block;width:1px;height:.9em;background:currentColor;opacity:.45;margin-left:2mm;vertical-align:-.1em}
/* 신규: 작은 보조 표기. 줄 높이를 흔들지 않게 */
.new{background:none;color:var(--acc);font-size:6.8pt;font-weight:700;padding:0;border-radius:0;margin-left:1mm;vertical-align:baseline;position:relative;top:-.45em;line-height:0;letter-spacing:.02em}
/* 팁은 가는 선만, 경고는 굵은 테두리(흑백에서도 구분) */
.tip{background:none;border-left:1.5px solid #8FB3AC;border-radius:0;padding:1mm 0 1mm 3.5mm}
.tip b{color:var(--ink)}
.warn{background:#FFF9F0;border:.55mm solid var(--warn);border-left-width:1.6mm;border-radius:0;padding:2.4mm 3mm 2.4mm 3.5mm}
.warn b{color:var(--warn);font-weight:800}
/* 캡션·작은 글자 키움 */
.cap{font-size:8.8pt;color:var(--mut);line-height:1.45}
.xs{font-size:8.8pt}
/* 단계 번호: 같은 기능에 같은 형식, 조금 작게 */
ol.step>li::before{width:5mm;height:5mm;font-size:7.6pt;top:.4mm}
/* 1쪽 */
#p1 h1{margin:5mm 0 6mm}
#p1 .lead{margin-bottom:6mm}
.facts{border-top-color:rgba(24,36,33,.09);border-bottom-color:rgba(24,36,33,.09);margin-bottom:7mm}
.facts b{font-size:11.6pt;line-height:1.3;margin-bottom:.2mm}
.facts span{display:block;line-height:1.4}
.flow{margin:2mm 0 7mm;position:relative}
.flow div{border-top:1.5px solid var(--acc);padding:3.4mm 3mm 0 0;position:relative}
.flow div::before{position:absolute;top:-2.9mm;left:0;width:5mm;height:5mm;border-radius:50%;background:#fff;border:1.5px solid var(--acc);font-size:7.6pt;line-height:4.6mm;text-align:center;color:var(--acc)}
.flow b{margin:1.6mm 0 .6mm}
.toc li{margin-bottom:2.4mm}
.toc a{display:flex;gap:2mm;width:100%}
.toc span{min-width:6mm;text-align:right;font-variant-numeric:tabular-nums}
#p1 .band,#p10 .band{background:none;border-top:1px solid var(--line);border-radius:0!important}
/* 2쪽: 주의가 팁보다 먼저 눈에 들어오게(순서는 그대로) */
#p2 .lead{margin-bottom:3mm}
#p2 .split{margin-top:2.5mm!important}
#p2 h3{margin-top:3.2mm}
#p2 ol.step>li{margin-bottom:1.5mm}
/* 3쪽: 상황 열을 넓혀 한 글자만 넘어가는 줄을 없앰 */
#p3 table th:first-child,#p3 table td:first-child{width:58%}
/* 4쪽: 재조사 화면을 넓게 */
#p4 .band{background:#F4F7F6}
#p4 .band .split{grid-template-columns:.72fr 1.28fr!important}
/* 5쪽: 태블릿 저장과 PC 합치기 경계 */
#p5 .split>div:first-child>h3:nth-of-type(2){border-top:1px solid var(--line);padding-top:3mm;margin-top:4mm}
/* 6쪽 */
strong.k1{font-weight:800;color:var(--warn)}
strong.k2{font-weight:700}
#p6 > div[style*="margin-top:4mm"]{margin-top:2mm!important}
/* 8쪽: 기준 열을 같은 위치에서 비교 */
#p8 table td:last-child,#p8 table th:last-child{text-align:center}
#p8 .split{align-items:center}
/* 9쪽: 주 사용자 열 */
#p9 table td:last-child{color:var(--mut);font-weight:600}
/* 10쪽: 질문 사이 간격 */
#p10 dt{margin-top:4.4mm}
#p10 dt:first-child{margin-top:2mm}
#p10 dd{margin-top:.8mm}
/* 본문 하한 10.2pt: 표 칸·팁·주의 상자도 본문으로 보고 올림 */
td,.tip,.warn,.tip *,.warn *{font-size:10.2pt}
th{font-size:9pt}
td .who,.tip .new,.warn .new{font-size:inherit}
'''
# 2쪽·5쪽 화면 다시 찍음(사용자 요청, v52 판): 편집본만 새 사진을 씀. 원본 사진 파일은 그대로 둠
rep('src="img/14_new_start.png"','src="img/14_new_start_r2.png"')
rep('src="img/01_hub.png"','src="img/01_hub_r2.png"')
rep('</style></head>',CSS+'</style></head>')
open(D+'manual_print.html','w',encoding='utf-8').write(s)
print('ok')
