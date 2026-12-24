const UndoP=(()=>{
 const valid=r=>{const it=I.get(r.id);return !!(r.rev&&it?.revision?.id===r.rev&&(!r.after||Object.entries(r.after).every(([k,v])=>JSON.stringify(it[k]??null)===JSON.stringify(v))))};
 async function compare(op){
  if(!M||!op)return;const sid=M.sid,rows=op.rows,excluded=new Set();let page=0,q='',list=rows;
  const done=modal('<h3>일괄 작업 비교</h3><p>'+esc(op.name)+' · '+esc(fmtT(op.t))+' · '+rows.length+'철</p><p>이후 수정된 철은 보호됩니다. 검색은 목록만 좁히며 선택은 유지됩니다.</p><input type="search" id="findUndo54" placeholder="임시번호 또는 제목" aria-label="이력 검색"><div class="row"><button class="btn s" id="none54">전체 선택 해제</button><button class="btn s" id="match54">검색 결과 선택</button></div><div id="changes54"></div><div class="row"><button class="btn s" id="back54">이전</button><span id="pages54"></span><button class="btn s" id="nextUndo54">다음</button></div><p id="total54" role="status"></p>',[{label:'닫기',v:null},{label:'선택 복원',v:1,cls:'p'}]);
  const box=$('#changes54'),ok=$('#modalBox .acts [data-i="1"]');
  function update(){let n=0,skip=0;for(const r of rows)if(!valid(r))skip++;else if(!excluded.has(r))n++;
   $('#total54').textContent='복원 선택 '+n+'철 · 변경 보호 '+skip+'철';ok.disabled=!n||LOCK_LOST||READONLY||busyImport}
  function show(){
   box.innerHTML=list.slice(page*10,page*10+10).map((r,i)=>{
    const a=I.get(r.id),active=valid(r);
    return '<label class="line54"><input data-row54="'+i+'" type="checkbox" '+(active?(excluded.has(r)?'':'checked'):'disabled')+'> <b>'+esc(r.id)+' · '+esc(a?.title||'')+'</b> '+(active?'':'변경 보호')+safeEntries(r.prev).map(([f,x])=>f==='ords'?'<div>서가 안 순서 바뀜</div>':f==='mvd'?'<div>옮김 표시 바뀜</div>':inner124(f)/* v137: rvFix 같은 속 이름과 숫자가 보였음 */?'':'<div>'+esc(FNAME[f]||f)+'　'+esc(fcV(f,x))+' → '+esc(fcV(f,r.after?r.after[f]:a?.[f]))+(r.after?'':' (현재값)')+(!active&&r.after?' · 현재 '+esc(fcV(f,a?.[f])):'')+'</div>').join('')+'</label>'
   }).join('')||'<p>검색 결과가 없습니다.</p>';
   $('#pages54').textContent=(page+1)+' / '+Math.max(1,Math.ceil(list.length/10));$('#back54').disabled=!page;$('#nextUndo54').disabled=(page+1)*10>=list.length;update()
  }
  box.onchange=e=>{const r=list[page*10+Number(e.target.dataset.row54)];if(e.target.checked)excluded.delete(r);else excluded.add(r);update()};
  $('#back54').onclick=()=>{page--;show()};$('#nextUndo54').onclick=()=>{page++;show()};
  $('#findUndo54').oninput=e=>{q=clean52(e.target.value);page=0;list=rows.filter(r=>clean52(r.id+' '+(I.get(r.id)?.title||'')).includes(q));show()};
  $('#none54').onclick=()=>{rows.forEach(r=>excluded.add(r));show()};$('#match54').onclick=()=>{list.forEach(r=>excluded.delete(r));show()};show();
  if(!await done||sid!==M?.sid||busyImport||READONLY||LOCK_LOST||batch)return;
  const chosen=rows.filter(r=>valid(r)&&!excluded.has(r));if(!chosen.length||!await ask61(chosen.length+'철을 이전 값으로 복원할까요?',{ok:'복원'}))return;
  restore(op,chosen,fresh119?.id===op.id?fresh119.m:null);await refreshOps();
  /* v137: 부서 통합을 여기서 되돌리면 철만 돌아오고 규칙은 남는데 알리지 않았음 */
  if(chosen.some(r=>{if(!r.prev||!('dept' in r.prev))return false;const v=String(I.get(r.id)?.dept||'').trim();return dNow58(v)!==v}))toast('철의 부서명은 되돌렸지만 통합 규칙은 남아 있어 새 부서로 묶여 보입니다. [목록 정리]의 이름 정리 → [부서 통합]에서 규칙을 지우세요','w')
 }
 /* v118: 비교 창 없이 알림의 [되돌리기]에서도 쓰도록 되돌리는 부분만 나눔. 그 뒤에 고친 철은 건드리지 않음 */
 function restore(op,chosen,old){
  const rows=op.rows,restored=new Set();startGroup('복원 · '+op.name.slice(-34));
  try{for(const r of chosen){
    if(!valid(r))continue;const a=I.get(r.id),was={...a.ft};for(const [f,v] of safeEntries(r.prev))if(FIELDS.includes(f))setF(a,f,f==='ords'?backOrd136(a,v):clone(v));
    /* v119: 되돌린 빈칸에 ‘지금’ 시각이 찍혀, 합칠 때 다른 사람이 먼저 점검한 결과를 지웠음 → 아직 내보낸 파일이 없으면 고친 시각도 원래대로 */
    const p=old?.get(a.id);if(p){/* v137: 시각을 통째로 돌려놓으면, 그 사이 합쳐서 받은 다른 칸이 옛 파일에 덮였음 → 되돌린 칸만 */const C=a.clock29?.fields,P=p.clock29?.fields||{};for(const f of Object.keys(r.prev)){if(f in p.ft)a.ft[f]=p.ft[f];else delete a.ft[f];if(C)for(const k of f==='x'?Object.keys(C).filter(custom):[bundles.find(g=>g.includes(f))?.[0]||f]){if(P[k])C[k]=P[k];else delete C[k]}}}
    /* v137: 새로 고침했거나 작업 파일을 만든 뒤에도 '확정 뒤 바뀜' 표시는 하기 전대로. 없던 표시가 생기거나, 확정을 풀었다 되돌리면 보지 않은 고침의 표시가 사라졌음 */
    else if(a.ok&&r.oc!=null&&okChanged(a)!==!!r.oc){/* 시각을 '지금'으로 올리면 그 사이 다른 사람이 확정을 풀거나 고친 것을 이김 → 하던 작업 바로 뒤 시각으로 */for(const k of Object.keys(r.prev))if(k!=='del'&&k!=='ords')a.ft[k]=(was[k]||0)+1;
     if(okChanged(a)!==!!r.oc){const f=WATCH.reduce((m,k)=>(a.ft[k]||0)>(a.ft[m]||0)?k:m);if(r.oc)a.ft[f]=a.ft.ok+1;else a.ft.ok=a.ft[f]}}
    markItem(a.id,true);restored.add(r)
   }
   op.rows=rows.filter(r=>!restored.has(r));{const m=M.batches.find(x=>x.id===op.id);if(m)m.rows=op.rows/* 합치면 M이 새 객체라 기록이 줄지 않았음 */}if(!op.rows.length)M.batches=M.batches.filter(x=>x.id!==op.id);markMeta()
  }finally{endGroup()}
  return [...restored]
 }
 /* 대장 철을 그대로 두면 그 철의 권별 철도 그대로 둠(전에는 권별 철만 상자에서 빠졌음) */
 return {compare,all:op=>{const kept=new Set(op.rows.filter(r=>!valid(r)).map(r=>r.id));return restore(op,op.rows.filter(r=>valid(r)&&!kept.has(I.get(r.id)?.ledOf)),fresh119?.id===op.id?fresh119.m:null)}}
})();
