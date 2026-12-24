/* ===================== 검토·확정 흐름 ===================== */
/* 철 상태: 입력됨(rv '') → 검토 중(rv 'rev', 표본 검수에서 넘김) → 확정(ok) / 되돌림(rv 'back', 사유 필수) → 고쳐 저장하면 입력됨(rvFix 시각 남김)
   대장 철은 대상이 아님(대장외 철만). 검토자는 기기 표시일 뿐 권한이 아님 */
const RV_WHY=['제목 오탈자','연도','보존기간','부서·단위과제','서가·상자','기타'];
const RV={skip:new Set()};
const rvSt=it=>it.ok?'확정':it.rv==='back'?'되돌림':it.rv==='rev'?'검토 중':'입력됨';
function rvQueue(){return tdRows().filter(x=>!x.ok&&x.rv!=='back'&&!RV.skip.has(x.id)).sort((a,b)=>(b.rv==='rev')-(a.rv==='rev'))}
function rvTodo(){if(!M)return [];const L=listItems(),me=M.dev.id,C=[];
  const back=L.filter(x=>!x.ok&&x.rv==='back'&&x.dev===me);
  if(back.length){const w=[...new Set(back.map(x=>x.rvWhy).filter(Boolean))].slice(0,3).join(' · ');
    C.push({k:'rvback',t:'되돌아온 철',b:`${back.length}철`,s:w?`사유: ${esc(w)}`:'검토자가 되돌린 내 철입니다',btn:'고치기',lv:'w',act:()=>{if(uiMode()==='field')return fixOpen62(back.map(x=>x.id));TD.filter='rvback';TD.page=0;TD.q='';TD.sel.clear();go('tidy')}})}
  if(M.dev.rv){const q=L.filter(x=>!x.ok&&x.rv!=='back').length;
    if(q)C.push({k:'rvq',t:'검토 대기',b:`${q.toLocaleString()}철`,s:'확정 또는 되돌림을 기다리는 철',btn:'검토하기',act:()=>{TD.filter='rvq';TD.page=0;TD.q='';TD.sel.clear();RV.skip.clear();go('tidy')}})}
  return C}
/* v39: 제목·연도가 비었거나 이상한 철은 확정하지 않음 ([한꺼번에 확정]과 같게) */
function rvOk(it){const f=checks().flags.get(it.id)||[];if(f.includes('need')||f.includes('year')){toast('제목·연도가 비었거나 이상한 철은 먼저 고치세요 (3 고치기)','w');return false}setOk(it,true,now());markItem(it.id);return true}
async function rvBack(it){
  const v=await modal(`<h3>${esc(it.id)} 되돌리기</h3><p class="sm">${esc(it.title||'(제목 없음)')}</p>
   <div class="row" style="flex-wrap:wrap;gap:6px">${RV_WHY.map((w,i)=>`<label class="row sm"><input type="checkbox" name="rvW" value="${esc(w)}" style="width:auto;min-height:0"> ${esc(w)}</label>`).join('')}</div>
   <label class="fld" style="margin-top:8px"><span>설명 (입력자에게 보임)</span><input id="rvMm" placeholder="예: 제목의 ‘예산서’ 오타, 종료연도 2013"></label>`,
   [{label:'취소',v:null},{label:'되돌리기',v:1,cls:'p'}]);  /* v39: Enter가 ‘취소’에 걸려 적은 사유가 사라지던 것. 사유가 있어야 실행되므로 Enter = 되돌리기 */
  if(!v)return false;
  const why=[...$$('#modalBox input[name=rvW]:checked').map(i=>i.value),($('#rvMm')&&$('#rvMm').value.trim())||''].filter(Boolean).join(' · ');
  if(!why){toast('되돌리는 사유를 하나 이상 고르거나 적으세요','n');return false}
  const t=now();if(it.ok)setOk(it,false,t);setF(it,'rv','back',t);setF(it,'rvWhy',why,t);setF(it,'rvBy',M.dev.name,t);setF(it,'rvAt',t,t);markItem(it.id);
  toast(`${it.id} 되돌림 · ${why}`);return true}
/* 되돌린 철을 고쳐 저장하면 입력됨으로 (입력 화면·정리 서랍에서 부름) */
function rvFixed(it,t){if(it&&it.rv==='back'&&!it.ok){setF(it,'rv','',t);setF(it,'rvFix',t,t);return true}return false}
/* 표본 검수에서 오류율이 높은 입력자 */
function rvAuditHigh(lim){const au=M.au;if(!au||!au.res)return [];const by=new Map();
  for(const [id,r] of Object.entries(au.res)){const it=I.get(id);if(!it||it.del/* v137: 검수 화면과 같게 */||isLed(it)||!r||!r.r)continue;const w=it.by||'?';let a=by.get(w);if(!a)by.set(w,a={w,n:0,bad:0});a.n++;if(r.r==='bad')a.bad++}
  return [...by.values()].filter(a=>a.n>=5&&a.bad/a.n>lim).map(a=>({...a,pct:Math.round(a.bad/a.n*1000)/10}))}
function rvCard(){const Q=rvQueue();const hi=rvAuditHigh(0.05);
  const hiH=hi.length?`<p class="sm" style="margin:0 0 8px">표본 검수 오류율이 5%를 넘은 입력자: ${hi.map(a=>`<b>${esc(a.w)}</b> ${a.pct}% (${a.bad}/${a.n}) <button type="button" class="btn s" data-rvall="${esc(a.w)}">그 입력자의 미확정 철 모두 검토 중으로</button>`).join(' ')}</p>`:'';
  if(!Q.length)return `<div class="pan rvcard" id="rvCard">${hiH}<p class="sm mut" style="margin:0">검토할 철이 없습니다${RV.skip.size?` (건너뛴 철 ${RV.skip.size}개 · <button type="button" class="qbtn" id="rvUnskip">다시 보기</button>)`:''}.</p></div>`;
  const it=Q[0];const fl=(checks().flags.get(it.id)||[]).filter(f=>!['unok','nobox','rvq','rvback'].includes(f));
  const kv=[['서가',it.shelf],['생산연도',[it.y1,it.y2].filter(v=>v!=null&&v!=='').join(' ~ ')],['부서',it.dept],['단위과제',it.task],['보존기간',retL(it.ret)],['권호',it.vol],['상자',it.box??''],['비고',it.note]].filter(([,v])=>v!==''&&v!=null);
  return `<div class="pan rvcard" id="rvCard">${hiH}
   <div class="row" style="justify-content:space-between;align-items:baseline"><span class="sm mut">검토 대기 ${Q.length.toLocaleString()}철 · ${esc(rvSt(it))} · ${esc(it.by||'')} ${fmtT(it.at).slice(5,16)} 입력${it.rvFix?' · <b>되돌림 뒤 수정</b>':''}</span><span class="idt">${esc(it.id)}</span></div>
   <div class="sqt" style="margin:6px 0">${esc(it.title||'(제목 없음)')}</div>
   <div class="rvkv">${kv.map(([k,v])=>`<span><small>${k}</small> ${esc(String(v))}</span>`).join('')}</div>
   ${fl.length?`<div style="margin-top:6px">${fl.map(f=>`<span class="flag ${FLAGS[f]?FLAGS[f][1]:''}">${FLAGS[f]?FLAGS[f][0]:f}</span>`).join(' ')}</div>`:''}
   <div class="sqbtns" style="margin-top:10px"><button type="button" class="btn p" id="rvOk"><kbd>1</kbd> 확정</button><button type="button" class="btn w" id="rvBack"><kbd>2</kbd> 되돌림…</button><button type="button" class="btn" id="rvEdit"><kbd>3</kbd> 고치기</button><button type="button" class="btn" id="rvSkip"><kbd>→</kbd> 건너뛰기</button></div>
  </div>`}
function rvWire(){const Q=rvQueue();const it=Q[0];
  $$('#rvCard [data-rvall]').forEach(b=>b.onclick=()=>{const w=b.dataset.rvall,t=now();let n=0;for(const x of listItems())if(!x.ok&&x.by===w&&x.rv!=='back'&&x.rv!=='rev'){setF(x,'rv','rev',t);markItem(x.id);n++}toast(`${w}: ${n}철을 검토 중으로 넘겼습니다`);renderTidy()});
  if($('#rvUnskip'))$('#rvUnskip').onclick=()=>{RV.skip.clear();renderTidy()};
  if(!it)return;
  $('#rvOk').onclick=()=>{if(rvOk(it))renderTidy()};  /* v39 */
  $('#rvBack').onclick=async()=>{if(await rvBack(it))renderTidy()};
  $('#rvEdit').onclick=()=>openDrawer(it.id);
  $('#rvSkip').onclick=()=>{RV.skip.add(it.id);renderTidy()}}
document.addEventListener('keydown',e=>{if(TAB!=='tidy'||TD.filter!=='rvq'||!M)return;
  if(uiBusy()||e.repeat/* v137: 1을 길게 누르면 안 본 다음 철들까지 확정됐음 */||e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.target.matches&&e.target.matches('input,select,textarea'))return;
  const m={'1':'#rvOk','2':'#rvBack','3':'#rvEdit','ArrowRight':'#rvSkip'}[e.key];if(!m)return;const b=$(m);if(b){e.preventDefault();b.click()}});
