# 한 번만 쓴 변경(12-15R5): 브라우저 confirm() 35곳 → 앱 안 확인 창 ask61()
# 각 자리: (파일, confirm( 뒤 메시지 앞부분, 단추 설정, 둘러싼 함수를 async로 바꿀 문자열 또는 None)
import re, sys, os
os.chdir(os.path.join(os.path.dirname(__file__), '..', 'src', 'app'))
def endcall(s, i):  # i = '(' 위치 → 짝 ')' 위치
    d = 0; q = None; k = i
    while k < len(s):
        c = s[k]
        if q:
            if c == '\\': k += 2; continue
            if c == q: q = None
            elif q == '`' and s.startswith('${', k):
                j = endcall(s, k + 1) if False else None
        elif c in '\'"`': q = c
        elif c == '(': d += 1
        elif c == ')':
            d -= 1
            if d == 0: return k
        k += 1
    raise SystemExit('no close')
SITES = [
 ('10-workfile-merge.js', "'기준본 ID가 다릅니다", "{ok:'전체 파일 비교'}", None),
 ('10-workfile-merge.js', "'배정 확인 · '", "{ok:'그래도 합치기'}", None),
 ('10-workfile-merge.js', "'사본을 만들지 못했습니다", "{ok:'사본 없이 계속',danger:1}", None),
 ('21-shelves-rules.js', "[summary,removed.length", "{ok:'적용',danger:removed.length>0}", ('function resize49(', 'async function resize49(')),
 ('21-shelves-rules.js', "a.length+'개 번호를 미리보기대로", "{ok:'구분하기'}", None),
 ('23-input.js', "'승인한 서가입니다.", "{ok:'저장하고 재검토로'}", None),
 ('23-input.js', "'작성 중인 값을 두고 다른 철을 열까요?'", "{ok:'다른 철 열기'}", ("r.onclick=()=>{if((draftTouched||F.mode==='edit'", "r.onclick=async()=>{if((draftTouched||F.mode==='edit'")),
 ('32-sorted-export.js', "`저장한 정렬 ‘${p.name}’을 지울까요?", "{ok:'지우기',danger:1}", ('function soDelete(){', 'async function soDelete(){')),
 ('40-stack-map.js', "limit.id+' 등 일부 등록 위치가", "{ok:'축소'}", ('function change43(n){', 'async function change43(n){')),
 ('40-stack-map.js', "'모든 서가 묶음('+rs.length", "{ok:'바꾸기'}", ("q43('bulk').onchange=()=>{", "q43('bulk').onchange=async()=>{")),
 ('40-stack-map.js', "'미리보기대로 서가 묶음과 칸 연결을", "{ok:'다시 구성'}", ("q('apply').onclick=()=>{\n const p=preview();", "q('apply').onclick=async()=>{\n const p=preview();")),
 ('40-stack-map.js', "'현재 규격을 모든 서가에 적용할까요?", "{ok:'모두 적용'}", ("$r('all').onclick=()=>{if(", "$r('all').onclick=async()=>{if(")),
 ('40-stack-map.js', "'도면의 서가만 번호 순서로 정렬합니다.", "{ok:'정렬'}", ("$r('align').onclick=()=>{", "$r('align').onclick=async()=>{")),
 ('40-stack-map.js', "'기존 도면 연결을 변경할까요?", "{ok:'연결 바꾸기'}", ('function assign(v){', 'async function assign(v){')),
 ('40-stack-map.js', "'서가 묶음 구성과 번호 연결은 유지하고", "{ok:'좌표 초기화'}", ("el('reset').onclick=()=>{if(doc.plan42)", "el('reset').onclick=async()=>{if(doc.plan42)")),
 ('40-stack-map.js', "'줄별 도면을 닫고", "{ok:'계속'}", None),
 ('40-stack-map.js', "'기존 배치도에 서가 시작 좌표를", "{ok:'적용'}", None),
 ('40-stack-map.js', "'현재 조사와 출처가 다른 도면입니다.", "{ok:'그래도 불러오기'}", None),
 ('40-stack-map.js', "'저장하지 않은 도면 편집을 닫을까요?'", "{ok:'저장하지 않고 닫기',danger:1}", (' function close(){if(dirty&&', ' async function close(){if(dirty&&')),
 ('41-moves.js', "'선택한 '+p.ids.size+'철을 해제하고 전환할까요?'", "{ok:'해제하고 전환'}", ('function change(fn){if(lock33)', 'async function change(fn){if(lock33)')),
 ('41-moves.js', "'다른 페이지를 포함해 '", "{ok:'모두 선택'}", ("$('#bulk33').onclick=()=>{", "$('#bulk33').onclick=async()=>{")),
 ('44-boot.js', "'작성 중인 철을 '+id+' 위치로 옮길까요?'", "{ok:'옮기기'}", None),
 ('44-boot.js', "esc(h.f)+' 현재 값 '", "{ok:'복원'}", None),
 ('45-prefs-nav.js', "'작성 중인 내용을 선", "{ok:'다른 서가 열기'}", ("$$('#uxShelfRows button').forEach((b,j)=>b.onclick=()=>{", "$$('#uxShelfRows button').forEach((b,j)=>b.onclick=async()=>{")),
 ('45-prefs-nav.js', "'표지를 삭제할까요?'", "{ok:'삭제',danger:1}", ("$('#uxTurn').onclick=()=>{", "$('#uxTurn').onclick=async()=>{")),
 ('46-paste-cells.js', "warn.join('\\n')+'\\n예외로 등록할까요?'", "{ok:'예외로 등록'}", ('function zoneOK(p,s,box,count=1){', 'async function zoneOK(p,s,box,count=1){')),
 ('46-paste-cells.js', "b.textContent+' · 선택 '", "{ok:'실행'}", None),
 ('46-paste-cells.js', "'이 초안을 지울까요?'", "{ok:'지우기',danger:1}", None),
 ('46-paste-cells.js', "a.id+(del?' 삭제를 승인할까요?'", "{ok:del?'삭제 승인':'복원',danger:del}", None),
 ('46-paste-cells.js', "'입력 중인 내용이 있습니다.", "{ok:'다른 철 열기'}", ('function jump28(i){', 'async function jump28(i){')),
 ('47-ooxml-writer.js', "'이 작업자의 버튼 사용 횟수를 지울까요?'", "{ok:'지우기',danger:1}", ("$('#reset32').onclick=()=>{", "$('#reset32').onclick=async()=>{")),
 ('47-ooxml-writer.js', "'현재 선택한 '+p.ids.size+'철을 해제하고 이동할까요?'", "{ok:'해제하고 이동'}", ('function jump37(k,x){', 'async function jump37(k,x){')),
 ('50-undo.js', "chosen.length+'철을 이전 값으로 복원할까요?'", "{ok:'복원'}", None),
 ('52-map.js', "'작성 중인 철을 '+id+' 위치로 옮길까요?'", "{ok:'옮기기'}", (".go54').onclick=()=>{", ".go54').onclick=async()=>{")),
 ('53-access-lock.js', "'이 작업자의 평가 기록을 지울까요?'", "{ok:'지우기',danger:1}", ("q('erase').onclick=()=>{", "q('erase').onclick=async()=>{")),
]
files = {}
for f, msg, opt, head in SITES:
    s = files.get(f) or open(f, encoding='utf-8').read()
    key = 'confirm(' + msg
    assert s.count(key) == 1, (f, msg, s.count(key))
    i = s.index(key); j = endcall(s, i + 7)
    s = s[:i] + 'await ask61(' + s[i + 8:j] + ',' + opt + s[j:]
    if head:
        a, b = head
        if a in s:
            assert s.count(a) == 1, (f, a); s = s.replace(a, b)
        else:
            assert s.count(b) == 1, (f, 'head missing', a)
    files[f] = s
for f, s in files.items(): open(f, 'w', encoding='utf-8').write(s)
# zoneOK를 부르는 두 곳은 기다려야 함
for f, a, b in [('23-input.js', "if(!zoneOK(idp,", "if(!await zoneOK(idp,"), ('44-boot.js', "if(!zoneOK(id,s,", "if(!await zoneOK(id,s,")]:
    s = open(f, encoding='utf-8').read(); assert s.count(a) == 1, (f, a); open(f, 'w', encoding='utf-8').write(s.replace(a, b))
# esc()가 확인 문구에 &lt; 등으로 그대로 보이던 것: ask61은 글자로 넣으므로 esc 불필요
s = open('44-boot.js', encoding='utf-8').read(); a = "await ask61(esc(h.f)+' 현재 값 '"; assert s.count(a) == 1
open('44-boot.js', 'w', encoding='utf-8').write(s.replace(a, "await ask61((FNAME[h.f]||h.f)+' 현재 값 '"))
left = [f for f in os.listdir('.') if re.search(r'(?<![\w.])confirm\(', open(f, encoding='utf-8').read())]
print('남은 confirm:', left)
