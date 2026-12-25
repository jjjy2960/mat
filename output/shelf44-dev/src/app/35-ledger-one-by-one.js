/* ---------------- 대장 점검: 한 철씩 (연속 모드) ----------------
   서가 안 대장 순서대로 한 철을 크게 띄우고, 1 있음 · 2 없음 · 3 다른 곳 · 4 권수 · 5 메모 를 누르면 다음 철로 넘어감.
   ← 앞 철(방금 본 철)로, → 건너뛰기. 보기 칩(전체·남은 것·없음…)이 어떤 철을 차례로 볼지 정함. */
const sqPred=x=>CKS.flt==='all'||(CKS.flt==='left'&&!x.chk)||(CKS.flt==='bad'&&(x.chk==='없음'||x.chk==='위치다름'||qDif144(x)||ledDiff(x).length));
const sqList=()=>ledIndex().by.get(CKS.shelf)||[];
/* 지금 철: 정해 둔 철이 있으면 그것, 없으면 처음으로 보기에 맞는 철 */
function sqCur(){const L=sqList();let it=CKS.cid?L.find(x=>x.id===CKS.cid):null;
  if(!it){it=L.find(sqPred)||null;CKS.cid=it?it.id:'';CKS.cs=CKS.shelf}return it}  /* v39: cs = cid가 어느 서가 것인지 */
function sqNext(from){const L=sqList();const i=L.findIndex(x=>x.id===from);
  for(let k=i+1;k<L.length;k++)if(sqPred(L[k]))return L[k];return null}
function sqGo(it,push=true){const c=CKS.cid;if(push&&c&&(!it||c!==it.id))CKS.hist.push(c);CKS.cid=it?it.id:'#end';CKS.cs=CKS.shelf;sqPaint();goCard32()}
function compare44(list,pos){
 const rows=[];
 for(let i=pos;i<list.length&&rows.length<3;i++){
 const x=list[i];if(!sqPred(x))continue;
 rows.push('<div class="row44" role="row" title="'+esc(x.id)+'">'+[x.lsn??x.id,titleV(x)||'(제목 없음)',x.dept||'—',x.chk||'미점검'].map(v=>'<span role="cell">'+esc(v)+'</span>').join('')+'</div>')  /* v39: 내부 번호(L-행) 대신 대장·카드와 같은 연번 */
 }
 return rows.length?'<div id="compare44" role="table" aria-label="다음 점검 대상"><div class="row44" role="row"><span role="columnheader">연번</span><span role="columnheader">기록물 제목</span><span role="columnheader">부서</span><span role="columnheader">점검 상태</span></div>'+rows.join('')+'</div>':''
}
function sqPaint(){const box=$('#ckSeq');if(!box)return;
  /* v39: 서가 링크·격자·배치도·전체 찾기 등 어느 길로 서가를 바꿔도, 앞 서가의 ‘끝’(#end)·앞 철 기록을 새 서가로 끌고 오지 않음 */
  if(CKS.cs!==CKS.shelf){if(!(CKS.cid&&CKS.cid!=='#end'&&sqList().some(x=>x.id===CKS.cid))){CKS.cid='';CKS.hist=[]}CKS.cs=CKS.shelf}
  const L=sqList();const st=ledStats(L);
  const it=CKS.cid==='#end'?null:sqCur();
  const pos=it?L.indexOf(it)+1:L.length;const left=L.filter(x=>!x.chk).length;
  const head=`${document.body.classList.contains('handQ')?'<button class="btn" data-p54="exitHandQ">한 손 모드 닫기</button>':''}<button type="button" class="preview32"  id="lastC32" hidden></button><div class="row sqhead"><span class="sm"><b>서가 ${esc(CKS.shelf)}</b> · ${pos} / ${L.length}째 · 남은 ${left}철</span><button type="button" class="btn s tolist144" onclick="document.querySelector('#ckSeqBtn')?.click()">목록으로 보기</button>
    <span class="xs mut" style="margin-left:auto">키: <kbd>1</kbd> 있음 <kbd>2</kbd> 이 서가에 없음 <kbd>3</kbd> 위치다름 <kbd>4</kbd> 권수 <kbd>5</kbd> 메모 <kbd>←</kbd> 앞 철 <kbd>→</kbd> 건너뛰기</span></div>`;
  if(!it){const nx=nextLed117(CKS.shelf);/* v117: 뒤에 남은 서가가 없으면 앞에서 건너뛴 서가로, 다른 사람 배정은 건너뜀 */
    box.innerHTML=head+`<div class="sqcard done"><div class="sqt">${left?`이 보기에서 볼 철을 다 봤습니다`:`서가 ${esc(CKS.shelf)} 점검 끝`}</div>
      <p class="sm">있음 ${st.ok} · 없음 ${st.no} · 위치다름 ${st.mv}${st.qd?` · 권수 다름 ${st.qd}`:''}${left?` · <b>아직 ${left}철 남음</b>`:''}</p>
      <div class="row">${nx?`<button class="btn p big" id="sqShelf">다음 서가 ${esc(nx)} ▶ <kbd>Enter</kbd></button>`:`<span class="sm">${ledIndex().L.every(x=>x.chk)?'대장 철을 모두 점검했습니다.':ledIndex().L.some(x=>!x.chk&&x.shelf!==CKS.shelf)?'남은 서가는 다른 입력자 배정입니다.':'이 서가가 마지막입니다.'}</span>`}
      ${!nx&&!left&&canCount132(CKS.shelf)?'<button class="btn" id="sqCnt132">실물 철 수 세기</button>':''}${left?`<button class="btn" id="sqLeft">남은 ${left}철 보기</button>`:''}<button class="btn" id="sqBack">◀ 앞 철</button></div>
      <p class="xs mut">명단에 없는데 이 서가에 있는 철은 아래 ‘이 서가에 있는데 목록에 없는 철’에서 찾거나 새로 입력하세요.</p></div>`;
    if($('#sqShelf'))$('#sqShelf').onclick=()=>left?(CKS.shelf=nx,CKS.cid='',CKS.hist=[],renderCheck(),window.scrollTo({top:0})):next132(nx);/* v132: 남은 철이 있으면 아직 끝난 서가가 아니므로 묻지 않음 */
    if($('#sqCnt132'))$('#sqCnt132').onclick=()=>count132(CKS.shelf);
    if($('#sqLeft'))$('#sqLeft').onclick=()=>{CKS.flt='left';CKS.cid='';renderCheck()};
    $('#sqBack').onclick=sqBack;paint32();$('#sqShelf')?.focus({preventScroll:true});return}
  const r=it.chk||'';const fl=autoChk(it,sqFlags32());const df=ledDiff(it);const nx=sqNext(it.id);
  box.innerHTML=head+`<div class="sqcard ${RESCLS[r]||''}">
     ${badge37(it)}${cue37(it)}<div class="xs mut"><b>${esc(it.id)}</b> · 연번 <b>${esc(it.lsn??'')}</b>${it.lbox!=null&&it.lbox!==''?` · 대장 상자 ${esc(it.lbox)}`:''}${r?` · 지금 결과 <b>${esc(resT132(r))}${r==='위치다름'?' ('+esc(it.real||'?')+')':''}</b>`:''}</div>
     ${it.to?'<div class="where33">'+(it.mvd?'배치 완료 · 현재 ':'배치 대기 · 목적지 ')+esc(it.to)+'</div>':''}
     <div class="sqt">${esc(titleV(it))||'(제목 없음)'}</div>
     <div class="sm">${esc(it.dept||'')} · ${esc(it.y1&&it.y2&&it.y1!==it.y2?it.y1+'~'+it.y2:(it.y2||it.y1||''))} · ${esc(retL(it.ret))}${ledQ144(it)?` · 대장 ${ledQ144(it)}권`:''}</div>${it.note||(it.cond||[]).length?`<div class="sm">메모: ${esc([it.note,...(it.cond||[])].filter(Boolean).join(' · '))}</div>`:''/* v142: 메모를 적어도 카드에 표시가 없었음 */}
     <div>${hasPack(it)?`<span class="flag pk">상자 ${esc(it.pack)}</span>`:''}${it.qty?`<span class="flag q">실물 ${qtyOf(it)}권 (대장 ${qBase144(it)}${qDif144(it)?'':', 같음'})</span>`:''}${df.length?`<span class="flag">실물과 다름: ${esc(df.map(d=>d[0]).join('·'))}</span>`:''}${fl.map(x=>`<span class="flag i">${esc(x)}</span>`).join('')}</div>${prevHtml136(it)}</div>
   <div class="sqbtns" role="group" aria-label="점검 결과 입력">
    <button type="button" class="btn big ck-ok" data-sr="있음" aria-pressed="${r==='있음'}">있음 <kbd>1</kbd></button>
    <button type="button" class="btn big ck-no" data-sr="없음" aria-pressed="${r==='없음'}">이 서가에 없음 <kbd>2</kbd></button>
    <button type="button" class="btn big ck-mv" data-sr="위치다름" aria-pressed="${r==='위치다름'}">위치다름… <kbd>3</kbd></button>
    <button type="button" class="btn" data-sq="q">권수 <kbd>4</kbd></button>
    <button type="button" class="btn" data-sq="m">메모 <kbd>5</kbd></button></div>
   <div class="row sqnav"><button type="button" class="btn s" id="sqPrev" ${CKS.hist.length?'':'disabled'}>◀ 앞 철</button><button type="button" class="btn s" id="sqSkip">건너뛰기 ▶</button>${mode44()!=='pc'&&!document.body.classList.contains('handQ')?'<button type="button" class="btn s" data-p54="handQ">한 손 모드</button>':''/* v107: [시작]의 빠른 작업 줄에만 있던 입구를 쓰는 곳으로 옮김 */}
    <span class="xs mut">다음: ${nx?esc(Array.from(titleV(nx)||'').slice(0,40).join(''))||'(제목 없음)':'이 서가 끝'}</span></div>${compare44(L,pos)}`;
  $$('[data-sr]',box).forEach(b=>b.onclick=e=>sqSet(b.dataset.sr,e.detail>0));
  $('[data-sq=q]',box).onclick=async()=>{if(await ckQty(it)){ckHeadOnly();if(it.chk)sqGo(nx);else sqPaint()}/* v144: 권수를 적으면 ‘있음’이 되는데 그 철에 머물러, 습관대로 [있음]을 누르면 풀렸음 → 다른 단추처럼 다음 철로 */};
  $('[data-sq=m]',box).onclick=async()=>{await ckMemo(it);ckHeadOnly();sqPaint()};
  $('#sqPrev').onclick=sqBack;$('#sqSkip').onclick=()=>sqGo(sqNext(it.id));paint32()}
async function sqSet(res,tap){if(CKS.cid==='#end'||READONLY||LOCK_LOST||busyImport)return;
 const ts=performance.now();if(tap&&seqAt32&&ts-seqAt32<400){/* v146: PC 마우스로 두 번 누르면 다음 철까지 ‘있음’이 되었음. 숫자 키는 그대로 */toast('너무 빨리 눌러 한 번만 적었습니다. 지금 보이는 철을 확인하세요');return}seqAt32=ts;
 const it=sqCur();if(!it)return;
  const nx=sqNext(it.id);/* 결과를 바꾸기 전에 다음 철을 정함 (‘남은 것’ 보기에서 지금 철이 빠져도 순서가 그대로) */
  /* v39: 이미 위치다름인 철에서 3을 눌러도 창을 열어 실제 서가를 고치거나 [위치다름 풀기]로 풂 (예전엔 말없이 결과·실제 서가·상자를 지움) */
  if(res==='위치다름'){const was=it.chk==='위치다름';const v=await ckWhere(it);if(v==null)return;if(v==='clear'){setChk(it,'');ckHeadOnly();sqPaint();return}if(was&&v===it.real)return;setChk(it,res,v)}
  else if(it.chk===res){setChk(it,res);ckHeadOnly();sqPaint();toast(`${it.lsn!=null?'연번 '+it.lsn:it.id}의 ‘${resT132(res)}’을 풀었습니다`,'n',{label:'되돌리기',fn:()=>{const x=I.get(it.id);if(x&&!x.del&&!x.chk&&!READONLY&&!LOCK_LOST){setChk(x,res);ckHeadOnly();sqPaint()}}})/* v142: 한 번 더 누르면 결과가 말없이 지워졌음 */;return}/* 같은 결과를 다시 누르면 취소하고 그 철에 머묾 */
  else setChk(it,res);
  ckHeadOnly();if($('#ckPackN'))ckPackCount();sqGo(nx)}
function sqBack(){let p=CKS.hist.pop();while(p&&p===CKS.cid)p=CKS.hist.pop();/* v142: [직전 점검] 줄로 앞 철을 연 뒤 [앞 철] 첫 누름이 제자리였음 */if(!p)return sqPaint();CKS.cid=p;sqPaint()}
document.addEventListener('keydown',e=>{if(TAB!=='check'||CKS.view!=='chk'||!CKS.seq||!M||!LG())return;
  if(uiBusy())return;
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  const t=e.target;if(t&&t.matches&&t.matches('input,select,textarea,[contenteditable]'))return;
  const k=e.key;if(e.target.closest?.('#mobile44, #tabs, #uxPrefs, dialog'))return;
  if(CKS.cid==='#end'){if(k==='Enter'&&$('#sqShelf')){e.preventDefault();$('#sqShelf').click()}else if(k==='ArrowLeft'||k==='Backspace'){e.preventDefault();sqBack()}return}
  const m={'1':'있음','2':'없음','3':'위치다름'}[k];
  if(m){e.preventDefault();sqSet(m)}
  else if(k==='4'){e.preventDefault();$('#ckSeq [data-sq=q]')?.click()}
  else if(k==='5'){e.preventDefault();$('#ckSeq [data-sq=m]')?.click()}
  else if(k==='ArrowLeft'||k==='Backspace'){e.preventDefault();sqBack()}
  else if(k==='ArrowRight'){e.preventDefault();const it=sqCur();if(it)sqGo(sqNext(it.id))}});
