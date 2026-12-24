/* ===================== 작은 저장 도우미 ===================== */
/* IndexedDB kv 저장소에 값 하나 읽기·쓰기 (태블릿 저장 확인 등) */
function idbGet(k){return new Promise(res=>{if(!DB)return res(undefined);try{const rq=DB.transaction('kv').objectStore('kv').get(k);rq.onsuccess=()=>res(rq.result);rq.onerror=()=>res(undefined)}catch(e){res(undefined)}})}
/* v41: 큰 사본은 Blob으로 저장(문자열 한 칸 한도 약 127MB를 5만 철 사본이 넘던 문제) → 읽을 때 글자로 되돌림 */
async function idbGetText(k){const v=await idbGet(k);return (typeof Blob!=='undefined'&&v instanceof Blob)?await v.text():v}
function idbPut(k,v){return new Promise(res=>{if(!DB)return res(false);try{const tx=DB.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)}catch(e){res(false)}})}
function idbDel(k){return new Promise(res=>{if(!DB)return res(false);try{const tx=DB.transaction('kv','readwrite');tx.objectStore('kv').delete(k);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)}catch(e){res(false)}})}
/* 작업 파일 내용 (JSON) */
async function digest23(s){
 if(!crypto.subtle)throw Error('이 환경에서 SHA-256을 사용할 수 없습니다. 최신 Chrome 또는 Edge로 여세요.');
 const v=await crypto.subtle.digest('SHA-256',typeof s==='string'?new TextEncoder().encode(s):s);
 return Array.from(new Uint8Array(v),x=>x.toString(16).padStart(2,'0')).join('')
}
async function proof23(w){
 const m=new Map();
 for(const a of w.items){const k=String(a.shelf??'');if(!m.has(k))m.set(k,[]);m.get(k).push(a)}
 const shelves=[];
 for(const [k,a] of m)shelves.push([k,a.length,await digest23(JSON.stringify(a))]);
 return {algorithm:'SHA-256',count:w.items.length,hash:await digest23(JSON.stringify(w)),shelves}
}
async function check23(w){
 if(!Object.hasOwn(w,'integrity23')){
 if(w.app&&verCmp(w.app,'2026-12-14-23')>=0&&w.protected23)throw Error('검증값 누락');
 return false}
 const p=w.integrity23;delete w.integrity23;
 try{
 const q=await proof23(w);
 if(!p||JSON.stringify(q)!==JSON.stringify(p)){
 const old=new Map((p?.shelves||[]).map(r=>[r[0],r[2]])),bad=[];
 for(const [k,,h] of q.shelves){if(old.get(k)!==h)bad.push(k||'미배정');old.delete(k)}
 bad.push(...old.keys());throw Error('SHA-256 불일치 · '+(bad.length?'서가 '+bad.slice(0,8).join(', '):'파일 정보 변경')+' · 반영 차단')}
 return true
 }finally{w.integrity23=p}
}
/* v39: 검증 실패 문구('SHA-256 불일치'·'검증값 누락'·'백업 구성 오류')가 개발 용어뿐이라 무엇을 할지 몰랐음.
   던지는 곳은 그대로 두고(시험이 원문을 봄) 보여 줄 때만 쉬운 문장을 앞에 붙이고 원문은 괄호에 남김. only면 쉬운 문장만(없으면 '') */
function plainErr39(e,only){const m=String(e?.message||e||'');let t='';
 if(/고르셨습니다|고르세요/.test(m))return m;/* v118: 이미 쉬운 말인 안내에 'ZIP'이 들어 있어 '엑셀 파일이 아니거나 깨졌습니다'가 앞에 붙었음 */
 if(/not a spreadsheet|Unsupported file/i.test(m))t='엑셀 파일이 아닙니다. 대장 엑셀 파일을 고르세요';
 else if(/SHA-256 불일치|검증값 누락|검증값 없음/.test(m))t='파일이 저장된 뒤 바뀌었거나 옮기는 중 손상되었습니다. 보낸 기기에서 파일을 다시 저장해 받으세요';
 else if(/백업 구성 오류/.test(m))t='전체 자료 복사본(ZIP) 안의 파일이 빠졌거나 손상되었습니다. 전체 자료 복사본(ZIP)을 다시 만들거나 다시 받으세요';
 /* v72: 브라우저·엑셀 읽기 도구의 영어 원문이 그대로 나오던 것 */
 else if(/JSON|Unexpected (end|token)|Unterminated/.test(m))t='파일이 비었거나 중간에 잘렸습니다. 보낸 기기에서 다시 저장해 받으세요';
 else if(/zip|central directory|End of data|size mismatch/i.test(m))t='엑셀 파일이 아니거나 받는 중에 깨졌습니다. 파일을 다시 받아 보세요';
 return only?t:t?t+' ('+m+')':m}
async function protected23(w){
 w.protected23=true;w.integrity23=await proof23(w);return JSON.stringify(w)
}
function validRows23(rows){
 const seen=new Set();
 for(const a of rows){if(a?.moves34!=null&&(!Array.isArray(a.moves34)||a.moves34.some(e=>!e||typeof e.id!=='string'||!Object.hasOwn(labels34,e.k)||!Number.isFinite(e.t)||e.replaces!=null&&!Array.isArray(e.replaces))||new Set(a.moves34.map(e=>e.id)).size!==a.moves34.length))throw Error('이동 기록 형식 오류');if(!a||typeof a.id!=='string'||!/^[A-Z]{1,2}-?[0-9]{1,7}$/i.test(a.id)||seen.has(a.id))throw Error('관리번호 누락·중복 또는 형식 오류');seen.add(a.id)}
}
/* v128: 검사값이 없는 옛 파일이나 다른 프로그램으로 고친 파일에서, 모양이 깨진 줄이 그대로 저장돼 앱을 새로 열어도 오류가 났음 → 받기 전에 물리침 */
function validShape128(w){
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),all=(m,ok)=>!obj(m)||Object.values(m).every(ok);
 if(obj(w.shelves))for(const [k,s] of Object.entries(w.shelves))if(obj(s)&&s.id==null)s.id=k;/* 번호 칸만 빠졌으면 줄 이름으로 채워 받음 */
 const bad=!all(w.shelves,s=>obj(s)&&typeof s.id==='string')?'서가':!all(w.devs,obj)?'기기':!all(w.forms,obj)?'양식':!all(w.sorts,obj)?'정렬':w.items.some(a=>a.shelf!=null&&typeof a.shelf!=='string')?'철의 서가':'';
 if(bad)throw Error(`작업 파일의 ${bad} 자료가 깨져 있어 받지 않았습니다. 보낸 기기에서 다시 저장해 받으세요`)
}
async function archiveRead23(f,delta){
 const z=XLSX.CFB.read(new Uint8Array(await f.arrayBuffer()),{type:'array'});
 const part=k=>{const a=z.FileIndex.filter(x=>x.name===k);if(a.length!==1)throw Error('백업 구성 오류 · '+k);return new TextDecoder('utf-8',{fatal:true}).decode(a[0].content)};
 /* v39: [변경분 ZIP 저장](splitQ) 파일은 work.json 없이 delta-NNNNN-of-N.json 조각과 manifest만 있어 '백업 구성 오류 · work.json'으로 늘 실패했음(J-2)
    → 합치기(delta 참)에서는 manifest·조각 수를 검사한 뒤 조각들을 돌려주고, 백업 검증 쪽에서는 할 일을 알려 줌 */
 if(z.FileIndex.some(x=>x.name==='workbook.xml'))throw Error('엑셀 파일을 고르셨습니다. 여기서는 다른 기기에서 저장한 작업 파일(.json)이나 전체 자료 복사본(ZIP)을 고르세요. 대장 엑셀은 [대장 점검]에서 불러옵니다');/* v118: 엑셀도 속은 ZIP이라 '전체 자료 복사본(ZIP)이 손상되었습니다'라고 했음 */
 if(!z.FileIndex.some(x=>x.name==='work.json')&&z.FileIndex.some(x=>/^delta-\d+-of-\d+\.json$/.test(x.name))){
  if(!delta)throw Error('변경분 ZIP입니다. 전체 백업이 아니므로 [다른 직원 파일 합치기]로 합치세요');return {deltaParts39:await deltaZip39(z,part)}}
 const txt=part('work.json'),sum=part('manifest-sha256.txt').trim();
 if(sum!==await digest23(txt)+'  work.json')throw Error('ZIP 파일 SHA-256 불일치');
 const w=JSON.parse(txt);if(!w.integrity23||w.schema!=='slr-work/1')throw Error('검증 가능한 전체 백업이 아닙니다');return w
}
/* v39: 변경분 ZIP 조각 읽기(J-2). manifest-sha256.txt의 모든 줄과 조각 1..N이 다 있는지, SHA-256이 맞는지 본 뒤 [{name,w}] */
async function deltaZip39(z,part){
 const lines=part('manifest-sha256.txt').trim().split('\n').map(l=>l.trim()).filter(Boolean),want=new Map();
 for(const l of lines){const m=/^([0-9a-f]{64}) {2}(delta-\d+-of-\d+\.json)$/.exec(l);if(!m)throw Error('백업 구성 오류 · manifest-sha256.txt');want.set(m[2],m[1])}
 const n=+(/-of-(\d+)\.json$/.exec([...want.keys()][0]||'')||[])[1];
 if(!n||want.size!==n)throw Error('변경분 ZIP의 조각 목록이 맞지 않습니다 · manifest-sha256.txt');
 const out=[];
 for(let i=1;i<=n;i++){const name='delta-'+String(i).padStart(5,'0')+'-of-'+n+'.json';if(!want.has(name))throw Error('변경분 ZIP에 조각이 빠졌습니다 · '+name);
  const txt=part(name);if(want.get(name)!==await digest23(txt))throw Error('ZIP 파일 SHA-256 불일치 · '+name);
  const w=JSON.parse(txt);if(w?.schema!=='slr-delta/1')throw Error('백업 구성 오류 · '+name);out.push({name,w})}
 return out
}
async function sandbox23(w){
 if(!await check23(w))throw Error('검증값 없음');
 validRows23(w.items);
 const key='slr-check-'+uid();let db;
 try{
 db=await new Promise((resolve,reject)=>{const r=indexedDB.open(key,1);r.onupgradeneeded=()=>r.result.createObjectStore('copy');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 const items=w.items,head={...w,items:null};
 await new Promise((resolve,reject)=>{
 const tx=db.transaction('copy','readwrite'),st=tx.objectStore('copy');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('시험 저장 실패'));
 st.put(head,0);for(let i=0;i<items.length;i+=1000)st.put(items.slice(i,i+1000),1+i/1000)
 });
 const [h,...parts]=await new Promise((resolve,reject)=>{const r=db.transaction('copy').objectStore('copy').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 const p=h.integrity23;delete h.integrity23;h.items=parts.flat();h.integrity23=p;
 await check23(h);return p
 }finally{db?.close();indexedDB.deleteDatabase(key)}
}
async function package23(test=false){const who32=identity32,at32=rev32();
 let f;if(test){[f]=await pickFiles('.zip');if(!f)return}
 waitUI('백업 검증 준비',0,4,false);
 try{
 if(!test){
 await flush();if(saveErr)throw Error(saveErr);
 const txt=await workText(),c=XLSX.CFB,z=c.utils.cfb_new();
 waitUI('전체 작업 파일과 검증 목록 생성',1,4,false);
 for(const [k,s] of [['work.json',txt],['manifest-sha256.txt',await digest23(txt)+'  work.json\n']])c.utils.cfb_add(z,k,new TextEncoder().encode(s));
 f=new File([c.write(z,{type:'array',fileType:'zip',compression:true})],'서가백업_'+fileSafe(M.name)+'_'+stamp()+'.zip',{type:'application/zip'})
 }
 waitUI('ZIP 다시 읽기 · 손상 검사',2,4,false);
 const w=await archiveRead23(f);waitUI('임시 저장소에 복원 후 원본 대조',3,4,false);
 const p=await sandbox23(w);stopWait();
 const ok=await modal('<h3>시험 복원 통과</h3><p>'+esc(w.name)+' · 삭제 포함 '+p.count.toLocaleString()+'철 · 서가 그룹 '+p.shelves.length+'개</p><p>전체 작업 데이터와 서가별 SHA-256 일치</p><p class="sm">현재 조사는 바뀌지 않았습니다. 다른 기기에서는 첫 화면의 작업 파일 불러오기에서 ZIP을 선택하세요. 지금 조사에 합치려면 [다른 직원 파일 합치기]를 이용하세요. 로컬 초안과 기기 내 사본은 포함하지 않습니다.</p>',test?[{label:'닫기',v:null}]:[{label:'취소',v:null},{label:'ZIP 저장',cls:'p',v:1}]);
 /* v38: 검증한 전체 자료 복사본(ZIP)도 작업 파일 저장으로 셈 (머리줄·배터리 경고가 계속 '저장 안 함'이던 문제) */
 if(ok&&await download(f,f.name)!==false&&!test){if(M&&identity32===who32&&rev32()===at32){M.lastExport=now();markMeta();M.dirtyAtExport=M.dirty;dirty38.clear();exported32(who32,rev32());renderBanner()}else exported32(who32,at32)}
 }catch(e){stopWait();const t39=plainErr39(e,true);/* v39: 쉬운 문장 먼저, 원문은 작게 */await modal('<h3>백업 검증 실패</h3><p>'+esc(t39||say130(e))+'</p>'+(t39?'<p class="sm mut">'+esc(e.message)+'</p>':'')+'<p>기존 자료를 유지했습니다. 원본과 저장 공간을 확인하세요.</p>',[{label:'닫기',v:null}])}
}
async function points23(){
 /* 12-15R23: 복구 지점 창 하나. 작업 도구 [복구 지점]·바로가기 [저장·복구]·시작 화면이 모두 이 창을 엽니다(공간 진단도 여기로 합침) */
 const m=M;if(!M)return;
 const x=await navigator.storage?.estimate?.().catch(()=>null),mb=n=>(n/1048576).toFixed(1)+' MB';
 const pst=await navigator.storage?.persisted?.().catch(()=>null);/* v19 저장 보호 상태: true면 공간이 부족해도 브라우저가 자동으로 지우지 않음 */
 const html=await snapHtml(),cnt=mode==='idb'?(await snapIndex()).filter(s=>s.sid===M.sid).length:0;if(m!==M)return;
 const st=saveErr?'저장 실패':unsaved.size||metaUns?'저장 중':'저장됨';
 const wait=modal('<h3>복구 지점</h3><p>'+esc(M.name)+' · '+st+(unsaved.size?' · 미저장 '+unsaved.size+'철':'')+' · 복구 지점 '+cnt+'개</p><p class="sm">이 브라우저 안에 조사 전체를 하루 한 번, 그리고 일괄 작업·합치기 직전마다 남깁니다(최근 '+SNAP_MAX+'개 안팎'+(SNAP_MAX<CFG.snap.max?', 조사가 커서 저장 공간을 아끼려고 줄임':'')+'). 실수했을 때 그 시점으로 되돌립니다. 브라우저 자료를 지우면 함께 사라지므로 작업 파일(JSON)도 따로 보관하세요.</p><div class="row"><button class="btn p" id="snapNow23">지금 복구 지점 만들기</button><button class="btn" data-p54="backup">작업 파일(JSON) 저장</button></div><div class="scroll">'+html+'</div><p class="sm mut">'+(mode==='idb'?'IndexedDB':'소형 저장소')+' · '+(x?.quota?'브라우저 사용 '+mb(x.usage)+' / 허용 '+mb(x.quota):'용량 정보 없음')+' · '+(pst===true?'<b>자동 삭제 보호 켜짐</b>':pst===false?'<b class="warn58">자동 삭제 보호 꺼짐</b> <button class="btn sm" id="persist19">보호 요청</button>':'보호 상태 알 수 없음')+' · 마지막 작업 파일 저장 '+(M.lastExport?fmtT(M.lastExport):'없음')+'</p>',[{label:'닫기',v:null}]);
 const close=()=>$('#modalBox .acts button')?.click();
 $('#snapNow23').onclick=async()=>{if(m!==M)return;const ok=await snapTake('직접 만든 복구 지점',true);close();toast(ok?'복구 지점을 만들었습니다':'복구 지점 저장 실패 · 작업 파일을 저장하세요',ok?'':'w');if(ok)setTimeout(()=>points23(),300)};
 const pb=$('#persist19');if(pb)pb.onclick=async()=>{const ok=await navigator.storage.persist().catch(()=>false);toast(ok?'자동 삭제 보호를 켰습니다':'브라우저가 보호 요청을 받지 않았습니다 · 작업 파일(JSON)을 자주 저장하세요',ok?'':'w');if(ok){close();setTimeout(()=>points23(),300)}};
 for(const b of $$('#modalBox [data-snap]'))b.onclick=()=>{close();if(m===M)snapRestore(b.dataset.snap)};
 await wait
}
function changes23(){return actions49('history')}
async function workText(){return protected23(JSON.parse(JSON.stringify(workFile())))}
