/* ---------------- 대장 점검: 한 철씩 (연속 모드) ----------------
   서가 안 대장 순서대로 한 철을 크게 띄우고, 1 있음 · 2 없음 · 3 다른 곳 · 4 권수 · 5 메모 를 누르면 다음 철로 넘어감.
   ← 앞 철(방금 본 철)로, → 건너뛰기. 보기 칩(전체·남은 것·없음…)이 어떤 철을 차례로 볼지 정함. */
const sqPred=x=>CKS.flt==='all'||(CKS.flt==='left'&&!x.chk)||(CKS.flt==='bad'&&(x.chk==='없음'||x.chk==='위치다름'||qtyOf(x)>1||ledDiff(x).length));
const sqList=()=>ledIndex().by.get(CKS.shelf)||[];
/* 지금 철: 정해 둔 철이 있으면 그것, 없으면 처음으로 보기에 맞는 철 */
function sqCur(){const L=sqList();let it=CKS.cid?L.find(x=>x.id===CKS.cid):null;
  if(!it){it=L.find(sqPred)||null;CKS.cid=it?it.id:''}return it}
function sqNext(from){const L=sqList();const i=L.findIndex(x=>x.id===from);
  for(let k=i+1;k<L.length;k++)if(sqPred(L[k]))return L[k];return null}
function sqGo(it,push=true){const c=CKS.cid;if(push&&c&&(!it||c!==it.id))CKS.hist.push(c);CKS.cid=it?it.id:'#end';sqPaint()}
function sqPaint(){const box=$('#ckSeq');if(!box)return;
  const L=sqList();const st=ledStats(L);
  const it=CKS.cid==='#end'?null:sqCur();
  const pos=it?L.indexOf(it)+1:L.length;const left=L.filter(x=>!x.chk).length;
  const head=`<div class="row sqhead"><span class="sm"><b>서가 ${esc(CKS.shelf)}</b> · ${pos} / ${L.length}째 · 남은 ${left}철</span>
    <span class="xs mut" style="margin-left:auto">키: <kbd>1</kbd> 있음 <kbd>2</kbd> 없음 <kbd>3</kbd> 다른 곳 <kbd>4</kbd> 권수 <kbd>5</kbd> 메모 <kbd>←</kbd> 앞 철 <kbd>→</kbd> 건너뛰기</span></div>`;
  if(!it){const S=ledIndex().shelves;const i=S.indexOf(CKS.shelf);const nx=S.slice(i+1).find(s=>(ledIndex().by.get(s)||[]).some(x=>!x.chk))||S[i+1]||'';
    box.innerHTML=head+`<div class="sqcard done"><div class="sqt">${left?`이 보기에서 볼 철을 다 봤습니다`:`서가 ${esc(CKS.shelf)} 점검 끝`}</div>
      <p class="sm">있음 ${st.ok} · 없음 ${st.no} · 위치다름 ${st.mv}${st.qd?` · 여러 권 ${st.qd}`:''}${left?` · <b>아직 ${left}철 남음</b>`:''}</p>
      <div class="row">${nx?`<button class="btn p big" id="sqShelf">다음 서가 ${esc(nx)} ▶ <kbd>Enter</kbd></button>`:'<span class="sm">마지막 서가입니다.</span>'}
      ${left?`<button class="btn" id="sqLeft">남은 ${left}철 보기</button>`:''}<button class="btn" id="sqBack">◀ 앞 철</button></div>
      <p class="xs mut">명단에 없는데 이 서가에 있는 철은 아래 ‘이 서가에 있는데 목록에 없는 철’에서 찾거나 새로 입력하세요.</p></div>`;
    if($('#sqShelf'))$('#sqShelf').onclick=()=>{CKS.shelf=nx;CKS.cid='';CKS.hist=[];renderCheck();window.scrollTo({top:0})};
    if($('#sqLeft'))$('#sqLeft').onclick=()=>{CKS.flt='left';CKS.cid='';renderCheck()};
    $('#sqBack').onclick=sqBack;$('#sqShelf')?.focus();return}
  const r=it.chk||'';const fl=autoChk(it,checks());const pv=prevRes(it);const df=ledDiff(it);const nx=sqNext(it.id);
  box.innerHTML=head+`<div class="sqcard ${RESCLS[r]||''}">
     <div class="xs mut">연번 <b>${esc(it.lsn??'')}</b>${it.lbox!=null&&it.lbox!==''?` · 대장 상자 ${esc(it.lbox)}`:''}${r?` · 지금 결과 <b>${esc(r)}${r==='위치다름'?' ('+esc(it.real||'?')+')':''}</b>`:''}</div>
     <div class="sqt">${esc(titleV(it))||'(제목 없음)'}</div>
     <div class="sm">${esc(it.dept||'')} · ${esc(it.y1&&it.y2&&it.y1!==it.y2?it.y1+'~'+it.y2:(it.y2||it.y1||''))} · ${esc(retL(it.ret))}</div>
     <div>${hasPack(it)?`<span class="flag pk">박스 ${esc(it.pack)}</span>`:''}${qtyOf(it)>1?`<span class="flag q">실물 ${qtyOf(it)}권</span>`:''}${df.length?`<span class="flag">실물과 다름: ${esc(df.map(d=>d[0]).join('·'))}</span>`:''}${fl.map(x=>`<span class="flag i">${esc(x)}</span>`).join('')}${pv?`<span class="xs mut"> 지난 점검: ${esc(pv)}</span>`:''}</div></div>
   <div class="sqbtns">
    <button type="button" class="btn big ck-ok" data-sr="있음" aria-pressed="${r==='있음'}">있음 <kbd>1</kbd></button>
    <button type="button" class="btn big ck-no" data-sr="없음" aria-pressed="${r==='없음'}">없음 <kbd>2</kbd></button>
    <button type="button" class="btn big ck-mv" data-sr="위치다름" aria-pressed="${r==='위치다름'}">다른 곳… <kbd>3</kbd></button>
    <button type="button" class="btn" data-sq="q">권수 <kbd>4</kbd></button>
    <button type="button" class="btn" data-sq="m">메모 <kbd>5</kbd></button></div>
   <div class="row sqnav"><button type="button" class="btn s" id="sqPrev" ${CKS.hist.length?'':'disabled'}>◀ 앞 철</button><button type="button" class="btn s" id="sqSkip">건너뛰기 ▶</button>
    <span class="xs mut">다음: ${nx?esc(titleV(nx)).slice(0,40)||'(제목 없음)':'이 서가 끝'}</span></div>`;
  $$('[data-sr]',box).forEach(b=>b.onclick=()=>sqSet(b.dataset.sr));
  $('[data-sq=q]',box).onclick=async()=>{if(await ckQty(it)){ckHeadOnly();sqPaint()}};
  $('[data-sq=m]',box).onclick=async()=>{await ckMemo(it);ckHeadOnly();sqPaint()};
  $('#sqPrev').onclick=sqBack;$('#sqSkip').onclick=()=>sqGo(sqNext(it.id))}
async function sqSet(res){const it=sqCur();if(!it)return;
  const nx=sqNext(it.id);/* 결과를 바꾸기 전에 다음 철을 정함 (‘남은 것’ 보기에서 지금 철이 빠져도 순서가 그대로) */
  if(res==='위치다름'&&it.chk!=='위치다름'){const v=await ckWhere(it);if(v==null)return;setChk(it,res,v)}
  else if(it.chk===res){setChk(it,res);ckHeadOnly();sqPaint();return}/* 같은 결과를 다시 누르면 취소하고 그 철에 머묾 */
  else setChk(it,res);
  ckHeadOnly();if($('#ckPackN'))ckPackCount();sqGo(nx)}
function sqBack(){const p=CKS.hist.pop();if(!p)return;CKS.cid=p;sqPaint()}
document.addEventListener('keydown',e=>{if(TAB!=='check'||!CKS.seq||!M||!LG())return;
  if($('#modal').classList.contains('on')||$('#gs')?.classList.contains('on'))return;
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  const t=e.target;if(t&&t.matches&&t.matches('input,select,textarea,[contenteditable]'))return;
  const k=e.key;
  if(CKS.cid==='#end'){if(k==='Enter'&&$('#sqShelf')){e.preventDefault();$('#sqShelf').click()}else if(k==='ArrowLeft'||k==='Backspace'){e.preventDefault();sqBack()}return}
  const m={'1':'있음','2':'없음','3':'위치다름'}[k];
  if(m){e.preventDefault();sqSet(m)}
  else if(k==='4'){e.preventDefault();$('#ckSeq [data-sq=q]')?.click()}
  else if(k==='5'){e.preventDefault();$('#ckSeq [data-sq=m]')?.click()}
  else if(k==='ArrowLeft'||k==='Backspace'){e.preventDefault();sqBack()}
  else if(k==='ArrowRight'){e.preventDefault();const it=sqCur();if(it)sqGo(sqNext(it.id))}});
