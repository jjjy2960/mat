/* ===================== 시작 ===================== */
/* [시작] 순서 안내: 데이터로 끝난 단계를 보이고 다음 단계로 보냄 */
/* 대장 점검 조사: 대장 불러오기 → 서가별 점검 → (대장외 입력) → (이동) → 결과 엑셀. 괄호 단계는 있으면 하는 것 */
const isLedSurvey=()=>!!M&&(M.kind==='ledger'||!!LG());
/* v124: 이어받은 사람에게 앞사람이 하던 자리를 알림. [다음: 서가별 점검]은 첫 서가부터 열려 어디까지 했는지 찾아야 했음 */
function last124(X){let z=null;for(const x of X.L)if(x.chk&&x.cAt&&(!z||x.cAt>z.cAt))z=x;if(!z)return '';
  const s=z.shelf||'(서가 없음)',A=X.by.get(s)||[],n=A.filter(x=>x.chk).length,end=n===A.length,to=end?nextLed117(s):s;
  return `<p class="last124 sm"><span>마지막 점검: <b>${esc(s)}</b> · ${esc(z.cBy||'이름 없음')} · ${fmtT(z.cAt).slice(5,16)} · ${end?'이 서가 점검 끝':n+'/'+A.length+'철'}</span>${to?`<button class="btn s" data-last124="${esc(to)}">${end?'다음 서가 '+esc(to):esc(to)+' 이어서 점검'}</button>`:''}</p>`}
function ledStepsHtml(L){const G=LG();const X=G?ledIndex():null;const a=X?ledStats(X.L):null;const P=live().filter(x=>x.to);const mvd=P.filter(x=>x.mvd).length;
  const S=[['대장 불러오기','check',!!G,G?a.n.toLocaleString()+'철':'',0],
    ['서가별 점검','check',!!G&&a.done===a.n&&a.n>0,G?`${pctS(a.done,a.n)}% · ${a.done.toLocaleString()}/${a.n.toLocaleString()}`:'',0],
    ['대장외 입력','input',L.length>0,L.length?L.length.toLocaleString()+'철':'없으면 건너뜀',1],
    ['이동','move',P.length>0&&mvd===P.length,P.length?`${mvd}/${P.length}철`:'옮길 때만',1],
    ['결과 엑셀',uiMode()==='field'?'out':'check'/* v142: 현장 모드에서는 엑셀 단추가 없는 점검 화면으로 갔음 → 관리 모드 안내 */,!!M.ckOutT,M.ckOutT?fmtT(M.ckOutT).slice(5,10):'',0]];
  let nx=S.findIndex(x=>!x[2]&&!x[4]);if(nx<0)nx=4;
  return `<ol class="steps steps5">${S.map((x,i)=>`<li class="${x[2]?'ok':''}${i===nx?' now':''}${x[4]&&!x[2]?' opt':''}"><button class="stp" data-go="${x[1]}"><span class="n">${x[2]?'✓':i+1}</span><span>${x[0]}${x[3]?` <small>${x[3]}</small>`:''}</span></button></li>`).join('')}</ol>
   <div class="row" style="margin-top:10px"><button class="btn p" data-go="${S[nx][1]}" id="goNext">다음: ${S[nx][0]} →</button>${G?'<button class="btn" data-go="input" id="goInput">대장에 없는 철 입력</button>':''}</div>${X&&a.done<a.n?last124(X):''}`}
function stepsHtml(L,shelves,okN){if(isLedSurvey())return ledStepsHtml(L);const lab=Object.values(M.labels||{}).some(v=>(v.to||0)>0);
  const S=[['양식 확인','codes',!!M.formT||!!M.forms?.base||L.length>0||shelves.length>0||((Array.isArray(M.codes)?M.codes.length:M.codes?.tasks?.length||0))>0,''],['서가·칸 만들기','shelf',shelves.length>0,shelves.length?shelves.length+'개':''],
    ['임시라벨 출력','labels',lab,!lab&&L.length?'출력 기록 없음':'',!lab&&L.length>0]/* v104: 라벨을 한 장도 안 뽑아도 철을 저장하면 ✓가 되어, 바로 아래 '아직 출력하지 않았습니다'와 서로 어긋났음. 뽑은 기록이 없으면 건너뛴 단계(점선)로 */,['입력','input',L.length>0,L.length?L.length.toLocaleString()+'철':''],
    ['정리·확정','tidy',L.length>0&&okN===L.length,L.length?`${okN.toLocaleString()}/${L.length.toLocaleString()}`:''],['출력','out',!!M.outT,M.outT?fmtT(M.outT).slice(5,10):'']];
  let nx=S.findIndex(x=>!x[2]&&!x[4]);if(nx<0)nx=5;if(uiMode()==='field'&&!FIELD_TABS.list.includes(S[nx][1]))nx=3;
  return `<ol class="steps">${S.map((x,i)=>`<li class="${x[2]?'ok':''}${i===nx?' now':''}${x[4]?' opt':''}"><button class="stp" data-go="${x[1]}"><span class="n">${x[2]?'✓':i+1}</span><span>${x[0]}${x[3]?` <small>${x[3]}</small>`:''}</span></button></li>`).join('')}</ol>
   ${prep35()}
   <div class="row" style="margin-top:10px"><button class="btn p" data-go="${S[nx][1]}" id="goNext">다음: ${S[nx][0]} →</button>${S[nx][1]!=='input'&&L.length?'<button class="btn" data-go="input" id="goInput">입력 계속</button>':''}</div>`}
/* v35 A5: 처음 가는 날 확인 두 줄 — 이 기기 라벨을 몇 번까지 찍었나, 기기마다 기호가 다른가 (새 칸 없이 있는 자료만 읽음) */
function prep35(){const code=M.dev?.code;if(!code)return '';const to=M.labels?.[code]?.to||0,pn=parseId(M.cur?.next||''),nx=pn?.code===code?pn.n:parseId(nextFree(code,1)).n;/* v135: 다음 번호가 다른 기호(예: B-0040)면 그 숫자로 A 라벨 남은 장수를 셌음 */
  const lab=to?`라벨 <b>${esc(fmtId(code,to))}</b>까지 출력 · 남은 ${Math.max(0,to-nx+1).toLocaleString()}장`:'이 기기 기호 <b>'+esc(code)+'</b> 라벨을 아직 출력하지 않았습니다';
  const by=new Map();for(const d of Object.values(M.devs||{})){if(!d?.code)continue;const a=by.get(d.code)||new Set();a.add(d.name||'');a.n=(a.n||0)+1;by.set(d.code,a)}
  const same=[...by].filter(([,a])=>a.size===1&&a.n>1);/* v135: 이름까지 같은 두 기기가 같은 기호를 써도 '겹침 없음'이었음. 같은 기기를 다시 시작해도 기록이 둘이 되므로 경고가 아니라 사실만 알림 */
  const dup=[...by].filter(([,a])=>a.size>1);
  const dev=dup.length?`<span style="color:var(--warn)">⚠ 기호 ${dup.map(([c,a])=>esc(c)+'('+[...a].map(esc).join('·')+')').join(', ')}를 여러 기기가 씁니다. 한쪽 기기 기호를 바꾸세요</span>`
    :`기기 기호 ${[...by].map(([c,a])=>'<b>'+esc(c)+'</b> '+[...a].map(esc).join('·')).join(', ')||esc(code)} · ${same.length?`<b>기호 ${same.map(([c,a])=>esc(c)).join(', ')}를 쓴 기기 기록이 둘 이상입니다.</b> 기기를 두 대 쓰면 한쪽 기호를 바꾸세요 (한 대로 다시 시작한 것이면 괜찮습니다)`:'겹침 없음'}`;
  /* v36 C2: 여러 기기면 다른 기기 자료를 언제 합쳤는지 — 오늘 나가기 전에 최신 작업 파일로 시작했는지 보게 */
  const others=Object.entries(M.devs||{}).filter(([k])=>k!==M.dev.id);
  const syn=others.length?'<li>'+others.map(([k,d])=>{const s=M.sync?.[k];return esc(d.name||d.code||'다른 기기')+' 자료 '+(s?.l?'합친 때 '+fmtT(s.l).slice(5,16):'<span style="color:var(--warn)">아직 안 합침</span>')}).join(' · ')+' <span class="xs">(나가기 전에 관리 PC의 최신 작업 파일을 합치세요)</span></li>':'';
  return `<ul class="prep35 sm"><li>${lab}</li><li>${dev}</li>${syn}</ul>`}
/* 오늘 할 일: 지금 해야 할 일만 카드로. 할 일이 없는 카드는 숨김 */
const TODO_DAYS=CFG.lateDays; /* v47: CFG */
function todoCards(){const C=[],t0=dayStart(),me=M.dev.id,led=isLedSurvey()&&!!LG();
  const mine=myRacks();
  if(mine.length){const sh=rackGroups().filter(g=>mine.includes(g[0])).flatMap(g=>g[1].map(x=>x.s));let fin,nx,tot=sh.length;
    /* v39: 대장 조사는 대장 철이 있는 칸만 셈(분모에 빈 칸이 들어가 '3 / 10칸 끝'과 '모두 끝냈습니다'가 함께 나왔음, 점검 지도와 숫자도 달랐음) */
    if(led){const by=ledIndex().by;const st=s=>{const a=by.get(s.id)||[];return a.length>0&&a.every(x=>x.chk)};const sh2=sh.filter(s=>(by.get(s.id)||[]).length);tot=sh2.length;fin=sh2.filter(st).length;nx=sh2.find(s=>!st(s))}
    else{fin=sh.filter(s=>s.done).length;nx=sh.find(s=>!s.done)}
    C.push({k:'rack',t:'내 서가',b:`${fin} / ${tot}칸 완료`,s:nx?`다음 칸 ${esc(nx.id)} · 배정 ${esc(mine.join(', '))}`:tot?'배정된 칸을 모두 완료했습니다':`배정된 서가 ${esc(mine.join(', '))}에 대장 철이 없습니다`/* v135: 하나도 안 했는데 '모두 완료'라고 했음 */,btn:nx?(led?'점검하기':'입력하기'):'',lv:nx||!tot?'':'ok',
      act:nx?()=>{if(led){CKS.view='chk';CKS.shelf=nx.id;CKS.cid='';CKS.hist=[];go('check')}else setShelf(nx.id).then(ok=>{if(ok!==false)go('input')})}:null})}
  for(const c of rvTodo())C.push(c);
  /* v144: 두 사람이 다르게 적은 값을 정하지 않은 채 엑셀로 내보내도 어디에도 말이 없었음 */
  if(!READONLY&&!LOCK_LOST)sameConf124();/* 다시 점검해 값이 같아진 것은 합칠 때까지 기다리지 않고 뺌 */
  {const f=(M.fconf||[]).length,n=f+M.conflicts.length;if(n&&uiMode()!=='field')C.push({k:'fconf',t:'두 사람이 다르게 적음',b:`${n.toLocaleString()}건`,s:'정하기 전에는 지금 보이는 값이 엑셀에 나갑니다',btn:'고르기',lv:'w',act:()=>{TD.filter=f?'fconf':'conf';TD.page=0;TD.q='';TD.sel.clear();go('tidy')}})}
  {const ck=checks();let n=0,my=0;const myIds=[];for(const [id,it] of I){if(!isLed(it)&&!it.del&&ck.flags.get(id)?.includes('need')){n++;if(it.dev===me){my++;myIds.push(id)}}}
   /* v62: 현장 모드는 [목록 정리]를 못 여니 [고치기]가 알림만 띄웠음 → 내 철을 [입력]에서 하나씩 엶. 내 철이 없으면 단추 없음 */
   const fld=uiMode()==='field';
   if(n)C.push({k:'need',t:'제목·연도 빠짐',b:`${n.toLocaleString()}철`,s:my?`그중 내가 입력한 철 ${my}철`:fld?'다른 입력자의 철입니다 (관리 PC에서 고칩니다)':'다른 입력자의 철입니다',btn:fld&&!my?'':'고치기',lv:'w',act:fld?(my?()=>fixOpen62(myIds):null):()=>{TD.filter='need';TD.page=0;TD.q='';TD.sel.clear();/* v137: 앞서 찾은 말이 남아 0철로 보였음 */go('tidy')}});
   /* v142: '보완 필요'만 고치면 다 된 줄 알았음. 보존기간이 빈 철은 [목록 정리]에만 있었음 */
   if(!fld){let r=0;for(const [id,it] of I)if(!isLed(it)&&!it.del&&ck.flags.get(id)?.includes('ret'))r++;
    if(r)C.push({k:'ret',t:'보존기간 안 적음',b:`${r.toLocaleString()}철`,s:'보존기간을 비웠거나 ‘모름’으로 적은 철입니다'/* v144 */,btn:'채우기',act:()=>{TD.filter='ret';TD.page=0;TD.q='';TD.sel.clear();go('tidy')}})}}
  {const late=Object.entries(M.devs||{}).filter(([k])=>k!==me).map(([k,d])=>{const s=M.sync&&M.sync[k];return {n:d.name||d.code||'다른 기기',d:s?Math.floor((now()-(s.l||0))/864e5):null}}).filter(x=>x.d==null||x.d>=TODO_DAYS);
   if(late.length)C.push({k:'sync',t:'합치기',b:`${late.length}대`,s:late.map(x=>`${esc(x.n)} ${x.d==null?'아직 안 합침':x.d+'일째'}`).join(' · '),btn:dirSupported()&&dirh?'폴더에서 합치기':'작업 파일 불러오기',lv:'w',
     act:async()=>{if(dirSupported()&&dirh)return dirMerge(false);const fs=await pickFiles('.json,.jsonl,.zip,application/json',true);if(fs.length)importWork(fs)}})}
  if(fsh&&!fshOk)C.push({k:'fs',t:'자동 저장 파일',b:'끊김',s:'브라우저를 다시 열면 한 번 연결해야 합니다',btn:'다시 연결',lv:'w',act:fsReconnect});
  /* v135: 이름을 고치면 그날 점검한 것이 0이 되어 아래 '오늘 파일로 저장 안 함'이 사라졌음 → 이 기기가 쓰던 이름도 셈(다른 기기가 쓰는 이름은 뺌) */
  const them=new Set(Object.entries(M.devs||{}).filter(([k])=>k!==me).map(([,d])=>d.name)),mineN=new Set([M.dev.name,...(M.dev.was||[]).filter(n=>!them.has(n))]);
  let inN=0,ckN=0;for(const x of I.values()){if(x.del)continue;if(!isLed(x)&&!x.ledOf/* v127: 권별 번호는 입력한 철이 아님(일일 보고와 같게) */&&x.dev===me&&(x.at||0)>=t0)inN++;if(isLed(x)&&(x.cAt||0)>=t0&&mineN.has(x.cBy))ckN++}
  if((inN||ckN)&&(M.lastExport||0)<t0&&!(DESK&&deskLast>=t0&&!deskErr))C.push({k:'save',t:'작업 파일',b:'오늘 파일로 저장 안 함',s:savedHere()?'입력은 이 기기에 저장되어 있습니다. 기기 고장에 대비해 퇴근 전에 USB나 공유 폴더에도 저장하세요':'퇴근 전에 USB나 공유 폴더에 저장하세요'/* v104: '오늘 저장 안 함'만 보여 입력한 자료가 사라지는 줄 알기 쉬웠음 */,btn:'작업 파일 저장'/* v90: [지금 저장]은 위 띠 [작업 파일 저장]과 같은 일인데 이름이 달랐음. 할 일 단추는 채움 없이(btn s): [시작]에 주 단추가 5개였음 */,lv:'w',act:saveWork});
  return {C,inN,ckN}}
function todoHtml(){const {C,inN,ckN}=todoCards();
  if(!C.length&&!inN&&!ckN)return '<div id="stTodo" hidden></div>';  /* v26: 할 일도 오늘 실적도 없으면 빈 카드를 그리지 않음 */
  const sum=[inN?`입력 ${inN}철`:'',ckN?`대장 점검 ${ckN}철`:''].filter(Boolean).join(' · ')||'아직 없음';
  return `<div class="pan todo" id="stTodo"><h3 style="margin-top:0">오늘 할 일 <span class="sm mut">${fmtT(now()).slice(0,10)} · 오늘 이 기기 ${sum}</span></h3>
   ${C.length?`<div class="todos">${C.map((c,i)=>`<div class="tdc ${c.lv||''}" data-k="${c.k}"><span class="tdt">${c.t}</span><b>${c.b}</b><span class="xs mut">${c.s}</span>${c.btn?`<button class="btn s" data-td="${i}">${c.btn}</button>`:''}</div>`).join('')}</div>`
   :`<p class="sm mut" style="margin:0">따로 처리할 일이 없습니다. 아래 순서대로 이어서 하세요.</p>`}
  </div>`}
function todoWire(){const {C}=todoCards();$$('#stTodo [data-td]').forEach(b=>b.onclick=()=>{const c=C[+b.dataset.td];if(c&&c.act)c.act()})}
/* v62: 현장 모드의 [고치기]: [입력]에서 첫 철을 고치기로 엶(목록 정리는 관리 모드 전용) */
function fixOpen62(ids){const L=ids.filter(id=>{const x=I.get(id);return x&&!x.del});if(!L.length)return toast('고칠 철이 없습니다');go('input');openEdit(L[0]);
  if(L.length>1)toast(`${L.length}철 중 첫 철(${L[0]})을 열었습니다. 다음 철은 [시작]의 [고치기]를 다시 누르세요`)}
function renderStart(){
  $('#startNew').classList.toggle('hide',!!M);$('#startHome').classList.toggle('hide',!M);
  if(!M){paintArch();$('.apphelp')?.classList.remove('hide');return}
  const L=live().filter(x=>!isLed(x)&&!x.ledOf),ck=checks(),t0=dayStart();  /* v32: 권별 철(ledOf)은 대장외가 아님 — 대장 점검 띠와 같은 기준 */
  const shelves=shelfList(),done=shelves.filter(s=>s.done).length;
  const mineToday=L.filter(x=>x.dev===M.dev.id&&x.at>=t0).length;
  const cnt=k=>[...ck.flags.entries()].filter(([id,a])=>a.includes(k)&&!isLed(I.get(id))).length;
  const okN=L.filter(x=>x.ok).length;
  $('#startHome').innerHTML=`${todoHtml()}
  <div class="pan">
   <h2>${esc(M.name)}</h2>
   <p class="mut sm">${M.org?esc(M.org)+' · ':''}만든 날 ${fmtT(M.created).slice(0,10)} · 이 기기 라벨 기호 <b>${esc(M.dev.code)}</b> (${esc(M.dev.name)})</p>
   ${isLedSurvey()?(()=>{const G=LG();const a=G?ledStats(ledIndex().L):{n:0,done:0,ok:0,no:0,mv:0,qd:0,qx:0};return `<div class="kpis">
    <div class="kpi"><b>${pctS(a.done,a.n)}%</b><span>점검 진행 (${a.done.toLocaleString()} / ${a.n.toLocaleString()}철)</span></div>
    <div class="kpi"><b>${a.ok.toLocaleString()}</b><span>있음</span></div>
    <div class="kpi"><b>${a.no.toLocaleString()}</b><span>없음</span></div>
    <div class="kpi"><b>${a.mv.toLocaleString()}</b><span>위치다름</span></div>
    <div class="kpi"><b>${L.length.toLocaleString()}</b><span>대장외 입력한 철</span></div>
   </div>
   <p class="sm mut" style="margin:6px 0 0">${G?`대장 점검 · ${esc(G.file)} · 진행 ${pctS(a.done,a.n)}%${a.qd?` · 권수 다름 ${a.qd}철 (${sgn144(a.qx)}권)`:''} · 오늘 이 기기 대장외 ${mineToday}철`:'대장 점검 조사입니다. 먼저 대장 엑셀을 불러오세요.'}</p>`})():`<div class="kpis">
    <div class="kpi"><b>${L.length.toLocaleString()}</b><span>입력한 철 (전체)</span></div>
    <div class="kpi"><b>${mineToday.toLocaleString()}</b><span>오늘 이 기기</span></div>
    <div class="kpi"><b>${done} / ${shelves.length}</b><span>완료한 서가</span></div>
    <div class="kpi"><b>${cnt('need')}</b><span>제목·연도 빠짐</span></div>
    <div class="kpi"><b>${okN.toLocaleString()}</b><span>확정</span></div>
   </div>`}
   ${stepsHtml(L,shelves,okN)}
  </div>
  ${shelves.length&&isLedSurvey()&&LG()?(()=>{const by=ledIndex().by;const fin=[...by.values()].filter(a=>a.length&&a.every(x=>x.chk)).length;return `<div class="pan"><h3 style="margin-top:0">서가 점검 지도 <span class="sm mut">${fin} / ${by.size}칸 점검 끝</span></h3>
   <p class="xs mut" style="margin:0 0 6px">숫자: 점검한 철 / 대장 철 · 색이 진할수록 많이 점검함 · 초록 ✓: 그 칸 대장 철을 모두 점검 · 파랑: 지금 칸 · 흐린 칸: 대장 철 없음. 칸을 누르면 [대장 점검]의 그 서가로 갑니다.${(m=>m.length?` <b>내 배정: 서가 ${esc(m.join(', '))}</b>`:'')(myRacks())}</p>
   <div id="stMap" class="scroll" style="max-height:360px">${rackGrid(true)}</div></div>`})():''}
  ${shelves.length&&!(isLedSurvey()&&LG())?`<div class="pan"><h3 style="margin-top:0">서가 진행 지도 <span class="sm mut">${done} / ${shelves.length}칸 완료</span></h3>
   <p class="xs mut" style="margin:0 0 6px">색이 진할수록 철이 많음 · 초록 ✓: 완료한 칸 · 파랑: 지금 칸 · 숫자: 철 수 · 이름: 배정된 입력자. 칸을 누르면 그 칸으로 입력합니다.${(m=>m.length?` <b>내 배정: 서가 ${esc(m.join(', '))}</b>`:'')(myRacks())}</p>
   <div id="stMap" class="scroll" style="max-height:360px">${rackGrid(true)}</div></div>`:''}
  <div class="grid2">
   <div class="pan">
    <h3 style="margin-top:0">저장·합치기 <span class="sm mut">매일</span></h3>
    <p class="sm">마지막 작업 파일 저장: <b>${M.lastExport?fmtT(M.lastExport):'아직 없음'}</b></p>
    <div class="row"><button class="btn" id="stSave">작업 파일 저장</button><button class="btn" id="stImport">다른 직원 파일 합치기</button>${dirSupported()&&dirh?'<button class="btn" id="stDirQ">공유 폴더의 다른 PC 파일 모두 합치기</button>':''}</div>
    <p class="fold sm mut" style="margin-top:8px">하루 두 번(점심·퇴근 전) 작업 파일을 USB나 공유폴더에 저장하세요. <button type="button" class="qbtn" aria-expanded="false" title="자세히">자세히</button><span class="rest">다른 기기의 작업 파일을 여러 개 한꺼번에 골라도 되고, 같은 파일을 다시 불러와도 두 번 들어가지 않습니다. 칸마다 나중에 고친 값이 남습니다.</span></p>
    ${DESK?`<p class="sm">전용 프로그램 자동 백업: ${deskErr?'<b class="warnmsg">안 됨</b> '+esc(deskErr):deskLast?'마지막 '+fmtT(deskLast):'바뀌면 1분 안에 씀'} · 내보낸 파일은 [문서\\서가목록작성\\내보내기]에 바로 저장됩니다 <button class="btn s" id="stDeskB">백업 폴더 열기</button> <button class="btn s" id="stDeskE">내보내기 폴더 열기</button></p>`:''}
    ${fsSupported()?`<p class="sm">자동 저장 파일: ${fsh?(fshOk?`연결됨 · 마지막 ${fshLast?fmtT(fshLast):'-'}${bak44Html()}`:'<b class="warnmsg">끊김</b>'):'정하지 않음'}${dirSupported()?` · 공유 폴더: ${dirh?esc(dirh.name):'정하지 않음'}`:''} ${fsh&&!fshOk?'<button class="btn s p" id="stFsRe">다시 연결</button>':''}</p>`:`<p class="sm mut">이 브라우저는 자동 저장 파일을 지원하지 않습니다. [작업 파일 저장]을 자주 눌러 주세요.</p>`}
    ${fsSupported()||dirSupported()?`<details class="more" id="stSetup"><summary>처음 한 번 설정 — 자동 저장 파일 · 공유 폴더</summary>
    ${fsSupported()?`<h4>자동 저장 파일</h4><div class="row"><button class="btn" id="stFs">${fsh?'다른 파일로 바꾸기':'자동 저장 파일 정하기'}</button></div>
    <p class="sm mut" style="margin-top:6px">USB나 공유폴더의 파일을 정해 두면 바뀔 때마다 1분 안에 그 파일에도 씁니다(크롬·엣지 PC). 브라우저를 다시 열 때 한 번 [다시 연결]을 눌러야 합니다.</p>`:''}
    ${dirHtml()}</details>`:''}
    <div class="row" id="stSnapD"><button type="button" class="btn" data-p54="safety">복구 지점 (되돌리기)</button><span class="sm mut">실수했을 때 하루 시작·일괄 작업·합치기 직전으로 되돌립니다</span></div>
   </div>
   <div class="pan">
    <h3 style="margin-top:0">이 기기·조사</h3>
    <p class="sm">입력자 <b>${esc(M.dev.name)}</b> · 라벨 기호 <b>${esc(M.dev.code)}</b> · 조사 <b>${esc(M.name)}</b>${M.org?` · ${esc(M.org)}`:''}</p>
    <details class="more" id="stSetD"><summary>입력자·라벨 기호·조사 이름 바꾸기</summary>
    <div class="grid2" style="margin-top:6px"><label class="fld"><span>입력자 이름</span><input id="stWho" value="${esc(M.dev.name)}"></label><label class="fld"><span>라벨 기호</span><input id="stCode" value="${esc(M.dev.code)}" maxlength="2" autocapitalize="characters" lang="en" autocomplete="off" style="text-transform:uppercase"></label></div>
    <div class="row" style="margin-top:8px"><button class="btn" id="stDev">입력자·라벨 기호 바꾸기</button></div>
    <label class="row sm" style="margin-top:8px"><input type="checkbox" id="stRv" ${M.dev.rv?'checked':''} style="width:auto;min-height:0"> 이 기기에서 검토함 <span class="xs mut">(켜면 [시작]에 ‘검토 대기’가 보입니다. 권한이 아니라 표시입니다)</span></label>
    <label class="row sm" style="margin-top:8px"><input type="checkbox" id="stHc" ${hcGet()?'checked':''} style="width:auto;min-height:0"> 테두리 굵게 (이 기기) <span class="xs mut">(입력칸·단추 테두리와 초점 표시를 굵게. 색까지 바꾸려면 머리줄 [설정 ▾]의 [화면 색]을 고대비로. 글자 크기는 머리줄 [설정 ▾]의 [글자 크기]. 휴대폰은 둘 다 [메뉴] 아래쪽)</span></label>
    <div class="grid2" style="margin-top:10px"><label class="fld"><span>조사 이름</span><input id="stName" value="${esc(M.name)}"></label><label class="fld"><span>기관명</span><input id="stOrg" value="${esc(M.org||'')}"></label></div>
    <div class="row" style="margin-top:8px"><button class="btn" id="stSv">조사 정보 저장</button></div></details>
    <h3>이 기기에 보관한 조사</h3><div id="stArch" class="scroll" style="max-height:240px"></div><div id="sum52" class="sum52 hide"></div>
    <div class="row" style="margin-top:8px"><button class="btn" id="stArchGo">이 조사 보관하고 새 조사 만들기 · 다른 조사 열기</button></div>
    <details class="more danger" id="stDangerD" style="margin-top:12px"><summary>조사 지우기</summary><p class="sm">이 기기에서 지금 조사를 지웁니다. 지우기 전에 복구 지점을 남깁니다. 작업 파일로 저장하지 않은 변경이 있으면 지우기 창에 빨갛게 알립니다.</p><div class="row"><button class="btn w" id="stWipe">이 기기에서 조사 지우기</button></div></details>
    <p class="xs mut" style="margin-top:8px">@LABEL@ · 자료 판 ${esc(VER)} · 저장 방식 ${mode==='idb'?'IndexedDB':'localStorage'}</p>
   </div>
  </div>`;
  $$('#startHome .steps [data-go],#goNext,#goInput,#goCheck').forEach(b=>b.onclick=()=>go(b.dataset.go));{const b=$('#startHome [data-last124]');if(b)b.onclick=()=>ckOpen(b.dataset.last124)}if($('#stMap'))wireRack($('#stMap'),true);
  $('#stSave').onclick=saveWork;paintArch();todoWire();
  dirWire();if($('#stDirQ'))$('#stDirQ').onclick=()=>dirMerge(false);
  $('.apphelp')?.classList.toggle('hide',!isLedSurvey());
  $('#stImport').onclick=async()=>{/* v39: 현장 모드에서는 파일을 고른 뒤에야 막혔음(J-1) → 고르기 전에 [관리 모드로] 안내, 누르면 이어서 파일 고르기 */if(M&&!AccessQ.admin()){AccessQ.allow('다른 직원 파일 합치기',()=>$('#stImport')?.click());return}const fs=await pickFiles('.json,.jsonl,.zip,application/json',true);if(fs.length)importWork(fs)};
  if($('#stDeskB')){$('#stDeskB').onclick=()=>deskOpen('backup');$('#stDeskE').onclick=()=>deskOpen('export')}
  if($('#stFs'))$('#stFs').onclick=fsPick;if($('#stFsRe'))$('#stFsRe').onclick=fsReconnect;
  $('#stDev').onclick=async()=>{const who=$('#stWho').value.trim(),raw=$('#stCode').value.trim();const code=raw.toUpperCase().replace(/[^A-Z]/g,'').slice(0,2);
    if(raw&&!code)return toast(CODE_MSG39,'n');  /* v39: 한글·숫자를 적으면 '적으세요'라고만 해 무엇이 틀렸는지 몰랐음 */
    if(!who||!code)return toast('이름과 라벨 기호를 적으세요','n');
    if(code==='L')return toast('라벨 기호 L은 대장 철 번호에 쓰므로 다른 글자를 고르세요','n');
    const other=Object.entries(M.devs).find(([k,d])=>k!==M.dev.id&&d.code===code);
    /* v39: 겹침 경고가 바로 뒤 '바꿨습니다'에 덮여 사라졌음 → 바꾸기 전에 묻기 */
    if(other&&!await ask61(`기호 ${code}는 ${other[1].name} 님 기기도 씁니다. 같은 라벨 번호가 두 번 나올 수 있습니다. 그래도 바꿀까요?`,{ok:'그래도 바꾸기',danger:true}))return;
    /* v135: 이름을 고치면 [내 서가]가 말없이 사라졌음(배정은 이름으로 적혀 있음). 이름을 바로잡은 것인지 사람이 바뀐 것인지 앱이 알 수 없어 물음 */
    const was=M.dev.name;if(was!==who){const R=Object.values(M.shelves||{}).filter(r=>r&&!r.del&&r.asg===was);
      if(R.length&&!Object.entries(M.devs).some(([k,d])=>k!==M.dev.id&&d.name===was)&&await ask61(`‘${was}’ 이름으로 배정된 서가가 ${R.length}칸 있습니다.\n이름을 바로잡은 것이면 배정도 옮기세요. 다른 사람이 이어받는 것이면 그대로 두세요.`,{ok:`‘${who}’${jo131(who,'으로','로')} 옮기기`,no:'그대로 두기'})){const t=now();for(const r of R)shSet(r,'asg',who,t)}
      M.dev.was=[...new Set([...(M.dev.was||[]),was])].filter(n=>n&&n!==who).slice(-5)}
    const codeChanged=code!==M.dev.code;M.dev.name=who;M.dev.code=code;regDev();
    if(codeChanged){let mx=0;for(const k of I.keys()){const p=parseId(k);if(p&&p.code===code)mx=Math.max(mx,p.n)}M.cur.next=nextFree(code,mx+1)}/* v53 B5: 1부터 찾으면 지운 철 번호를 다시 써서 새 철이 지운 철 기록을 덮었음 */markMeta();renderHead();renderStart();toast('바꿨습니다')};
  $('#stHc').onchange=()=>hcSet($('#stHc').checked);
  $('#stRv').onchange=()=>{M.dev.rv=$('#stRv').checked;markMeta();renderStart()};
  $('#stSv').onclick=()=>{if(!$('#stName').value.trim()){$('#stName').value=M.name;$('#stName').focus();return toast('조사 이름은 비울 수 없습니다','n')}/* v53 C1: 빈칸이면 이름은 그대로인데 '저장했습니다'가 나왔음 */M.name=$('#stName').value.trim()||M.name;M.org=$('#stOrg').value.trim();markMeta();renderHead();renderStart();toast('저장했습니다')};
  $('#stArchGo').onclick=()=>archOk()?archStash():toast('이 브라우저에서는 조사를 보관할 수 없습니다(저장소 제한). 작업 파일을 저장한 뒤 [조사 지우기]로 비우고 새로 만드세요','w'); /* v62: 보관 못 하는 상태에서 아무 반응이 없던 것 */
  $('#stWipe').onclick=async()=>{const all37=live(),led37=all37.filter(isLed).length,own37=all37.length-led37; /* v37: 대장 조사에서 0건으로 나오던 문제 */
    const p39=modal(`<h3>이 기기에서 조사를 지웁니다</h3><p>${led37?`대장 철 ${led37.toLocaleString()}건(점검 결과 포함)과 `:''}입력한 철 ${own37.toLocaleString()}건이 이 기기에서 사라집니다. 작업 파일을 먼저 저장했는지 확인하세요.</p>${(()=>{/* v62: '저장했는지 묻습니다'라고 해 놓고 실제로는 확인하지 않았음 → 저장 안 한 변경 수를 보여 줌 */const un=Math.max(0,(M.dirty||0)-(M.dirtyAtExport||0));return !M.lastExport?'<p class="bad"><b>이 조사는 작업 파일로 한 번도 저장하지 않았습니다.</b> [취소]를 누르고 위 띠의 [저장]으로 작업 파일을 먼저 저장하세요.</p>':un?`<p class="bad"><b>마지막 작업 파일 저장(${esc(fmtT(M.lastExport))}) 뒤 바뀐 것이 ${un.toLocaleString()}건 있습니다.</b> 먼저 저장하세요.</p>`:''})()}<label class="fld"><span>지우려면 <b>지우기</b> 라고 적으세요</span><input id="wipeT"></label>`,[{label:'취소',v:null,cls:'p'},{label:'지우기',v:1,cls:'w'}]);
    /* v39: '지우기'를 적지 않고 [지우기]를 누르거나 적은 뒤 Enter를 치면 알림 없이 창만 닫혔음(Enter는 취소로 감) → 다 적기 전에는 [지우기]를 막고, 다 적은 뒤 Enter는 [지우기] */
    {const t=$('#wipeT'),wb=$('#modalBox .acts button[data-i="1"]'),ok=()=>t.value.trim()==='지우기';if(t&&wb){wb.disabled=true;t.oninput=()=>{wb.disabled=!ok()};
      t.onkeydown=e=>{if(e.key!=='Enter'||e.isComposing)return;e.preventDefault();e.stopPropagation();if(ok())wb.click();else toast("칸에 '지우기'를 적어야 지워집니다",'n')}}}
    const v=await p39;
    if(v&&$('#wipeT').value.trim()!=='지우기')toast("칸에 '지우기'를 적어야 지워집니다. 지우지 않았습니다",'n');
    if(v&&$('#wipeT').value.trim()==='지우기'){if(READONLY||LOCK_LOST)return toast('다른 창에서 이어서 쓰고 있어 지우지 않았습니다','w');if(!await snapTake('조사 지우기 전',true)&&!await ask61('이 기기 안에 되살릴 사본을 만들지 못했습니다. 작업 파일을 따로 저장해 두었을 때만 계속하세요. 그래도 지울까요?',{ok:'그래도 지우기',danger:true}))return;if(READONLY||LOCK_LOST)return toast('다른 창에서 이어서 쓰고 있어 지우지 않았습니다','w');resetUi22();if(await wipeAll()===false)return;M=null;savedCount13=0;document.body.classList.remove('experienced13');I.clear();ver++;fsh=null;renderAll();toast('지웠습니다')}};
}
/* v39: 라벨 기호 칸에 한글·숫자만 적었을 때 알림 */
const CODE_MSG39='라벨 기호는 영문 1~2자(예: A)입니다. 자판을 영문으로 바꿔 적으세요';
$('#nsGo').onclick=async()=>{const name=$('#nsName').value.trim(),org=$('#nsOrg').value.trim(),who=$('#nsWho').value.trim(),rawC=$('#nsCode').value.trim(),code=rawC.toUpperCase().replace(/[^A-Z]/g,'').slice(0,2);
  const miss=[[!name,'#nsName','조사 이름'],[!who,'#nsWho','입력자 이름'],[!code||code==='L','#nsCode','라벨 기호']];
  for(const [bad,sel] of miss){const el=$(sel);if(bad)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid')}
  const empty=miss.filter(m=>m[0]);
  /* v104: 빠진 칸마다 바로 아래 빨간 안내가 나오는데, 같은 말을 하는 알림이 [이 조사 만들기]를 덮었음 → 알림을 없앰 */
  if(empty.length){$(empty[0][1]).focus();return}
  /* v62: 보관 목록에 같은 이름의 조사가 있으면 물음(새 조사 칸이 지난 값 그대로라 같은 이름 조사가 둘 생기던 것) */
  if(archOk()){const idx=await archIndex();if(idx.some(a=>a.name===name)&&!await ask61(`이 기기에 보관한 조사 중 ‘${name}’과 이름이 같은 조사가 있습니다. 그래도 새로 만들까요?`,{ok:'새로 만들기'}))return}
  const multi=($('input[name=nsDevs]:checked')||{}).value==='n';
  const kind=($('input[name=nsKind]:checked')||{}).value||'list';
  M=newMeta(name,org,code,who);if(kind==='ledger')M.kind='ledger';presetApply51(($('#nsPreset51')||{}).value||'archive');/* v51: 기관 종류 기본값 */CLOCK_MAX=0;regDev();markMeta();flush();renderAll();$('#nsName').value='';$('#nsOrg').value='';/* v62: 다음 새 조사에 지난 이름이 남지 않게 */
  if(rawC.toUpperCase()!==code)toast(`라벨 기호를 ‘${code}’로 정했습니다 (영문 글자만 씁니다)`);
  if(kind==='ledger'){go('check');ledLoad();toast('조사를 만들었습니다. 대장 엑셀을 고르세요 (나중에 [대장 점검]에서 불러와도 됩니다)'+(multi?'. 다른 기기에 줄 참여 파일은 대장을 불러온 뒤 [작업 도구] → 기기별 참여 파일 만들기에서 만드세요 (대장이 함께 들어갑니다)':''))}/* v53 B4: 대장 점검+여러 대는 약속한 참여 파일 창이 없었음. 참여 파일에 대장이 들어가야 하므로 대장 불러온 뒤 만들도록 안내 */
  else{go('input');setTimeout(async()=>{await askLayer45(true);if(multi)joinFiles30()},400)}};
{const ps=$('#nsPreset51');if(ps&&!ps.options.length){ps.innerHTML=Object.entries(PRESET51).map(([k,p])=>`<option value="${k}">${esc(p.name)}</option>`).join('');const ph=()=>{$('#nsPresetHint51').textContent=(PRESET51[ps.value]||PRESET51.archive).desc;ps.closest('.preset51')?.classList.toggle('arch51',ps.value==='archive')};ps.onchange=ph;ph()}}/* v51 */
{const hint=()=>{const k=($('input[name=nsKind]:checked')||{}).value;$('#nsKindHint').textContent=k==='ledger'?'만들면 바로 대장 엑셀(.xlsx·.xls)을 고르는 창이 열립니다':'';const d=$('input[name=nsDevs]:checked');if(d&&d.onchange)d.onchange()};$$('input[name=nsKind]').forEach(r=>r.onchange=hint)}
/* v35 A1: 기호 고르기 칩, 빈 칸 표시 지우기, 기기 대수 안내, 위쪽 참여 파일 입구 */
$$('#startNew [data-c35]').forEach(b=>b.onclick=()=>{const i=$('#nsCode');i.value=b.dataset.c35;i.removeAttribute('aria-invalid');$$('#startNew [data-c35]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'))});
$$('#nsName,#nsWho,#nsCode').forEach(i=>i.addEventListener('input',()=>{if(i.value.trim())i.removeAttribute('aria-invalid');if(i.id==='nsCode')$$('#startNew [data-c35]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.c35===i.value.trim().toUpperCase()?'true':'false'))}));
$$('input[name=nsDevs]').forEach(r=>r.onchange=()=>{$('#nsDevsHint').textContent=$('input[name=nsDevs][value=n]').checked?(($('input[name=nsKind]:checked')||{}).value==='ledger'?'대장을 불러온 뒤 [작업 도구]에서 다른 기기에 줄 참여 파일(대장 포함)을 만듭니다':'만든 뒤 다른 기기에 줄 참여 파일(이름·기호가 들어간 파일)을 바로 만듭니다'):'라벨 기호는 임시번호 앞 글자(A-0001)입니다. 기기마다 다른 글자를 고르세요'});
$('#nsJoin35').onclick=()=>$('#nsImport').click();
$('#nsImport').onclick=async()=>{const fs=await pickFiles('.json,.jsonl,.zip,application/json',true);if(fs.length)importWork(fs)};

