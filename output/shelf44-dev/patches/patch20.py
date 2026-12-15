# 12-15R2: 부서 통합 (조직 개편으로 합쳐진 부서를 새 부서명으로)
#  - 규칙은 기존 이름 사전(M.alias.dept)에 m:1(통합), d:통합일 로 저장 → 다른 기기와 합칠 때도 따라감
#  - [입력]에서 옛 부서명을 적으면 새 부서명으로 바뀜. 그 철만 옛 이름을 쓰는 단추 제공
#  - 목록 철: 고르면 부서명을 새 이름으로 바꿈(한 번의 일괄 작업, 되돌리기 가능, 원래 이름은 철 이력에 남음)
#  - 대장 철: 원본은 그대로, 대장 정렬·묶기·실과별 시트에서 새 부서로 묶어 보임
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)

rep('수정본 12-15R1<', '수정본 12-15R2<', 2); rep('수정본 12-15R1)<', '수정본 12-15R2)<')

# 다른 기기와 합칠 때 통합 표시와 통합일도 함께 가져옴
rep("if(!c||(v.t||0)>(c.t||0))A[k]={to:v.to,t:v.t||0}",
    "if(!c||(v.t||0)>(c.t||0))A[k]={to:v.to,t:v.t||0,...(v.m?{m:1,d:String(v.d||'').slice(0,10)}:{})}")

# 입력: 통합 규칙으로 바뀐 것을 알리고, 이 철만 옛 이름을 쓰는 단추
rep("  const r=nmResolve(f,v);",
    "  if(el.dataset.keep58&&el.dataset.keep58!==v)delete el.dataset.keep58;\n  if(el.dataset.keep58===v){h.dataset[f]=`<div>${esc(NM_F[f])} ‘${esc(v)}’를 그대로 씁니다 (이 철만).</div>`;paint();return}\n  const r=nmResolve(f,v);")
rep("if(r!==v){el.value=r;h.dataset[f]=`<div>사전에 따라 ${esc(NM_F[f])} ‘${esc(v)}’를 <b>‘${esc(r)}’</b>(으)로 바꿨습니다.</div>`;paint();return}",
    "if(r!==v){el.value=r;const mg=nmA(f)[v]?.m;h.dataset[f]=`<div>${mg?'부서 통합':'이름 사전'}에 따라 ${esc(NM_F[f])} ‘${esc(v)}’를 <b>‘${esc(r)}’</b>(으)로 바꿨습니다. <button type=\"button\" class=\"btn s\" data-nmf=\"${f}\" data-nmto=\"${esc(v)}\" data-keep58=\"1\">이 철은 ‘${esc(v)}’ 그대로</button></div>`;paint();return}")
rep("const tg=fEl(b.dataset.nmf==='dept'?'Dept':'Task');tg.value=b.dataset.nmto;",
    "const tg=fEl(b.dataset.nmf==='dept'?'Dept':'Task');tg.value=b.dataset.nmto;if(b.dataset.keep58)tg.dataset.keep58=b.dataset.nmto;else delete tg.dataset.keep58;")
rep("dept:nmResolve('dept',fEl('Dept').value.trim())",
    "dept:(fEl('Dept').dataset.keep58&&fEl('Dept').dataset.keep58===fEl('Dept').value.trim()?fEl('Dept').value.trim():nmResolve('dept',fEl('Dept').value.trim()))")
rep("fEl('Dept').value=v.dept||'';", "fEl('Dept').value=v.dept||'';delete fEl('Dept').dataset.keep58;")

# 대장·목록 정렬과 실과별 시트: 통합 뒤 부서로 묶기
rep("dept:['생산부서(실과)',x=>String(x.dept||'').trim(),(a,b)=>ncmpE(a.dept,b.dept)]",
    "dept:['생산부서(실과)',x=>dNow58(x.dept),(a,b)=>ncmpE(dNow58(a.dept),dNow58(b.dept))]")
rep("dept:['생산부서','t',x=>x.dept]", "dept:['생산부서','t',x=>dNow58(x.dept)]")
rep("function split45(R){const m=new Map();for(const x of R){const d=String(x.dept||'').trim();",
    "function split45(R){const m=new Map();for(const x of R){const d=dNow58(x.dept);")
rep("JSON.stringify([ver,keys,S44.level])", "JSON.stringify([ver,keys,S44.level,dSig58()])")
rep("<td>${esc(x.dept||'')}</td>",
    "<td>${esc(x.dept||'')}${x.dept&&dNow58(x.dept)!==String(x.dept).trim()?'<br><small class=\"mut\">→ '+esc(dNow58(x.dept))+'</small>':''}</td>")

# 이름 정리 화면: 부서 통합 단추, 규칙 목록에 통합 표시
rep("$('#tdWrap').innerHTML=`<div style=\"padding:10px 12px\">",
    "$('#tdWrap').innerHTML=`<div style=\"padding:10px 12px\"><div class=\"row\" style=\"justify-content:space-between;margin-bottom:8px\"><span class=\"sm mut\">조직 개편으로 부서가 합쳐졌다면</span><button type=\"button\" class=\"btn s p\" id=\"dm58\">부서 통합</button></div>")
rep("<td>${r.to===r.k?'<span class=\"mut\">그대로 (다른 이름)</span>':esc(r.to)}</td>",
    "<td>${r.to===r.k?'<span class=\"mut\">그대로 (다른 이름)</span>':esc(r.to)}${r.m?' <span class=\"xs mut\">부서 통합'+(r.d?' · '+esc(r.d):'')+'</span>':''}</td>")
rep("  $$('#tdWrap [data-rf]').forEach(b=>b.onclick=",
    "  $('#dm58')&&($('#dm58').onclick=()=>deptMerge58());\n  $$('#tdWrap [data-rf]').forEach(b=>b.onclick=")

# 대장 정렬: 동의어 추천 옆에 부서 통합
rep("<button class=\"btn\" id=\"s44xl\" style=\"align-self:flex-end\" ${all.length?'':'disabled'}>엑셀 저장 (${all.length.toLocaleString()}철)</button>",
    "<button class=\"btn\" id=\"s44xl\" style=\"align-self:flex-end\" ${all.length?'':'disabled'}>엑셀 저장 (${all.length.toLocaleString()}철)</button>${[S44.k1,S44.k2,S44.k3].includes('dept')&&uiMode()==='admin'?'<button class=\"btn\" id=\"dm58c\" type=\"button\" style=\"align-self:flex-end\">부서 통합</button>':''}")
rep("$('#meaning52').onclick=", "$('#dm58c')&&($('#dm58c').onclick=()=>deptMerge58());$('#meaning52').onclick=")

# 작업 도구 > 설정
rep("['설정','tool','projects rules prefs dev','']", "['설정','tool','projects rules dmerge prefs dev','']")
rep("const options=[['backupMenu','저장·백업 안내 및 실행'],", "const options=[['backupMenu','저장·백업 안내 및 실행'],['dmerge','부서 통합'],")
rep("const aliases={prefs:", "const aliases={dmerge:'부서 통합 조직 개편 실과 부서명 변경 합치기 폐지',prefs:")
rep(" rounds:()=>actions49('rounds'),", " dmerge:()=>deptMerge58(),rounds:()=>actions49('rounds'),")

# 본체
FN = r"""
/* ---------------- 12-15R2 부서 통합 ----------------
   옛 부서명 → 새 부서명 규칙을 이름 사전(M.alias.dept)에 m:1로 적는다.
   목록 철은 고르면 새 이름으로 바꾸고(일괄 작업 하나, 원래 이름은 철 이력), 대장 철은 원본을 두고 묶을 때만 새 이름을 쓴다. */
const dNow58=v=>{const s=String(v??'').trim();return s&&M?nmResolve('dept',s):s};
const dSig58=()=>{if(!M)return '';const A=nmA('dept');let t=0,n=0;for(const k in A){n++;t=Math.max(t,A[k].t||0)}return n+':'+t};
function dUse58(){const m=new Map();for(const it of I.values()){if(it.del)continue;const v=String(it.dept||'').trim();if(!v)continue;const c=m.get(v)||{l:0,g:0};isLed(it)?c.g++:c.l++;m.set(v,c)}
  for(const d of M.codes.depts||[])if(!m.has(d))m.set(d,{l:0,g:0});return m}
async function deptMerge58(preset){
 if(!M)return toast('조사를 먼저 시작하세요','w');
 if(READONLY||LOCK_LOST||busyImport)return toast('작업 상태를 확인하세요','w');
 if(!AccessQ.allow('부서 통합'))return;
 const use=dUse58(),dict=new Set(M.codes.depts||[]),A=nmA('dept'),sel=new Set(preset||[]);
 const names=[...use.keys()].sort((a,b)=>(dict.has(a)-dict.has(b))||((use.get(b).l+use.get(b).g)-(use.get(a).l+use.get(a).g))||ncmp(a,b));
 const rules=Object.entries(A).filter(([k,v])=>v.m&&v.to!==k).sort((a,b)=>(b[1].t||0)-(a[1].t||0));
 const done=modal(`<h3>부서 통합</h3>
  <p class="sm">조직 개편으로 합쳐진 부서를 새 부서명으로 묶습니다. 정해 두면 [입력]에서 옛 부서명을 적어도 새 부서명으로 바뀝니다.</p>
  <label class="fld"><span>통합 후 부서</span><input id="to58" list="dl58" autocomplete="off" placeholder="예: 행정지원과" maxlength="60"></label>
  <datalist id="dl58">${names.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  <div class="fld"><span>합칠 옛 부서${dict.size?' <small class="mut">기준표에 없는 이름을 위에 둡니다</small>':''}</span>
   <input type="search" id="q58" placeholder="부서명 찾기" aria-label="합칠 부서 찾기">
   <div id="list58" class="list58" role="group" aria-label="합칠 옛 부서"></div></div>
  <label class="fld"><span>통합일 <small class="mut">선택 · 기록용</small></span><input type="date" id="d58"></label>
  <label class="chk58"><input type="checkbox" id="rw58" checked> 목록 철의 부서명도 새 이름으로 바꾸기<br><small class="mut">원래 이름은 철 이력에 남고 [되돌리기]로 되돌릴 수 있습니다. 대장 철은 원본을 두고 새 부서로 묶어 보여 줍니다.</small></label>
  <p id="sum58" role="status" class="sum58"></p>
  ${rules.length?`<details class="more"><summary>정해 둔 부서 통합 (${rules.length})</summary><table class="t"><tbody>${rules.map(([k,v])=>`<tr><td>${esc(k)}</td><td>→ ${esc(v.to)}</td><td class="xs mut">${esc(v.d||fmtT(v.t))}</td><td><button type="button" class="btn s" data-rm58="${esc(k)}">규칙 지우기</button></td></tr>`).join('')}</tbody></table><p class="xs mut">규칙을 지워도 이미 바꾼 목록 철은 그대로입니다.</p></details>`:''}`,
  [{label:'취소',v:null},{label:'통합',v:1,cls:'p'}]);
 const ok=$('#modalBox .acts [data-i="1"]'),list=$('#list58'),to=$('#to58'),q=$('#q58');
 const paint=()=>{const k=clean52(q.value),t=to.value.trim();
  list.innerHTML=names.filter(n=>!k||clean52(n).includes(k)||sel.has(n)).slice(0,200).map(n=>{const c=use.get(n),r=A[n]&&A[n].to!==n?A[n].to:'',me=n===t;
   return `<label class="row58${me?' me58':''}"><input type="checkbox" value="${esc(n)}" ${sel.has(n)&&!me?'checked':''} ${me?'disabled':''}><b>${esc(n)}</b><span class="xs mut">${[c.l?'목록 '+c.l+'철':'',c.g?'대장 '+c.g+'철':'',!c.l&&!c.g?'철 없음':'',!dict.size||dict.has(n)?'':'기준표에 없음',r?'지금 → '+r:'',me?'통합 후 부서':''].filter(Boolean).join(' · ')}</span></label>`}).join('')||'<p class="sm mut">찾는 부서가 없습니다.</p>';
  sum()};
 const sum=()=>{const t=to.value.trim();sel.delete(t);const from=[...sel];let l=0,g=0;for(const n of from){const c=use.get(n)||{l:0,g:0};l+=c.l;g+=c.g}
  const msg=$('#sum58');ok.disabled=!t||!from.length;
  if(!t){msg.textContent='통합 후 부서명을 적으세요.';return}
  if(!from.length){msg.textContent='합칠 옛 부서를 하나 이상 고르세요.';return}
  const moved=from.filter(n=>A[n]?.to&&A[n].to!==n&&A[n].to!==t);
  msg.innerHTML=`<b>${from.map(esc).join(', ')}</b> → <b>${esc(t)}</b>`+(l?` · 목록 ${l.toLocaleString()}철${$('#rw58').checked?' 바꿈':' 그대로 둠'}`:'')+(g?` · 대장 ${g.toLocaleString()}철은 원본을 두고 새 부서로 묶어 보임`:'')+(!l&&!g?' · 지금 철은 없고 앞으로 입력하는 철에 적용':'')+(moved.length?`<br><span class="warn58">${moved.map(n=>esc(n)+'은(는) 지금 ‘'+esc(A[n].to)+'’로 통합돼 있습니다. 새 통합으로 바꿉니다.').join(' ')}</span>`:'')};
 list.onchange=e=>{const v=e.target.value;if(e.target.checked)sel.add(v);else sel.delete(v);sum()};
 q.oninput=paint;to.oninput=paint;$('#rw58').onchange=sum;
 $$('#modalBox [data-rm58]').forEach(b=>b.onclick=()=>{const k=b.dataset.rm58;delete nmA('dept')[k];markMeta();NMC=null;b.closest('tr').remove();toast('‘'+k+'’ 통합 규칙을 지웠습니다');refresh58()});
 paint();setTimeout(()=>to.focus(),50);
 if(!await done)return;
 const target=to.value.trim(),from=[...sel].filter(n=>n!==target),day=$('#d58')?.value||'',rw=$('#rw58')?.checked;
 if(!target||!from.length)return;
 if(batch)return toast('다른 일괄 작업이 끝난 뒤 다시 하세요','w');
 const before={};for(const k of [...from,target])before[k]=A[k]?{...A[k]}:null;
 const F=new Set(from),t=now();let n=0,op=null;
 if(rw){const L=listItems().filter(it=>F.has(String(it.dept||'').trim()));
  if(L.length){await snapTake('부서 통합 전',true);startGroup('부서 통합 · '+from.join(', ').slice(0,40)+' → '+target);
   try{for(const it of L){if(setF(it,'dept',target,t)){markItem(it.id);n++}}}finally{endGroup()}
   op=M.batches?.[0]?.name?.startsWith('부서 통합')?M.batches[0]:null}}
 for(const v of from)A[v]={to:target,t,m:1,d:day};
 if(A[target]&&A[target].to!==target)A[target]={to:target,t};
 markMeta();NMC=null;AccessQ.event('부서 통합','',from.join(', ')+' → '+target);
 let g=0;for(const it of I.values())if(!it.del&&isLed(it)&&F.has(String(it.dept||'').trim()))g++;
 refresh58();
 toast(`${from.join(', ')} → ${target} · 목록 ${n.toLocaleString()}철 바꿈${g?' · 대장 '+g.toLocaleString()+'철은 새 부서로 묶어 보임':''}`,'',{label:'되돌리기',fn:()=>undo58(op,before)});
}
function undo58(op,before){
 if(!M||READONLY||LOCK_LOST||batch)return toast('작업 상태를 확인하세요','w');
 const A=nmA('dept');for(const [k,v] of Object.entries(before)){if(v)A[k]=v;else delete A[k]}
 let n=0,skip=0;
 if(op){startGroup('부서 통합 되돌리기');try{for(const r of op.rows){const a=I.get(r.id);if(!a||a.revision?.id!==r.rev){skip++;continue}if(setF(a,'dept',r.prev.dept??'')){markItem(a.id,true);n++}}}finally{endGroup()}
  M.batches=(M.batches||[]).filter(x=>x!==op)}
 markMeta();NMC=null;refresh58();toast('부서 통합을 되돌렸습니다 · 목록 '+n+'철'+(skip?' · 이후 고친 '+skip+'철은 그대로 둠':''))
}
function refresh58(){try{if(TAB==='tidy')renderTidy();else if(TAB==='check')renderCheck();else if(TAB==='out')renderOut()}catch(e){}}
"""
rep("/* [목록 정리] > 이름 정리 */", FN + "\n/* [목록 정리] > 이름 정리 */")

CSS = """
.list58{max-height:38vh;overflow:auto;border:1px solid #c9d4d2;border-radius:8px;margin-top:6px}
.row58{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 12px;min-height:44px;border-bottom:1px solid #e3e9e8;cursor:pointer}
.list58 .row58{padding:4px 12px!important;min-height:48px!important;margin:0!important}
.row58:last-child{border-bottom:0}.row58 input{width:20px;height:20px}.row58.me58{opacity:.6}
.chk58{display:block;margin:10px 0}.chk58 input{width:20px;height:20px;vertical-align:middle;margin-right:6px}
#q58,#d58{width:100%;min-height:44px;font-size:16px;padding:8px 12px;border:1px solid #b9c7c4;border-radius:8px;box-sizing:border-box;background:#fff}
.sum58{background:#eef6f4;padding:8px 10px;border-radius:8px}
"""
i = s.find('</style>')
s = s[:i] + CSS + s[i:]
open(dst, 'w', encoding='utf-8').write(s)
print('ok')
