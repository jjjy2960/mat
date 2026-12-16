// Large edits use a second, durable transaction before the main commit.
const BatchQ=(()=>{
 const prefix='slrQ.pending.',range=()=>IDBKeyRange.bound(prefix,prefix+'\uffff');
 let ready=null;
 function clear(store){store.delete(range())}
 async function prepare(){
  if(!M||mode!=='idb'||!DB||READONLY||LOCK_LOST||pendItems.size<=1200)return;
  const survey=M,ids=Array.from(pendItems),token=uid();
  try{
   await new Promise((resolve,reject)=>{
    const tx=DB.transaction('kv','readwrite'),kv=tx.objectStore('kv');
    tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('복구 기록 중단'));
    try{
     clear(kv);
     const size=500,count=Math.ceil(ids.length/size);
     for(let n=0;n<count;n++){
      const rows=ids.slice(n*size,n*size+size).map(id=>I.get(id));
      if(rows.some(r=>!r))throw Error('철 번호 누락');
      kv.put({token,n,rows},prefix+n)
     }
     kv.put({token,count,total:ids.length,sid:survey.sid,dev:survey.dev.id,meta:survey,time:now()},prefix+'header')
    }catch(e){tx.abort();reject(e)}
   });
   ready=token;StateP.notify()
  }catch(e){toast('분할 복구 기록 실패 · 본 저장 결과를 확인하세요','w')}
 }
 async function restore(){
  if(!M||!DB||LOCK_LOST||READONLY)return 0;
  const h=await idbGet(prefix+'header');
  if(!h||h.sid!==M.sid||h.dev!==M.dev.id)return 0;
  if(h.meta?.sid!==M.sid||h.meta?.dev?.id!==M.dev.id||h.meta.commit!==M.commit||h.count!==Math.ceil(h.total/500)||!(h.total>1200))throw Error('복구 기록과 조사 불일치');
  const found=new Map();
  for(let i=0;i<h.count;i++){
   const a=await idbGet(prefix+i);
   if(a?.token!==h.token||a.n!==i||!Array.isArray(a.rows))throw Error('복구 조각 손상');
   validRows23(a.rows);for(const x of a.rows)found.set(x.id,x)
  }
  if(found.size!==h.total)throw Error('복구 건수 불일치');
  for(const [id,x] of found){I.set(id,x);pendItems.add(id);unsaved.add(id)}
  M=h.meta;metaUns=pendMeta.v=true;ready=h.token;return found.size
 }
 return {prepare,restore,clear,committed(){ready=null},has:()=>!!ready}
})();
