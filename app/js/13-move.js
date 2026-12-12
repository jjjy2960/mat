/* ===================== 이동 (서가에서 다른 서가로) =====================
   1) 계획: 서가 통째로(01-04 > 05-01) 또는 골라서 차례로 채우기(정렬·한 칸 철 수) → 철마다 to(옮길 서가). 칸 크기는 권 수 (실물이 여러 권인 대장 철은 qty)
   2) 옮기면서 체크: mvd(옮긴 시각)·mvBy·mvFrom. 대장에 없는 철은 서가번호(shelf)도 옮긴 곳으로 바꿈(취소하면 되돌림).
   대장 철은 대장 서가번호를 그대로 두고, 지금 위치 = 옮겼으면 to, 아니면 위치다름의 실제 서가, 아니면 대장 서가. */
SK.chk=['점검결과','t',x=>isLed(x)?(x.chk||'미점검'):'대장외'];
const locOf=it=>isLed(it)?(it.mvd&&it.to?it.to:(it.chk==='위치다름'&&it.real?it.real:it.shelf)):it.shelf;
const mvFromOf=it=>it.mvd?(it.mvFrom||''):locOf(it);
/* 옮길 수 있는 철: 지운 것·대장 ‘없음’ 빼고 */
const movable=()=>live().filter(x=>!(isLed(x)&&x.chk==='없음'));
/* 서가 목록 글자: ‘05-01~05-12’(끝 숫자만 다르면 번호를 늘려 만듦), ‘01~03’(아는 서가 중 사이), 쉼표·줄바꿈으로 여러 개 */
function shelfSpan(q,known){const K=known||[...new Set([...shelfList().map(s=>s.id),...live().map(x=>locOf(x)).filter(Boolean)])].sort(ncmp);const out=[];
  for(const part of String(q||'').split(/[,\n]+/).map(s=>s.trim()).filter(Boolean)){const m=/^(.+?)\s*[~～]\s*(.+)$/.exec(part);
    if(!m){out.push(part);continue}const a=m[1].trim(),b=m[2].trim();
    const ma=/^(.*?)(\d+)$/.exec(a),mb=/^(.*?)(\d+)$/.exec(b);
    if(ma&&mb&&ma[1]===mb[1]){const x=+ma[2],y=+mb[2];if(y<x||y-x>2000)return null;for(let k=x;k<=y;k++)out.push(ma[1]+pad(k,ma[2].length));continue}
    const inr=K.filter(s=>ncmp(s,a)>=0&&ncmp(s,b)<=0);if(!inr.length)return null;out.push(...inr)}
  return [...new Set(out)]}
/* 서가 범위에 든 철인지: 범위 글자의 서가거나, ‘01’처럼 줄 번호만 적으면 그 줄의 칸 */
function inSpan(sp,s){if(!sp)return true;if(sp.has(s))return true;for(const x of sp)if(s.startsWith(x+'-'))return true;return false}
const MV={from:'',flt:'left'};
function planPairs(txt){const lines=String(txt||'').split(/\n/).map(s=>s.trim()).filter(Boolean);let n=0;const bad=[],rep=[];const t=now();
  const L=movable();
  for(const ln of lines){const m=/^(.+?)\s*(?:>|→|->|=>)\s*(.+)$/.exec(ln);if(!m){bad.push(ln);continue}
    const A=shelfSpan(m[1]),B=shelfSpan(m[2]);if(!A||!B||!A.length||!B.length){bad.push(ln);continue}
    if(B.length!==1&&A.length!==B.length){bad.push(ln+' (보낼 칸 수와 받을 칸 수가 다름)');continue}
    let k=0;A.forEach((a,i)=>{const to=B.length===1?B[0]:B[i];if(a===to)return;for(const it of L)if(!it.mvd&&locOf(it)===a){setF(it,'to',to,t);markItem(it.id);k++}});
    rep.push(`${m[1].trim()} → ${m[2].trim()}: ${k}철`);n+=k}
  return {n,bad,rep}}
function planFill(o){const sp=o.from?shelfSpan(o.from):null;if(o.from&&!sp)return {err:'옮길 철의 서가 범위를 확인하세요 (예: 01-01~03-08)'};
  const T=shelfSpan(o.to);if(!T||!T.length)return {err:'받을 서가를 적으세요 (예: 05-01~05-12)'};
  const cap=Math.max(1,parseInt(o.cap,10)||0);if(!(parseInt(o.cap,10)>0))return {err:'한 칸에 넣을 권 수를 숫자로 적으세요'};
  const sps=sp?new Set(sp):null;
  let R=movable().filter(x=>!x.mvd&&inSpan(sps,locOf(x)));
  if(o.fk&&SK[o.fk])R=R.filter(x=>skLabel(o.fk,x)===(o.fv||''));
  let cmp;if(o.sort&&o.sort.startsWith('p:')){const p=soPreset(o.sort.slice(2));cmp=soCmp(p?p.keys:SO.keys)}else if(o.sort==='dts')cmp=soCmp(SO.keys);else cmp=(a,b)=>ncmp(locOf(a),locOf(b))||a.pos-b.pos;
  R.sort(cmp);
  /* 칸마다 권 수로 채움 (실물이 여러 권인 철은 그 권 수만큼 자리를 차지). 한 철이 칸보다 크면 그 칸에 혼자 들어감 */
  const plan=[];let i=0,used=0,cur=null,left=0,leftV=0;
  for(const x of R){const q=qtyOf(x);
    if(used>0&&used+q>cap){i++;used=0}
    if(i>=T.length){left++;leftV+=q;continue}
    if(!cur||cur[0]!==T[i]){cur=[T[i],[]];plan.push(cur)}
    cur[1].push(x);used+=q}
  return {plan,left,leftV,n:R.length,nv:R.reduce((m,x)=>m+qtyOf(x),0),cap,T}}
function movePlanned(){return live().filter(x=>x.to)}
function renderMove(){if(!M)return;const box=$('#mvBody');
  const P=movePlanned();const done=P.filter(x=>x.mvd).length;const froms=[...new Set(P.map(mvFromOf).filter(Boolean))].sort(ncmp);
  const tos=new Set(P.map(x=>x.to));
  if(!MV.from||!froms.includes(MV.from))MV.from=froms.find(f=>P.some(x=>mvFromOf(x)===f&&!x.mvd))||froms[0]||'';
  const cur=P.filter(x=>mvFromOf(x)===MV.from).sort((a,b)=>ncmp(a.to,b.to)||a.pos-b.pos);
  const shown=cur.filter(x=>MV.flt==='all'||(MV.flt==='left'?!x.mvd:!!x.mvd));
  const fk=$('#mvFk')?$('#mvFk').value:'';
  box.innerHTML=`<div class="pan"><h2 style="margin-top:0">이동 (서가에서 다른 서가로)</h2>
    <p class="sm">먼저 <b>어디서 어디로</b> 옮길지 계획을 만들고, 옮기면서 철마다 [옮김]을 누릅니다. ${LG()?'대장 철은 대장의 서가번호를 그대로 두고 ‘옮긴 곳’을 따로 적습니다 (점검 결과 엑셀에서 서가번호를 옮긴 곳으로 바꿔 낼 수 있음).':'옮긴 철의 서가번호는 옮긴 곳으로 바뀝니다 (취소하면 되돌림).'}</p>
    ${!P.length?'<p class="sm mut" style="margin:6px 0 0">아직 계획이 없습니다. 아래 ① 또는 ②로 계획을 만드세요.</p>':''}<div class="kpis${P.length?'':' hide'}"><div class="kpi"><b>${P.length.toLocaleString()}</b><span>계획한 철</span></div><div class="kpi"><b>${done.toLocaleString()}</b><span>옮김</span></div><div class="kpi"><b>${(P.length-done).toLocaleString()}</b><span>남음</span></div><div class="kpi"><b>${froms.length} → ${tos.size}</b><span>보낼 서가 → 받을 서가</span></div></div></div>
   <div class="grid2">
    <div class="pan"><h3 style="margin-top:0">계획 ① 서가 통째로</h3>
     <p class="xs mut" style="margin:0 0 6px">한 줄에 하나: <b>보낼 서가 &gt; 받을 서가</b>. 범위도 됩니다(칸 수가 같아야 함).</p>
     <textarea id="mvPairs" rows="4" placeholder="01-04 > 05-01&#10;01-05~01-08 > 05-02~05-05"></textarea>
     <div class="row" style="margin-top:6px"><button class="btn p" id="mvPairGo">계획에 넣기</button></div><div id="mvPairMsg" class="sm" style="margin-top:6px"></div></div>
    <div class="pan"><h3 style="margin-top:0">계획 ② 골라서 차례로 채우기</h3>
     <div class="grid2"><label class="fld"><span>옮길 철이 있는 서가 (비우면 전체)</span><input id="mvFrom" placeholder="예: 01-01~03-08 또는 01" value="${esc(MV.f||'')}"></label>
      <label class="fld"><span>순서</span><select id="mvSort"><option value="shelf">지금 서가 순서 그대로</option><option value="dts">부서 → 단위과제 → 보존기간 → 종료연도</option>${soOptions()}</select></label></div>
     <div class="grid2"><label class="fld"><span>이것만 (걸러내기)</span><select id="mvFk"><option value="">(걸러내지 않음)</option>${['dept','task','ret','y2',...(LG()?['chk']:[])].map(k=>`<option value="${k}" ${fk===k?'selected':''}>${SK[k][0]}</option>`).join('')}</select></label><label class="fld"><span>값</span><select id="mvFv"></select></label></div>
     <div class="grid2"><label class="fld"><span>받을 서가</span><input id="mvTo" placeholder="예: 05-01~05-12" value="${esc(MV.t||'')}"></label><label class="fld"><span>한 칸에 권 수</span><input id="mvCap" inputmode="numeric" value="${esc(MV.c||'40')}"></label></div>
     <div class="row" style="margin-top:6px"><button class="btn" id="mvPrev">미리 보기</button><button class="btn p" id="mvFillGo" disabled>계획에 넣기</button></div>
     <div id="mvPrevBox" class="sm" style="margin-top:6px"></div></div>
   </div>
   <div class="pan"><h3 style="margin-top:0">옮기면서 체크 (이동 지시서)</h3>
    ${P.length?`<div class="ibar ckbar"><div class="grp"><label for="mvSel">보낼 서가</label><button class="btn s" id="mvP">◀</button><select id="mvSel">${froms.map(f=>{const a=P.filter(x=>mvFromOf(x)===f);const d=a.filter(x=>x.mvd).length;return `<option value="${esc(f)}" ${f===MV.from?'selected':''}>${esc(f)} · ${d}/${a.length}${d===a.length?' ✓':''}</option>`}).join('')}</select><button class="btn s" id="mvN">▶</button></div>
     <div class="grp chips">${[['left','남은 것'],['done','옮긴 것'],['all','전체']].map(([k,l])=>`<button type="button" class="chip sm" data-mf="${k}" aria-pressed="${MV.flt===k}">${l}</button>`).join('')}</div>
     <div class="grp" style="margin-left:auto"><button class="btn s" id="mvAll" ${cur.some(x=>!x.mvd)?'':'disabled'}>이 서가 남은 ${cur.filter(x=>!x.mvd).length}철 모두 옮김</button></div></div>
     <table class="t mvtab"><thead><tr><th>옮김</th><th>기록물철</th><th>보낼 → 받을</th></tr></thead><tbody>${shown.map(x=>`<tr data-id="${esc(x.id)}" class="${x.mvd?'mvd':''}"><td><button type="button" class="btn s ${x.mvd?'p':''}" data-mv aria-pressed="${!!x.mvd}">${x.mvd?'✓ 옮김':'옮김'}</button></td><td><b>${esc(titleV(x))||'(제목 없음)'}</b><div class="xs mut">${isLed(x)?'연번 '+esc(x.lsn??''):'<span class="idt">'+esc(x.id)+'</span>'} · ${esc(x.dept||'')} · ${esc(x.y2||x.y1||'')} · ${esc(retL(x.ret))}${x.mvd?` · ${fmtT(x.mvd).slice(5)} ${esc(x.mvBy||'')}`:''}</div></td><td class="nw"><b>${esc(mvFromOf(x))}</b> → <b>${esc(x.to)}</b> <button type="button" class="btn s" data-un title="이 철 계획 빼기" ${x.mvd?'disabled':''}>빼기</button></td></tr>`).join('')||'<tr><td colspan="3" class="sm mut">이 보기에 맞는 철이 없습니다.</td></tr>'}</tbody></table>`:'<p class="sm mut">아직 계획이 없습니다. 위 ①이나 ②로 만드세요.</p>'}
    <div class="row" style="margin-top:10px"><button class="btn" id="mvXlsx" ${P.length?'':'disabled'}>이동 목록 엑셀 (지시서)</button><button class="btn w" id="mvClear" ${P.some(x=>!x.mvd)?'':'disabled'}>아직 안 옮긴 계획 모두 지우기</button></div></div>`;
  /* 계획 ① */
  $('#mvPairs').onkeydown=e=>e.stopPropagation();
  $('#mvPairGo').onclick=()=>{snapTake('이동 계획 전');const r=planPairs($('#mvPairs').value);$('#mvPairMsg').innerHTML=(r.rep.length?r.rep.map(esc).join('<br>'):'')+(r.bad.length?`<div class="warnbox">알아보지 못한 줄: ${r.bad.map(esc).join(' / ')}</div>`:'');if(r.n){toast(`${r.n}철을 계획에 넣었습니다`);const m=$('#mvPairMsg').innerHTML;renderMove();$('#mvPairMsg').innerHTML=m}};
  /* 계획 ② */
  const fillFv=()=>{const k=$('#mvFk').value;const s=$('#mvFv');if(!k){s.innerHTML='<option value="">—</option>';s.disabled=true;return}s.disabled=false;
    const c=new Map();for(const x of movable())if(!x.mvd){const v=skLabel(k,x);c.set(v,(c.get(v)||0)+1)}
    s.innerHTML=[...c.entries()].sort((a,b)=>ncmp(a[0],b[0])).map(([v,n])=>`<option value="${esc(v)}">${esc(v||'(빈 값)')} · ${n}철</option>`).join('')};
  fillFv();$('#mvFk').onchange=fillFv;
  let last=null;
  const opt=()=>({from:$('#mvFrom').value.trim(),to:$('#mvTo').value.trim(),cap:$('#mvCap').value.trim(),sort:$('#mvSort').value,fk:$('#mvFk').value,fv:$('#mvFv').value});
  $('#mvPrev').onclick=()=>{const o=opt();MV.f=o.from;MV.t=o.to;MV.c=o.cap;const r=planFill(o);last=null;$('#mvFillGo').disabled=true;
    if(r.err){$('#mvPrevBox').innerHTML=`<div class="warnbox">${esc(r.err)}</div>`;return}
    if(!r.n){$('#mvPrevBox').innerHTML='<div class="warnbox">조건에 맞는 철이 없습니다 (이미 옮긴 철·대장 ‘없음’은 빠짐).</div>';return}
    last={o,r};$('#mvFillGo').disabled=false;
    $('#mvPrevBox').innerHTML=`<p><b>${r.n.toLocaleString()}철${r.nv>r.n?` (${r.nv.toLocaleString()}권)`:''}</b> → 받을 서가 ${r.T.length}칸 (칸마다 ${r.cap}권까지${r.nv>r.n?', 여러 권인 철은 권 수만큼':''})${r.left?` · <b class="warn">${r.left}철(${r.leftV}권)은 자리가 모자라 계획에 들어가지 않습니다</b>`:''}${r.plan.length<r.T.length?` · 빈 칸 ${r.T.length-r.plan.length}`:''}</p>
     <div class="scroll" style="max-height:260px"><table class="t sm"><thead><tr><th>받을 서가</th><th>철</th><th>권</th><th>처음</th><th>끝</th></tr></thead><tbody>${r.plan.map(([s,a])=>`<tr><td class="nw"><b>${esc(s)}</b></td><td class="n">${a.length}</td><td class="n">${a.reduce((m,x)=>m+qtyOf(x),0)}</td><td>${esc(titleV(a[0]))}</td><td>${esc(titleV(a[a.length-1]))}</td></tr>`).join('')}</tbody></table></div>`};
  $('#mvFillGo').onclick=()=>{if(!last)return;snapTake('이동 계획 전');const t=now();let n=0;for(const [s,a] of last.r.plan)for(const it of a){if(locOf(it)===s)continue;setF(it,'to',s,t);markItem(it.id);n++}
    toast(`${n}철을 계획에 넣었습니다${last.r.left?` (자리가 모자란 ${last.r.left}철은 빠짐)`:''}`);last=null;renderMove()};
  /* 체크 */
  if(P.length){const pick=v=>{MV.from=v;renderMove()};$('#mvSel').onchange=()=>pick($('#mvSel').value);
    $('#mvP').onclick=()=>{const i=froms.indexOf(MV.from);if(i>0)pick(froms[i-1])};$('#mvN').onclick=()=>{const i=froms.indexOf(MV.from);if(i<froms.length-1)pick(froms[i+1])};
    $$('[data-mf]',box).forEach(b=>b.onclick=()=>{MV.flt=b.dataset.mf;renderMove()});
    $$('tr[data-id]',box).forEach(tr=>{const it=I.get(tr.dataset.id);$('[data-mv]',tr).onclick=()=>{setMoved(it,!it.mvd);renderMove()};$('[data-un]',tr).onclick=()=>{setF(it,'to','',now());markItem(it.id);renderMove()}});
    $('#mvAll').onclick=async()=>{const L=cur.filter(x=>!x.mvd);const v=await modal(`<h3>서가 ${esc(MV.from)}의 ${L.length}철을 모두 옮김으로</h3><p class="sm">실제로 다 옮긴 뒤에만 누르세요.</p>`,[{label:'취소',v:null,cls:'p'},{label:'모두 옮김',v:1}]);if(!v)return;for(const it of L)setMoved(it,true);renderMove();toast(`${L.length}철을 옮김으로 했습니다`)}}
  $('#mvXlsx').onclick=moveXlsx;bxRender();
  $('#mvClear').onclick=async()=>{const L=P.filter(x=>!x.mvd);const v=await modal(`<h3>아직 안 옮긴 계획 ${L.length}철을 지웁니다</h3><p class="sm">옮김으로 체크한 철은 그대로입니다.</p>`,[{label:'취소',v:null,cls:'p'},{label:'지우기',v:1,cls:'w'}]);if(!v)return;const t=now();for(const it of L){setF(it,'to','',t);markItem(it.id)}renderMove()}}
function setMoved(it,on){const t=now();
  if(on){const from=locOf(it);setF(it,'mvFrom',from,t);setF(it,'mvd',t,t);setF(it,'mvBy',M.dev.name,t);if(!isLed(it))setF(it,'shelf',it.to,t)}
  else{if(!isLed(it)&&it.mvFrom)setF(it,'shelf',it.mvFrom,t);setF(it,'mvd',null,t);setF(it,'mvBy','',t)}
  markItem(it.id)}
async function moveXlsx(){const P=movePlanned().sort((a,b)=>ncmp(mvFromOf(a),mvFromOf(b))||ncmp(a.to,b.to)||a.pos-b.pos);if(!P.length)return;
  const rows=[];let g=null;for(const x of P){const f=mvFromOf(x);if(f!==g){g=f;const a=P.filter(y=>mvFromOf(y)===f);rows.push({grp:`보낼 서가 ${f} · ${a.length}철 (옮김 ${a.filter(y=>y.mvd).length})`})}
    rows.push([f,x.to,isLed(x)?x.lsn??'':'',isLed(x)?'':x.id,titleV(x),qtyOf(x),x.dept,x.y2||x.y1||'',retL(x.ret),x.mvd?'옮김':'',x.mvd?fmtT(x.mvd):'',x.mvBy||''])}
  const byTo=new Map();for(const x of P){if(!byTo.has(x.to))byTo.set(x.to,[]);byTo.get(x.to).push(x)}
  await xlsxSave(`이동목록_${fileSafe(M.name)}_${stamp()}.xlsx`,[
   {name:'이동 목록',title:`${M.name} · 이동 목록 ${P.length}철 (옮김 ${P.filter(x=>x.mvd).length}) · ${ymd()}`,cols:[{name:'보낼 서가',w:10},{name:'받을 서가',w:10},{name:'연번',w:8},{name:'임시번호',w:10},{name:'기록물철 제목',w:46,wrap:1},{name:'권수',w:6},{name:'부서명',w:18},{name:'생산연도',w:9},{name:'보존기간',w:9},{name:'옮김',w:7},{name:'옮긴 때',w:16},{name:'옮긴 사람',w:9}],rows},
   {name:'받을 서가별',title:'받을 서가별 철 수',cols:[{name:'받을 서가',w:12},{name:'계획(철)',w:9},{name:'권',w:8},{name:'옮김',w:9},{name:'남음',w:9}],rows:[...byTo.entries()].sort((a,b)=>ncmp(a[0],b[0])).map(([s,a])=>{const d=a.filter(x=>x.mvd).length;return [s,a.length,a.reduce((m,x)=>m+qtyOf(x),0),d,a.length-d]})}]);
  toast('이동 목록 엑셀을 저장했습니다')}
