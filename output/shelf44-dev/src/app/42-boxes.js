/* ===================== 상자·위치 ===================== */
/* 상자 = M.boxes[번호] {no, loc(놓인 서가), mv:[{f,to,t,by}] 최근 이동 20개, t…}. 목록 만들기: 보존상자(it.box) · 대장 점검: 포장 박스(it.pack)
   철의 위치는 지금처럼 it.shelf. 상자를 옮기면 안의 목록 철 서가가 함께 바뀜. 대장 철은 대장 서가를 두고 상자 위치만 적음
   상자 위치를 정한 적이 없으면 안의 철이 가장 많이 있는 서가로 봄 */
const BX={q:'',sel:new Set()};
const bxKey=it=>isLed(it)?it.pack:it.box;
function bxItems(){const g=new Map();for(const it of live()){const b=bxKey(it);if(b==null||b==='')continue;const k=String(b);let a=g.get(k);if(!a)g.set(k,a=[]);a.push(it)}return g}
function bxMode(a){const c=new Map();for(const x of a){const s=locOf(x)||'';if(s)c.set(s,(c.get(s)||0)+1)}let best='',n=0;for(const [s,k] of c)if(k>n){best=s;n=k}return best}
function bxLoc(k,a){const b=M.boxes[k];return (b&&b.loc)||bxMode(a||[])}
function bxList(){const g=bxItems();const keys=new Set([...g.keys(),...Object.keys(M.boxes||{}).filter(k=>!BADK.has(k))]);
  return [...keys].map(k=>{const a=g.get(k)||[];const loc=bxLoc(k,a);const b=M.boxes[k]||{};
    return {k,a,loc,n:a.length,off:a.filter(x=>!isLed(x)&&loc&&x.shelf!==loc).length,mv:(b.mv||[]).slice(-1)[0]||null,set:!!b.loc}}).sort((x,y)=>ncmp(x.k,y.k))}
async function bxMove(nos,to){to=String(to||'').trim();if(!nos.length)return toast('옮길 상자를 고르세요','w');if(!to)return toast('받을 서가를 적으세요','w');{const bad=shelfBad22(to);if(bad)return toast(bad,'w')}
  await snapTake('상자 옮기기 전');const g=bxItems(),t=now(),H=held37();let n=0,m=0,h=0; /* v38: 충돌·보류 철은 옮기지 않음 */
  for(const k of nos){if(BADK.has(k))continue;const a=g.get(k)||[];const from=bxLoc(k,a);
    const b=M.boxes[k]||(M.boxes[k]={no:/^\d+$/.test(k)?+k:k,by:M.dev.name,dev:M.dev.id});
    b.loc=to;b.t=t;b.mv=[...(b.mv||[]),{f:from||'',to,t,by:M.dev.name}].slice(-20);m++;
    for(const x of a)if(!isLed(x)&&x.shelf!==to&&H.has(x.id))h++;else if(!isLed(x)&&x.shelf!==to){push34(x,'box',x.shelf,to,'상자 '+k,{},t);setF(x,'shelf',to,t);followMv37(x,to,t);markItem(x.id);n++}}
  if(!M.shelves[to]||M.shelves[to].del)M.shelves[to]=shNew(to,t,Object.keys(M.shelves).length,M.shelves[to]);
  markMeta();BX.sel.clear();renderMove();toast(`상자 ${m}개를 ${to}(으)로 옮겼습니다${n?` · 철 ${n}건의 서가가 바뀜`:''}${h?` · 확인이 필요한 철 ${h}건은 그대로`:''}`,h?'w':'');return {m,n}}
/* 상자 위치만 정함 (안의 철 서가는 그대로) — 위치 다른 철을 상자 쪽에 맞추려면 [철 서가 맞추기] */
function bxFit(k){const g=bxItems();const a=g.get(k)||[];const loc=bxLoc(k,a);if(!loc)return 0;const t=now(),H=held37();let n=0;
  if(!M.boxes[k]||!M.boxes[k].loc){const b=M.boxes[k]||(M.boxes[k]={no:/^\d+$/.test(k)?+k:k,by:M.dev.name,dev:M.dev.id});b.loc=loc;b.t=t;markMeta()}
  /* v38: 서가 이동으로 옮김을 마친 철과 충돌·보류 철은 상자 쪽 옛 위치로 되돌리지 않음 */
  for(const x of a)if(!isLed(x)&&x.shelf!==loc&&!H.has(x.id)&&!(x.mvd&&x.to)){push34(x,'fit',x.shelf,loc,'상자 '+k,{},t);setF(x,'shelf',loc,t);followMv37(x,loc,t);markItem(x.id);n++}return n}
function bxRender(){const box=$('#mvBody');if(!box||!M)return;const kind=isLedSurvey()?'포장 상자':'보존상자';
  const all=bxList();const q=BX.q.trim();const L=all.filter(b=>!q||b.loc===q||b.loc.startsWith(q)||b.k===q);const show=L.slice(0,300);
  for(const k of [...BX.sel])if(!all.some(b=>b.k===k))BX.sel.delete(k);
  const offN=all.filter(b=>b.off).length;
  box.insertAdjacentHTML('beforeend',`<div class="pan" id="bxPan"><h3 style="margin-top:0">상자 단위로 옮기기 <span class="sm mut">${kind} ${all.length.toLocaleString()}개${offN?` · <b class="warnmsg">위치 다른 철이 있는 상자 ${offN}개</b>`:''}</span></h3>
   <p class="xs mut" style="margin:0 0 6px">상자를 옮기면 그 안 철의 서가가 함께 바뀝니다${isLedSurvey()?' (대장 철은 대장 서가를 그대로 두고 상자 위치만 적습니다)':''}. 옮기기 전에 복구 지점을 남깁니다. 위치를 정한 적 없는 상자는 안의 철이 가장 많은 서가로 봅니다.</p>
   ${all.length?`<div class="row" style="align-items:flex-end;gap:8px;flex-wrap:wrap"><label class="fld"><span>서가·상자로 거르기</span><input id="bxQ" value="${esc(BX.q)}" placeholder="예: 01-02 또는 01"></label>
    <label class="fld"><span>받을 서가</span><input id="bxTo" placeholder="예: 05-01"></label><button class="btn p" id="bxGo">고른 상자 옮기기 (${BX.sel.size})</button></div>
   <div class="scroll" style="max-height:340px;margin-top:8px"><table class="t"><thead><tr><th><input type="checkbox" id="bxAll" style="width:auto;min-height:0" aria-label="보이는 상자 전부"></th><th>상자</th><th>지금 위치</th><th>철</th><th>위치 다른 철</th><th>최근 이동</th><th></th></tr></thead><tbody>
   ${show.map(b=>`<tr data-bx="${esc(b.k)}"><td><input type="checkbox" data-bc="${esc(b.k)}" ${BX.sel.has(b.k)?'checked':''} style="width:auto;min-height:0"></td><td><b>${esc(b.k)}</b></td><td>${esc(b.loc||'—')}${b.loc&&!b.set?' <span class="xs mut">(추정)</span>':''}</td><td>${b.n}</td><td>${b.off?`<b class="warnmsg">${b.off}</b>`:''}</td><td class="xs">${b.mv?`${esc(b.mv.f||'—')} → ${esc(b.mv.to)} · ${fmtT(b.mv.t).slice(5,16)} ${esc(b.mv.by||'')}`:''}</td><td>${b.off?`<button type="button" class="btn s" data-bfit="${esc(b.k)}">철 서가를 ${esc(b.loc)}로 맞추기</button>`:''}</td></tr>`).join('')}
   </tbody></table>${L.length>show.length?`<p class="xs mut">처음 ${show.length}개만 보입니다. 서가로 거르세요.</p>`:''}</div>`:`<p class="sm mut" style="margin:0">아직 상자가 없습니다. [입력]의 ‘상자 담기’나 [목록 정리]의 상자 자동 배정으로 만듭니다.</p>`}
  </div>`);
  if(!all.length)return;
  $('#bxQ').oninput=()=>{BX.q=$('#bxQ').value;const pos=$('#bxQ').selectionStart;renderMove();const e=$('#bxQ');if(e){e.focus();e.setSelectionRange(pos,pos)}};
  $$('#bxPan [data-bc]').forEach(c=>c.onchange=()=>{c.checked?BX.sel.add(c.dataset.bc):BX.sel.delete(c.dataset.bc);$('#bxGo').textContent=`고른 상자 옮기기 (${BX.sel.size})`});
  $('#bxAll').onchange=()=>{show.forEach(b=>$('#bxAll').checked?BX.sel.add(b.k):BX.sel.delete(b.k));renderMove()};
  $('#bxGo').onclick=()=>bxMove([...BX.sel],$('#bxTo').value);
  $$('#bxPan [data-bfit]').forEach(b=>b.onclick=async()=>{await snapTake('상자 위치 맞추기 전');const n=bxFit(b.dataset.bfit);renderMove();toast(`상자 ${b.dataset.bfit}: 철 ${n}건의 서가를 맞췄습니다`)})}
