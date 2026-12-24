/* ===================== 보존기간 경과 명단 (평가·폐기 검토 대상) =====================
   v26: 대상(대장 철/새로 입력한 철) 고르기, 3년 안 도래 포함, 화면 미리보기·부서별·보존기간별 요약, CSV, 엑셀에 요약·계산 못 한 철 시트 */
function exRows(){const Y=+$('#exYear').value||THIS_YEAR,w=$('#exWhat').value,src=($('#exSrc')&&isLedSurvey())?$('#exSrc').value:'all';const o=memoV7obj('ex|'+Y+'|'+w+'|'+src,()=>exRows0(Y,w,src));return {Y:o.Y,R:o.R.slice(),skip:o.skip,U:o.U.slice(),miss:o.miss}}
function exRows0(Y,w,src='all'){let L=repItems23();if(src==='led')L=L.filter(isLed);else if(src==='new')L=L.filter(x=>!isLed(x));let skip=0;const R=[],U=[];const lim=w==='soon3'?Y+3:w==='pastNow'?Y:Y-1;
  for(const x of L){const e=expiry(x);
    /* v53: [재책정 보존기간을 철에 반영]을 하면 보존기간이 늘어 그 철이 경과 명단·단계 칩·심의 안건 엑셀에서 사라졌음(심의 결과는 남아 있는데 볼 곳이 없음) → 재책정을 반영한 철은 '재책정 반영'으로 명단에 남김 */
    if(x.evC==='재책정'&&x.evRet&&x.evRet===x.ret&&!(typeof e==='number'&&e<=lim)){R.push({x,e:typeof e==='number'?e:retL(x.ret),st:'재책정 반영'+(typeof e==='number'?` (${e}년 말까지)`:''),over:0});continue}
    if(typeof e!=='number'){if(x.ret!=='영구'&&x.ret!=='준영구'){skip++;U.push(x)}continue}
    if(e<=lim)R.push({x,e,st:e<Y?'경과':e===Y?`${Y}년 말 끝남`:`${e}년 말 끝남 (${e-Y}년 뒤)`,over:Y-e})}
  let miss=0;if(isLedSurvey()&&src!=='new')for(const x of I.values())if(isLed(x)&&!x.del&&x.chk==='없음'){const e=expiry(x);if(typeof e==='number'&&e<=lim)miss++}/* v144: 실물이 없는 철은 말없이 빠졌음 */
  R.sort((a,b)=>SORT_DT.dept(a.x,b.x));return {Y,R,skip,U,miss}}
const exSrc26=x=>isLed(x)?'대장':(isLedSurvey()?'새로 입력(대장외)':'입력');
const exChk26=x=>isLed(x)?(x.chk||'미점검'):'';
function exCount26(R,f){const m=new Map();for(const r of R){const k=f(r.x)||'(빈칸)';m.set(k,(m.get(k)||0)+1)}return [...m].sort((a,b)=>b[1]-a[1])}
function exRender(){if(!M)return;if(!$('#exYear').value)$('#exYear').value=THIS_YEAR;const led=isLedSurvey();if($('#exSrcL'))$('#exSrcL').classList.toggle('hide',!led);const {Y,R,skip,miss}=exRows();
  const past=R.filter(r=>r.st==='경과').length,re115=R.filter(r=>r.st.startsWith('재책정 반영')).length;/* v115: 이미 재책정한 철이 '곧 끝남'에 들어갔음 */
  $('#exSum').innerHTML=`${Y}년 기준 <b>${R.length.toLocaleString()}철</b>${R.length!==past?` <span class="mut">(이미 경과 ${past.toLocaleString()} · 곧 끝남 ${(R.length-past-re115).toLocaleString()}${re115?` · 재책정함 ${re115.toLocaleString()}`:''})</span>`:''}${miss?` <span class="mut">· 실물이 없는 ${miss.toLocaleString()}철은 뺐습니다</span>`:''}${skip?` <span class="mut">· 연도·보존기간을 몰라 계산 못 한 철 ${skip.toLocaleString()} (엑셀 '계산 못 한 철' 시트)</span>`:''}`;
  const by=$('#exBy'),pv=$('#exPrev');if(!by||!pv)return;
  evRender49(R);/* v49 평가심의 진행 */
  $('#exXlsx').textContent=EVF49?`거른 ${R.filter(r=>evMatch49(r.x)).length.toLocaleString()}철 엑셀`:'경과 명단 엑셀';
  if(!R.length){by.innerHTML='';pv.innerHTML='<p class="sm mut">해당하는 철이 없습니다.'+(skip?' 연도·보존기간을 채우면 명단에 들어올 수 있습니다. [엑셀]로 채울 철 목록(‘계산 못 한 철’ 시트)을 받으세요.':'')+'</p>';return}  /* v39 */
  const chips=(t,a)=>`<div class="exrow26"><span class="mut">${t}</span>${a.slice(0,8).map(([k,n])=>`<span class="chip">${esc(k)} <b>${n.toLocaleString()}</b></span>`).join('')}${a.length>8?`<span class="mut">외 ${a.length-8}</span>`:''}</div>`;
  by.innerHTML=chips('보존기간별',exCount26(R,x=>retL(x.ret)))+chips('부서별',exCount26(R,x=>dNow58(x.dept)));  /* v39: 부서 통합·이름 사전을 따라 셈 (정렬과 같게) */
  const N=30,RV=R.filter(r=>evMatch49(r.x));/* v49: 평가 단계 거르기 */pv.innerHTML=`<div class="twrap"><table class="t"><thead><tr><th>번호</th><th>서가</th><th>기록물철 제목</th><th>생산연도</th><th>보존기간</th><th>만료</th><th>구분</th>${led?'<th>출처</th>':''}</tr></thead><tbody>${RV.slice(0,N).map(({x,e,st,over})=>`<tr><td class="idt">${esc(x.id)}</td><td>${esc(locOf(x)||'')}</td><td>${esc(titleV(x))}</td><td>${esc(String(x.y1??''))}${x.y2&&x.y2!==x.y1?'~'+esc(String(x.y2)):''}</td><td>${esc(retL(x.ret))}</td><td>${e}</td><td>${st==='경과'?`경과 ${over}년`:esc(st)}</td>${led?`<td>${esc(exSrc26(x))}${exChk26(x)?' · '+esc(exChk26(x)):''}</td>`:''}</tr>`).join('')}</tbody></table></div>${RV.length>N?`<p class="xs mut">처음 ${N}철만 보입니다. 전체 ${RV.length.toLocaleString()}철은 엑셀·CSV로 저장하세요.</p>`:''}`;evDecorate49(R)}
$('#exYear').oninput=exRender;$('#exWhat').onchange=exRender;if($('#exSrc'))$('#exSrc').onchange=exRender;
/* v39: 생산부서는 부서 통합·이름 사전을 따른 이름. 원래 적힌 이름이 다르면 ‘원래 부서명’ 칸에 남김 (폐기 심의용) */
const EXH26=['생산부서','단위과제','기록물철 제목','생산연도(시작)','생산연도(종료)','보존기간','만료연도','구분','경과 연수','임시번호','서가','상자','출처','대장 점검','원래 부서명','평가 의견'];
const exDept39=x=>{const o=String(x.dept||'').trim(),d=dNow58(o);return [d||'',d!==o?o:'']};
const exLine26=({x,e,st,over})=>{const [d,o]=exDept39(x);return [d,tNow58(x.task)/* v134: 부서는 통합한 이름인데 단위과제만 옛 이름이 나갔음 */,titleV(x),x.y1??'',x.y2??'',retL(x.ret),e,st,st==='경과'?over:'',x.id,locOf(x)||'',bxKey(x)??''/* v125: 옮긴 철은 옛 서가, 대장 철의 상자는 빈칸이었음 */,exSrc26(x),exChk26(x),o,evOpin49(x)]};/* v49: 평가 의견 칸에 단계별 의견 */
/* v114: 화면에서 평가 단계로 걸러도 파일에는 전부 나갔음 → 파일도 거른 철만, 파일 이름과 제목에 거른 것을 적음 */
const exOut114=()=>{const o=exRows(),f=EVF49.replace('결과:','');return f?{...o,R:o.R.filter(r=>evMatch49(r.x)),U:[],f}:{...o,f:''}};
$('#exXlsx').onclick=async()=>{const {Y,R,U,f}=exOut114();if(!R.length&&!U.length)return toast('해당하는 철이 없습니다','n');  /* v39: 명단이 비어도 ‘계산 못 한 철’ 시트는 받을 수 있게 */
  const sum=[...exCount26(R,x=>dNow58(x.dept)).map(([k,n])=>['부서',k,n]),...exCount26(R,x=>retL(x.ret)).map(([k,n])=>['보존기간',k,n])];
  const sheets=[{name:'보존기간 경과',title:`보존기간 경과 기록물 (${Y}년 기준${f?' · '+f:''}) · ${M.org||''} ${M.name}`,
   cols:[{name:'생산부서',w:14},{name:'단위과제',w:20},{name:'기록물철 제목',w:46,wrap:1},{name:'생산연도(시작)',w:9},{name:'생산연도(종료)',w:9},{name:'보존기간',w:9},{name:'만료연도',w:9},{name:'구분',w:16},{name:'경과 연수',w:8},{name:'임시번호',w:10},{name:'서가',w:9},{name:'상자',w:7},{name:'출처',w:14},{name:'대장 점검',w:10},{name:'원래 부서명',w:14},{name:'평가 의견',w:16}],
   rows:R.map(exLine26)},
   {name:'요약',title:`부서별·보존기간별 철 수 (${Y}년 기준)`,cols:[{name:'나눔',w:10},{name:'이름',w:24},{name:'철 수',w:9}],rows:sum}];
  if(!R.length)sheets.length=0;  /* v39: 해당 철이 없으면 ‘계산 못 한 철’ 시트만 */
  if(U.length)sheets.push({name:'계산 못 한 철',title:'연도나 보존기간을 몰라 만료연도를 계산하지 못한 철 (채우면 명단에 들어올 수 있음)',cols:[{name:'임시번호',w:10},{name:'서가',w:9},{name:'기록물철 제목',w:46,wrap:1},{name:'생산연도(시작)',w:9},{name:'생산연도(종료)',w:9},{name:'보존기간',w:9},{name:'생산부서',w:14}],rows:U.map(x=>[x.id,locOf(x)||'',titleV(x),x.y1??'',x.y2??'',retL(x.ret),dNow58(x.dept)||''])});
  await xlsxSave(`보존기간경과_${f?fileSafe(f)+'_':''}${fileSafe(M.name)}_${Y}.xlsx`,sheets)};
if($('#exCsv'))$('#exCsv').onclick=async()=>{const {Y,R,f}=exOut114();if(!R.length)return toast('해당하는 철이 없습니다','n');await csvSave(`보존기간경과_${f?fileSafe(f)+'_':''}${fileSafe(M.name)}_${Y}.csv`,EXH26,R.map(exLine26),'보존기간 경과 명단')};
/* 다른 탭에서 바로 오기: 목록 정리·대장 점검의 [보존기간 경과 명단] */
function goDue26(){card48='due';go('out');setTimeout(()=>{cards48();exRender();$('#exPan')?.scrollIntoView({block:'start'})},60)}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#ckDue26,#tdDue26')){const d=e.target.closest('details');if(d)d.open=false;goDue26()}});
