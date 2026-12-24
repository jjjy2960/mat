/* v30 현장 변수 장치 4가지
   1 기기별 참여 파일: 관리 PC에서 이름·기호를 미리 넣은 작업 파일을 기기 수만큼 만듦(기호 겹침을 처음부터 막음)
   2 서가 검토 창에서 고른 철을 다른 서가로 한꺼번에 옮김(서가를 잘못 고르고 입력했을 때)
   3 하루 첫 실행 때 입력자 확인 알림(태블릿을 다른 사람이 이어 쓸 때)
   4 작업 파일로 저장하지 않은 변경이 쌓이면 저장 권유 */
const JOIN30_CODES=['A','B','C','D','E','F','G','H','J','K','M','N','P','R','S','T','U','V','W','X','Y','Z'];
function join30Key(){return 'slr-join30-'+M.sid}
function join30Given(){try{return JSON.parse(localStorage.getItem(join30Key())||'{}')||{}}catch{return {}}}
async function joinFiles30(){if(!M)return;
  const given=join30Given(),used=new Set([...Object.values(M.devs||{}).map(d=>d.code),...Object.keys(given),M.dev.code,...(typeof LG==='function'&&LG()?['L']:[])]);
  const free=JOIN30_CODES.filter(c=>!used.has(c));
  const rows=[0,1,2,3,4,5].map(i=>`<div class="row" style="gap:8px;margin:6px 0"><input class="jw30" placeholder="입력자 이름 (비우면 건너뜀)" aria-label="${i+1}번 기기 입력자 이름" style="flex:1 1 0;min-width:0"><input class="jc30" value="${esc(free[i]||'')}" maxlength="2" aria-label="${i+1}번 기기 기호" style="width:72px;text-transform:uppercase;text-align:center"></div>`).join('');
  const gl=Object.entries(given);
  const p=modal(`<h3>기기별 참여 파일 만들기</h3><p class="sm">태블릿마다 이름과 기호를 미리 넣은 파일을 만듭니다. 태블릿에서 이 파일로 시작하면 이름·기호가 채워져 있어 <b>기호가 겹치지 않습니다.</b> 파일에는 지금까지의 서가·기준표·철이 함께 들어갑니다.</p>
   <p class="xs mut">이미 쓰는 기호: ${[...used].sort().map(esc).join(', ')||'없음'}${gl.length?' · 전에 나눠 준 파일: '+gl.map(([c,w])=>esc(c)+' '+esc(w)).join(', '):''}</p>${rows}<p class="xs mut" id="jm30" role="status"></p>`,[{label:'닫기',v:null},{label:'파일 만들기',v:1,cls:'p'}]);
  const btn=$('#modalBox .acts [data-i="1"]');
  if(btn){const real=btn.onclick;btn.onclick=async e=>{const L=[];const W=$$('#modalBox .jw30'),C=$$('#modalBox .jc30');const say=t=>{$('#jm30').textContent=t};
    for(let i=0;i<W.length;i++){const who=W[i].value.trim(),code=C[i].value.trim().toUpperCase().replace(/[^A-Z]/g,'').slice(0,2);if(!who)continue;
      if(!code)return say(who+': 기호를 영문 1~2자로 적으세요');
      if(code==='L')return say('L은 대장 철 번호에 쓰는 기호입니다. 다른 글자로 바꾸세요');/* v140 */
      if(used.has(code)||L.some(x=>x.code===code))return say('기호 '+code+'는 이미 쓰거나 위에서 겹칩니다. 다른 글자로 바꾸세요');
      L.push({who,code})}
    if(!L.length)return say('입력자 이름을 한 명 이상 적으세요');
    btn.disabled=true;say('파일을 만드는 중…');
    try{await flush();for(const x of L){const w=JSON.parse(JSON.stringify(workFile()));w.join30={who:x.who,code:x.code};const txt=await protected23(w);
        await download(new Blob([txt],{type:'application/json'}),`참여_${fileSafe(M.name)}_${x.code}_${fileSafe(x.who)}.json`);given[x.code]=x.who;await new Promise(r=>setTimeout(r,350))}
      try{localStorage.setItem(join30Key(),JSON.stringify(given))}catch{}
      toast(`참여 파일 ${L.length}개를 만들었습니다 (${L.map(x=>x.code+' '+x.who).join(', ')})`)}catch(err){toast('참여 파일을 만들지 못했습니다: '+say130(err),'w')}
    if(real)real.call(btn,e)}}
  await p}

/* 2 서가 검토 창: 고른 철을 다른 서가로 */
async function shelfMove30(from,ids,toRaw){let to=String(toRaw||'').trim();/* v39: 입력 탭(setShelf)과 달리 번호 모양 맞춤이 없어 '9-9'가 '09-09' 대신 새 서가가 됐음 */
  {const near=shelfNear29(to),fix=near||shelfFmt35(to);if(fix&&fix!==to){toast(to+' → '+fix+' · '+(near?'서가 목록에 있는 번호로 맞췄습니다':'이 조사의 서가 번호 모양으로 맞췄습니다'));to=fix}}
  if(!to){toast('옮길 서가 번호를 적으세요','n');return false}
  {const b=shelfBad22(to);if(b){toast(b,'w');return false}} /* v85: 여기만 번호 규칙을 안 봐서 '01-02~01-05'·'__proto__'가 서가로 들어갔음 */
  if(to===from){toast('지금 서가와 같은 번호입니다','n');return false}
  const L=ids.map(id=>I.get(id)).filter(x=>x&&!x.del&&x.shelf===from);if(!L.length){toast('옮길 철을 고르세요','n');return false}
  const isNew=!M.shelves[to]||M.shelves[to].del;
  if(!await ask61(`서가 ${from}의 ${L.length}철을 서가 ${to}${isNew?' (새 서가)':''}로 옮깁니다.\n[작업 도구] → [이력 조회·복원]에서 되돌릴 수 있습니다.`,{ok:'옮기기'}))return false;
  if(isNew)M.shelves[to]=shNew(to,now(),Object.keys(M.shelves).length,M.shelves[to]);
  startGroup('서가 옮기기 · '+from+' → '+to);let n=0;try{carryOrd136(L.slice().sort(byOrd136),to);for(const x of L)if(setF(x,'shelf',to)){followMv37(x,to,now());markItem(x.id,true);n++}}finally{endGroup()}
  invalidate(from);invalidate(to);markMeta();renderAll();toast(`${n}철을 서가 ${to}로 옮겼습니다`);return true}
function shelfMoveUi30(shelf){const box=$('#modalBox'),tb=box&&box.querySelector('table.rv9');if(!tb||READONLY||$('#mvBar30'))return;
  const rows=$$('tr[data-rv9]',tb);if(!rows.length)return;
  tb.querySelector('thead tr').insertAdjacentHTML('afterbegin','<th class="mv30"><input type="checkbox" id="mvAll30" aria-label="모두 고르기"></th>');
  rows.forEach(tr=>{const td=document.createElement('td');td.className='mv30';td.innerHTML='<input type="checkbox" class="mvc30" aria-label="'+esc(tr.dataset.rv9)+' 고르기">';td.onclick=e=>{e.stopPropagation();if(e.target.tagName!=='INPUT'){const c=td.firstChild;c.checked=!c.checked;c.dispatchEvent(new Event('change',{bubbles:true}))}};tr.prepend(td)});
  const bar=document.createElement('div');bar.id='mvBar30';bar.className='row';bar.style.cssText='gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap';
  bar.innerHTML='<span class="sm"><b>서가를 잘못 골랐을 때:</b> 철을 고르고</span><input id="mvTo30" placeholder="옮길 서가 번호" aria-label="옮길 서가 번호" autocomplete="off" style="width:150px"><button type="button" class="btn" id="mvGo30" disabled>고른 철 옮기기</button>'
   /* v48(G-15): 서가 번호를 안 바꾸고 계속 입력한 경우 — 표는 확인할 철이 먼저 오도록 정렬돼 있어 '최근에 넣은 철'을 하나씩 찾아 골라야 했음 → 넣은 순서(자리 번호)로 한 번에 고르기 */
   +'<span class="row" style="gap:6px;align-items:center"><span class="sm">빠르게 고르기: 최근</span><input id="mvN30" type="number" min="1" value="10" inputmode="numeric" aria-label="최근 몇 철" style="width:72px"><span class="sm">철</span><button type="button" class="btn s" id="mvLast30">고르기</button><button type="button" class="btn s" id="mvFrom30" disabled>고른 철 뒤로 넣은 철 모두</button></span>';
  tb.closest('.scroll').after(bar);
  const sync=()=>{const n=$$('.mvc30:checked',tb).length;$('#mvGo30').disabled=!n;$('#mvGo30').textContent=n?`고른 ${n}철 옮기기`:'고른 철 옮기기';$('#mvFrom30').disabled=!n};
  const posOf=tr=>{const x=I.get(tr.dataset.rv9);return x?(x.pos??0):0};
  const pick=fn=>{for(const c of $$('.mvc30',tb))c.checked=fn(c.closest('tr'));sync()};
  $('#mvLast30').onclick=()=>{const n=Math.max(1,Math.floor(+$('#mvN30').value||0));const top=new Set(rows.slice().sort((a,b)=>posOf(b)-posOf(a)).slice(0,n));pick(tr=>top.has(tr))};
  $('#mvFrom30').onclick=()=>{const on=$$('.mvc30:checked',tb).map(c=>posOf(c.closest('tr')));if(!on.length)return;const from=Math.min(...on);pick(tr=>posOf(tr)>=from)};
  tb.addEventListener('change',e=>{if(e.target.id==='mvAll30')$$('.mvc30',tb).forEach(c=>{c.checked=e.target.checked});sync()});
  $('#mvGo30').onclick=async()=>{const ids=$$('.mvc30:checked',tb).map(c=>c.closest('tr').dataset.rv9),to=$('#mvTo30').value;
    $('#modalBox .acts button').click();await new Promise(r=>setTimeout(r,60));const ok=await shelfMove30(shelf,ids,to);if(!ok)e9Review(shelf)}}
{const old=e9Review;e9Review=function(shelf){const s=shelf||(M&&curShelf());const p=old(shelf);if(M&&s)setTimeout(()=>{try{shelfMoveUi30(s)}catch(e){console.error(e)}},0);return p}}

/* 3 하루 첫 실행: 입력자 확인 (현장 모드에서만, 하루 한 번)
   v40: 오류 색(빨강·✕)으로 떠서 처음 쓰는 사람이 무언가 잘못된 줄 앎 → 보통 안내 색 */
function whoCheck30(){try{if(!M||READONLY||!layerSet45()||uiMode()!=='field')return;if($('#modal.on')||busyImport){setTimeout(whoCheck30,2000);return}
  const k='slr-who30',v=M.sid+'|'+new Date().toDateString();if(localStorage.getItem(k)===v)return;localStorage.setItem(k,v);
  toast(`오늘 입력자: ${M.dev.name} (기호 ${M.dev.code}). 다른 사람이면 이름을 바꾸세요`,'',{label:'이름 바꾸기',fn:()=>{setLayer45('admin');go('start');setTimeout(()=>{const e=$('#stWho');if(e){const d=e.closest('details');if(d)d.open=true;e.scrollIntoView({block:'center'});e.focus();e.select()}},300)}})}catch{}}
BOOT_HOOKS.push(()=>setTimeout(whoCheck30,1600));

/* 4 저장 권유: 작업 파일로 안 남긴 바뀐 철이 50개씩 쌓일 때마다 한 번
   v39: v38부터 M.dirty가 '내보낸 뒤 바뀐 철 수'라 200으로 나누면 철 200개 뒤에야 알렸음 → 50 */
let nudge30=0;
{const old=sv60;sv60=function(e,dev){old(e,dev);try{if(!M||saveErr)return;const auto=fsh&&fshOk||DESK&&deskLast&&!deskErr;const un=Math.max(0,(M.dirty||0)-(M.dirtyAtExport||0)),step=Math.floor(un/50);
  if(step<nudge30)nudge30=step;if(step>nudge30&&!auto){nudge30=step;setTimeout(()=>{if(M&&!$('#modal.on'))toast(`작업 파일로 저장하지 않은 바뀐 철이 ${un.toLocaleString()}개 쌓였습니다. 화면 위 저장 버튼(Ctrl+S)로 파일을 남기세요`,'w')},1200)}}catch{}}}

/* v85: 위 두 덮어쓰기는 블록 안 이름만 바꿔 window.sv60·window.e9Review(시험·콘솔에서 부르는 것)는 옛 함수였음 → 맞춰 둠 */
window.sv60=sv60;window.e9Review=e9Review;
