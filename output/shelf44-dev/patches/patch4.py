import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final2.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}: {a[:60]}')
    s=s.replace(a,b)
V='수정본 12-14b'
rep('<div><b>서가 목록 작성</b><small>목록 만들기 · 대장 점검</small></div>',
    f'<div><b>서가 목록 작성</b><small>목록 만들기 · 대장 점검 · <span class="ver44">{V}</span></small></div>')
rep('<button id="exit38">닫기</button></header>',f'<span class="ver44 xs" style="align-self:center;opacity:.75;white-space:nowrap">{V}</span><button id="exit38">닫기</button></header>')
rep("<title>서가 목록 작성 (PC·태블릿·휴대폰)</title>",f"<title>서가 목록 작성 ({V})</title>")
# 단 수 칸: 손 떼지 않아도 숫자를 넣으면 잠시 뒤 바로 적용, Enter도 적용
rep(" $r('levels').onchange=e=>change43(+e.target.value);\n",
" {let t44=0;const L=$r('levels');const go=()=>{clearTimeout(t44);t44=0;const n=+L.value;if(Number.isInteger(n)&&n>=1&&n<=12&&n!==spec(hit()).levels)change43(n)};\n"
"  L.onchange=go;L.oninput=()=>{clearTimeout(t44);if(L.value!=='')t44=setTimeout(go,700)};L.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};L.setAttribute('inputmode','numeric')}\n")
open(D+'final3.html','w',encoding='utf-8').write(s);print('ok')
