/* ===================== 표본 검수 (정확도) =====================
   입력(또는 점검)한 철 중 일부를 무작위로 뽑아 실물과 다시 대조하고 정확도를 냄.
   목록 만들기: 입력한 철의 제목·연도·부서·단위과제·보존기간·서가가 실물과 맞는지.
   대장 점검: 점검한 대장 철의 점검 결과(있음·없음·위치다름)·실제 서가·권수가 맞는지 + 대장외 철.
   M.au = {id,t,by,seed,meth,scope,ids:[…], res:{철 id:{r:'ok'|'bad',f:[틀린 칸],m:메모,t,by}}}
   작업 파일에 실려 다른 PC로 감 (같은 검수는 철마다 더 나중 결과, 다른 검수는 더 새 검수). */
const AU_F_LIST=[['title','제목'],['year','생산연도'],['dept','생산부서'],['task','단위과제'],['ret','보존기간'],['vol','권호'],['shelf','서가 위치'],['gone','실물 없음']];
const AU_F_LED=[['chk','점검 결과'],['real','실제 서가'],['qty','권수'],['pack','보존상자'],['title','제목·내용'],['gone','실물 없음']];
const auFields=()=>isLedSurvey()?AU_F_LED:AU_F_LIST;
/* 씨앗이 같으면 같은 표본 (나중에 같은 표본을 다시 보여 줄 수 있게) */
function auRng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
/* 모집단: 목록 만들기 = 목록용 철, 대장 점검 = 점검한 대장 철 + 대장외 철(권별 제외) */
function auPop(scope){return memoV('au|'+JSON.stringify(scope||null),()=>auPop0(scope))}
function auPop0(scope){let P=isLedSurvey()?live().filter(x=>isLed(x)?!!x.chk:!x.ledOf):listItems();
  if(scope&&scope.rack){const r=String(scope.rack).trim();P=P.filter(x=>String(locOf(x)||'').startsWith(r))}
  if(scope&&scope.who){const w=String(scope.who).trim();P=P.filter(x=>(isLed(x)?x.cBy:x.by)===w)}
  /* v36 C3: 입력(점검)한 날로 거르기 — 국가기록원 목록 작성 지침의 일일 표본검사. 뽑힌 철 번호(ids)가 그대로 저장되므로 이전 버전도 같은 표본을 봄 */
  if(scope&&/^\d{4}-\d{2}-\d{2}$/.test(scope.day||'')){const d0=new Date(scope.day+'T00:00:00').getTime(),d1=d0+864e5;P=P.filter(x=>{const t=isLed(x)?x.cAt:x.at;return t>=d0&&t<d1})}
  return P.sort((a,b)=>ncmp(locOf(a),locOf(b))/* v125: 검수자가 찾아갈 곳은 지금 있는 서가 */||ordOf136(a)-ordOf136(b)||ncmp(a.id,b.id))}
/* 무작위(rand) 또는 서가 순서로 고르게(sys: 계통 추출 — 첫 철만 무작위, 그다음 k철마다) */
function auDraw(n,meth,scope,seed){const P=auPop(scope);n=Math.max(1,Math.min(P.length,Math.floor(n)||0));if(!P.length)return [];
  const rnd=auRng(seed);
  if(meth==='sys'){const k=P.length/n,st=rnd()*k;const out=[];for(let i=0;i<n;i++)out.push(P[Math.min(P.length-1,Math.floor(st+i*k))].id);return out}
  const a=P.map(x=>x.id);for(let i=0;i<n;i++){const j=i+Math.floor(rnd()*(a.length-i));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)}
/* 정확도와 95% 신뢰구간 (윌슨 방법: 표본이 작거나 100%에 가까워도 범위가 0~100%를 넘지 않음) */
function auStats(au=M.au){if(!au)return null;const R=au.res||{};const done=au.ids.filter(id=>{const x=I.get(id);return x&&!x.del&&R[id]&&R[id].r}),ok=done.filter(id=>R[id].r==='ok').length,n=done.length;
  const z=1.96,p=n?ok/n:0;const den=1+z*z/n,c=n?(p+z*z/(2*n))/den:0,h=n?z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den:0;
  const byF={};for(const id of done)for(const f of (R[id].f||[]))byF[f]=(byF[f]||0)+1;
  const total=au.ids.filter(id=>{const x=I.get(id);return x&&!x.del}).length; /* v38: 뽑은 뒤 지운 철은 표본 수에서 뺌 */
  return {total,gone:au.ids.length-total,n,ok,bad:n-ok,pct:n?Math.round(p*1000)/10:0,lo:n?Math.max(0,Math.round((c-h)*1000)/10):0,hi:n?Math.min(100,Math.round((c+h)*1000)/10):0,byF}}
function auSet(id,r,f,m){const au=M.au;if(!au||!au.ids.includes(id))return;au.res=au.res||{};
  au.res[id]={r:r||"",f:r==='bad'?(f||[]):[],m:m||'',t:Math.max(now(),(au.res[id]?.t||0)+1),by:M.dev.name};au.t2=now();markMeta()}
/* 작업 파일 합치기 */
function auMerge(w){auLogMerge(w);rsMerge(w);auMerge0(w)}
function auMerge0(w){const x=w&&w.au;{const g=w&&w.auGone;if(g&&typeof g.id==='string'&&(!M.auGone||(+g.t||0)>(M.auGone.t||0))){M.auGone={id:g.id,t:+g.t||0};if(M.au&&M.au.id===g.id)M.au=null}}if(!x||!Array.isArray(x.ids)||typeof x.id!=='string'||x.seed!=null&&!Number.isFinite(+x.seed))return;
  /* v38: 이 기기에서 [새 표본]으로 버린 표본(또는 그보다 옛 표본)은 다시 들이지 않음 */
  {const g=w.auGone;if(g&&typeof g.id==='string'&&(!M.auGone||(g.t||0)>(M.auGone.t||0)))M.auGone={id:g.id,t:+g.t||0};
   if(M.auGone&&(x.id===M.auGone.id||!M.au&&(x.t||0)<=M.auGone.t))return;
   if(M.au&&M.auGone&&M.au.id===M.auGone.id)M.au=null}
  if(!M.au||M.au.id!==x.id){if(!M.au||newer(x,M.au))M.au=clone(x);return}
  const R=M.au.res||(M.au.res={});for(const [k,v] of safeEntries(x.res||{})){const c=R[k];if(!c||v.t>c.t||v.t===c.t&&((!v.r&&c.r)||!!v.r===!!c.r&&(v.r==='bad'&&c.r!=='bad'||v.r===c.r&&stable(v)>stable(c))))R[k]=clone(v)}}
const auRow=x=>isLed(x)?{no:'연번 '+(x.lsn??''),rec:`${x.chk||''}${x.chk==='위치다름'&&x.real?' → '+x.real:''}${qtyOf(x)>1?' · '+qtyOf(x)+'권':''}${hasPack(x)?' · '+packTxt(x):''}`}:{no:x.id,rec:`${x.y1&&x.y2&&x.y1!==x.y2?x.y1+'~'+x.y2:(x.y2||x.y1||'')} · ${x.dept||''}${x.task?' · '+x.task:''} · ${retL(x.ret)}`};
const AU={flt:'all',side:'fwd'};
/* v43: 검수 화면 = 위쪽 두 갈래(목록→실물 표본 검수 / 실물→목록 빠진 철 찾기). 아래 auMain에 그림 */
function renderAudit(){const box=$('#auBody');if(!box||!M)return;
  if(!$('#auSide',box)){box.innerHTML='<div class="seg43" id="auSide" role="group" aria-label="검수 방향"></div><div id="auMain"></div>'}
  const rsN=M.rs?(M.rs.picks||[]).length:0;
  $('#auSide').innerHTML=[['fwd','목록 → 실물','적힌 값이 실물과 맞는지 (정확도·합격 판정)',M.au?(auStats()?.n||0)+'/'+(auStats()?.total||0):''],['rev','실물 → 목록','서가의 철이 목록에 있는지 (빠짐 비율)',rsN?Object.keys(M.rs.res||{}).length+'/'+rsN:'']].map(([k,t,d,c])=>`<button type="button" data-side43="${k}" aria-pressed="${AU.side===k}"><b>${t}</b>${c?` <span class="cnt43">${c}</span>`:''}<small>${d}</small></button>`).join('');
  $$('[data-side43]').forEach(b=>b.onclick=()=>{AU.side=b.dataset.side43;renderAudit()});
  if(AU.side==='rev')return renderRS($('#auMain'));
  renderAuFwd()}
function renderAuFwd(){const el=$('#auMain');if(!el||!M)return;const au=M.au;
  const P=auPop(null).length;
  if(!au){el.innerHTML=`<p class="sm mut">${isLedSurvey()?'점검한 대장 철과 대장외 철':'입력한 철'} ${P.toLocaleString()}철 중 일부를 뽑아 실물과 다시 대조합니다.</p>${auForm(P)}`;auWireForm();return}
  const s=auStats(),F=auFields(),FN=Object.fromEntries(F);const R=au.res||{};
  const L=au.ids.map(id=>I.get(id)).filter(x=>x&&!x.del);const gone=au.ids.length-L.length;
  const shown=L.filter(x=>AU.flt==='all'||(AU.flt==='left'&&!(R[x.id]&&R[x.id].r))||(AU.flt==='bad'&&R[x.id]&&R[x.id].r==='bad'));
  const J=auJudge(au,s);auLogPut(au,s,J);const blind=au.mode==='blind'&&!isLedSurvey();
  el.innerHTML=`${au.plan?auVerdict(au,s,J):''}<div class="kpis"><div class="kpi"><b>${s.n?s.pct+'%':'-'}</b><span>정확도 (${s.ok}/${s.n})</span></div><div class="kpi"><b>${s.n}/${s.total}</b><span>검수한 철</span></div><div class="kpi"><b>${s.n?`${s.lo}~${s.hi}%`:'-'}</b><span>95% 신뢰구간</span></div></div>
   <p class="xs mut" style="margin:6px 0">${fmtT(au.t)} · ${esc(au.by)} · ${au.meth==='sys'?'서가 순서로 고르게':'무작위'} ${au.ids.length}철${au.scope&&au.scope.rack?` · 서가 ${esc(au.scope.rack)}…`:''}${au.scope&&au.scope.who?` · ${esc(au.scope.who)} 입력분`:''}${au.scope&&au.scope.day?` · ${esc(au.scope.day)} ${isLedSurvey()?'점검분':'입력분'}`:''} ${blind?' · <b>다시 입력 검수</b>(적힌 값을 가리고 실물을 보고 다시 입력)':''} · 씨앗 ${esc(au.seed)}${gone?` · 그 뒤 지운 철 ${gone}개는 뺌`:''}${Object.keys(s.byF).length?` · 틀린 칸: ${Object.entries(s.byF).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${esc(FN[k]||k)} ${v}`).join(', ')}`:''}</p>
   <div class="row" style="margin:4px 0 6px"><div class="seg" role="group" aria-label="보기">${[['all','전부'],['left','남은 것'],['bad','틀림']].map(([k,n])=>`<button type="button" class="btn s${AU.flt===k?' p':''}" data-auf="${k}">${n}</button>`).join('')}</div>
    <button class="btn s" id="auPrint">검수표 인쇄</button><button class="btn s" id="auXlsx">검수 결과 엑셀</button><button class="btn s w" id="auNew">새 표본</button></div>
   <div class="scroll" style="max-height:420px"><table class="t autab"><thead><tr><th>서가</th><th>번호</th><th>기록물철 (적힌 값)</th><th>대조</th></tr></thead><tbody>${shown.map(x=>{const r=R[x.id];const w=auRow(x);
     return `<tr data-id="${esc(x.id)}" class="${r&&r.r==='bad'?'aubad':r&&r.r==='ok'?'auok':''}"><td>${esc(locOf(x)||'')}</td><td><span class="idt">${esc(w.no)}</span></td><td><b>${esc(titleV(x))||'(제목 없음)'}</b>${blind?auBlindCell(x,r):`<div class="xs mut">${esc(w.rec)}</div>`}${r&&r.r==='bad'?`<div class="xs" style="color:var(--warn)">틀림: ${esc((r.f||[]).map(k=>FN[k]||k).join(', ')||'(칸 안 고름)')}${r.m?' · '+esc(r.m):''}</div>`:''}</td>
      <td class="nowrap">${blind&&!(r&&r.r)?`<button type="button" class="btn s p" data-au="cmp">비교</button>`:`<button type="button" class="btn s" data-au="ok" aria-pressed="${!!(r&&r.r==='ok')}">맞음</button><button type="button" class="btn s" data-au="bad" aria-pressed="${!!(r&&r.r==='bad')}">틀림…</button>`}</td></tr>`}).join('')||'<tr><td colspan="4" class="mut sm">해당하는 철이 없습니다</td></tr>'}</tbody></table></div>`;
  $$('[data-auf]',el).forEach(b=>b.onclick=()=>{AU.flt=b.dataset.auf;renderAudit()});
  $$('tr[data-id]',el).forEach(tr=>{const id=tr.dataset.id;
    const ok=$('[data-au=ok]',tr),bd=$('[data-au=bad]',tr),cp=$('[data-au=cmp]',tr);
    if(ok)ok.onclick=()=>{auSet(id,R[id]&&R[id].r==='ok'?'':'ok');renderAudit()};
    if(bd)bd.onclick=()=>auBad(id);if(cp){cp.onclick=()=>auBlindCmp(id,tr);tr.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.matches('[data-b]')){e.preventDefault();auBlindCmp(id,tr)}})}});
  $('#auNew').onclick=async()=>{const v=await modal(`<h3>새 표본을 뽑을까요?</h3><p class="sm">지금 검수(${s.n}/${s.total}철 대조)는 엑셀로 저장해 두세요. 새로 뽑으면 지금 결과는 이 화면에서 사라집니다.</p>`,[{label:'취소',v:null,cls:'p'},{label:'지금 결과 지우고 새로',v:1,cls:'w'}]);if(!v)return;if(M.au)M.auGone={id:M.au.id,t:now()};M.au=null;markMeta();renderAudit()};
  $('#auXlsx').onclick=auXlsx;$('#auPrint').onclick=auPrint}
function auForm(P){const n0=Math.min(P,Math.max(30,Math.ceil(P*0.05)));
  return `<div class="grid2"><label class="fld"><span>합격 판정 (허용 오류)</span><select id="auAql"><option value="">판정 안 함 (정확도만)</option>${AQL43.map(a=>`<option value="${a}"${a===CFG.audit.aql?' selected':''}>${a}% · ${a<=1?'엄격':a<=1.5?'보통':a<=2.5?'권장':'느슨'}</option>`).join('')}</select></label>
    ${isLedSurvey()?'':`<label class="fld"><span>대조 방식</span><select id="auMode"><option value="eye">눈으로 대조 (맞음·틀림)</option><option value="blind">다시 입력 (연도·보존기간·권호를 가리고 실물 보고 입력)</option></select></label>`}</div>
   <label class="sm row" style="margin:2px 0"><input type="checkbox" id="auMin3" style="width:auto;min-height:0"> 기관 최소 비율 3%보다 적으면 3%로 늘림</label>
   <div id="auPlan" class="plan43" aria-live="polite"></div>
   <div class="grid2"><div class="fld"><span id="auNL">뽑을 철 수</span><div class="row au36"><input id="auN" aria-labelledby="auNL" inputmode="numeric" value="${n0}"><button type="button" class="btn s" data-aupct="3" title="국가기록원 목록 작성 지침의 최종 표본 최소 비율">3%</button><button type="button" class="btn s" data-aupct="5">5%</button></div></div>
   <label class="fld"><span>뽑는 방법</span><select id="auM"><option value="sys">서가 순서로 고르게 (권장)</option><option value="rand">무작위</option></select></label>
   <label class="fld"><span>서가 (비우면 전부)</span><input id="auRack" placeholder="예: 01 또는 01-0"></label>
   <label class="fld"><span>${isLedSurvey()?'점검자':'입력자'} (비우면 전부)</span><input id="auWho" list="auWhoL"><datalist id="auWhoL">${[...new Set(auPop(null).map(x=>isLed(x)?x.cBy:x.by).filter(Boolean))].map(w=>`<option value="${esc(w)}">`).join('')}</datalist></label>
   <div class="fld"><span id="auDayL">${isLedSurvey()?'점검한':'입력한'} 날 (비우면 전부)</span><div class="row au36"><input id="auDay" type="date" aria-labelledby="auDayL"><button type="button" class="btn s" id="auToday">오늘</button></div></div></div>
   <p class="xs mut" id="auPopMsg" style="margin:4px 0 8px"></p>
   <button class="btn p" id="auGo">표본 뽑기</button>
   <p class="xs mut" style="margin-top:8px">보통 전체의 5%, 적어도 30철을 권합니다. 날마다 그날 입력한 철을 조금씩 보려면 [오늘]을 누르고 뽑습니다(국가기록원 지침은 최종 표본 최소 3%). 표본이 클수록 정확도의 신뢰구간이 좁아집니다. 뽑은 뒤에는 검수표를 인쇄해 서가에서 대조하거나, 화면에서 바로 [맞음]·[틀림]을 누릅니다.</p>`}
function auScope(){const day=($('#auDay')&&$('#auDay').value)||'';return Object.assign({rack:($('#auRack')&&$('#auRack').value.trim())||'',who:($('#auWho')&&$('#auWho').value.trim())||''},day?{day}:{})}
function auWireForm(){const upd=()=>{const sc=auScope(),P=auPop(sc).length;$('#auPopMsg').textContent=`대상(로트) ${P.toLocaleString()}철`;
    const pl=auPlanFor(P,sc);$('#auPlan').innerHTML=pl?auPlanTxt(pl,sc):'';if(pl)$('#auN').value=pl.n};
  ['auRack','auWho','auDay'].forEach(i=>$('#'+i).addEventListener('input',upd));['auAql','auMin3'].forEach(i=>$('#'+i).addEventListener('change',upd));upd();
  $('#auToday').onclick=()=>{$('#auDay').value=ymdOf(now());upd()};
  const nI=$('#auN');nI.addEventListener('input',()=>{if($('#auAql').value){$('#auAql').value='';upd()}});/* 수를 직접 바꾸면 판정 기준과 맞지 않으므로 판정 안 함으로 */
  $$('[data-aupct]').forEach(b=>b.onclick=()=>{const P=auPop(auScope()).length;if($('#auAql').value){$('#auAql').value='';$('#auPlan').innerHTML=''}$('#auN').value=Math.min(P,Math.max(1,Math.ceil(P*(+b.dataset.aupct)/100)))});
  $('#auGo').onclick=()=>{const sc=auScope(),n=parseInt($('#auN').value,10);const P=auPop(sc);if(!P.length)return toast('대상 철이 없습니다','n');if(!(n>0))return toast('뽑을 철 수를 적으세요','n');
    const seed=(now()%2147483647)>>>0;const ids=auDraw(n,$('#auM').value,sc,seed);
    const pl=auPlanFor(auPop(sc).length,sc);
    M.au={id:'AU'+rid(),t:now(),by:M.dev.name,seed,meth:$('#auM').value,scope:sc,ids,res:{},...(pl?{plan:pl}:{}),...($('#auMode')&&$('#auMode').value==='blind'?{mode:'blind'}:{})};markMeta();AU.flt='all';renderAudit();toast(`${ids.length}철을 뽑았습니다`)}}
async function auBad(id){const x=I.get(id);const r=(M.au.res||{})[id]||{};const F=auFields();
  const v=await modal(`<h3>틀린 곳</h3><p class="sm">${esc(titleV(x))} <span class="mut">(${esc(auRow(x).no)}, 서가 ${esc(locOf(x)||'')})</span></p>
   <div class="row">${F.map(([k,n])=>`<label class="row sm"><input type="checkbox" name="auF" value="${k}" ${(r.f||[]).includes(k)?'checked':''} style="width:auto;min-height:0"> ${n}</label>`).join('')}</div>
   <label class="fld" style="margin-top:8px"><span>메모 (실물에 적힌 값 등)</span><input id="auMm" value="${esc(r.m||'')}"></label>`,
   [{label:'취소',v:null},...(r.r?[{label:'대조 안 함으로',v:'clr'}]:[]),{label:'틀림으로',v:1,cls:'p'}]);
  if(!v)return;if(v==='clr'){auSet(id,'');return renderAudit()}
  auSet(id,'bad',$$('#modalBox input[name=auF]:checked').map(i=>i.value),($('#auMm')&&$('#auMm').value.trim())||'');renderAudit()}
async function auXlsx(){const au=M.au,s=auStats(),FN=Object.fromEntries(auFields()),R=au.res||{};
  const L=au.ids.map(id=>I.get(id)).filter(x=>x&&!x.del);
  await xlsxSave(`표본검수_${fileSafe(M.name)}_${stamp()}.xlsx`,[
   {name:'요약',cols:[{name:'항목',w:22},{name:'값',w:50,wrap:1}],rows:[['조사',M.name],['검수 종류',isLedSurvey()?'대장 점검 결과 검수':'입력 목록 검수'],['뽑은 때',fmtT(au.t)],['뽑은 사람',au.by],['뽑는 방법',au.meth==='sys'?'서가 순서로 고르게 (계통 추출)':'무작위'],['대상 범위',[au.scope&&au.scope.rack?'서가 '+au.scope.rack+'…':'',au.scope&&au.scope.who?au.scope.who+' 입력분':'',au.scope&&au.scope.day?au.scope.day+' '+(isLedSurvey()?'점검분':'입력분'):''].filter(Boolean).join(', ')||'전부'],['씨앗 (같은 표본 다시 뽑기용)',au.seed],
     ['표본 수',s.total],['검수한 철',s.n],['맞음',s.ok],['틀림',s.bad],['정확도 (%)',s.n?s.pct:''],['95% 신뢰구간 (%)',s.n?`${s.lo} ~ ${s.hi}`:''],...auXlsxPlan(au,s),...Object.entries(s.byF).sort((a,b)=>b[1]-a[1]).map(([k,v])=>['틀린 칸: '+(FN[k]||k),v])]},
   {name:'표본 검수',cols:[{name:'순번',w:6},{name:'서가',w:9},{name:'번호',w:12},{name:'기록물철 제목',w:42,wrap:1},{name:'적힌 값',w:34,wrap:1},{name:'대조',w:8},{name:'틀린 칸',w:20,wrap:1},{name:'메모',w:26,wrap:1},{name:'검수자',w:10},{name:'검수 시각',w:16},{name:'다시 입력한 값',w:26,wrap:1}],
    rows:L.map((x,i)=>{const r=R[x.id]||{};const w=auRow(x);return [i+1,locOf(x)||'',w.no,titleV(x),w.rec,r.r==='ok'?'맞음':r.r==='bad'?'틀림':'',(r.f||[]).map(k=>FN[k]||k).join(', '),r.m||'',r.by||'',r.t?fmtT(r.t):'',r.b?auBlindTxt(r.b):'']})},...auLogSheet()]);
  toast('검수 결과를 저장했습니다')}
/* v65: 25줄씩 고정 쪽이라 제목이 길어 줄이 접히면 한 장(297mm)을 넘쳐 아래 철들이 인쇄되지 않았음 → 한 표로 이어지게(머리줄은 쪽마다 반복, 쪽 번호) */
function auPrint(){const au=M.au,L=au.ids.map(id=>I.get(id)).filter(x=>x&&!x.del);const F=auFields();const pages=[];
  for(let i=0;i<L.length;i+=L.length||1)pages.push(`<div class="pg flow65"><div class="blist">${rptHead65('표본 검수표',`${esc(fmtT(au.t).slice(0,10))} 뽑음 · ${L.length}철 · 맞으면 ○, 틀리면 틀린 칸(${esc(F.map(f=>f[1]).join('·'))})을 적으세요<br>검수자: ______________ 　 검수일: ______________`)}
   <table class="au65"><thead><tr><th>순번</th><th>서가</th><th>번호</th><th>기록물철 제목 · 적힌 값</th><th style="width:10mm">○</th><th style="width:38mm">틀린 칸 · 메모</th></tr></thead><tbody>${L.map((x,k)=>{const w=auRow(x);return `<tr><td>${i+k+1}</td><td>${esc(locOf(x)||'')}</td><td>${esc(w.no)}</td><td>${esc(titleV(x))}<br><span style="font-size:2.7mm">${esc(w.rec)}</span></td><td></td><td></td></tr>`}).join('')}</tbody></table></div></div>`);
  doPrint(pages.join(''))}
