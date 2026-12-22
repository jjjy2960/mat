/* ===================== v49 보존기간 경과 → 평가심의 흐름 =====================
   공공기록물법 시행령 제43조: 보존기간이 지난 기록물은 생산부서 의견조회 → 기록물관리 전문요원 심사 → 기록물평가심의회 심의를 거쳐
   보존기간 재책정·폐기·보류로 처리한다. 이 앱은 실제 폐기를 하지 않고, 단계마다 의견을 적어 두고 문서(의견조회서·심의 안건 목록)를 뽑는다.
   철 칸(FIELDS): evD 생산부서 의견 · evP 전문요원 심사 · evC 심의 결과 · evRet 재책정 보존기간 · evNote 사유. (VER 올림) */
const EV49={evD:['폐기','계속 보존','보류'],evP:['폐기','재책정','보류'],evC:['폐기','재책정','보류']};
const EVN49={evD:'생산부서 의견',evP:'전문요원 심사',evC:'심의 결과'};
const EVK49=['evD','evP','evC'];
/* 단계: 아직 의견 없음 → 의견 받음(심사 대기) → 심사함(심의 대기) → 결과 */
function evStage49(x){return x.evC?'결과':x.evP?'심의 대기':x.evD?'심사 대기':'의견조회 대기'}
const EVS49=['의견조회 대기','심사 대기','심의 대기','결과'];
let EVF49='';/* 화면 거르기: '' 전체, 단계 이름, 또는 '결과:폐기' 같은 결과 */
function evMatch49(x){if(!EVF49)return true;if(EVF49.startsWith('결과:'))return x.evC===EVF49.slice(3);return evStage49(x)===EVF49}
const EVSEL49=new Set();
/* 다음에 적을 단계: 고른 철 중 가장 앞 단계 */
function evNext49(L){for(const k of EVK49)if(L.some(x=>!x[k]))return k;return 'evC'}
function evRender49(R){const box=$('#evBox49');if(!box)return;if(!R.length){box.innerHTML='';return}
  const L=R.map(r=>r.x),cnt=new Map();for(const x of L){const s=evStage49(x);cnt.set(s,(cnt.get(s)||0)+1);if(x.evC)cnt.set('결과:'+x.evC,(cnt.get('결과:'+x.evC)||0)+1)}
  for(const id of [...EVSEL49])if(!L.some(x=>x.id===id))EVSEL49.delete(id);
  const chip=(k,lab)=>`<button type="button" class="btn s" data-evf49="${esc(k)}" aria-pressed="${EVF49===k}">${esc(lab)} <b>${(k?cnt.get(k)||0:L.length).toLocaleString()}</b></button>`;
  const sel=L.filter(x=>EVSEL49.has(x.id)),nk=evNext49(sel.length?sel:L),admin=!READONLY;
  box.innerHTML=`<h3 style="margin:14px 0 6px">평가심의 진행 <span class="xs mut">시행령 제43조: 생산부서 의견조회 → 전문요원 심사 → 평가심의회 심의 → 재책정·폐기·보류</span></h3>
   <div class="row sm" role="group" aria-label="평가 단계로 거르기">${chip('','전체')}${EVS49.slice(0,3).map(s=>chip(s,s)).join('')}${EV49.evC.map(v=>chip('결과:'+v,v)).join('')}</div>
   ${admin?`<div class="row sm" style="margin-top:8px"><span>고른 <b id="evN49">${sel.length.toLocaleString()}</b>철 · <b>${EVN49[nk]}</b>:</span>${EV49[nk].map(v=>`<button type="button" class="btn s" data-evset49="${nk}|${esc(v)}" ${sel.length?'':'disabled'}>${esc(v)}</button>`).join('')}
    <button type="button" class="btn s" id="evAll49">거른 철 모두 고르기 (${L.filter(evMatch49).length.toLocaleString()}철)</button><button type="button" class="btn s" id="evNone49" ${sel.length?'':'disabled'}>고르기 해제</button></div>`:''}
   <div class="row sm" style="margin-top:8px"><button type="button" class="btn" id="evAsk49">생산부서 의견조회서 엑셀 (부서별 시트)</button><button type="button" class="btn" id="evAgenda49">심의 안건 목록 엑셀</button>${admin?`<button type="button" class="btn" id="evImp49">의견 적은 엑셀 불러오기</button>`:''}
    ${admin&&L.some(x=>x.evC==='재책정'&&x.evRet&&x.evRet!==x.ret)?`<button type="button" class="btn" id="evApply49">재책정 보존기간을 철에 반영 (${L.filter(x=>x.evC==='재책정'&&x.evRet&&x.evRet!==x.ret).length}철)</button>`:''}</div>
   <p class="xs mut" style="margin-top:6px">이 앱은 철을 지우지 않습니다. 심의 결과 ‘폐기’는 명단에 표시만 하고, 실제 폐기는 기관 절차(폐기 목록 결재·집행 기록)로 합니다.</p>`;
  $$('[data-evf49]',box).forEach(b=>b.onclick=()=>{EVF49=b.dataset.evf49;exRender()});
  $$('[data-evset49]',box).forEach(b=>b.onclick=()=>{const [k,v]=b.dataset.evset49.split('|');evSet49(sel,k,v)});
  if($('#evAll49'))$('#evAll49').onclick=()=>{L.filter(evMatch49).forEach(x=>EVSEL49.add(x.id));exRender()};
  if($('#evNone49'))$('#evNone49').onclick=()=>{EVSEL49.clear();exRender()};
  $('#evAsk49').onclick=()=>evAsk49(L);$('#evAgenda49').onclick=()=>evAgenda49(L.filter(evMatch49));/* v114: 안건도 거른 철만 */
  if($('#evImp49'))$('#evImp49').onclick=()=>evImport49(L);
  if($('#evApply49'))$('#evApply49').onclick=()=>evApply49(L)}
async function evSet49(sel,k,v){if(!sel.length)return;
  /* v113: 단계는 '고른 철 중 가장 앞 단계'로 정해지므로, 이미 의견을 적은 철이 섞이면 말없이 덮였음 → 물음 */
  const had=sel.filter(x=>x[k]&&x[k]!==v),blank=sel.filter(x=>!x[k]);
  if(had.length){const r=await modal(`<h3>이미 의견이 적힌 철이 ${had.length}철 있습니다</h3><p>고른 ${sel.length}철 가운데 <b>${had.length}철</b>의 ‘${esc(EVN49[k])}’ 칸에 이미 다른 의견(${esc([...new Set(had.map(x=>x[k]))].join(' · '))})이 적혀 있습니다. ‘${esc(v)}’를 어디에 적을지 고르세요.</p>`,[{label:'취소',v:null},...(blank.length?[{label:`비어 있는 ${blank.length}철에만 적기`,v:1,cls:'p'}]:[]),{label:`적힌 ${had.length}철도 바꾸기`,v:2}]);
    if(!r)return;if(r===1)sel=blank}
  let note='',ret2='';
  if(v==='재책정'||v==='보류'||v==='계속 보존'){const r=await modal(`<h3>${esc(EVN49[k])}: ${esc(v)} · ${sel.length}철</h3>
     ${v==='재책정'?`<label class="fld"><span>새 보존기간</span><select id="evR49">${RET.filter(x=>x!=='모름').map(x=>`<option>${esc(x)}</option>`).join('')}</select></label>`:''}
     <label class="fld"><span>사유 (안 적어도 됨)</span><input id="evNt49" placeholder="예: 소송 진행 중, 업무 참고 계속"></label>`,[{label:'취소',v:null},{label:'적기',v:1,cls:'p'}]);
    if(!r)return;ret2=$('#evR49')?.value||'';note=($('#evNt49')?.value||'').trim()}
  else if(!await ask61(`${EVN49[k]}: ${v} · ${sel.length}철에 적습니다`,{ok:'적기'}))return;
  const t=now();startGroup(`평가 ${EVN49[k]} · ${v}`);
  try{for(const x of sel){setF(x,k,v,t);if(k==='evC'||k==='evP'){if(v==='재책정')setF(x,'evRet',ret2,t);else if(k==='evC')setF(x,'evRet','',t)}if(note)setF(x,'evNote',note,t);markItem(x.id)}}finally{endGroup()}
  toast(`${sel.length}철에 ${EVN49[k]} ‘${v}’를 적었습니다`);EVSEL49.clear();exRender()}
/* 화면 미리보기 표에 고르기 칸·단계 칸을 붙임 (31-retention-due의 표를 그대로 쓰고 덧붙임) */
function evDecorate49(R){const t=$('#exPrev table');if(!t)return;const by=new Map(R.map(r=>[r.x.id,r.x]));
  const hr=t.tHead?.rows[0];if(hr&&!hr.querySelector('.ev49')){hr.insertAdjacentHTML('afterbegin','<th class="ev49 ck32"></th>');hr.insertAdjacentHTML('beforeend','<th class="ev49">평가 단계</th>')}
  for(const tr of t.tBodies[0]?.rows||[]){const id=tr.cells[0]?.textContent.trim(),x=by.get(id);if(!x||tr.querySelector('.ev49'))continue;
    tr.insertAdjacentHTML('afterbegin',`<td class="ev49 ck32"><input type="checkbox" data-evc49="${esc(id)}" aria-label="${esc(id)} 고르기" ${EVSEL49.has(id)?'checked':''} style="width:auto;min-height:0" ${READONLY?'disabled':''}></td>`);
    const st=evStage49(x);tr.insertAdjacentHTML('beforeend',`<td class="ev49 nw">${st==='결과'?`<b>${esc(x.evC)}</b>${x.evC==='재책정'&&x.evRet?' → '+esc(retL(x.evRet)):''}`:esc(st)}</td>`);}
  $$('[data-evc49]',t).forEach(c=>c.onchange=()=>{c.checked?EVSEL49.add(c.dataset.evc49):EVSEL49.delete(c.dataset.evc49);exRender()})}
/* 엑셀: 의견조회서(부서별 시트, 빈 의견 칸) · 심의 안건 목록(세 단계 모두) */
const EVCOL49=[{name:'임시번호',w:10},{name:'생산부서',w:14},{name:'단위과제',w:18},{name:'기록물철 제목',w:44,wrap:1},{name:'생산연도(종료)',w:9},{name:'보존기간',w:9},{name:'만료연도',w:9}];
const evBase49=x=>[x.id,dNow58(x.dept)||'',x.task||'',titleV(x),x.y2??x.y1??'',retL(x.ret),expiry(x)];
async function evAsk49(L){const T=L.filter(x=>!x.evD);if(!T.length)return toast('의견조회할 철이 없습니다 (모두 의견을 받았음)','n');
  const by=new Map();for(const x of T){const d=dNow58(x.dept)||'(부서 없음)';if(!by.has(d))by.set(d,[]);by.get(d).push(x)}
  const used=new Set(),sn=d=>{let s=String(d).replace(/[\\/?*\[\]:]/g,' ').slice(0,28)||'부서';let n=s,i=2;while(used.has(n))n=s.slice(0,25)+' '+i++;used.add(n);return n};
  const sheets=[...by].sort((a,b)=>ncmp(a[0],b[0])).map(([d,a])=>({name:sn(d),title:`보존기간 경과 기록물 의견조회 · ${d} · ${M.org||''} ${M.name}`,
    cols:[...EVCOL49,{name:'생산부서 의견',w:12},{name:'사유',w:30,wrap:1}],rows:a.map(x=>[...evBase49(x),'',''])}));
  sheets.unshift({name:'안내',title:'생산부서 의견조회 안내',cols:[{name:'내용',w:90,wrap:1}],rows:[[`‘생산부서 의견’ 칸에 ${EV49.evD.join(' · ')} 중 하나를 적어 돌려주세요.`],['‘계속 보존’·‘보류’이면 사유를 적어 주세요.'],['임시번호 칸은 고치지 마세요. 돌려받은 파일은 [출력] → 보존기간 경과 명단 → [의견 적은 엑셀 불러오기]로 넣습니다.']]});
  await xlsxSave(`의견조회서_${fileSafe(M.name)}_${THIS_YEAR}.xlsx`,sheets)}
async function evAgenda49(L){if(!L.length)return toast('거른 조건에 맞는 철이 없습니다','n');
  await xlsxSave(`평가심의안건_${fileSafe(M.name)}_${THIS_YEAR}.xlsx`,[{name:'심의 안건',title:`기록물평가심의 안건 목록 · ${M.org||''} ${M.name} · ${L.length}철`,
    cols:[...EVCOL49,{name:'생산부서 의견',w:12},{name:'전문요원 심사',w:12},{name:'심의 결과',w:10},{name:'재책정 보존기간',w:10},{name:'사유',w:30,wrap:1}],
    rows:L.map(x=>[...evBase49(x),x.evD||'',x.evP||'',x.evC||'',x.evRet?retL(x.evRet):'',x.evNote||''])},
   {name:'요약',title:'단계·결과별 철 수',cols:[{name:'나눔',w:16},{name:'철 수',w:9}],rows:[...EVS49.map(s=>[s,L.filter(x=>evStage49(x)===s).length]),...EV49.evC.map(v=>['결과 '+v,L.filter(x=>x.evC===v).length])]}])}
/* 돌려받은 엑셀 불러오기: 임시번호로 맞추고, 머리글에 있는 단계 칸만 넣음. 허용 값 밖은 넣지 않고 알림 */
async function evImport49(L){const fs=await pickFiles('.xlsx,.xls',false);if(!fs.length)return;
  let wb;try{wb=XLSX.read(await readBuf(fs[0]),{type:'array'})}catch(e){quiet(e);return toast('엑셀 파일을 열지 못했습니다','w')}
  const by=new Map(L.map(x=>[x.id,x])),HD={'생산부서 의견':'evD','전문요원 심사':'evP','심의 결과':'evC','재책정 보존기간':'evRet','사유':'evNote'};
  const ch=[];let bad=0,miss=0;
  for(const sn of wb.SheetNames){const A=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:'',raw:false});
    const hi=A.findIndex(r=>r.some(c=>String(c).trim()==='임시번호'));if(hi<0)continue;const H=A[hi].map(c=>String(c).trim()),ci=H.indexOf('임시번호');
    for(const r of A.slice(hi+1)){const id=String(r[ci]||'').trim();if(!id)continue;const x=by.get(id);if(!x){miss++;continue}
      const rc53=[];let rb53=0;  /* v53: 의견 값이 허용 값이 아니라 안 넣은 줄인데 사유만 들어가고, 알림의 철 수에도 세었음 → 그 줄의 사유는 넣지 않음 */
      for(const [h,k] of Object.entries(HD)){const j=H.indexOf(h);if(j<0)continue;let v=String(r[j]??'').trim();if(!v)continue;
        if(k==='evRet'){const m=normRet(v);if(!m||m==='모름'){bad++;rb53++;continue}v=m}
        else if(EV49[k]&&!EV49[k].includes(v)){bad++;rb53++;continue}
        if(x[k]!==v)rc53.push([x,k,v])}
      for(const c of rc53)if(!(rb53&&c[1]==='evNote'))ch.push(c)}}
  if(!ch.length)return toast(`넣을 의견이 없습니다${bad?` · 허용 값이 아닌 칸 ${bad}개`:''}${miss?` · 명단에 없는 임시번호 ${miss}개`:''}`,'w');
  const n=new Set(ch.map(c=>c[0].id)).size;
  if(!await ask61(`${n}철에 의견 ${ch.length}칸을 넣습니다${bad?`\n허용 값이 아닌 칸 ${bad}개는 넣지 않습니다(${EV49.evD.join('·')} / ${EV49.evC.join('·')})`:''}${miss?`\n명단에 없는 임시번호 ${miss}개는 건너뜁니다`:''}`,{ok:'넣기'}))return;
  snapTake('평가 의견 불러오기 전');const t=now();startGroup('평가 의견 불러오기');try{for(const [x,k,v] of ch){setF(x,k,v,t);markItem(x.id)}}finally{endGroup()}
  toast(`${n}철에 의견을 넣었습니다`);exRender()}
async function evApply49(L){const T=L.filter(x=>x.evC==='재책정'&&x.evRet&&x.evRet!==x.ret);if(!T.length)return;
  if(!await ask61(`심의에서 재책정한 보존기간을 ${T.length}철의 보존기간 칸에 넣습니다\n원래 보존기간은 사유 칸 앞에 ‘원래 ○년’으로 남깁니다`,{ok:'반영'}))return;
  snapTake('재책정 반영 전');const t=now();startGroup('보존기간 재책정 반영');
  try{for(const x of T){const o=retL(x.ret);setF(x,'evNote',('원래 '+o+(x.evNote?' · '+x.evNote:'')).slice(0,300),t);setF(x,'ret',x.evRet,t);markItem(x.id)}}finally{endGroup()}
  toast(`${T.length}철의 보존기간을 바꿨습니다`);exRender()}

const evOpin49=x=>[x.evD&&'부서 '+x.evD,x.evP&&'심사 '+x.evP,x.evC&&'심의 '+x.evC+(x.evC==='재책정'&&x.evRet?' '+retL(x.evRet):''),x.evNote].filter(Boolean).join(' · ');
