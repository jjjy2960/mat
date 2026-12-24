/* ===================== 조사 여러 개 보관 ===================== */
/* 지금 조사를 이 PC 안(kv ‘arch:조사번호’)에 통째로 보관하고, 새 조사를 시작하거나 보관한 조사를 다시 엽니다.
   보관한 조사는 합치기·자동 저장 대상이 아니며, 다시 열면 그대로 이어서 씁니다. */
async function archIndex(){const x=await idbGet('archIdx');return Array.isArray(x)?x:[]}
const archOk=()=>mode==='idb'&&!!DB&&!READONLY&&!LOCK_LOST; /* v37: 멈춘 창이 옛 자료로 보관·지우기를 하지 않게 */
async function archPut(){if(!M||!archOk())return false;await flush();if(saveErr||LOCK_LOST)return false;
  const n=[...I.values()].filter(x=>!x.del&&!x.ledOf/* v127: 권별 번호는 입력한 철이 아님 */&&x.dev!=='LEDGER').length,nl=[...I.values()].filter(x=>x.dev==='LEDGER').length;
  /* v31: 같은 조사가 이미 보관돼 있으면 덮지 않고 따로 보관(보관본·지금 조사가 사라지던 문제). k = 보관 칸 이름 */
  const idx=await archIndex();if(!archOk())return false;const k=idx.some(x=>(x.k||x.sid)===M.sid)?M.sid+'~'+now().toString(36):M.sid;
  if(!await idbPut('arch:'+k,new Blob([JSON.stringify({meta:M,items:[...I.values()]})],{type:'application/json'})))return false; /* v41: Blob 저장 */
  idx.unshift({k,sid:M.sid,name:M.name,kind:M.kind||'',n,nl,t:now(),twin:idx.some(x=>x.sid===M.sid),s52:sumStats52(M,[...I.values()])/* v52: 여러 조사 합계용 요약 */});
  return idbPut('archIdx',idx)}
async function archDropKey(k){const idx=(await archIndex()).filter(x=>(x.k||x.sid)!==k);await idbPut('archIdx',idx);await idbDel('arch:'+k)}
/* v22: 조사를 바꾸거나 지울 때 화면에 남은 이전 조사의 상태(고치던 철, 고른 줄, 되돌리기)를 모두 비움 */
function resetUi22(){for(const i of ['#shPaste','#asRk','#asWho'])$(i).value='';$('#cdPaste').value='';$('#cdMsg').textContent='';$('#cdReplace').checked=false;snapLastT=0;draftTouched=false;lastNew=null;F.mode='new';F.id='';F.back32=null;F.orig38=null;F.carried={};F.xv={};$$('#form input').forEach(el=>el.value='');UNDO=null;try{TD.sel.clear();TD.cur=null;TD.page=0;TD.filter='all';TD.q=''}catch{}
  /* v62: 다른 조사로 바꾸면 대장 점검의 보기·거르기·한 철씩 위치(지난 조사 철 id)도 비움 — 서가 이름이 같으면 새 조사가 '이 서가 끝'부터 나오던 것 */
  try{Object.assign(CKS,{view:'chk',shelf:'',flt:'all',q:'',seq:false,cid:'',cs:'',hist:[]})}catch{}}
async function archLeave(){ /* 지금 조사를 이 PC 저장소에서 내림 (보관한 뒤) */
  if(READONLY||LOCK_LOST)return false;rememberDraft();resetUi22();if(await wipeAll()===false)return false;M=null;savedCount13=0;document.body.classList.remove('experienced13');I.clear();ver++;fsh=null;fshOk=false;fshLast=0}
async function archStash(){if(!archOk()||!M)return;
  const v=await modal(`<h3>이 조사를 보관하고 다른 조사로</h3><p><b>${esc(M.name)}</b> (${(()=>{const L=live(),l=L.filter(isLed).length;return (l?`대장 철 ${l.toLocaleString()}건 · `:'')+`입력한 철 ${(L.length-l).toLocaleString()}건`})()})을 이 기기 안에 그대로 보관합니다. [시작]의 ‘이 기기에 보관한 조사’에서 언제든 다시 열 수 있습니다.</p>
    <p class="sm mut">보관하기 전에 작업 파일도 한 번 저장해 두면 더 안전합니다. 자동 저장 파일 연결은 풀립니다(다시 열면 다시 정하세요).</p>`,[{label:'취소',v:null,cls:'p'},{label:'보관하고 새 조사 화면으로',v:1}]);
  if(!v)return;return hold129('조사를 보관하는 중',async()=>{
  if(!await archPut())return toast('보관하지 못했습니다. 저장 공간을 확인하세요.','w');
  const nm=M.name;if(await archLeave()===false)return;renderAll();go('start');toast(`‘${nm}’을 보관했습니다`)})}
async function archOpen(k){if(!archOk())return;
  const idx=await archIndex(),a=idx.find(x=>(x.k||x.sid)===k);if(!a)return;
  let d;try{d=JSON.parse(await idbGetText('arch:'+k))}catch(e){d=null}
  if(!d||!d.meta||!Array.isArray(d.items))return toast('보관한 조사를 읽지 못했습니다','w');
  if(d.meta.appVer&&verCmp(d.meta.appVer,VER)>0)return toast(`더 최신 버전(${d.meta.appVer})으로 보관한 조사입니다. 최신 버전으로 여세요.`,'w');
  if(fmtOf(d.meta)>FMT)return toast('더 최신 버전의 자료 형식이라 열지 않았습니다. 최신 버전으로 여세요','w');try{validRows23(d.items)}catch(e){return toast('보관한 조사의 자료가 손상돼 열지 않았습니다. 지금 조사는 그대로입니다','w')} /* v88: 지금 조사를 보관하고 지운 뒤에야 열 수 없음을 알아 열린 조사가 없는 채로 남았음 → 먼저 확인 */
  if(M){const v=await modal(`<h3>‘${esc(a.name)}’ 열기</h3><p>지금 조사 <b>${esc(M.name)}</b>은 이 기기에 보관하고, 보관했던 조사로 바꿉니다.</p>`,[{label:'취소',v:null,cls:'p'},{label:'바꾸기',v:1}]);
    if(!v)return}
  return hold129('조사를 여는 중',async()=>{
  if(M){if(!await archPut())return toast('지금 조사를 보관하지 못해 바꾸지 않았습니다','w');
    if(await archLeave()===false)return}
  if(await replaceAll(d.meta,d.items)===false){M=null;I.clear();ver++;renderAll();go('start');toast('이 기기에 저장하지 못해 열지 않았습니다. 보관한 자료는 그대로 있습니다. 저장 공간을 확인하세요','w');return}await archDropKey(k);
  ver++;snapLastT=0;renderAll();go('start');snapDaily&&snapDaily();toast(`‘${a.name}’을 열었습니다`)})}
/* v62: 보관 조사를 지우기 전에 그 보관본을 복구 지점(snap:)으로 옮겨 둠 → [지운 조사]에서 되살림 (예전엔 복구 지점 없이 바로 사라짐) */
async function archToSnap62(k,a){try{const b=await idbGet('arch:'+k);if(!b)return false;const data=typeof b==='string'?b:await b.text();const idx=await snapIndex();const t=now(),sk='snap:'+t+':'+uid();
  const blob=new Blob([data],{type:'application/json'});snapFit(blob.size);if(!await idbPut(sk,blob))return false;
  idx.unshift({k:sk,t,why:'보관 조사 지우기 전',n:a.n||0,sha:null,ver:VER,sid:a.sid,name:a.name,sz:blob.size});const drop=snapPrune(idx).filter(d=>d.k!==sk);if(!await idbPut('snapIdx',idx)){snapIdx=null;return false}
  if(drop.length){try{const tx=DB.transaction('kv','readwrite');const st=tx.objectStore('kv');drop.forEach(d=>st.delete(d.k))}catch(e){quiet(e)}}return true}catch(e){quiet(e);return false}}
async function archDelete(k){if(!archOk())return toast('이 브라우저에서는 보관한 조사를 지울 수 없습니다','w');if(M&&!AccessQ.allow('보관 조사 지우기',()=>archDelete(k)))return;/* v62: 보관 뒤 열린 조사가 없으면 AccessQ가 M.sid를 읽다 멈췄음. 열린 조사가 없을 때 현장 모드는 CSS로 [지우기]를 숨김 */
  const idx=await archIndex(),a=idx.find(x=>(x.k||x.sid)===k);if(!a)return;
  const p39=modal(`<h3>보관한 조사를 지웁니다</h3><p><b>${esc(a.name)}</b> · ${a.nl?`대장 철 ${a.nl.toLocaleString()}건(점검 결과 포함)과 `:''}입력한 철 ${a.n.toLocaleString()}건이 보관 목록에서 사라집니다. 지우기 직전 사본은 복구 지점에 남아 [지운 조사]에서 되살릴 수 있지만, 복구 지점은 오래되면 밀려나 없어집니다.</p><label class="fld"><span>지우려면 <b>지우기</b> 라고 적으세요</span><input id="archT"></label>`,[{label:'취소',v:null,cls:'p'},{label:'지우기',v:1,cls:'w'}]);
  /* v39: 20-start.js [이 PC에서 조사 지우기]와 같은 문제(다 적기 전 [지우기]·Enter가 알림 없이 창만 닫음) → 다 적기 전에는 [지우기]를 막고, 다 적은 뒤 Enter는 [지우기] */
  {const t=$('#archT'),wb=$('#modalBox .acts button[data-i="1"]'),ok=()=>t.value.trim()==='지우기';if(t&&wb){wb.disabled=true;t.oninput=()=>{wb.disabled=!ok()};
    t.onkeydown=e=>{if(e.key!=='Enter'||e.isComposing)return;e.preventDefault();e.stopPropagation();if(ok())wb.click();else toast("칸에 '지우기'를 적어야 지워집니다",'n')}}}
  const v=await p39;
  if(v&&$('#archT').value.trim()!=='지우기')toast("칸에 '지우기'를 적어야 지워집니다. 지우지 않았습니다",'n');
  if(!v||$('#archT').value.trim()!=='지우기')return;
  const kept=await archToSnap62(k,a);await archDropKey(k);paintArch();toast(kept?'지웠습니다. 복구 지점에 사본을 남겼습니다':'지웠습니다 (복구 지점 사본은 남기지 못했습니다)',kept?'':'w')}
/* 지운 조사: 복구 지점은 조사를 지워도 남으므로, 지금·보관 중이 아닌 조사의 가장 새 사본에서 되살림 */
async function lostSnaps(idx){if(mode!=='idb'||!DB)return [];const S=await snapIndex(),seen=new Set(idx.map(x=>x.sid));if(M)seen.add(M.sid);
  const out=[];for(const s of S){if(!s.sid||seen.has(s.sid))continue;seen.add(s.sid);out.push(s)}return out}
async function lostOpen(k){const s=(await snapIndex()).find(x=>x.k===k);if(!s)return;
  let d;try{const raw=await idbGetText(k);if(s.sha&&await digest23(raw)!==s.sha)return toast('사본 손상 · 복원 차단','w');d=JSON.parse(raw);validRows23(d.items)}catch(e){d=null}
  if(!d||!d.meta||!Array.isArray(d.items))return toast('사본을 읽지 못했습니다','w');
  if(fmtOf(d.meta)>FMT)return toast('더 최신 버전의 자료 형식이라 되살리지 않았습니다. 최신 버전으로 여세요','w');/* v88: archOpen과 같은 순서 문제 */
  const v=await modal(`<h3>‘${esc(s.name||'')}’ 되살리기</h3><p>${esc(fmtT(s.t))} 복구 지점(${esc(s.why)}, 철 ${s.n.toLocaleString()}건)으로 되살립니다.${M?` 지금 조사 <b>${esc(M.name)}</b>은 이 기기에 보관합니다.`:''}</p>`,[{label:'취소',v:null,cls:'p'},{label:'되살리기',v:1}]);
  if(!v)return;return hold129('조사를 되살리는 중',async()=>{
  if(M){if(!await archPut())return toast('지금 조사를 보관하지 못해 바꾸지 않았습니다','w');if(await archLeave()===false)return}
  if(await replaceAll(d.meta,d.items)===false){M=null;I.clear();ver++;renderAll();go('start');toast('이 기기에 저장하지 못해 열지 않았습니다. 보관한 자료는 그대로 있습니다. 저장 공간을 확인하세요','w');return}ver++;snapLastT=0;renderAll();go('start');toast('되살렸습니다')})}
async function paintArch(){const els=[$('#stArch'),$('#nsArch')].filter(Boolean);if(!els.length)return;
  const idx=archOk()?await archIndex():[],lost=archOk()?await lostSnaps(idx):[];
  const lh=lost.length?`<p class="sm" style="margin:10px 0 4px"><b>지운 조사</b> <span class="mut">(복구 지점이 남아 있는 조사)</span></p><table class="t snaps"><tbody>${lost.map(s=>`<tr><td>${esc(s.name||'(이름 없음)')}<div class="xs mut">사본 ${esc(fmtT(s.t))} · ${esc(s.why)}</div></td><td class="n">${s.n.toLocaleString()}철</td><td><button class="btn s" data-alost="${esc(s.k)}">되살리기</button></td></tr>`).join('')}</tbody></table>`:'';
  const html=(idx.length?`<table class="t snaps"><tbody>${idx.map(a=>`<tr><td><b>${esc(a.name)}</b><div class="xs mut">${a.kind==='ledger'?'대장 점검':'목록 만들기'} · 보관 ${esc(fmtT(a.t))}${a.twin?' · 같은 조사의 다른 사본':''}</div></td><td class="n">${a.n.toLocaleString()}철${a.nl?`<div class="xs mut">대장 ${a.nl.toLocaleString()}</div>`:''}</td><td><div class="row"><button class="btn s p" data-aop="${esc(a.k||a.sid)}">열기</button><button class="btn s" data-adel="${esc(a.k||a.sid)}">지우기</button></div></td></tr>`).join('')}</tbody></table>`:'<p class="sm mut">보관한 조사가 없습니다.</p>')+lh;
  for(const el of els){el.innerHTML=html;const pan=el.closest('[data-archpan]');if(pan)pan.classList.toggle('hide',!idx.length&&!lost.length&&el.id==='nsArch');
    $$('[data-aop]',el).forEach(b=>b.onclick=()=>archOpen(b.dataset.aop));$$('[data-adel]',el).forEach(b=>b.onclick=()=>archDelete(b.dataset.adel));$$('[data-alost]',el).forEach(b=>b.onclick=()=>lostOpen(b.dataset.alost))}
  paintSum52()}
