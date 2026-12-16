{
'use strict'; let warnT44='',warnT44t=0,EMBED44=false;
// 변경 상태를 DOM 접근과 분리해 현재 조사만 갱신한다.
const StateP=(()=>{
 const actions=new Map(),views=new Map(),listeners=new Set();
 const snapshot=()=>Object.freeze({sid:M?.sid,org:M?.org,tab:TAB,mode:mode44(),version:ver,role:uiMode(),readonly:READONLY||LOCK_LOST});
 let frame;
 function notify(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const state=snapshot();for(const f of listeners)try{f(state)}catch(e){console.error(e)}})}
 function bind(name,fn){if(actions.has(name))throw Error('중복 동작 '+name);actions.set(name,fn)}
 function route(t){if(!views.size)Object.entries({start:renderStart,hub,draw:renderDraw44,codes:renderCodes,labels:renderLabels,input:renderInput,check:renderCheck,tidy:renderTidy,move:renderMove,out:renderOut}).forEach(([k,v])=>views.set(k,v));views.get(t)();notify()}
 document.addEventListener('click',async e=>{const b=e.target.closest?.('[data-p54]');if(!b||b.disabled||!M)return;
 const run=actions.get(b.dataset.p54);if(!run)return;
 try{await run(b,snapshot())}catch(err){toast(err.message,'w')}finally{notify()}});
 return {snapshot,notify,route,bind,listen:fn=>listeners.add(fn)}
})();
const RecoveryP=(()=>{
 let queued=false,attempt=0,timer,failed=false,lastSid,notice='';
 function write(){
  if(!M||LOCK_LOST||READONLY||mode!=='idb'||(!unsaved.size&&!metaUns))return;
  if(unsaved.size>1200){notice='대량 변경 저장 중 · 저장 확인 후 닫으세요';StateP.notify();return}
  failed=!journal();StateP.notify()
 }
 function queue(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;write();StateP.notify()})}
 function result(){
  if(!M)return;
  if(lastSid!==M.sid){attempt=0;lastSid=M.sid;clearTimeout(timer);timer=null}
  if(!saveErr){clearTimeout(timer);timer=null;attempt=0;failed=false;notice=''}
  else if(!timer&&attempt<3&&!READONLY&&!LOCK_LOST){
   const sid=M.sid;timer=setTimeout(()=>{timer=null;if(M?.sid===sid&&saveErr&&!busyImport&&!LOCK_LOST&&!READONLY)flush()},[900,2800,8000][attempt++])
  }
  StateP.notify()
 }
 async function backup(){
  const who=identity32,at=rev32(),text=await workText();
  const ok=await download(new Blob([text],{type:'application/json'}),'작업보관_'+fileSafe(M.name)+'_'+stamp()+'.json');
  /* v16: 긴급 JSON도 완전한 작업 파일이므로 머리줄 저장 상태를 갱신(전에는 받아도 계속 '저장 안 함'으로 보였음). 내보내는 동안 바뀌었으면 갱신 안 함 */
  if(ok!==false&&M&&identity32===who&&rev32()===at){M.lastExport=now();markMeta();M.dirtyAtExport=M.dirty;exported32(who,rev32());renderBanner()}
 }
 StateP.bind('backup',backup);
 StateP.bind('retry',async()=>{attempt=0;await flush();if(!saveErr&&!unsaved.size)toast('저장 확인 완료')});
 StateP.bind('safety',async()=>{
  const m=M,html=await snapHtml();if(m!==M)return;
  const wait=modal('<h3>저장·복구</h3><p>'+esc(M.name)+' · '+(saveErr?'저장 실패':unsaved.size||metaUns?'저장 중':'저장됨')+' · 미저장 '+unsaved.size+'철</p><p class="sm">복원 전 현재 작업을 JSON으로 보관하세요. 비상 기록은 같은 브라우저의 같은 조사에서만 복구됩니다.</p><div class="row"><button class="btn p" data-p54="backup">현재 작업 JSON</button><button class="btn" id="snap54">복원 지점 만들기</button></div><div class="scroll">'+html+'</div>',[{label:'닫기',v:null}]);
  const close=()=>$('#modalBox .acts button').click();
  $('#snap54').onclick=async()=>{if(m!==M)return;const ok=await snapTake('사용자 복원 지점',true);close();toast(ok?'복원 지점을 만들었습니다':'복원 지점 저장 실패 · JSON을 보관하세요',ok?'':'w')};
  for(const b of $$('#modalBox [data-snap]'))b.onclick=()=>{close();if(m===M)snapRestore(b.dataset.snap)};
  await wait
 });
 StateP.listen(s=>{
  const el=$('#recover54');const issue=saveErr||failed&&'비상 기록 저장 실패'||notice;
  el.hidden=!s.sid||!issue;if(!el.hidden){$('span',el).textContent=issue+(saveErr?' · 자동 재시도 '+attempt+'/3':'');$('[data-p54=retry]',el).disabled=s.readonly}
 });
 return {queue,result}
})();
function renderDraw44(){const host=$('#draw44');if(!host)return;let d=$('#studio38');
 if(d&&d.parentElement!==host)return;
 if(d&&d.dirty44&&!d.dirty44()){d.remove();d=null}
 if(!d){host.textContent='';EMBED44=true;try{studio38()}finally{EMBED44=false}}
 if($('#studio38'))map13($('#studio38'));if(!$('#studio38'))host.innerHTML='<p class="mut" style="padding:16px">조사를 시작하면 서가 도면을 볼 수 있습니다.</p>'}
function quiet(e){try{log13('handled',e);console.debug('[서가목록] 무시한 오류',e)}catch(_){}}
document.addEventListener('toggle',e=>{const d=e.target;if(!d.matches||!d.matches('details.menu')||!d.open)return;const p=d.querySelector('.menupop');if(!p)return;p.style.left='';p.style.right='';const r=p.getBoundingClientRect();if(r.right>document.documentElement.clientWidth-4){p.style.left='auto';p.style.right='0'}},true);
