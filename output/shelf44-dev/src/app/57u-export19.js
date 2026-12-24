/* ===================== v19 내보내기 모음 =====================
   엑셀·CSV 내보내기 버튼이 출력·대장 점검·이동·검수 등 여러 화면에 흩어져 있어 찾기 어려웠음 →
   한 창에 일하는 순서대로(고정 순서) 모으고, 철 수·못 쓰는 이유를 미리 보여 줌.
   각 화면의 버튼은 그대로 둠(그 화면에서 바로 내보내기). 이 창은 같은 함수를 부를 뿐 새 저장 방식을 만들지 않음.
   근거: research_notes/내보내기 통합과 입력 누락 검토/export_hub.md (Power BI·SAP·Carbon·HubSpot 내보내기 기록, 정보 냄새·고정 순서) */
const EXP19_KEY=()=>M?'slr-exp19:'+M.sid:'';
function expLog19(name,size){try{if(!M||/\.json$/i.test(name)&&!/작업|work|백업/i.test(name))return;const k=EXP19_KEY(),a=JSON.parse(lsGet(k)||'[]');a.unshift({n:String(name).slice(0,120),t:now(),s:size||0});lsSet(k,JSON.stringify(a.slice(0,30)))}catch(e){quiet(e)}}
function expList19(){
  try{outScopeInfo()}catch(e){quiet(e)}/* v38: 출력 탭을 열기 전에 목록을 열면 범위 정보가 비어 멈추던 문제 */
  const click=id=>()=>{const b=$('#'+id);if(b&&b.disabled)toast((b.title||'지금은 이 파일을 만들 수 없습니다')+' — 해당 화면에서 조건을 확인하세요','n');else if(b)b.click();else toast('이 버전에는 그 버튼이 없습니다','n')};
  const n=v=>v==null?'':Number(v).toLocaleString()+'철';
  const out=(()=>{try{return outRows().length}catch{return 0}})(),all=I.size,led=LG(),mv=(()=>{try{return movePlanned().length}catch{return 0}})();
  const scope=(()=>{try{return outScope()}catch{return 'all'}})(),scopeT=scope==='ok'?'확정한 철만':scope==='led'?'대장과 맞춘 철만':'살아 있는 철 전부';
  return [
   ['조사 목록',[
    {k:'form',name:'목록대장',d:'고른 양식 그대로 (기관 제출용). 범위: '+scopeT,c:n(out),off:!out&&'내보낼 철이 없습니다',xl:click('outForm'),csv:click('outFormCsv')},
    {k:'transfer',name:'이관목록',d:'이관할 철 목록',c:n(out),off:!out&&'내보낼 철이 없습니다',xl:click('outTransfer')},
    {k:'work',name:'전체 작업목록',d:'지운 철·검사 표시까지 모든 칸 (작업 확인용)',c:n(all),off:!all&&'철이 없습니다',xl:click('outWork')},
    {k:'sorted',name:'분류 목록',d:'[출력 > 그 밖의 출력 > 분류 목록]에서 고른 기준으로 묶어 정렬',c:'',xl:click('soXlsx')}]],
   ['대장 점검',[
    {k:'led',name:'점검 결과',d:'대장 + 대장 밖 철, 현황·불일치 시트, 정수점검서(별지 제7호)',c:led?n(led.n):'',off:!led&&'대장을 먼저 불러오세요 ([대장 점검])',xl:()=>ledXlsx(),csv:()=>ledCsv()},
    {k:'led2',name:'2차 대조용 대장',d:'다음 점검 때 대장으로 다시 불러오는 파일. 등록번호·상태·비고도 들어갑니다',c:n(out),off:!out&&'내보낼 철이 없습니다',xl:click('outLedger')},
    {k:'ledsort',name:'대장 정렬',d:'[대장 점검 > 대장 정렬] 화면에서 묶음·순서를 고른 뒤 저장',c:'',off:!led&&'대장을 먼저 불러오세요',open:()=>{CKS.view='sort';go('check')}}]],
   ['보고',[
    {k:'report',name:'결과보고서 (7종 · 1만 줄이 넘는 표는 시트가 나뉨)',d:'조사 개요·서가 현황·작업자 실적·확인 필요·납품 검사·품질·실물 위치',c:n(all27().length)/* v140: 지운 철까지 셌음 */,off:!all&&'철이 없습니다',xl:()=>opRun('report')},
    {k:'daily',name:'일일보고',d:'[출력 > 보고서]에서 고른 날짜 ('+rpDay()+')',c:'',xl:click('rpXlsx')},
    (()=>{let n=null,f='';try{const o=exOut114();n=o.R.length;f=o.f}catch{}return {k:'retain',name:'보존기간 경과 명단 (평가·폐기 검토)',d:'[출력]에서 고른 기준 연도'+(f?` · 지금 ‘${f}’ 단계만 거른 상태`:'')/* v115: 파일은 거른 철만인데 철 수는 전체로 보였음 */,c:n==null?'':n+'건',off:n===0?(f?`‘${f}’ 단계인 철이 없습니다`:'기준 연도에 경과한 철이 없습니다'):'',xl:click('exXlsx')}})(),
    (()=>{let L=[];try{L=exRows().R.map(r=>r.x).filter(x=>x.evC==='폐기')}catch(e){quiet(e)}return {k:'drop',name:'폐기 목록',d:'평가심의에서 ‘폐기’로 정한 철 ([출력]에서 고른 기준 연도). 결재용 목록과 서가별 꺼내기',c:n(L.length),off:!L.length&&'심의 결과가 ‘폐기’인 철이 없습니다 ([출력 > 보존기간 경과])',xl:()=>evDrop115(L)}})(),
    {k:'audit',name:'표본 검수 결과',d:'무작위 표본 대조 결과',c:M.au?n((M.au.ids||[]).length):'',off:!M.au&&'표본 검수를 먼저 하세요 ([출력 > 검수])',xl:()=>auXlsx()}]],
   ['이동',[
    {k:'move',name:'이동 목록 (지시서)',d:'옮길 자리를 정한 철',c:n(mv),off:!mv&&'옮길 자리를 정한 철이 없습니다',xl:()=>moveXlsx()}]],
   ['작업 파일',[
    {k:'json',name:'작업 파일 (JSON)',d:'다른 기기와 합치거나 다시 열 때 쓰는 원본. 엑셀이 아닙니다',c:n(all),json:true}]]
  ]}
/* v20 내보내기 전 확인: 고칠 것이 남았는지 한 줄로 (ArchivesSpace·NARA SF-135처럼 '제출 전 점검'을 먼저 보여 줌) */
function pre20(){try{const L=listItems(),F=checks().flags,K=['need','dup','volgap','year','ret','pii'],c={};
  for(const it of L){for(const f of F.get(it.id)||[])if(K.includes(f))c[f]=(c[f]||0)+1;}
  const parts=K.filter(k=>c[k]).map(k=>FLAGS[k][0]+' '+c[k]+'건');
  /* v144: 정하지 않은 값과 점검 안 한 철이 있어도 '고칠 것이 없습니다'라고 했음 */
  if(!READONLY&&!LOCK_LOST)sameConf124();const cf=(M.fconf||[]).length+M.conflicts.length;let un=0;if(isLedSurvey())for(const x of I.values())if(isLed(x)&&!x.del&&!x.chk)un++;
  if(cf)parts.unshift('두 사람이 다르게 적음 '+cf+'건');if(un)parts.push('아직 점검하지 않은 대장 철 '+un.toLocaleString()+'철');const go144=cf?((M.fconf||[]).length?'fconf':'conf'):K.find(k=>c[k]);
  if(!parts.length)return '<div class="pre20 ok sm">내보내기 전 확인: 고칠 것이 없습니다 ('+L.length+'철)</div>';
  return '<div class="pre20 sm"><b>내보내기 전 확인</b> · '+esc(parts.join(' · '))+(go144?' <button type="button" class="btn s" id="pre20Go" data-f20="'+go144+'">목록 정리에서 보기</button>':'')+'<div class="xs mut">그대로 내보내도 되지만, 제출용이면 먼저 고치는 것이 좋습니다.</div></div>'}catch(e){return ''}}
async function exportHub19(){
  if(!M)return toast('조사를 먼저 시작하세요','n');
  const G=expList19(),log=(()=>{try{return JSON.parse(lsGet(EXP19_KEY())||'[]')}catch{return []}})();
  const row=x=>`<tr data-k19="${x.k}"><td><b>${esc(x.name)}</b><div class="xs mut">${esc(x.d)}</div>${x.off?`<div class="xs warn58">${esc(x.off)}</div>`:''}</td><td class="sm" style="white-space:nowrap;text-align:right">${esc(x.c||'')}</td><td style="white-space:nowrap">`+
    (x.json?'<button class="btn s" data-p54="backup">저장</button>':x.open?`<button class="btn s" data-x19="open" ${x.off?'disabled':''}>화면 열기</button>`:`<button class="btn s" data-x19="xl" ${x.off?'disabled':''}>엑셀</button>`+(x.csv?` <button class="btn s" data-x19="csv" ${x.off?'disabled':''}>CSV</button>`:''))+'</td></tr>';
  const pre=pre20();
  const html='<h3>내보내기 모음</h3>'+pre+'<p class="sm">엑셀·CSV로 내보내는 것을 모두 모았습니다. 각 화면의 버튼과 같은 파일을 만듭니다. 기관 제출용은 <b>엑셀</b>, 다른 프로그램에 넣을 때는 <b>CSV</b>를 쓰세요.</p>'+
    '<div class="scroll" style="max-height:60vh"><table class="t exp19">'+G.map(([g,L])=>`<tbody><tr><th colspan="3">${esc(g)}</th></tr>${L.map(row).join('')}</tbody>`).join('')+'</table>'+
    (log.length?'<details style="margin-top:10px"><summary class="sm">최근 내보낸 파일 '+log.length+'개 (이 기기)</summary><ul class="xs">'+log.slice(0,15).map(a=>'<li>'+esc(fmtT(a.t))+' · '+esc(a.n)+(a.s?' · '+Math.max(1,Math.round(a.s/1024)).toLocaleString()+' KB':'')+'</li>').join('')+'</ul></details>':'')+'</div>';
  const wait=modal(html,[{label:'닫기',v:null}]);
  $('#pre20Go')?.addEventListener('click',e=>{const f=e.currentTarget.dataset.f20;close();setTimeout(()=>{TD.filter=f||'all';TD.page=0;TD.q='';go('tidy')},0)});
  const close=()=>$('#modalBox .acts button')?.click();
  const find=k=>G.flatMap(g=>g[1]).find(x=>x.k===k);
  for(const b of $$('#modalBox [data-x19]'))b.onclick=()=>{const x=find(b.closest('tr').dataset.k19);if(!x||x.off)return;const f=x[b.dataset.x19];close();setTimeout(()=>{try{const r=f();r&&r.catch&&r.catch(e=>toast(say130(e),'w'))}catch(e){toast(say130(e),'w')}},60)};
  for(const b of $$('#modalBox [data-p54=backup]'))b.addEventListener('click',()=>setTimeout(close,0));
  await wait}
StateP.bind('export19',exportHub19);
/* 출력 탭 맨 위와 작업 도구에서 엽니다 */
(()=>{const t=$('#t-out');if(!t||$('#exp19Open'))return;const d=document.createElement('div');d.className='row exp19bar';
  d.innerHTML='<button type="button" class="btn" id="exp19Open" data-p54="export19">내보내기 모음 (엑셀·CSV 전부)</button><span class="xs mut">흩어진 내보내기를 한 창에서 고릅니다</span>';t.prepend(d)})();
