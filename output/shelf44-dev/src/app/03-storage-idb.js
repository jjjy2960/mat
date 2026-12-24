/* ---------------- 저장 (IndexedDB, 안 되면 localStorage) ---------------- */
let DB=null, mode='idb';
const pendMeta={v:false}, pendItems=new Set();
let flushT=null, lastSaved=0, saveErr='';
/* v130: 저장·파일 오류에 브라우저의 영어 원문이 그대로 나오던 것 → 까닭과 할 일을 한글로. 원문은 진단 기록(quiet)에만 남김. 이미 한글인 안내는 그대로 */
const FAIL130='이 기기에 저장하지 못했습니다. ';
function say130(e){const m=String(e?.message||e||'');if(/[가-힣]/.test(m))return m;if(e)quiet(e);const t=(e?.name||'')+' '+m;
  if(/quota|full disk|disk is full|no space|not enough space/i.test(t))return '저장 공간이 가득 찼습니다. 필요 없는 파일이나 앱을 지워 공간을 비우세요';
  if(/out of memory|allocation|invalid (string|array) length|DataCloneError/i.test(t))return '자료가 커서 기기 메모리가 모자랍니다. 다른 앱과 브라우저 탭을 닫고 다시 하세요';
  if(/NoModificationAllowed|locked|in use/i.test(t))return '다른 프로그램이 그 파일을 쓰고 있습니다. 파일을 닫고 다시 하세요';
  if(/NotAllowed|SecurityError|permission|denied/i.test(t))return '브라우저가 파일이나 폴더 사용을 막았습니다. 다시 눌러 [허용]을 고르세요';
  if(/NotFound|not be found|no such file/i.test(t))return '파일이나 폴더를 찾지 못했습니다. 옮기거나 지웠는지 확인하세요';
  if(/InvalidState|TransactionInactive|AbortError|clos(ed|ing)|connection|finished|UnknownError|internal error|backing store/i.test(t))return '기기 저장소가 응답하지 않습니다';
  return '까닭을 알 수 없는 문제가 생겼습니다. 다시 해 보세요'}
/* 브라우저가 저장을 막은 경우(예: 안드로이드에서 파일을 바로 연 화면): 닫으면 입력이 사라지므로 알림 */
let STORE_BAD=false;
/* 다른 창이 잠금을 가져가면(이 창은 멈춤) 저장하지 않음: 다른 창의 새 내용을 옛 내용으로 덮지 않게 */
let LOCK_LOST=false;
/* 더 최신 버전으로 저장된 자료를 이전 버전으로 열었거나 저장소를 읽지 못함: 저장하지 않음 */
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
 if(cancellable)waitUI('합쳐서 저장하는 중 · 완료 전 취소 가능',n,map.size);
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
/* v72: 비상 기록을 설정 저장소(localStorage)와 창 저장소(sessionStorage) 두 곳에 적음.
   새로 고침 때 브라우저가 가끔 빈 설정 저장소로 열려(시험용 크롬에서 확인) 기기 저장이 실패하던 중이면 방금 넣은 철을 잃었음 */
const PEND=['localStorage','sessionStorage'];
function pendWrite(txt){let ok=false;for(const k of PEND)try{window[k].setItem('slr-pend',txt);ok=true}catch(e){quiet(e)}return kept131=ok}
/* v131: 저장이 실패한 동안에도 'A-0002 저장'이라고 알려 위의 '저장 안 됨'과 어긋났음 → 실제 상태로. 비상 기록까지 실패했으면 '임시 보관'이라고 하지 않음 */
let kept131=false;
function saveWord131(t){return saveErr?String(t).replace(/^(\S+-\d+) 저장(?= ·|$)/,(_,id)=>id+(kept131?' 임시 보관':'')+' · 아직 저장 안 됨'):t}
function savePaint131(){for(const d of $$('.ts')){const n=d.msg131&&d.querySelector('span')?.firstChild;if(n){const t=saveWord131(d.msg131);if(n.data!==t)n.data=t}}}
function pendDrop(){for(const k of PEND)try{window[k].removeItem('slr-pend')}catch(e){quiet(e)}}
function pendRead(sid){let best=null,bad=null;for(const k of PEND)try{const j=JSON.parse(window[k].getItem('slr-pend')||'null');if(j&&j.sid===sid&&(!best||(j.t||0)>(best.t||0)))best=j}catch(e){bad=e}if(!best&&bad)throw bad;return best}
function journal(){if(mode!=='idb'||!M||READONLY||LOCK_LOST)return;
  const ids=[...new Set([...unsaved,...pendItems])];if(!ids.length&&!metaUns&&!pendMeta.v)return;
  try{let meta=null;if(metaUns||pendMeta.v){meta=M}
    const items=ids.map(i=>I.get(i)).filter(Boolean);let txt=JSON.stringify({sid:M.sid,t:now(),meta,items});
    /* v16: 큰 일괄 작업의 되돌리기 기록(M.batches)이 localStorage 한도(약 5MB)를 넘겨 비상 저장이 꺼지던 문제 →
       너무 크면 batches만 빼고 씀(되살릴 때는 기기 저장본의 batches를 씀) */
    if(meta&&txt.length>1.5e6&&meta.batches?.length)txt=JSON.stringify({sid:M.sid,t:now(),meta:{...meta,batches:undefined,noBatches16:1},items});
    if(pendWrite(txt))return true;throw Error('저장소 막힘')}catch(e){warnLost('비상 저장 실패 · 창을 닫지 말고 작업 파일을 저장하세요')}}
function journalDrop(){if(!unsaved.size&&!metaUns&&!pendItems.size&&!pendMeta.v)pendDrop()}
const itT=it=>Math.max(it.at||0,...Object.values(it.ft||{}).map(Number).filter(x=>x>0));
function journalRecover(){let n=0;try{const j=M?pendRead(M.sid):null;
  if(j){for(const it of (j.items||[])){if(!it||!it.id)continue;const c=I.get(it.id);if(!c||itT(it)>=itT(c)&&JSON.stringify(c)!==JSON.stringify(it)){I.set(it.id,it);pendItems.add(it.id);n++}}
    if(j.meta?.noBatches16){delete j.meta.noBatches16;if(M.batches)j.meta.batches=M.batches}
    if(j.meta&&(j.meta.seenT||0)>=(M.seenT||0)&&JSON.stringify(j.meta)!==JSON.stringify(M)){M=j.meta;pendMeta.v=true;n++}}
  if(!n&&j)pendDrop()}catch(e){toast('비상 저장 기록을 읽지 못했습니다. 최근 저장 내용을 확인하세요.','w')}
  return n}
let metaEpoch53=0;
/* v38: '바뀐 것 N건'이 저장 횟수를 세어 2~3배로 부풀던 문제 → 내보낸 뒤 바뀐 철 수(+설정 변경 1)만 셈 */
const dirty38=new Set();function dirtyAdd38(k){if(M&&!dirty38.has(k)){dirty38.add(k);M.dirty=(M.dirty||0)+1}}
/* v85: M.dirty는 '바뀐 철 수'라 같은 철을 다시 고치면 늘지 않음 → 자동 저장 파일·백업이 고친 내용을 안 씀. 바뀔 때마다 느는 셈값 따로 둠 */
let chg85=0;function chgKey85(){return (M&&M.sid||'')+':'+chg85}
function markMeta(){if(sim)return;chg85++;metaEpoch53++;pendMeta.v=true;metaUns=true;dirtyAdd38('#meta');schedule()}
function markItem(id,batch53=false){if(sim){sim.add(id);return}ckTouch(id);const a=I.get(id);if(a&&M){versionItem(a);if(noInv88.get(id)!==a.shelf+'|'+(a.real||'')){invalidate(a.shelf);if(a.real)invalidate(a.real);if(a.to)invalidate(a.to)}}/* v88: 이동 계획만 바꾼 철은 서가 승인을 풀지 않음 */ pendItems.add(id);unsaved.add(id);dirtyAdd38(id);chg85++;ver++;if(batch53!==true)schedule()}
function schedule(){RecoveryP.queue();clearTimeout(barTimer28);barTimer28=setTimeout(status28,240);clearTimeout(flushT);
  /* v19: 빠르게 연달아 저장하면 120ms 타이머가 계속 밀려 디스크에 한 번도 안 쓰인 채 새로고침·탭 종료를 맞던 문제 →
     저장 지연을 40ms로 줄이고, 첫 변경 뒤 200ms가 지나면 더 미루지 않고 바로 씀, 그리고 비상 기록(localStorage)도 1초에 한 번은 미리 써 둠 */
  if(!flushFirst19)flushFirst19=performance.now();flushT=setTimeout(flush,performance.now()-flushFirst19>200?0:40);
  if(!jT19)jT19=setTimeout(()=>{jT19=0;if((unsaved.size||metaUns)&&unsaved.size<=1200)journal()},1000);showSave()}
let flushFirst19=0,jT19=0;
let saving=Promise.resolve();
function flush(){clearTimeout(flushT);flushT=null;flushFirst19=0;return saving=saving.catch(()=>{}).then(BatchQ.prepare).then(doFlush).finally(RecoveryP.result)}
function doFlush(){
  clearTimeout(flushT);flushT=null;
  if(!M||LOCK_LOST||READONLY)return Promise.resolve();
  M.appVer=VER;{const t=now();if(t>(M.seenT||0))M.seenT=t}
  if(mode==='ls'){try{localStorage.setItem('slr-doc',JSON.stringify({meta:M,items:[...I.values()]}));pendItems.clear();pendMeta.v=false;unsaved.clear();metaUns=false;lastSaved=now();saveErr=''}catch(e){saveErr=STORE_BAD?'저장 안 됨 (브라우저가 막음). 작업 파일로 내보내세요.':'저장 공간이 부족합니다. 작업 파일을 저장하세요.'}showSave();return Promise.resolve()}
  if(!DB)return Promise.resolve();
  const ids=[...pendItems];pendItems.clear();const wm=pendMeta.v||!!ids.length||metaUns;pendMeta.v=false;
  return new Promise(res=>{let tx;try{
    tx=DB.transaction(['kv','items'],'readwrite');
    if(BatchQ.has())BatchQ.clear(tx.objectStore('kv'));if(wm)tx.objectStore('kv').put(M,'meta');
    const store53=tx.objectStore('items');
    let changed;
    if(ids.length>=5000&&M.ledger?.n===I.size&&ids.length===I.size&&!routing30.size&&ids.every(id=>I.has(id))){
     store53.clear(); /* v37: 낱개로 있던 철을 비우지 않고 묶음을 더 써서 건수 확인이 늘 실패하고 저장이 안 되던 문제 */
     const {jobs,route}=plan30(I);let blocks=0;
     for(const group of jobs){pack30(store53,group,route);if(group.length>1)blocks++}
     store53.count().onsuccess=e=>{if(e.target.result!==jobs.length)tx.abort()};
     changed={finish(){reset30(route,blocks)}}
    }else changed=touch30(store53,ids,I);
    tx.oncomplete=()=>{changed.finish();BatchQ.committed();for(const i of ids)if(!pendItems.has(i))unsaved.delete(i);if(wm&&!pendMeta.v)metaUns=false;journalDrop();lastSaved=now();saveErr='';lsSet('slr-idb','1');showSave();res()};
    tx.onerror=tx.onabort=()=>{saveErr=FAIL130+say130(tx.error);ids.forEach(i=>pendItems.add(i));pendMeta.v=true;showSave();res()};
  }catch(e){try{tx?.abort()}catch{}ids.forEach(i=>pendItems.add(i));pendMeta.v=true;saveErr=FAIL130+say130(e);showSave();res()}})}
function wipeAll(){if(READONLY||LOCK_LOST)return Promise.resolve(false);unsaved.clear();metaUns=false;pendItems.clear();pendMeta.v=false;clearTimeout(flushT);flushT=null;CLOCK_MAX=0;pendDrop();dirty38.clear();return new Promise(res=>{/* v38: 지우기 실패를 성공처럼 알리던 문제 → 성공 true, 실패 false */
  const fail=e=>{saveErr='지우지 못했습니다: '+say130(e);showSave();toast('이 기기 자료를 지우지 못했습니다. 다시 시도하세요','w');res(false)};
  if(mode==='ls'){try{localStorage.removeItem('slr-doc');res(true)}catch(e){fail(e)}return}
  let tx;try{tx=DB.transaction(['kv','items'],'readwrite');{const kv=tx.objectStore('kv');BatchQ.clear(kv);kv.delete('meta');kv.delete('fsh')}tx.objectStore('items').clear()}catch(e){try{tx?.abort()}catch{}return fail(e)}
  tx.oncomplete=()=>{reset30(new Map(),0);res(true)};tx.onerror=tx.onabort=()=>fail(tx.error)})}
function kvPut(k,v){if(!DB)return;try{const tx=DB.transaction('kv','readwrite');tx.objectStore('kv').put(v,k)}catch(e){quiet(e)}}
addEventListener('pagehide',()=>{journal();if(flushT)flush()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){journal();if(flushT)flush();autoWrite()}});


/* v16 F2: 저장소를 읽다 실패해 막힌 화면에서도 자료를 꺼낼 수 있게, 해석하지 않고 원본 그대로 JSON 파일로 내려받음
   (철 하나가 깨져 있어도 나머지는 남도록 한 건씩 읽음). 다른 PC나 최신 버전에서 [작업 파일 불러오기]로 살펴볼 수 있음
   v39: 전에는 이 파일을 받아 주는 곳이 없었음 → receive가 rawWork39로 작업 파일 모양으로 바꿔 받음 */
function rawDump16(){return new Promise(res=>{let rq;try{rq=indexedDB.open('shelf-register')}catch(e){toast('저장소를 열 수 없습니다 · '+say130(e),'w');return res(false)}
  rq.onerror=()=>{toast('저장소를 열 수 없습니다','w');res(false)};
  rq.onsuccess=()=>{const d=rq.result,out={rawDump16:1,t:new Date().toISOString(),kv:{},items:[],bad:0};
    const names=[...d.objectStoreNames].filter(n=>n==='kv'||n==='items');if(!names.length){toast('저장된 자료가 없습니다','n');return res(false)}
    let tx;try{tx=d.transaction(names,'readonly')}catch(e){toast('저장소를 읽을 수 없습니다 · '+say130(e),'w');return res(false)}
    for(const n of names){const c=tx.objectStore(n).openCursor();c.onsuccess=()=>{const r=c.result;if(!r)return;try{const v=r.value;if(n==='items')out.items.push(v);else out.kv[String(r.key)]=v}catch(e){out.bad++}r.continue()}}
    tx.oncomplete=()=>{try{d.close()}catch{}let txt;try{txt=JSON.stringify(out)}catch(e){toast('원본을 글자로 바꾸지 못했습니다','w');return res(false)}
      /* v39: 건수를 저장 묶음(~, 최대 250철) 수가 아니라 실제 철 수로 셈. 파일에는 깨진 묶음도 보이도록 원본 그대로 둠 */
      let nIt=0,nBad=0;for(const v of out.items){try{nIt+=unpack30(v).length}catch{nBad++}}
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download='저장소원본_'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.json';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},60000);
      toast('저장소 원본을 내려받았습니다 · 철 '+nIt+'건'+(nBad?' · 풀지 못한 묶음 '+nBad:'')+(out.bad?' · 읽지 못한 칸 '+out.bad:''));res(true)};
    tx.onerror=()=>{try{d.close()}catch{}toast('저장소를 끝까지 읽지 못했습니다','w');res(false)}}})}
