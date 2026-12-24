const AccessQ=(()=>{
 const key=()=>JSON.stringify([M.sid,M.dev.id]),old22=()=>JSON.stringify([M.sid,M.dev.id,M.dev.name]);
 const get=(k,d)=>{try{const v=localStorage.getItem('Q:'+k+key())??localStorage.getItem('Q:'+k+old22());return JSON.parse(v)??d}catch{return d}};
 /* v23: 모드 잠금(PIN)·점검 전용(입력 막음)을 없앰. 예전에 저장된 잠금 값은 읽지 않음 */
 const role=()=>uiMode()==='admin'?'관리':'현장',admin=()=>role()==='관리';
 let queued=[],timer,owner;
 function flushLog(){
  clearTimeout(timer);if(!queued.length)return;
  try{const prev=JSON.parse(localStorage.getItem(owner)||'[]');localStorage.setItem(owner,JSON.stringify(queued.concat(prev).slice(0,1000)));queued=[]}
  catch{queued=[];toast('이 기기의 작업 이력을 저장하지 못했습니다','w')}
 }
 addEventListener('pagehide',flushLog);
 function event(action,id='',result=''){
  const k=key();if(owner!=='Q:log'+k)flushLog();owner='Q:log'+k;
  queued.unshift({time:new Date().toISOString(),who:M.dev.name,role:role(),action,id,result});if(queued.length>1000)queued.pop();
  if(queued.length===1)timer=setTimeout(flushLog,500)
 }
 function allow(a,retry){/* v39: retry가 있으면 [관리 모드로]를 누른 뒤 막혔던 일을 이어서 함(J-1) */
  if(a==='입력')return true;
  const ok=admin();event(a,'',ok?'요청':'차단');if(!ok)toast('['+a+'] 작업은 관리 모드에서 할 수 있습니다','n',{label:'관리 모드로',fn:()=>{setLayer45('admin');if(admin())retry?.()}})/* v39: [작업 설정]에는 권한을 바꾸는 곳이 없었음 → 실제로 바꾸는 [관리 모드로]로 */;return ok
 }
 function settings(){
  flushLog();const {el}=PanelQ.start('작업 기록','workQ');
  el.insertAdjacentHTML('beforeend',`<section><b>작업 이력 · ${esc(M.dev.name)}</b><p class="sm">합치기·복원·일괄 처리 같은 관리 작업 기록이 이 브라우저에 남습니다.</p>
  <button class="btn s" id="logQ">작업 이력 ${get('log',[]).length}건 저장</button></section>
  <section><b>바뀐 것만 나눠 저장</b><p>동일 기준본을 사용한 기기끼리만 합칠 수 있습니다. 받은 ZIP은 그대로 [다른 기기 작업 파일 합치기]에 고르면 안의 조각을 모두 합칩니다. 압축을 풀었다면 안의 delta-….json 조각을 모두 함께 고르세요. 일부만 고르면 나머지 변경이 빠집니다.<!-- v39: 변경분 ZIP을 바로 읽게 되어 문구를 맞춤(J-2) --></p><div class="qline"><select aria-label="조각당 철 수" id="sizeQ"><option value="500">500철</option><option value="2000">2,000철</option><option value="5000">5,000철</option></select><button class="btn" id="splitQ">변경분 ZIP 저장</button></div><small role="status" id="partsQ"></small></section>`);
  const q=k=>el.querySelector('#'+k+'Q');
  q('split').onclick=async()=>{
   q('split').disabled=true;q('parts').textContent='변경분을 확인하고 있습니다';
   try{q('parts').textContent=await splitQ(+q('size').value)||'저장 취소'}catch(e){q('parts').textContent=say130(e)}finally{q('split').disabled=false}
  };
  q('log').onclick=()=>download(new Blob([JSON.stringify(get('log',[]),null,2)],{type:'application/json'}),'log-'+stamp()+'.json');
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
