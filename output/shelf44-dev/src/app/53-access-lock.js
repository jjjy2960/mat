const AccessQ=(()=>{
 const key=()=>JSON.stringify([M.sid,M.dev.id,M.dev.name]);
 const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('Q:'+k+key()))??d}catch{return d}};
 const put=(k,v)=>localStorage.setItem('Q:'+k+key(),JSON.stringify(v));
 const migrate=()=>{const o=get('role',null);if(o&&o.name&&o.hash){put('lock',{salt:o.salt,hash:o.hash,strict:o.name==='점검'});put('role',{});try{localStorage.setItem('slr-mode','field')}catch{}setTimeout(()=>{try{setLayer45('field');toast('예전 역할 설정을 모드 잠금으로 옮겼습니다 · 관리 모드로 돌아갈 때 같은 PIN','w')}catch{}},0)}};
 const lockInfo=()=>{if(!M)return {};migrate();return get('lock',{})};
 const role=()=>{const lk=lockInfo();return uiMode()==='admin'?'관리':(lk.strict?'점검':'현장')},admin=()=>role()==='관리';
 async function check(pin){const lk=lockInfo();if(!lk.hash)return true;return /^\d{6,20}$/.test(pin)&&await digest(pin,lk.salt)===lk.hash}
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
 function allow(a){
  if(a==='입력'&&role()!=='점검')return true;
  const ok=admin();event(a,'',ok?'요청':'차단');if(!ok)toast('작업 설정에서 관리 권한이 필요합니다','w');return ok
 }
 async function digest(pin,salt){
  const enc=new TextEncoder(),c=crypto.subtle;
  const k=await c.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);
  return Array.from(new Uint8Array(await c.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:160000,salt:enc.encode(salt)},k,256))).join('-')
 }
 document.addEventListener('click',e=>{if(session&&M&&session.key===key()&&!e.target.closest('#workQ,[data-p54=workQ]'))session.clicks++},true);
 function settings(){
  flushLog();const {el,close}=PanelQ.start('작업 설정','workQ'),samples=get('samples',[]),running=session?.key===key(),opened=performance.now(),lk=lockInfo(),who=key();
  el.insertAdjacentHTML('beforeend',`<section><b>모드 잠금 · ${esc(M.dev.name)}</b>
  <p>현장 모드에서는 병합·복원·칸 수 변경·일괄 처리·추천 승인을 막습니다. 잠금을 켜면 현장 모드에서 관리 모드로 돌아갈 때 PIN을 묻습니다.</p>
  <p class="sm">지금 <b>${uiMode()==='admin'?'관리 모드':'현장 모드'}</b> · 잠금 <b>${lk.hash?'켜짐':'꺼짐'}</b>${lk.strict?' · 현장 모드에서 입력도 막음':''}</p>
  <div class="qline"><input type="password" autocomplete="off" inputmode="numeric" id="pinQ" placeholder="${lk.hash?'지금 PIN':'새 PIN 숫자 6자리 이상'}" aria-label="PIN" ${uiMode()==='admin'?'':'disabled'}><button class="btn" id="applyQ" ${uiMode()==='admin'?'':'disabled'}>${lk.hash?'잠금 끄기':'잠금 켜기'}</button></div>
  <label class="chk58"><input type="checkbox" id="strictQ" ${lk.strict?'checked':''} ${uiMode()==='admin'?'':'disabled'}> 현장 모드에서 입력 저장도 막기 <small class="mut">점검만 하는 기기</small></label>
  <small>${uiMode()==='admin'?'':'관리 모드에서 바꿀 수 있습니다. '}이 브라우저에만 저장되는 실수 방지 장치이며 보안 장치가 아닙니다. PIN은 따로 적어 두세요.</small><p role="status" id="msgQ"></p>
  <button class="btn s" id="logQ">감사 이력 ${get('log',[]).length}건 저장</button></section>
  <section><b>변경분 분할 저장</b><p>동일 기준본을 사용한 기기끼리만 합칠 수 있습니다. ZIP 압축을 풀고 모든 JSON 조각을 함께 선택하세요. 일부만 선택하면 나머지 변경이 누락됩니다.</p><div class="qline"><select aria-label="조각당 철 수" id="sizeQ"><option value="500">500철</option><option value="2000">2,000철</option><option value="5000">5,000철</option></select><button class="btn" id="splitQ">변경분 ZIP 저장</button></div><small role="status" id="partsQ"></small></section>
  <section class="research16"><b>현장 사용성 평가 · 선택 참여</b><p>시간, 클릭 수, 입력·점검 횟수와 직접 평가한 결과만 이 브라우저에 남깁니다. 작업자 이름과 철 내용은 평가 파일에 포함되지 않습니다.</p>
  <div class="qline">${running?`<span>${esc(session.task)} · ${session.clicks}회 클릭 · ${session.entries}건 처리</span><select aria-label="결과" id="doneQ"><option>완료</option><option>중단</option></select><label>실수 <input type="number" id="errQ" min="0" value="0"></label><select id="rateQ" aria-label="편의성"><option value="">편의성 선택</option><option value="1">1 매우 불편</option><option>2</option><option>3</option><option>4</option><option value="5">5 매우 편리</option></select>`:'<select aria-label="평가 과업" id="taskQ"><option>입력</option><option>점검</option><option>정렬</option><option>3D 검색</option><option>병합</option></select>'}
  <button class="btn p" id="runQ">${running?'평가 종료':'측정 시작'}</button></div><p>최근 ${samples.length}회${samples.length?' · 완료율 '+Math.round(100*samples.filter(x=>x.done).length/samples.length)+'% · 평균 '+(samples.reduce((s,x)=>s+x.seconds,0)/samples.length).toFixed(1)+'초':''}</p>
  <button class="btn s" id="samplesQ">평가 JSON 저장</button> <button class="btn s" id="eraseQ">평가 기록 지우기</button></section>`);
  const q=k=>el.querySelector('#'+k+'Q');
  q('strict').onchange=()=>{if(uiMode()!=='admin'){q('strict').checked=!q('strict').checked;return}put('lock',{...get('lock',{}),strict:q('strict').checked});event('모드 잠금','',q('strict').checked?'입력 막음':'입력 허용')};
  q('split').onclick=async()=>{
   q('split').disabled=true;q('parts').textContent='변경분을 확인하고 있습니다';
   try{q('parts').textContent=await splitQ(+q('size').value)||'저장 취소'}catch(e){q('parts').textContent=e.message}finally{q('split').disabled=false}
  };
  q('apply').onclick=async()=>{
   try{
    if(uiMode()!=='admin')throw Error('관리 모드에서 바꿀 수 있습니다');
    const pin=q('pin').value,cur=get('lock',{});
    if(!/^\d{6,20}$/.test(pin))throw Error('숫자 6~20자리를 입력하세요');
    if(cur.hash){if(await digest(pin,cur.salt)!==cur.hash)throw Error('PIN이 다릅니다');if(!M||key()!==who||!el.open)return;put('lock',{});event('모드 잠금','','끔');close();toast('모드 잠금을 껐습니다');return}
    const salt=uid(),hash=await digest(pin,salt);if(!M||key()!==who||!el.open)return;
    put('lock',{salt,hash,strict:q('strict').checked});event('모드 잠금','','켬');close();toast('모드 잠금을 켰습니다 · 현장 모드에서 관리 모드로 돌아갈 때 PIN을 묻습니다')
   }catch(e){q('msg').textContent=e.message}
  };
  for(const k of ['log','samples'])q(k).onclick=()=>download(new Blob([JSON.stringify(get(k,[]),null,2)],{type:'application/json'}),k+'-'+stamp()+'.json');
  q('erase').onclick=async()=>{if(await ask61('이 작업자의 평가 기록을 지울까요?',{ok:'지우기',danger:1})){put('samples',[]);close()}};
  q('run').onclick=()=>{
   if(running){
    if(!q('rate').value||!q('err').value||!q('err').checkValidity()){q('rate').focus();return}
    const {task,clicks,entries,start,screen}=session;
    samples.unshift({task,clicks,entries,screen,seconds:Math.round((opened-start)/100)/10,done:q('done').value==='완료',errors:+q('err').value,rating:+q('rate').value});
    put('samples',samples.slice(0,500));session=null
   }else session={key:who,task:q('task').value,clicks:0,entries:0,start:performance.now(),screen:mode44()};
   close();toast(running?'평가 저장 완료':'측정 시작 · 작업 설정에서 종료')
  }
 }
 StateP.bind('workQ',settings);
 return {event,allow,admin,locked:()=>!!lockInfo().hash,check}
})();
StateP.listen(()=>{if(M)try{AccessQ.locked()}catch{}});
StateP.bind('exitHandQ',()=>document.body.classList.remove('handQ'));
StateP.listen(s=>{if(s.tab!=='check')document.body.classList.remove('handQ')});
StateP.bind('handQ',()=>{
 if(LG()){
  Object.assign(CKS,{view:'chk',seq:true,flt:'left',cid:'',hist:[],q:''});document.body.classList.add('handQ');go('check');renderCheck();
  if(!$('#ckSeq'))document.body.classList.remove('handQ');return
 }
 go('input');if(F.mode!=='new'||!curShelf()||READONLY||LOCK_LOST){toast('서가를 선택하고 새 철 입력 상태로 전환하세요','w');return}
 if(!AccessQ.allow('입력'))return;
 const {el,close}=PanelQ.start('한 손 연속 입력','entryQ');
 el.insertAdjacentHTML('beforeend','<p>현재 양식의 부서·과제·연도 등도 함께 저장합니다. 닫으면 기본 양식에서 확인할 수 있습니다.</p><div class="handBox"><strong id="labelQ"></strong><label>기록물철 제목<input id="titleQ" autocomplete="off" enterkeyhint="next"></label><button class="btn p" id="addQ">저장하고 다음 철</button></div>');
 const title=el.querySelector('#titleQ'),add=el.querySelector('#addQ');
 function fill(){el.querySelector('#labelQ').textContent=curShelf()+' · '+fEl('Id').value;title.value=fEl('Title').value;title.focus()}
 title.oninput=()=>{fEl('Title').value=title.value;fEl('Title').dispatchEvent(new Event('input',{bubbles:true}))};
 title.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();add.click()}};
 add.onclick=async()=>{
  if(!title.value.trim()){title.focus();return}
  add.disabled=true;const before=lastNew;el.onclose=null;el.close();
  try{await saveForm();if(lastNew!==before&&F.mode==='new'){el.showModal();el.onclose=()=>{if(!el.open)el.remove()};fill()}else el.remove()}finally{if(!el.open)el.remove();add.disabled=false}
 };fill()
});
