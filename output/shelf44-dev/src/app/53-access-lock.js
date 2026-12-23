const AccessQ=(()=>{
 const key=()=>JSON.stringify([M.sid,M.dev.id]),old22=()=>JSON.stringify([M.sid,M.dev.id,M.dev.name]);
 const get=(k,d)=>{try{const v=localStorage.getItem('Q:'+k+key())??localStorage.getItem('Q:'+k+old22());return JSON.parse(v)??d}catch{return d}};
 const put=(k,v)=>localStorage.setItem('Q:'+k+key(),JSON.stringify(v));
 /* v23: 모드 잠금(PIN)·점검 전용(입력 막음)을 없앰. 예전에 저장된 잠금 값은 읽지 않음 */
 const role=()=>uiMode()==='admin'?'관리':'현장',admin=()=>role()==='관리';
 let session,queued=[],timer,owner;
 function flushLog(){
  clearTimeout(timer);if(!queued.length)return;
  try{const prev=JSON.parse(localStorage.getItem(owner)||'[]');localStorage.setItem(owner,JSON.stringify(queued.concat(prev).slice(0,1000)));queued=[]}
  catch{queued=[];toast('이 기기의 감사 이력을 저장하지 못했습니다','w')}
 }
 addEventListener('pagehide',flushLog);
 function event(action,id='',result=''){
  const k=key();if(owner!=='Q:log'+k)flushLog();owner='Q:log'+k;
  if(session?.key===k&&['신규 입력','점검'].includes(action))session.entries++;
  queued.unshift({time:new Date().toISOString(),who:M.dev.name,role:role(),action,id,result});if(queued.length>1000)queued.pop();
  if(queued.length===1)timer=setTimeout(flushLog,500)
 }
 function allow(a,retry){/* v39: retry가 있으면 [관리 모드로]를 누른 뒤 막혔던 일을 이어서 함(J-1) */
  if(a==='입력')return true;
  const ok=admin();event(a,'',ok?'요청':'차단');if(!ok)toast('['+a+'] 작업은 관리 모드에서 할 수 있습니다','n',{label:'관리 모드로',fn:()=>{setLayer45('admin');if(admin())retry?.()}})/* v39: [작업 설정]에는 권한을 바꾸는 곳이 없었음 → 실제로 바꾸는 [관리 모드로]로 */;return ok
 }
 document.addEventListener('click',e=>{if(session&&M&&session.key===key()&&!e.target.closest('#workQ,[data-p54=workQ]'))session.clicks++},true);
 function settings(){
  flushLog();const {el,close}=PanelQ.start('작업 기록·평가','workQ')/* v39: 이름을 내용에 맞춤(J-1) */,samples=get('samples',[]),running=session?.key===key(),opened=performance.now(),who=key();
  el.insertAdjacentHTML('beforeend',`<section><b>작업 이력 · ${esc(M.dev.name)}</b><p class="sm">합치기·복원·일괄 처리 같은 관리 작업 기록이 이 브라우저에 남습니다.</p>
  <button class="btn s" id="logQ">작업 이력 ${get('log',[]).length}건 저장</button></section>
  <section><b>변경분 분할 저장</b><p>동일 기준본을 사용한 기기끼리만 합칠 수 있습니다. 받은 ZIP은 그대로 [다른 기기 작업 파일 합치기]에 고르면 안의 조각을 모두 합칩니다. 압축을 풀었다면 안의 delta-….json 조각을 모두 함께 고르세요. 일부만 고르면 나머지 변경이 빠집니다.<!-- v39: 변경분 ZIP을 바로 읽게 되어 문구를 맞춤(J-2) --></p><div class="qline"><select aria-label="조각당 철 수" id="sizeQ"><option value="500">500철</option><option value="2000">2,000철</option><option value="5000">5,000철</option></select><button class="btn" id="splitQ">변경분 ZIP 저장</button></div><small role="status" id="partsQ"></small></section>
  <section class="research16"><b>현장 사용성 평가 · 선택 참여</b><p>시간, 클릭 수, 입력·점검 횟수와 직접 평가한 결과만 이 브라우저에 남깁니다. 작업자 이름과 철 내용은 평가 파일에 포함되지 않습니다.</p>
  <div class="qline">${running?`<span>${esc(session.task)} · ${session.clicks}회 클릭 · ${session.entries}건 처리</span><select aria-label="결과" id="doneQ"><option>완료</option><option>중단</option></select><label>실수 <input type="number" id="errQ" min="0" value="0"></label><select id="rateQ" aria-label="편의성"><option value="">편의성 선택</option><option value="1">1 매우 불편</option><option>2</option><option>3</option><option>4</option><option value="5">5 매우 편리</option></select>`:'<select aria-label="평가 과업" id="taskQ"><option>입력</option><option>점검</option><option>정렬</option><option>3D 검색</option><option>합치기</option></select>'}
  <button class="btn p" id="runQ">${running?'평가 종료':'측정 시작'}</button></div><p>최근 ${samples.length}회${samples.length?' · 완료율 '+Math.round(100*samples.filter(x=>x.done).length/samples.length)+'% · 평균 '+(samples.reduce((s,x)=>s+x.seconds,0)/samples.length).toFixed(1)+'초':''}</p>
  <button class="btn s" id="samplesQ">평가 JSON 저장</button> <button class="btn s" id="eraseQ">평가 기록 지우기</button></section>`);
  const q=k=>el.querySelector('#'+k+'Q');
  q('split').onclick=async()=>{
   q('split').disabled=true;q('parts').textContent='변경분을 확인하고 있습니다';
   try{q('parts').textContent=await splitQ(+q('size').value)||'저장 취소'}catch(e){q('parts').textContent=e.message}finally{q('split').disabled=false}
  };
  for(const k of ['log','samples'])q(k).onclick=()=>download(new Blob([JSON.stringify(get(k,[]),null,2)],{type:'application/json'}),k+'-'+stamp()+'.json');
  q('erase').onclick=async()=>{if(await ask61('이 작업자의 평가 기록을 지울까요?',{ok:'지우기',danger:1})){put('samples',[]);close()}};
  q('run').onclick=()=>{
   if(running){
    /* v39: 빠진 칸이 있어도 아무 안내 없이 멈췄고, 실수 값이 틀려도 편의성 칸으로 초점이 갔음 */
    const bad=!q('rate').value?'rate':(!q('err').value||!q('err').checkValidity())?'err':'';for(const k of ['rate','err'])q(k).setAttribute('aria-invalid',String(k===bad));
    if(bad){toast(bad==='rate'?'편의성을 1~5 가운데 고른 뒤 종료하세요':'실수 횟수를 0 이상 숫자로 적어 주세요','n');q(bad).focus();return}
    const {task,clicks,entries,start,screen}=session;
    samples.unshift({task,clicks,entries,screen,seconds:Math.round((opened-start)/100)/10,done:q('done').value==='완료',errors:+q('err').value,rating:+q('rate').value});
    put('samples',samples.slice(0,500));session=null
   }else session={key:who,task:q('task').value,clicks:0,entries:0,start:performance.now(),screen:mode44()};
   close();toast(running?'평가 저장 완료':'측정 시작 · 작업 기록·평가에서 종료')
  }
 }
 StateP.bind('workQ',settings);
 return {event,allow,admin}
})();
StateP.bind('exitHandQ',()=>{document.body.classList.remove('handQ');sqPaint()/* v107: 다시 그리지 않아 [한 손 모드 닫기]가 남았음 */});
StateP.listen(s=>{if(s.tab!=='check')document.body.classList.remove('handQ')});
StateP.bind('handQ',()=>{
 if(LG()){
  Object.assign(CKS,{view:'chk',seq:true,flt:'left',cid:'',hist:[],q:''});document.body.classList.add('handQ');go('check');renderCheck();
  if(!$('#ckSeq'))document.body.classList.remove('handQ');return
 }
 toast('한 손 모드는 대장 점검에서 씁니다. 대장을 먼저 불러오세요','n')
});
