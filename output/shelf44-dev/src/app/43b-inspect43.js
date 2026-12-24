/* ===================== v43: 검수 화면 보강 =====================
   1) 합격 판정: 로트(입력자·날짜·서가 범위)의 크기와 허용 오류(AQL)로 표본 수와 합격 개수를 정함.
      ISO 2859-1(KS Q ISO 2859-1) 일반 검사 수준 II, 1회 샘플링의 보통 검사 표를 씀.
      입력자별로 최근 5로트 중 2로트가 재검이면 '강화'(허용 오류를 한 단계 낮춘 표). 5로트 연속 합격이면 다시 보통.
      ※ 강화는 ISO 강화 표(II-B)를 그대로 옮긴 것이 아니라 한 단계 엄한 AQL을 쓰는 근사입니다.
   2) 다시 입력 검수: 적힌 연도·보존기간·권호를 가리고 실물을 보고 다시 쳐서 자동 비교(눈 대조보다 오류를 더 잘 찾음).
   3) 실물 → 목록(역방향 표본): 앱이 서가와 '왼쪽에서 k번째'를 정해 주면 그 철이 목록에 있는지 판정해 빠짐 비율을 냄.
   M.auLog=[{id,t,who,day,rack,N,n,ac,bad,pass,lvl,aql}]   M.rs={id,t,by,seed,rack,picks:[{s,k,c}],res:{순번:{r:'found'|'miss'|'empty',id,ws,m,t,by}}} */
const AQL43=[0.65,1.0,1.5,2.5,4.0];
const AQLALL43=[0.25,0.4,0.65,1.0,1.5,2.5,4.0],AQLBASE43=[7,6,5,4,3,2,1];
const ISON43=[2,3,5,8,13,20,32,50,80,125,200,315,500,800,1250,2000];
const ISOLOT43=[8,15,25,50,90,150,280,500,1200,3200,10000,35000,150000,500000];  /* 일반 수준 II: 이 크기까지가 A,B,C… */
const ISOAC43=[1,2,3,5,7,10,14,21];
function isoPlan43(N,aql){let li=ISOLOT43.findIndex(v=>N<=v);if(li<0)li=14;
  const ai=AQLALL43.indexOf(aql),base=AQLBASE43[ai<0?5:ai];let row,ac;
  if(li<=base+1){row=base;ac=0}                   /* 화살표 ↓·↑: Ac 0 인 줄 */
  else if(li===base+2){row=base+3;ac=1}            /* ↓: Ac 1 인 줄 */
  else if(li-base<=10){row=li;ac=ISOAC43[li-base-3]}
  else{row=base+10;ac=21}
  row=Math.min(row,15);return {n:Math.min(N,ISON43[row]),ac,letter:'ABCDEFGHJKLMNPQR'[li]}}
const stricter43=a=>{const i=AQLALL43.indexOf(a);return AQLALL43[Math.max(0,i-1)]};
function auStep(who){if(!who)return 'normal';const L=(M.auLog||[]).filter(l=>l.who===who).sort((a,b)=>a.t-b.t).slice(-5);return L.filter(l=>!l.pass).length>=2?'tight':'normal'}
function auPlanFor(N,sc){const a=+($('#auAql')?.value||0);if(!a||!N)return null;const lvl=auStep(sc&&sc.who);const use=lvl==='tight'?stricter43(a):a;
  const p=isoPlan43(N,use);let n=p.n;const min3=!!$('#auMin3')?.checked;if(min3)n=Math.min(N,Math.max(n,Math.ceil(N*0.03)));
  return {N,n,ac:p.ac,aql:a,use,lvl,min3,letter:p.letter}}
function auPlanTxt(pl,sc){const who=sc&&sc.who;return `<b>로트 ${pl.N.toLocaleString()}철 → 표본 ${pl.n.toLocaleString()}철</b> · 틀린 철이 <b>${pl.ac}개까지면 합격</b>, ${pl.ac+1}개면 재검
  <small>ISO 2859-1 일반 수준 II · 글자 ${pl.letter} · ${pl.lvl==='tight'?`<b class="warnmsg">강화 단계</b>(${esc(who)}의 최근 5로트 중 2로트 이상 재검 → 허용 오류 ${pl.use}%로 엄하게)`:'보통 단계'}${pl.min3?' · 기관 최소 3% 적용':''}${pl.n>=pl.N?' · 로트가 작아 전부 봅니다':''}${who?'':' · 입력자를 정하면 그 사람의 단계(보통·강화)를 따집니다'}</small>`}
function auJudge(au,s){if(!au||!au.plan||!s)return null;if(s.bad>au.plan.ac)return 'fail';if(s.n>=s.total&&s.total>0)return 'pass';return 'open'}
function auVerdict(au,s,J){const p=au.plan,left=p.ac-s.bad+1;
  return `<div class="verdict43 v-${J}" role="status"><b>${J==='pass'?'합격':J==='fail'?'재검':'판정 중'}</b><div><span>로트 ${p.N.toLocaleString()}철 · 표본 ${s.total}철 중 ${s.n}철 봄 · 틀린 철 <b>${s.bad}</b> / 허용 ${p.ac}${p.lvl==='tight'?' · 강화 단계':''}</span>
   <small>${J==='fail'?'이 로트는 받아들이지 않습니다. 입력자가 로트 전체를 다시 확인해 고친 뒤 [새 표본]으로 다시 검수하세요.':J==='pass'?'이 로트를 받아들입니다. 틀린 철은 고쳐 두세요.':`앞으로 틀린 철이 ${left}개 더 나오면 재검입니다.`}</small></div></div>`}
function auLogPut(au,s,J){if(!au||!au.plan)return;M.auLog=M.auLog||[];const i=M.auLog.findIndex(l=>l.id===au.id);
  if(J!=='pass'&&J!=='fail'){if(i>=0){M.auLog.splice(i,1);markMeta()}return}
  const sc=au.scope||{},e={id:au.id,t:now(),who:sc.who||'',day:sc.day||'',rack:sc.rack||'',N:au.plan.N,n:s.total,ac:au.plan.ac,bad:s.bad,pass:J==='pass',lvl:au.plan.lvl,aql:au.plan.aql};
  const o=i>=0?M.auLog[i]:null;if(o&&o.pass===e.pass&&o.bad===e.bad&&o.n===e.n)return;if(i>=0)M.auLog[i]=e;else M.auLog.push(e);markMeta()}
function auLogMerge(w){const L=w&&w.auLog;if(!Array.isArray(L))return;M.auLog=M.auLog||[];
  for(const e of L){if(!e||typeof e.id!=='string'||!Number.isFinite(+e.t))continue;const i=M.auLog.findIndex(l=>l.id===e.id);if(i<0)M.auLog.push(clone(e));else if((+e.t)>(M.auLog[i].t||0))M.auLog[i]=clone(e)}}
function auXlsxPlan(au,s){if(!au.plan)return [];const p=au.plan,J=auJudge(au,s);return [['합격 판정',J==='pass'?'합격':J==='fail'?'재검':'판정 중'],['로트 크기',p.N],['허용 오류 (AQL %)',p.aql+(p.use!==p.aql?` (강화: ${p.use})`:'')],['합격 개수 (이하)',p.ac],['단계',p.lvl==='tight'?'강화':'보통'],['기준','ISO 2859-1 일반 수준 II 1회 샘플링'+(p.min3?' · 기관 최소 3%':'')]]}
function auLogSheet(){const L=(M.auLog||[]).slice().sort((a,b)=>a.t-b.t);if(!L.length)return [];
  return [{name:'로트 판정 기록',cols:[{name:'판정 시각',w:16},{name:'입력자',w:10},{name:'날짜',w:11},{name:'서가',w:9},{name:'로트',w:8},{name:'표본',w:7},{name:'틀림',w:7},{name:'허용',w:7},{name:'단계',w:7},{name:'판정',w:7}],rows:L.map(l=>[fmtT(l.t),l.who,l.day,l.rack,l.N,l.n,l.bad,l.ac,l.lvl==='tight'?'강화':'보통',l.pass?'합격':'재검'])}]}
/* ---------- 다시 입력 검수 ---------- */
const BL43=[['y1','생산연도 시작','year'],['y2','종료','year'],['ret','보존기간','ret'],['vol','권호','vol']];
const nY43=v=>String(v??'').replace(/\D/g,''),nV43=v=>String(v??'').trim().replace(/\s+/g,' ');
const bNorm43=(k,v)=>k==='ret'?normRet(v):k==='vol'?nV43(v):nY43(v);
function auBlindTxt(b){return BL43.map(([k,n])=>b[k]?n+' '+(k==='ret'?retL(b[k]):b[k]):'').filter(Boolean).join(' · ')||'(모두 빈칸)'}
function auBlindCell(x,r){if(r&&r.r){const w=auRow(x);return `<div class="xs mut">적힌 값: ${esc(w.rec)}${r.b?`<br>다시 입력: ${esc(auBlindTxt(r.b))}`:''}</div>`}
  return `<div class="blind43">${BL43.map(([k,n])=>k==='ret'?`<label>${n}<select data-b="ret"><option value="">-</option>${RET.map(v=>`<option value="${v}">${retL(v)}</option>`).join('')}</select></label>`:`<label>${n}<input data-b="${k}" ${k==='vol'?'':'inputmode="numeric" maxlength="4"'} autocomplete="off"></label>`).join('')}</div>`}
async function auBlindCmp(id,tr){const x=I.get(id);if(!x)return;const b={};for(const [k] of BL43){const e=$(`[data-b=${k}]`,tr);b[k]=e?e.value.trim():''}
  const diff=BL43.filter(([k])=>bNorm43(k,b[k])!==bNorm43(k,x[k]));
  const put=(r,f)=>{auSet(id,r,f);if(M.au?.res?.[id])M.au.res[id].b=b; /* v85: auSet이 기록을 지운 경우 .b 대입에서 멈췄음 */markMeta();renderAudit()};
  if(!diff.length){put('ok');toast('다시 입력한 값이 적힌 값과 같습니다');return}
  const v=await modal(`<h3>적힌 값과 다릅니다</h3><p class="sm">${esc(titleV(x))} <span class="mut">(${esc(x.id)}, 서가 ${esc(x.shelf||'')})</span></p>
   <table class="t"><thead><tr><th>칸</th><th>적힌 값</th><th>다시 입력</th></tr></thead><tbody>${diff.map(([k,n])=>`<tr><td>${n}</td><td><b>${esc(k==='ret'?retL(x[k]):x[k]??'')||'(빈칸)'}</b></td><td><b>${esc(k==='ret'?retL(b[k]):b[k])||'(빈칸)'}</b></td></tr>`).join('')}</tbody></table>
   <p class="sm">실물을 한 번 더 보고 어느 쪽이 맞는지 고르세요.</p>`,[{label:'다시 볼게요',v:null},{label:'다시 입력이 틀림 (맞음으로)',v:'ok'},{label:'적힌 값이 틀림 (틀림으로)',v:'bad',cls:'p'}]);
  if(!v)return;put(v,v==='bad'?[...new Set(diff.map(d=>d[2]))]:undefined)}
/* ---------- 실물 → 목록 (역방향 표본) ---------- */
const shelfOf43=x=>isLed(x)?locOf(x):x.shelf;
function rsShelves(rack){const m=new Map();for(const x of auPop(null)){const s=shelfOf43(x);if(!s)continue;if(rack&&!String(s).startsWith(rack))continue;if(!m.has(s))m.set(s,[]);m.get(s).push(x)}
  for(const a of m.values())a.sort((p,q)=>ordOf136(p)-ordOf136(q)||ncmp(p.id,q.id));return m}
function rsDraw(n,rack,seed){const m=rsShelves(rack);const all=[];for(const [s,a] of m)a.forEach((x,i)=>all.push({s,k:i+1,c:a.length}));if(!all.length)return [];
  const rnd=auRng(seed);n=Math.max(1,Math.min(all.length,Math.floor(n)||0));for(let i=0;i<n;i++){const j=i+Math.floor(rnd()*(all.length-i));[all[i],all[j]]=[all[j],all[i]]}
  return all.slice(0,n).sort((a,b)=>ncmp(a.s,b.s)||a.k-b.k)}   /* 서가 순서로 걷기 좋게 */
function wil43(k,n){if(!n)return {pct:0,lo:0,hi:0};const z=1.96,p=k/n,den=1+z*z/n,c=(p+z*z/(2*n))/den,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den;return {pct:Math.round(p*1000)/10,lo:Math.max(0,Math.round((c-h)*1000)/10),hi:Math.min(100,Math.round((c+h)*1000)/10)}}
function rsStats(rs=M.rs){const R=rs.res||{};let found=0,miss=0,empty=0,ws=0;for(const v of Object.values(R)){if(v.r==='found'){found++;if(v.ws)ws++}else if(v.r==='miss')miss++;else if(v.r==='empty')empty++}
  const n=found+miss;return {total:rs.picks.length,done:found+miss+empty,found,miss,empty,ws,n,...wil43(miss,n)}}
function rsSet(i,v){const rs=M.rs;rs.res=rs.res||{};const o=rs.res[i];if(!v){delete rs.res[i]}else rs.res[i]={...v,t:Math.max(now(),(o?.t||0)+1),by:M.dev.name};rs.t2=now();markMeta()}
function rsMerge(w){const g=w&&w.rsGone;if(g&&typeof g.id==='string'&&(!M.rsGone||(+g.t||0)>(M.rsGone.t||0))){M.rsGone={id:g.id,t:+g.t||0};if(M.rs&&M.rs.id===g.id)M.rs=null}
  const x=w&&w.rs;if(!x||typeof x.id!=='string'||!Array.isArray(x.picks))return;if(M.rsGone&&(x.id===M.rsGone.id||!M.rs&&(x.t||0)<=M.rsGone.t))return;
  if(!M.rs||M.rs.id!==x.id){if(!M.rs||newer(x,M.rs))M.rs=clone(x);return}
  const R=M.rs.res||(M.rs.res={});for(const [k,v] of safeEntries(x.res||{})){const c=R[k];if(!c||(v.t||0)>(c.t||0))R[k]=clone(v)}}
function rsResTxt(v){if(!v)return '';if(v.r==='empty')return '그 자리에 철 없음';if(v.r==='miss')return '목록에 없음'+(v.m?' · '+v.m:'');const x=I.get(v.id);return (x?`${x.id} ${titleV(x)}`:v.id||'')+(v.ws?` · 목록에는 서가 ${v.ws}`:'')}
function renderRS(el){if(!el||!M)return;const rs=M.rs;
  if(!rs){const m=rsShelves('');let N=0;for(const a of m.values())N+=a.length;
    el.innerHTML=`<p class="sm">앱이 <b>서가와 '왼쪽에서 몇 번째'</b>를 정해 주면, 그 자리의 실물 철을 꺼내 목록에 있는지 확인합니다. 목록에서 뽑는 검수로는 <b>아예 입력하지 않은 철</b>을 찾을 수 없어서 따로 봅니다.</p>
     <div class="grid2"><div class="fld"><span id="rsNL">뽑을 자리 수</span><div class="row au36"><input id="rsN" aria-labelledby="rsNL" inputmode="numeric" value="${Math.min(N,25)||''}"><button type="button" class="btn s" data-rsn="25">25</button><button type="button" class="btn s" data-rsn="50">50</button></div></div>
      <label class="fld"><span>서가 (비우면 전부)</span><input id="rsRack" placeholder="예: 01 또는 01-0"></label></div>
     <p class="xs mut" id="rsPop" style="margin:4px 0 8px">대상 서가 ${m.size.toLocaleString()}곳 · ${N.toLocaleString()}철</p>
     <button class="btn p" id="rsGo">자리 뽑기</button>
     <p class="xs mut" style="margin-top:8px">한 번에 25~50자리를 권합니다. 빠짐 비율이 10%를 넘으면 다음에는 2배로 뽑습니다. 철이 많은 서가일수록 더 자주 뽑힙니다. 결과는 작업 파일에 실려 PC로 모입니다.</p>`;
    const upd=()=>{const mm=rsShelves($('#rsRack').value.trim());let n=0;for(const a of mm.values())n+=a.length;$('#rsPop').textContent=`대상 서가 ${mm.size.toLocaleString()}곳 · ${n.toLocaleString()}철`};
    $('#rsRack').addEventListener('input',upd);$$('[data-rsn]',el).forEach(b=>b.onclick=()=>{$('#rsN').value=b.dataset.rsn});
    $('#rsGo').onclick=()=>{const rack=$('#rsRack').value.trim(),n=parseInt($('#rsN').value,10);if(!(n>0))return toast('뽑을 자리 수를 적으세요','n');
      const seed=(now()%2147483647)>>>0;const picks=rsDraw(n,rack,seed);if(!picks.length)return toast('서가가 정해진 철이 없습니다','n');
      M.rs={id:'RS'+rid(),t:now(),by:M.dev.name,seed,rack,picks,res:{}};markMeta();renderAudit();toast(`${picks.length}자리를 뽑았습니다`)};return}
  const s=rsStats(),R=rs.res||{};const flt=AU.rf||'all';
  const rows=rs.picks.map((p,i)=>({p,i,v:R[i]})).filter(o=>flt==='all'||(flt==='left'&&!o.v)||(flt==='miss'&&o.v&&o.v.r==='miss'));
  el.innerHTML=`<div class="kpis"><div class="kpi${s.n&&s.pct>10?' bad43':''}"><b>${s.n?s.pct+'%':'-'}</b><span>빠짐 비율 (${s.miss}/${s.n})</span></div><div class="kpi"><b>${s.done}/${s.total}</b><span>확인한 자리</span></div><div class="kpi"><b>${s.n?`${s.lo}~${s.hi}%`:'-'}</b><span>95% 신뢰구간</span></div></div>
   ${s.n&&s.pct>10?`<p class="sm warnmsg" role="status">빠짐 비율이 10%를 넘었습니다. 빠진 철을 입력하고, 다음 실물 표본은 2배(${Math.min(999,s.total*2)}자리)로 뽑으세요.</p>`:''}
   <p class="xs mut" style="margin:6px 0">${fmtT(rs.t)} · ${esc(rs.by)} · ${rs.picks.length}자리${rs.rack?` · 서가 ${esc(rs.rack)}…`:''}${s.ws?` · 목록과 서가가 다른 철 ${s.ws}개`:''}${s.empty?` · 철 없는 자리 ${s.empty}개(목록 철 수가 실물보다 많을 수 있음)`:''}</p>
   <div class="row" style="margin:4px 0 6px"><div class="seg" role="group" aria-label="보기">${[['all','전부'],['left','남은 것'],['miss','빠짐']].map(([k,n])=>`<button type="button" class="btn s${flt===k?' p':''}" data-rsf="${k}">${n}</button>`).join('')}</div>
    <button class="btn s" id="rsPrint">자리표 인쇄</button><button class="btn s" id="rsXlsx">결과 엑셀</button><button class="btn s w" id="rsNew">새 표본</button></div>
   <div class="scroll" style="max-height:440px"><table class="t autab rs43"><thead><tr><th>순번</th><th>서가</th><th>자리</th><th>결과</th><th>대조</th></tr></thead><tbody>${rows.map(({p,i,v})=>`<tr data-i="${i}" class="${v?v.r==='miss'?'aubad':v.r==='found'?'auok':'auempty':''}"><td>${i+1}</td><td><b>${esc(p.s)}</b></td><td>왼쪽에서 <b class="k43">${p.k}</b>번째<div class="xs mut">목록상 이 서가 ${p.c}철</div></td><td class="sm">${esc(rsResTxt(v))}</td>
     <td class="nowrap"><button type="button" class="btn s" data-rs="found" aria-pressed="${!!(v&&v.r==='found')}">목록에 있음…</button><button type="button" class="btn s" data-rs="miss" aria-pressed="${!!(v&&v.r==='miss')}">없음</button><button type="button" class="btn s" data-rs="empty" aria-pressed="${!!(v&&v.r==='empty')}" title="그 자리에 철이 없음">빈 자리</button>${v&&v.r==='miss'&&!isLedSurvey()?`<button type="button" class="btn s p" data-rs="input">이 서가로 입력</button>`:''}</td></tr>`).join('')||'<tr><td colspan="5" class="mut sm">해당하는 자리가 없습니다</td></tr>'}</tbody></table></div>`;
  $$('[data-rsf]',el).forEach(b=>b.onclick=()=>{AU.rf=b.dataset.rsf;renderAudit()});
  $$('tr[data-i]',el).forEach(tr=>{const i=+tr.dataset.i,p=rs.picks[i];
    $$('[data-rs]',tr).forEach(b=>b.onclick=async()=>{const k=b.dataset.rs,v=R[i];
      if(k==='input'){setShelf(p.s);go('input');return}
      if(v&&v.r===k&&k!=='found'){rsSet(i,null);return renderAudit()}
      if(k==='empty'){rsSet(i,{r:'empty'});return renderAudit()}
      if(k==='miss'){const m=await modal(`<h3>목록에 없음</h3><p class="sm">서가 ${esc(p.s)} 왼쪽에서 ${p.k}번째 철</p><label class="fld"><span>실물 제목·연도 (메모)</span><input id="rsMm" value="${esc(v&&v.m||'')}"></label>`,[{label:'취소',v:null},{label:'없음으로',v:1,cls:'p'}]);
        if(!m)return;rsSet(i,{r:'miss',m:($('#rsMm')?.value||'').trim()});return renderAudit()}
      const got=await rsPick(p);if(got){rsSet(i,{r:'found',id:got.id,...(shelfOf43(got)!==p.s?{ws:shelfOf43(got)||'-'}:{})});renderAudit()}})});
  $('#rsNew').onclick=async()=>{const v=await modal(`<h3>새 실물 표본을 뽑을까요?</h3><p class="sm">지금 결과(${s.done}/${s.total}자리)는 엑셀로 저장해 두세요.</p>`,[{label:'취소',v:null,cls:'p'},{label:'지금 결과 지우고 새로',v:1,cls:'w'}]);if(!v)return;M.rsGone={id:M.rs.id,t:now()};M.rs=null;markMeta();renderAudit()};
  $('#rsXlsx').onclick=rsXlsx;$('#rsPrint').onclick=rsPrint}
/* 그 서가의 목록 철 중에서 고름. 서가에 없으면 조사 전체에서 찾음 */
async function rsPick(p){const shelf=rsShelves('').get(p.s)||[];let picked=null;
  const row=x=>`<button type="button" class="pick43" data-pk="${esc(x.id)}"><span class="idt">${esc(isLed(x)?'연번 '+(x.lsn??''):x.id)}</span> <b>${esc(titleV(x))||'(제목 없음)'}</b> <small>${esc(x.y2||x.y1||'')} · 서가 ${esc(shelfOf43(x)||'-')}</small></button>`;
  const html=q=>{q=q.trim();const t=x=>(titleV(x)+' '+x.id+' '+(x.y1||'')+' '+(x.dept||'')).toLowerCase();let A=shelf.filter(x=>!q||t(x).includes(q.toLowerCase()));let note='';
    if(q&&!A.length){A=auPop(null).filter(x=>t(x).includes(q.toLowerCase())).slice(0,30);note=A.length?'<p class="xs warnmsg">이 서가에는 없고 다른 서가에 적힌 철입니다</p>':''}
    return note+(A.slice(0,200).map(row).join('')||'<p class="sm mut">찾는 철이 없습니다. [취소] 뒤 [없음]을 누르세요.</p>')};
  const pr=modal(`<h3>서가 ${esc(p.s)} · 왼쪽에서 ${p.k}번째 철</h3><p class="sm mut">실물 제목과 같은 철을 누르세요 (목록상 ${p.k}번째 근처부터).</p><input type="search" id="pk43" placeholder="제목·번호로 찾기" autocomplete="off"><div id="pkL43" class="pk43"></div>`,[{label:'취소',v:null}]);
  const L=$('#pkL43'),fill=()=>{L.innerHTML=html($('#pk43').value);$$('[data-pk]',L).forEach(b=>b.onclick=()=>{picked=I.get(b.dataset.pk);$('#modalBox .acts button').click()});
    const near=L.querySelectorAll('[data-pk]')[Math.max(0,p.k-2)];if(near&&!$('#pk43').value)near.scrollIntoView({block:'center'})};
  $('#pk43').addEventListener('input',fill);fill();setTimeout(()=>$('#pk43')?.focus(),30);await pr;return picked}
async function rsXlsx(){const rs=M.rs,s=rsStats(),R=rs.res||{};
  await xlsxSave(`실물표본_${fileSafe(M.name)}_${stamp()}.xlsx`,[
   {name:'요약',cols:[{name:'항목',w:24},{name:'값',w:50,wrap:1}],rows:[['조사',M.name],['검수 종류','실물 → 목록 (역방향 표본)'],['뽑은 때',fmtT(rs.t)],['뽑은 사람',rs.by],['대상 서가',rs.rack?rs.rack+'…':'전부'],['씨앗',rs.seed],['뽑은 자리',s.total],['확인한 자리',s.done],['목록에 있음',s.found],['목록에 없음',s.miss],['빈 자리',s.empty],['목록과 서가가 다른 철',s.ws],['빠짐 비율 (%)',s.n?s.pct:''],['95% 신뢰구간 (%)',s.n?`${s.lo} ~ ${s.hi}`:'']]},
   {name:'실물 표본',cols:[{name:'순번',w:6},{name:'서가',w:10},{name:'왼쪽에서',w:9},{name:'목록상 서가 철 수',w:10},{name:'결과',w:12},{name:'찾은 철',w:40,wrap:1},{name:'메모',w:26,wrap:1},{name:'검수자',w:10},{name:'검수 시각',w:16}],
    rows:rs.picks.map((p,i)=>{const v=R[i]||{};const x=v.id&&I.get(v.id);return [i+1,p.s,p.k,p.c,v.r==='found'?'목록에 있음':v.r==='miss'?'목록에 없음':v.r==='empty'?'빈 자리':'',x?`${x.id} ${titleV(x)}${v.ws?' (목록 서가 '+v.ws+')':''}`:'',v.m||'',v.by||'',v.t?fmtT(v.t):'']})}]);
  toast('실물 표본 결과를 저장했습니다')}
function rsPrint(){const rs=M.rs,P=rs.picks,pages=[];
  for(let i=0;i<P.length;i+=25)pages.push(`<div class="pg"><div class="blist"><h1>실물 표본 자리표 ${P.length>25?`(${i/25+1}/${Math.ceil(P.length/25)})`:''}</h1><p style="font-size:3.2mm;margin:0 0 3mm">${esc(M.name)} · ${fmtT(rs.t).slice(0,10)} 뽑음 · ${P.length}자리 · 그 자리 철의 제목을 적고, 목록에 있으면 ○ 없으면 ×</p>
   <table><thead><tr><th>순번</th><th>서가</th><th>왼쪽에서</th><th>실물 제목 · 연도</th><th style="width:12mm">○ / ×</th></tr></thead><tbody>${P.slice(i,i+25).map((p,k)=>`<tr><td>${i+k+1}</td><td>${esc(p.s)}</td><td>${p.k}번째</td><td style="height:9mm"></td><td></td></tr>`).join('')}</tbody></table>
   <p style="font-size:3mm;margin-top:4mm">검수자: ______________ 　 검수일: ______________</p></div></div>`);
  doPrint(pages.join(''))}
