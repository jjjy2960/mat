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
  try{const rq=indexedDB.open('shelf-register',3);
    rq.onupgradeneeded=()=>{const d=rq.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');if(!d.objectStoreNames.contains('items'))d.createObjectStore('items',{keyPath:'id'});const st=rq.transaction.objectStore('items');if(!st.indexNames.contains('rack29'))st.createIndex('rack29',['shelf','id']);if(!st.indexNames.contains('seq29'))st.createIndex('seq29','localSeq')};
    rq.onsuccess=()=>{DB=rq.result;DB.onversionchange=()=>DB.close();res(true)};rq.onerror=()=>res(false);rq.onblocked=()=>res(false);
  }catch(e){res(false)}})}
let routing30=new Map(),blocks30=0;
function unpack30(x){
 if(!x.id.startsWith('~'))return [x];
 const a=JSON.parse(x.body);if(!Array.isArray(a)||a.length!==x.count||a.some(it=>!it.id||it.shelf!==x.shelf))throw Error('저장 묶음 검증 실패');
 return a
}
function pool30(){
 const dict=new Map(),props=['shelf','dept','task','dev','by','reg','ret','form','place27','cBy','chk'];
 return x=>{for(const k of props){const v=x[k];if(typeof v==='string'&&v.length>1&&v.length<=100){const saved=dict.get(v);if(saved!==undefined)x[k]=saved;else if(dict.size<18000)dict.set(v,v)}}}
}
function block30(a,key){
 const body=JSON.stringify(a);return {id:key,shelf:a[0].shelf,count:a.length,localSeq:Math.max(...a.map(x=>x.localSeq||0)),body}
}
function plan30(map){
 const groups=new Map(),jobs=[],route=new Map();
 for(const x of map.values()){
 let a=groups.get(x.shelf);if(!a||a.length===250){a=[];groups.set(x.shelf,a);jobs.push(a)}a.push(x)
 }
 return {jobs,route}
}
function pack30(st,rows,route){
 if(rows.length===1){st.put(rows[0]);return}
 const ref={id:'~'+uid(),s:rows[0].shelf,ids:rows.map(x=>x.id)};
 for(const x of rows)route.set(x.id,ref);
 st.put(block30(rows,ref.id))
}
function touch30(st,ids,map){
 const refs=new Set(),removed=[],update=[];let count=blocks30;
 for(const id of ids){
 const ref=routing30.get(id);if(ref)refs.add(ref);
 else{const x=map.get(id);if(x)st.put(x)}
 }
 for(const ref of refs){
 const a=[];for(const id of ref.ids){const x=map.get(id);if(!x)throw Error('저장할 철이 없습니다');
 if(x.shelf===ref.s)a.push(x);else{removed.push(id);st.put(x)}}
 if(a.length){st.put(block30(a,ref.id));if(a.length!==ref.ids.length)update.push([ref,a.map(x=>x.id)])}
 else{st.delete(ref.id);count--}
 }
 return {physical:map.size-routing30.size+removed.length+count,finish(){for(const k of removed)routing30.delete(k);for(const [ref,list] of update)ref.ids=list;blocks30=count}}
}
function reset30(map,n){routing30=map;blocks30=n;cache29.clear()}
function savePages30(meta,map,cancellable){
 const {jobs,route}=plan30(map);let j=0,n=0,reason='',blocks=0;
 if(cancellable&&jobCancel)return Promise.reject(Error('사용자 취소'));
 return new Promise((resolve,reject)=>{
 const tx=DB.transaction(['kv','items'],'readwrite'),st=tx.objectStore('items'),kv=tx.objectStore('kv');
 function abort(e){reason=String(e.message||e);try{tx.abort()}catch{}}
 if(cancellable)killJob=()=>abort('사용자 취소');
 tx.onabort=()=>reject(Error(reason||tx.error?.message||'저장 중단'));
 tx.oncomplete=()=>{reset30(route,blocks);resolve(true)};
 function step(){try{
 if(cancellable&&(jobCancel||LOCK_LOST))throw Error('저장 중단');
 let until=Math.min(j+32,jobs.length);
 for(;j<until;j++){const a=jobs[j];pack30(st,a,route);n+=a.length;if(a.length>1)blocks++}
 if(cancellable)waitUI('병합 저장 · 완료 전 취소 가능',n,map.size);
 if(j<jobs.length){st.getKey('~').onsuccess=step;return}
 if(n!==map.size)throw Error('건수 검증 실패');
 kv.put(meta,'meta');kv.get('meta').onsuccess=e=>{if(e.target.result?.commit!==meta.commit)abort('버전 오류')};
 st.count().onsuccess=e=>{if(e.target.result!==jobs.length)abort('저장 묶음 수 오류')};
 }catch(e){abort(e)}}
 try{st.clear();step()}catch(e){abort(e)}
 })
}
function idbGetAll(){return new Promise((res,rej)=>{
 const tx=DB.transaction(['kv','items']),st=tx.objectStore('items'),map=new Map(),route=new Map(),out={meta:null,items:map,fsh:null},pool=pool30();let count=0;
 tx.objectStore('kv').get('meta').onsuccess=e=>out.meta=e.target.result||null;
 tx.objectStore('kv').get('fsh').onsuccess=e=>out.fsh=e.target.result||null;
 function next(last){st.getAll(last==null?null:IDBKeyRange.lowerBound(last,true),128).onsuccess=e=>{try{
 const batch=e.target.result;
 for(const x of batch){const a=unpack30(x),ref=x.id.startsWith('~')?{id:x.id,s:x.shelf,ids:a.map(it=>it.id)}:null;
 if(ref)count++;for(const it of a){if(map.has(it.id))throw Error('중복 저장 번호');pool(it);map.set(it.id,it);if(ref)route.set(it.id,ref)}}
 if(batch.length===128)next(batch.at(-1).id)
 }catch(e){tx.abort();rej(e)}}}
 next();tx.oncomplete=()=>{reset30(route,count);res(out)};tx.onabort=()=>rej(tx.error||Error('자료 읽기 실패'))
})}
async function shelf30(s,last,size){
 const ix=DB.transaction('items').objectStore('items').index('rack29'),q=IDBKeyRange.bound([s,''],[s,[]]);
 const out=[];
 return new Promise((ok,no)=>{const req=ix.openCursor(q);req.onerror=()=>no(req.error);req.onsuccess=()=>{try{const c=req.result;if(!c){ok(out);return}
 for(const x of unpack30(c.value)){if(x.id<=last)continue;let lo=0,hi=out.length;while(lo<hi){const m=(lo+hi)>>1;if(out[m].id<x.id)lo=m+1;else hi=m}
 if(lo<size){out.splice(lo,0,x);if(out.length>size)out.pop()}}
 c.continue()}catch(e){no(e)}}})
}

/* 아직 디스크에 다 쓰이지 않은 것: 창을 닫는 순간 비상 기록(localStorage, 바로 씀)으로 남겨 다음에 열 때 되살림 */
const unsaved=new Set();let metaUns=false;
function journal(){if(mode!=='idb'||!M||READONLY||LOCK_LOST)return;
  const ids=[...new Set([...unsaved,...pendItems])];if(!ids.length&&!metaUns&&!pendMeta.v)return;
  try{let meta=null;if(metaUns||pendMeta.v){meta=M}
    localStorage.setItem('slr-pend',JSON.stringify({sid:M.sid,t:now(),meta,items:ids.map(i=>I.get(i)).filter(Boolean)}));return true}catch(e){warnLost('비상 저장 실패 · 창을 닫지 말고 JSON을 저장하세요')}}
function journalDrop(){if(!unsaved.size&&!metaUns&&!pendItems.size&&!pendMeta.v){try{localStorage.removeItem('slr-pend')}catch(e){quiet(e)}}}
const itT=it=>Math.max(it.at||0,...Object.values(it.ft||{}).map(Number).filter(x=>x>0));
function journalRecover(){let n=0;try{const j=JSON.parse(localStorage.getItem('slr-pend')||'null');
  if(j&&M&&j.sid===M.sid){for(const it of (j.items||[])){if(!it||!it.id)continue;const c=I.get(it.id);if(!c||itT(it)>=itT(c)&&JSON.stringify(c)!==JSON.stringify(it)){I.set(it.id,it);pendItems.add(it.id);n++}}
    if(j.meta&&(j.meta.seenT||0)>=(M.seenT||0)&&JSON.stringify(j.meta)!==JSON.stringify(M)){M=j.meta;pendMeta.v=true;n++}}
  if(!n&&j?.sid===M.sid)localStorage.removeItem('slr-pend')}catch(e){toast('비상 저장 기록을 읽지 못했습니다. 최근 저장 내용을 확인하세요.','w')}
  return n}
let metaEpoch53=0;
function markMeta(){if(sim)return;metaEpoch53++;pendMeta.v=true;metaUns=true;schedule()}
function markItem(id,batch53=false){if(sim){sim.add(id);return}CK=null;const a=I.get(id);if(a&&M){versionItem(a);invalidate(a.shelf);if(a.real)invalidate(a.real);if(a.to)invalidate(a.to)} pendItems.add(id);unsaved.add(id);ver++;if(batch53!==true)schedule()}
function schedule(){RecoveryP.queue();clearTimeout(barTimer28);barTimer28=setTimeout(status28,240);M&&(M.dirty=(M.dirty||0)+1);clearTimeout(flushT);flushT=setTimeout(flush,120);showSave()}
let saving=Promise.resolve();
function flush(){clearTimeout(flushT);flushT=null;return saving=saving.catch(()=>{}).then(BatchQ.prepare).then(doFlush).finally(RecoveryP.result)}
function doFlush(){
  clearTimeout(flushT);flushT=null;
  if(!M||LOCK_LOST||READONLY)return Promise.resolve();
  M.appVer=VER;{const t=now();if(t>(M.seenT||0))M.seenT=t}
  if(mode==='ls'){try{localStorage.setItem('slr-doc',JSON.stringify({meta:M,items:[...I.values()]}));pendItems.clear();pendMeta.v=false;lastSaved=now();saveErr=''}catch(e){saveErr=STORE_BAD?'저장 안 됨 (브라우저가 막음). 작업 파일로 내보내세요.':'저장 공간이 부족합니다. 작업 파일을 저장하세요.'}showSave();return Promise.resolve()}
  if(!DB)return Promise.resolve();
  const ids=[...pendItems];pendItems.clear();const wm=pendMeta.v||!!ids.length||metaUns;pendMeta.v=false;
  return new Promise(res=>{let tx;try{
    tx=DB.transaction(['kv','items'],'readwrite');
    if(BatchQ.has())BatchQ.clear(tx.objectStore('kv'));if(wm)tx.objectStore('kv').put(M,'meta');
    const store53=tx.objectStore('items');
    let changed;
    if(ids.length>=5000&&M.ledger?.n===I.size&&ids.length===I.size&&!routing30.size&&ids.every(id=>I.has(id))){
     const {jobs,route}=plan30(I);let blocks=0;
     for(const group of jobs){pack30(store53,group,route);if(group.length>1)blocks++}
     store53.count().onsuccess=e=>{if(e.target.result!==jobs.length)tx.abort()};
     changed={finish(){reset30(route,blocks)}}
    }else changed=touch30(store53,ids,I);
    tx.oncomplete=()=>{changed.finish();BatchQ.committed();for(const i of ids)if(!pendItems.has(i))unsaved.delete(i);if(wm&&!pendMeta.v)metaUns=false;journalDrop();lastSaved=now();saveErr='';lsSet('slr-idb','1');showSave();res()};
    tx.onerror=tx.onabort=()=>{saveErr='이 PC에 저장하지 못했습니다: '+(tx.error&&tx.error.message||'');ids.forEach(i=>pendItems.add(i));pendMeta.v=true;showSave();res()};
  }catch(e){try{tx?.abort()}catch{}ids.forEach(i=>pendItems.add(i));pendMeta.v=true;saveErr='저장 오류: '+e.message;showSave();res()}})}
function wipeAll(){unsaved.clear();metaUns=false;try{localStorage.removeItem('slr-pend')}catch(e){quiet(e)}return new Promise(res=>{if(mode==='ls'){localStorage.removeItem('slr-doc');return res()}
  const tx=DB.transaction(['kv','items'],'readwrite');{const kv=tx.objectStore('kv');BatchQ.clear(kv);kv.delete('meta');kv.delete('fsh')}tx.objectStore('items').clear();tx.oncomplete=()=>{reset30(new Map(),0);res()};tx.onerror=()=>res()})}
function kvPut(k,v){if(!DB)return;try{const tx=DB.transaction('kv','readwrite');tx.objectStore('kv').put(v,k)}catch(e){quiet(e)}}
addEventListener('pagehide',()=>{journal();if(flushT)flush()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){journal();if(flushT)flush();autoWrite()}});

