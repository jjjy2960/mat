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
  if(!force&&autoDirtyAt===chgKey85())return; /* v85: M.dirty 대신 바뀔 때마다 느는 셈값(chgKey85) */
  autoBusy=true;
  let txt=null;
  try{const w=await fsh.createWritable();const d=chgKey85();txt=await workText();await w.write(txt);await w.close();fshLast=now();fshErr='';autoDirtyAt=d}
  catch(e){fshErr=e.message;fshOk=false;txt=null}
  if(txt)await bak44(txt);
  autoBusy=false;showSave()}
/* v44: 자동 저장 파일은 1분마다 같은 파일을 덮어써서, 잘못된 내용(다른 조사를 열어 덮음, 실수로 지운 뒤 저장 등)이 들어가면 옛 상태가 남지 않았음.
   공유 폴더에 둔 자동 저장 파일이면 30분마다 그 폴더의 [백업] 하위 폴더에 사본을 3칸(_백업1~3) 돌려 가며 남김 → 30~90분 전 상태로 되돌릴 수 있음.
   하위 폴더라 [모두 합치기](맨 위 폴더의 .json만 읽음)에는 섞이지 않음. 공유 폴더 밖의 파일(저장 창으로 고른 파일)은 폴더 권한이 없어 사본을 만들 수 없음 */
const BAK44_MS=CFG.backup.everyMin*60000;/* v46: 설정 한곳(00b-config.js)으로 */
let bak44Last=0, bak44Err='', bakDir44=false;
async function bak44(txt){
  try{const h=await dirLoad();if(!h||!fsh){bakDir44=false;return}
    const p=await h.resolve(fsh);bakDir44=!!(p&&p.length===1);if(!bakDir44)return;
    const b=(await idbGet('bak44'))||{};if(b.file!==fsh.name)Object.assign(b,{file:fsh.name,slot:0,t:0});
    bak44Last=b.t||0;
    /* v45: 30분 백업 3칸은 90분 전까지만 남아, 어제·그저께 상태로는 못 돌아갔음 → 하루 한 번 요일 칸(_매일_월~일)에도 써서 최근 7일을 남김(같은 요일 칸을 다음 주에 덮으므로 지울 것 없음) */
    const day=ymd(),need30=now()-(b.t||0)>=BAK44_MS,needDay=CFG.backup.weekdays&&b.d!==day;
    if(!need30&&!needDay)return;
    if((await h.queryPermission({mode:'readwrite'}))!=='granted')return;
    const d=await h.getDirectoryHandle('백업',{create:true}),base=fsh.name.replace(/\.json$/i,'');
    const put=async n=>{const w=await (await d.getFileHandle(n,{create:true})).createWritable();await w.write(txt);await w.close()};
    if(need30){const slot=(b.slot||0)%CFG.backup.slots+1;await put(base+'_백업'+slot+'.json');b.slot=slot;b.t=bak44Last=now()}
    if(needDay){await put(base+'_매일_'+'일월화수목금토'[new Date().getDay()]+'.json');b.d=day}
    await idbPut('bak44',b);bak44Err=''}
  catch(e){bak44Err=e.message}}
function bak44Html(){return bakDir44?` · 백업(${CFG.backup.everyMin}분 ${CFG.backup.slots}칸${CFG.backup.weekdays?' · 요일별 7일':''}) ${bak44Last?'마지막 '+fmtT(bak44Last):'곧 만듦'}${bak44Err?' <b class="warnmsg">안 됨</b>':''}`:''}
setInterval(()=>autoWrite(),CFG.autosave.everySec*1000); /* v47: CFG */

/* ---- 전용 프로그램판(Tauri) 연결: 같은 HTML이 전용 프로그램 안에서 열렸을 때만 동작 ----
   자동 백업: 바뀔 때마다(1분 안) 문서\서가목록작성\자동백업 에 작업 파일 전체를 쓰고, 날짜별 사본 14개를 남김
   내보내기: 엑셀·작업 파일을 저장 창 없이 문서\서가목록작성\내보내기 에 바로 저장
   브라우저·설치판(엣지 앱 창)에서는 DESK가 null이라 아무것도 바뀌지 않음 */
const DESK=(window.__TAURI__&&window.__TAURI__.core&&typeof window.__TAURI__.core.invoke==='function')?window.__TAURI__.core:null;
let deskLast=0, deskErr='', deskDirtyAt=-1, deskBusy=false;

async function deskBackup(force){
  if(!DESK||!M||deskBusy||LOCK_LOST||READONLY)return;
  if(!force&&deskDirtyAt===chgKey85())return;
  deskBusy=true;
  try{const d=chgKey85();await DESK.invoke('backup_write',{text:await workText(),day:ymd(),survey:M.name||'조사'});deskLast=now();deskErr='';deskDirtyAt=d}
  catch(e){deskErr=String(e&&e.message||e)}
  deskBusy=false;showSave();renderBanner()}
function deskB64(blob){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(r.error);r.readAsDataURL(blob)})}
async function deskSave(blob,name){
  try{const p=await DESK.invoke('save_file',{name,b64:await deskB64(blob)});
    toast(`저장했습니다: ${p}`,'',{label:'폴더 열기',fn:()=>deskOpen('export')});return true}
  catch(e){toast('파일을 저장하지 못했습니다: '+String(e&&e.message||e),'w');return false}}
function deskOpen(which){if(DESK)DESK.invoke('open_folder',{which}).catch(e=>toast('폴더를 열지 못했습니다: '+e,'w'))}
