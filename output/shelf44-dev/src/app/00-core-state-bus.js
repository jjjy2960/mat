{
/* v39: 블록 안 'use strict'는 지시어가 아니라 버려지는 문자열이었음(앱은 느슨한 모드로 돌고, 블록 안 function이 window에 걸리는 데 기댐). 오해를 막으려고 지움 */ let warnT44='',warnT44t=0,EMBED44=false;
// 변경 상태를 DOM 접근과 분리해 현재 조사만 갱신한다.
const StateP=(()=>{
 const actions=new Map(),views=new Map(),listeners=new Set();
 const snapshot=()=>Object.freeze({sid:M?.sid,org:M?.org,tab:TAB,mode:mode44(),version:ver,role:uiMode(),readonly:READONLY||LOCK_LOST});
 let frame;
 function notify(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const state=snapshot();for(const f of listeners)try{f(state)}catch(e){console.error(e)}})}
 function bind(name,fn){if(actions.has(name))throw Error('중복 동작 '+name);actions.set(name,fn)}
 function route(t){if(!views.size)Object.entries({start:renderStart,hub,draw:renderDraw44,codes:renderCodes,shelf:renderCodes,labels:renderLabels,input:renderInput,check:renderCheck,tidy:renderTidy,move:renderMove,out:renderOut}).forEach(([k,v])=>views.set(k,v));views.get(t)();notify()}
 document.addEventListener('click',async e=>{const b=e.target.closest?.('[data-p54]');if(!b||b.disabled||!M)return;
 const run=actions.get(b.dataset.p54);if(!run)return;
 try{await run(b,snapshot())}catch(err){toast(say130(err),'w')}finally{notify()}});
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
 /* v39: [긴급 저장]·[작업 파일(JSON) 저장]·내보내기 [저장]도 [작업 파일]과 같은 길로. 전에는 저장 알림·겹침 막기·'내보내는 동안 바뀜' 경고가 없었음 */
 StateP.bind('backup',()=>actions49('json'));
 StateP.bind('retry',async()=>{attempt=0;await flush();if(!saveErr&&!unsaved.size)toast('저장 확인 완료')});
 StateP.bind('safety',()=>points23());
 StateP.listen(s=>{
  const el=$('#recover54');const issue=saveErr||failed&&'비상 기록 저장 실패'||notice;
  el.hidden=!s.sid||!issue;if(!el.hidden){$('span',el).textContent=issue+(saveErr?' · 자동 재시도 '+attempt+'/3 · 닫거나 새로 고치기 전에 [긴급 저장]을 누르세요':'');$('[data-p54=retry]',el).disabled=s.readonly}
 });
 return {queue,result}
})();
function renderDraw44(){const host=$('#draw44');if(!host||Plan121.render())return;let d=$('#studio38');
 if(d&&d.parentElement!==host)return;
 if(d&&d.dirty44&&(!d.dirty44()||d.healOnly44?.()&&d.base44!==M)){d.remove();d=null}/* v57(A3): 자동 연결만 된 도면이 작업 파일을 합친 뒤에도 옛 자료로 남던 것 */
 if(!d){host.textContent='';EMBED44=true;try{studio38()}finally{EMBED44=false}}
 if($('#studio38'))map13($('#studio38'));if(!$('#studio38'))host.innerHTML='<p class="mut" style="padding:16px">조사를 시작하면 서가 도면을 볼 수 있습니다.</p>'}
function quiet(e){try{log13('handled',e);console.debug('[서가목록] 무시한 오류',e)}catch(_){}}
document.addEventListener('toggle',e=>{const d=e.target;if(!d.matches||!d.matches('details.menu')||!d.open)return;const p=d.querySelector('.menupop');if(!p)return;p.style.left='';p.style.right='';const r=p.getBoundingClientRect();if(r.right>document.documentElement.clientWidth-4){p.style.left='auto';p.style.right='0'}},true);
