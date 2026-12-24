/* ===================== 자료 안전: 판 확인 · 자동 사본 · 시계 ===================== */
/* 판 번호 비교 (‘2026-12-12-5’ → 숫자 묶음). 옛 자료(판 없음)는 가장 이전 버전으로 봄 */
const verNums=v=>String(v||'').match(/\d+/g)?.map(Number)||[];
function verCmp(a,b){const x=verNums(a),y=verNums(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0?1:-1}return 0}
/* 화면 전체를 막는 안내 (더 최신 버전의 자료, 저장소 읽기 실패) */
function blockScreen(html,acts){let o=$('#blockScr');if(!o){o=document.createElement('div');o.id='blockScr';o.setAttribute('role','alertdialog');document.body.appendChild(o)}
  o.innerHTML=`<div class="dupbox">${html}<div class="row" style="margin-top:12px">${(acts||[]).map((a,i)=>`<button class="btn ${a.cls||''}" data-i="${i}">${esc(a.label)}</button>`).join('')}</div></div>`;
  $$('button[data-i]',o).forEach(b=>b.onclick=()=>acts[+b.dataset.i].fn());o.style.display='flex'}

/* ---- 자동 사본: 이 기기 안(IndexedDB kv)에 조사 전체를 통째로 남김. 하루 한 번 + 일괄 작업 직전(5분에 한 번까지). 최근 12개 ---- */
/* v47: 복구 지점은 매번 조사 전체 사본이라 5만 철이면 12개가 1GB 가까이 되어 태블릿 저장 공간을 먹고, 공간이 모자라면 오히려 브라우저가 자료를 지울 위험이 커짐.
   사본 하나의 크기를 보고 CFG.snap.budgetMB 안에 들도록 개수를 줄임(최소 CFG.snap.min개). 작은 조사는 지금처럼 12개 */
let SNAP_MAX=CFG.snap.max;
function snapFit(bytes){if(!(bytes>0))return;SNAP_MAX=Math.max(CFG.snap.min,Math.min(CFG.snap.max,Math.floor(CFG.snap.budgetMB*1048576/bytes)))}
let snapIdx=null, snapLastT=0;
let snapIdxP88=null;
async function snapIndex(){if(snapIdx)return snapIdx;/* v88: 처음 두 번 동시에 불리면 각자 목록을 읽어 나중 것이 앞 것의 사본 기록을 덮어씀 → 읽는 중인 약속을 함께 씀 */const p=snapIdxP88||(snapIdxP88=idbGet('snapIdx').finally(()=>{snapIdxP88=null}));const v=await p;if(snapIdx)return snapIdx;snapIdx=v||[];const z=snapIdx.find(x=>x.sid===M?.sid&&x.sz);if(z)snapFit(z.sz);return snapIdx}
/* v16: 12개를 넘기면 오래된 것부터 버리되, 다른 조사의 가장 새 사본 1개와 '조사 지우기 전' 사본(최근 5개)은 지킴.
   (병합 때 파일마다 사본을 만들어 지운 조사의 유일한 사본이 밀려나던 문제) 지킬 것이 많아도 SNAP_MAX+8개에서 멈춤 */
function snapPrune(idx){const keep=new Set(),seen=new Set();let wiped=0;if(idx[0])keep.add(idx[0]); /* v37: 보관할 것이 많으면 방금 만든 사본이 바로 버려지던 문제 */
  for(const x of idx){if(x.sid&&x.sid!==M?.sid&&!seen.has(x.sid)){seen.add(x.sid);keep.add(x)}if(/^조사 지우기 전/.test(x.why||'')&&wiped<5){wiped++;keep.add(x)}}
  const drop=[];for(let i=idx.length-1;idx.length>SNAP_MAX&&i>=0;i--)if(!keep.has(idx[i]))drop.push(...idx.splice(i,1));
  if(idx.length>SNAP_MAX+8)drop.push(...idx.splice(SNAP_MAX+8));return drop}
function snapOk(){return mode==='idb'&&!!DB&&!!M&&!READONLY&&!LOCK_LOST}
/* 상태는 바로(동기) 떠 두고 쓰기만 나중에: 부른 직후 바뀌는 내용이 사본에 섞이지 않게 */
function snapTake(why,force){
  if(!snapOk())return Promise.resolve(false);
  const t=now();if(!force&&t-snapLastT<CFG.snap.gapMin*60000)return Promise.resolve(false);snapLastT=t;
  let n=0;for(const x of I.values())if(!x.del)n++;
  const data=JSON.stringify({meta:M,items:[...I.values()]});
  return (async()=>{const idx=await snapIndex();const k='snap:'+t+':'+uid();const sha=crypto.subtle?await digest23(data):null;
    const blob=new Blob([data],{type:'application/json'});snapFit(blob.size);
    if(!await idbPut(k,blob))return false; /* v41: 문자열 대신 Blob(4.25만 철 넘으면 저장 실패) */
    idx.unshift({k,t,why,n,sha,ver:VER,sid:M.sid,name:M.name,sz:blob.size});
    const drop=snapPrune(idx);if(!await idbPut('snapIdx',idx)){snapIdx=null;return false}
    if(drop.length){try{const tx=DB.transaction('kv','readwrite');const st=tx.objectStore('kv');drop.forEach(d=>st.delete(d.k))}catch(e){quiet(e)}}
    return true})()}
/* v115: 큰 작업 앞의 복구 지점을 만들지 못해도(저장 공간 부족 등) 말없이 진행했음 → 묻고, 취소하면 아무것도 바꾸지 않음. 복구 지점을 쓰지 않는 저장 방식에서는 묻지 않음 */
async function snapAsk115(why){return !snapOk()||await snapTake(why,true)||await ask61('복구 지점을 만들지 못했습니다 (저장 공간이 모자라면 생깁니다).\n이대로 하면 이 작업 전으로 통째로 되돌릴 수 없습니다. 작업 파일을 먼저 저장하기를 권합니다.',{ok:'복구 지점 없이 계속',danger:1})}
/* 하루 첫 실행: 오늘 사본이 없으면 하나 */
async function snapDaily(){if(!snapOk())return;const idx=await snapIndex();const d0=dayStart();
  if(!idx.some(s=>s.t>=d0&&s.sid===M.sid))await snapTake('하루 시작',true)}
/* 되돌리기: 지금 상태도 사본으로 남긴 뒤 그 사본으로 통째로 바꿈 */
async function snapRestore(k){if(M&&!AccessQ.allow('복원'))return;const idx=await snapIndex();const s=idx.find(x=>x.k===k);if(!s)return;
  const v=await modal(`<h3>${esc(fmtT(s.t))} 시점으로 되돌립니다</h3><p>${esc(s.why)} · 철 ${s.n.toLocaleString()}건 (지금 ${live().length.toLocaleString()}건)</p>
   <p class="sm">지금 상태는 ‘되돌리기 전’ 사본으로 남기므로 다시 돌아올 수 있습니다. 다른 기기의 작업 파일을 다시 합치면 그 기기가 고친 내용은 다시 들어옵니다.</p>`,[{label:'취소',v:null,cls:'p'},{label:'되돌리기',v:1,cls:'w'}]);
  if(!v)return;return hold129('되돌리는 중',()=>snapSwap129(k,s))}
async function snapSwap129(k,s){
  const raw=await idbGetText(k);let d;try{if(s.sha&&await digest23(raw)!==s.sha)return toast('사본 손상 · 복원 차단','w');d=JSON.parse(raw);validRows23(d.items)}catch(e){return toast('사본을 읽지 못했습니다','w')}
  if(!d||!d.meta||!Array.isArray(d.items))return toast('사본을 읽지 못했습니다','w');
  await flush();if(saveErr||!await snapTake('되돌리기 전',true))return toast('현재 자료 사본 저장 실패 · 복원 중단','w');
  if(d.meta.base&&d.meta.base===M.base&&d.meta.dev.id===M.dev.id)d.meta.round29=Math.max(d.meta.round29||0,M.round29||0);
  /* v31: 같은 기기면 다음 임시번호는 되돌리기 전 값과 사본 값 중 큰 쪽(이미 붙인 라벨 번호를 새 철에 다시 주던 문제) */
  try{if(d.meta.dev&&M.dev&&d.meta.dev.id===M.dev.id&&d.meta.cur&&M.cur){const a=parseId(d.meta.cur.next),b=parseId(M.cur.next);if(a&&b&&a.code===b.code&&b.n>a.n)d.meta.cur.next=M.cur.next}}catch(e){quiet(e)}
  /* v38: 되돌려도 이미 찍은 라벨 번호(M.labels)와 만든 상자 번호(M.boxes)는 잊지 않음 (같은 번호 라벨·상자를 또 내던 문제) */
  try{if(d.meta.dev&&M.dev&&d.meta.dev.id===M.dev.id){d.meta.labels??={};for(const [k,c] of Object.entries(M.labels||{})){const v=d.meta.labels[k];if(!v)d.meta.labels[k]=clone(c);else if((c.to||0)>(v.to||0))d.meta.labels[k]={to:c.to,log:mergeLog(v.log,c.log)}}
    d.meta.boxes??={};for(const [k,b] of Object.entries(M.boxes||{}))if(!(k in d.meta.boxes))d.meta.boxes[k]=clone(b)}}catch(e){quiet(e)}
  if(await replaceAll(d.meta,d.items)===false){stopWait();await modal('<h3>되돌리지 못했습니다</h3><p>이 기기에 저장하지 못했습니다. 되돌리기 전 자료는 그대로입니다. 저장 공간을 확인하세요.</p>',[{label:'확인',v:1,cls:'p'}]);reopen321();return}
  AccessQ.event('복원 완료','',s.n);ver++;renderAll();toast(`${fmtT(s.t)} 시점으로 되돌렸습니다`)}
/* 메타·철 전체를 바꿔 씀 (되돌리기·조사 바꾸기) */
function replaceAll(meta,items){if(migrate(meta,items)===null){toast('더 최신 버전의 자료 형식이라 열지 않았습니다. 최신 버전으로 여세요','w');return Promise.resolve(false)}M=meta;CK=null;I.clear();for(const it of items)I.set(it.id,it);dirty38.clear();chg85++; /* v85: 되돌린 뒤 같은 철을 고쳐도 '바뀐 것'이 늘도록, 자동 저장도 되돌린 자료를 쓰도록 */try{clockCheck()}catch(e){quiet(e)}pendItems.clear();pendMeta.v=false;unsaved.clear();metaUns=false;try{localStorage.removeItem('slr-pend')}catch(e){quiet(e)}
  if(mode!=='idb'||!DB){return flush().then(()=>!saveErr)} /* v85: 저장 실패를 알리도록 */
  let ok22=false;const meta22=M,snap22=new Map([...I].map(([k,v])=>[k,clone(v)]));
  saving=saving.catch(()=>{}).then(()=>savePages30(meta22,snap22,false)).then(()=>{lastSaved=now();saveErr='';showSave();ok22=true}).catch(e=>{saveErr=FAIL130+say130(e);showSave()});
  return saving.then(()=>ok22)}
async function snapHtml(){if(mode!=='idb')return '<p class="sm mut">이 브라우저는 작은 저장소를 써서 복구 지점을 남기지 않습니다. 작업 파일을 자주 저장하세요.</p>';
  const idx=(await snapIndex()).filter(s=>s.sid===M.sid);
  if(!idx.length)return '<p class="sm mut">아직 복구 지점이 없습니다.</p>';
  return `<table class="t snaps"><tbody>${idx.map(s=>`<tr><td class="nw">${esc(fmtT(s.t))}</td><td>${esc(s.why)}</td><td class="n">${s.n.toLocaleString()}철</td><td><button class="btn s" data-snap="${esc(s.k)}">이 시점으로 되돌리기</button></td></tr>`).join('')}</tbody></table>`}

/* ---- 시계: 합치기는 ‘나중에 고친 값’을 PC 시계로 고르므로, 시계가 틀린 PC를 알림 ---- */
let CLOCK_MAX=0;   /* 저장된 내용 가운데 가장 늦은 시각. 지금보다 CLOCK_TOL 넘게 늦으면 어느 PC 시계가 틀린 것 */
const CLOCK_TOL=2*60000;
const clockGap=ms=>{const m=Math.max(1,Math.round(ms/6e4));return m<60?m+'분':m<1440?Math.round(m/60)+'시간':Math.round(m/1440)+'일'};
function clockCheck(){if(!M)return;let mx=M.seenT||0;
  for(const it of I.values()){if(it.at>mx&&it.dev!=='LEDGER')mx=it.at;const f=it.ft;if(f)for(const k in f)if(f[k]>mx)mx=f[k]}
  CLOCK_MAX=mx}
/* v126: 앱을 켜 둔 채 날짜가 바뀌면(태블릿을 끄지 않고 이틀 쓰는 경우) 일일 보고 날짜와 경과 기준 연도가 어제·지난해에 머물고, 하루 첫 복구 지점도 만들지 않았음.
   사람이 직접 고른 날짜·연도는 그대로 둠. 어제 메모를 적는 중이면 다 적은 뒤에 */
let DAY126=dayStart();
function dayTurn126(){const d=dayStart();if(d===DAY126||!M||document.activeElement?.id==='rpNote')return;
  const day=ymdOf(DAY126),year=String(THIS_YEAR);DAY126=d;THIS_YEAR=yearNow126();CK=null;
  if($('#rpDate').value===day)$('#rpDate').value='';if($('#exYear').value===year)$('#exYear').value='';
  if(!READONLY)snapDaily();
  if(['start','hub','out'].includes(TAB)&&!uiBusy()&&!document.activeElement?.matches('input,textarea,select'))renderAll()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)dayTurn126()});
function clockMsg(){if(M&&new Date().getFullYear()<BUILD_YEAR)return `<div class="banner err" role="alert"><span><b>이 기기 시계를 확인하세요.</b> 지금이 ${esc(fmtT(now()).slice(0,10))}로 되어 있습니다. 이대로 두면 점검·입력한 날짜가 틀리게 남습니다. 이 기기의 날짜·시간을 맞추세요.</span></div>`;/* v126: 새 조사에서는 견줄 시각이 없어, 시계가 몇 해 늦어도 알리지 않았음 */
  const gap=CLOCK_MAX-now();if(!M||gap<=CLOCK_TOL)return '';
  return `<div class="banner err" role="alert"><span><b>이 기기 시계를 확인하세요.</b> 이미 저장된 내용에 지금(${esc(fmtT(now()))})보다 ${clockGap(gap)} 늦은 시각이 있습니다. 이 기기 시계가 늦거나, 작업 파일을 보낸 다른 기기 시계가 빠릅니다. 시계가 틀리면 여러 기기를 합칠 때 늦게 고친 내용이 옛 내용에 밀릴 수 있습니다. 각 기기의 날짜·시간을 맞추세요.</span></div>`}
