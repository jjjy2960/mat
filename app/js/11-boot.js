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
    :`<div class="dupbox"><h2>이 화면이 다른 창에서 이미 열려 있습니다</h2><p>같은 기기의 두 창(탭)에서 함께 입력하면 같은 임시번호로 서로 덮어써서 <b>철이 사라질 수 있습니다.</b> 먼저 연 창에서 계속하세요.</p><p class="sm mut">먼저 연 창을 닫으면 이 창이 저절로 이어서 열립니다. 다른 창이 안 보이거나 이미 닫았다면(새로고침 직후, 태블릿에서 뒤에 남은 창) 아래 단추를 누르세요.</p><div class="row" style="margin-top:12px"><button class="btn p" id="dupSteal">이 창에서 계속</button></div></div>`;
  const st=$('#dupSteal');if(st)st.onclick=()=>{st.disabled=true;navigator.locks.request(LOCK,{steal:true},lockHold).catch(lockLost)};
  const rl=$('#dupReload');if(rl)rl.onclick=()=>location.reload();
  o.style.display='flex'}
let lockRes=null,lockGot=false;
function lockHold(){lockGot=true;LOCK_LOST=false;dupTab(false);if(lockRes){lockRes(true);lockRes=null}return new Promise(()=>{})}
function lockLost(e){if(lockGot&&e&&e.name==='AbortError'){LOCK_LOST=true;dupTab(true,true)}}
function tabLock(){return new Promise(res=>{if(!navigator.locks||!navigator.locks.request)return res(true);
  lockRes=res;
  const tryOnce=n=>navigator.locks.request(LOCK,{ifAvailable:true},lk=>{if(lk)return lockHold();
      if(n>0){setTimeout(()=>tryOnce(n-1),400);return}
      dupTab(true);navigator.locks.request(LOCK,lockHold).catch(lockLost)})
    .catch(e=>{if(lockGot)lockLost(e);else if(lockRes){lockRes(true);lockRes=null}});
  tryOnce(3)})}
async function boot(){
  if(OFF_LAUNCHER)$('#banner').innerHTML=offLauncherMsg();
  await tabLock();
  const ok=await dbOpen();
  if(ok){try{const d=await idbGetAll();if(d.meta){M=d.meta;for(const it of d.items)I.set(it.id,it)}fsh=d.fsh||null;
      if(fsh){try{fshOk=(await fsh.queryPermission({mode:'readwrite'}))==='granted'}catch(e){fshOk=false}}}
    catch(e){mode='ls'}}
  else mode='ls';
  if(mode==='ls'){try{localStorage.setItem('slr-probe','1');if(localStorage.getItem('slr-probe')!=='1')throw 0;localStorage.removeItem('slr-probe')}catch(e){STORE_BAD=true}}
  if(mode==='ls'){try{const d=JSON.parse(localStorage.getItem('slr-doc')||'null');if(d&&d.meta){M=d.meta;for(const it of d.items)I.set(it.id,it)}}catch(e){}}
  if(M){M.forms=M.forms||{};M.formId=M.formId||'base';M.cur=M.cur||{};M.conflicts=M.conflicts||[];M.resolved=M.resolved||{};M.dupIgnore=M.dupIgnore||{};M.devs=M.devs||{};regDev()}
  if(!await licEnsure())return;
  licApplyDev();
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
  ver++;renderHead();renderBanner();showSave();
  const h=location.hash.slice(1);go(M?(['start','codes','labels','input','tidy','out'].includes(h)?h:'input'):'start');
  if(M&&!shelfList().length&&!I.size&&TAB==='input')go('codes');
  if(typeof tabletAfterBoot==='function')tabletAfterBoot()}
setInterval(()=>{if(M){renderBanner()}licTick()},5*60000);
window.__slr={shMerge,ledIndex,ledStats,setChk,autoChk,ledDiff,locOf,planPairs,planFill,setMoved,shelfSpan,soRows,soCmp,mergeMeta,rpData,exRows,outRows,shelfRanges,tdRows,rackGroups,get M(){return M},get LICENSE(){return LICENSE},get LIC_ST(){return LIC_ST},licStSave,licLoadFile,licAdopt,licFromHtml,autoWrite,_setFsh:h=>{fsh=h;fshOk=true},workText,workVerify,I,flush,checks,mergeItem,boxSummary,importWork,workFile,parseId,form,scanSheet,buildForm,formSheet,cellVal,tYear,rkGen};
boot();
}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.qbtn');if(!b)return;const p=b.closest('.fold');if(p){p.classList.add('open');b.setAttribute('aria-expanded','true')}});
