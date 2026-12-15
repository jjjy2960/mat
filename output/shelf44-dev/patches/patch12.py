import sys,re
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final10.html',encoding='utf-8').read()
def rep(a,b,c=1):
    global s
    if s.count(a)!=c: sys.exit(f'count {s.count(a)}!={c}: {a[:80]}')
    s=s.replace(a,b)
rep('수정본 12-15c','수정본 12-15d',3)

# ---- 1. 대장 정렬: 묶음 줄만 먼저, 한 묶음씩 펼침, 50철씩, 한 줄 행, 결과 칩 ----
rep("const S44={k1:'dept',k2:'ret',st:'all',q:'',g:null,page:0};","const S44={k1:'dept',k2:'ret',st:'all',q:'',open:null,more:50};")
rep("function rows44(){const X=ledIndex(),q=S44.q.trim().toLowerCase();\n  let L=X.L.filter(x=>S44.st==='all'||(S44.st==='left'?!x.chk:x.chk===S44.st));",
    "function rows44(st=S44.st){const X=ledIndex(),q=S44.q.trim().toLowerCase();\n  let L=X.L.filter(x=>st==='all'||(st==='left'?!x.chk:x.chk===st));")
i=s.index("function renderSort44(){"); j=s.index("rows}])}}\n",i)+len("rows}])}}\n")
new=r"""function renderSort44(){const box=$('#ckBody');const key=K44[S44.k1][1];
  const base=rows44('all'),all=S44.st==='all'?base:rows44();
  const cnt={all:base.length,left:0,'있음':0,'없음':0,'위치다름':0};for(const x of base){if(!x.chk)cnt.left++;else if(cnt[x.chk]!=null)cnt[x.chk]++}
  const groups=new Map();for(const x of all){const g=key(x);if(!groups.has(g))groups.set(g,[]);groups.get(g).push(x)}
  if(S44.open!=null&&!groups.has(S44.open))S44.open=null;
  const flat=!!S44.q.trim();
  const opt=(cur,none)=>(none?'<option value="">없음</option>':'')+Object.entries(K44).map(([k,[l]])=>`<option value="${k}" ${k===cur?'selected':''}>${l}</option>`).join('');
  const sum=a=>{const t=ledStats(a);return `${t.n.toLocaleString()}철 · 있음 ${t.ok.toLocaleString()} · 없음 ${t.no.toLocaleString()} · 위치다름 ${t.mv.toLocaleString()} · 미점검 ${(t.n-t.done).toLocaleString()}`};
  const st=a=>{const t=ledStats(a);return `${t.n.toLocaleString()}철 · 점검 ${t.done.toLocaleString()}`};
  const yr=x=>x.y1&&x.y2&&x.y1!==x.y2?x.y1+'~'+x.y2:(x.y2||x.y1||'');
  const table=a=>{const n=Math.min(a.length,S44.more);
    return `<table class="t t44"><thead><tr><th>연번</th><th>기록물철 제목</th><th>생산부서</th><th>단위과제</th><th>보존기간</th><th>생산연도</th><th>서가</th><th>결과</th></tr></thead><tbody>${a.slice(0,n).map(x=>`<tr><td class="n">${esc(x.lsn??'')}</td><td>${esc(titleV(x))||'(제목 없음)'}</td><td>${esc(x.dept||'')}</td><td>${esc(x.task||'')}</td><td>${esc(retL(x.ret)||'')}</td><td>${esc(yr(x))}</td><td>${x.shelf?`<button type="button" class="lnk44" data-go44="${esc(x.shelf)}" title="이 서가 점검하러 가기">${esc(x.shelf)}</button>`:'<span class="mut">-</span>'}</td><td><span class="r44${x.chk?' r44-'+(RESCLS[x.chk]||'mv'):''}">${esc(x.chk||'미점검')}</span></td></tr>`).join('')}</tbody></table>${a.length>n?`<button type="button" class="btn s" id="s44more">50철 더 보기 (${a.length.toLocaleString()}철 중 ${n.toLocaleString()}철 보는 중)</button>`:''}`};
  let body;
  if(!all.length)body='<p class="sm mut">조건에 맞는 대장 철이 없습니다.</p>';
  else if(flat)body=`<p class="sm" style="margin:6px 0">찾은 철 <b>${all.length.toLocaleString()}</b>철</p>`+table(all);
  else body=[...groups].map(([g,a])=>{const on=S44.open===g;return `<div class="g44${on?' on':''}"><button type="button" class="g44h" data-open44="=${esc(g)}" aria-expanded="${on}"><span class="g44n">${esc(gName44(S44.k1,g))}</span><span class="g44s">${sum(a)}</span></button>${on?table(a):''}</div>`}).join('');
  box.innerHTML=ckNav()+`<div class="pan sort44">
   <p class="sm mut" style="margin-top:0">불러온 대장 전체를 점검하지 않은 철까지 묶어 봅니다. 묶음을 누르면 그 묶음의 철이 펼쳐집니다. 점검 기록은 바뀌지 않습니다.</p>
   <div class="row" style="flex-wrap:wrap;gap:8px">
    <label class="fld"><span>묶기</span><select id="s44k1">${opt(S44.k1)}</select></label>
    <label class="fld"><span>묶음 안 순서</span><select id="s44k2">${opt(S44.k2,1)}</select></label>
    <label class="fld" style="flex:1;min-width:12em"><span>찾기</span><input id="s44q" type="search" value="${esc(S44.q)}" placeholder="연번·제목·부서·과제·서가"></label>
    <button class="btn" id="s44xl" style="align-self:flex-end" ${all.length?'':'disabled'}>엑셀 저장 (${all.length.toLocaleString()}철)</button>
   </div>
   <div class="chips" style="margin:10px 0" role="group" aria-label="점검 결과로 거르기">${[['all','전체'],['left','미점검'],['있음','있음'],['없음','없음'],['위치다름','위치다름']].map(([v,l])=>`<button type="button" class="chip sm" data-st44="${v}" aria-pressed="${S44.st===v}">${l} ${cnt[v].toLocaleString()}</button>`).join('')}</div>
   ${body}
  </div>`;
  ckNavWire(box);
  const re=()=>{S44.open=null;S44.more=50;renderSort44()};
  $('#s44k1').onchange=e=>{S44.k1=e.target.value;if(S44.k2===S44.k1)S44.k2='';re()};
  $('#s44k2').onchange=e=>{S44.k2=e.target.value;re()};
  let tq=0;$('#s44q').oninput=e=>{clearTimeout(tq);tq=setTimeout(()=>{S44.q=e.target.value;S44.more=50;renderSort44();const f=$('#s44q');if(f){f.focus();f.setSelectionRange(f.value.length,f.value.length)}},250)};
  $$('[data-st44]',box).forEach(b=>b.onclick=()=>{S44.st=b.dataset.st44;re()});
  $$('[data-open44]',box).forEach(b=>b.onclick=()=>{const g=b.dataset.open44.slice(1);S44.open=S44.open===g?null:g;S44.more=50;renderSort44();
    const h=[...$$('[data-open44]',box)].find(x=>x.dataset.open44==='='+g);if(h){h.focus({preventScroll:true});h.scrollIntoView({block:'nearest'})}});
  if($('#s44more'))$('#s44more').onclick=()=>{S44.more+=50;renderSort44()};
  $$('[data-go44]',box).forEach(b=>b.onclick=()=>{if(!b.dataset.go44)return;CKS.shelf=b.dataset.go44;CKS.view='chk';CKS.flt='all';renderCheck()});
  $('#s44xl').onclick=async()=>{const rows=[];let lg=null;for(const x of all){const g=key(x);if(!flat&&g!==lg){rows.push({grp:K44[S44.k1][0]+': '+gName44(S44.k1,g)+' ('+st(groups.get(g))+')'});lg=g}
    rows.push([x.lsn??'',titleV(x)||'',x.dept||'',x.task||'',retL(x.ret)||'',x.y1||'',x.y2||'',x.shelf||'',x.chk||'미점검'])}
   await xlsxSave(`대장정렬_${K44[S44.k1][0].replace(/[()]/g,'')}_${fileSafe(M.name)}_${stamp()}.xlsx`,[{name:'대장 정렬',title:M.name+' 대장 · '+K44[S44.k1][0]+'별'+(S44.k2?' · '+K44[S44.k2][0]+' 순':'')+(S44.st!=='all'?' · '+(S44.st==='left'?'미점검':S44.st):'')+(flat?' · 찾기: '+S44.q.trim():''),
    cols:[{name:'연번',w:8},{name:'기록물철 제목',w:48,wrap:1},{name:'생산부서',w:16},{name:'단위과제',w:18},{name:'보존기간',w:10},{name:'시작연도',w:9},{name:'종료연도',w:9},{name:'서가',w:10},{name:'점검 결과',w:10}],rows}])}}
"""
s=s[:i]+new+s[j:]
# 휴대폰 CSS 교체
a=s.index("\nbody.phone32 .sort44 :is(table,tbody){display:block}"); b=s.index("body.phone32 .sort44 #s44xl{width:100%}",a)+len("body.phone32 .sort44 #s44xl{width:100%}")
css45=r"""
.sort44 .g44{border:1px solid var(--line);border-radius:10px;margin:6px 0;overflow:hidden}
.sort44 .g44h{display:flex;width:100%;gap:6px 14px;flex-wrap:wrap;align-items:center;padding:10px 14px;min-height:48px;background:none;border:0;text-align:left;font:inherit;color:inherit;cursor:pointer}
.sort44 .g44h:before{content:'▸';color:var(--mut)}
.sort44 .g44.on .g44h{background:#e2efed}
.sort44 .g44.on .g44h:before{content:'▾'}
.sort44 .g44n{font-weight:800}
.sort44 .g44s{color:var(--mut);font-size:var(--fs-2)}
.sort44 .g44 .t44{margin:0}
.sort44 .g44 #s44more{margin:8px 12px 12px}
.sort44 .t44 td{padding:6px 8px;vertical-align:middle}
.sort44 .lnk44{background:none;border:0;padding:6px 2px;min-height:32px;color:var(--brand-d);text-decoration:underline;font:inherit;font-weight:700;cursor:pointer;white-space:nowrap}
.sort44 .r44{display:inline-block;padding:2px 9px;border-radius:10px;font-size:var(--fs-1);background:var(--line2);color:var(--ink);white-space:nowrap}
.sort44 .r44-ok{background:#d6efdf;color:#14532d}
.sort44 .r44-no{background:#fbdcda;color:#8a1c14}
.sort44 .r44-mv{background:#fbeccb;color:#6b4300}
body.phone32 .sort44 .t44 thead{display:none}
body.phone32 .sort44 .t44,body.phone32 .sort44 .t44 tbody{display:block}
body.phone32 .sort44 .t44 tr{display:grid;grid-template-columns:2.6em 1fr auto;gap:2px 8px;padding:9px 8px;border-bottom:1px solid var(--line);align-items:center}
body.phone32 .sort44 .t44 td{padding:0;border:0;font-size:15px;min-width:0;overflow-wrap:anywhere}
body.phone32 .sort44 .t44 td:nth-child(1){grid-area:1/1/3/2;color:var(--mut)}
body.phone32 .sort44 .t44 td:nth-child(2){grid-area:1/2/2/4;font-weight:600}
body.phone32 .sort44 .t44 td:nth-child(7){grid-area:2/2}
body.phone32 .sort44 .t44 td:nth-child(8){grid-area:2/3}
body.phone32 .sort44 .t44 :is(td:nth-child(3),td:nth-child(4),td:nth-child(5),td:nth-child(6)){display:none}
body.phone32 .sort44 .g44s{font-size:14px}
body.phone32 .sort44 .fld{flex:1 1 40%}
body.phone32 .sort44 #s44xl{width:100%}"""
s=s[:a]+s[b:]

# ---- 2. 휴대폰 작업 메뉴: 현장 모드면 현장 탭만 ----
rep(" if(!M||$('#modal.on'))return;\n const tabs=uxTabs();"," if(!M||$('#modal.on'))return;\n const tabs=uxTabs().filter(b=>!b.classList.contains('fhide'));")
# ---- 3. 빠른 줄 기본 즐겨찾기: 조사 방식별 ----
rep(".slice(0,5):['find','check','input','zip'];",".slice(0,5):(M&&!isLedSurvey()?['find','input','move','zip']:['find','check','input','zip']);")
# ---- 4. 조사 만들기 전에는 시작 탭만 ----
rep("function applyMode(){uxOrder();const f=!!M&&uiMode()==='field';","function applyMode(){uxOrder();document.body.classList.toggle('nos45',!M);const f=!!M&&uiMode()==='field';")
# ---- 5. 목록 만들기 직후 입력으로 ----
rep("  else{go('codes');toast('조사를 만들었습니다. 기준표와 서가를 넣거나, 바로 [입력]으로 가도 됩니다.')}};",
    "  else{go('input');toast('조사를 만들었습니다. 바로 철을 입력하면 됩니다. 기준표·서가 목록은 필요할 때 [양식·서가]에서 넣으세요.')}};")
rep("  if(M&&!shelfList().length&&!I.size&&TAB==='input')go('codes');\n","")
# ---- 6. 화면 설정: 메뉴 순서는 접어 두기 ----
rep(' <h3>메뉴 순서</h3><div id="uxSort"></div><button class="btn s" id="uxDefault">기본 순서</button>`',
    ' <details class="more"><summary>메뉴 순서 바꾸기</summary><div id="uxSort"></div><button class="btn s" id="uxDefault">기본 순서</button></details>`')
# ---- 7. 서가 도면 탭 아이콘 ----
rep("  move:'<path d=\"M4 8h14l-3-3M20 16H6l3 3\"/>',",
    "  move:'<path d=\"M4 8h14l-3-3M20 16H6l3 3\"/>',\n  draw:'<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"1.5\"/><path d=\"M7 8v8M11 8v8M15 8h3M15 12h3M15 16h3\"/>',")
# ---- 8. 목록대장 버튼: 범위를 글로 ----
rep("$('#outForm').textContent=`목록대장 엑셀 저장 (${n.toLocaleString()}철)`;$('#outForm').disabled=!n;",
    "$('#outForm').textContent=outScope()==='led'?`목록대장 엑셀 저장 (실제 있는 철 ${n.toLocaleString()}철 · 대장 ${ledIndex().L.length.toLocaleString()}철 중)`:`목록대장 엑셀 저장 (${n.toLocaleString()}철)`;$('#outForm').disabled=!n;\n  $('#outForm').title=!n&&outScope()==='led'?'대장 점검에서 있음·위치다름으로 표시한 철과 대장외 철만 들어갑니다. 아직 점검한 철이 없습니다.':'';")
# ---- 9. 용어: 다른 곳… → 위치다름…, 앱 이름 ----
rep("${x==='위치다름'?'다른 곳…':x}","${x==='위치다름'?'위치다름…':x}")
rep("content:'서가 관리   /   44'","content:'서가 목록 작성'")
# ---- CSS ----
css=("\nbody.nos45 #tabs button[data-t]:not([data-t=start]),body.nos45 #tabSep{display:none!important}"
     "\nhtml[data-screen=phone] #startNew>.pan:first-child>p{display:none}"
     "\nhtml[data-screen=phone] #startNew .kinds{display:grid;grid-template-columns:1fr 1fr;gap:8px}"
     "\nhtml[data-screen=phone] #startNew .kind small{display:none}"+css45+"\n</style>")
k=s.find('</style>');s=s[:k]+css+s[k+len('</style>'):]
open(D+'final11.html','w',encoding='utf-8').write(s);print('ok')
