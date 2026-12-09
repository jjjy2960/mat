/* ===================== 시작 ===================== */
/* 같은 PC의 두 창(탭)에서 함께 쓰면 같은 임시번호로 서로 덮어쓰므로 한 창만 쓰게 합니다.
   먼저 연 창이 닫히면 기다리던 창이 저절로 이어서 열립니다. */
const LOCK='slr-shelf-register-main';
function dupTab(on){let o=$('#dupTab');if(!on){if(o)o.style.display='none';return}
  if(!o){o=document.createElement('div');o.id='dupTab';o.setAttribute('role','alertdialog');o.innerHTML=`<div class="dupbox"><h2>이 화면이 다른 창에서 이미 열려 있습니다</h2><p>같은 PC의 두 창(탭)에서 함께 입력하면 같은 임시번호로 서로 덮어써서 <b>철이 사라질 수 있습니다.</b> 먼저 연 창에서 계속하세요.</p><p class="sm mut">먼저 연 창을 닫으면 이 창이 저절로 이어서 열립니다. 다른 PC에서 입력한 것은 [시작] &gt; 작업 파일로 합치세요.</p></div>`;document.body.appendChild(o)}
  o.style.display='flex'}
function tabLock(){return new Promise(res=>{if(!navigator.locks||!navigator.locks.request)return res(true);
  const hold=()=>{dupTab(false);res(true);return new Promise(()=>{})};
  navigator.locks.request(LOCK,{ifAvailable:true},lk=>{if(lk)return hold();dupTab(true);navigator.locks.request(LOCK,hold).catch(()=>res(true))}).catch(()=>res(true))})}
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
window.__slr={shMerge,rpData,exRows,outRows,shelfRanges,tdRows,rackGroups,get M(){return M},get LICENSE(){return LICENSE},get LIC_ST(){return LIC_ST},licStSave,licLoadFile,licAdopt,licFromHtml,autoWrite,_setFsh:h=>{fsh=h;fshOk=true},workText,workVerify,I,flush,checks,mergeItem,boxSummary,importWork,workFile,parseId,form,scanSheet,buildForm,formSheet,cellVal,tYear,rkGen};
boot();
}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.qbtn');if(!b)return;const p=b.closest('.fold');if(p){p.classList.add('open');b.setAttribute('aria-expanded','true')}});
