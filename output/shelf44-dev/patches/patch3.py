import sys
D='/tmp/claude-0/s/152202815852/scratchpad/'
s=open(D+'final.html',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    n=s.count(a)
    if n!=cnt: sys.exit(f'count {n} != {cnt}: {a[:80]!r}')
    s=s.replace(a,b)

# 공통 도우미
rep("function quiet(e){","let warnT44='',warnT44t=0;\nfunction quiet(e){")

# 1·2 제목 검사
rep("if(!yOk(v.y1)||!yOk(v.y2))return fieldErr(fEl(yOk(v.y1)?'Y2':'Y1'),`연도는 ${YMIN}~${THIS_YEAR+1} 사이 숫자 (모르면 미상 또는 ?)`);",
"if(!yOk(v.y1)||!yOk(v.y2))return fieldErr(fEl(yOk(v.y1)?'Y2':'Y1'),`연도는 ${YMIN}~${THIS_YEAR+1} 사이 숫자 (모르면 미상 또는 ?)`);\n"
"  {const tt=String(v.title||'').trim();if(tt.length>300)return fieldErr(fEl('Title'),`제목이 너무 깁니다 (${tt.length}자). 300자 이하로 줄이고 나머지는 비고에 적으세요`);\n"
"   if(!tt){const k=fEl('Id').value;if(warnT44!==k||Date.now()-warnT44t>15000){warnT44=k;warnT44t=Date.now();return fieldErr(fEl('Title'),'제목이 비었습니다. 이대로 저장하려면 한 번 더 저장하세요 (못 읽으면 ? 하나). 빈 제목 철은 [목록 정리]의 보완 필요에 잡힙니다')}}\n"
"   warnT44=''}")

# 3 서가 이름 붙여넣기 검사
rep("$('#shPasteGo').onclick=()=>{const n=addShelves($('#shPaste').value.split(/\\r?\\n/));$('#shPaste').value='';toast(`서가 ${n}개를 추가했습니다`);renderCodes()};",
"$('#shPasteGo').onclick=()=>{const bad=[],ok=[];for(const r of $('#shPaste').value.split(/\\r?\\n/)){const k=r.trim();if(!k)continue;if(k.length>20||/[<>&\"'`\\u0000-\\u001f]/.test(k)||!/[0-9A-Za-z]/.test(k))bad.push(k);else ok.push(k)}\n"
"  const n=addShelves(ok);$('#shPaste').value=bad.join('\\n');toast(`서가 ${n}개를 추가했습니다`+(bad.length?` · ${bad.length}줄은 서가 번호 모양이 아니라 빼고 칸에 남겼습니다 (20자 이하, 숫자나 영문 포함, < > & 따옴표 없이)`:''),bad.length?'w':'');renderCodes()};")

# 4 일련번호 대상 없음
rep("  T.sort(so);const set=new Set(T.map(x=>x.id));let n=s;",
"  if(!T.length){toast(w==='ok'&&L.length?`확정된 철이 없어 아무것도 바꾸지 않았습니다. 대상을 '지운 것 빼고 전부'로 바꾸거나 철을 먼저 확정하세요 (전체 ${L.length}철)`:'일련번호를 매길 철이 없습니다','w');return}\n"
"  T.sort(so);const set=new Set(T.map(x=>x.id));let n=s;")

# 5 상자 배정 경고
rep("markMeta();toast(T.length?`${T.length}철을 상자 ${st}~${b}에 배정했습니다`:'배정할 철이 없습니다');TD.sort='box';renderTidy()};",
"markMeta();{const nb=b-st+1,avg=T.length/Math.max(1,nb);toast(T.length?`${T.length}철을 상자 ${st}~${b}에 배정했습니다`+(T.length>=6&&avg<Math.min(3,cap/2)?` · 상자당 평균 ${avg.toFixed(1)}철로 적습니다. 기준(단위과제·부서)이 자주 바뀌어서입니다. 빈 상자가 많으면 [되돌리기] 후 기준을 줄여 다시 배정하세요`:''):'배정할 철이 없습니다',T.length>=6&&avg<Math.min(3,cap/2)?'w':'')}TD.sort='box';renderTidy()};")

# 6 출력 상자 없음 알림
rep("if(!B.length){$('#cvMsg').textContent='상자 번호가 있는 철이 없습니다.';return}",
"if(!B.length){$('#cvMsg').textContent='상자 번호가 있는 철이 없습니다.';toast(rg?'고른 범위에 상자 번호가 있는 철이 없습니다':'상자 번호가 있는 철이 없습니다. [목록 정리]의 상자 자동 배정이나 상자 칸 입력을 먼저 하세요','w');return}",2)

# 7 병합 결과 문구
rep("rep.files.push(f.name+' · 저장 확인 · 신규 '+r.add+' · 수정 '+r.chg+",
"rep.t44a=(rep.t44a||0)+r.add;rep.t44c=(rep.t44c||0)+r.chg;rep.files.push(f.name+' · 저장 확인 · 신규 '+r.add+' · 수정 '+r.chg+")
rep("'<h3>작업 파일 합치기 결과</h3><b>이번 병합 변경 '+n37.toLocaleString()+'철</b>",
"'<h3>작업 파일 합치기 결과</h3><b>반영 '+((rep.t44a||0)+(rep.t44c||0)).toLocaleString()+'철 (신규 '+(rep.t44a||0).toLocaleString()+' · 수정 '+(rep.t44c||0).toLocaleString()+')</b>'+(n37?'<p class=\"sm\">이 기기 자료와 달라진 철 '+n37.toLocaleString()+'철은 [변경 철 보기]로 확인할 수 있습니다.</p>':'')+'")

# 8 ZIP 내용으로 판별, JSON 아니면 쉬운 오류
rep(" if(/\\.zip$/i.test(f.name))return archiveRead23(f);\n",
" if(/\\.zip$/i.test(f.name))return archiveRead23(f);\n"
" {const h=new Uint8Array(await f.slice(0,4).arrayBuffer());if(h[0]===0x50&&h[1]===0x4B)return archiveRead23(f);\n"
"  const head=new TextDecoder().decode(h.subarray(h[0]===0xEF?3:0)).trimStart();if(f.size&&head&&!/^[{\\[]/.test(head))throw Error('작업 파일(.json)이나 검증 ZIP이 아닙니다. 이 앱에서 저장한 파일을 고르세요')}\n")

# 12 본문 건너뛰기 + 9 접근성 이름 + 11 서가 지도 찾기
rep("<main>\n<div id=\"banner\"></div>","<main id=\"main44\" tabindex=\"-1\">\n<div id=\"banner\"></div>")
rep("<body>\n","<body>\n<a class=\"skip44\" href=\"#main44\">본문으로 건너뛰기</a>\n",1) if s.count("<body>\n")==1 else None
css=("\n.skip44{position:absolute;left:8px;top:-60px;z-index:9999;background:var(--ink,#111);color:#fff;padding:10px 14px;border-radius:8px;font-weight:700}"
"\n.skip44:focus{top:8px}\n#main44:focus{outline:none}"
"\n.mapq44{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 6px}.mapq44 input[type=search]{flex:1;min-width:10em;max-width:20em}"
"\n.mapq44 label{display:flex;gap:4px;align-items:center}.mapq44 input[type=checkbox]{width:auto;min-height:0}\n</style>")
i=s.find("</style>");s=s[:i]+css+s[i+len("</style>"):]

js=r"""
/* ---- v44 접근성: 이름 없는 입력칸에 이름 붙이기, 서가 지도 찾기 ---- */
{const nm=e=>!!(e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||(e.labels&&e.labels.length)||e.closest('label')||e.title);
 const cut=t=>String(t||'').replace(/\s+/g,' ').trim().slice(0,60);
 const fix={tdSort:'정렬 순서'};
 const lab=e=>{
  if(fix[e.id]){e.setAttribute('aria-label',fix[e.id]);return}
  const cr=e.closest('.coltpl .cr');if(cr){const src=cut((cr.querySelector('.src')||{}).textContent);e.setAttribute('aria-label',(e.type==='checkbox'?'엑셀에 넣기: ':'엑셀 열 이름: ')+src);return}
  {const pv=e.previousElementSibling;if(pv&&pv.tagName==='SELECT'&&nm(pv)){e.setAttribute('aria-label',cut((pv.getAttribute('aria-label')||'')+' 정렬 방향'));return}}
  const fg=e.closest('div');const lb=fg&&fg.parentElement&&[...fg.parentElement.children].find(c=>c.classList&&c.classList.contains('lbl'))||e.parentElement&&e.parentElement.querySelector(':scope>.lbl');
  if(lb){const sp=lb.querySelector('span[id]');if(sp){e.setAttribute('aria-labelledby',sp.id);return}const t=cut(lb.firstElementChild?lb.firstElementChild.textContent:lb.textContent);if(t){e.setAttribute('aria-label',t);return}}
  const td=e.closest('td,th');if(td){const tr=td.parentElement,tb=td.closest('table');const ci=[...tr.children].indexOf(td);
   const hd=tb&&tb.tHead&&tb.tHead.rows[0]&&tb.tHead.rows[0].children[ci];const h=cut(hd&&hd.textContent);
   const row=cut([...tr.children].filter(c=>c!==td&&!c.querySelector('input,select,textarea')).slice(0,2).map(c=>c.textContent).join(' '));
   if(e.type==='checkbox'){e.setAttribute('aria-label','선택'+(row?': '+row:''));return}
   const t=cut((h||'')+(row?' · '+row:''));if(t){e.setAttribute('aria-label',t);return}}
  const pv=e.previousElementSibling;const t=cut(pv&&!/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(pv.tagName)?pv.textContent:'');
  if(t&&!/^\d+$/.test(t)){e.setAttribute('aria-label',t);return}
  if(e.placeholder)e.setAttribute('aria-label',cut(e.placeholder))};
 let mq='',mo=false;
 const mapq=()=>{const m=document.getElementById('stMap');if(!m)return;const n=m.querySelectorAll('.cell').length;let bar=m.previousElementSibling;
  if(n<=40){if(bar&&bar.classList.contains('mapq44'))bar.remove();return}
  if(!bar||!bar.classList.contains('mapq44')){bar=document.createElement('div');bar.className='mapq44';
   bar.innerHTML='<input type="search" placeholder="서가 찾기 (예: 03 또는 03-05)" aria-label="서가 지도에서 서가 찾기"><label class="sm"><input type="checkbox"> 안 끝난 칸만</label><span class="xs mut"></span>';
   m.before(bar);const q=bar.querySelector('input[type=search]'),c=bar.querySelector('input[type=checkbox]');q.value=mq;c.checked=mo;
   q.oninput=()=>{mq=q.value;flt()};c.onchange=()=>{mo=c.checked;flt()}}
  flt()};
 const flt=()=>{const m=document.getElementById('stMap');if(!m)return;const q=mq.trim().toLowerCase();let shown=0,all=0;
  for(const tr of m.querySelectorAll('tr')){let any=false;const th=(tr.querySelector('th')||{}).textContent||'';
   for(const c of tr.querySelectorAll('.cell')){all++;const id=(c.dataset.go||c.title||c.textContent||'').toLowerCase();
    const ok=(!q||id.includes(q)||th.toLowerCase().startsWith(q))&&(!mo||!c.classList.contains('done'));c.style.display=ok?'':'none';if(ok){any=true;shown++}}
   tr.style.display=any?'':'none'}
  const sp=m.previousElementSibling&&m.previousElementSibling.querySelector('.xs');if(sp)sp.textContent=(q||mo)?`${shown} / ${all}칸`:''};
 let tm=0;const run=()=>{tm=0;try{
   for(const e of document.querySelectorAll('#main44 input:not([type=hidden]),#main44 select,#main44 textarea,.modal input:not([type=hidden]),.modal select,.modal textarea,dialog input,dialog select'))if(!nm(e))lab(e);
   mapq()}catch(e){quiet(e)}};
 new MutationObserver(()=>{if(!tm)tm=setTimeout(run,120)}).observe(document.body,{childList:true,subtree:true});run()}
"""
anchor="\n/* ---- 입력자 배정: 서가 줄(01, 02…)마다"
i=s.find(anchor); assert i>0
s=s[:i]+js+s[i:]
open(D+'final2.html','w',encoding='utf-8').write(s)
print('ok',len(s))
