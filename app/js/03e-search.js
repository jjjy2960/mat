/* ===================== 전체 검색 (Ctrl+K) ===================== */
/* 제목·임시번호·연번·등록번호·부서·단위과제로 어느 화면에서든 철을 찾아 그 철로 바로 갑니다 */
const gsN=s=>String(s??'').toLowerCase().replace(/\s+/g,'');
function gsFind(q){const n=gsN(q);if(!n)return [];const out=[],num=/^\d+$/.test(n)?+n:null;
  for(const it of I.values()){if(it.del)continue;let sc=0;
    const id=gsN(it.id),se=gsN(isLed(it)?it.lsn:it.serial),ti=gsN(titleV(it));
    if(id===n||(isLed(it)&&se===n))sc=100;
    else if(num!=null&&!isLed(it)&&it.n===num)sc=90;
    else if(num==null&&id.endsWith(n)&&/\d/.test(n)&&n.length>=2)sc=80;
    else if(ti.startsWith(n))sc=60;
    else if(ti.includes(n))sc=50;
    else if(gsN(it.regNo)===n)sc=45;
    else if(gsN(it.dept).includes(n)||gsN(it.task).includes(n))sc=20;
    if(sc)out.push([sc,it])}
  out.sort((a,b)=>b[0]-a[0]||ncmp(a[1].shelf,b[1].shelf)||ncmp(a[1].id,b[1].id));
  return out}
const gsKind=it=>isLed(it)?'대장':it.ledOf?'권별':LG()?'대장외':'목록';
function gsGo(it){
  if(isLed(it)){go('check');CKS.shelf=it.shelf||'(서가 없음)';CKS.flt='all';CKS.q='';renderCheck()}
  else{go('input');openEdit(it.id)}
  setTimeout(()=>{const r=document.querySelector(`tr[data-id="${CSS.escape(it.id)}"]`);if(r){r.scrollIntoView({block:'center'});r.classList.remove('fresh');void r.offsetWidth;r.classList.add('fresh')}},60)}
let gsOpen=false;
async function gsShow(){if(!M||gsOpen||document.querySelector('#modal.on'))return;gsOpen=true;
  const p=modal(`<h3>찾기</h3><label class="fld"><span>제목 일부, 임시번호(A-0042 또는 42), 연번, 부서·단위과제</span><input id="gsQ" autocomplete="off" placeholder="예: 인사기록 / A-0042 / 7452"></label>
    <div id="gsR" class="gsr" role="listbox" aria-label="찾은 철"></div><p class="xs mut" style="margin:6px 0 0">↑↓로 고르고 Enter, 닫기는 Esc · 어디서든 Ctrl+K</p>`,[{label:'닫기',v:null}]);
  const q=$('#gsQ'),R=$('#gsR');let hits=[],sel=0;
  const paint=()=>{const n=hits.length;
    R.innerHTML=!q.value.trim()?'':n?`${hits.slice(0,30).map(([s,it],i)=>`<button type="button" class="gsi${i===sel?' on':''}" data-i="${i}" role="option" aria-selected="${i===sel}"><span class="idt">${esc(isLed(it)?'연번 '+(it.lsn??''):it.id)}</span><span class="t">${esc(titleV(it))||'(제목 없음)'}</span><span class="xs mut">${esc(gsKind(it))} · 서가 ${esc(it.shelf||'-')}${it.y2||it.y1?' · '+esc(it.y2||it.y1):''}${isLed(it)&&it.chk?' · '+esc(it.chk):''}</span></button>`).join('')}${n>30?`<p class="xs mut">${n.toLocaleString()}건 중 30건만 보입니다. 더 자세히 적으세요.</p>`:''}`:'<p class="sm mut">찾은 철이 없습니다.</p>';
    $$('.gsi',R).forEach(b=>b.onclick=()=>pick(+b.dataset.i))};
  const pick=i=>{const h=hits[i];if(!h)return;const b=$('#modalBox .acts button');if(b)b.click();gsGo(h[1])};
  q.addEventListener('input',()=>{const v=q.value.trim();hits=gsFind(v);sel=0;paint()});
  q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(sel+1,Math.min(hits.length,30)-1);paint()}
    else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(sel-1,0);paint()}
    else if(e.key==='Enter'){e.preventDefault();pick(sel)}});
  setTimeout(()=>q.focus(),0);
  await p;gsOpen=false}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&(e.key==='k'||e.key==='K')){e.preventDefault();gsShow()}});
{const b=document.getElementById('gsBtn');if(b)b.onclick=()=>gsShow()}
