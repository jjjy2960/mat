/* ===================== 전체 검색 (Ctrl+K) ===================== */
/* 제목·임시번호·연번·등록번호·부서·단위과제로 어느 화면에서든 철을 찾아 그 철로 바로 갑니다 */
const gsN=s=>String(s??'').toLowerCase().replace(/\s+/g,'');
/* v34 초성 찾기: 'ㅎㅊㄱ'으로 '합치기', 'ㅁㄹㅈㄹ'로 '목록 정리'. 글자를 하나라도 섞으면 보통 찾기 */
const CHO34='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const cho34=s=>[...String(s??'')].map(c=>{const n=c.charCodeAt(0)-0xAC00;return n>=0&&n<11172?CHO34[Math.floor(n/588)]:c}).join('');
const isCho34=q=>/^[ㄱ-ㅎ]{2,}$/.test(q);
function match34(q,text){const n=gsN(q).replace(/·/g,''),t=gsN(text).replace(/·/g,'');if(!n)return false;return t.includes(n)||isCho34(n)&&cho34(t).includes(n)}
/* v34 최근 쓴 기능 5개 (이 기기에만, 조사와 상관없이) */
function recent34(k){try{const a=JSON.parse(localStorage.getItem('slr-recent34')||'[]').filter(x=>x!==k);a.unshift(k);localStorage.setItem('slr-recent34',JSON.stringify(a.slice(0,5)))}catch{}}
function recentList34(){try{return JSON.parse(localStorage.getItem('slr-recent34')||'[]')}catch{return []}}
/* [찾기]에 나오는 기능: 화면(탭)과 작업 도구 */
function acts34(){const out=[];
  for(const b of kbTabs())out.push({k:'tab:'+b.dataset.t,label:b.textContent.replace(/\s+/g,' ').trim()+' 화면',kind:'화면',run:()=>{go(b.dataset.t)}});
  for(const [k,l] of (typeof toolList34==='function'?toolList34():[]))/* v62: 현장 모드에서도 관리용 도구가 찾기에 나왔음 */out.push({k:'tool:'+k,label:l,kind:'작업 도구',al:(TOOL_AL34[k]||''),run:()=>runTool34(k)});
  return out}
function actFind34(q){if(!gsN(q))return [];return acts34().filter(a=>match34(q,a.label+' '+(a.al||''))).slice(0,6)}
/* v54 서가 번호 찾기: '09-09'(또는 '9-9', '0909')를 치면 그 서가로 바로 감. 같은 번호가 맨 위, 앞이 같은 번호는 최대 5개 */
function shelfFind54(q){const n=gsN(q);if(!M||!n||!/\d/.test(n))return [];
  const cnt=new Map();for(const it of I.values()){if(it.del||!it.shelf)continue;cnt.set(it.shelf,(cnt.get(it.shelf)||0)+1)}
  const names=new Set([...Object.keys(M.shelves).filter(k=>!M.shelves[k].del),...cnt.keys()]);
  const pad=v=>v.split(/[-·.\s]+/).map(x=>/^\d+$/.test(x)?String(+x):x).join('-'),np=pad(String(q).trim().toLowerCase()),nd=n.replace(/\D/g,'');
  const exact=[],pre=[];
  for(const k of names){const g=gsN(k);if(g===n||pad(k.toLowerCase())===np||k.replace(/\D/g,'')===nd&&nd.length>=3&&/[-·.\s]/.test(k))exact.push(k);else if(g.startsWith(n))pre.push(k)}
  const L=[...exact.sort(ncmp),...pre.sort(ncmp).slice(0,5)];
  return L.map(k=>{const c=cnt.get(k)||0,done=!!M.shelves[k]?.done;return {k:'shelf:'+k,label:k,kind:'서가',sub:c+'철'+(done?' · 완료':''),run:()=>shelfGo54(k)}})}
function shelfGo54(k){if(isLedSurvey()){CKS.view='chk';go('check');CKS.shelf=k;CKS.flt='all';CKS.q='';renderCheck();return}
  go('input');setShelf(k,true).then(ok=>{if(ok)focusNext()})}
function gsFind(q){const n=gsN(q);if(!n)return [];const out=[],num=/^\d+$/.test(n)?+n:null,nc=n.replace(/-/g,''),lb=parseId(q)?.id,full=fullLabel136(q);  /* v39: 'A0002'처럼 줄표 없이 친 번호도 찾게 */
  for(const it of I.values()){if(it.del)continue;let sc=0;
    const id=gsN(it.id),se=gsN(isLed(it)?it.lsn:it.serial),ti=gsN(titleV(it));
    if(id===n||id.replace(/-/g,'')===nc&&/\d/.test(nc)||isLed(it)&&(se===n||full&&ledLabels136(it).includes(full)/* v136: 지난 라벨 */))sc=100;
    else if(num!=null&&!isLed(it)&&it.n===num)sc=90;
    else if(num==null&&id.endsWith(n)&&/\d/.test(n)&&n.length>=2)sc=80;
    else if(ti.startsWith(n))sc=60;
    else if(ti.includes(n))sc=50;
    else if(gsN(it.regNo)===n)sc=45;
    else if(lb&&ledLabels136(it).includes(lb))sc=40; /* 'A4'처럼 줄여 친 라벨은 제목보다 뒤 */
    else if(gsN(it.dept).includes(n)||gsN(it.task).includes(n))sc=20;
    else if(isCho34(n)&&n.length>=3&&cho34(ti).includes(n))sc=10;
    if(sc)out.push([sc,it])}
  out.sort((a,b)=>b[0]-a[0]||ncmp(a[1].shelf,b[1].shelf)||ncmp(a[1].id,b[1].id));
  return out}
const gsKind=it=>isLed(it)?'대장':it.ledOf?'권별':LG()?'대장외':'목록';
function gsGo(it){
  if(isLed(it)){CKS.view='chk';go('check');CKS.shelf=it.shelf||'(서가 없음)';CKS.flt='all';CKS.q='';renderCheck()}
  else{go('input');openEditAsk22(it.id)}
  setTimeout(()=>{const r=document.querySelector(`tr[data-id="${CSS.escape(it.id)}"]`);if(r){r.scrollIntoView({block:'center'});r.classList.remove('fresh');void r.offsetWidth;r.classList.add('fresh')}},60)}
let gsOpen=false;
async function gsShow(){if(!M||gsOpen||uiBusy())return;gsOpen=true;
  const p=modal(`<h3>찾기</h3><label class="fld"><span>철(제목·임시번호·연번·부서), 서가 번호, 화면·작업 도구를 한 번에 찾습니다. 초성도 됩니다</span><input id="gsQ" autocomplete="off" placeholder="예: 인사기록 / A-0042 / 09-09 / 합치기"></label>
    <div id="gsR" class="gsr" role="listbox" aria-label="찾은 철과 기능"></div><p class="xs mut" style="margin:6px 0 0">↑↓로 고르고 Enter, 닫기는 Esc · 어디서든 Ctrl+K</p>`,[{label:'닫기',v:null}]);
  const q=$('#gsQ'),R=$('#gsR');let hits=[],sel=0,acts=[];
  const paint=()=>{const n=hits.length,A=acts.length,v0=q.value.trim();
    const aHtml=A?`<p class="xs mut gsh">${v0?'서가·기능·화면':'최근 쓴 기능'}</p>`+acts.map((a,i)=>`<button type="button" class="gsi gsa${i===sel?' on':''}" data-i="${i}" role="option" aria-selected="${i===sel}"><span class="idt">${esc(a.kind)}</span><span class="t">${esc(a.label)}</span>${a.sub?`<span class="xs mut">${esc(a.sub)}</span>`:''}</button>`).join('')+(v0&&n?'<p class="xs mut gsh">철</p>':''):'';
    R.innerHTML=aHtml+(!v0?'':n?`${hits.slice(0,30).map(([s,it],i0)=>{const i=i0+A;return `<button type="button" class="gsi${i===sel?' on':''}" data-i="${i}" role="option" aria-selected="${i===sel}"><span class="idt">${esc(isLed(it)?'연번 '+(it.lsn??''):it.id)}</span><span class="t">${esc(titleV(it))||'(제목 없음)'}</span><span class="xs mut">${esc(gsKind(it))} · 서가 ${esc(it.shelf||'-')}${it.y2||it.y1?' · '+esc(it.y2||it.y1):''}${isLed(it)&&it.chk?' · '+esc(it.chk):''}</span></button>`}).join('')}${n>30?`<p class="xs mut">${n.toLocaleString()}건 중 30건만 보입니다. 더 자세히 적으세요.</p>`:''}`:(A?'':'<p class="sm mut">찾은 철·기능이 없습니다.</p>'));
    $$('.gsi',R).forEach(b=>b.onclick=()=>pick(+b.dataset.i))};
  const pick=i=>{const a=acts[i];const h=hits[i-acts.length];if(!a&&!h)return;const b=$('#modalBox .acts button');if(b)b.click();if(a){if(!a.k.startsWith('shelf:'))recent34(a.k);setTimeout(a.run,0)}else gsGo(h[1])};
  const recentActs=()=>{const all=acts34(),m=new Map(all.map(a=>[a.k,a]));return recentList34().map(k=>m.get(k)).filter(Boolean)};
  /* v41: 글자마다 모든 철을 훑던 것을 잠깐(철 많을 때 140ms) 모아서 찾음. 한글 조합 중에는 찾지 않음(5만 철에서 글자 하나 0.16~0.34초) */
  let gsT41=0;const run41=()=>{gsT41=0;const v=q.value.trim();acts=v?[...shelfFind54(v),...actFind34(v)]:recentActs();hits=gsFind(v);/* v144: 임시번호를 다 쳐도(A-0001) 서가 A-01이 먼저라 Enter가 서가로 갔음 */sel=hits.length&&!M.shelves[v]&&gsN(hits[0][1].id)===gsN(v)?acts.length:0;paint()};
  q.addEventListener('input',e=>{if(e.isComposing)return;clearTimeout(gsT41);if(I.size<3000)run41();else gsT41=setTimeout(run41,140)});
  q.addEventListener('compositionend',()=>{clearTimeout(gsT41);gsT41=setTimeout(run41,I.size<3000?0:140)});
  q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(sel+1,acts.length+Math.min(hits.length,30)-1);paint()}
    else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(sel-1,0);paint()}
    else if(e.key==='Enter'){if(e.isComposing||e.keyCode===229)return; /* v85: 한글 조합 중 Enter는 짧은 검색어 결과로 다른 철을 열었음 */e.preventDefault();if(gsT41){clearTimeout(gsT41);gsT41=0;run41()}pick(sel)}});
  acts=recentActs();paint();setTimeout(()=>q.focus(),0);
  await p;gsOpen=false}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&(e.key==='k'||e.key==='K')){e.preventDefault();gsShow()}});
{const b=document.getElementById('gsBtn');if(b)b.onclick=()=>gsShow()}
/* ---- 사무용 단축키 (엑셀·한글에 익숙한 작업자 기준) ----
   Ctrl+S 작업 파일 저장 · Ctrl+Z 방금 저장한 철 되돌리기 · Ctrl+F 지금 탭의 찾기 칸 · Ctrl+P 지금 탭에 맞는 인쇄
   Alt+1~8 · Ctrl+PageUp/PageDown 탭 이동 · F1 또는 ? 단축키 목록
   목록: ↑↓ 줄 이동 · Enter/F2 고치기 · Space 고르기 · Delete 지우기 · Ctrl+D 또는 Ctrl+' 위 철의 같은 칸 값
   창: Enter 확인 · Esc 취소 (고친 것이 있으면 한 번 묻기) */
let UNDO=null;                    /* 마지막 ‘되돌리기’ 알림: {fn,at,el} — 다음 저장까지 Ctrl+Z로 */
const isTyping=t=>!!t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&!/^(checkbox|radio|button|submit)$/.test(t.type||''));
const kbModalOpen=()=>uiBusy();
function kbTabs(){return $$('#tabs button[data-t]').filter(b=>!b.disabled&&!b.classList.contains('fhide')&&b.offsetParent!==null)}
function kbTitles(){kbTabs().forEach((b,i)=>{if(i<9){b.title=`Alt+${i+1}`;b.setAttribute('aria-keyshortcuts',`Alt+${i+1}`)}});
  const s=$('#stSave');if(s){s.title='Ctrl+S';s.setAttribute('aria-keyshortcuts','Control+S')}
  const f=$('#fSave');if(f){f.title='Enter (어느 칸에서든)';f.setAttribute('aria-keyshortcuts','Enter')}}
function kbGoTab(i){const T=kbTabs();if(!T.length)return;i=(i+T.length)%T.length;go(T[i].dataset.t);T[i].focus()}
function kbCurTabIdx(){return kbTabs().findIndex(b=>b.dataset.t===TAB)}

/* Ctrl+F: 지금 탭의 찾기 칸, 없으면 전체 찾기 */
function kbFind(){const sel={tidy:'#tdSearch',check:'#ckQ',move:$('#q33')?'#q33':'#bxQ'}[TAB];const el=sel&&$(sel);
  if(el&&el.offsetParent!==null){el.focus();el.select&&el.select();return}gsShow()}

/* Ctrl+P: 지금 탭에 맞는 인쇄 */
async function kbPrint(){
  if(TAB==='labels'&&$('#lbPrint'))return $('#lbPrint').click();
  const C=[['#cvPrint','보존상자 표지'],['#blPrint','상자별 목록'],['#rpPrint','일일 작업 보고'],['#ckPackPrint','상자 표지·목록'],['#auPrint','표본 검수표']].filter(([s])=>{const b=$(s);return b&&!b.disabled&&$('#t-'+TAB)&&$('#t-'+TAB).contains(b)});
  if(!C.length)return toast('이 화면에는 인쇄할 것이 없습니다. [임시라벨 출력]이나 [출력]에서 인쇄하세요');
  if(C.length===1)return $(C[0][0]).click();
  const v=await modal('<h3>무엇을 인쇄할까요?</h3>',[...C.map(([s,l],i)=>({label:l,v:s,cls:i?'':'p'})),{label:'닫기',v:null}]);if(v)$(v).click()}

/* Ctrl+Z: [입력]에서 방금 저장한 철 되돌리기 (글자를 고치는 중이면 브라우저의 글자 되돌리기) */
function kbUndo(e){const t=e.target;
  if(isTyping(t)&&t.value)return false;                      // 글자를 고치는 중이면 브라우저의 글자 되돌리기
  /* v22: 같은 조사·[입력]에서 낸 '되돌리기'만 Ctrl+Z로 (다른 조사의 같은 번호 철, 다른 기능의 되돌리기를 건드리지 않게) */
  if(UNDO&&(UNDO.sid!==M?.sid||UNDO.tab!=='input'||now()-UNDO.at>12e4||!UNDO.el?.isConnected))UNDO=null;  /* v32: 2분이 지났거나 알림이 사라졌으면 되돌리지 않음 */
  if(TAB==='input'&&UNDO&&F.mode==='new'){
    if(fEl('Title').value.trim()||draftTouched){toast('다음 철 칸에 입력 중인 내용이 있어 되돌리지 않았습니다. 칸을 비우고 다시 Ctrl+Z','w');return true} /* v85 */
    const u=UNDO;UNDO=null;if(u.el)u.el.remove();u.fn();return true}
  if(isTyping(t))return false;
  toast(TAB==='input'?'되돌릴 것이 없습니다 (방금 새로 저장한 철만 되돌릴 수 있습니다. 합치기는 [작업 도구] > 복구 지점에서 되돌립니다)':'Ctrl+Z는 [입력]에서 방금 저장한 철에만 씁니다. 여기서는 알림의 [되돌리기]나 [작업 도구]의 일괄 작업 이력을 쓰세요');return true}

/* Ctrl+D · Ctrl+': 위 철의 같은 칸 값 넣기 */
const KB_F={fTitle:'title',fY1:'y1',fY2:'y2',fVol:'vol',fDept:'dept',fTask:'task',fRet:'ret',fRegNo:'regNo',fNote:'note',
  dTitle:'title',dY1:'y1',dY2:'y2',dVol:'vol',dDept:'dept',dTask:'task',dRet:'ret',dBox:'box',dShelf:'shelf',dRegNo:'regNo',dCond:'cond',dNote:'note',dOp:'opinion',dSerial:'serial'};
function kbFieldVal(it,el){if(el.dataset.x)return (it.x||{})[el.dataset.x]||'';if(el.dataset.dx)return (it.x||{})[el.dataset.dx]||'';
  const k=KB_F[el.id];if(!k)return null;const v=it[k];if(k==='ret')return v?retL(v):'';if(k==='cond')return (v||[]).join(', ');return v==null?'':String(v)}
function kbAbove(el){
  if($('#drawer').classList.contains('on')&&$('#drawer').contains(el)){const R=tdRows();const i=R.findIndex(x=>x.id===TD.cur);return i>0?R[i-1]:null}
  if(TAB==='input'&&$('#form').contains(el)){const L=live().filter(x=>x.shelf===M.cur.shelf&&!isLed(x)).sort((a,b)=>byOrd136(b,a));
    if(F.mode==='edit')return L[L.findIndex(x=>x.id===F.id)+1||L.length]||null;return L[0]||null}
  return null}
function kbCopyAbove(e){const el=e.target;if(!isTyping(el)||el.tagName==='SELECT')return false;const it=kbAbove(el);
  if(!it){toast('위 철이 없습니다');return true}
  const v=kbFieldVal(it,el);if(v===null)return false;
  el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.select&&el.select();
  toast(v?`위 철(${it.id})의 값을 넣었습니다`:`위 철(${it.id})의 이 칸은 비어 있습니다`);return true}

/* [목록 정리] 키보드 줄 선택 */
function kcRows(){return $$('#tdWrap tbody tr[data-id]')}
function kcPaint(scroll){const R=kcRows();if(!R.length)return;let r=R.find(x=>x.dataset.id===TD.kc);
  R.forEach(x=>x.classList.toggle('kc',x===r));if(r&&scroll)r.scrollIntoView({block:'nearest'})}
function kcMove(d){const R=kcRows();if(!R.length)return;let i=R.findIndex(x=>x.dataset.id===TD.kc);
  i=d==='home'?0:d==='end'?R.length-1:(i<0?(d>0?0:R.length-1):Math.max(0,Math.min(R.length-1,i+d)));TD.kc=R[i].dataset.id;{const a=document.activeElement;if(a?.matches('#tdWrap input'))a.blur()/* v137: 앞서 누른 네모에 초점이 남아 Space가 그 철을 풀었음 */}kcPaint(true)}
async function kcDelete(){const it=TD.kc&&I.get(TD.kc);if(!it||it.del)return;
  const v=await modal(`<h3>${esc(it.id)}을 지울까요?</h3><p>${esc(it.title||'제목 없음')} · 서가 ${esc(it.shelf)}</p><p class="sm mut">지운 철은 [목록 정리] ‘지운 철’에서 되살릴 수 있습니다.</p>`,[{label:'취소',v:null},{label:'지우기',v:1,cls:'w'}]/* v90: 취소를 왼쪽에(다른 창 76곳과 같게), 이름 통일 */);
  if(!v)return;setF(it,'del',true);markItem(it.id);const R=kcRows();const i=R.findIndex(x=>x.dataset.id===it.id);renderTidy();
  const R2=kcRows();const nx=R2.find(x=>x.dataset.id===(R[i+1]||R[i-1]||{}).dataset?.id);TD.kc=nx?nx.dataset.id:null;kcPaint(true);toast(`${it.id}${jo131(it.id,'을','를')} 지웠습니다`)}

/* 단축키 목록 (F1 · ?) */
function kbHelp(){const g=(h,rows)=>`<h4>${h}</h4><table class="t kbt">${rows.map(([k,d])=>`<tr><td>${k.split(' · ').map(x=>`<kbd>${esc(x)}</kbd>`).join(' ')}</td><td>${esc(d)}</td></tr>`).join('')}</table>`;
  modal(`<h3>단축키</h3><div class="kbhelp">
  ${g('어디서나',[['Ctrl+S','작업 파일 저장'],['Ctrl+K','철 찾기 (전체)'],['Ctrl+F','지금 화면의 찾기 칸'],['Ctrl+P','지금 화면에 맞는 인쇄'],['Alt+1 · Alt+8','탭 이동 (왼쪽부터 차례)'],['Ctrl+PageUp · Ctrl+PageDown','앞 탭 · 다음 탭'],['F1 · ?','이 목록']])}
  ${g('[입력]',[['Enter','저장하고 다음 철 (어느 칸에서든)'],['Tab · Shift+Tab','다음 칸 · 앞 칸'],['Ctrl+Z','방금 저장한 철 되돌리기 (제목 칸이 비어 있을 때)'],['Ctrl+D · Ctrl+\'','위 철의 같은 칸 값 넣기'],['F2','방금 저장한 철 고치기'],['Alt+↓','연도 1 늘리기'],['Alt+V','다음 권'],['Alt+X','칸 비우기'],['Alt+B · Alt+N','상자 담기 · 새 상자'],['Ctrl+Enter','저장하고 다음 철'],['Alt+T','다음 입력 칸으로'],['F4 · F6','위치(면·칸) 정하기 · 실물 대조'],['Esc','고치기 그만두기 (고친 것이 있으면 물음)']])}
  ${g('[목록 정리] 목록',[['↑ · ↓','줄 이동'],['Home · End','첫 줄 · 끝 줄'],['Enter · F2','그 철 고치기'],['Space','고르기 (일괄 바꾸기용)'],['Delete','지우기 (확인 후)']])}
  ${g('[목록 정리] 고치기 칸',[['Enter','저장하고 다음 줄'],['Alt+↑ · Alt+↓','앞 철 · 다음 철 (저장하고)'],['Ctrl+D · Ctrl+\'','위 철의 같은 칸 값 넣기'],['Esc','닫기 (고친 것이 있으면 물음)']])}
  ${g('확인 창',[['Enter','확인 (진한 버튼)'],['Esc','취소']])}
  ${g('검토 대기 · 대장 한 철씩',[['1 · 2 · 3','검토: 확정 · 되돌림 · 고치기 / 대장: 있음 · 없음 · 위치다름'],['→ · ←','건너뛰기 · 앞 철']])}
  </div>`,[{label:'닫기',v:null,cls:'p'}])}

document.addEventListener('keydown',e=>{
  if(e.isComposing||e.defaultPrevented)return;
  const k=e.key,ctrl=e.ctrlKey||e.metaKey,t=e.target;
  // 도움말
  if(k==='F1'||(k==='?'&&!ctrl&&!e.altKey&&!isTyping(t))){if(!kbModalOpen()){e.preventDefault();kbHelp()}return}
  /* v22: [목록 정리] 고치기 칸이 열려 있을 때도 도움말에 적힌 단축키가 되게 (예전엔 '창 열림'으로 보고 모두 무시) */
  if($('#drawer')?.classList.contains('on')&&!document.querySelector('#modal.on,#gs.on')){
    if(ctrl&&!e.altKey&&!e.shiftKey&&(k==='s'||k==='S'||e.code==='KeyS')){e.preventDefault();if(M&&!e.repeat)saveWork();return}
    if(e.altKey&&!ctrl&&(k==='ArrowUp'||k==='ArrowDown')){const b=$(k==='ArrowUp'?'#dPrev':'#dNext');if(b&&!b.disabled){e.preventDefault();b.click()}return}
    if(ctrl&&!e.altKey&&(k==='d'||k==='D'||e.code==='KeyD'||e.code==='Quote')){if(M&&kbCopyAbove(e))e.preventDefault();return}}
  if(kbModalOpen())return;                                   // 확인 창은 창 안에서 처리
  // 어디서나
  if(ctrl&&!e.altKey&&!e.shiftKey&&(k==='s'||k==='S'||e.code==='KeyS')){e.preventDefault();if(M&&!e.repeat)saveWork();return}
  if(ctrl&&!e.altKey&&!e.shiftKey&&(k==='f'||k==='F'||e.code==='KeyF')){if(!M)return;e.preventDefault();kbFind();return}
  if(ctrl&&!e.altKey&&!e.shiftKey&&(k==='p'||k==='P'||e.code==='KeyP')){if(!M)return;e.preventDefault();kbPrint();return}
  if(ctrl&&!e.altKey&&!e.shiftKey&&(k==='z'||k==='Z'||e.code==='KeyZ')){if(!M)return;if(kbUndo(e))e.preventDefault();return}
  if(ctrl&&!e.altKey&&(k==='PageDown'||k==='PageUp')){if(!M)return;e.preventDefault();kbGoTab(kbCurTabIdx()+(k==='PageDown'?1:-1));return}
  if(e.altKey&&!ctrl&&/^Digit[1-9]$/.test(e.code)){if(!M)return;const T=kbTabs();const i=+e.code.slice(5)-1;if(i<T.length){e.preventDefault();kbGoTab(i)}return}
  if(ctrl&&!e.altKey&&(k==='d'||k==='D'||e.code==='KeyD'||e.code==='Quote')){if(!M)return;if(kbCopyAbove(e))e.preventDefault();return}
  if(!M)return;
  // [입력] F2: 방금 저장한 철 고치기
  if(TAB==='input'&&k==='F2'){e.preventDefault();const L=live().filter(x=>x.shelf===M.cur.shelf&&!isLed(x)).sort((a,b)=>b.pos-a.pos);
    const id=(lastNew&&I.get(lastNew)&&!I.get(lastNew).del)?lastNew:(L[0]&&L[0].id);if(id)openEditAsk22(id);else toast('이 서가에 고칠 철이 없습니다');return}
  // [목록 정리] 고치기 칸: Alt+↑↓ 앞·다음 철
  if(TAB==='tidy'&&$('#drawer').classList.contains('on')&&e.altKey&&(k==='ArrowUp'||k==='ArrowDown')){const b=$(k==='ArrowUp'?'#dPrev':'#dNext');if(b&&!b.disabled){e.preventDefault();b.click()}return}
  // [목록 정리] 목록 키
  if(TAB==='tidy'&&!$('#drawer').classList.contains('on')&&!isTyping(t)&&!ctrl&&!e.altKey&&$('#tdWrap tbody tr[data-id]')&&!((k==='Enter'||k===' ')&&t.closest&&t.closest('button,a,summary,select,input,[role=tab]'))){  /* v32: 초점이 버튼에 있으면 Enter·Space는 그 버튼 */
    if(TD.filter==='rvq'&&/^[123]$|^ArrowRight$/.test(k))return;    // 검토 카드 키
    if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();kcMove(k==='ArrowDown'?1:-1)}
    else if(k==='Home'||k==='End'){e.preventDefault();kcMove(k==='Home'?'home':'end')}
    else if((k==='Enter'||k==='F2')&&$('#tdWrap tr.kc')/* v137: 검색·쪽 넘김으로 안 보이는 줄이 열리거나 지워졌음 */){e.preventDefault();openDrawer(TD.kc)}
    else if(k===' '&&TD.kc){e.preventDefault();const c=$(`#tdWrap input[data-c="${CSS.escape(TD.kc)}"]`);if(c)c.click()}
    else if(k==='Delete'&&$('#tdWrap tr.kc')){e.preventDefault();kcDelete()}
  }
});

$('#kbBtn').onclick=kbHelp;
