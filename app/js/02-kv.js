/* ===================== 작은 저장 도우미 ===================== */
/* IndexedDB kv 저장소에 값 하나 읽기·쓰기 (태블릿 저장 확인 등) */
function idbGet(k){return new Promise(res=>{if(!DB)return res(undefined);try{const rq=DB.transaction('kv').objectStore('kv').get(k);rq.onsuccess=()=>res(rq.result);rq.onerror=()=>res(undefined)}catch(e){res(undefined)}})}
function idbPut(k,v){return new Promise(res=>{if(!DB)return res(false);try{const tx=DB.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)}catch(e){res(false)}})}
function idbDel(k){return new Promise(res=>{if(!DB)return res(false);try{const tx=DB.transaction('kv','readwrite');tx.objectStore('kv').delete(k);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)}catch(e){res(false)}})}
/* 작업 파일 내용 (JSON) */
async function workText(){return JSON.stringify(workFile())}
