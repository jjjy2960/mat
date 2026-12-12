/* ===================== 출력 ===================== */
const SRC={org:['기관구분',it=>M.org||''],dept:['생산부서',it=>it.dept],box:['상자(묶음)번호',it=>it.box??''],serial:['일련번호',it=>it.serial??''],reg:['등록여부',it=>it.reg||'미등록'],regNo:['등록번호',it=>it.regNo],
  y1:['생산연도(시작)',it=>it.y1??''],y2:['생산연도(종료)',it=>it.y2??''],ret:['보존기간',it=>retL(it.ret)],task:['단위과제',it=>it.task],title:['기록물철 제목',it=>titleV(it)],exp:['보존기간 만료연도',it=>expiry(it)],
  opinion:['처리과 의견',it=>it.opinion],note:['비고',it=>[it.note,(it.cond||[]).join('·'),`임시번호 ${it.id}`].filter(Boolean).join(' / ')],
  id:['임시번호',it=>it.id],shelf:['서가',it=>it.shelf],vol:['권호',it=>it.vol],form:['형태',it=>it.form],cond:['상태',it=>(it.cond||[]).join(', ')]};
const TPL0=['org','dept','box','serial','reg','y1','y2','ret','task','title','exp','opinion','note'].map(k=>({k,name:SRC[k][0],on:true})).concat(['id','shelf','form'].map(k=>({k,name:SRC[k][0],on:false})));
function tpl(){if(!M.tpl){M.tpl=clone(TPL0)}for(const k of Object.keys(SRC))if(!M.tpl.some(c=>c.k===k))M.tpl.push({k,name:SRC[k][0],on:false});return M.tpl}
function renderTpl(){const T=tpl();$('#colTpl').innerHTML=`<div class="cr xs mut"><span>넣기</span><span>순</span><span>엑셀 열 이름</span><span>값</span><span>순서</span></div>`+T.map((c,i)=>`<div class="cr"><input type="checkbox" data-on="${i}" ${c.on?'checked':''} style="width:auto;min-height:0;justify-self:center"><span class="xs mut">${c.on?T.slice(0,i+1).filter(x=>x.on).length:''}</span><input type="text" data-nm="${i}" value="${esc(c.name)}"><span class="src">${esc(SRC[c.k][0])}</span><span class="row" style="gap:4px"><button class="btn s" data-up="${i}" ${i?'':'disabled'} aria-label="위로">▲</button><button class="btn s" data-dn="${i}" ${i<T.length-1?'':'disabled'} aria-label="아래로">▼</button></span></div>`).join('');
  const ch=()=>{M.tplT=now();markMeta()};
  $$('[data-on]').forEach(x=>x.onchange=()=>{T[+x.dataset.on].on=x.checked;ch();renderTpl()});
  $$('[data-nm]').forEach(x=>x.onchange=()=>{T[+x.dataset.nm].name=x.value.trim()||SRC[T[+x.dataset.nm].k][0];ch()});
  $$('[data-up]').forEach(x=>x.onclick=()=>{const i=+x.dataset.up;[T[i-1],T[i]]=[T[i],T[i-1]];ch();renderTpl()});
  $$('[data-dn]').forEach(x=>x.onclick=()=>{const i=+x.dataset.dn;[T[i+1],T[i]]=[T[i],T[i+1]];ch();renderTpl()})}
$('#tplReset').onclick=()=>{M.tpl=clone(TPL0);M.tplT=now();markMeta();renderTpl()};
const outScope=()=>($$('[name=outScope]').find(x=>x.checked)||{}).value||'ok';
let outScopeUser=false;
function outScopeInfo(){if(!M)return;const L=listItems(),k=L.filter(x=>x.ok).length;
  if(!outScopeUser){const want=isLedSurvey()&&LG()?'led':(!k&&L.length)?'all':'ok';const r=$$('[name=outScope]').find(x=>x.value===want);if(r&&!r.checked)r.checked=true}
  {const lr=$('#osLedW');if(lr){const on=isLedSurvey()&&!!LG();lr.classList.toggle('hide',!on);if(on)$('#osLed').textContent=`대장 점검: 실제 있는 철 전부 (${foundRows().length.toLocaleString()}철 · 대장 있음·위치다름 + 대장외)`;if(!on&&outScope()==='led'){const r=$$('[name=outScope]').find(x=>x.value==='all');if(r)r.checked=true}}}
  const n=outScope()==='led'?foundRows().length:outScope()==='ok'?k:L.length;$('#outForm').textContent=`목록대장 엑셀 저장 (${n.toLocaleString()}철)`;$('#outForm').disabled=!n;
  $('#osOk').textContent=`확정된 철만 (${k.toLocaleString()}철)`;$('#osAll').textContent=`지운 것 빼고 전부 (${L.length.toLocaleString()}철)`;
  const m=$('#outMsg');if(outScope()==='ok'&&!k&&L.length){m.className='sm warnmsg';m.textContent='아직 확정한 철이 없어 이대로면 빈 목록이 나옵니다. [목록 정리]에서 확정하거나, 확정 전 검토용이면 ‘지운 것 빼고 전부’를 고르세요.'}else if(m.classList.contains('warnmsg')){m.className='sm';m.textContent=''}}
$$('[name=outScope]').forEach(x=>x.addEventListener('change',()=>{outScopeUser=true;outScopeInfo()}));
/* 대장 점검 조사: 대장에서 찾은 철(있음·위치다름) + 대장외·권별 철 = 실제 서가에 있는 철 전부 */
const foundRows=()=>live().filter(x=>isLed(x)?(x.chk==='있음'||x.chk==='위치다름'):true);
function outRows(){const L=listItems();const R=outScope()==='led'?foundRows():outScope()==='ok'?L.filter(x=>x.ok):L;let o=($('#outSort')&&$('#outSort').value)||'auto';
  if(o.startsWith('p:')){const p=soPreset(o.slice(2));if(p)return R.sort(soCmp(p.keys));o='auto'}
  if(o==='auto')o=outScope()==='led'?'shelf':R.some(x=>x.serial!=null)?'serial':'shelf';
  const sh=(a,b)=>ncmp(a.shelf,b.shelf)||a.pos-b.pos;
  return R.sort({serial:(a,b)=>(a.serial??1e9)-(b.serial??1e9)||ncmp(a.box??'~',b.box??'~')||sh(a,b),shelf:sh,box:(a,b)=>ncmp(a.box??'~',b.box??'~')||sh(a,b),id:(a,b)=>ncmp(a.id,b.id),...SORT_DT}[o]||sh)}
async function xlsxSave(name,sheets){
  if(typeof ExcelJS==='undefined'){toast('엑셀 만들기 도구를 불러오지 못했습니다','w');return}
  const wb=new ExcelJS.Workbook();wb.creator='서가 목록 작성';wb.created=new Date();
  xlsxAddSheets(wb,sheets);
  const buf=await wb.xlsx.writeBuffer();download(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name)}
function xlsxAddSheets(wb,sheets){
  const thin={style:'thin',color:{argb:'FF999999'}};
  for(const sh of sheets){const ws=wb.addWorksheet(sh.name,{views:[{state:'frozen',ySplit:sh.title?2:1}],pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,margins:{left:.4,right:.4,top:.5,bottom:.5,header:.2,footer:.2}}});
    let r0=1;
    if(sh.title){ws.mergeCells(1,1,1,sh.cols.length);const c=ws.getCell(1,1);c.value=sh.title;c.font={bold:true,size:13};r0=2}
    const hr=ws.getRow(r0);sh.cols.forEach((c,i)=>{const cell=hr.getCell(i+1);cell.value=c.name;cell.font={bold:true};cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFEFEFEF'}};cell.border={top:thin,left:thin,bottom:thin,right:thin};cell.alignment={vertical:'middle',horizontal:'center',wrapText:true};ws.getColumn(i+1).width=c.w||12});
    hr.height=22;
    sh.rows.forEach((row,ri)=>{const r=ws.getRow(r0+1+ri);
      if(row&&row.grp!=null){ws.mergeCells(r0+1+ri,1,r0+1+ri,sh.cols.length);const c=r.getCell(1);c.value=row.grp;c.font={bold:true};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFE2EFED'}};c.border={top:thin,left:thin,bottom:thin,right:thin};return}
      row.forEach((v,i)=>{const cell=r.getCell(i+1);cell.value=(v===''||v==null)?null:v;cell.border={top:thin,left:thin,bottom:thin,right:thin};if(sh.cols[i].wrap)cell.alignment={wrapText:true,vertical:'top'}})});
    ws.pageSetup.printTitlesRow=`${r0}:${r0}`;
    ws.autoFilter={from:{row:r0,column:1},to:{row:r0,column:sh.cols.length}}}}
const WID={title:46,note:30,task:20,dept:14,opinion:16,org:14,box:9,serial:8,reg:9,y1:9,y2:9,ret:9,exp:10,id:10,shelf:9,vol:7,form:10,cond:14,regNo:14};
$('#outTransfer').onclick=async()=>{const R=outRows();if(!R.length){$('#outMsg').textContent=outScope()==='ok'?'확정된 철이 없습니다. [목록 정리]에서 확정하거나 ‘지운 것 빼고 전부’를 고르세요.':'철이 없습니다.';return}
  const T=tpl().filter(c=>c.on);
  const noSerial=R.filter(x=>x.serial==null).length,noBox=R.filter(x=>x.box==null||x.box==='').length;
  const nums=new Set(['serial','y1','y2','exp']);
  await xlsxSave(`이관목록_${fileSafe(M.name)}_${stamp()}.xlsx`,[
   {name:'이관목록',cols:T.map(c=>({name:c.name,w:WID[c.k]||12,wrap:['title','note','task'].includes(c.k)})),rows:R.map(it=>T.map(c=>{const v=SRC[c.k][1](it);return nums.has(c.k)&&v!==''&&v!=null&&!isNaN(+v)?+v:v}))},
   {name:'상자별 집계',cols:[{name:'상자번호',w:10},{name:'철 수',w:8},{name:'생산연도(종료) 범위',w:18},{name:'보존기간',w:14},{name:'단위과제',w:30,wrap:1},{name:'생산부서',w:20,wrap:1},{name:'일련번호 범위',w:14}],rows:boxSummary(R).map(b=>[b.no,b.n,b.yr,b.ret,b.task,b.dept,b.ser])}]);
  $('#outMsg').innerHTML=`${R.length}철을 저장했습니다.${noSerial?` <span style="color:var(--warn)">일련번호 없는 철 ${noSerial}개</span>`:''}${noBox?` <span style="color:var(--warn)">상자 없는 철 ${noBox}개</span>`:''}`};
/* key: 상자 번호를 읽는 함수 (포장 박스는 packOf), ser: 일련번호 (대장 철은 연번 lsn) */
function boxSummary(R,key=x=>x.box,ser=x=>x.serial){const g=new Map();for(const it of R){const bv=key(it);if(bv==null||bv==='')continue;const k=String(bv);let a=g.get(k);if(!a)g.set(k,a=[]);a.push(it)}
  return [...g.entries()].sort((a,b)=>ncmp(a[0],b[0])).map(([no,a])=>{const ys=a.map(x=>yNum(x.y2)||yNum(x.y1)).filter(Boolean),ss=a.map(ser).filter(x=>typeof x==='number');const u=f=>[...new Set(a.map(f).filter(Boolean))];
    /* 연도 ‘미상’은 숫자 계산에서 빼고 따로 표시 */
    const unk=a.some(x=>!(yNum(x.y2)||yNum(x.y1))&&(x.y2==='미상'||x.y1==='미상'));const y1s=a.map(x=>yNum(x.y1)||yNum(x.y2)).filter(Boolean);
    const yr0=ys.length?(Math.min(...ys)===Math.max(...ys)?String(Math.min(...ys)):`${Math.min(...ys)}~${Math.max(...ys)}`):'';
    return {no:/^\d+$/.test(no)?+no:no,n:a.length,items:a,y1:y1s.length?Math.min(...y1s):'',yr:unk?(yr0?yr0+', 미상':'미상'):yr0,ret:u(x=>retL(x.ret)).join(', '),task:u(x=>x.task).join(', '),dept:u(x=>x.dept).join(', '),ser:ss.length?`${Math.min(...ss)}~${Math.max(...ss)}`:'',ids:a.map(x=>x.id).sort(ncmp)}})}
$('#outWork').onclick=async()=>{const R=[...I.values()].sort((a,b)=>ncmp(a.shelf,b.shelf)||a.pos-b.pos);const ck=checks();
  const cols=[['임시번호','id',10],['서가','shelf',9],['서가 안 순서',null,8],['기록물철 제목','title',46],['권호','vol',7],['생산연도(시작)','y1',9],['생산연도(종료)','y2',9],['생산부서','dept',14],['단위과제','task',20],['보존기간',null,9],['보존기간 만료연도',null,10],['등록여부','reg',9],['등록번호','regNo',14],['형태','form',10],['상태',null,14],['비고','note',30],['상자번호','box',9],['일련번호','serial',8],['처리과 의견','opinion',16],['확정',null,6],['검사',null,24],['입력자','by',10],['입력 시각',null,16],['지움',null,6],...xCols(true).map(c=>[c.nice,'x:'+c.key,14])];
  const posIdx=new Map();const byS=new Map();for(const it of R){if(it.del)continue;const k=it.shelf;byS.set(k,(byS.get(k)||0)+1);posIdx.set(it.id,byS.get(k))}
  await xlsxSave(`작업목록_${fileSafe(M.name)}_${stamp()}.xlsx`,[{name:'작업목록',cols:cols.map(c=>({name:c[0],w:c[2],wrap:c[1]==='title'||c[1]==='note'})),rows:R.map(it=>cols.map(([n,k])=>{if(k&&k.startsWith('x:'))return (it.x||{})[k.slice(2)]??'';if(k)return it[k]??'';
    if(n==='서가 안 순서')return posIdx.get(it.id)||'';if(n==='보존기간')return retL(it.ret);if(n==='보존기간 만료연도')return expiry(it);if(n==='상태')return (it.cond||[]).join(', ');if(n==='확정')return it.ok?'확정':'';if(n==='검사')return (ck.flags.get(it.id)||[]).filter(f=>!['unok','rvq','nobox'].includes(f)).map(f=>FLAGS[f][0]).join(', ');if(n==='입력 시각')return fmtT(it.at);if(n==='지움')return it.del?'지움':'';return ''}))}]);
  toast('전체 작업목록을 저장했습니다')};
$('#outForm').onclick=async()=>{const R=outRows();if(R.length){M.outT=now();markMeta()}if(!R.length){$('#outMsg').textContent=outScope()==='ok'?'확정된 철이 없습니다. [목록 정리]에서 확정하거나 ‘지운 것 빼고 전부’를 고르세요.':'철이 없습니다.';return}
  const F=form(),t0=performance.now();$('#outMsg').textContent=`${R.length.toLocaleString()}철을 양식에 쓰는 중…`;await new Promise(r=>setTimeout(r,30));
  if(!await formXlsx(`${fileSafe(F.name)}_${fileSafe(M.name)}_${stamp()}.xlsx`,R,{}))return;
  const ck=checks(),bad=R.filter(x=>(ck.flags.get(x.id)||[]).some(f=>['need','year','tyear','ret'].includes(f))).length;
  $('#outMsg').innerHTML=`${R.length.toLocaleString()}철을 ‘${esc(F.name)}’ 양식으로 저장했습니다 (${((performance.now()-t0)/1000).toFixed(1)}초).${bad?` <span style="color:var(--warn)">보완 필요·연도·보존기간 문제가 있는 철 ${bad}개가 들어 있습니다.</span>`:''}`};
$('#outLedger').onclick=async()=>{const R=outRows();if(!R.length)return toast(outScope()==='ok'?'확정된 철이 없습니다 (왼쪽 범위에서 ‘전부’를 고르면 확정 안 된 철도 나갑니다)':'철이 없습니다','w');
  /* 양식에서 전수조사 결과 칸을 빼고 저장. 휴대폰 점검 관리자 화면 ‘대장 불러오기’가 이 머리글을 읽음 */
  await formXlsx(`2차대조용_대장_${fileSafe(M.name)}_${stamp()}.xlsx`,R,{ledger:true});toast(`${R.length}철을 2차 대조용 대장으로 저장했습니다`)};
function boxRange(){const s=$('#cvRange').value.trim();if(!s)return null;const set=new Set();for(const p of s.split(/[,\s]+/)){const m=/^(\d+)\s*[-~]\s*(\d+)$/.exec(p);if(m){for(let i=+m[1];i<=+m[2]&&i-+m[1]<2000;i++)set.add(String(i))}else if(p)set.add(p)}return set}
function coverHtml(b,half,kind='보존상자표지 (시행규칙 별표 6 참고 양식)'){return `<div class="cov${half?' half':''}"><table>
  <tr><th>기관명</th><td>${esc(M.org||'')}</td></tr>
  <tr><th>상자번호</th><td><span class="bn">${esc(b.no)}</span></td></tr>
  <tr><th>생산연도</th><td>${esc(b.yr)}</td></tr>
  <tr><th>보존기간</th><td>${esc(b.ret)}${b.ret.includes(',')?' <b>(섞임)</b>':''}</td></tr>
  <tr><th>단위과제</th><td>${esc(b.task)}</td></tr>
  <tr><th>생산부서</th><td>${esc(b.dept)}</td></tr>
  <tr><th>기록물철 수</th><td>${b.n}철${b.ser?` · 일련번호 ${esc(b.ser)}`:''}</td></tr>
 </table><div class="ft"><span>${esc(M.name)} · 임시번호 ${esc(b.ids[0])}${b.ids.length>1?' 외 '+(b.ids.length-1):''}<br>${esc(kind)} · ${fmtT(now()).slice(0,10)}</span></div></div>`}
function coverPages(B,per,kind){const pages=[];for(let i=0;i<B.length;i+=per)pages.push(`<div class="pg">${B.slice(i,i+per).map(b=>coverHtml(b,per===2,kind)).join('')}</div>`);return pages.join('')}
/* 상자별 철 목록. idc: 번호 칸 (이름, 값), ser: 일련 칸 값, ttl: 머리 이름 */
function listPages(B,o={}){const ser=o.ser||(x=>x.serial),idc=o.idc||['임시번호',x=>x.id],ttl=o.ttl||'상자';const pages=[];
  for(const b of B){const items=b.items.slice().sort((x,y)=>(ser(x)??1e9)-(ser(y)??1e9)||ncmp(x.shelf,y.shelf)||(x.pos||0)-(y.pos||0));
    for(let i=0;i<items.length;i+=40)pages.push(`<div class="pg"><div class="blist"><h1>${esc(ttl)} ${esc(b.no)} 기록물철 목록 ${items.length>40?`(${i/40+1}/${Math.ceil(items.length/40)})`:''}</h1><p style="font-size:3.2mm;margin:0 0 3mm">${esc(M.org||'')} · ${esc(M.name)} · ${b.n}철 · 생산연도 ${esc(b.yr)} · 보존기간 ${esc(b.ret)}</p><table><thead><tr><th>${o.serName||'일련'}</th><th>${esc(idc[0])}</th><th>기록물철 제목</th><th>생산연도</th><th>보존기간</th><th>단위과제</th><th>생산부서</th></tr></thead><tbody>${items.slice(i,i+40).map(x=>`<tr><td>${esc(ser(x)??'')}</td><td>${esc(idc[1](x))}</td><td>${esc(titleV(x))}</td><td>${x.y1&&x.y2&&x.y1!==x.y2?`${x.y1}~${x.y2}`:esc(x.y2||x.y1||'')}</td><td>${esc(retL(x.ret))}</td><td>${esc(x.task)}</td><td>${esc(x.dept)}</td></tr>`).join('')}</tbody></table></div></div>`)}
  return pages}
$('#cvPrint').onclick=()=>{const rg=boxRange();const B=boxSummary(listItems()).filter(b=>!rg||rg.has(String(b.no)));if(!B.length){$('#cvMsg').textContent='상자 번호가 있는 철이 없습니다.';return}
  $('#cvMsg').textContent=`상자 ${B.length}개 표지`;doPrint(coverPages(B,+$('#cvPer').value))};
$('#blPrint').onclick=()=>{const rg=boxRange();const B=boxSummary(listItems()).filter(b=>!rg||rg.has(String(b.no)));if(!B.length){$('#cvMsg').textContent='상자 번호가 있는 철이 없습니다.';return}
  const pages=listPages(B);$('#cvMsg').textContent=`상자 ${B.length}개 목록 (${pages.length}쪽)`;doPrint(pages.join(''))};
function renderOut(){if(!M)return;renderAudit();renderTpl();rpRender();exRender();renderSort();soFillSelect($('#outSort'));$('#outFormName').textContent=`${form().name} · ${form().cols.length}열`;
  const L=listItems();outScopeInfo();const t0=dayStart();const S=shelfList();const cnt=new Map();for(const it of L)cnt.set(it.shelf,(cnt.get(it.shelf)||0)+1);
  const mx=Math.max(1,...cnt.values());
  const byDev=new Map();for(const it of L){if(it.at<t0)continue;const k=it.by||'?';byDev.set(k,(byDev.get(k)||0)+1)}
  const all=[...new Set([...S.map(s=>s.id),...cnt.keys()])].sort(ncmp);
  $('#progress').innerHTML=`<div class="kpis"><div class="kpi"><b>${L.length.toLocaleString()}</b><span>철</span></div><div class="kpi"><b>${L.filter(x=>x.ok).length.toLocaleString()}</b><span>확정</span></div><div class="kpi"><b>${new Set(L.map(x=>x.box).filter(x=>x!=null&&x!=='')).size}</b><span>상자</span></div><div class="kpi"><b>${S.filter(s=>s.done).length}/${S.length}</b><span>끝낸 서가</span></div></div>
   <h3>오늘 입력자별</h3><div class="bars">${[...byDev.entries()].sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="br"><span>${esc(k)}</span><span class="tr"><i style="width:${v/Math.max(...byDev.values())*100}%"></i></span><span>${v}철</span></div>`).join('')||'<p class="sm mut">오늘 입력 없음 (다른 PC는 작업 파일을 합쳐야 보입니다)</p>'}</div>
   <h3>서가별</h3><div class="bars scroll" style="max-height:320px">${all.map(k=>`<div class="br"><span>${esc(k||'(서가 없음)')} ${M.shelves[k]&&M.shelves[k].done?'✓':''}</span><span class="tr"><i style="width:${(cnt.get(k)||0)/mx*100}%"></i></span><span>${cnt.get(k)||0}철</span></div>`).join('')}</div>`}


/* ===================== 일일 작업 보고 ===================== */
const ymdOf=t=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const hmOf=t=>{const d=new Date(t);return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
/* 서가 번호 묶음: 01-01, 01-02, 01-03, 02-01 → “01-01~01-03, 02-01” (같은 서가 줄에서 칸 번호가 이어진 것끼리) */
function shelfRanges(ids){const P=k=>{const m=/^(.+?)([-_.\s])(\d+)$/.exec(k);return m?{rk:m[1],n:+m[3]}:{rk:k,n:null}};
  const xs=[...new Set(ids)].filter(Boolean).sort(ncmp);const out=[];let st=null,pv=null;
  for(const k of xs){if(st!=null){const a=P(pv),b=P(k);if(a.n!=null&&b.n!=null&&a.rk===b.rk&&b.n===a.n+1){pv=k;continue}out.push(st===pv?st:`${st}~${pv}`)}st=pv=k}
  if(st!=null)out.push(st===pv?st:`${st}~${pv}`);return out.join(', ')}
function rpData(day){const d0=new Date(day+'T00:00:00').getTime(),d1=d0+864e5;const L=listItems(),ck=checks();
  const K=live().filter(x=>x.dev==='LEDGER'&&x.chk&&x.cAt>=d0&&x.cAt<d1);const kb=new Map();
  for(const x of K){const k=x.cBy||'?';const g=kb.get(k)||{who:k,n:0,'있음':0,'없음':0,'위치다름':0,sh:[],a:1e15,b:0};g.n++;g[x.chk]=(g[x.chk]||0)+1;g.sh.push(x.shelf||'');g.a=Math.min(g.a,x.cAt);g.b=Math.max(g.b,x.cAt);kb.set(k,g)}
  const D=L.filter(x=>x.at>=d0&&x.at<d1);const by=new Map();
  for(const x of D){const k=x.by||'?';const g=by.get(k)||{who:k,n:0,sh:[],a:1e15,b:0};g.n++;g.sh.push(x.shelf);g.a=Math.min(g.a,x.at);g.b=Math.max(g.b,x.at);by.set(k,g)}
  const S=shelfList();const doneDay=S.filter(s=>s.done&&s.done>=d0&&s.done<d1);const doneAll=S.filter(s=>s.done&&s.done<d1);
  const fl=k=>D.filter(x=>(ck.flags.get(x.id)||[]).includes(k)).length;
  return {day,D,K,kwho:[...kb.values()].sort((a,b)=>b.n-a.n),who:[...by.values()].sort((a,b)=>b.n-a.n),doneDay,doneAll,S,cum:L.filter(x=>x.at<d1).length,ok:L.filter(x=>x.ok).length,
    boxes:new Set(L.map(x=>x.box).filter(x=>x!=null&&x!=='')).size,iss:[['보완 필요',fl('need')],['연도 이상',fl('year')],['제목 연도와 다름',fl('tyear')],['보존기간 미정',fl('ret')]],note:(M.rptNote||{})[day]||''}}
function rpDay(){return $('#rpDate').value||ymdOf(now())}
function rpRender(){if(!M)return;if(!$('#rpDate').value)$('#rpDate').value=ymdOf(now());const r=rpData(rpDay());$('#rpNote').value=r.note;
  const ks=r.K.length?` · 대장 점검 <b>${r.K.length.toLocaleString()}철</b>`:'';
  $('#rpSum').innerHTML=r.D.length||r.K.length?`이날 입력 <b>${r.D.length.toLocaleString()}철</b> · 입력자 ${r.who.length}명${ks} · 끝낸 서가 ${r.doneDay.length}개 · 누적 입력 ${r.cum.toLocaleString()}철`:'<span class="mut">이날 입력·점검한 철이 없습니다.</span>'}
$('#rpDate').onchange=rpRender;
$('#rpNote').oninput=()=>{M.rptNote=M.rptNote||{};const v=$('#rpNote').value;if(v)M.rptNote[rpDay()]=v;else delete M.rptNote[rpDay()];markMeta()};
$('#rpPrint').onclick=()=>{const r=rpData(rpDay());const pct=r.S.length?Math.round(r.doneAll.length/r.S.length*100):0;
  const td=v=>`<td>${v}</td>`;
  doPrint(`<div class="pg"><div class="blist rpt"><h1>일일 작업 보고 · ${esc(r.day)}</h1><p style="font-size:3.4mm;margin:0 0 4mm">${esc(M.org||'')} · ${esc(M.name)}</p>
   <h2>1. 이날 입력</h2><table><thead><tr><th>입력자</th><th>철 수</th><th>서가</th><th>시간</th></tr></thead><tbody>${r.who.map(g=>`<tr>${td(esc(g.who))}${td(g.n.toLocaleString())}${td(esc(shelfRanges(g.sh)))}${td(hmOf(g.a)+'~'+hmOf(g.b))}</tr>`).join('')||'<tr><td colspan="4">입력 없음</td></tr>'}
   <tr><th>합계</th><th>${r.D.length.toLocaleString()}</th><th colspan="2">끝낸 서가: ${esc(shelfRanges(r.doneDay.map(s=>s.id)))||'없음'}</th></tr></tbody></table>
   ${r.K.length?`<h2>1-2. 이날 대장 점검</h2><table><thead><tr><th>점검자</th><th>철 수</th><th>있음</th><th>없음</th><th>위치다름</th><th>서가</th><th>시간</th></tr></thead><tbody>${r.kwho.map(g=>`<tr>${td(esc(g.who))}${td(g.n.toLocaleString())}${td(g['있음'])}${td(g['없음'])}${td(g['위치다름'])}${td(esc(shelfRanges(g.sh)))}${td(hmOf(g.a)+'~'+hmOf(g.b))}</tr>`).join('')}<tr><th>합계</th><th>${r.K.length.toLocaleString()}</th><th colspan="5"></th></tr></tbody></table>`:''}
   <h2>2. 확인이 필요한 철 (이날 입력분)</h2><table><tbody><tr>${r.iss.map(([n,v])=>`<th>${n}</th><td>${v}</td>`).join('')}</tr></tbody></table>
   <h2>3. 누적</h2><table><tbody><tr><th>입력한 철</th><td>${r.cum.toLocaleString()}</td><th>끝낸 서가</th><td>${r.doneAll.length} / ${r.S.length} (${pct}%)</td><th>확정(현재)</th><td>${r.ok.toLocaleString()}</td><th>상자(현재)</th><td>${r.boxes}</td></tr></tbody></table>
   <h2>4. 특이사항</h2><div class="rptnote">${esc(r.note).replace(/\n/g,'<br>')||'&nbsp;'}</div>
   <p class="ft">만든 때 ${esc(fmtT(now()))} · 서가 목록 작성 ${esc(VER)}</p></div></div>`)};
$('#rpXlsx').onclick=async()=>{const r=rpData(rpDay());
  await xlsxSave(`일일보고_${fileSafe(M.name)}_${r.day}.xlsx`,[
   {name:'입력자별',title:`일일 작업 보고 ${r.day} · ${M.org||''} ${M.name}`,cols:[{name:'입력자',w:14},{name:'철 수',w:8},{name:'서가',w:40,wrap:1},{name:'처음',w:8},{name:'마지막',w:8}],
    rows:r.who.map(g=>[g.who,g.n,shelfRanges(g.sh),hmOf(g.a),hmOf(g.b)]).concat([['합계',r.D.length,'끝낸 서가: '+(shelfRanges(r.doneDay.map(s=>s.id))||'없음'),'','']])},
   {name:'요약',cols:[{name:'항목',w:22},{name:'값',w:40,wrap:1}],rows:[...r.iss.map(([n,v])=>['이날 '+n,v]),['누적 입력',r.cum],['끝낸 서가',`${r.doneAll.length} / ${r.S.length}`],['확정(현재)',r.ok],['상자(현재)',r.boxes],['특이사항',r.note]]},
   {name:'이날 입력한 철',cols:[{name:'임시번호',w:10},{name:'서가',w:9},{name:'기록물철 제목',w:46,wrap:1},{name:'생산연도(시작)',w:9},{name:'생산연도(종료)',w:9},{name:'생산부서',w:14},{name:'단위과제',w:20},{name:'보존기간',w:9},{name:'입력자',w:10},{name:'입력 시각',w:8}],
    rows:r.D.slice().sort((a,b)=>a.at-b.at).map(x=>[x.id,x.shelf,titleV(x),x.y1??'',x.y2??'',x.dept||'',x.task||'',retL(x.ret),x.by||'',hmOf(x.at)])},
   ...(r.K.length?[{name:'이날 대장 점검',cols:[{name:'점검자',w:12},{name:'철 수',w:8},{name:'있음',w:8},{name:'없음',w:8},{name:'위치다름',w:9},{name:'서가',w:40,wrap:1},{name:'처음',w:8},{name:'마지막',w:8}],
    rows:r.kwho.map(g=>[g.who,g.n,g['있음'],g['없음'],g['위치다름'],shelfRanges(g.sh),hmOf(g.a),hmOf(g.b)]).concat([['합계',r.K.length,'','','','','','']])}]:[])])};

/* ===================== 보존기간 경과 목록 ===================== */
function exRows(){const Y=+$('#exYear').value||THIS_YEAR,w=$('#exWhat').value;const L=listItems();let skip=0;const R=[];
  for(const x of L){const e=expiry(x);if(typeof e!=='number'){if(x.ret!=='영구'&&x.ret!=='준영구')skip++;continue}
    if(e<Y||(w==='pastNow'&&e===Y))R.push({x,e,st:e<Y?'경과':`${Y}년 말 끝남`,over:Y-e})}
  R.sort((a,b)=>SORT_DT.dept(a.x,b.x));return {Y,R,skip}}
function exRender(){if(!M)return;if(!$('#exYear').value)$('#exYear').value=THIS_YEAR;const {Y,R,skip}=exRows();
  $('#exSum').innerHTML=`${Y}년 기준 <b>${R.length.toLocaleString()}철</b>${skip?` <span class="mut">· 연도·보존기간을 몰라 계산 못 한 철 ${skip.toLocaleString()}</span>`:''}`}
$('#exYear').oninput=exRender;$('#exWhat').onchange=exRender;
$('#exXlsx').onclick=async()=>{const {Y,R}=exRows();if(!R.length)return toast('해당하는 철이 없습니다','w');
  await xlsxSave(`보존기간경과_${fileSafe(M.name)}_${Y}.xlsx`,[{name:'보존기간 경과',title:`보존기간 경과 기록물 (${Y}년 기준) · ${M.org||''} ${M.name}`,
   cols:[{name:'생산부서',w:14},{name:'단위과제',w:20},{name:'기록물철 제목',w:46,wrap:1},{name:'생산연도(시작)',w:9},{name:'생산연도(종료)',w:9},{name:'보존기간',w:9},{name:'만료연도',w:9},{name:'구분',w:12},{name:'경과 연수',w:8},{name:'임시번호',w:10},{name:'서가',w:9},{name:'상자',w:7},{name:'평가 의견',w:16}],
   rows:R.map(({x,e,st,over})=>[x.dept||'',x.task||'',titleV(x),x.y1??'',x.y2??'',retL(x.ret),e,st,st==='경과'?over:'',x.id,x.shelf,x.box??'',''])}])};

