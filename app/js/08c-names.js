/* ---------------- 부서명·단위과제 사전 (이름 정리) ----------------
   같은 부서·단위과제가 ‘총무과 / 총무 과 / 총무팀’처럼 섞여 입력되는 것을 막고 정리함.
   M.alias={dept:{이름:{to,t}},task:{...}}  to가 다른 이름이면 ‘이 이름은 to로 씀’, to가 자기 자신이면 ‘다른 이름이 아님(그대로 둠)’.
   목록 철(listItems)만 다룸: 대장 철의 부서·단위과제는 대장 원래 값이라 건드리지 않음. */
const NM_F={dept:'생산부서',task:'단위과제'};
const nmKey=s=>String(s??'').toLowerCase().replace(/[\s·・.,\-_/()（）[\]{}<>「」『』'"]/g,'');
const NM_END=/(과|팀|계|실|부|처|국|단|소|원|담당|담당관)$/;
function nmLev1(a,b){/* 글자 하나 차이(바뀜·빠짐·더함)인지 */
  if(a===b)return true;const la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;
  let i=0;while(i<la&&i<lb&&a[i]===b[i])i++;
  if(la===lb)return a.slice(i+1)===b.slice(i+1);
  return la>lb?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)}
function nmSimilar(a,b){const x=nmKey(a),y=nmKey(b);if(!x||!y||a===b)return false;if(x===y)return true;
  const sx=x.replace(NM_END,''),sy=y.replace(NM_END,'');
  if(sx.length>=2&&sx===sy)return true;
  return Math.min(x.length,y.length)>=5&&nmLev1(x,y)}/* 오타(글자 하나)는 긴 이름만: ‘교무과/총무과’처럼 짧은 이름의 한 글자는 다른 부서 */
const nmA=f=>{M.alias=M.alias||{dept:{},task:{}};M.alias[f]=M.alias[f]||{};return M.alias[f]};
/* 사전을 따라간 표준 이름 (사슬은 5번까지) */
function nmResolve(f,v){let s=String(v??'').trim();if(!s||!M)return s;const A=nmA(f);
  for(let i=0;i<5;i++){const a=A[s];if(!a||!a.to||a.to===s)break;s=a.to}return s}
function nmDict(f){/* 기준표 이름 */return f==='dept'?new Set(M.codes.depts||[]):new Set((M.codes.tasks||[]).map(t=>t.name).filter(Boolean))}
function nmCounts(f){const m=new Map();for(const it of listItems()){const v=String(it[f]||'').trim();if(v)m.set(v,(m.get(v)||0)+1)}return m}
let NMC=null,NMCv=-1,NMCa='';
function nmGroups(f){
  const C=nmCounts(f),D=nmDict(f),A=nmA(f);
  const names=[...new Set([...C.keys(),...D])].slice(0,3000);
  const par=names.map((_,i)=>i);const fd=i=>par[i]===i?i:(par[i]=fd(par[i]));
  for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++)if(nmSimilar(names[i],names[j]))par[fd(i)]=fd(j);
  const G=new Map();names.forEach((n,i)=>{const r=fd(i);if(!G.has(r))G.set(r,[]);G.get(r).push(n)});
  const out=[];
  for(const g of G.values()){if(g.length<2)continue;
    const used=g.filter(n=>C.get(n));if(!used.length)continue;
    /* 모두 ‘그대로 둠’이거나, 쓰인 이름이 하나뿐이고 그것이 기준표 이름이면 정리할 것이 없음 */
    /* ‘다른 이름으로 둠’이 아닌 쓰인 이름이 하나뿐이고, 그것이 기준표 이름이거나 묶음에 기준표 이름이 따로 없으면 정리할 것이 없음 */
    const nk=used.filter(n=>!(A[n]&&A[n].to===n));
    if(!nk.length)continue;
    if(nk.length===1&&(D.has(nk[0])||!g.some(n=>D.has(n)&&n!==nk[0])))continue;
    const rank=n=>(D.has(n)?1e9:0)+(C.get(n)||0);
    g.sort((a,b)=>rank(b)-rank(a)||ncmp(a,b));
    out.push({f,names:g.map(n=>({v:n,n:C.get(n)||0,dict:D.has(n),keep:!!(A[n]&&A[n].to===n)})),to:g[0]})}
  return out.sort((a,b)=>b.names.reduce((s,x)=>s+x.n,0)-a.names.reduce((s,x)=>s+x.n,0))}
function nmAll(){const ak=JSON.stringify(M.alias||{});if(NMC&&NMCv===ver&&NMCa===ak)return NMC;NMC=[...nmGroups('dept'),...nmGroups('task')];NMCv=ver;NMCa=ak;return NMC}
/* 합치기: from 이름의 목록 철을 to로 바꾸고 사전에 적음. keep 이름은 ‘다른 이름’으로 적음 */
async function nmApply(f,from,to,keep){if(!from.length&&!keep.length)return 0;
  await snapTake('이름 합치기 전',true);const t=now(),A=nmA(f);let n=0;
  const F=new Set(from);
  for(const it of listItems()){const v=String(it[f]||'').trim();if(F.has(v)&&v!==to){setF(it,f,to,t);markItem(it.id);n++}}
  for(const v of from)if(v!==to)A[v]={to,t};
  for(const v of keep)A[v]={to:v,t};
  if(A[to]&&A[to].to!==to)A[to]={to,t};/* 표준 이름이 다른 이름을 가리키던 규칙은 풂 (돌고 도는 것 막기) */
  markMeta();NMC=null;return n}
function nmMerge(w){if(!w||!w.alias||typeof w.alias!=='object')return;
  for(const f of ['dept','task']){const A=nmA(f);for(const [k,v] of safeEntries(w.alias[f])){if(!v||typeof v.to!=='string')continue;const c=A[k];if(!c||(v.t||0)>(c.t||0))A[k]={to:v.to,t:v.t||0}}}}

/* [목록 정리] > 이름 정리 */
function renderNames(){const G=nmAll();
  $('#tdCount').textContent=`비슷한 이름 ${G.length}묶음`;$('#tdPager').innerHTML='';
  const rules=['dept','task'].flatMap(f=>Object.entries(nmA(f)).map(([k,v])=>({f,k,...v}))).sort((a,b)=>b.t-a.t);
  const card=(g,gi)=>`<div class="nmg pan" data-g="${gi}">
     <div class="row" style="justify-content:space-between"><b>${esc(NM_F[g.f])}</b><span class="xs mut">표준으로 쓸 이름 하나를 고르고, 합칠 이름에 표시하세요</span></div>
     <table class="t nmt"><thead><tr><th>표준</th><th>합치기</th><th>이름</th><th class="n">철 수</th><th></th></tr></thead><tbody>
     ${g.names.map((x,i)=>`<tr><td><input type="radio" name="nmTo${gi}" value="${i}" ${x.v===g.to?'checked':''} aria-label="${esc(x.v)}을 표준으로"></td>
       <td><input type="checkbox" data-mi="${i}" ${x.v===g.to||x.keep?'':'checked'} ${x.v===g.to?'disabled':''} aria-label="${esc(x.v)} 합치기"></td>
       <td><b>${esc(x.v)}</b></td><td class="n">${x.n.toLocaleString()}</td>
       <td class="xs mut">${x.dict?'기준표':''}${x.keep?' 다른 이름으로 둠':''}</td></tr>`).join('')}
     </tbody></table>
     <div class="row"><button class="btn s p" data-a="merge">고른 표준 이름으로 합치기</button><button class="btn s" data-a="keep">모두 다른 이름 (그대로 두기)</button></div></div>`;
  $('#tdWrap').innerHTML=`<div style="padding:10px 12px">
    ${G.length?G.map(card).join(''):`<p class="mut">비슷한 부서명·단위과제가 없습니다.</p>`}
    <details class="more" style="margin-top:12px"><summary>이름 사전 (${rules.length}) — 합친 이름은 다음 입력부터 자동으로 표준 이름이 됩니다</summary>
     ${rules.length?`<table class="t"><thead><tr><th>칸</th><th>입력한 이름</th><th>쓰는 이름</th><th>정한 때</th><th></th></tr></thead><tbody>${rules.map(r=>`<tr><td>${esc(NM_F[r.f])}</td><td>${esc(r.k)}</td><td>${r.to===r.k?'<span class="mut">그대로 (다른 이름)</span>':esc(r.to)}</td><td class="xs">${fmtT(r.t)}</td><td><button class="btn s" data-rf="${r.f}" data-rk="${esc(r.k)}">규칙 지우기</button></td></tr>`).join('')}</tbody></table>
     <p class="xs mut">규칙을 지워도 이미 바꾼 철은 그대로입니다. 되돌리려면 [시작] > 자동 사본의 ‘이름 합치기 전’으로 되돌리세요.</p>`:'<p class="sm mut">아직 정한 규칙이 없습니다.</p>'}</details></div>`;
  $$('#tdWrap .nmg').forEach(el=>{const g=G[+el.dataset.g];
    const sync=()=>{const ti=+($('input[type=radio]:checked',el)||{}).value;$$('[data-mi]',el).forEach(c=>{const me=+c.dataset.mi===ti;c.disabled=me;if(me)c.checked=false})};
    $$('input[type=radio]',el).forEach(r=>r.onchange=()=>{sync();const c=$(`[data-mi]:not(:disabled)`,el);});
    $('[data-a=merge]',el).onclick=async()=>{const ti=+$('input[type=radio]:checked',el).value;const to=g.names[ti].v;
      const from=$$('[data-mi]',el).filter(c=>c.checked).map(c=>g.names[+c.dataset.mi].v);
      const keep=$$('[data-mi]',el).filter(c=>!c.checked&&!c.disabled).map(c=>g.names[+c.dataset.mi].v);
      if(!from.length)return toast('합칠 이름에 표시하세요','w');
      const k=from.reduce((s,v)=>s+(g.names.find(x=>x.v===v).n||0),0);
      const ok=await modal(`<h3>‘${esc(to)}’(으)로 합치기</h3><p class="sm">${from.map(esc).join(', ')} → <b>${esc(to)}</b> · 목록 철 ${k.toLocaleString()}철을 바꿉니다.</p><p class="xs mut">바꾸기 전에 자동 사본을 남깁니다. 앞으로 [입력]에서 이 이름을 적으면 ‘${esc(to)}’로 바뀝니다.</p>`,[{label:'취소',v:null},{label:'합치기',v:1,cls:'p'}]);
      if(!ok)return;const n=await nmApply(g.f,from,to,keep);toast(`${n.toLocaleString()}철을 ‘${to}’(으)로 바꿨습니다`);renderTidy()};
    $('[data-a=keep]',el).onclick=async()=>{await nmApply(g.f,[],g.to,g.names.map(x=>x.v));toast('다른 이름으로 두었습니다. 이 묶음은 다시 올리지 않습니다');renderTidy()}});
  $$('#tdWrap [data-rf]').forEach(b=>b.onclick=()=>{delete nmA(b.dataset.rf)[b.dataset.rk];markMeta();NMC=null;toast('규칙을 지웠습니다');renderTidy()})}

/* [입력]: 사전의 이름이면 표준 이름으로 바꾸고, 기준표·입력한 이름과 비슷하면 알려 줌 */
function nmHintEl(){let h=$('#nmHint');if(!h){h=document.createElement('div');h.id='nmHint';h.className='nmhint xs';fEl('Task').closest('.fg2').after(h)}return h}
function nmCheck(f,el){if(!M)return;const v=el.value.trim();const h=nmHintEl();h.dataset[f]='';
  const paint=()=>{h.innerHTML=['dept','task'].map(k=>h.dataset[k]||'').join('');$$('[data-nmto]',h).forEach(b=>b.onmousedown=e=>{e.preventDefault();const tg=fEl(b.dataset.nmf==='dept'?'Dept':'Task');tg.value=b.dataset.nmto;h.dataset[b.dataset.nmf]='';paint();tg.dispatchEvent(new Event('change',{bubbles:true}));checkForm()})};
  if(!v){paint();return}
  const r=nmResolve(f,v);
  if(r!==v){el.value=r;h.dataset[f]=`<div>사전에 따라 ${esc(NM_F[f])} ‘${esc(v)}’를 <b>‘${esc(r)}’</b>(으)로 바꿨습니다.</div>`;paint();return}
  const D=nmDict(f),C=nmCounts(f);if(D.has(v)||(C.get(v)||0)>=1&&!(F.mode==='edit'&&(C.get(v)||0)===1)){paint();return}
  const A=nmA(f);if(A[v]&&A[v].to===v){paint();return}
  const cand=[...new Set([...D,...C.keys()])].filter(x=>x!==v&&nmSimilar(x,v)).sort((a,b)=>(D.has(b)-D.has(a))||((C.get(b)||0)-(C.get(a)||0))).slice(0,3);
  if(cand.length)h.dataset[f]=`<div>${esc(NM_F[f])} ‘${esc(v)}’는 처음 쓰는 이름입니다. 혹시 ${cand.map(c=>`<button type="button" class="btn s" data-nmf="${f}" data-nmto="${esc(c)}">${esc(c)}</button>`).join(' ')} 인가요?</div>`;
  paint()}
fEl('Dept').addEventListener('change',()=>nmCheck('dept',fEl('Dept')));
fEl('Task').addEventListener('change',()=>nmCheck('task',fEl('Task')));

function nmHintClear(){const h=$('#nmHint');if(h){h.innerHTML='';h.dataset.dept='';h.dataset.task=''}}
