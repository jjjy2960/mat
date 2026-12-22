/* ===================== 공유 폴더 한 번에 합치기 ===================== */
/* 각 PC의 자동 저장 파일을 한 폴더(공유폴더·USB)에 두고, 버튼 하나로 다른 PC 파일을 모두 합칩니다 (크롬·엣지 PC) */
let dirh=null;
const dirSupported=()=>typeof window.showDirectoryPicker==='function';
async function dirLoad(){if(!dirh)dirh=(await idbGet('dirh'))||null;return dirh}
async function dirPerm(h,mode){try{if((await h.queryPermission({mode}))==='granted')return true;return (await h.requestPermission({mode}))==='granted'}catch(e){return false}}
async function dirPick(){try{const h=await window.showDirectoryPicker({id:'slr-share',mode:'readwrite'});dirh=h;await idbPut('dirh',h);return h}catch(e){return null}}
/* v47: 전에는 폴더의 모든 파일을 읽어 통째로 들고 있다가 합쳐서, 5만 철 파일 10개면 메모리가 1GB를 넘을 수 있었음.
   이제 고르는 데 필요한 머리 정보(형식·조사·기기·저장 시각)만 남기고, 실제 합칠 파일은 합칠 차례에 하나씩 다시 읽음(parseFile의 _fh) */
async function dirScan(h){const out=[];
  for await(const [n,fh] of h.entries()){if(fh.kind!=='file'||!/\.json$/i.test(n))continue;
    try{const w=JSON.parse(await (await fh.getFile()).text());
      out.push({n,fh,schema:w?.schema,sid:w?.sid,fid:typeof w?.from?.id==='string'?w.from.id:'',at:w?.at||0})}catch(e){out.push({n,bad:1})}}
  return out}
async function dirMerge(change){
  if(READONLY||!M)return;
  let h=change?null:await dirLoad(),picked=false;
  if(!h){h=await dirPick();if(!h)return;picked=true}
  /* v44: 합칠 폴더를 새로 골랐는데 이 PC의 자동 저장 파일은 다른 곳(또는 없음)이면, 폴더 하나로 주고받도록 이 PC 파일도 두기를 권함 */
  const offer44=async()=>{if(!picked||READONLY||!M)return;try{if(fsh){const p=await h.resolve(fsh);if(p&&p.length===1)return}}catch(e){quiet(e)}toast(`이 PC의 자동 저장 파일도 폴더 ‘${h.name}’에 두면, 다른 PC도 [모두 합치기] 한 번으로 이 PC 내용을 가져갑니다.`,'',{label:'이 PC 파일도 두기',fn:()=>dirMine()})};
  if(!await dirPerm(h,'read')){toast('폴더를 읽을 권한이 없습니다. 다시 눌러 [허용]을 골라 주세요.');return}
  let L;try{L=await dirScan(h)}catch(e){toast('폴더를 읽지 못했습니다: '+e.message);return}
  const best=new Map();let own=0,other=0,bad=0,old=0,done=0;
  for(const x of L){if(x.bad||x.schema!=='slr-work/1'){bad++;continue}
    const fid=x.fid;
    if(x.sid!==M.sid){other++;continue}
    if(fid&&fid===M.dev.id){own++;continue}
    const k=(fid||x.n)+(x.at>now()+CLOCK_TOL?'|f':'')/* v113: 시계가 빨랐던 파일이 고친 뒤 파일을 밀어내지 않게 따로 고름 */,c=best.get(k);
    if(!c||x.at>c.at){if(c)old++;best.set(k,x)}else old++}
  const go=[];
  for(const x of best.values()){const s=M.sync&&x.fid&&M.sync[x.fid];if(s){const fut=s.r>now()+CLOCK_TOL;if(x.at<=(fut?0:s.r||0)||x.at>now()+CLOCK_TOL&&x.at<=(s.f||(fut?s.r:0))){done++;continue}}go.push({name:x.n,_fh:x.fh})}
  const note=`폴더 ‘${h.name}’: 작업 파일 ${L.length}개 · 합칠 것 ${go.length} · 이미 합친 것 ${done} · 이 PC 것 ${own}${old?` · 같은 PC의 옛 파일 ${old}`:''}${other?` · 다른 조사 ${other}`:''}${bad?` · 읽을 수 없음 ${bad}`:''}`;
  M.dirT=now();markMeta();
  if(!go.length){await modal(`<h3>새로 합칠 파일이 없습니다</h3><p class="sm">${esc(note)}</p><p class="sm mut">다른 PC가 자동 저장 파일을 이 폴더에 두었는지, 그 PC에서 최근에 저장됐는지 확인하세요.</p>`,[{label:'확인',v:1,cls:'p'}]);renderStart();await offer44();return}
  await importWork(go,note);await offer44()}
async function dirMine(){if(READONLY||!M)return;
  let h=await dirLoad();if(!h){h=await dirPick();if(!h)return}
  if(!await dirPerm(h,'readwrite')){toast('폴더에 쓸 권한이 없습니다. 다시 눌러 [허용]을 골라 주세요.');return}
  /* v37: 기호가 같은 다른 기기(또는 이름이 같은 다른 조사)와 같은 파일에 번갈아 덮어쓰던 문제 → 이미 쓰던 내 파일이 아니면 조사·기기 번호를 붙인 파일 */
  try{let nm=`목록작성_자동저장_${fileSafe(M.name)}_${M.dev.code}`,mine=false;
    try{const w=JSON.parse(await (await (await h.getFileHandle(nm+'.json')).getFile()).text());mine=w?.sid===M.sid&&w?.from?.id===M.dev.id}catch(e){if(e.name!=='NotFoundError'&&!(e instanceof SyntaxError))throw e}
    if(!mine)nm+='_'+fileSafe(M.sid.slice(-6)+'-'+M.dev.id.slice(-6));
    const fh=await h.getFileHandle(nm+'.json',{create:true});
    fsh=fh;fshOk=true;kvPut('fsh',fh);await autoWrite(true);
    toast(`폴더 ‘${h.name}’에 이 PC의 자동 저장 파일을 만들었습니다. 바뀔 때마다 1분 안에 씁니다.`)}
  catch(e){toast('폴더에 파일을 만들지 못했습니다: '+e.message)}
  renderStart();renderBanner()}
function dirHtml(){if(!dirSupported())return '';
  return `<h3>공유 폴더로 합치기</h3><p class="sm">${dirh?`폴더: <b>${esc(dirh.name)}</b>${M.dirT?` · 마지막 확인 ${fmtT(M.dirT)}`/* v39: 폴더를 살핀 시각이라 '합치기'로 쓰면 취소·실패·새 파일 없음에도 합친 것처럼 보였음 */:''}`:'정하지 않음'}</p>
    <div class="row"><button class="btn" id="stDir">${dirh?'폴더의 다른 PC 파일 모두 합치기':'공유 폴더 정하고 합치기'}</button><button class="btn" id="stDirMine">이 PC 자동 저장 파일을 이 폴더에</button>${dirh?'<button class="btn s" id="stDirCh">폴더 바꾸기</button>':''}</div>
    <p class="fold sm mut" style="margin-top:6px">PC마다 [이 PC 자동 저장 파일을 이 폴더에]를 한 번 누르면, 그 뒤로는 [모두 합치기] 한 번으로 다른 PC의 최신 내용을 가져옵니다. <button type="button" class="qbtn" aria-expanded="false" title="자세히">자세히</button><span class="rest">PC마다 가장 새 파일 하나만 합치고, 이미 합친 파일과 이 PC 파일은 건너뜁니다. 공유폴더(회사 NAS 등)나 USB 폴더 어디든 됩니다. 브라우저를 다시 열면 처음 한 번 폴더 사용을 [허용]해야 합니다.</span></p>`}
function dirWire(){if(!dirSupported())return;
  const a=$('#stDir'),b=$('#stDirMine'),c=$('#stDirCh');
  if(a)a.onclick=()=>dirMerge(false);if(b)b.onclick=()=>dirMine();if(c)c.onclick=()=>dirMerge(true)}
