/* ---- 전용 프로그램판(Tauri) 연결: 같은 HTML이 전용 프로그램 안에서 열렸을 때만 동작 ----
   자동 백업: 바뀔 때마다(1분 안) 문서\서가목록작성\자동백업 에 작업 파일 전체를 쓰고, 날짜별 사본 14개를 남김
   내보내기: 엑셀·작업 파일을 저장 창 없이 문서\서가목록작성\내보내기 에 바로 저장
   브라우저·설치판(엣지 앱 창)에서는 DESK가 null이라 아무것도 바뀌지 않음 */
const DESK=(window.__TAURI__&&window.__TAURI__.core&&typeof window.__TAURI__.core.invoke==='function')?window.__TAURI__.core:null;
let deskLast=0, deskErr='', deskDirtyAt=-1, deskBusy=false, deskDirs=null;
async function deskInfo(){if(!DESK)return null;if(!deskDirs){try{deskDirs=await DESK.invoke('desk_info')}catch(e){deskErr=String(e)}}return deskDirs}
async function deskBackup(force){
  if(!DESK||!M||deskBusy||LOCK_LOST||READONLY)return;
  if(!force&&deskDirtyAt===M.dirty)return;
  deskBusy=true;
  try{await DESK.invoke('backup_write',{text:await workText(),day:ymd(),survey:M.name||'조사'});deskLast=now();deskErr='';deskDirtyAt=M.dirty}
  catch(e){deskErr=String(e&&e.message||e)}
  deskBusy=false;showSave();renderBanner()}
function deskB64(blob){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(r.error);r.readAsDataURL(blob)})}
async function deskSave(blob,name){
  try{const p=await DESK.invoke('save_file',{name,b64:await deskB64(blob)});
    toast(`저장했습니다: ${p}`,'',{label:'폴더 열기',fn:()=>deskOpen('export')})}
  catch(e){toast('파일을 저장하지 못했습니다: '+String(e&&e.message||e),'w')}}
function deskOpen(which){if(DESK)DESK.invoke('open_folder',{which}).catch(e=>toast('폴더를 열지 못했습니다: '+e,'w'))}
