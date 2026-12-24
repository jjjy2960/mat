/* ---------------- 12-15R2 부서 통합 ----------------
   옛 부서명 → 새 부서명 규칙을 이름 사전(M.alias.dept)에 m:1로 적는다.
   목록 철은 고르면 새 이름으로 바꾸고(일괄 작업 하나, 원래 이름은 철 이력), 대장 철은 원본을 두고 묶을 때만 새 이름을 쓴다. */
const dNow58=v=>{const s=String(v??'').trim();return s&&M?nmResolve('dept',s):s};
const tNow58=v=>{const s=String(v??'').trim();return s&&M?nmResolve('task',s):s};/* v58: 실과 통일 뒤에도 내보내기에 옛 부서명이 그대로 나왔음 → 통일된 이름으로 */
/* v135: 기준표에서 단위과제 찾기. 통합 전 이름을 적으면 저장할 때 이름만 새것으로 바뀌고, 보존기간은 앞 철에서 이어받은 값이 그대로 저장됐음(5년 단위과제가 10년으로) → 통합한 이름으로 찾음 */
function taskRow135(name,dept){const T=M.codes?.tasks||[],d=dNow58(dept),one=(L,f)=>new Set(L.map(f)).size===1,
  by=n=>{const L=T.filter(x=>x.name===n);if(!L.length)return;const r=d&&(L.find(x=>x.dept===d)||L.find(x=>x.dept&&dNow58(x.dept)===d))||L.find(x=>!x.dept)||{...L[0],dept:one(L,x=>dNow58(x.dept))?L[0].dept:'',ret:one(L,x=>x.ret)?L[0].ret:''};return r.ret==='모름'?{...r,ret:''}:r},raw=String(name??'').trim();return raw?by(tNow58(raw))||by(raw):undefined}
const dSig58=()=>{if(!M)return '';const A=nmA('dept');let t=0,n=0;for(const k in A){n++;t=Math.max(t,A[k].t||0)}return n+':'+t};
function dUse58(){const m=new Map();for(const it of I.values()){if(it.del)continue;const v=String(it.dept||'').trim();if(!v)continue;const c=m.get(v)||{l:0,g:0};isLed(it)?c.g++:c.l++;m.set(v,c)}
  for(const d of M.codes.depts||[])if(!m.has(d))m.set(d,{l:0,g:0});return m}
async function deptMerge58(preset){
 if(!M)return toast('조사를 먼저 시작하세요','n');
 if(READONLY||LOCK_LOST||busyImport)return toast(why131(),'w');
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
  const hit=names.filter(n=>!k||clean52(n).includes(k)||sel.has(n));list.innerHTML=hit.slice(0,200).map(n=>{const c=use.get(n),r=A[n]&&A[n].to!==n?A[n].to:'',me=n===t;
   return `<label class="row58${me?' me58':''}"><input type="checkbox" value="${esc(n)}" ${sel.has(n)&&!me?'checked':''} ${me?'disabled':''}><b>${esc(n)}</b><span class="xs mut">${[c.l?'목록 '+c.l+'철':'',c.g?'대장 '+c.g+'철':'',!c.l&&!c.g?'철 없음':'',!dict.size||dict.has(n)?'':'기준표에 없음',r?'지금 → '+r:'',me?'통합 후 부서':''].filter(Boolean).join(' · ')}</span></label>`}).join('')||'<p class="sm mut">찾는 부서가 없습니다.</p>';
  if(hit.length>200)list.insertAdjacentHTML('beforeend','<p class="xs mut" style="padding:8px 12px">'+(hit.length-200)+'개가 더 있습니다. [부서명 찾기]로 좁히세요.</p>');/* v140 */
  sum()};
 const sum=()=>{const t=to.value.trim();const from=[...sel].filter(n=>n!==t);  /* v39: 치는 도중 같은 이름이 되어도 고른 것을 풀지 않음 (예전엔 sel.delete로 말없이 빠짐) */let l=0,g=0;for(const n of from){const c=use.get(n)||{l:0,g:0};l+=c.l;g+=c.g}
  const msg=$('#sum58');ok.disabled=!t||!from.length;
  if(!t){msg.textContent='통합 후 부서명을 적으세요.';return}
  if(!from.length){msg.textContent='합칠 옛 부서를 하나 이상 고르세요.';return}
  const gone=A[t]?.to&&A[t].to!==t?A[t].to:'';/* v137: 통합 후 부서가 이미 다른 부서로 통합돼 있으면 그 규칙이 말없이 풀렸음 */
  const moved=from.filter(n=>A[n]?.to&&A[n].to!==n&&A[n].to!==t);
  msg.innerHTML=`<b>${from.map(esc).join(', ')}</b> → <b>${esc(t)}</b>`+(l?` · 목록 ${l.toLocaleString()}철${$('#rw58').checked?' 바꿈':' 그대로 둠'}`:'')+(g?` · 대장 ${g.toLocaleString()}철은 원본을 두고 새 부서로 묶어 보임`:'')+(!l&&!g?' · 지금 철은 없고 앞으로 입력하는 철에 적용':'')+(moved.length?`<br><span class="warn58">${moved.map(n=>esc(n)+jo131(n,'은','는')+' 지금 ‘'+esc(A[n].to)+'’로 통합돼 있습니다. 새 통합으로 바꿉니다.').join(' ')}</span>`:'')+(gone?`<br><span class="warn58">${esc(t)}${jo131(t,'은','는')} 지금 ‘${esc(gone)}’${jo131(gone,'으로','로')} 통합돼 있습니다. ${sel.has(gone)&&$('#rw58').checked?'계속하면 그 통합이 풀립니다.':`계속하면 그 통합이 풀리고, 이미 ‘${esc(gone)}’${jo131(gone,'으로','로')} 바꾼 철은 그대로 남습니다.`}</span>`:'')};
 list.onchange=e=>{const v=e.target.value;if(e.target.checked)sel.add(v);else sel.delete(v);sum()};
 q.oninput=paint;to.oninput=paint;$('#rw58').onchange=sum;
 $$('#modalBox [data-rm58]').forEach(b=>b.onclick=()=>{const k=b.dataset.rm58;nmDrop37('dept',k);markMeta();NMC=null;b.closest('tr').remove();toast('‘'+k+'’ 통합 규칙을 지웠습니다');refresh58()});
 paint();setTimeout(()=>to.focus(),50);
 if(!await done)return;
 const target=to.value.trim(),from=[...sel].filter(n=>n!==target),day=$('#d58')?.value||'',rw=$('#rw58')?.checked;
 if(!target||!from.length)return;
 if(batch)return toast('다른 일괄 작업이 끝난 뒤 다시 하세요','n');
 const before={};for(const k of [...from,target])before[k]=A[k]?{...A[k]}:null;
 const F=new Set(from),t=now();let n=0,op=null;
 if(rw){const L=listItems().filter(it=>F.has(String(it.dept||'').trim()));
  if(L.length){if(!await snapAsk115('부서 통합 전'))return;startGroup('부서 통합 · '+from.join(', ').slice(0,40)+' → '+target);
   try{for(const it of L){if(setF(it,'dept',target,t)){markItem(it.id);n++}}}finally{endGroup()}
   op=M.batches?.[0]?.name?.startsWith('부서 통합')?M.batches[0]:null}}
 for(const v of from)A[v]={to:target,t,m:1,d:day};
 if(A[target]&&A[target].to!==target)A[target]={to:target,t,u:1};
 markMeta();NMC=null;AccessQ.event('부서 통합','',from.join(', ')+' → '+target);
 let g=0;for(const it of I.values())if(!it.del&&isLed(it)&&F.has(String(it.dept||'').trim()))g++;
 refresh58();
 toast(`${from.join(', ')} → ${target} · 목록 ${n.toLocaleString()}철 바꿈${g?' · 대장 '+g.toLocaleString()+'철은 새 부서로 묶어 보임':''}`,'',{label:'되돌리기',fn:()=>undo58(op,before)});
}
function undo58(op,before){
 if(!M||READONLY||LOCK_LOST||batch)return toast(why131(),'w');
 const A=nmA('dept');for(const [k,v] of Object.entries(before)){if(v)A[k]={...v,t:Math.max(now(),(A[k]?.t||0)+1)};else nmDrop37('dept',k)} /* v37: 되돌린 때를 적어 옛 파일에 밀리지 않게 */
 let n=0,skip=0;
 if(op){/* v137: 따로 되돌려 확정한 철이 모두 '확정 뒤 바뀜'으로 남았음 → [일괄 작업 되돌리기]와 같은 길로 */const all=op.rows.length;n=UndoP.all(op).length;skip=all-n}
 markMeta();NMC=null;refresh58();toast('부서 통합을 되돌렸습니다 · 목록 '+n+'철'+(skip?' · 이후 고친 '+skip+'철은 그대로 둠':''))
}
function refresh58(){try{if(TAB==='tidy')renderTidy();else if(TAB==='check')renderCheck();else if(TAB==='out')renderOut()}catch(e){quiet(e)}}

/* [목록 정리] > 이름 정리 */
function renderNames(){const G=nmAll();
  $('#tdCount').textContent=`비슷한 이름 ${G.length}묶음`;$('#tdPager').innerHTML='';
  const rules=['dept','task'].flatMap(f=>Object.entries(nmA(f)).filter(([k,v])=>!(v.u&&v.to===k)).map(([k,v])=>({f,k,...v}))).sort((a,b)=>b.t-a.t);  /* v39: 되돌림 표시(u)는 사용자가 만든 규칙이 아니므로 숨김 */
  const card=(g,gi)=>`<div class="nmg pan" data-g="${gi}">
     <div class="row" style="justify-content:space-between"><b>${esc(NM_F[g.f])}</b><span class="xs mut">표준으로 쓸 이름 하나를 고르고, 합칠 이름에 표시하세요</span></div>
     <table class="t nmt"><thead><tr><th>표준</th><th>합치기</th><th>이름</th><th class="n">철 수</th><th></th></tr></thead><tbody>
     ${g.names.map((x,i)=>`<tr><td><input type="radio" name="nmTo${gi}" value="${i}" ${x.v===g.to?'checked':''} aria-label="${esc(x.v)}을 표준으로"></td>
       <td><input type="checkbox" data-mi="${i}" ${x.v===g.to||x.keep||x.dict||x.mg?'':'checked'} ${x.v===g.to?'disabled':''} aria-label="${esc(x.v)} 합치기"></td>
       <td><b>${esc(x.v)}</b></td><td class="n">${x.n.toLocaleString()}</td>
       <td class="xs mut">${x.dict?'기준표':''}${x.keep?' 다른 이름으로 둠':''}${x.rt?` ${x.mg?'부서 통합':'이름 사전'} → ${esc(x.rt)}`:''}</td></tr>`).join('')}
     </tbody></table>${g.names.filter(x=>x.dict).length>1?'<p class="xs warn58" style="margin:4px 0">기준표에 따로 있는 이름이 둘 이상입니다. 정말 같은 부서·단위과제일 때만 [합치기]에 표시하세요.</p>':''}${g.names.some(x=>x.mg)?'<p class="xs mut" style="margin:4px 0">부서 통합 규칙이 있는 이름은 여기서 바꾸지 않습니다. [부서 통합]에서 바꾸세요.</p>':''}
     <div class="row"><button class="btn s p" data-a="merge">고른 표준 이름으로 합치기</button><button class="btn s" data-a="keep">모두 다른 이름 (그대로 두기)</button></div></div>`;
  $('#tdWrap').innerHTML=`<div style="padding:10px 12px"><div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="sm mut">조직 개편으로 부서가 합쳐졌다면</span><button type="button" class="btn s p" id="dm58">부서 통합</button></div>
    ${G.length?G.map(card).join(''):`<p class="mut">비슷한 부서명·단위과제가 없습니다.</p>`}
    <details class="more" style="margin-top:12px"><summary>이름 사전 (${rules.length}) — 합친 이름은 다음 입력부터 자동으로 표준 이름이 됩니다</summary>
     ${rules.length?`<table class="t"><thead><tr><th>칸</th><th>입력한 이름</th><th>쓰는 이름</th><th>정한 때</th><th></th></tr></thead><tbody>${rules.map(r=>`<tr><td>${esc(NM_F[r.f])}</td><td>${esc(r.k)}</td><td>${r.to===r.k?'<span class="mut">그대로 (다른 이름)</span>':esc(r.to)}${r.m?' <span class="xs mut">부서 통합'+(r.d?' · '+esc(r.d):'')+'</span>':''}</td><td class="xs">${fmtT(r.t)}</td><td><button class="btn s" data-rf="${r.f}" data-rk="${esc(r.k)}">규칙 지우기</button></td></tr>`).join('')}</tbody></table>
     <p class="xs mut">규칙을 지워도 이미 바꾼 철은 그대로입니다. 되돌리려면 [시작] > [복구 지점]에서 ‘이름 합치기 전’으로 되돌리세요.</p>`:'<p class="sm mut">아직 정한 규칙이 없습니다.</p>'}</details></div>`;
  $$('#tdWrap .nmg').forEach(el=>{const g=G[+el.dataset.g];
    /* v137: 표준을 바꾸면 앞 표준이 합쳐지지 않고 '다른 이름'으로 굳었음 → 처음 그릴 때와 같은 규칙으로 다시 표시 */
    let was=g.names.findIndex(x=>x.v===g.to);
    const sync=()=>{const ti=+($('input[type=radio]:checked',el)||{}).value,w=g.names[was];$$('[data-mi]',el).forEach(c=>{const i=+c.dataset.mi,me=i===ti;c.disabled=me;if(me)c.checked=false;else if(i===was)c.checked=!(w.keep||w.dict||w.mg)});was=ti};
    $$('input[type=radio]',el).forEach(r=>r.onchange=()=>{sync();});
    $('[data-a=merge]',el).onclick=async()=>{const ti=+$('input[type=radio]:checked',el).value;const to=g.names[ti].v;
      const from=$$('[data-mi]',el).filter(c=>c.checked).map(c=>g.names[+c.dataset.mi].v);
      const keep=$$('[data-mi]',el).filter(c=>!c.checked&&!c.disabled).map(c=>g.names[+c.dataset.mi].v);
      if(!from.length)return toast('합칠 이름에 표시하세요','n');
      const stay=keep.filter(v=>!g.names.find(x=>x.v===v).rt);
      const k=from.reduce((s,v)=>s+(g.names.find(x=>x.v===v).n||0),0);
      const ok=await modal(`<h3>‘${esc(to)}’${jo131(to,'으로','로')} 합치기</h3><p class="sm">${from.map(esc).join(', ')} → <b>${esc(to)}</b> · 목록 철 ${k.toLocaleString()}철을 바꿉니다.</p>${stay.length?`<p class="sm">합치지 않고 그대로 둘 이름: ${stay.map(esc).join(', ')}</p>`:''}${(L=>L.length?`<p class="sm">${L.map(x=>esc(x.v)+' → '+esc(x.rt)).join(', ')}: 앞서 정한 규칙은 그대로 둡니다.</p>`:'')(g.names.filter(x=>x.rt&&keep.includes(x.v)))}<p class="xs mut">바꾸기 전에 복구 지점을 남깁니다. 앞으로 [입력]에서 이 이름을 적으면 ‘${esc(to)}’${jo131(to,'으로','로')} 바뀝니다.</p>`,[{label:'취소',v:null},{label:'합치기',v:1,cls:'p'}]);
      if(!ok)return;const n=await nmApply(g.f,from,to,keep),sk=nmApply.skipped||[];toast(sk.includes(to)?`‘${to}’에는 부서 통합 규칙이 있어 합치지 않았습니다. [부서 통합]에서 바꾸세요`:`${n.toLocaleString()}철을 ‘${to}’${jo131(to,'으로','로')} 바꿨습니다`+(sk.length?` · 부서 통합 규칙이 있는 ${sk.join(', ')}${jo131(sk.join(', '),'은','는')} 건너뜀 ([부서 통합]에서 바꾸세요)`:''),sk.length?'w':'');renderTidy()};  /* v39 */
    $('[data-a=keep]',el).onclick=async()=>{await nmApply(g.f,[],g.to,g.names.map(x=>x.v));const sk=nmApply.skipped||[];toast('다른 이름으로 두었습니다. 이 묶음은 다시 올리지 않습니다'+(sk.length?` · 부서 통합 규칙이 있는 ${sk.join(', ')}${jo131(sk.join(', '),'은','는')} 그대로 둠 ([부서 통합]에서 바꾸세요)`:''),sk.length?'w':'');renderTidy()}});  /* v39 */
  $('#dm58')&&($('#dm58').onclick=()=>deptMerge58());
  $$('#tdWrap [data-rf]').forEach(b=>b.onclick=()=>{nmDrop37(b.dataset.rf,b.dataset.rk);markMeta();NMC=null;toast('규칙을 지웠습니다');renderTidy()})}

/* [입력]: 사전의 이름이면 표준 이름으로 바꾸고, 기준표·입력한 이름과 비슷하면 알려 줌 */
function nmHintEl(){let h=$('#nmHint');if(!h){h=document.createElement('div');h.id='nmHint';h.className='nmhint xs';/* 12-15R8 보존기간 줄 아래에 둠: 부서 칸을 떠날 때 안내가 생겨도 바로 누를 보존기간 칸·칩이 밀려 내려가지 않게 */($('#moreBox')||fEl('Task').closest('.fg2')).before(h)}return h}
function nmCheck(f,el){if(!M)return;const v=el.value.trim();const h=nmHintEl();h.dataset[f]='';
  const paint=()=>{h.innerHTML=['dept','task'].map(k=>h.dataset[k]||'').join('');$$('[data-nmto]',h).forEach(b=>b.onmousedown=e=>{e.preventDefault();const tg=fEl(b.dataset.nmf==='dept'?'Dept':'Task');tg.value=b.dataset.nmto;if(b.dataset.keep58)tg.dataset.keep58=b.dataset.nmto;else delete tg.dataset.keep58;h.dataset[b.dataset.nmf]='';paint();tg.dispatchEvent(new Event('change',{bubbles:true}));checkForm()})};
  if(!v){paint();return}
  if(el.dataset.keep58&&el.dataset.keep58!==v)delete el.dataset.keep58;
  if(el.dataset.keep58===v){h.dataset[f]=`<div>${esc(NM_F[f])} ‘${esc(v)}’${jo131(v,'을','를')} 그대로 씁니다 (이 철만).</div>`;paint();return}
  const r=nmResolve(f,v);
  if(r!==v){el.value=r;const mg=nmA(f)[v]?.m;h.dataset[f]=`<div>${mg?'부서 통합':'이름 사전'}에 따라 ${esc(NM_F[f])} ‘${esc(v)}’${jo131(v,'을','를')} <b>‘${esc(r)}’</b>${jo131(r,'으로','로')} 바꿨습니다. <button type="button" class="btn s" data-nmf="${f}" data-nmto="${esc(v)}" data-keep58="1">이 철은 ‘${esc(v)}’ 그대로</button></div>`;paint();return}
  const D=nmDict(f),C=nmCounts(f);if(D.has(v)||(C.get(v)||0)>=1&&!(F.mode==='edit'&&(C.get(v)||0)===1)){paint();return}
  const A=nmA(f);if(nmKeep39(A,v)){paint();return}  /* v39: 되돌림 표시(u)는 ‘그대로 둠’이 아님 */
  const cand=[...new Set([...D,...C.keys()])].filter(x=>x!==v&&nmSimilar(x,v)).sort((a,b)=>(D.has(b)-D.has(a))||((C.get(b)||0)-(C.get(a)||0))).slice(0,3);
  if(cand.length)h.dataset[f]=`<div>${esc(NM_F[f])} ‘${esc(v)}’${jo131(v,'은','는')} 처음 쓰는 이름입니다. 혹시 ${cand.map(c=>`<button type="button" class="btn s" data-nmf="${f}" data-nmto="${esc(c)}">${esc(c)}</button>`).join(' ')} 인가요?</div>`;
  paint()}
fEl('Dept').addEventListener('change',()=>nmCheck('dept',fEl('Dept')));
fEl('Task').addEventListener('change',()=>nmCheck('task',fEl('Task')));

function nmHintClear(){const h=$('#nmHint');if(h){h.innerHTML='';h.dataset.dept='';h.dataset.task=''}}
