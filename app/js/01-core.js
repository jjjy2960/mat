{
'use strict';
/* ===================== 서가 목록 작성 (PC·태블릿) =====================
   대장 없는 서고에서 임시라벨을 붙인 철마다 목록을 만드는 화면.
   저장: IndexedDB 'shelf-register' (휴대폰 점검 앱의 'shelf-survey'·'ss-*' 와 겹치지 않음)
   여러 PC: [작업 파일 저장] → USB → 다른 PC에서 [불러오기]. 칸마다 나중에 바꾼 값이 이김. */
const VER='@VER@';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=()=>Date.now();
const pad=(n,k=2)=>String(n).padStart(k,'0');
const fmtT=t=>{if(!t)return'';const d=new Date(t);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`};
const fmtHM=t=>{if(!t)return'';const d=new Date(t);return `${pad(d.getHours())}:${pad(d.getMinutes())}`};
const stamp=()=>{const d=new Date();return `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`};
const dayStart=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
/* 한 번 만든 비교기를 계속 씀 (localeCompare에 옵션을 주면 부를 때마다 새로 만들어 2만 철에서 1초 넘게 걸림) */
const KOC=new Intl.Collator('ko',{numeric:true});const ncmp=(a,b)=>KOC.compare(String(a??''),String(b??''));
const rid=()=>Math.random().toString(36).slice(2,8)+now().toString(36).slice(-4);
const THIS_YEAR=new Date().getFullYear();
const clone=o=>JSON.parse(JSON.stringify(o));
const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
const fileSafe=s=>String(s||'').replace(/[\\/:*?"<>|\s]+/g,'_').slice(0,40);

const RET=['1','3','5','10','30','준영구','영구','모름'];
const retL=r=>r==null||r===''?'':/^\d+$/.test(r)?r+'년':r;
const normRet=v=>{v=String(v??'').trim().replace(/\s/g,'');if(!v)return'';if(/^[?？]|^모/.test(v))return'모름';if(/^준/.test(v))return'준영구';if(/^영/.test(v))return'영구';const m=/^(\d+)/.exec(v);if(m&&RET.includes(String(+m[1])))return String(+m[1]);return null};
const FORMS=['일반문서','대장','카드','도면','시험지','설문지','사진·필름','기타'];
const CONDS=['훼손','곰팡이·얼룩','철침·클립','낱장 흩어짐','표지 없음'];
const NOTES=['표지 훼손','제목 일부 안 보임','연도 추정','다른 기관 기록물 섞임','비밀 표시 있음','재확인 필요'];
const REG=['미등록','등록'];
/* 철 한 줄의 칸 */
const FIELDS=['shelf','title','y1','y2','dept','task','ret','vol','reg','regNo','form','cond','note','box','serial','opinion','ok','okDev','del','x',
  /* 대장 점검: 결과·실제 서가·점검 때·점검자 / 이동: 옮길 서가·옮긴 때·옮긴 사람·옮기기 전 서가 */
  'chk','real','cAt','cBy','to','mvd','mvBy','mvFrom','qty','pack','pkBy','lsn','lbox',
  /* 검토: 상태(''·rev·back)·되돌림 사유·검토자·때·되돌림 뒤 고친 때 */
  'rv','rvWhy','rvBy','rvAt','rvFix'];
const WATCH=['shelf','title','y1','y2','dept','task','ret','vol','box','del'];   /* 확정 뒤 바뀌면 알릴 칸 */

/* ---------------- 상태 ---------------- */
let M=null;               /* 조사 설정(메타) */
const I=new Map();        /* 임시번호 → 철 */
let ver=0;                /* 바뀔 때마다 +1 (검사 다시 계산) */

/* ---------------- 저장 (IndexedDB, 안 되면 localStorage) ---------------- */
let DB=null, mode='idb';
const pendMeta={v:false}, pendItems=new Set();
let flushT=null, lastSaved=0, saveErr='';
/* 브라우저가 저장을 막은 경우(예: 안드로이드에서 파일을 바로 연 화면): 닫으면 입력이 사라지므로 알림 */
let STORE_BAD=false;
/* 다른 창이 잠금을 가져가면(이 창은 멈춤) 저장하지 않음: 다른 창의 새 내용을 옛 내용으로 덮지 않게 */
let LOCK_LOST=false;
/* 더 새 판으로 저장된 자료를 옛 판으로 열었거나 저장소를 읽지 못함: 저장하지 않음 */
let READONLY=false;
let RECOVERED=0;
const BOOT_HOOKS=[];   /* 판별 조각(tablet.js 등)이 켤 때 할 일 */
function dbOpen(){return new Promise(res=>{
  try{const rq=indexedDB.open('shelf-register',1);
    rq.onupgradeneeded=()=>{const d=rq.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');if(!d.objectStoreNames.contains('items'))d.createObjectStore('items',{keyPath:'id'})};
    rq.onsuccess=()=>{DB=rq.result;res(true)};rq.onerror=()=>res(false);rq.onblocked=()=>res(false);
  }catch(e){res(false)}})}
function idbGetAll(){return new Promise((res,rej)=>{const tx=DB.transaction(['kv','items']);const out={meta:null,items:[],fsh:null};
  tx.objectStore('kv').get('meta').onsuccess=e=>{out.meta=e.target.result||null};
  tx.objectStore('kv').get('fsh').onsuccess=e=>{out.fsh=e.target.result||null};
  tx.objectStore('items').getAll().onsuccess=e=>{out.items=e.target.result||[]};
  tx.oncomplete=()=>res(out);tx.onerror=()=>rej(tx.error)})}
/* 아직 디스크에 다 쓰이지 않은 것: 창을 닫는 순간 비상 기록(localStorage, 바로 씀)으로 남겨 다음에 열 때 되살림 */
const unsaved=new Set();let metaUns=false;
function journal(){if(mode!=='idb'||!M||READONLY||LOCK_LOST)return;
  const ids=[...new Set([...unsaved,...pendItems])];if(!ids.length&&!metaUns&&!pendMeta.v)return;
  try{let meta=null;if(metaUns||pendMeta.v){const s=JSON.stringify(M);if(s.length<1.5e6)meta=M}
    localStorage.setItem('slr-pend',JSON.stringify({sid:M.sid,t:now(),meta,items:ids.map(i=>I.get(i)).filter(Boolean)}))}catch(e){}}
function journalDrop(){if(!unsaved.size&&!metaUns&&!pendItems.size&&!pendMeta.v){try{localStorage.removeItem('slr-pend')}catch(e){}}}
const itT=it=>Math.max(it.at||0,...Object.values(it.ft||{}).map(Number).filter(x=>x>0));
function journalRecover(){let n=0;try{const j=JSON.parse(localStorage.getItem('slr-pend')||'null');
  if(j&&M&&j.sid===M.sid){for(const it of (j.items||[])){if(!it||!it.id)continue;const c=I.get(it.id);if(!c||itT(it)>=itT(c)&&JSON.stringify(c)!==JSON.stringify(it)){I.set(it.id,it);pendItems.add(it.id);n++}}
    if(j.meta&&(j.meta.seenT||0)>=(M.seenT||0)&&JSON.stringify(j.meta)!==JSON.stringify(M)){M=j.meta;pendMeta.v=true;n++}}
  localStorage.removeItem('slr-pend')}catch(e){}
  return n}
function markMeta(){pendMeta.v=true;metaUns=true;schedule()}
function markItem(id){pendItems.add(id);unsaved.add(id);ver++;schedule()}
function schedule(){M&&(M.dirty=(M.dirty||0)+1);clearTimeout(flushT);flushT=setTimeout(flush,120);showSave()}
function flush(){
  clearTimeout(flushT);flushT=null;
  if(!M||LOCK_LOST||READONLY)return Promise.resolve();
  M.appVer=VER;{const t=now();if(t>(M.seenT||0))M.seenT=t}
  if(mode==='ls'){try{localStorage.setItem('slr-doc',JSON.stringify({meta:M,items:[...I.values()]}));pendItems.clear();pendMeta.v=false;lastSaved=now();saveErr=''}catch(e){saveErr=STORE_BAD?'저장 안 됨 (브라우저가 막음). 작업 파일로 내보내세요.':'저장 공간이 부족합니다. 작업 파일을 저장하세요.'}showSave();return Promise.resolve()}
  if(!DB)return Promise.resolve();
  const ids=[...pendItems];pendItems.clear();const wm=pendMeta.v||true;pendMeta.v=false;
  return new Promise(res=>{try{
    const tx=DB.transaction(['kv','items'],'readwrite');
    if(wm)tx.objectStore('kv').put(M,'meta');
    const st=tx.objectStore('items');for(const id of ids){const it=I.get(id);if(it)st.put(it)}
    tx.oncomplete=()=>{for(const i of ids)if(!pendItems.has(i))unsaved.delete(i);if(wm&&!pendMeta.v)metaUns=false;journalDrop();lastSaved=now();saveErr='';showSave();res()};
    tx.onerror=tx.onabort=()=>{saveErr='이 PC에 저장하지 못했습니다: '+(tx.error&&tx.error.message||'');ids.forEach(i=>pendItems.add(i));showSave();res()};
  }catch(e){saveErr='저장 오류: '+e.message;showSave();res()}})}
function wipeAll(){unsaved.clear();metaUns=false;try{localStorage.removeItem('slr-pend')}catch(e){}return new Promise(res=>{if(mode==='ls'){localStorage.removeItem('slr-doc');return res()}
  const tx=DB.transaction(['kv','items'],'readwrite');{const kv=tx.objectStore('kv');kv.delete('meta');kv.delete('fsh')}tx.objectStore('items').clear();tx.oncomplete=()=>res();tx.onerror=()=>res()})}
function kvPut(k,v){if(!DB)return;try{const tx=DB.transaction('kv','readwrite');tx.objectStore('kv').put(v,k)}catch(e){}}
addEventListener('pagehide',()=>{journal();if(flushT)flush()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){journal();if(flushT)flush();autoWrite()}});

/* ---------------- 자동 저장 파일 (크롬·엣지 PC) ---------------- */
let fsh=null, fshOk=false, fshLast=0, fshErr='';
const fsSupported=()=>typeof window.showSaveFilePicker==='function';
async function fsPick(){
  try{const h=await window.showSaveFilePicker({suggestedName:`목록작성_자동저장_${fileSafe(M.name)}_${M.dev.code}.json`,types:[{description:'작업 파일',accept:{'application/json':['.json']}}]});
    fsh=h;fshOk=true;kvPut('fsh',h);await autoWrite(true);toast('자동 저장 파일을 정했습니다. 바뀔 때마다 1분 안에 이 파일에도 저장합니다.')}
  catch(e){if(e&&e.name!=='AbortError')toast('자동 저장 파일을 정하지 못했습니다: '+e.message,'w')}
  renderStart();showSave()}
async function fsReconnect(){if(!fsh)return;try{const p=await fsh.requestPermission({mode:'readwrite'});fshOk=p==='granted';if(fshOk)await autoWrite(true)}catch(e){fshOk=false}renderStart();showSave();renderBanner()}
let autoBusy=false, autoDirtyAt=-1;
async function autoWrite(force){
  if(DESK)await deskBackup(force);
  if(!fsh||!fshOk||!M||autoBusy||LOCK_LOST||READONLY)return;
  if(!force&&autoDirtyAt===M.dirty)return;
  autoBusy=true;
  try{const w=await fsh.createWritable();await w.write(await workText());await w.close();fshLast=now();fshErr='';autoDirtyAt=M.dirty}
  catch(e){fshErr=e.message;fshOk=false}
  autoBusy=false;showSave()}
setInterval(()=>autoWrite(),60000);

