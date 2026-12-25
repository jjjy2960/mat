/* ===================== 목록 정리 ===================== */
const TD={filter:'all',q:'',sort:'shelf',page:0,sel:new Set(),per:100,cur:null};
const FILTERS=[['all','전체'],['need','제목·연도 빠짐'],['year','연도 이상'],['tyear','제목 연도와 다름'],['ret','보존기간 안 적음'],['retdiff','기준표와 다름'],['dup','중복 후보'],['volgap','권호 빈틈'],['boxmix','상자 섞임'],['boxloc','상자 위치 다름'],['nobox','상자 없음'],['names','이름 정리'],['pii','개인정보 모양'],['-'],['unok','미확정'],['rvq','검토 대기'],['rvback','되돌린 철'],['okchg','확정 뒤 바뀜'],['ok','확정'],['conf','번호 겹침'],['fconf','두 사람이 다르게 적음'],['del','지운 철']];
/* v19: 같은 자료·같은 조건이면 정렬 결과를 기억(5만 철에서 탭 열 때마다 다시 정렬하던 65ms) */
function tdRows(){return memoV('td19:'+TD.filter+'\u0001'+TD.q+'\u0001'+TD.sort+(TD.dupW?'\u0001w':''),tdRows0)}/* v48: 약한 후보 펼침도 기억 열쇠에 */
function tdRows0(){const ck=checks();let L;
  if(TD.filter==='del')L=[...I.values()].filter(x=>x.del&&x.dev!=='LEDGER');
  else if(TD.filter==='conf'||TD.filter==='fconf')L=[];
  else if(TD.filter==='all')L=listItems();
  else if(TD.filter==='ok')L=listItems().filter(x=>x.ok);
  else if(TD.filter==='dup')L=listItems().filter(x=>{const f=ck.flags.get(x.id)||[];return f.includes('dup')||TD.dupW&&f.includes('dupw')});/* v48 G-7: 약한 후보는 펼쳤을 때만 */
  else L=listItems().filter(x=>(ck.flags.get(x.id)||[]).includes(TD.filter));
  const q=TD.q.trim().toLowerCase();
  if(q)L=L.filter(x=>(x.id+' '+x.title+' '+x.dept+' '+x.task+' '+x.shelf).toLowerCase().includes(q));
  const s=TD.sort;
  if(s.startsWith('p:')){const p=soPreset(s.slice(2));if(p&&TD.filter!=='dup'){L.sort(soCmp(p.keys));return L}}
  const so={shelf:(a,b)=>ncmp(a.shelf,b.shelf)||ordOf136(a)-ordOf136(b),id:(a,b)=>ncmp(a.id,b.id),serial:(a,b)=>(a.serial??1e9)-(b.serial??1e9)||ncmp(a.shelf,b.shelf)||ordOf136(a)-ordOf136(b),box:(a,b)=>ncmpE(a.box,b.box)/* v125: '~'가 숫자보다 앞이라 상자 없는 철이 먼저 나왔음 */||ncmp(a.shelf,b.shelf)||ordOf136(a)-ordOf136(b),title:(a,b)=>ncmp(a.title,b.title),...SORT_DT}[s]||((a,b)=>ncmp(a.shelf,b.shelf)||ordOf136(a)-ordOf136(b));
  if(TD.filter==='dup'){const order=new Map();ck.dupAll.forEach((g,i)=>g.items.forEach(x=>order.set(x.id,i)));L.sort((a,b)=>(order.get(a.id)-order.get(b.id))||so(a,b))}
  else L.sort(so);
  return L}
function renderTidy(){if(!M)return;const ck=checks();const L=listItems();
  /* v19: 검사 항목별 개수를 한 번에 셈(예전엔 항목마다 전체를 다시 훑음) */
  const C=memoV7obj('tdCnt19',()=>{const c=new Map();let ok=0,del=0;for(const x of L){if(x.ok)ok++;for(const f of ck.flags.get(x.id)||[])c.set(f,(c.get(f)||0)+1)}for(const x of I.values())if(x.del&&x.dev!=='LEDGER')del++;c.set('ok',ok);c.set('del',del);return c});
  const cnt=k=>k==='all'?L.length:k==='conf'?M.conflicts.length:k==='fconf'?(M.fconf||[]).length:k==='names'?nmAll().length:C.get(k)||0;
  /* 0인 검사 항목은 ‘0인 항목 n개’ 한 줄로 접음 (전체·미확정·확정은 늘 보임) */
  const ALWAYS=['all','unok','ok'];let hid=0;
  const btn=(k,n,c)=>{const iss=['boxloc','rvback','need','year','tyear','dup','okchg','conf','fconf','boxmix','retdiff','volgap','names','pii'].includes(k);
    return `<button data-f="${k}" aria-pressed="${TD.filter===k}" class="${iss&&c?'hot':''}${!c&&k!=='all'&&TD.filter!==k?' zero':''}"><span>${n}</span><b class="${iss&&c?'w':''}">${c.toLocaleString()}</b></button>`};
  const parts=[],zero=[];
  const flush0=()=>{if(zero.length){parts.push(`<div class="zfold${TD.zero?'':' hide'}">${zero.join('')}</div>`);zero.length=0}};
  for(const [k,n] of FILTERS){if(k==='-'){flush0();parts.push('<hr>');continue}
    const c=cnt(k);const b=btn(k,n,c);if(!c&&!ALWAYS.includes(k)&&TD.filter!==k){zero.push(b);hid++}else parts.push(b)}
  flush0();
  if(hid)parts.push(`<button type="button" class="zbtn" id="tdZero" aria-expanded="${!!TD.zero}">${TD.zero?'▴ 0인 항목 접기':`▾ 문제 없는 검사·0인 항목 ${hid}개`}</button>`);
  $('#tdFilters').innerHTML=parts.join('');
  $$('#tdFilters button[data-f]').forEach(b=>b.onclick=()=>{TD.filter=b.dataset.f;TD.page=0;TD.sel.clear();tdTop137()});
  if($('#tdZero'))$('#tdZero').onclick=()=>{TD.zero=!TD.zero;renderTidy()};
  soFillSelect($('#tdSort'));if(TD.sort.startsWith('p:')&&!soPreset(TD.sort.slice(2)))TD.sort='shelf';
  $('#tdSearch').value=TD.q;$('#tdSort').value=TD.sort;
  const help={boxloc:'같은 상자에 든 철인데 서가가 상자 위치와 다릅니다. 철의 서가나 상자 번호를 고치거나, [서가 이동]의 상자 단위로 옮기기에서 ‘철 서가를 …로 맞추기’를 누르세요.',rvq:'아직 확정하지 않은 철을 한 장씩 봅니다. <kbd>1</kbd> 확정 · <kbd>2</kbd> 되돌림(사유 고르기) · <kbd>3</kbd> 고치기 · <kbd>→</kbd> 건너뛰기. 표본 검수에서 넘긴 ‘검토 중’ 철이 먼저 나옵니다.',rvback:'검토자가 사유를 적어 되돌린 철입니다. 눌러서 고치고 저장하면 다시 검토 대기로 갑니다.',names:'띄어쓰기·끝말(과·팀)·글자 하나가 달라 따로 세어지는 부서명·단위과제입니다. 묶음마다 표준 이름을 고르고 합치면, 다음 입력부터 그 이름으로 자동으로 바뀝니다.',tyear:'제목 앞의 연도(예: 2012. ○○○)가 생산연도와 2년 이상 다릅니다 (귀속·학년도 같은 1년 차이는 올리지 않음). 실물을 보고 틀린 쪽을 고치세요.',need:'제목이나 연도가 빈 철입니다. 줄을 눌러 채우세요. 실물을 다시 봐야 하면 비고에 ‘재확인 필요’.',ret:'보존기간이 비었거나 ‘모름’인 철입니다. 같은 단위과제끼리 골라 아래 [적용]으로 한 번에 정할 수 있습니다.',retdiff:'단위과제 기준표의 보존기간과 다른 철입니다. 기록물 성격상 맞는지 확인하세요.',dup:'제목·종료연도·부서가 같은 철입니다(띄어쓰기·기호 무시). 묶음마다 판단하세요.',volgap:'권호에 빠진 권이 있습니다 (예: 1/3, 3/3만 있음). 제목·연도·부서가 같은 철끼리 보므로, 권마다 연도가 다르면 다 있어도 나올 수 있습니다. 실물을 다시 확인하세요.',boxmix:'한 상자에 종료연도·보존기간·단위과제가 다른 철이 있습니다. 담기 기준: 생산연도(종료연도)별·보존기간별, 단위과제별.',okchg:'확정한 뒤 내용이 바뀐 철입니다. 열어서 확인하고 [저장]을 누르면 다시 확정됩니다.',conf:'같은 임시번호를 두 기기가 서로 다른 철에 썼습니다. 라벨이 두 번 찍혔거나 번호를 잘못 친 경우입니다.',nobox:'아직 상자에 안 담긴 철입니다. [상자 자동 배정]으로 담기 계획을 만들 수 있습니다.'}[TD.filter];
  renderBulk();/* v137: 이름 정리·겹침 화면에서도 'N철 선택'이 남았음 */
  $('#tdHelp').innerHTML=help?`<div class="note" style="margin-bottom:8px">${help}</div>`:'';
  if(TD.filter==='rvq'){$('#tdHelp').innerHTML+=rvCard();rvWire()}
  if(TD.filter==='conf'){renderConflicts();return}
  if(TD.filter==='fconf'){renderFconf();return}
  if(TD.filter==='names'){renderNames();return}
  const R=tdRows();const pages=Math.max(1,Math.ceil(R.length/TD.per));TD.page=Math.min(TD.page,pages-1);
  const P=R.slice(TD.page*TD.per,(TD.page+1)*TD.per);
  $('#tdCount').textContent=`${R.length.toLocaleString()}철`;
  const tp=TD.sort.startsWith('p:')&&TD.filter!=='dup'?soPreset(TD.sort.slice(2)):null;
  const gk=TD.filter==='dup'?null:TDG45[TD.sort]||(tp&&tp.keys[0]&&SK[tp.keys[0].k]?[tp.keys[0].k]:null);const gv=x=>gk.map(k=>skLabel(k,x)||`(${k==='dept'?'부서':SK[k][0]} 없음)`).join(' · ');const gCnt=new Map();if(gk)for(const x of R){const k=gv(x);gCnt.set(k,(gCnt.get(k)||0)+1)}let prevK=null;
  let prevG=null;const gOf=new Map();if(TD.filter==='dup')ck.dupAll.forEach((g,i)=>g.items.forEach(x=>gOf.set(x.id,i)));
  $('#tdWrap').innerHTML=`<table class="t"><thead><tr><th><input type="checkbox" id="tdAll" style="width:auto;min-height:0" aria-label="이 쪽 전부 선택" ${P.length&&P.every(x=>TD.sel.has(x.id))?'checked':''}></th><th>번호</th><th>서가</th><th>기록물철 제목</th><th>시작</th><th>종료</th><th>생산부서</th><th>단위과제</th><th>보존</th><th>상자</th><th>일련</th><th>확정</th><th>검사</th></tr></thead><tbody>${P.map(x=>{let gcls='',gh='';if(TD.filter==='dup'){const g=gOf.get(x.id);if(g!==prevG){gcls=' dupgrp';prevG=g}}
    if(gk){const k=gv(x);if(k!==prevK){prevK=k;gh=`<tr class="grph"><td colspan="13">${esc(k)} <span class="mut">· ${gCnt.get(k).toLocaleString()}철</span></td></tr>`}}
    return gh+`<tr data-id="${esc(x.id)}" class="${TD.sel.has(x.id)?'sel':''}${x.del?' del':''}${TD.cur===x.id?' cur':''}${gcls}"><td class="ck32"><input type="checkbox" data-c="${esc(x.id)}" aria-label="${esc(x.id)} 고르기" ${TD.sel.has(x.id)?'checked':''} style="width:auto;min-height:0"></td><td class="nw"><span class="idt">${esc(x.id)}</span></td><td class="nw">${esc(x.shelf)}</td><td>${esc(titleV(x))||'<span class="mut">(제목 없음)</span>'}${x.note?`<div class="xs mut">${esc(x.note)}</div>`:''}</td><td class="n">${esc(x.y1??'')}</td><td class="n">${esc(x.y2??'')}</td><td>${esc(x.dept)}</td><td>${esc(x.task)}</td><td>${esc(retL(x.ret))}</td><td class="n">${esc(x.box??'')}</td><td class="n">${esc(x.serial??'')}</td><td>${x.ok?'<span class="flag o">확정</span>':''}</td><td>${flagHtml(x.id,['unok','rvq','nobox'])}</td></tr>`}).join('')}</tbody></table>`;
  tidy13();if(!P.length)$('#tdWrap').innerHTML+=emptyArt('해당하는 철이 없습니다','찾는 말이나 왼쪽 거르기를 바꿔 보세요.');
  const weak137=TD.filter==='dup'?ck.dupWeak.filter(g=>g.items.some(x=>!isLed(x))).length:0;/* v137: 대장 철끼리만 겹친 묶음은 표에 안 나오는데 단추 숫자에는 들어갔음 */
  if(weak137){$('#tdWrap').insertAdjacentHTML('beforeend',`<div class="row sm" style="margin:10px 0"><button class="btn s" id="dupW48" aria-expanded="${!!TD.dupW}">${TD.dupW?'약한 후보 접기':'약한 후보 '+weak137.toLocaleString()+'묶음 보기'}</button><span class="xs mut">제목·종료연도·부서는 같지만 시작연도가 달라 해마다 이어 만든 철일 가능성이 큰 묶음</span></div>`);$('#dupW48').onclick=()=>{TD.dupW=!TD.dupW;TD.page=0;renderTidy()}}
  $('#tdPager').innerHTML=pages>1?`<button class="btn s" id="pgP" ${TD.page?'':'disabled'}>앞</button><span>${TD.page+1} / ${pages} 쪽</span><button class="btn s" id="pgN" ${TD.page<pages-1?'':'disabled'}>다음</button>`:'';
  if($('#pgP')){$('#pgP').onclick=()=>{TD.page--;tdTop137()};$('#pgN').onclick=()=>{TD.page++;tdTop137()}}
  $$('#tdWrap tbody tr[data-id]').forEach(r=>r.onclick=async e=>{if(e.target.closest('button,input[type=checkbox]'))return;const ck=e.target.closest('td.ck32');if(ck){const c=ck.querySelector('input');c.checked=!c.checked;c.dispatchEvent(new Event('change'));return}if(!await drawerLeave22())return;TD.kc=r.dataset.id;openDrawer(r.dataset.id)});kcPaint();
  $$('#tdWrap [data-c]').forEach(c=>c.onchange=()=>{c.checked?TD.sel.add(c.dataset.c):TD.sel.delete(c.dataset.c);renderBulk();c.closest('tr').classList.toggle('sel',c.checked);$('#tdAll').checked=P.every(x=>TD.sel.has(x.id))/* v137: 한 줄을 풀어도 맨 위 네모가 켜져 있었음 */});
  /* v94: 다시 그릴 때 맨 위 네모가 늘 빈 칸이라 두 번째 누름이 '전부 풀기'가 안 되던 것 → 이 쪽이 모두 골라져 있으면 체크해 그림(위 checked). 또 맨 위 [전부 선택]은 작은 네모만 눌려 태블릿에서 빗나감 → 칸 전체를 누르면 바뀌게(줄 칸과 같게) */
  {const th=$('#tdAll').closest('th');th.classList.add('ck32');th.onclick=e=>{if(e.target.closest('input'))return;const c=$('#tdAll');c.checked=!c.checked;c.dispatchEvent(new Event('change'))}}
  $('#tdAll').onchange=()=>{P.forEach(x=>$('#tdAll').checked?TD.sel.add(x.id):TD.sel.delete(x.id));renderTidy()};
  if(TD.filter==='dup'&&P.length)addDupActions(P,gOf);
  renderBulk()}
/* v39: 남길 철 = 확정된 철 → 채운 칸(보존기간·부서·단위과제)이 많은 철 → 먼저 입력한 철 (예전엔 먼저 입력한 철만 봄) */
function dupKeep39(own){const fill=y=>(y.ret&&y.ret!=='모름'?1:0)+(y.dept?1:0)+(y.task?1:0);return own.slice().sort((a,b)=>(!!b.ok-!!a.ok)||(fill(b)-fill(a))||(a.at-b.at))[0]}
function addDupActions(P,gOf){const ck=checks();const seen=new Set();
  for(const x of P){const g=gOf.get(x.id);if(seen.has(g))continue;seen.add(g);const grp=ck.dupAll[g];
    const tr=$(`#tdWrap tr[data-id="${CSS.escape(x.id)}"]`);if(!tr)continue;const own=grp.items.filter(y=>!isLed(y)),led=grp.items.filter(isLed);
    const row=document.createElement('tr');row.innerHTML=`<td colspan="13" style="background:#fff7f2"><div class="row sm"><b>묶음 ${g+1}: ${grp.items.length}철</b>${grp.weak?`<span class="xs mut">약한 후보 · 시작연도 ${esc(grp.ys.join('·'))}</span>`:''}${led.length?`<span class="xs mut">대장 철 ${led.length}개(연번 ${esc(led.map(y=>y.lsn??'').join(', '))})와 제목·연도가 같음. 대장 철은 여기서 바꾸지 않습니다</span>`:''}${own.length>1?`<button class="btn s" data-g="keep">같은 철: ${esc(dupKeep39(own).id)}만 남기고 지우기</button><button class="btn s" data-g="vol">다른 권: 1/${own.length}~${own.length}/${own.length} 붙이기</button>`:''}<button class="btn s" data-g="ign">서로 다른 철 (표시 안 함)</button></div></td>`;
    tr.before(row);row.onclick=e=>e.stopPropagation();
    $$('button',row).forEach(b=>b.onclick=async()=>{const items=own.slice().sort((a,b)=>ncmp(a.shelf,b.shelf)||ordOf136(a)-ordOf136(b));
      /* v137: 검색으로 안 보이거나 다른 쪽에 있는 철도 묶음이면 함께 바뀌는데 알리지 않았음 */
      const hid137=(L=>L.length?`\n이 중 ${L.length}철(${L.slice(0,3).map(y=>y.id).join(', ')}${L.length>3?' …':''})은 지금 화면에 안 보입니다`:'')(items.filter(y=>!P.includes(y)&&!(b.dataset.g==='keep'&&y===dupKeep39(own))));
      /* v39: 지우기·권호 덮어쓰기 전에 한 번 묻고, [일괄 실행 취소]에 나오게 묶음 (예전엔 확인 없이 바로 실행) */
      if(b.dataset.g==='keep'){const k=dupKeep39(own);if(!await ask61(`${k.id}(${titleV(k)||'제목 없음'})만 남기고 ${items.length-1}철을 지웁니다${hid137}\n‘지운 철’에서 되살릴 수 있고 [작업 도구] → [이력 조회·복원]에서도 되돌릴 수 있습니다`,{ok:'지우기',danger:true}))return;
        const t=now();startGroup('중복 정리');try{for(const y of items)if(y!==k){setF(y,'del',true,t);setF(y,'note',(y.note?y.note+', ':'')+`${k.id}과 같은 철`,t);markItem(y.id)}}finally{endGroup()}toast(`${k.id}만 남겼습니다. 지운 철의 라벨은 실물에서 떼세요`)}
      if(b.dataset.g==='vol'){const had=items.filter(y=>y.vol);if((had.length||hid137)&&!await ask61(`권호 ${items.length}철을 새로 붙입니다${hid137}${had.length?`\n이미 적힌 권호 ${had.length}개(${had.slice(0,3).map(y=>y.vol).join(', ')}${had.length>3?' …':''})를 덮어씁니다`:''}`,{ok:'붙이기'}))return;
        const t=now();startGroup('권호 붙이기');try{items.forEach((y,i)=>{setF(y,'vol',`${i+1}/${items.length}`,t);markItem(y.id)})}finally{endGroup()}toast('권호를 붙였습니다')}
      const t=now();
      if(b.dataset.g==='ign'){M.dupIgnore[grp.gk]=t;markMeta();ver++;toast('이 묶음은 중복 후보에서 뺐습니다')}
      renderTidy()})}}
function renderBulk(){/* v137: 지우거나 되살려 목록에서 없어진 철이 'N철 선택'에 남았음 */for(const id of TD.sel){const x=I.get(id);if(!x||!!x.del!==(TD.filter==='del'))TD.sel.delete(id)}const n=TD.sel.size;{const s=$('#bkField'),cur=s.value;const base=[['dept','생산부서'],['task','단위과제'],['ret','보존기간'],['box','상자번호'],['shelf','서가'],['opinion','처리과 의견'],['form','형태']];s.innerHTML=base.map(([k,l])=>`<option value="${k}">${esc(k==='dept'||k==='task'||k==='form'?fLab(k,l):l)}</option>`).join('')+xCols(true).map(c=>`<option value="x:${esc(c.key)}">${esc(c.nice)}</option>`).join('');if([...s.options].some(o=>o.value===cur))s.value=cur}const y146=$('#tdWrap').getBoundingClientRect().top;$('#tdBulk').classList.toggle('hide',!n);if(phone32())scrollBy(0,$('#tdWrap').getBoundingClientRect().top-y146);/* v146: 휴대폰은 막대가 표 위에 있어, 나타나는 만큼 화면을 내려 누른 줄이 손가락 밑에 남게 함 */$('#tdSelHint').classList.toggle('hide',['conf','fconf','names'].includes(TD.filter));$('#bkN').textContent=`${n}철 선택`}
/* v137: 쪽을 넘기거나 찾기·정렬·거르기를 바꿔도 표가 내려간 자리에 머물러 새 쪽의 앞 줄을 지나쳤음 */
function tdTop137(){renderTidy();$('#tdWrap').scrollTop=0}
$('#tdSearch').oninput=()=>{TD.q=$('#tdSearch').value;TD.page=0;tdTop137()};
$('#tdSort').onchange=()=>{TD.sort=$('#tdSort').value;tdTop137()};
$('#bkNone').onclick=()=>{TD.sel.clear();renderTidy()};
/* v88: 검색으로 숨은 철도 고른 채로 남아 함께 바뀌었음 → 알리고 보이는 철만. v113: 지우기·확정·확정 풀기에도 (전에는 1줄만 보여도 고른 14철이 모두 지워졌음) */
/* v142: 한꺼번에 고쳐 거르기에서 빠진 철이 화면에 없는데 'N철 선택'에 남았음 */
function selSeen142(){const v=new Set(tdRows().map(x=>x.id));for(const id of TD.sel)if(!v.has(id))TD.sel.delete(id)}
async function shown113(act){const vis=new Set(tdRows().map(x=>x.id)),hid=[...TD.sel].filter(id=>!vis.has(id)),n=TD.sel.size-hid.length;if(!hid.length)return true;
  if(!n){toast(`고른 ${hid.length}철이 왼쪽 거르기나 검색 때문에 화면에 하나도 안 보입니다. 보이는 철을 다시 고르세요`,'w');return false}
  if(!await ask61(`고른 ${TD.sel.size}철 중 ${hid.length}철은 왼쪽 거르기나 검색 때문에 화면에 안 보입니다.\n안 보이는 철은 빼고 보이는 ${n}철만 ${act}${jo131(act,'을','를')} 합니다.`,{ok:'보이는 철만 '+act}))return false;for(const id of hid)TD.sel.delete(id);return true}
$('#bkApply').onclick=async()=>{
  if(!await shown113('바꾸기'))return;
  snapTake('일괄 바꾸기 전');const f=$('#bkField').value;let v=$('#bkVal').value.trim();
  if(f.startsWith('x:')){const key=f.slice(2),t=now();let n=0;for(const id of TD.sel){const it=I.get(id);if(!it)continue;const x={...(it.x||{})};if(v)x[key]=v;else delete x[key];if(setF(it,'x',x,t)){rvFixed(it,t+1);markItem(id);n++}}toast(`${n}철을 바꿨습니다`);return renderTidy()}
  if(f==='ret'){v=normRet(v);if(v===null)return toast('보존기간: 1·3·5·10·30·준영구·영구·모름','w')}
  if(f==='box')v=v===''?null:(/^\d+$/.test(v)?+v:v);
  if(f==='shelf'&&!v)return toast('서가 번호를 적으세요','n');
  if(f==='shelf'){v=shelfFix32(v);const bad53=shelfBad22(v);if(bad53)return toast(bad53,'w')}  /* v53: 일괄 바꾸기의 서가는 번호 규칙을 안 봐서 범위('01-01~01-05')·한글만·'<…>'도 서가로 들어갔음 */
  const t=now();let n=0,r137=0,b137=0;
  /* v137: 정해 둔 서가 안 순서를 두고 옮겨, 입력한 순서로 흩어졌음(v136의 [고른 철 옮기기]와 같게) */
  if(f==='shelf')carryOrd136([...TD.sel].map(id=>I.get(id)).filter(x=>x&&!x.del&&x.shelf!==v).sort((a,b)=>ncmp(a.shelf,b.shelf)||byOrd136(a,b)),v,t);
  /* v137: 되돌린 철을 막대로 고쳐도 검토 대기로 안 돌아갔음 → rvFixed */
  for(const id of TD.sel){const it=I.get(id);if(it&&setF(it,f,v,t)){if(f==='shelf')followMv37(it,v,t);if(rvFixed(it,t+1))b137++;markItem(id);n++}}
  if(f==='task'&&v){/* v37: 같은 이름의 단위과제가 여러 부서에 있으면 그 철 부서의 보존기간 (첫 부서 것을 모두에 넣던 문제) */
    const by137=n=>M.codes.tasks.filter(x=>x.name===n),a137=by137(tNow58(v)),tk=a137.length?a137:by137(v)/* 합치기 전 이름만 기준표에 있을 때 */,one=new Set(tk.map(x=>x.ret)).size===1?tk[0]:null;
    for(const id of TD.sel){const it=I.get(id);if(!it||it.ret&&it.ret!=='모름')continue;const d=dNow58(it.dept),k=tk.find(x=>x.dept&&x.dept===d/* v135: 통합 전 이름이면 보존기간을 못 채우거나 다른 부서 것을 넣었음 */)||tk.find(x=>x.dept&&dNow58(x.dept)===d)||tk.find(x=>!x.dept)||one;if(k?.ret&&k.ret!=='모름'&&setF(it,'ret',k.ret,t)){rvFixed(it,t+1);markItem(id);r137++}}}
  toast(`${n}철을 바꿨습니다${r137?` · 보존기간 ${r137}철을 기준표로 채움`:''}${b137?` · 되돌린 ${b137}철은 검토 대기로 갔습니다`:''}`);selSeen142();renderTidy()};
$('#bkVal').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#bkApply').click()}});
$('#bkOk').onclick=async()=>{if(!await shown113('확정'))return;snapTake('한꺼번에 확정 전');const t=now();let n=0,skip=0,was=0;const ck=checks();for(const id of TD.sel){const it=I.get(id);if(!it||it.del)continue;const f=ck.flags.get(id)||[];if(f.includes('need')||f.includes('year')){skip++;continue}if(it.ok&&!okChanged(it)&&!it.rv){was++;continue}/* v137: 이미 확정한 철까지 다시 적어, 손대지 않은 서가의 승인이 재검토로 풀렸음 */setOk(it,true,t);markItem(id);n++}toast(`${n}철 확정${was?` · 이미 확정된 ${was}철은 그대로`:''}${skip?` · 제목·연도가 빠졌거나 이상한 ${skip}철은 건너뜀`:''}`);selSeen142();renderTidy()};
/* v48: 제목 찾아 바꾸기 — 같은 제목을 여러 모양으로 적은 것(예: '예산 서류'·'예산서류')을 고치려면 한 철씩 열거나 엑셀로 나가야 했음.
   고른 철 또는 조사 전체(대장 철 제외)에서 글자를 바꾸고, 미리 몇 철이 바뀌는지 보여 준 뒤 확인 한 번. [일괄 실행 취소]로 되돌림. 결과가 빈 제목이 되는 철은 건너뜀 */
/* v65: 제목만 바꿀 수 있었음 → 생산부서·단위과제·비고도. 줄을 고르지 않아도 [일괄 작업]에서 열림 */
const REP65=['title','dept','task','note'];
function rep48(L,a,b,f='title'){const out=[];if(!a||!REP65.includes(f))return out;for(const x of L){const t=String(x[f]||'');if(!t.includes(a))continue;const nt=t.split(a).join(b).replace(/\s+/g,' ').trim();if(nt!==t&&(nt||f!=='title'))out.push([x,nt])}return out}
$('#bkRep').onclick=async()=>{if(READONLY)return;
 const own=x=>x&&!x.del&&!x.ledOf&&!isLed(x),vis=new Set(tdRows().map(x=>x.id)),sel=[...TD.sel].filter(id=>vis.has(id))/* v113: 검색으로 숨은 철은 빼고 */.map(id=>I.get(id)).filter(own);
 const p=modal(`<h3>찾아 바꾸기</h3><label class="fld">바꿀 칸<select id="rpF">${REP65.map(f=>`<option value="${f}">${FNAME[f]}</option>`).join('')}</select></label><label class="fld">찾을 말<input id="rpA" autocomplete="off"></label><label class="fld">바꿀 말 <span class="xs mut">(비우면 찾은 말을 지움)</span><input id="rpB" autocomplete="off"></label>
  <div class="row sm" style="gap:14px"><label><input type="radio" name="rpS" value="sel" ${sel.length?'checked':''} ${sel.length?'':'disabled'} style="width:auto;min-height:0"> 고른 철 ${sel.length.toLocaleString()}철</label><label><input type="radio" name="rpS" value="all" ${TD.sel.size?'':'checked'/* v137: 고른 철이 모두 안 보이면 말없이 '조사 전체'로 잡혔음 */} style="width:auto;min-height:0"> 조사 전체 (대장 철 제외)</label></div>${TD.sel.size&&!sel.length?'<p class="sm">고른 철 중 여기서 바꿀 수 있는 철이 없습니다(화면에 안 보이는 철·지운 철·권별 철은 빠짐). 바꿀 범위를 고르세요.</p>':''}
  <p class="sm" id="rpPrev" aria-live="polite">찾을 말을 적으면 바뀔 철 수와 예시가 나옵니다.</p>`,[{label:'취소',v:null},{label:'바꾸기',v:1,cls:'p'}]);
 const scope=()=>document.querySelector('input[name=rpS]:checked')?.value==='all'?listItems().filter(own):sel;
 const fld=()=>$('#rpF')?.value||'title';
 const prev=()=>{const a=$('#rpA').value,b=$('#rpB').value,f=fld(),R=rep48(scope(),a,b,f);$('#rpPrev').innerHTML=!a?'찾을 말을 적으면 바뀔 철 수와 예시가 나옵니다.':R.length?`<b>${R.length.toLocaleString()}철</b>이 바뀝니다.<br>`+R.slice(0,5).map(([x,nt])=>`${esc(x.id)} · ${esc(String(x[f]??''))} → <b>${esc(nt)||'(빈칸)'}</b>`).join('<br>')+(R.length>5?'<br>…':''):$('[name=rpS]:checked')?'바뀔 철이 없습니다.':'바꿀 범위를 고르세요.'};
 $('#rpA').oninput=prev;$('#rpB').oninput=prev;$('#rpF').onchange=prev;$$('input[name=rpS]').forEach(r=>r.onchange=prev);setTimeout(()=>$('#rpA')?.focus(),50);
 if(!await p)return;
 const a=$('#rpA')?.value??'',b=$('#rpB')?.value??'',f=fld(),fn=FNAME[f];const R=rep48(scope(),a,b,f);
 if(!R.length)return toast(a?'바뀔 철이 없습니다':'찾을 말을 적으세요','n');
 if(!await ask61(`${fn} ${R.length.toLocaleString()}철의 ‘${a}’${jo131(a,'을','를')} ‘${b}’${jo131(b,'으로','로')} 바꿉니다.\n바꾼 뒤 알림의 [되돌리기]나 [작업 도구] → [이력 조회·복원]에서 되돌릴 수 있습니다.`,{ok:'바꾸기'}))return;
 if(!await snapAsk115(fn+' 찾아 바꾸기 전'))return;const t=now();startGroup(fn+' 찾아 바꾸기 · '+a+' → '+b);const old65=[];
 try{for(const [x,nt] of R){const it=I.get(x.id);if(!it||it.del)continue;old65.push([it.id,it[f],nt]);if(setF(it,f,nt,t))rvFixed(it,t+1);markItem(it.id)}}finally{endGroup()}
 const op137=M.batches?.find(o=>o.id===fresh119?.id);renderTidy();toast(fn+' '+old65.length.toLocaleString()+'철을 바꿨습니다','',{label:'되돌리기',fn:()=>{const n=op137?UndoP.all(op137).length:0;/* v137: 값만 되돌려 확정한 철이 모두 '확정 뒤 바뀜'으로 남았음 → [일괄 작업 되돌리기]와 같은 길 */renderTidy();toast(n+'철을 되돌렸습니다'+(n<old65.length?' · 그 뒤 다시 고친 '+(old65.length-n)+'철은 두었습니다':''))}})};
$('#tdRep65').onclick=()=>{$('#tdBatch')?.removeAttribute('open');$('#bkRep').click()};
$('#bkUnok').onclick=async()=>{if(!await shown113('확정 풀기'))return;const t=now();for(const id of TD.sel){const it=I.get(id);if(it&&setF(it,'ok',false,t))markItem(id)}selSeen142();renderTidy()};
$('#bkDel').onclick=async()=>{if(!await shown113('지우기'))return;const v=await modal(`<h3>${TD.sel.size}철을 지웁니다</h3><p class="sm">‘지운 철’에서 되살릴 수 있습니다.</p>`,[{label:'취소',v:null,cls:'p'},{label:'지우기',v:1,cls:'w'}]);if(!v)return;const t=now();for(const id of TD.sel){const it=I.get(id);if(it&&setF(it,'del',true,t))markItem(id)}TD.sel.clear();renderTidy()};
/* 줄 고치기 서랍 */
function openDrawer(id){let it=I.get(id);if(!it)return;TD.cur=TD.kc=id;const d=$('#drawer');
  /* v137: 다음 철로 넘기면 표에는 앞 철이 칠해져 있었음 */
  $$('#tdWrap tr.cur').forEach(r=>r.classList.remove('cur'));$('#tdWrap tr[data-id="'+CSS.escape(id)+'"]')?.classList.add('cur');kcPaint();
  const R=tdRows();const i=R.findIndex(x=>x.id===id),vw=()=>[TD.filter,TD.q,TD.sort,TD.dupW].join('\t'),vw0=vw();
  d.innerHTML=`<div class="row" style="justify-content:space-between"><h3><span class="idt" style="font-size:17px">${esc(it.id)}</span> ${it.del?'<span class="flag">지운 철</span>':''}</h3><button class="btn s" id="dwX">닫기</button></div>
  <p class="xs mut">${esc(it.by)} · ${fmtT(it.at)} 입력 · 서가 ${esc(it.shelf)}</p>
  <div>${flagHtml(id)}</div>
  ${it.rv==='back'&&!it.ok?`<div class="note" style="margin-top:6px"><b>되돌림</b> · ${esc(it.rvWhy||'')} <span class="xs mut">${esc(it.rvBy||'')} ${it.rvAt?fmtT(it.rvAt).slice(5,16):''} · 고쳐 저장하면 다시 검토 대기로 갑니다</span></div>`:''}
  <div class="fg" style="margin-top:8px">
   <label class="fld"><span>${esc(fLab('title','기록물철 제목'))}</span><input id="dTitle" value="${esc(it.title)}"></label>
   <div class="fg3"><label class="fld"><span>시작 연도</span><input id="dY1" value="${esc(it.y1??'')}" inputmode="numeric"></label><label class="fld"><span>종료 연도</span><input id="dY2" value="${esc(it.y2??'')}" inputmode="numeric"></label><label class="fld"><span>권호</span><input id="dVol" value="${esc(it.vol)}"></label></div>
   <div class="fg2"><label class="fld"><span>${esc(fLab('dept','생산부서'))}</span><input id="dDept" value="${esc(it.dept)}"></label><label class="fld"><span>${esc(fLab('task','단위과제'))}</span><input id="dTask" value="${esc(it.task)}"></label></div>
   <div class="fg3"><label class="fld"><span>보존기간</span><input id="dRet" value="${esc(retL(it.ret))}"></label><label class="fld"><span>상자</span><input id="dBox" value="${esc(it.box??'')}" inputmode="numeric"></label><label class="fld"><span>서가</span><input id="dShelf" value="${esc(it.shelf)}"></label></div>
   <div class="fg2"><label class="fld"><span>등록여부</span><select id="dReg">${REG.map(r=>`<option ${it.reg===r?'selected':''}>${esc(r)}</option>`).join('')}</select></label><label class="fld"><span>등록번호</span><input id="dRegNo" value="${esc(it.regNo)}"></label></div>
   <div class="fg2"><label class="fld"><span>형태</span><select id="dForm">${[...new Set([...formList(),it.form].filter(Boolean))].map(r=>`<option ${it.form===r?'selected':''}>${esc(r)}</option>`).join('')}</select></label><label class="fld"><span>일련번호</span><input id="dSerial" value="${esc(it.serial??'')}" inputmode="numeric"></label></div>
   <label class="fld"><span>상태</span><input id="dCond" value="${esc((it.cond||[]).join(', '))}"></label>
   <label class="fld"><span>비고</span><input id="dNote" value="${esc(it.note)}"></label>
   ${xCols(true).length?`<div class="fg2">${xCols(true).map(c=>`<label class="fld"><span>${esc(c.nice)}</span><input data-dx="${esc(c.key)}" value="${esc((it.x||{})[c.key]||'')}" placeholder="${esc(c.def||'')}" ${c.opts?`list="dxo_${esc(c.key)}"`:''}>${c.opts?`<datalist id="dxo_${esc(c.key)}">${c.opts.map(o=>`<option value="${esc(o)}">`).join('')}</datalist>`:''}</label>`).join('')}</div>`:''}
   <label class="fld"><span>처리과 의견</span><input id="dOp" value="${esc(it.opinion)}" placeholder="예: 이관, 이관시기 연장(업무참고)"></label>
   <label class="row"><input type="checkbox" id="dOk" ${it.ok?'checked':''} style="width:auto;min-height:0"> <b>확정</b> <span class="sm mut">관리자가 내용을 확인함</span></label>
  </div>
  <div class="row dact142"><button class="btn p" id="dSave">저장 <span class="xs">(Enter)</span></button><button class="btn" id="dPrev" ${i>0?'':'disabled'}>◀ 앞</button><button class="btn" id="dNext" ${i>=0&&i<R.length-1?'':'disabled'}>다음 ▶</button>${it.del?'<button class="btn" id="dUndel">되살리기</button>':'<button class="btn w" id="dDel">지우기</button>'}</div>
  <p class="xs mut" style="margin-top:8px">Enter: 저장하고 다음 줄 · Esc: 닫기</p>`;
  d.classList.add('on');
  sugAttach($('#dDept'),deptSrc);sugAttach($('#dTask'),q=>{const dd=dNow58($('#dDept').value);return matchList(M.codes.tasks.filter(t=>!dd||!t.dept||dNow58(t.dept)===dd).map(t=>({v:t.name,s:retL(t.ret)})),q)});
  const readV88=()=>{const y1=$('#dY1').value.trim(),y2=$('#dY2').value.trim(),r=normRet($('#dRet').value),b=$('#dBox').value.trim(),s=$('#dSerial').value.trim();
    const v={title:$('#dTitle').value.replace(/\s+/g,' ').trim(),y1:parseY(y1),y2:y2?parseY(y2):parseY(y1),vol:$('#dVol').value.trim(),dept:$('#dDept').value.trim(),task:$('#dTask').value.trim(),ret:r||'',box:b===''?null:(/^\d+$/.test(b)?+b:b),shelf:$('#dShelf').value.trim()&&$('#dShelf').value.trim()!==it.shelf?shelfFix32($('#dShelf').value.trim()):it.shelf,reg:$('#dReg').value,regNo:$('#dRegNo').value.trim(),form:$('#dForm').value,serial:s===''?null:+s,cond:$('#dCond').value.split(',').map(x=>x.trim()).filter(Boolean),note:$('#dNote').value.trim(),opinion:$('#dOp').value.trim()};
    {const x={...(it.x||{})};$$('[data-dx]',d).forEach(i=>{if(dx0_88&&i.value===dx0_88[i.dataset.dx])return;/* v88: 안 고친 추가 칸은 지금 값 그대로 */const s=i.value.trim();if(s)x[i.dataset.dx]=s;else delete x[i.dataset.dx]});v.x=x}
    return v};
  let dx0_88=null;
  const v0_88=readV88();dx0_88=Object.fromEntries($$('[data-dx]',d).map(i=>[i.dataset.dx,i.value]));/* v88: 열 때 보인 값. 저장할 때 바꾼 칸만 씀 — 전에는 모든 칸을 열 때 값으로 다시 써서, 그 사이 합친 다른 기기 값을 덮어씀 */
  const ok0=!!it.ok;
  /* v137: 확정 네모도 바꾼 때만 씀. 칸을 연 뒤 막대로 확정하거나 푼 것이 비고만 고쳐 저장해도 거꾸로 돌아갔음 */
  const wantOk=()=>{const c=$('#dOk').checked;return c===ok0?!!it.ok:c};
  const valsOk=()=>{const y1=$('#dY1').value.trim(),y2=$('#dY2').value.trim();const r=normRet($('#dRet').value);if($('#dRet').value.trim()&&r===null){toast('보존기간을 확인하세요','w');return false}
    if((y1&&!yOk(parseY(y1)))||(y2&&!yOk(parseY(y2)))){toast('연도를 확인하세요 (모르면 미상)','w');return false}
    {const a=parseY(y1),z=y2?parseY(y2):a;if(typeof a==='number'&&typeof z==='number'&&a>z){toast('시작 연도가 종료 연도보다 늦습니다','w');return false}} /* v85: [입력]은 막는데 서랍 저장은 2015~2010도 받았음 */
    {const sv=$('#dShelf').value.trim();if(sv&&sv!==it.shelf){const b=shelfBad22(shelfFix32(sv));if(b){toast(b,'w');return false}}} /* v85: 서랍에서 '01-01~01-05' 같은 값이 서가로 저장됐음 */
    const b=$('#dBox').value.trim(),s=$('#dSerial').value.trim();if(s&&!/^\d+$/.test(s)){toast('일련번호는 숫자만 적으세요','w');return false}
    return true};
  const save=adv=>{it=I.get(id)||it;/* v88: 합치기로 철 객체가 바뀌었으면 새 것에 씀 */if(!valsOk())return false;const t=now();
    const v=readV88(),v088=v0_88;
    const sh38=it.shelf;let ch=false;for(const k of Object.keys(v))if(k==='x'||JSON.stringify(v[k])!==JSON.stringify(v088[k]))ch=setF(it,k,v[k],t)||ch;if(it.shelf!==sh38)followMv37(it,it.shelf,t);
    /* v137: '확정 뒤 바뀜' 철은 확인하고 [저장]을 눌러도 다시 확정되지 않았음([앞]·[다음]으로 넘겨만 본 철은 그대로 둠) */
    const ok=wantOk();if(ok!==!!it.ok||(ok&&(ch||adv===true&&okChanged(it)))){setOk(it,ok,t+1);ch=true}
    if(ok&&it.rv){setF(it,'rv','',t+1);ch=true}else if(ch&&rvFixed(it,t+1))ch=true;
    if(ch)markItem(it.id);
    const R2=tdRows();const j=R2.findIndex(x=>x.id===id);
    renderTidy();
    /* v137: 정렬에 쓰는 칸(서가·제목)을 고치면 새 순서의 다음 철이 열렸음 → 칸을 열 때 순서의 다음 철 */
    if(adv===true){const nx=i<0||vw()!==vw0&&j>=0/* 칸을 연 채 찾기·정렬을 바꾼 때 */?R2[j+1]:R.slice(i+1).map(x=>I.get(x.id)).find(x=>R2.includes(x))||(j<0?R2[Math.min(i,R2.length-1)]:null);if(nx&&nx.id!==id)openDrawer(nx.id);else closeDrawer()}else if(adv===false)openDrawer(id);
    return true};
  /* v137: 확정 네모를 누를 때 저장된 값으로 물어, 방금 비운 철은 안 묻고 방금 채운 철은 물었음 → 저장할 때 칸에 적힌 값으로 한 번 물음. 원래 비어 있던 확정 철의 다른 칸만 고칠 때는 안 물음 */
  const askOk=adv=>{it=I.get(id)||it;if(!wantOk()||it.ok&&!(adv===true&&okChanged(it))&&ckMust(it).length)return null;return ckMust({...it,...readV88(),ok:it.ok}).length?ask61(`${it.id}${jo131(it.id,'은','는')} 제목·연도가 비었거나 이상합니다\n그래도 확정할까요? 고친 뒤 확정하는 것이 좋습니다`,{ok:'확정'}):null};
  const saveThen=(adv,then)=>{if(!valsOk())return;const go=()=>{if(save(adv)&&then)then()},p=askOk(adv);if(p)p.then(y=>{if(y&&TD.cur===id)go()});else go()};
  const snap=()=>$$('input,select',d).map(x=>x.type==='checkbox'?x.checked:x.value).join('\u0001');const snap0=snap();
  const ask=async()=>{if(snap()===snap0){closeDrawer();return true}const v=await modal(`<h3>고친 것을 저장할까요?</h3><p>${esc(it.id)}에서 고친 칸이 있습니다.</p>`,[{label:'계속 고치기',v:null},{label:'고친 것 버리기',v:'d',cls:'w'},{label:'저장하고 닫기',v:'s',cls:'p'}]/* v90: 순서 통일 */);
    if(v==='s'){if(!valsOk()||await(askOk()??true)===false)return false;if(save(null)){closeDrawer();return true}return false}else if(v==='d'){closeDrawer();return true}else{const f=$('input',d);f&&f.focus();return false}};
  d.dirty22=()=>d.classList.contains('on')&&snap()!==snap0;d.ask22=ask;
  $('#dSave').onclick=()=>saveThen(true);$('#dwX').onclick=ask;
  if($('#dPrev'))$('#dPrev').onclick=()=>saveThen(null,()=>openDrawer(R[i-1].id));
  if($('#dNext'))$('#dNext').onclick=()=>saveThen(null,()=>openDrawer(R[i+1].id));
  /* v39: [지우기]도 한 번 묻고, 고친 칸이 있으면 저장할지 함께 물음 (예전엔 확인 없이 지우고 고친 칸은 말없이 버림) */
  if($('#dDel'))$('#dDel').onclick=async()=>{if(d.dirty22()){const v=await modal(`<h3>${esc(it.id)}를 지웁니다</h3><p>고친 칸이 있습니다. ‘지운 철’에서 되살릴 수 있습니다.</p>`,[{label:'계속 고치기',v:null},{label:'버리고 지우기',v:'d',cls:'w'},{label:'저장하고 지우기',v:'s',cls:'p'}]/* v90: 순서 통일 */);if(!v){const f=$('input',d);f&&f.focus();return}if(v==='s'){const sv=save(undefined);if(!sv)return}}
    else if(!await ask61(`${it.id}${jo131(it.id,'을','를')} 지웁니다\n‘지운 철’에서 되살릴 수 있습니다`,{ok:'지우기',danger:true}))return;
    setF(it,'del',true);markItem(id);renderTidy();closeDrawer()};
  if($('#dUndel'))$('#dUndel').onclick=()=>{const un=()=>{setF(it,'del',false);markItem(id);renderTidy();openDrawer(id)};d.dirty22()?saveThen(null,un):un()};/* v137: 고친 칸을 두고 되살리면 말없이 버렸음 */
  d.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input')&&!e.isComposing&&!(SUG.open&&SUG.idx>=0)){e.preventDefault();if(!e.repeat/* v137: 길게 누르면 보지 않은 철까지 줄줄이 확정됐음 */)saveThen(true)}else if(e.key==='Escape'&&!SUG.open){e.preventDefault();ask()}};
  setTimeout(()=>{const f=it.title&&!it.y1&&!it.y2?$('#dY1')/* v142: 연도가 비어 온 철인데 보존기간에 커서가 갔음 */:it.title?(!it.ret||it.ret==='모름'?$('#dRet'):$('#dTitle')):$('#dTitle');f.focus();f.select&&f.select()},30)}
/* v22: 고치던 칸이 있으면 다른 줄·다른 탭으로 가기 전에 한 번 물음 (예전엔 말없이 버림) */
async function drawerLeave22(){const d=$('#drawer');if(!d?.dirty22?.())return true;return !!(await d.ask22())}
/* v32: 고치기 칸이 열려 있으면 Tab이 칸 안에서만 돎 (칸 밖 가려진 버튼으로 나가던 것) */
$('#drawer').addEventListener('keydown',e=>{if(e.key!=='Tab'||!$('#drawer').classList.contains('on'))return;const f=$$('#drawer button,#drawer input,#drawer select,#drawer textarea,#drawer [tabindex]:not([tabindex="-1"])').filter(x=>!x.disabled&&x.getClientRects().length);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
function closeDrawer(){if(TD.cur&&$('#drawer').classList.contains('on')){TD.kc=TD.cur;setTimeout(()=>{kcPaint(true);if($('#drawer').contains(document.activeElement)||document.activeElement===document.body){const tr=$('#tdWrap tr[data-id="'+CSS.escape(TD.kc||'')+'"]');if(tr){tr.tabIndex=-1;tr.focus({preventScroll:true})}else document.activeElement.blur?.()}},0)}  /* v32: 닫으면 방금 고친 줄로 초점 */$('#drawer').classList.remove('on');TD.cur=null;$$('#tdWrap tr.cur').forEach(r=>r.classList.remove('cur'))}
/* 번호 겹침 */
const FNAME={place27:'면·칸',shelf:'서가',title:'제목',y1:'생산연도 시작',y2:'생산연도 종료',dept:'생산부서',task:'단위과제',ret:'보존기간',vol:'권호',reg:'등록구분',regNo:'등록번호',form:'형태',cond:'상태',note:'비고',box:'상자',serial:'일련번호',opinion:'처리과 의견',ok:'확정',del:'지움',x:'양식의 다른 칸',chk:'점검결과',real:'실제 서가',to:'옮길 서가',qty:'실물 권수',pack:'상자',spot:'찾은 서가',rv:'검토 상태',rvWhy:'되돌림 사유',reviewNote:'재조사 메모',evD:'생산부서 의견',evP:'전문요원 심사',evC:'심의 결과',evRet:'재책정 보존기간',evNote:'평가 사유'};
/* v124: 이름이 없는 칸(점검 시각·누른 사람 같은 속 기록)은 이력·합치기 미리보기에 보이지 않음. 전에는 'cAt 1798…'처럼 속 이름이 나갔음 */
const inner124=f=>FC_SKIP.has(f)||!FNAME[f]&&!String(f).startsWith('x.');
/* v137: 충돌 표·합치기 미리보기에 mvd, x.색상처럼 속 이름이 나왔음. mvd를 FNAME에 넣으면 이력에 속 시각이 보여 여기서만 바꿈 */
const fNm137=f=>f==='mvd'?'이동':String(f).startsWith('x.')?f.slice(2):FNAME[f]||f;
/* v137: 묶음(확정·되돌림)을 '예'로만 적어 두 값이 똑같이 보였음 → 묶음을 먼저 봄 */
const fcV=(f,v)=>v==null||v===''?'(빈칸)':f==='ret'?retL(v):Array.isArray(v)?v.join('·')||'(빈칸)':f==='reviewNote'&&typeof v==='object'?v.text||'(빈칸)':typeof v==='object'?(v.mvd||v.to&&'mvd' in v?(v.mvd?'옮김 완료, ':'계획만, '):'')+Object.entries(v).filter(([k,x])=>f==='x'||!inner124(k)&&x!=null&&x!=='').map(([k,x])=>f==='x'?k+' '+x:FNAME[k]+' '+fcV(k,x)).join(', ')||'(빈칸)'/* v124: 충돌 표에 'chk 없음, cAt 1798…'로 보였음 */:f==='ok'||f==='del'?(v?'예':'아니오'):f==='rv'?({back:'되돌림',rev:'검토 중'})[v]||String(v):String(v);
function renderFconf(){const A=M.fconf||[];
  $('#tdCount').textContent=`${A.length}건`;$('#tdPager').innerHTML='';
  if(!A.length){$('#tdWrap').innerHTML='<p class="mut" style="padding:14px">두 사람이 다르게 적은 것이 없습니다.</p>';return}
  $('#tdWrap').innerHTML=`<table class="t"><thead><tr><th>철</th><th>칸</th><th>고치기 전</th><th>쓰이지 않은 값</th><th>지금 값</th><th>처리</th></tr></thead><tbody>${A.map((c,i)=>{const it=I.get(c.id);
    return `<tr><td><span class="idt">${esc(c.id)}</span><div class="xs mut">${esc(it?titleV(it):'')}</div></td><td>${esc(fNm137(c.f))}</td><td>${c.op29?esc(fcV(c.f,c.base29)):'모름'}</td><td>${esc(fcV(c.f,c.mine))}</td><td>${esc(fcV(c.f,it?(c.group?grpValue(it,c.group):fieldVal(it,c.f)):c.theirs))}<div class="xs mut">${esc(c.who)} · ${c.op29?'동시 수정':esc(fmtT(c.t))}</div></td><td><div class="row"><button class="btn s" data-fc="mine" data-i="${i}">이 값으로 바꾸기</button><button class="btn s" data-fc="keep" data-i="${i}">지금 값 그대로</button></div></td></tr>`}).join('')}</tbody></table>
   <p class="sm mut" style="padding:8px 12px">두 사람이 같은 칸을 다르게 적었습니다. 지금은 ‘지금 값’이 쓰입니다. ‘쓰이지 않은 값’이 맞으면 [이 값으로 바꾸기]를, 지금 값이 맞으면 [지금 값 그대로]를 누르세요.</p>`;
  $$('#tdWrap [data-fc]').forEach(b=>b.onclick=e=>{e.stopPropagation();const c=A[+b.dataset.i];if(!c)return;
    resolveField(c,b.dataset.fc==='mine');
    (M.settled??={})[issueKey(c)]=now();M.fconf=A.filter(x=>x!==c);markMeta();ver++;renderTidy()})}
function renderConflicts(){
  $('#tdCount').textContent=`${M.conflicts.length}건`;$('#tdPager').innerHTML='';
  if(!M.conflicts.length){$('#tdWrap').innerHTML='<p class="mut" style="padding:14px">번호 겹침이 없습니다.</p>';return}
  $('#tdWrap').innerHTML=`<table class="t"><thead><tr><th>번호</th><th>남아 있는 철</th><th>겹친 철</th><th>처리</th></tr></thead><tbody>${M.conflicts.map((c,i)=>{const k=I.get(c.id);
    const desc=x=>x?`${x.del?'<span class="flag">지운 철</span> ':''}${esc(titleV(x))||'(제목 없음)'}<div class="xs mut">서가 ${esc(x.shelf)} · ${esc(x.y2||'')} · ${esc(x.by)} ${fmtT(x.at)}</div>`:'-';
    return `<tr><td><span class="idt">${esc(c.id)}</span></td><td>${desc(k)}</td><td>${desc(c)}</td><td><div class="row"><input data-nid="${i}" placeholder="새 번호 예: ${esc(c.code)}-9001" style="width:11em;min-height:36px"><button class="btn s" data-a="re" data-i="${i}">새 번호로 살리기</button><button class="btn s" data-a="same" data-i="${i}">같은 철 (겹친 것 버림)</button><button class="btn s" data-a="swap" data-i="${i}">겹친 것이 맞음</button></div></td></tr>`}).join('')}</tbody></table>
   <p class="sm mut" style="padding:8px 12px">서로 다른 철이면 [새 번호로 살리기]: 새 라벨을 찍어 겹친 철에 붙이고 그 번호를 적으세요. 처리 결과는 작업 파일에 담겨 다른 기기에서 다시 합쳐도 같은 결과가 됩니다.</p>`;
  $$('#tdWrap [data-a]').forEach(b=>b.onclick=async e=>{e.stopPropagation();const c=M.conflicts[+b.dataset.i];if(!c)return;const key=itemKey(c);
    /* v39: [같은 철]·[나중 것이 맞음]은 되돌릴 수 없으므로 한 번 묻고 복구 지점을 남김 (예전엔 바로 실행) */
    if(b.dataset.a!=='re'){const k0=I.get(c.id);if(!await ask61(b.dataset.a==='swap'?`${c.id}: 남아 있는 철을 겹친 철로 바꿉니다\n남아 있던 철(${k0?titleV(k0)||'제목 없음':'-'})은 사라지고 확정이 풀립니다`:`${c.id}: 겹친 철을 버립니다\n버린 철(${titleV(c)||'제목 없음'})은 다시 합쳐도 돌아오지 않습니다${k0?.del?'\n남아 있는 철은 지운 철이라, 이 번호로 목록에 남는 철이 없습니다':''}`,{ok:b.textContent,danger:true}))return;if(!M.conflicts.includes(c))return;await snapTake('번호 겹침 처리 전',true)}
    const t=now(),k127=I.get(c.id),stay=()=>{if(k127)resolve127(itemKey(k127),'keep',t)};/* v127: 남기기로 한 철도 적어 둠(다른 사람이 먼저 '버림'으로 정했어도 돌아오게) */
    if(b.dataset.a==='same'){stay();resolve127(key,'drop',t)}
    else if(b.dataset.a==='swap'){const k=I.get(c.id);const n=clone(c);n.ft=n.ft||{};
      /* 남은 철 자리를 겹친 철(작업 파일의 그 철)로 바꿈: 다른 PC에서 다시 합쳐도 같은 철로 이어짐. 일련번호는 남은 철 것 */
      /* v39: 내용이 바뀌므로 확정은 이어받지 않고 풀어서 다시 검토하게 함 (예전엔 남은 철의 확정을 그대로 씀) */
      for(const f of FIELDS){if(f==='serial'){n[f]=clone(k[f]??null);n.ft[f]=(k.ft&&k.ft[f])||0}else{if(f==='ok')n.ok=false;n.ft[f]=t}}
      resolve127(itemKey(k),'drop',t);resolve127(key,'keep',t);I.set(n.id,n);markItem(n.id)}
    else{const p=parseId($(`[data-nid="${b.dataset.i}"]`).value);if(!p)return toast('새 번호를 적으세요 (예: A-9001)','n');if(I.has(p.id))return toast(I.get(p.id).del?`${p.id}${jo131(p.id,'은','는')} 지운 철이 쓰던 번호입니다. 다른 번호를 적으세요`:`${p.id}${jo131(p.id,'은','는')} 이미 있습니다`,'w'); /* v37: 지운 철의 기록을 덮어쓰던 문제 */
      const n=clone(c);n.id=p.id;n.code=p.code;n.n=p.n;n.ft=Object.fromEntries(FIELDS.map(f=>[f,t]));n.note=(n.note?n.note+', ':'')+`번호 겹침으로 ${c.id}에서 바꿈`;I.set(n.id,n);markItem(n.id);stay();resolve127(key,'to:'+p.id,t)}
    M.conflicts=M.conflicts.filter(x=>itemKey(x)!==key);markMeta();ver++;renderBanner();renderTidy()})}
/* 일련번호 */
$('#tdSerial').onclick=async()=>{const v=await modal(`<h3>일련번호 매기기</h3>
  <label class="fld"><span>순서</span><select id="srO"><option value="box">상자 → 서가 → 서가 안 순서</option><option value="shelf">서가 → 서가 안 순서</option><option value="cls">보존기간 → 종료연도 → 단위과제 → 부서 → 서가</option><option value="dept">부서 → 단위과제 → 종료연도</option><option value="task">단위과제 → 부서 → 종료연도</option><option value="dret">부서 → 보존기간 → 종료연도</option><option value="ret">보존기간 → 부서 → 종료연도</option><option value="y2">종료연도 → 부서 → 보존기간</option></select></label>
  <div class="grid2" style="margin-top:8px"><label class="fld"><span>시작 번호</span><input id="srS" value="1" inputmode="numeric"></label><label class="fld"><span>대상</span><select id="srW"><option value="ok">확정된 철만</option><option value="all">지운 것 빼고 전부</option></select></label></div>
  <p class="sm mut" style="margin-top:8px">대상이 아닌 철의 일련번호는 지웁니다. 다시 매겨도 됩니다.</p>`,[{label:'취소',v:null},{label:'매기기',v:1,cls:'p'}]);
  if(!v)return;const sv=$('#srS').value.trim()||'1';if(!/^\d+$/.test(sv)||+sv<1||+sv>9999999)return toast('시작 번호는 1 이상 정수로 적으세요','w');const o=$('#srO').value,s=+sv,w=$('#srW').value;const t=now();
  const L=listItems();const T=w==='ok'?L.filter(x=>x.ok):L;
  const so={box:(a,b)=>ncmpE(a.box,b.box)/* v137: 목록 정렬(v125)과 같게. 상자 없는 철이 1번부터 받았음 */||ncmp(a.shelf,b.shelf)||ordOf136(a)-ordOf136(b),shelf:(a,b)=>ncmp(a.shelf,b.shelf)||ordOf136(a)-ordOf136(b),cls:clsSort,...SORT_DT}[o];
  if(!T.length){toast(w==='ok'&&L.length?`확정된 철이 없어 아무것도 바꾸지 않았습니다. 대상을 '지운 것 빼고 전부'로 바꾸거나 철을 먼저 확정하세요 (전체 ${L.length}철)`:'일련번호를 매길 철이 없습니다','n');return}
  /* v53: 복구 지점을 창을 열 때 force 없이 떠서 다른 복구 지점을 뜬 지 5분 안이면 건너뛰었고, 묶음 기록도 없어 [일괄 실행 취소]에 안 나왔음(되돌릴 길이 없음) → 실행 직전에 반드시 뜨고 묶음으로 기록 */
  if(!await snapAsk115('일련번호 매기기 전'))return;startGroup('일련번호 매기기');let n=s;
  try{T.sort(so);const set=new Set(T.map(x=>x.id));for(const x of T)if(setF(x,'serial',n++,t))markItem(x.id);/* v137: 번호가 그대로면 서가 승인을 건드리지 않음 */
  for(const x of L)if(!set.has(x.id)&&x.serial!=null){setF(x,'serial',null,t);markItem(x.id)}}finally{endGroup()}
  toast(`${T.length}철에 일련번호 ${s}~${n-1}을 매겼습니다`);TD.sort='serial';renderTidy()};
const RORD=r=>({'영구':1,'준영구':2,'30':3,'10':4,'5':5,'3':6,'1':7}[r]||9);
/* 부서·단위과제 순: 빈 칸은 맨 뒤, 같으면 종료연도 → 서가 순 */
const ncmpE=(a,b)=>{const x=String(a??'').trim(),y=String(b??'').trim();if(!x!==!y)return x?-1:1;return ncmp(x,y)};
const yEnd=it=>yNum(it.y2)||yNum(it.y1)||0;
/* v22: 부서 순서는 부서 통합 뒤 이름으로 (부서별 시트·분류 목록과 같게) */
/* v85: 정렬도 화면·엑셀에 보이는 통합 이름(dNow58·tNow58)으로 — 별칭을 쓴 부서가 가나다 순서 끝으로 밀렸음 */
const SORT_DT={dept:(a,b)=>ncmpE(dNow58(a.dept),dNow58(b.dept))||ncmpE(tNow58(a.task),tNow58(b.task))||yEnd(a)-yEnd(b)||ncmp(locOf(a),locOf(b))||ordOf136(a)-ordOf136(b),
  task:(a,b)=>ncmpE(tNow58(a.task),tNow58(b.task))||ncmpE(dNow58(a.dept),dNow58(b.dept))||yEnd(a)-yEnd(b)||ncmp(locOf(a),locOf(b))||ordOf136(a)-ordOf136(b),
  /* v137: '모름'과 빈칸은 순서값이 같아 섞이고, 묶음 제목이 번갈아 나왔음 → 빈칸을 뒤로(RORD를 고치면 상자 배정이 갈림) */
  ret:(a,b)=>RORD(a.ret)-RORD(b.ret)||!a.ret-!b.ret||ncmpE(dNow58(a.dept),dNow58(b.dept))||(yEnd(a)||0)-(yEnd(b)||0)||ncmp(locOf(a),locOf(b))||ordOf136(a)-ordOf136(b),
  dret:(a,b)=>ncmpE(dNow58(a.dept),dNow58(b.dept))||RORD(a.ret)-RORD(b.ret)||!a.ret-!b.ret||(yEnd(a)||0)-(yEnd(b)||0)||ncmp(locOf(a),locOf(b))||ordOf136(a)-ordOf136(b),
  y2:(a,b)=>(yEnd(a)||9999)-(yEnd(b)||9999)||ncmpE(dNow58(a.dept),dNow58(b.dept))||RORD(a.ret)-RORD(b.ret)||ncmp(locOf(a),locOf(b))||ordOf136(a)-ordOf136(b)};
/* v45: 목록 정리에서 정렬별 묶음 제목 */
const TDG45={dept:['dept'],task:['task'],ret:['ret'],dret:['dept','ret'],y2:['y2']};
function clsSort(a,b){return RORD(a.ret)-RORD(b.ret)||((yNum(a.y2)||yNum(a.y1))-(yNum(b.y2)||yNum(b.y1)))||ncmp(tNow58(a.task),tNow58(b.task))||ncmp(dNow58(a.dept),dNow58(b.dept))||ncmp(locOf(a),locOf(b))||ordOf136(a)-ordOf136(b)}
/* 상자 자동 배정 */
$('#tdBoxPlan').onclick=async()=>{const nb=listItems().filter(x=>x.box==null||x.box==='').length;
  const v=await modal(`<h3>보존상자 자동 배정 (담기 계획)</h3><p class="sm">상자에 안 담긴 철 <b>${nb}</b>개를 보존기간 → 종료연도 → 단위과제 → 부서 → 서가 순(생산부서로만 나누면 부서 먼저)으로 늘어놓고, 아래 기준이 바뀌는 곳이나 정한 철 수가 차면 다음 상자로 넘깁니다. 『기록관리실무』: 생산연도(종료연도)별·보존기간별로 나눠 담고, 단위과제별 상자에 넣어 이관.</p>
  <div class="grid2"><label class="fld"><span>상자 하나에 철 수</span><input id="bpC" value="${M.boxCap||12}" inputmode="numeric"></label><label class="fld"><span>첫 상자 번호</span><input id="bpS" value="${maxBox()+1}" inputmode="numeric"></label></div>
  <div class="sm" style="margin-top:8px"><b>이것이 바뀌면 다음 상자로</b> (보존기간·종료연도는 늘 나눔)</div>
  <label class="row sm"><input type="checkbox" id="bpT" checked style="width:auto;min-height:0"> 단위과제</label>
  <label class="row sm"><input type="checkbox" id="bpD" style="width:auto;min-height:0"> 생산부서</label>
  <label class="row sm"><input type="checkbox" id="bpO" style="width:auto;min-height:0"> 확정된 철만</label>
  <p class="sm mut" style="margin-top:8px">실제 두께는 철마다 달라 계획일 뿐입니다. 포장하면서 넘치면 상자 번호를 고치세요. 결과는 [목록 정리]와 [출력] 상자별 목록에 바로 나옵니다.</p>`,[{label:'취소',v:null},{label:'배정',v:1,cls:'p'}]);
  if(!v)return;const cv=$('#bpC').value.trim()||'12',sv=$('#bpS').value.trim()||String(maxBox()+1);
  /* v137: 0·음수·2.5·글자를 적어도 말없이 다른 수로 배정했음 */
  if(!/^\d+$/.test(cv)||+cv<1)return toast('상자 하나에 철 수는 1 이상 정수로 적으세요','w');
  const cap=+cv,st=/^\d+$/.test(sv)?+sv:NaN,byD=$('#bpD').checked,byT=$('#bpT').checked,onlyOk=$('#bpO').checked;if(!Number.isInteger(st)||st<1||st>9999999)return toast('첫 상자 번호를 1~9999999 숫자로 적으세요','w');M.boxCap=cap;markMeta();
  const T=listItems().filter(x=>(x.box==null||x.box==='')&&(!onlyOk||x.ok)).sort((a,b)=>RORD(a.ret)-RORD(b.ret)||yNum(a.y2||a.y1)-yNum(b.y2||b.y1)||ncmp(String(a.y2||a.y1||''),String(b.y2||b.y1||''))||(byT?ncmp(tNow58(a.task),tNow58(b.task)):0)||(byD?ncmp(dNow58(a.dept),dNow58(b.dept)):0)||clsSort(a,b));/* v137: 나누는 기준과 같은 순서로. 종료 '미상'이 섞이거나 생산부서로만 나누면 같은 기준의 철이 여러 상자로 흩어졌음 */
  let b=st-1,cnt=cap,key=null,b0=null,bn=0;const t=now();
  if(!await snapAsk115('상자 자동 배정 전'))return;startGroup('상자 자동 배정');try{  /* v53: 일련번호 매기기와 같은 까닭 */
  /* v37: 철이 담겼거나 놓인 서가를 적은 상자 번호는 건너뜀 (있던 상자에 섞이고 위치 기록이 지워지던 문제) */
  const busy=new Set();for(const x of I.values())if(!x.del&&hasPack(x))busy.add(String(packOf(x)));for(const [k,v] of Object.entries(M.boxes))if(v&&(v.loc||!v.plan))busy.add(k);
  for(const x of T){/* v134: 통합 전 이름과, 빈칸·'모름'(둘 다 미정)을 다르게 보아 한 상자에 담길 철이 철마다 다른 상자로 흩어졌음 */const k=[x.ret==='모름'?'':x.ret,x.y2||x.y1,byT?tNow58(x.task):'',byD?dNow58(x.dept):''].join('|');if(k!==key||cnt>=cap){do b++;while(busy.has(String(b)));b0??=b;bn++;cnt=0;key=k;M.boxes[b]={no:b,t,by:M.dev.name,dev:M.dev.id,plan:1}}{const keepOk=x.ok&&!okChanged(x);setF(x,'box',b,t);if(keepOk)x.ft.ok=t;markItem(x.id)}  /* v32: 상자 자동 배정은 관리자가 일부러 하는 일이라 확정한 철을 '확정 뒤 바뀜'으로 만들지 않음 */
cnt++}
  }finally{endGroup()}
  markMeta();{const nb=bn,avg=T.length/Math.max(1,nb);toast(T.length?`${T.length}철을 상자 ${b0}~${b}에 배정했습니다${b-b0+1>bn||b0!==st?' (쓰던 상자 번호는 건너뜀)':''}`+(T.length>=6&&avg<Math.min(3,cap/2)?` · 상자당 평균 ${avg.toFixed(1)}철로 적습니다. 기준(단위과제·부서)이 자주 바뀌어서입니다. 빈 상자가 많으면 [작업 도구] → [이력 조회·복원]에서 되돌린 뒤 기준을 줄여 다시 배정하세요`:''):'배정할 철이 없습니다',T.length>=6&&avg<Math.min(3,cap/2)?'w':'')}TD.sort='box';renderTidy()};

