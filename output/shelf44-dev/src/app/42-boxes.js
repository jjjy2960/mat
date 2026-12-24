/* ===================== 상자·위치 ===================== */
/* 상자 = M.boxes[번호] {no, loc(놓인 서가), mv:[{f,to,t,by}] 최근 이동 20개, t…}. 목록 만들기: 보존상자(it.box) · 대장 점검: 포장 박스(it.pack)
   철의 위치는 지금처럼 it.shelf. 상자를 옮기면 안의 목록 철 서가가 함께 바뀜. 대장 철은 대장 서가를 두고 상자 위치만 적음
   상자 위치를 정한 적이 없으면 안의 철이 가장 많이 있는 서가로 봄 */
const BX={q:'',sel:new Set()};
const bxKey=it=>isLed(it)?it.pack:it.box;
function bxItems(){const g=new Map();for(const it of live()){const b=bxKey(it);if(b==null||b==='')continue;const k=String(b);let a=g.get(k);if(!a)g.set(k,a=[]);a.push(it)}return g}
/* v39: 옮김을 마친 철(mvd&&to)·충돌·보류 철은 상자 위치 추정·'위치 다른 철'·맞추기에서 함께 뺌 (v38은 bxFit에서만 뺐음) */
const bxStay=(x,H)=>!(x.mvd&&x.to)&&!(H&&H.has(x.id));
function bxMode(a,H){const c=new Map();for(const x of a){if(!bxStay(x,H))continue;const s=locOf(x)||'';if(s)c.set(s,(c.get(s)||0)+1)}let best='',n=0;for(const [s,k] of c)if(k>n){best=s;n=k}return best}
function bxLoc(k,a,H){const b=M.boxes[k];return (b&&b.loc)||bxMode(a||[],H)}
function bxList(){const g=bxItems(),H=held37();const keys=new Set([...g.keys(),...Object.keys(M.boxes||{}).filter(k=>!BADK.has(k)&&!planFree71(k,g)/* v71: 되돌린 자동 배정이 남긴 빈 계획 상자는 목록에서 뺌 */)]);
  return [...keys].map(k=>{const a=g.get(k)||[];const loc=bxLoc(k,a,H);const b=M.boxes[k]||{};
    return {k,a,loc,n:a.length,off:a.filter(x=>!isLed(x)&&bxStay(x,H)&&loc&&x.shelf!==loc).length,mv:(b.mv||[]).slice(-1)[0]||null,set:!!b.loc}}).sort((x,y)=>ncmp(x.k,y.k))}
async function bxMove(nos,to){if(ro65())return; /* v85 */to=String(to||'').trim();if(!nos.length)return toast('옮길 상자를 고르세요','n');if(!to)return toast('받을 서가를 적으세요','n');{const bad=shelfBad22(to);if(bad)return toast(bad,'w')}
  await snapTake('상자 옮기기 전');const g=bxItems(),t=now(),H=held37();let n=0,m=0,h=0,l67=0;/* v67 M7: 대장 철은 상자를 옮겨도 서가가 안 바뀌는데 알림에 안 나와 옮긴 줄 알기 쉬웠음 */ /* v38: 충돌·보류 철은 옮기지 않음 */
  H85=H;try{for(const k of nos){if(BADK.has(k))continue;const a=(g.get(k)||[]).slice().sort((x,y)=>ncmp(locOf(x),locOf(y))||byOrd136(x,y)),from=bxLoc(k,a,H),keep136=a.some(x=>isLed(x)||ordAt136(x,locOf(x))!=null);/* v136: 상자를 옮겨도 안의 순서가 그대로 */
    const b=M.boxes[k]||(M.boxes[k]={no:/^\d+$/.test(k)?+k:k,by:M.dev.name,dev:M.dev.id});
    b.loc=to;b.t=t;b.mv=[...(b.mv||[]),{f:from||'',to,t,by:M.dev.name}].slice(-20);m++;
    for(const x of a)if(isLed(x)){if(locOf(x)===to)continue;/* v68 M7: 점검한 대장 철은 상자와 함께 옮김(이동 기록에 '상자 N'으로 남음). 점검 안 한 철·보류 철은 그대로 두고 알림 */if(!mvOk67(x)||H.has(x.id)){l67++;continue}const f68=locOf(x);record34(x,'plan',f68,to,'상자 '+k,'',t);setMoved(x,true,'상자 '+k);markItem(x.id);n++}else if(x.shelf!==to&&H.has(x.id))h++;else if(!isLed(x)&&x.shelf!==to){if(x.to===to&&!x.mvd)record34(x,'cancel',locOf(x),x.to,'상자 '+k,'',t); /* v85: 계획의 받을 서가로 상자째 옮기면 보낼 곳=받을 곳인 계획이 남아 완료도 못 했음 → 계획을 끝냄 */push34(x,'box',x.shelf,to,'상자 '+k,{},t);if(keep136)setOrd136(x,to,newOrd136(),t);setF(x,'shelf',to,t);followMv37(x,to,t);markItem(x.id);n++}}}finally{H85=null} /* v85: 철마다 held37 다시 훑지 않게 */
  if(!M.shelves[to]||M.shelves[to].del)M.shelves[to]=shNew(to,t,Object.keys(M.shelves).length,M.shelves[to]);
  markMeta();BX.sel.clear();renderMove();toast(`상자 ${m}개를 ${to}${jo131(to,'으로','로')} 옮겼습니다${n?` · 철 ${n}건의 서가가 바뀜`:''}${h?` · 확인이 필요한 철 ${h}건은 그대로`:''}${l67?` · 점검 안 했거나 확인이 필요한 대장 철 ${l67}건은 그대로입니다`:''}`,h||l67?'w':'');return {m,n}}
/* 상자 위치만 정함 (안의 철 서가는 그대로) — 위치 다른 철을 상자 쪽에 맞추려면 [철 서가 맞추기] */
function bxFit(k){const g=bxItems(),H=held37();const a=g.get(k)||[];const loc=bxLoc(k,a,H);if(!loc)return 0;const t=now();let n=0;
  if(!M.boxes[k]||!M.boxes[k].loc){const b=M.boxes[k]||(M.boxes[k]={no:/^\d+$/.test(k)?+k:k,by:M.dev.name,dev:M.dev.id});b.loc=loc;b.t=t;markMeta()}
  /* v38: 서가 이동으로 옮김을 마친 철과 충돌·보류 철은 상자 쪽 옛 위치로 되돌리지 않음 */
  carryOrd136(a.filter(x=>!isLed(x)&&x.shelf!==loc&&bxStay(x,H)).sort(byOrd136),loc,t);
  for(const x of a)if(!isLed(x)&&x.shelf!==loc&&bxStay(x,H)){push34(x,'fit',x.shelf,loc,'상자 '+k,{},t);setF(x,'shelf',loc,t);followMv37(x,loc,t);markItem(x.id);n++}return n}
function bxRender(){const box=$('#mvBody');if(!box||!M)return;const kind='보존상자';
  const all=bxList();const q=BX.q.trim();const L=all.filter(b=>!q||b.loc===q||b.loc.startsWith(q)||b.k===q);const show=L.slice(0,300);
  for(const k of [...BX.sel])if(!all.some(b=>b.k===k))BX.sel.delete(k);
  const offN=all.filter(b=>b.off).length;
  const html=`<div class="pan" id="bxPan"><h3 style="margin-top:0">상자 단위로 옮기기 <span class="sm mut">${kind} ${all.length.toLocaleString()}개${offN?` · <b class="warnmsg">위치 다른 철이 있는 상자 ${offN}개</b>`:''}</span></h3>
   <p class="xs mut" style="margin:0 0 6px">상자를 옮기면 그 안 철의 서가가 함께 바뀝니다${isLedSurvey()?' (점검한 대장 철은 이동 기록을 남기며 함께 옮깁니다. 대장에 적힌 서가는 그대로 두고, 점검 안 한 철은 옮기지 않습니다)':''}. 옮기기 전에 복구 지점을 남깁니다. 위치를 정한 적 없는 상자는 안의 철이 가장 많은 서가로 봅니다.</p>
   ${all.length?`<div class="row" style="align-items:flex-end;gap:8px;flex-wrap:wrap"><label class="fld"><span>서가·상자로 거르기</span><input id="bxQ" value="${esc(BX.q)}" placeholder="예: 01-02 또는 01"></label>
    <label class="fld"><span>받을 서가</span><input id="bxTo" placeholder="예: 05-01" value="${esc(BX.to||'')}"></label><button class="btn p" id="bxGo">고른 상자 옮기기 (${BX.sel.size})</button></div>
   <div class="scroll" style="max-height:340px;margin-top:8px"><table class="t"><thead><tr><th><input type="checkbox" id="bxAll" style="width:auto;min-height:0" aria-label="보이는 상자 전부"></th><th>상자</th><th>지금 위치</th><th>철</th><th>위치 다른 철</th><th>최근 이동</th><th></th></tr></thead><tbody>
   ${show.map(b=>`<tr data-bx="${esc(b.k)}"><td><input type="checkbox" data-bc="${esc(b.k)}" ${BX.sel.has(b.k)?'checked':''} style="width:auto;min-height:0"></td><td><b>${esc(b.k)}</b></td><td>${esc(b.loc||'—')}${b.loc&&!b.set?' <span class="xs mut">(추정)</span>':''}</td><td>${b.n}</td><td>${b.off?`<b class="warnmsg">${b.off}</b>`:''}</td><td class="xs">${b.mv?`${esc(b.mv.f||'—')} → ${esc(b.mv.to)} · ${fmtT(b.mv.t).slice(5,16)} ${esc(b.mv.by||'')}`:''}</td><td>${b.off?`<button type="button" class="btn s" data-bfit="${esc(b.k)}">철 서가를 ${esc(b.loc)}로 맞추기</button>`:''}</td></tr>`).join('')}
   </tbody></table>${L.length>show.length?`<p class="xs mut">처음 ${show.length}개만 보입니다. 서가로 거르세요.</p>`:''}</div>`:`<p class="sm mut" style="margin:0">아직 상자가 없습니다. [입력]의 ‘상자 담기’나 [목록 정리]의 상자 자동 배정으로 만듭니다.</p>`}
  </div>`;const old=$('#bxPan');if(old)old.outerHTML=html;else box.insertAdjacentHTML('beforeend',html);
  if(!all.length)return;
  /* v39: 거르기 한 글자마다 이동 화면 전체를 다시 그려 계획 ①·② 입력이 사라지고 한글 조합이 끊겼음 → 상자 칸만 다시 그림, 조합 중에는 기다림 */
  const q39=e=>{if(e&&e.isComposing)return;BX.q=$('#bxQ').value;const pos=$('#bxQ').selectionStart;bxRender();const el=$('#bxQ');if(el){el.focus();el.setSelectionRange(pos,pos)}};
  $('#bxQ').oninput=q39;$('#bxQ').addEventListener('compositionend',()=>q39());
  $$('#bxPan [data-bc]').forEach(c=>c.onchange=()=>{c.checked?BX.sel.add(c.dataset.bc):BX.sel.delete(c.dataset.bc);$('#bxGo').textContent=`고른 상자 옮기기 (${BX.sel.size})`});
  $('#bxTo').oninput=e=>BX.to=e.target.value;
  $('#bxAll').onchange=()=>{show.forEach(b=>$('#bxAll').checked?BX.sel.add(b.k):BX.sel.delete(b.k));bxRender()};
  /* v39: 확인 없이 옮겼고, 거르기로 안 보이는 고른 상자까지 옮겼음 → 상자·철 수·안 보이는 상자 수를 묻고 옮김 */
  $('#bxGo').onclick=async()=>{const L=[...BX.sel],to=BX.to=$('#bxTo').value=shelfFix32($('#bxTo').value);/* v114: '1-2'가 01-02로 맞춰지지 않고 새 서가가 됐음 */if(!L.length||!to||shelfBad22(to))return bxMove(L,to);
    const hid=L.filter(k=>!show.some(b=>b.k===k)).length,n=L.reduce((m,k)=>m+((all.find(b=>b.k===k)||{a:[]}).a.filter(x=>!isLed(x)&&x.shelf!==to).length),0);
    if(!await modal(`<h3>상자 ${L.length}개를 ${esc(to)}${jo131(to,'으로','로')} 옮길까요?</h3><p class="sm">${n?`안의 철 ${n}건의 서가가 바뀝니다`:'상자 위치만 바뀝니다'}${hid?` · <b class="warnmsg">거르기로 안 보이는 상자 ${hid}개 포함</b>`:''}. 옮기기 전에 복구 지점을 남깁니다.</p>`,[{label:'취소',v:null,cls:'p'},{label:'옮기기',v:1}]))return;
    bxMove(L,to)};
  $$('#bxPan [data-bfit]').forEach(b=>b.onclick=async()=>{if(ro65())return;await snapTake('상자 위치 맞추기 전');const n=bxFit(b.dataset.bfit);renderMove();toast(n?`상자 ${b.dataset.bfit}: 철 ${n}건의 서가를 맞췄습니다`:`상자 ${b.dataset.bfit}: 맞출 철이 없습니다 (옮김을 마친 철·확인이 필요한 철은 건너뜀)`,n?'':'w')})}
