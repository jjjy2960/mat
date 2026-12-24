/* ===================== 시작 ===================== */
/* 같은 PC의 두 창(탭)에서 함께 쓰면 같은 임시번호로 서로 덮어쓰므로 한 창만 쓰게 합니다.
   먼저 연 창이 닫히면 기다리던 창이 저절로 이어서 열립니다. */
const LOCK='slr-shelf-register-main';
/* 태블릿(안드로이드)은 새로고침·다시 열기 때 앞 화면이 잠깐(또는 뒤에 얼어붙은 채로) 잠금을 쥐고 있을 수 있어:
   ① 바로 막지 않고 잠깐 기다렸다 다시 해 보고 ② 그래도 막히면 [이 창에서 계속]으로 잠금을 가져올 수 있게 함.
   잠금을 빼앗긴 창은 멈추고(저장 안 함) 알림을 띄움. */
function dupTab(on,stolen){let o=$('#dupTab');if(!on){if(o)o.style.display='none';return}
  if(!o){o=document.createElement('div');o.id='dupTab';o.setAttribute('role','alertdialog');document.body.appendChild(o)}
  o.innerHTML=stolen
    ?`<div class="dupbox"><h2>다른 창에서 이어서 쓰고 있습니다</h2><p>이 창은 멈췄습니다(여기서 입력해도 저장되지 않음). <b>이 창을 닫으세요.</b></p><div class="row" style="margin-top:12px"><button class="btn" id="dupReload">이 창에서 다시 쓰기 (새로 불러옴)</button></div></div>`
    :`<div class="dupbox"><h2>이 화면이 다른 창에서 이미 열려 있습니다</h2><p>같은 기기의 두 창(탭)에서 함께 입력하면 같은 임시번호로 서로 덮어써서 <b>철이 사라질 수 있습니다.</b> 먼저 연 창에서 계속하세요.</p><p class="sm mut">먼저 연 창을 닫으면 이 창이 저절로 이어서 열립니다. 다른 창이 안 보이거나 이미 닫았다면(새로고침 직후, 태블릿에서 뒤에 남은 창) 아래 버튼을 누르세요.</p><div class="row" style="margin-top:12px"><button class="btn p" id="dupSteal">이 창에서 계속</button></div></div>`;
  const st=$('#dupSteal');if(st)st.onclick=()=>{st.disabled=true;navigator.locks.request(LOCK,{steal:true},lockHold).catch(lockLost)};
  const rl=$('#dupReload');if(rl){if(content321)rl.textContent='다시 열기 안내';rl.onclick=()=>reopen321()}
  o.style.display='flex'}
let lockRes=null,lockGot=false;
/* v37: 잠금을 한 번 빼앗긴 창은 메모리 자료가 옛것이므로 저절로 되살리지 않음 ([다시 쓰기]로 새로 불러와야 함) */
function lockHold(){if(LOCK_LOST)return;lockGot=true;LOCK_LOST=false;dupTab(false);if(lockRes){lockRes(true);lockRes=null}return new Promise(()=>{})}
function lockLost(e){if(lockGot&&e&&e.name==='AbortError'){LOCK_LOST=true;dupTab(true,true)}}
let noLock88=false;
function tabLock(){return new Promise(res=>{if(!navigator.locks||!navigator.locks.request)return res(true);
  lockRes=res;
  const tryOnce=n=>navigator.locks.request(LOCK,{ifAvailable:true},lk=>{if(lk)return lockHold();
      if(n>0){setTimeout(()=>tryOnce(n-1),300);return}
      dupTab(true);navigator.locks.request(LOCK,lockHold).catch(lockLost)})
    .catch(e=>{if(lockGot)lockLost(e);else if(lockRes){noLock88=true;lockRes(true);lockRes=null}});/* v88: 잠금 요청이 실패하면 말없이 보호 없이 열렸음 → 알림 */
  tryOnce(performance.getEntriesByType('navigation')[0]?.type==='reload'?10:4)})}
/* v91: 서가 상태를 화면마다 '끝낸·마감한·작업 끝·점검중'으로 달리 불렀음 → 보이는 이름만 '조사 전 · 조사 중 · 완료 · 승인 요청 · 승인'으로 통일(저장 값·내보내기 값은 그대로) */
const ST91={'미작업':'조사 전','배정':'배정됨','점검중':'조사 중','작업 끝':'완료','수량차이':'수량 차이','요청':'승인 요청'};
function stName91(st){return ST91[st]||st}
async function boot(){
  if(content321&&TAB==='start')$('#help321').hidden=false;if(OFF_LAUNCHER)$('#banner').innerHTML=offLauncherMsg();
  await tabLock();if(noLock88)setTimeout(()=>toast('이 브라우저에서는 \'한 창에서만 열기\' 보호가 작동하지 않습니다. 같은 조사를 두 창(탭)에서 열지 마세요.','w'),1500);
  const ok=await dbOpen();
  if(ok)await uiPrefsLoad();
 let lite=false;try{lite=sessionStorage.getItem('lite29')==='1';sessionStorage.removeItem('lite29')}catch{}
 if(lite&&ok&&!dirty23&&!content321){M=await idbGet('meta');if(M){READONLY=true;$('#saveSt').textContent='경량 조회';try{await browse29(curShelf(),[''],true)}catch(e){blockScreen('<h3>경량 조회 오류</h3><p>'+esc(say130(e))+'</p>',[{label:'전체 편집으로',fn:()=>reopen321()}])}return}}
  if(ok){try{const d=await idbGetAll();if(d.meta){lsSet('slr-idb','1');M=d.meta;I=d.items;let bq=0;try{bq=await BatchQ.restore()}catch(e){quiet(e);setTimeout(()=>toast('일괄 작업 기록 일부를 되살리지 못했습니다. 최근 일괄 작업 결과를 확인하세요','w'),1500)}const nj=bq+journalRecover();if(nj){RECOVERED=nj;for(const id of pendItems)unsaved.add(id);metaUns=pendMeta.v}}fsh=d.fsh||null;try{dirh=(await idbGet("dirh"))||null}catch(e){quiet(e)}
      if(fsh){try{fshOk=(await fsh.queryPermission({mode:'readwrite'}))==='granted'}catch(e){fshOk=false}}}
    catch(e){READONLY=true;M=null;I.clear();
      blockScreen(`<h2>이 기기에 저장된 자료를 읽지 못했습니다</h2><p>입력한 내용이 지워진 것은 아닙니다. 다른 창(탭)을 모두 닫고 다시 열어 보세요.</p><p class="sm mut">계속 같으면 PC를 다시 켠 뒤 여세요. 여기서 새 조사를 만들면 자료가 두 곳으로 갈라지므로 막아 두었습니다. (${esc(say130(e))})</p>`,[{label:'저장소 원본 꺼내기',fn:rawDump16},{label:'다시 시도',cls:'p',fn:()=>reopen321()}]);return}}
  else if(lsGet('slr-idb')==='1'){READONLY=true;
    blockScreen(`<h2>이 기기의 저장소를 열지 못했습니다</h2><p>입력한 내용이 지워진 것은 아닙니다. 다른 창(탭)을 모두 닫고 다시 열어 보세요.</p><p class="sm mut">여기서 새 조사를 만들면 자료가 두 곳으로 갈라지므로 막아 두었습니다.</p>`,[{label:'저장소 원본 꺼내기',fn:rawDump16},{label:'다시 시도',cls:'p',fn:()=>reopen321()}]);return}
  else mode='ls';
  if(mode==='ls'){try{localStorage.setItem('slr-probe','1');if(localStorage.getItem('slr-probe')!=='1')throw 0;localStorage.removeItem('slr-probe')}catch(e){STORE_BAD=true}}
  if(mode==='ls'){const raw=localStorage.getItem('slr-doc');let d=null,bad=false;try{d=JSON.parse(raw||'null');if(d&&d.meta&&!Array.isArray(d.items))bad=true}catch(e){bad=!!raw;quiet(e)}
   /* 12-15R23(F7): 읽지 못한 자료로 앱을 띄우면 다음 저장이 빈 목록으로 덮어씀 → 멈추고 원본을 꺼낼 수 있게 */
   if(bad){READONLY=true;blockScreen(`<h2>이 브라우저에 저장된 자료를 읽지 못했습니다</h2><p>자료를 덮어쓰지 않도록 여기서 멈췄습니다. [저장 원본 꺼내기]로 받은 파일을 담당자에게 보내 주세요.</p>`,[{label:'저장 원본 꺼내기',fn:()=>download(new Blob([raw||''],{type:'application/json'}),'저장소원본_ls_'+Date.now()+'.json')},{label:'다시 시도',cls:'p',fn:()=>reopen321()}]);return}
   if(d&&d.meta){M=d.meta;for(const it of d.items)I.set(it.id,it)}}
  if(M&&((M.appVer&&verCmp(M.appVer,VER)>0)||fmtOf(M)>FMT)){READONLY=true;
    blockScreen(`<h2>더 최신 버전으로 저장된 자료입니다</h2><p>이 브라우저의 자료는 판 <b>${esc(M.appVer)}</b>로 저장됐는데, 지금 연 화면은 그보다 이전 버전 <b>${esc(VER)}</b>입니다. 이전 버전으로 고치면 최신 버전의 내용이 망가질 수 있어 막았습니다.</p><p><b>최신 버전 HTML(또는 설치판 바로가기)로 여세요.</b> USB에 이전 버전 파일이 남아 있으면 지워 주세요.</p>`,[{label:'작업 파일로 내보내기',fn:()=>saveWork()},{label:'닫기 안내',cls:'p',fn:()=>toast('이 창을 닫고 최신 버전으로 여세요','w')}])}
  if(M){M.forms=M.forms||{};M.formId=M.formId||'base';M.cur=M.cur||{};M.conflicts=M.conflicts||[];M.resolved=M.resolved||{};M.dupIgnore=M.dupIgnore||{};M.devs=M.devs||{};regDev()}
  if(M&&!READONLY&&fmtOf(M)<FMT){await snapTake('자료 형식 변환 전',true);const its=[...I.values()];migrate(M,its);for(const it of its)markItem(it.id);markMeta()}
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){quiet(e)}
  ver++;renderHead();renderBanner();showSave();
  const h=uxResumeTab()||location.hash.slice(1);go(M?(['start','hub','codes','shelf','labels','input','check','tidy','move','draw','out'].includes(h)?h:'input'):'start');
  for(const f of BOOT_HOOKS)f();uxRestore();if(M)setTimeout(askLayer45,600);document.documentElement.dataset.boot34='1';  /* v34 시험이 '다 열렸음'을 알 수 있게 */
  if(M&&!READONLY){for(const g of hubData().list)if(g.state==='재검토'&&['승인','요청'].includes(g.s.sign?.state)){invalidate(g.id);markMeta()}clockCheck();renderBanner();snapDaily();}}
setInterval(()=>{if(M){dayTurn126();renderBanner()}},5*60000);
const hubEl=$('#t-hub'),hb=(id,t,p='')=>'<button class="btn '+p+'" id="'+id+'">'+t+'</button>';
function hubData(){
 const map=new Map(),actual=new Map(),people=new Map(),ledger=isLedSurvey(),hits=new Set([...(M.fconf||[]),...M.conflicts].map(x=>x.id));
 function get(id){if(!map.has(id))map.set(id,{id,s:M.shelves[id]||{},n:0,q:0,left:0,missing:0,issues:0,items:[],at:0});return map.get(id)}
 for(const s of Object.values(M.shelves))if(!s.del)get(s.id);
 let total=0,done=0,unknown=0;
 for(const it of I.values()){
 if(it.del||it.ledOf)continue;
 const led=isLed(it),found=!led||['있음','위치다름'].includes(it.chk),a=get(it.shelf||''),b=get(locOf(it)||'');
 if(led&&!it.chk)a.left++;if(led&&it.chk==='없음')a.missing++;
 if(found){b.n++;b.q+=qtyOf(it)}
 for(const g of a===b?[a]:[a,b]){g.items.push(it);if(hits.has(it.id))g.issues++;g.at=Math.max(g.at,it.at||0,...Object.values(it.ft||{}));g.at88=Math.max(g.at88||0,it.at||0,...Object.entries(it.ft||{}).filter(e=>!MOVEF88.has(e[0])).map(e=>e[1]))}
 if(!led||it.chk){const user=(led?it.cBy:it.by)||'미상',z=actual.get(user)||[0,0,0];z[led?1:0]++;if((led?it.cAt:it.at)>=dayStart())z[2]++;actual.set(user,z)}
 if(ledger&&!led)continue;
 if(!ledger&&!a.id&&!b.id)continue;/* v53 B1: 서가 없는 철은 등록률 분자에서도 뺌(분모인 실물 수는 실제 서가만 셈) */
 const w=a.s.asg||'미배정';if(!people.has(w))people.set(w,{w,n:0,total:0});
 const z=people.get(w);if(led){total++;z.total++}
 if(!led||it.chk){done++;z.n++}
 }
 const list=[...map.values()].sort((a,b)=>ncmp(a.id,b.id));
 for(const g of list){
 const {s,n}=g,ex=s.expected,sg=s.sign;g.fin=doneAt135(g.s.id&&g.s);g.work=!!g.id&&(!ledger||!!g.fin||ledIndex().by.has(g.id));/* v135: 대장에 철이 없는 서가는 할 일로 세지 않음 */
 if(!ledger){if(ex==null){if(g.id)unknown++}/* v53 B1: 서가 없는 철 묶음('')도 '실물 수 안 적음'으로 세어 등록률·완료 예상이 영영 막혔고 칩 숫자와 달랐음. 그 묶음은 '서가 미지정' 카드로 따로 보임 */else{total+=ex;const z=people.get(s.asg||'미배정')||{w:s.asg||'미배정',n:0,total:0};z.total+=ex;people.set(z.w,z)}}
 g.block=!g.id?'서가 미지정':ex==null?'실물 철 수 안 적음':n!==ex?'수량차이':g.issues?'미해결 충돌':g.left?'점검 미완료':g.missing&&!s.exception?'미발견 기록물':approvalBlock(g);
 g.sig85=JSON.stringify([n,g.q,g.at,ex,g.items.reduce((a,x)=>a+(x.log?x.log.filter(h=>!String(h.by||'').startsWith('병합')).length:0),0) /* v85: 합칠 때 받는 쪽에만 생기는 '병합' 기록까지 세면 다른 기기의 승인이 재검토로 풀림 */,g.items.map(x=>x.id).sort().join(',')]);
 g.sig=JSON.stringify([n,g.q,g.at88||0,ex,g.items.reduce((a,x)=>a+(x.log?x.log.filter(h=>!String(h.by||'').startsWith('병합')&&!MOVEF88.has(h.f)).length:0),0),g.items.map(x=>x.id).sort().join(',')]);/* v88: 이동 계획(옮길 서가·이동 기록)만 바뀐 것은 철 내용이 그대로이므로 승인 표시를 풀지 않음. 전에는 계획을 세우거나 취소하면 승인한 서가가 재검토로 바뀜 */
 g.state=sg?.state&&sg.state!=='해제'?(sg.sig!==g.sig&&sg.sig!==g.sig85&&sg.sig!==JSON.stringify([n,g.q,g.at,ex,g.items.reduce((a,x)=>a+(x.log?.length||0),0),g.items.map(x=>x.id).sort().join(',')])||g.block?'재검토':sg.state) /* v85: 앞 판 방식으로 만든 승인 표시도 그대로 인정 */:g.issues?'재검토':ex!=null&&n!==ex?'수량차이':g.fin?'작업 끝':g.items.length?'점검중':s.asg?'배정':'미작업'
 }
 return {list,actual,people,done,total,unknown,ledger}
}
let back50=null;
function return50(){
 const button=$('#return50');if(!button)return;
 button.hidden=!M||!back50||back50.sid!==M.sid||TAB==='hub'||!['input','move','tidy','check'].includes(TAB);
 if(!button.hidden)button.textContent='← 현황 복귀 · '+back50.label
}
$('#return50').onclick=()=>{
 if(!back50||back50.sid!==M?.sid)return;
 const id=back50.id;back50=null;go('hub');
 const t=$$('#hTiles button').find(el=>el.querySelector('b')?.textContent===id)||$('#hTilesH');
 t.tabIndex=t.tagName==='BUTTON'?0:-1;t.focus({preventScroll:true});t.scrollIntoView({block:'center',behavior:'instant'})
};
/* v37 남은 기간 어림: 최근 14일 동안 서가를 마감한 날(작업일)만 세어 하루 평균 마감 서가 수로 나눔. 작업하지 않은 날은 빼므로 '작업일' 기준 */
function eta37(list){const real=list.filter(g=>g.work);const left=real.filter(g=>!g.fin).length;if(!real.length)return '';if(!left)return '모든 서가 완료';
 /* v42 G-5: 아직 손대지 않은 빈 서가가 하나도 없으면 서가를 미리 만들지 않은 것 → 남은 서가 수가 '지금 열린 서가'뿐이라 기간이 틀림. 모른다고 밝히고 하루 평균 철 수만 */
 if(!isLedSurvey()/* v135: 대장 점검은 대장에 서가가 다 있음 */&&real.length>1&&!real.some(g=>!g.fin&&!g.n)){const from=now()-14*864e5,dd=new Set();let k=0;for(const it of I.values()){if(it.del||it.dev==='LEDGER'||!(it.at>=from))continue;k++;dd.add(new Date(it.at).toDateString())}
  return '남은 서가를 알 수 없음(서가 위치를 미리 만들지 않음)'+(k?' · 최근 작업일 하루 평균 '+Math.round(k/dd.size).toLocaleString()+'철':'')+' · [서가·칸]에서 서가 위치를 일괄로 만들면 남은 기간을 어림합니다'}
 const from=now()-14*864e5,days=new Set();let n=0;for(const g of real){const d=+g.fin||0;if(d>=from){n++;days.add(new Date(d).toDateString())}}
 if(!n)return '남은 서가 '+left+'곳 · 서가를 완료하면 남은 기간을 어림합니다';
 const per=n/days.size,need=Math.ceil(left/per);return '남은 서가 '+left+'곳 · 최근 작업일 하루 '+(Math.round(per*10)/10)+'곳 완료 → 약 '+need+' 작업일'}
/* v68 작업 현황: 작업자가 맨 먼저 궁금한 것(오늘 내가 한 양·지금 서가·마감한 서가)을 맨 위 한 줄로. 전에는 기관 전체 숫자만 있어 자기 진도를 알 수 없었음 */
function mine68(list,actual,ledger){const me=M.dev.name||'',z=actual.get(me)||[0,0,0],real=list.filter(g=>g.work),fin=real.filter(g=>g.fin).length,cur=ledger?'':curShelf(),g=cur&&real.find(x=>x.id===cur);
 return '<div class="mine68"><span class="who68">내 작업 · '+esc(me||'이름 없음')+'</span><span>오늘 <b>'+z[2].toLocaleString()+'</b>철</span>'+(cur?'<span>지금 서가 <b>'+esc(cur)+'</b>'+(g?' · 등록 '+g.n.toLocaleString()+'철':'')+'</span>':'')+'<span>완료한 서가 <b>'+fin.toLocaleString()+'</b> / '+real.length.toLocaleString()+'곳</span><button class="btn p" id="goWork68">'+(ledger?'대장 점검 이어 하기':'입력 이어 하기')+'</button></div>'}
/* v68: 상자를 쓰는 조사면 상자 수와 담긴 철 수를 현황에서 바로 봄(전에는 서가 이동 › 상자까지 들어가야 보였음) */
function box68(){const g=bxItems();if(!g.size)return '';let n=0;for(const a of g.values())n+=a.length;return '<button class="btn" id="box68">'+'보존상자 <b>'+g.size.toLocaleString()+'개</b> · 담긴 철 '+n.toLocaleString()+'</button>'}
function hub(){
 if(!M)return;const {list,actual,people,done,total,unknown,ledger}=hubData(),approved=list.filter(g=>g.state==='승인').length;
 const pct=unknown||!total?'<span class="sm mut" style="font-weight:500">'+(ledger?'—':(unknown?'서가 '+unknown.toLocaleString()+'곳 실물 수 안 적음':'—'))+'</span>':(done/total*100).toFixed(1)+'%',fmt=n=>n.toLocaleString();
 hubEl.innerHTML=`<div class="zone"><div class="row"><h2>작업 현황</h2>${hb('hRefresh','새로 고침')/* v90: [시작]의 [화면 새로 고침]과 이름이 달랐음 → 둘 다 [새로 고침] */}${hb('allHistory49','이력')}</div>
 <div class="hint">이 기기와 마지막으로 합친 자료 기준 · ${esc(M.name)} · ${esc(M.dev.name)} · ${fmtHM(now())}</div>
 ${mine68(list,actual,ledger)}
 <div class="stats">${[[ledger?'점검한 대장 철':'등록한 철',fmt(done)],[ledger?'대장 전체':'센 실물 철 (서가 완료 때 적은 수)',fmt(total)],[ledger?'점검률':'수량 대비 등록률',pct],['승인한 서가',approved+' / '+list.length]].map(([k,v],i)=>i===3?'<div class="apv37">'+k+'<b>'+v+'</b><progress aria-label="승인한 서가 비율" max="'+(list.length||1)+'" value="'+approved+'"></progress></div>':'<div>'+k+'<b>'+v+'</b></div>').join('')}</div>
 <div class="insights50"><button class="btn" id="today50">오늘 처리 <b>${fmt([...actual.values()].reduce((n,a)=>n+a[2],0))}철</b> · ${actual.size}명 실적</button><button class="btn" id="people50">담당자별 진척 · ${people.size}개 그룹</button>${box68()}<span class="eta37" id="eta37">${esc(eta37(list))}</span></div>
 <div id="board46"></div>
 <div class="row"><input id="hId" autocomplete="off" placeholder="임시번호 예 A-0001" aria-label="이력 조회 관리번호">${hb('hLog','철 이력')}</div></div>
 <div class="zone"><details id="uxMap"><summary>서고 배치도 · 위치와 완료 현황</summary><div id="uxMapInner"></div></details></div><div class="zone"><div class="row"><h3 id="hTilesH" style="margin:0">서가별 수량과 상태</h3><button class="btn s" id="hAll46" hidden>전체 서가 보기</button></div>
 <div class="row"><input id="hFind" placeholder="서가 또는 담당자 찾기" aria-label="서가 또는 담당자 찾기"><select id="hState" aria-label="서가 상태"><option value="">전체 상태</option>${[...new Set(list.map(g=>g.state))].map(st=>'<option value="'+esc(st)+'">'+esc(stName91(st))+'</option>').join('')}</select><label><input id="hGroup" type="checkbox" style="vertical-align:middle;min-height:20px;width:auto"> 열별 보기</label>${hb('hPrev','이전')}<span id="hPage" aria-live="polite"></span>${hb('hNext','다음')}</div>
 <div id="hTiles" class="tiles"></div></div>
 <div class="zone"><details id="actual50"><summary>입력자별 실적 · ${actual.size}명</summary><div class="scroll"><table class="t"><thead><tr><th>입력자</th><th>등록</th><th>대장 점검</th><th>오늘 합계</th></tr></thead><tbody>${[...actual].map(([w,z])=>'<tr><td>'+esc(w)+'</td><td>'+z.join('</td><td>')+'</td></tr>').join('')}</tbody></table></div></details></div>
 <div class="zone"><details id="hPeople46"><summary>담당자별 진척과 완료 예상일 · ${people.size}명</summary>
 <div class="scroll"><table class="t"><thead><tr><th>배정자</th><th>처리 / 목표</th><th>진행률</th><th>철 / 일</th><th>예상 완료</th></tr></thead><tbody>${[...people.values()].map((z,j)=>`<tr><td>${esc(z.w)}</td><td>${z.n} / ${z.total}</td><td>${unknown||!z.total?'—':(100*z.n/z.total).toFixed(1)+'%'}</td><td><input type="number" style="width:92px" min="1" class="hRate" aria-label="${esc(z.w)} 하루 처리량" value="${esc(lsGet('rate:'+M.sid+':'+z.w)||'')}"></td><td class="hEnd"></td></tr>`).join('')}</tbody></table></div><b id="hEta"></b></details></div>
 <div class="zone"><details><summary>도움말 · 현황 보는 법</summary><p>완료는 현장 작업을 끝낸 상태이고 승인은 관리자가 확인한 상태입니다. 도면의 서가 묶음은 여러 번호대를 포함할 수 있습니다.</p><p>${unknown?'실물 수 안 적음 '+unknown+'칸 · 모든 수량을 입력하면 전체 등록률과 완료일을 계산합니다.':ledger?'미발견도 점검 실적에 포함합니다. 실물 수는 발견한 철과 대장 외 철을 현재 위치에서 셉니다.':'등록률과 승인률은 다릅니다. 수량이 일치해도 실물을 대조하세요.'}</p><p>처리할 일의 숫자를 누르면 그 서가만 아래 목록에 남습니다. 서가를 눌러 실물 수를 입력하고 승인을 요청하세요. 카드에는 등록 철 / 실물 철과 권 수가 표시됩니다.</p><p>배정자별 진척은 배정 서가의 실적입니다. 실제 입력자는 각 기록물의 이력에서 확인하세요. 최근 하루 평균 처리량을 직접 입력하면 완료 예상일을 계산합니다. 주말을 제외하며 공휴일과 검수 시간은 별도입니다.</p><p>기존 ‘이 서가 끝’은 현장 표시입니다. 수량과 충돌을 확인한 후 요청하고, 관리 모드에서 승인하거나 반려합니다. 변경 시 재검토로 돌아갑니다. 관리 모드는 사용자 인증을 제공하지 않습니다.</p><p>이력은 수정판에서 기록한 변경부터 확인할 수 있습니다. 다른 기기에서도 수정판을 사용하세요. 조사 전체를 복구하려면 시작 탭의 사본을 이용하세요.</p></details></div>`;
 const store50=uxKey()+':board50',state50=ux.resume===false?{}:uxRead(store50,{})||{};
 const PS46=()=>mode44()==='phone'?24:mode44()==='tablet'?48:80;
 let page=Math.max(0,Math.floor((Number(state50.offset)||0)/PS46())),f46=['idle','req','bad','unk'].includes(state50.f)?state50.f:'';
 $('#hFind').value=String(state50.q||'');$('#hState').value=state50.state||'';if($('#hState').selectedIndex<0)$('#hState').selectedIndex=0;$('#hGroup').checked=!!state50.group;
 $('#goWork68').onclick=()=>go(isLedSurvey()?'check':'input');if($('#box68'))$('#box68').onclick=()=>{go('move');$('#advanced33')?.click();setTimeout(()=>($('#bxPan')||$('#mvBody'))?.scrollIntoView({block:'start'}),60)};
 for(const [a,d] of [['today50','actual50'],['people50','hPeople46']])$('#'+a).onclick=()=>{const box=$('#'+d);box.open=true;box.querySelector('summary').focus();box.scrollIntoView({block:'center'})};
 const P46={bad:g=>['재검토','수량차이'].includes(g.state)||!!g.issues||!!g.missing&&!g.s.exception,req:g=>g.state==='요청',unk:g=>g.s.expected==null&&!!g.id,idle:g=>['미작업','배정'].includes(g.state)};
 const N46={bad:'확인 필요 서가',req:'관리자 승인 대기',unk:'실물 수 안 적음',idle:'아직 안 한 서가'};
 function board46(){
  const live=[...I.values()].filter(a=>!a.del),led=live.filter(isLed);
  const rows=Object.keys(P46).map(k=>[k,N46[k],list.filter(P46[k]).length]);
  const ext=ledger?[['left','미점검 대장 철',led.filter(a=>!a.chk).length],['없음','없음',led.filter(a=>a.chk==='없음').length],['위치다름','위치다름',led.filter(a=>a.chk==='위치다름').length]]:[];
  const conf=(M.fconf||[]).length;
  /* v111: 0건인 칸이 절반이라 자리를 차지하고 하나가 다음 줄로 밀렸음 → 0건은 이름만 한 줄로 */
  const all111=[...rows.map(([k,l,n])=>[l,n,'data-f46="'+k+'" aria-pressed="'+(f46===k)+'"','']),...ext.map(([k,l,n])=>[l,n,'data-st46="'+k+'" title="대장 정렬에서 보기"',' l46'])];
  if(uiMode()!=='field')all111.push(['두 사람이 다르게 적음',conf,'id="conf46" title="목록 정리에서 보기"',' l46']);
  const none111=all111.filter(x=>!x[1]).map(x=>x[0]);
  $('#board46').innerHTML='<h3 class="h46">처리할 일</h3><div class="chips46" role="group" aria-label="처리할 일">'+
   all111.filter(x=>x[1]).map(([l,n,at,c])=>'<button type="button" class="c46'+c+'" '+at+'><b>'+n.toLocaleString()+'</b><span>'+l+'</span></button>').join('')+
   '</div>'+(none111.length?'<p class="zero46">0건: '+none111.join(' · ')+'</p>':'');
  $$('#board46 [data-f46]').forEach(b=>b.onclick=()=>{const k=b.dataset.f46;f46=f46===k?'':k;$('#hState').value='';$('#hFind').value='';page=0;draw();board46();$('#hTilesH').tabIndex=-1;$('#hTilesH').focus({preventScroll:true});$('#hTilesH').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
  $$('#board46 [data-st46]').forEach(b=>b.onclick=()=>{back50={sid:M.sid,label:b.querySelector('span').textContent};CKS.view='sort';S44.st=b.dataset.st46;S44.open=null;S44.q='';S44.diff=S44.only=false;S44.limit=80;go('check');renderCheck()});
  if($('#conf46'))$('#conf46').onclick=()=>{back50={sid:M.sid,label:'두 사람이 다르게 적음'};TD.filter='fconf';go('tidy')};
  $('#hTilesH').textContent='서가별 수량과 상태'+(f46?' · '+N46[f46]+'만':'');$('#hAll46').hidden=!f46&&!$('#hFind').value&&!$('#hState').value&&!page;
 }
 function draw(){const q=$('#hFind').value.trim().toLowerCase(),st=$('#hState').value,L=list.filter(g=>(!st||g.state===st)&&(!f46||P46[f46](g))&&(g.id+' '+(g.s.asg||'')).toLowerCase().includes(q));
 page=Math.min(page,Math.max(0,Math.ceil(L.length/PS46())-1));const a=L.slice(page*PS46(),page*PS46()+PS46());
 $('#hAll46').hidden=!f46&&!q&&!st&&!page;
 if(ux.resume!==false)lsSet(store50,JSON.stringify({q:$('#hFind').value,state:st,group:$('#hGroup').checked,offset:page*PS46(),f:f46}));
 $('#hPage').textContent=L.length?(page+1)+' / '+Math.ceil(L.length/PS46())+' · '+L.length+'칸':'0칸';$('#hPrev').disabled=!page;$('#hNext').disabled=(page+1)*PS46()>=L.length;
 let prev=null;$('#hTiles').innerHTML=!a.length?(Object.keys(M.shelves||{}).length?'<p class="empty23">조건에 맞는 서가가 없습니다. 검색어나 상태를 확인하세요.</p>':'<p class="empty23">아직 만든 서가가 없습니다. [서가·칸] 탭에서 서가·칸을 만들면 여기에 서가별 진행이 보입니다.</p>'):a.map(g=>{const pa=parts49(g.id),rack=pa[2]?pa[0]:'기타';const header=$('#hGroup').checked&&prev!==rack?'<b style="grid-column:1/-1;margin-top:8px">'+esc(rack)+' 열</b>':'';prev=rack;return header+`<button data-st="${esc(g.state)}"><b>${esc(g.id||'미지정')}</b><small>${esc(stName91(g.state))} · ${esc(g.s.asg||'미배정')}</small><small>${g.s.expected==null?'등록 '+g.n+'철':'등록 '+g.n+' / 실물 '+esc(g.s.expected)+'철'} · ${g.q}권</small><small>${esc(g.block||'수량 일치')}</small></button>`}).join('')||'표시할 서가가 없습니다. 양식·서가에서 서가를 추가하세요.';
 $$('#hTiles button').forEach((b,j)=>b.onclick=()=>shelfPanel(a[j]))}
 board46();$('#hAll46').onclick=()=>{f46='';$('#hFind').value='';$('#hState').value='';$('#hGroup').checked=false;page=0;draw();board46()};$('#hGroup').onchange=draw;$('#hFind').oninput=$('#hState').onchange=()=>{page=0;draw()};$('#hPrev').onclick=()=>{page--;draw()};$('#hNext').onclick=()=>{page++;draw()};draw();
 $('#uxMap').ontoggle=()=>{if($('#uxMap')?.open)uxMapDraw()};$('#hRefresh').onclick=refresh321;$('#allHistory49').onclick=changes23;
 $('#hLog').onclick=()=>actions49('item',$('#hId').value.trim());$('#hId').onkeydown=e=>{if(e.key==='Enter')$('#hLog').click()};
 function eta(){let max=0,missing=unknown;const ends=$$('.hEnd'),P=[...people.values()];
 $$('.hRate').forEach((el,j)=>{const z=P[j],r=+el.value,left=Math.max(0,z.total-z.n),n=left?Math.ceil(left/r):0;
 if(unknown||left&&(!(r>=1)||!Number.isFinite(n))){ends[j].textContent='—';missing++;return}
 ends[j].textContent=n?workday(n):'완료';max=Math.max(max,n)});
 /* v39: 실물 수가 빈 서가가 있어 계산이 안 될 때도 '처리량을 입력하세요'만 나와 무엇을 할지 몰랐음 */
 if(unknown){$('#hEta').innerHTML='서가 '+unknown+'곳의 실물 철 수가 비어 있어 계산할 수 없습니다. 서가 카드를 눌러 실물 수를 적으세요. <button type="button" class="btn s" id="hUnk39">실물 수 안 적음 서가 보기</button>';
  $('#hUnk39').onclick=()=>{const c=$('#board46 [data-f46="unk"]');if(c&&!c.disabled&&c.getAttribute('aria-pressed')!=='true')c.click();else $('#hTilesH')?.scrollIntoView({block:'center'})};return}
 $('#hEta').textContent=!total?'목표 수량이 없습니다.':missing?'예상 완료가 —인 줄에 하루 처리량(1 이상)을 적으세요.':max?'전체 예상 완료 '+workday(max)+' · '+max+' 작업일':'목표 수량 도달'}
 $$('.hRate').forEach((el,j)=>el.oninput=()=>{lsSet('rate:'+M.sid+':'+[...people.keys()][j],el.value);eta()});eta()
}
function workday(n){const d=new Date();if(n>1000000)return '범위 초과';while(d.getDay()%6===0&&n){d.setDate(d.getDate()+1);if(d.getDay()===1)n--}d.setDate(d.getDate()+7*Math.floor(n/5));n%=5;while(n){d.setDate(d.getDate()+1);if(d.getDay()%6)n--}return d.toLocaleDateString('ko-KR')}
/* v39: 막힘 사유만 보이고 어디서 무엇을 할지 말하지 않았음 → 사유별 다음 할 일 */
const NEXT39={'서가 미지정':'목록 정리에서 이 철들의 서가를 지정하세요.','실물 철 수 안 적음':'위 칸에 센 실물 철 수를 적고 [수량 저장]을 누르세요.','수량차이':'등록 수와 실물 수를 맞추세요 (누락·중복 확인 후 [수량 저장]).','미해결 충돌':'[목록 정리]의 ‘두 사람이 다르게 적음’이나 ‘번호 겹침’에서 맞는 값을 고르세요.','삭제 충돌':'목록 정리에서 삭제 충돌을 먼저 처리하세요.','점검 미완료':'대장 점검에서 이 서가의 남은 철을 점검하세요.','미발견 기록물':'관리자가 [미발견 사유]를 적어야 합니다.','반려 미처리':'반려된 철을 고친 뒤 다시 확정하세요.','미확정 철':'목록 정리 탭에서 이 서가의 철을 골라 [확정]하세요.','필수값 확인':'제목·생산연도가 비었거나 틀린 철을 고치세요.'};
async function shelfPanel(g){
 const {id,s}=g;if(!id)return toast('목록 정리에서 서가를 지정하세요','n');
 const sg=s.sign,acts=[{label:'닫기',v:null},{label:'수량 저장',v:'count',cls:'p'},{label:'입력으로',v:'input'},{label:'서가 이동',v:'move'},{label:'3D 위치',v:'map54'}];
 if(g.missing&&uiMode()!=='field')acts.push({label:'미발견 사유',v:'reason'});if(!g.block&&!['요청','승인'].includes(g.state))acts.push({label:'승인 요청',v:'요청'});
 if(uiMode()!=='field'&&g.state==='요청')acts.push({label:'관리자 승인',v:'승인'},{label:'반려',v:'반려',cls:'dz90'});
 if(sg&&sg.state!=='해제'&&(uiMode()!=='field'||g.state!=='승인'))acts.push({label:'승인 해제',v:'해제',cls:'dz90'})/* v90: 되돌리기 어려운 [반려]·[마감 해제]가 일반 단추 사이에 붙어 있었음 → dz90으로 왼쪽에 떼어 둠(순서·Enter는 그대로) */;
 const dialog=modal(`<h3>${esc(id)} · ${esc(stName91(g.state))}</h3><p>배정 ${esc(s.asg||'없음')} · 등록 ${g.n}철 / ${g.q}권 · 미점검 ${g.left} · 미발견 ${g.missing} · 충돌 ${g.issues}</p>
 <label class="fld">실물 철 수<input type="number" id="expected" min="0" value="${esc(s.expected??'')}"></label><p id="hDiff"></p>
 <p>${esc(g.block==='미해결 충돌'?'두 사람이 다르게 적은 것이 있음'/* v143: 엑셀에 나가는 값은 그대로 */:g.block||'수량 일치')} · 수량을 바꾸면 먼저 저장하세요.</p>${g.block&&NEXT39[g.block]?'<p class="sm">'+esc(NEXT39[g.block])+' 이 일을 마치면 [승인 요청]이 나타납니다.</p>':''}
 ${sg?'<p>최근 처리 '+esc(sg.state)+' · '+esc(sg.by)+' · '+fmtT(sg.t)+' '+esc(sg.note)+'</p>':''}
 <label class="fld">처리 메모<input id="signMemo" placeholder="반려 사유 등"></label><details><summary>포함된 기록물 ${g.items.length}철</summary>${g.items.slice(0,100).map(it=>'<p>'+esc(it.id)+' '+esc(it.title)+'</p>').join('')}<small>최대 100건 표시</small></details>`,acts);
 /* v39: 수를 고친 채 [마감 요청]·[승인]·[반려]를 누르면 창이 닫히며 적은 수·메모가 사라졌음 → 저장 전에는 그 버튼을 끄고 알림 */
 const signI39=acts.map((x,i)=>['요청','승인','반려','해제'].includes(x.v)?i:-1).filter(i=>i>=0);
 const el=$('#expected');el.oninput=()=>{const diff=g.n-Number(el.value),ch=String(s.expected??'')!==el.value;for(const i of signI39){const b=$(`#modalBox [data-i="${i}"]`);if(b)b.disabled=ch}
  $('#hDiff').textContent=(el.value===''?'실물을 먼저 세어 주세요.':diff===0?'수량 일치':diff<0?'등록이 '+(-diff)+'철 적습니다. 누락을 확인하세요.':'등록이 '+diff+'철 많습니다. 중복을 확인하세요.')+(ch&&signI39.length?' · 바꾼 수는 [수량 저장]을 먼저 누르세요.':'')};el.oninput();const a=await dialog;
 if(!a||READONLY||LOCK_LOST)return;
 if(a==='map54')return MapP.focus(id);
 if(a==='move'||a==='input'){
 if(a==='input'&&F.mode==='edit')return toast('입력 화면에서 고치던 철을 저장하거나 취소하세요','n');
 
 back50={sid:M.sid,id,label:id};if(a==='move')return openMove33(id);go('input');if(await setShelf(id)===false)back50=null; /* v86: 기다리지 않아 서가 고르기를 취소해도 [돌아가기]가 남았음 */return
 }
 const v=$('#expected').value,t=now(),r=M.shelves[id]??=shNew(id,t,Object.keys(M.shelves).length);
 if(a==='reason'){const memo=$('#signMemo').value.trim();if(!memo)return toast('처리 메모에 사유를 입력하세요','n');shSet(r,'exception',{memo,by:M.dev.name,t},t)}
 else if(a==='count'){if(!/^\d+$/.test(String(v).trim())||!Number.isSafeInteger(+v))return toast('0 이상의 실물 철 수를 숫자로만 입력하세요 (예: 24)','w');/* v53 C3: 1e3이 1000으로 저장되었음 → 숫자만 받음 */if(r.expected!==+v)invalidate(id);shSet(r,'expected',+v,t)}
 else{if(String(s.expected??'')!==v)return toast('수량을 먼저 저장하세요','w');shSet(r,'sign',{state:a,by:M.dev.name,t,note:$('#signMemo').value,sig:g.sig},t);
 shSet(r,'done',a==='승인'?t:0,t);shSet(r,'by',M.dev.name,t)}
 markMeta();await flush();hub();toast(saveErr||'서가에 반영했습니다',saveErr?'w':'')
}
async function showHistory(id,page=0){
 const it=I.get(id.trim())||I.get(parseId(id)?.id);if(!it)return toast('관리번호를 확인하세요','n');
 const own=new Set((it.log||[]).filter(h=>!String(h.by||'').startsWith('병합')).map(h=>JSON.stringify([h.f,h.b,h.v]))),all=[...(it.log||[])].reverse().filter(h=>!inner124(h.f)&&!(String(h.by||'').startsWith('병합')&&own.has(JSON.stringify([h.f,h.b,h.v])))&&fcV(h.f,h.b)!==fcV(h.f,h.v)/* v144: '빈칸 → 빈칸' 줄 */)/* v123: 점검 시각·점검자 같은 속 기록(cAt·cBy)과, 같은 고침을 합치며 또 적은 줄은 뺌 */.sort((a,b)=>b.t-a.t),L=all.slice(page*30,page*30+30),btn=[{label:'닫기',v:null}];
 if(page)btn.push({label:'이전',v:-1});if(all.length>(page+1)*30)btn.push({label:'다음',v:1});
 const p=modal(`<h3>${esc(it.id)} · 변경 이력 ${all.length}건</h3><p>${esc(it.title)} · ${esc(it.by)} · ${isLed(it)?'불러옴':'입력'} ${fmtT(it.at)}${it.del?' · 지운 철':''}</p><div class="scroll" style="max-height:48vh;overflow-wrap:anywhere"><div class="uxTimeline">${L.map((h,j)=>`<article><time>${fmtT(h.t)}</time> · <small>${esc(h.by)}</small><br><b>${esc(fNm137(h.f))}</b><p><del>${esc(fcV(h.f,h.b))}</del> → <ins>${esc(fcV(h.f,h.v))}</ins></p><button data-restore="${j}" class="btn s">변경 전 값 복원</button></article>`).join('')||'이 버전에서 기록한 변경이 없습니다.'}</div></div>`,btn);
 $$('#modalBox [data-restore]').forEach((b,j)=>b.onclick=async()=>{
 const h=L[j];if(READONLY||LOCK_LOST||!await ask61(fNm137(h.f)+' 현재 값 '+fcV(h.f,fieldVal(it,h.f))+' → '+fcV(h.f,h.b)+' 로 복원할까요?',{ok:'복원'}))return;
 $('#modalBox .acts button').click();restoreField(it,h);markItem(it.id);await flush();hub();$('#hId').value=it.id;toast(saveErr||'해당 칸을 복원했습니다. 연관된 항목도 확인하세요.')});
 const d=await p;if(d)showHistory(id,page+d)
}

