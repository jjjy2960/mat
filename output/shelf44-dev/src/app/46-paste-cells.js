/* Preserve multi-line input from spreadsheet cells as plain text.
   v39: setRangeText는 maxlength·Ctrl+Z 되돌리기를 무시했음 → insertText로 넣어 둘 다 지킴. 엑셀 셀 끝 줄바꿈 하나는 뺌 */
document.addEventListener('paste',e=>{
 const a=e.target,ta=a instanceof HTMLTextAreaElement,inp=a instanceof HTMLInputElement&&/^(text|search|)$/.test(a.type);if(!(ta||inp)||a.readOnly||a.disabled||e.defaultPrevented||!e.clipboardData)return;
 let s=e.clipboardData.getData('text/plain');if(!/[\r\n]/.test(s))return;
 if(ta&&s.length>5000&&!/^"(?:[^"]|"")*"\s*$/.test(s))return;
 /* v85: 엑셀은 줄바꿈이 든 칸 하나를 "…"로 감싸고 안의 "를 ""로 바꿔 복사함 → 제목에 따옴표가 그대로 저장됐음. 칸 하나면 벗겨 냄, 한 줄 칸(제목 등)은 줄바꿈을 띄어쓰기로 */
 {const q=/^"((?:[^"]|"")*)"\r?\n?$/.exec(s);if(q&&!/\t/.test(s))s=q[1].replace(/""/g,'"')}
 s=s.replace(/\r\n?/g,'\n').replace(/\n$/,'');if(inp)s=s.replace(/\s*\n\s*/g,' ');
 e.preventDefault();document.execCommand('insertText',false,s)
});

function versionItem(a){M.sequence=(M.sequence||0)+1;a.localSeq=M.sequence;a.revision={n:(a.revision?.n||0)+1,id:uid(),by:M.dev.id};a.recordId??=itemKey(a)}
function invalidate(k){const s=k&&M?.shelves[k];if(!s?.sign||!['승인','요청'].includes(s.sign.state))return;
 const t=Math.max(now(),(s.sign.t||0)+1);shSet(s,'sign',{state:'재검토',by:M.dev.name,t,note:'기록 변경'},t);shSet(s,'done',0,t)}
function approvalBlock(g){
 for(const a of g.items){if(a.hold)return '삭제 충돌';if(a.rv==='back'&&!a.ok/* v137: 앞 판에서 확정하고 남은 표시 */)return '반려 미처리';if(!isLed(a)&&(!a.ok||okChanged(a)))return '미확정 철';if(!isLed(a)&&(!a.title||!a.y1&&!a.y2||!yOk(a.y1)||!yOk(a.y2)||yNum(a.y2)&&yNum(a.y1)>yNum(a.y2)))return '필수값 확인'}
 return ''
}
function warnLost(msg){let b=$('#opWarn');if(!b){b=document.createElement('div');b.id='opWarn';b.setAttribute('role','alert');document.body.prepend(b)}
 b.innerHTML='<b>'+esc(msg)+'</b> <button class="btn">다시 저장</button> <button class="btn">긴급 저장 (작업 파일)</button>';b.firstElementChild.nextElementSibling.onclick=async()=>{await flush();if(!saveErr)b.remove()};b.lastElementChild.onclick=saveWork}
let draftTimer13,draftTouched=false;
const draftKey=()=>uxKey()+':drafts';
function draftId(mode,id,shelf){return JSON.stringify([mode,id,shelf])}
function drafts(){return uxRead(draftKey(),{})}
function putDrafts(d){try{localStorage.setItem(draftKey(),JSON.stringify(d));return true}catch{log13('draft');warnLost('초안 저장 실패 · 공간을 확인하세요');return false}}
function rememberDraft(){clearTimeout(draftTimer13);
 if(!M||!draftTouched||ux.resume===false||READONLY||LOCK_LOST)return;
 const mode=F.mode,id=mode==='edit'?F.id:fEl('Id').value,shelf=curShelf(),key=draftId(mode,id,shelf),d=drafts();
 if(F.key13&&F.key13!==key&&F.storage13===draftKey()&&d[F.key13]?.shelf===shelf)delete d[F.key13];
 F.key13=key;F.storage13=draftKey();draftTimer13=0;
 const v={...formVals(),id:fEl('Id').value,y1:fEl('Y1').value,y2:fEl('Y2').value,ret:fEl('Ret').value};if(F.mode==='new'&&F.volPlan)v.vp70=F.volPlan;/* v70: 다음 권 계획도 초안에 */
 d[key]={id,shelf,mode,t:now(),src:itT(I.get(id)||{}),v,car:F.carried};return putDrafts(d)
}
function clearDraft(mode,id){clearTimeout(draftTimer13);
 draftTouched=false;const d=drafts();if(F.storage13===draftKey()&&d[F.key13]?.shelf===curShelf())delete d[F.key13];F.key13=null;delete d[draftId(mode,id,curShelf())];putDrafts(d)
}
/* v62: 초안 내용이 목록에 안 보였고, 원본이 바뀐 초안은 "작업 도구에서 비교하세요"라고만 해 볼 길이 없었음 */
function draftVals62(a){return Object.entries(a&&a.v||{}).filter(([f,v])=>v!=null&&String(v).trim()!==''&&typeof v!=='object')}
function draftSum62(a){const x=draftVals62(a).filter(([f])=>f!=='title').slice(0,4).map(([f,v])=>(FNAME[f]||f)+' '+String(v).slice(0,20));return x.length?' · '+x.join(' · '):''}
async function draftShow62(a){const rows=draftVals62(a);const txt=rows.map(([f,v])=>(FNAME[f]||f)+': '+v).join('\n');
 const v=await modal('<h3>초안 내용 · '+esc(a.id||'')+'</h3><p class="sm">원본이 초안을 만든 뒤에 바뀌어 자동으로 불러오지 않았습니다. 아래 값을 보고 [입력]에서 직접 고치세요.</p><div class="opRows">'+(rows.map(([f,v])=>'<p><b>'+esc(FNAME[f]||f)+'</b> '+esc(String(v))+'</p>').join('')||'<p>저장된 값이 없습니다</p>')+'</div>',[{label:'닫기',v:null},{label:'값 복사',v:1},{label:'원본 열기',v:2,cls:'p'}]);
 if(v===1){try{await navigator.clipboard.writeText(txt);toast('초안 값을 복사했습니다')}catch{toast('복사하지 못했습니다. 값을 직접 옮겨 적으세요','w')}}
 if(v===2&&I.get(a.id)&&!I.get(a.id).del){go('input');await openEditAsk22(a.id)}}
function recoverDraft(a,from142){/* v142: 고친 철을 저장한 직후 '초안을 불러왔습니다. 확인 후 저장하세요'만 보여 저장이 안 된 줄 알았음 → 고쳤다는 말을 함께 */
 const pick62=!!a;if(!M||!pick62&&ux.resume===false)return;
 a??=Object.values(drafts()).filter(d=>d.shelf===curShelf()).sort((a,b)=>b.t-a.t)[0];if(!a)return;
 const it=I.get(a.id);if(a.mode==='edit'&&(!it||it.del||itT(it)!==a.src)||a.mode==='new'&&it&&!it.del)return pick62?draftShow62(a):toast('원본이 바뀌어 초안 자동 복구를 보류했습니다. [작업 도구] → [초안 관리]에서 내용을 보세요','w',{label:'초안 보기',fn:()=>draftShow62(a)});
 if(draftTouched&&rememberDraft()!==true)return;if(TAB!=='input'){draftTouched=true;go('input')}if(a.shelf!==curShelf())commitShelf13(a.shelf);
 if(a.mode==='edit')openEdit(a.id);setForm(a.v,a.mode);if(a.mode==='new'&&Array.isArray(a.v.vp70))F.volPlan=a.v.vp70;F.key13=draftId(a.mode,a.id,a.shelf);F.storage13=draftKey();F.id=a.id;fEl('Ret').value=a.v.ret;if(a.mode==='new'&&a.car){F.carried={...a.car};paintCarried()}/* v141: 새로고침하면 이어받은 칸 표시가 사라져 새 값이 뒤에 붙었음 */draftTouched=true;checkForm();toast((from142?from142+' ':'')+'입력하다 만 새 철을 다시 열었습니다. 이어서 적고 저장하세요')
}
/* v141: 글자 칸의 change는 저장하고 다음 철로 넘어간 뒤에 뒤늦게 와서, 빈 새 철이 '입력 중'이 됐음(되돌리기 거절·고친 뒤 옛 연도가 돌아옴·이어받은 부서 뒤에 새 부서가 붙음). 글자는 input이 이미 알림 */
for(const ev of ['input','change'])$('#form').addEventListener(ev,e=>{if(ev==='change'&&e.isTrusted&&e.target.matches('input:not([type=checkbox]):not([type=radio])'))return;draftTouched=true;scheduleDraft13()});
$('#form').addEventListener('click',e=>{if(e.target.closest('.chip')){draftTouched=true;scheduleDraft13()}});
async function zoneOK(p,s,box,count=1){
 const Z=M.zones||{},a=Z[M.dev.code],warn=[];
 if(a&&!a.del&&(p.code!==M.dev.code||p.n<a.lo||p.n+count-1>a.hi||!a.s.includes(s)||box!=null&&(+box<a.bl||+box>a.bh||!Number.isFinite(+box))))warn.push('배정된 번호·서가·상자 범위를 벗어납니다');
 for(const [c,b] of safeEntries(Z))if(!b.del&&c!==M.dev.code&&(b.s.includes(s)||c===p.code||box!=null&&+box>=b.bl&&+box<=b.bh))warn.push(c+' 구역과 겹칩니다');
 /* v71: 구역 밖 서가에서 철을 저장할 때마다 물었음 → 같은 서가·같은 까닭이면 한 번만 묻고, 그 뒤로는 이 창을 닫을 때까지 넘어감 */
 if(!warn.length)return true;const k71=[M.sid,s,box==null?'':String(box),warn.join('|')].join('\u0001');if(zoneOK.seen71.has(k71))return true;
 const ok71=await ask61(warn.join('\n')+'\n예외로 등록할까요? (이 서가에서는 다시 묻지 않습니다)',{ok:'예외로 등록'});if(ok71)zoneOK.seen71.add(k71);return ok71
}
zoneOK.seen71=new Set();
let batch=null,fresh119=null;/* v119: 마지막 일괄 작업이 바꾸기 전의 고친 시각(이 화면에서만 기억). 작업 파일이 만들어지면(workFile) 지움: 이미 나간 결과를 되돌린 것이 이겨야 하므로 */
function capture(a){if(batch&&!batch.before.has(a.id))batch.before.set(a.id,clone(a))}
function startGroup(name){batch={name,t:now(),before:new Map(),id:uid()}}
function endGroup(){
 const op=batch;batch=null;if(!op)return;
 const rows=[];
 for(const [id,a] of op.before){const b=I.get(id);if(!b)continue;const keys=FIELDS.filter(k=>!same(a[k],b[k])||a.ft[k]!==b.ft[k]);if(!keys.length)continue;
 rows.push({id,oc:a.ok&&okChanged(a)?1:0,/* v137: 하기 전 '확정 뒤 바뀜'이었는지 */rev:b.revision?.id,after:Object.fromEntries(keys.map(k=>[k,b[k]??null])),prev:Object.fromEntries(keys.map(k=>[k,a[k]??null]))})}
 fresh119={id:op.id,m:new Map(rows.map(r=>{const a=op.before.get(r.id);return [r.id,{ft:a.ft,clock29:a.clock29}]}))};
 if(rows.length){(M.batches??=[]).unshift({name:op.name,id:op.id,t:op.t,rows,by:M.dev.name});M.batches=M.batches.slice(0,12);/* v41: 되돌리기 기록 줄 합계 6만 줄까지만 둠(5만 철 일괄 작업 몇 번이면 설정이 수십 MB가 되어 철 하나 저장마다 다시 쓰던 문제). 가장 최근 작업은 늘 남김 */{let n=0;M.batches=M.batches.filter((b,i)=>(n+=b.rows?.length||0)<=60000||i===0)}markMeta()}
}
for(const k of ['bkApply','bkDel','bkOk','bkUnok']){
 const b=$('#'+k),old=b.onclick;b.onclick=async()=>{if(batch||!M)return;if(M&&!AccessQ.allow('일괄 처리'))return;
 if(k!=='bkDel'&&!await ask61(b.textContent+' · 선택 '+TD.sel.size+'철'+(k==='bkApply'?' · '+$('#bkField').selectedOptions[0].textContent+' → '+($('#bkVal').value||'빈칸'):'')+'\n계속할까요?',{ok:'실행'}))return;
 startGroup(k==='bkApply'?'일괄 수정':b.textContent);try{await old.call(b)}finally{endGroup()}}
}
const closeOps=()=>$('#modalBox .acts button')?.click();
async function refreshOps(){if(ro65())return;/* v140: 다른 창이 조사를 가져간 뒤에도 ‘저장 완료’라고 했음 */await flush();renderAll();if(saveErr)StateP.notify();else toast('저장 완료')}
const linkBtn=(k,label)=>'<button class="btn" data-op="'+k+'">'+label+'</button>';
/* v34 작업 도구 목록·별칭을 [찾기](Ctrl+K)에서도 같이 씀 */
const TOOLS34=[['backupMenu','저장·백업 안내 및 실행'],['zip','전체 자료 복사본(ZIP)']/* v62: 프로젝트 전환(=시작 화면의 조사 열기)·일괄 실행 취소·병합 회차(=[이력 조회·복원] 안 단추)는 목록에서만 뺌. 이름으로 부르면 그대로 됨 */,['dmerge','부서 통합'],['lock','작업 기록 (작업 이력·바뀐 것만 나눠 저장)'/* v39: J-1 이름 맞춤 */],['rules','기관별 검사 기준'],['qa','이상·유사 제목 검사'],['sample','검수 (표본·다시 입력)'],['plan','인력·일정 계산'],['exports','내보내기 모음 (엑셀·CSV)'],['points','복구 지점'],['changes','이력 조회·복원'],['health','상태 진단 · 납품 전 검사'],['drafts','초안 관리'],['trash','휴지통·삭제 충돌'],['again','재조사'],['insert','서가 안 순서 옮기기'],['zone','구역·번호 배정'],['base','전체 기준본 저장'],['delta','변경분 저장'],['import','다른 직원 파일 합치기'],['joinfiles','기기별 참여 파일 만들기'],['collect','작업 파일 회수 현황'],['handoff','인수인계'],['compare','합칠 때 다른 값 비교'],['performance','성능 진단 · 경량 조회'],['stream','분할 JSONL 저장'],['resume','분할 파일 재개·정리']];
/* v44: 작업 도구에서 다른 입구와 겹치는 것을 정리.
   ZIP 시험 복원 → [저장·백업 안내 및 실행] 창에 같은 버튼이 있어 목록에서 뺌(기능 그대로).
   분할 Excel(일반) → [내보내기 모음]의 전체 작업목록이 1만 줄마다 시트를 나눠 같은 일을 해서 삭제(납품용 분할은 납품 전 검사에 그대로).
   결과보고서 → 이미 [출력] 탭에만 보였고 찾기 목록에서도 뺌(내보내기 모음 별칭으로 찾힘). 무작위 표본검수 → 이름을 v43 [검수] 카드에 맞춤 */
const TOOL_AL34={sample:'무작위 표본검수 AQL 다시 입력 역방향',joinfiles:'참여 파일 기기 기호 태블릿 나눠 주기 입력자 배포',lock:'작업 설정 작업 이력 감사 변경분 분할 저장',dmerge:'부서 통합 조직 개편 실과 부서명 변경 합치기 폐지',prefs:'글자 크기 화면',dev:'입력자 이름 라벨 기호 기기',collect:'회수 기기별 받은 파일 누락 안 받음 모으기',health:'납품 전 검사 납품용 최종 검사 일괄 확정 승인',backupMenu:'전체 JSON 파일 다운로드 저장 전체 자료 복사본(ZIP) 압축 시험 복원',changes:'이력 되돌리기 이동 병합 변경 전후 대조 일괄 실행 취소 병합 회차 복구',undo:'되돌리기 취소 이력',zip:'압축 백업 ZIP',import:'합치기 병합 불러오기 다른 PC 다른 기기 작업 파일 합치기',exports:'정수점검서 별지 결과보고서 분할 엑셀 엑셀 CSV 내보내기 다운로드 목록대장 이관목록 출력 저장 모음 xlsx',report:'엑셀 xlsx 결과보고서 종합보고서 관리자 보고서 7시트',trash:'복원 되살리기',points:'되돌리기',performance:'메모리 속도',compare:'검토 충돌 전후 비교',insert:'중간 삽입 끼워 넣기 실물 순서',delta:'보내기',base:'json 전체 작업',rounds:'병합 취소'};
/* v62: 현장 모드에서도 관리용 도구(기준본 저장·병합·구역 배정 등)가 모두 보이고 눌렸음 → 현장용만 보이고, 나머지는 관리 모드 확인 */
const FIELD34=new Set(['backupMenu','zip','drafts','handoff','again','health','exports','qa','plan','changes','points']);
function toolList34(){return uiMode()==='field'?TOOLS34.filter(([k])=>FIELD34.has(k)):TOOLS34}
function runTool34(k){recent34('tool:'+k);k==='prefs'?$('#uxPrefs').click():k==='dev'?$('#chipDev').click():opRun(k)}
function operationHome(){
 if(!M)return toast('조사를 먼저 시작하세요','n');
 tools28(toolList34());
 $$('#modalBox [data-op]').forEach(b=>b.onclick=()=>{const k=b.dataset.op;closeOps();setTimeout(()=>runTool34(k),0)})
}
$('#opOpen').onclick=operationHome;
document.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&(ev.isComposing||ev.keyCode===229))ev.stopImmediatePropagation()},true);
document.addEventListener('focusin',ev=>{if(document.documentElement.classList.contains('tablet')&&ev.target.matches('#form input'))setTimeout(()=>{if(document.activeElement===ev.target)ev.target.scrollIntoView({block:'nearest'})},300)});
window.addEventListener('beforeunload',e=>{const safely32=mode!=='idb'||!(unsaved.size||metaUns)||journal();if(content321&&M&&!READONLY&&!LOCK_LOST&&(I.size||draftTouched)||saveErr||M&&!READONLY&&!LOCK_LOST&&(exitRisk32())||jobCancel===false&&$('#opWait')||!safely32){e.preventDefault();e.returnValue=''}});

function opRun(k){/* v39: 막힌 까닭을 한 줄로 뭉뚱그렸음 → 원인별 안내 */
 if(M&&uiMode()==='field'&&!FIELD34.has(k)&&!AccessQ.allow((TOOLS34.find(t=>t[0]===k)||[k,'작업 도구'])[1],()=>opRun(k)))return;/* v62 */
 if(!M||READONLY||LOCK_LOST||busyImport)return toast(why131(),'w');Promise.resolve().then(()=>(m=>m[k]?m[k]():toast('이 판에는 없는 도구입니다. [작업 도구]에서 다시 고르세요','n'))({/* v62: 없는 이름(옛 즐겨찾기 excel 등)이면 TypeError만 떴음 */
 exports:()=>exportHub19(),joinfiles:()=>joinFiles30(),lock:()=>{const b=document.createElement('button');b.dataset.p54='workQ';b.hidden=true;document.body.append(b);b.click();b.remove()},dmerge:()=>deptMerge58(),rounds:()=>actions49('rounds'),collect:()=>collect65(),compare:()=>{/* v62: 현장 모드에서 말없이 관리 모드로 바꿨음 → 위 관리 모드 확인으로 */TD.filter='fconf';go('tidy');renderFconf()},performance:perf29,stream:export29,resume:async()=>{const c=await idbGet('pending29');if(!c)return toast('중단된 분할 읽기가 없습니다');const v=await modal('<h3>분할 읽기 '+c.n+'묶음 저장됨</h3><p>동일 JSONL을 선택하면 저장 지점부터 이어 읽습니다.</p>',[cancel27,{label:'임시 자료 삭제',v:2},yes27('다시 선택')]);if(v===2)await clear29(c);if(v===1){const a=await pickFiles('.jsonl');if(a.length)await importWork(a)}},projects:projects27,rules:policy27,qa:()=>{const q=anomalies27(all27());return table27('품질 후보',qc27,q,q.length+'건 · 같은 서가·연도·부서의 직전 40건과 비교합니다. 자동 수정하지 않습니다.')},sample:sample27,plan:plan27,report:report27,zip:()=>actions49("zip"),trial:()=>actions49("trial"),points:()=>actions49("points"),backupMenu:()=>actions49("backupMenu"),changes:changes23,health:()=>diagnose(false),drafts:()=>opRows('drafts'),trash:()=>opRows('trash'),again:()=>opRows('again'),insert:insertOne,undo:()=>opRows('undo'),zone:zones,base:()=>{snapTake('전체 기준본 저장 전');return bundleExport(true)}/* v62: 기준본을 새로 잡기 전 복구 지점이 없었음 */,delta:()=>bundleExport(false),import:async()=>{const files=await pickFiles('.json,.jsonl,.zip',true);if(files?.length)await importWork(files)},handoff:handoff,final:()=>diagnose(true)
 })).catch(e=>{stopWait();toast(say130(e),'w')})}
function opRows(k,page=0,q=''){
 const titles={drafts:'기기에 저장한 초안',trash:'휴지통과 삭제 충돌',again:'재조사 대상',undo:'최근 일괄 작업 12개'};
 const A=k==='drafts'?Object.values(drafts()):k==='undo'?M.batches||[]:[...I.values()].filter(a=>k==='trash'?a.del||a.hold:!a.del&&(a.chk==='없음'||a.chk==='위치다름'||a.rv==='back'&&!a.ok||a.reviewNote?.text&&!a.reviewNote.done&&!(isLed(a)?a.chk==='있음':a.ok)/* v140: 메모를 한 번 쓰면 찾거나 확정해도 목록에 남았음 */));
 const all=A.filter(a=>[a.id,a.title,a.shelf,a.v?.title,a.name].map(clean52).join(' ').includes(clean52(q)))/* v140 */,rows=all.slice(page*40,page*40+40);
 const acts=[{label:'닫기',v:null}];if(page)acts.push({label:'이전',v:-1});if(all.length>(page+1)*40)acts.push({label:'다음',v:1});
 const p=modal('<h3>'+titles[k]+' · '+all.length+'건</h3><div class="row"><input type="search" id="opQ" style="width:60%" placeholder="제목·서가·번호" value="'+esc(q)+'"><button class="btn" id="opFind">검색</button></div><div class="opRows">'+rows.map((a,i)=>{
 const label=k==='undo'?a.name+' · '+a.rows.length+'철 · '+fmtT(a.t):a.id+' · '+(a.shelf||'')+' · '+(a.v?.title||a.title||'');
 const note=k==='drafts'?fmtT(a.t)+' · '+(a.mode==='edit'?'수정':'신규')+' · 현재 원본 '+(I.get(a.id)?.title||'없음')+draftSum62(a):k==='trash'?a.hold?'삭제·수정 충돌':'삭제됨':k==='again'?(a.rv==='back'&&!a.ok?'반려':a.chk||'재조사')+' '+(a.reviewNote?.text||''):'';
 return '<article><b>'+esc(label)+'</b><p>'+esc(note)+'</p>'+linkBtn(i,k==='undo'?'비교·복원':k==='trash'?'유지·복원':k==='again'?'조사 메모':'불러오기')+(a.hold?linkBtn('d'+i,'삭제 승인'):k==='drafts'?linkBtn('d'+i,'초안 삭제'):k==='again'?linkBtn('d'+i,'기록물 열기'):'')+'</article>'
 }).join('')+'</div>',acts);
 $('#opFind').onclick=()=>{const v=$('#opQ').value;closeOps();opRows(k,0,v)};$('#opQ').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#opFind').click()}};
 $$('#modalBox [data-op]').forEach(b=>b.onclick=async()=>{const x=b.dataset.op,del=x.startsWith('d'),a=rows[parseInt(del?x.slice(1):x)];closeOps();
 if(k==='undo')return UndoP.compare(a);
 if(k==='drafts'){if(!del)return recoverDraft(a);if(await ask61('이 초안을 지울까요?',{ok:'지우기',danger:1})){const d=drafts();const k=draftId(a.mode,a.id,a.shelf);delete d[k];if(putDrafts(d)&&F.key13===k){clearTimeout(draftTimer13);draftTouched=false;F.key13=null}}/* v37: 다른 초안을 지워도 지금 적던 글이 저장 대상에서 빠지던 문제 */return opRows(k,page,q)/* v62: 지울 때마다 창이 닫혔음 */}
 if(k==='trash'){if(!await ask61(a.id+(del?' 삭제를 승인할까요?':' 목록에 복원할까요?'),{ok:del?'삭제 승인':'복원',danger:del})||ro65())return;decide(a,del);if(!del&&M.shelves[a.shelf]?.del){shSet(M.shelves[a.shelf],'del',0);markMeta()}/* v140: 철만 돌아오고 서가는 지워진 채였음 */}
 else if(del){if(isLed(a)){ckOpen(a.shelf);CKS.q=a.title;renderCheck()}else{go('input');/* v39: openEdit를 바로 부르면 복귀가 꺼져 있을 때 적던 새 철·고치던 값이 묻지 않고 사라졌음 → 묻는 입구로 */await openEditAsk22(a.id)}return}
 else{const v=await modal('<h3>재조사 메모 · '+esc(a.id)+'</h3><label class="fld"><span>담당자·조사 결과·다음 위치</span><textarea id="rvNote16" rows="3">'+esc(a.reviewNote?.text||'')+'</textarea></label>',[{label:'취소',v:null},{label:'저장',v:1,cls:'p'}]);if(!v||ro65())return;const text=$('#rvNote16')?.value??'';setF(a,'reviewNote',{text,by:M.dev.name,t:now(),done:!!a.chk&&a.chk==='있음'&&a.rv!=='back'});markItem(a.id)}
 await refreshOps();if(k==='trash'||k==='again')opRows(k,page,q)/* v62: 하나 처리할 때마다 창이 닫혀 다시 열어야 했음 */});
 p.then(v=>{if(v)opRows(k,page+v,q)})
}
async function insertOne(){
 const p140=modal('<h3>서가 안 순서 옮기기</h3><p>먼저 새 철을 일반 입력으로 저장하세요. 같은 서가의 실물 순서만 조정하며 라벨은 유지합니다.</p><label class="fld">옮길 철<input id="opMove"></label><label class="fld">기준 철<input id="opRef"></label><select id="opBefore"><option value="0">기준 철 앞</option><option value="1">기준 철 뒤</option></select>',[{label:'취소',v:null},{label:'옮기기',v:1,cls:'p'}]),two=()=>{const a=I.get(parseId($('#opMove').value)?.id),b=I.get(parseId($('#opRef').value)?.id);return !a||!b||a===b||a.del||b.del||isLed(a)||isLed(b)||a.shelf!==b.shelf?null:[a,b]};
 holdIf140(1,()=>two()?'':'같은 서가의 서로 다른 두 목록 번호를 확인하세요');if(!await p140||ro65())return;const [a,b]=two();
 const s136=a.shelf,l=live().filter(x=>locOf(x)===s136&&x!==a).sort(byOrd136);l.splice(l.indexOf(b)+Number($('#opBefore').value),0,a);
 startGroup('서가 안 순서 옮기기');try{for(const x of l){setOrd136(x,s136,newOrd136());markItem(x.id)}
  for(const x of live().filter(x=>x.to===s136&&!x.mvd&&locOf(x)!==s136).sort((a,b)=>toOrd136(a)-toOrd136(b))){setOrd136(x,s136,newOrd136());markItem(x.id)}/* 이 서가로 올 계획인 철은 그 뒤 */}finally{endGroup()}/* v62: 중간에 오류가 나면 묶음 기록이 열린 채 남았음 */await refreshOps();toast(a.id+jo131(a.id,'을','를')+' '+b.id+(+$('#opBefore').value?' 뒤로':' 앞으로')+' 옮겼습니다')
}
async function zones(){
 const z=M.zones||{},top39=Math.max(0,...safeEntries(z).filter(([,a])=>!a.del).map(([,a])=>+a.bh||0))/* v39: 상자 기본값이 늘 1~100이라 두 번째 구역이 늘 겹쳐 막혔음 */;
 /* v140: 한 칸만 고치려고 열어도 새 배정 값이 채워져, 저장하면 앞서 배정한 서가와 담당자가 말없이 빠졌음 → 그 기호의 배정을 채움 */
 const def=c=>{const a=z[c]&&!z[c].del?z[c]:null;return a?{Name:a.name,Lo:a.lo,Hi:a.hi,Bl:a.bl,Bh:a.bh,Area:a.s.join(', ')}:{Name:M.dev.name,Lo:1,Hi:9999,Bl:top39+1,Bh:top39+100,Area:curShelf()}};let d0=def(M.dev.code);
 const p140=modal('<h3>구역·번호 배정</h3><p class="sm">이미 등록한 서가를 쉼표로 구분하세요. 임시번호는 기호별로 독립적이며 상자와 서가는 중복 배정할 수 없습니다.</p><div class="opRows">'+safeEntries(z).filter(([k,a])=>!a.del).map(([k,a])=>'<p>'+esc(k+' · '+a.name+' · '+a.s.join(', ')+' · '+a.lo+'~'+a.hi+' · 상자 '+a.bl+'~'+a.bh)+'</p>').join('')+'</div><div class="grid2">'+[['Code','기호',M.dev.code],['Name','작업자',d0.Name],['Lo','시작 번호',d0.Lo],['Hi','끝 번호',d0.Hi],['Bl','첫 상자',d0.Bl],['Bh','끝 상자',d0.Bh]].map(([k,l,v])=>'<label class="fld">'+l+'<input id="op'+k+'" value="'+esc(v)+'"></label>').join('')+'</div><label class="fld">서가 목록<input id="opArea" value="'+esc(d0.Area)+'"></label>',[{label:'닫기',v:null},{label:'기호 배정 해제',v:2},{label:'배정 저장',v:1,cls:'p'}]);
 const val=k=>$('#op'+k).value.trim(),read=()=>({c:val('Code').toUpperCase(),s:[...new Set(val('Area').split(',').map(x=>x.trim()).filter(Boolean))],name:val('Name'),lo:+val('Lo'),hi:+val('Hi'),bl:+val('Bl'),bh:+val('Bh')});
 $('#opCode')?.addEventListener('change',()=>{const d=def(val('Code').toUpperCase());for(const k in d)if(val(k)===String(d0[k]))$('#op'+k).value=d[k];d0=d});/* 손으로 고친 칸은 그대로 둠 */
 const bad=save=>{const {c,s,name,lo,hi,bl,bh}=read();if(!save)return !z[c]||z[c].del?c+' 기호에는 배정된 구역이 없습니다':'';
  if(!/^[A-Z]{1,2}$/.test(c))return '기호는 영문 1~2자로 적으세요';if(!name)return '작업자 이름을 적으세요';if(!s.length)return '서가를 적으세요';
  const no=s.filter(k=>!M.shelves[k]?.id||M.shelves[k].del);if(no.length)return '등록되지 않은 서가입니다: '+no.slice(0,5).join(', ');
  if(![lo,hi,bl,bh].every(n=>Number.isSafeInteger(n)&&n>0)||lo>hi||bl>bh||hi>9999999)return '번호와 상자의 처음과 끝을 확인하세요';
  const hit=safeEntries(z).find(([k,a])=>k!==c&&!a.del&&(a.s.some(k=>s.includes(k))||bl<=a.bh&&bh>=a.bl));/* v39: 무엇이 어느 구역과 겹치는지 알림 */
  if(hit){const [k,a]=hit,sh=a.s.filter(x=>s.includes(x));return k+' 구역('+a.name+')과 '+(sh.length?'서가 '+sh.slice(0,3).join(', '):'상자 '+a.bl+'~'+a.bh)+'가 겹칩니다'}return ''};
 holdIf140(1,()=>bad(false));holdIf140(2,()=>bad(true));const v=await p140;if(!v)return;const {c,s,name,lo,hi,bl,bh}=read(),t=now();
 if(v===2){/* v62: 확인 없이 해제했음 */if(!await ask61(c+' 기호('+z[c].name+')의 구역 배정을 해제할까요?\n서가 '+z[c].s.length+'곳의 담당자 표시도 지웁니다.',{ok:'해제',danger:1}))return}
 if(v===1&&z[c]&&!z[c].del){const out=z[c].s.filter(k=>!s.includes(k));if(out.length&&!await ask61(c+' 기호의 배정에서 서가 '+out.length+'곳이 빠집니다.\n'+out.slice(0,8).join(', ')+(out.length>8?' 외':'')+'\n이 서가의 담당자 표시도 지웁니다.',{ok:'저장'}))return}
 if(ro65())return;
 for(const id of z[c]&&!z[c].del&&z[c].s||[])/* v37: 해제한 배정이 다른 구역 담당을 지우던 문제 */if(M.shelves[id]?.asg===z[c].name)shSet(M.shelves[id],'asg','',t);
 z[c]={t,s,name,lo,hi,bl,bh,del:v===2};if(v===1)for(const id of s)shSet(M.shelves[id],'asg',name,t);M.zones=z;markMeta();await refreshOps()
}
async function bundleExport(full){
 if(!full&&!M.base)return toast('관리자가 만든 전체 기준본으로 먼저 시작하세요','n');
 if(!await modal('<h3>'+(full?'새 전체 기준본':'누적 변경분')+'</h3><p>'+(full?'새 기준번호를 발급합니다. 이전 변경분을 먼저 회수하고 모든 기기에 이 파일을 배포하세요. 작업자는 새 조사로 불러오세요.':'기준본 이후 변경된 철과 공통 설정을 포함합니다. 받는 쪽은 동일 기준본이 필요합니다.')+'</p>',[{label:'취소',v:null},{label:'파일 생성',v:1,cls:'p'}]))return;
 await flush();if(saveErr)throw Error(saveErr);
 const n=M.sequence||0;
 const w=workFile(full?undefined:DB?(await read29(DB.transaction('items').objectStore('items').index('seq29').getAll(IDBKeyRange.lowerBound(M.baselineSeq||0,true)))).flatMap(unpack30):undefined);
 if(full)w.base=uid();
 else{w.items=w.items.filter(a=>(a.localSeq||0)>(M.baselineSeq||0));w.delta={id:uid(),round:(M.round29||0)+1,n,device:M.dev.id,count:w.items.length};w.schema='slr-delta/1'}
 waitUI('JSON 생성');try{
 const blob=await workerTask([digest23,proof23,protected23].map(f=>f.toString()).join('\n')+'\nonmessage=async e=>{try{postMessage({out:new Blob([await protected23(e.data)],{type:"application/json"})})}catch(x){postMessage({err:x.message})}}',w);
 if(await download(blob,(full?'전체기준_':'변경분_')+fileSafe(M.name)+'_'+M.dev.code+'_'+stamp()+'.json')===false)return;
 if(full){M.base=w.base;M.round29=0;M.rounds29={};M.baselineSeq=n;M.lastExport=now();M.applied={};markMeta();await flush()}else{M.round29=w.delta.round;markMeta();await flush()}if(saveErr)throw Error(saveErr)
 toast((full?'전체 기준':'누적 변경')+' '+w.items.length+'철 · 다운로드 파일을 확인하세요')
 }finally{stopWait()}
}
function auditData(){
 const a=hubData(),ck=checks(),units=[],all=live(),seen=new Map(),vol=new Map();for(const x of all)if(x.ledOf)vol.set(x.ledOf,(vol.get(x.ledOf)||0)+1);
 const add=(k,n,where,id='')=>units.push([k,n,where,id]);
 for(const x of all){
 if(x.ledOf)continue;
 const f=ck.flags.get(x.id)||[];
 if(!isLed(x))for(const [flag,label] of [['need','필수값'],['year','연도'],['volgap','권호'],['ret','보존기간'],['unok','미확정'],['okchg','확정 후 변경'],['rvback','반려']])if(f.includes(flag))add(label,x.id,x.shelf,x.title);
 if(isLed(x)&&!x.chk)add('미점검',x.id,x.shelf,x.title);
 /* v124: 두 사람이 같은 철을 따로 점검하고 합치면 서로 맞지 않는 값이 함께 남을 수 있음. 어느 쪽이 맞는지는 실물을 봐야 알므로 고치지 않고 알림 */
 if(isLed(x)){const n=vol.get(x.id)||0,q=qtyOf(x);if(n&&n!==q-1)add('권수 확인',x.id,x.shelf,'실물 '+q+'권인데 권별 번호가 '+n+'개');if(x.chk==='없음'&&x.pack!=null&&x.pack!=='')add('상자 확인',x.id,x.shelf,'없음인데 상자 '+x.pack+'에 담김')}
 if(x.hold)add('삭제 결정 필요',x.id,x.shelf,x.title);if(x.serial!=null&&x.serial!==''){if(seen.has(String(x.serial)))add('일련번호 중복',x.id,x.shelf,x.title);seen.set(String(x.serial),x.id)}/* v39: '5'와 5를 같은 번호로 */
 }
 const nums=[...seen.keys()].map(Number).filter(Number.isInteger).sort((a,b)=>a-b);
 for(let i=1;i<nums.length;i++){const prev=nums[i-1];/* v39: 늘 1부터 세어 시작 번호가 501이면 '1~500 누락'으로 납품이 막혔음 → 있는 번호 사이만 */if(nums[i]>prev+1)add('일련번호 누락','','',String(prev+1)+'~'+(nums[i]-1))}
 for(const x of [...M.conflicts,...(M.fconf||[])])add(x.f==='del'?'삭제 충돌':x.f?'칸 충돌':'번호 충돌',x.id,I.get(x.id)?.shelf,x.f?fNm137(x.f):'');/* v123: 'chk'처럼 속 이름이 보고서에 나갔음 */
 for(const g of a.list)if(g.state!=='승인'||g.block)add('서가 미승인','',g.id,g.block||g.state);
 const zones=safeEntries(M.zones).map(([k,v])=>v).filter(x=>!x.del);
 zones.forEach((x,i)=>{if(zones.slice(i+1).some(y=>x.bl<=y.bh&&x.bh>=y.bl||x.s.some(k=>y.s.includes(k))))add('배정 중복','',x.name)});
 if(saveErr||unsaved.size&&mode==='idb')add('미저장','','',saveErr);
 if(!all.length)add('빈 조사','','');
 if(M.policy27)for(const u of anomalies27(all27(),false))if(['필수값 누락','기준 이전'].includes(u[0]))add(...u);
 return {a,units}
}
/* v48: 납품 전 검사 — 전에는 사유를 한 줄로 늘어놓고 하나라도 있으면 납품용 Excel을 막았음(권호 빈틈처럼 정상일 수도 있는 사유 하나에도 막힘).
   이제 '막는 사유'(절차 미완료·내용 문제)와 '알리는 사유'(권호 빈틈, 중복 후보: 확인만 하면 됨)를 나누고, 막는 사유가 없으면 납품용 Excel을 엶.
   관리자는 같은 창에서 '문제 없는 철 모두 확정'·'수량 맞는 서가 모두 승인'을 확인 한 번으로(5만 철이면 100철씩 500번, 서가 1,700번 누르던 일) */
const WARN48=new Set(['권호','권수 확인','상자 확인']),PROC48=new Set(['미확정','미점검','서가 미승인','미저장','빈 조사']);
function split48(units){const warn=[],proc=[],body=[];for(const u of units)(WARN48.has(u[0])?warn:PROC48.has(u[0])?proc:body).push(u);return {warn,proc,body}}
/* 확정해도 되는 철: 자기 철(대장 철 아님)이고 미확정이며 보완 필요·연도 이상이 없는 철 ([목록 정리]의 '한꺼번에 확정'과 같은 기준) */
function okCand48(){const ck=checks();return live().filter(x=>!x.del&&!x.ledOf&&!isLed(x)&&!x.ok&&x.rv!=='back'/* v137: 되돌린 철은 고친 뒤에 */&&!(ck.flags.get(x.id)||[]).some(f=>f==='need'||f==='year'))}
/* 승인해도 되는 서가: 막힘(실물 수 안 적음·수량차이·충돌·점검 미완료·미발견·미확정 철 등)이 없고 아직 승인·반려가 아닌 서가 */
function signCand48(a){return a.list.filter(g=>g.id&&!g.block&&!['승인','반려'].includes(g.state))}
async function diagnose(final){
 for(;;){
 await flush();const {a,units}=auditData(),sp=split48(units),blockN=sp.proc.length+sp.body.length,ck=checks();
 const dupN=ck.dupGroups.filter(g=>g.items.some(x=>!isLed(x))).length/* v137: 대장 철끼리만 겹친 묶음은 [목록 정리]에 없음 */,admin=uiMode()!=='field'&&!READONLY;
 const okL=final&&admin?okCand48():[],sgL=final&&admin?signCand48(a):[];
 const grp=L=>{const m=new Map();for(const u of L)m.set(u[0],(m.get(u[0])||0)+1);return [...m].map(([k,n])=>esc(k)+' <b>'+n.toLocaleString()+'</b>').join(' · ')};
 const acts=[{label:'닫기',v:null},{label:'검사표 저장',v:1}];
 if(okL.length)acts.push({label:`문제 없는 철 ${okL.length.toLocaleString()}철 모두 확정`,v:3});
 if(sgL.length)acts.push({label:`서가 ${sgL.length.toLocaleString()}곳 모두 승인`,v:4});
 if(final&&!blockN)acts.push({label:'납품용 엑셀 만들기',v:2,cls:'p'});
 if(!final&&admin)acts.push({label:'납품 전 검사로',v:5});/* v64: [상태 진단]과 [납품 전 검사]가 같은 검사라 목록에서 하나로 합침 → 진단 창에서 바로 넘어감 */
 const sec=(h,L,extra='')=>L.length||extra?'<p class="sec48"><b>'+h+'</b> '+[grp(L),extra].filter(Boolean).join(' · ')+'</p>':'';
 const warnExtra=dupN?'중복 후보 <b>'+dupN+'</b>묶음 <span class="mut">([목록 정리]의 중복 후보에서 확인)</span>':'';
 const v=await modal('<h3>'+(final?'납품 전 검사':'조사 상태 진단')+'</h3><p>승인 '+a.list.filter(g=>g.state==='승인').length+' / '+a.list.length+'칸 · 막는 사유 '+blockN+'건 · 알리는 사유 '+(sp.warn.length+dupN)+'건</p>'
  +sec('막는 사유 · 절차 미완료:',sp.proc)+sec('막는 사유 · 내용 문제:',sp.body)+sec('알리는 사유(확인만 하면 납품 가능):',sp.warn,warnExtra)
  +'<div class="opRows">'+[...sp.proc,...sp.body,...sp.warn].slice(0,30).map(issue28).join('')+'</div><p>최대 30건 표시 · 같은 철에 여러 사유가 있을 수 있습니다. '+(blockN?'막는 사유를 처리한 뒤 다시 검사하세요. 일반 출력은 계속 사용할 수 있습니다.':'검사 통과'+(sp.warn.length+dupN?'(알리는 사유는 확인만 하세요)':'')+' · 기관별 지정 양식과 제출 범위는 별도 확인하세요.')+'</p>',acts);
 if(v===5)return diagnose(true);
 if(v===1)await hlpXlsx('검사표',[{name:'검사',cols:['사유','번호','서가','상세'].map(name=>({name,w:25})),rows:units.length?units:[['통과','','','']]}]);
 if(v===2)await excelParts(true);
 if(v===3){if(!await ask61(`미확정 철 ${okL.length.toLocaleString()}철을 모두 확정합니다.\n제목·연도가 빠졌거나 이상한 철과 되돌린 철은 빼고 확정합니다. [작업 도구] → [이력 조회·복원]에서 되돌릴 수 있습니다.`,{ok:'확정'}))continue;
  if(!await snapAsk115('납품 전 일괄 확정 전'))continue;const t=now();startGroup('납품 전 일괄 확정');let n=0;try{for(const x of okL){const it=I.get(x.id);if(!it||it.del||it.ok)continue;setOk(it,true,t);markItem(it.id);n++}}finally{endGroup()}
  /* v85: 여기서 모든 서가를 invalidate 하면 손대지 않은 승인 서가까지 재검토로 풀림 — 바뀐 철의 서가는 markItem이 이미 처리 */markMeta();renderAll();toast(n.toLocaleString()+'철을 확정했습니다');continue}
 if(v===4){if(!await ask61(`수량이 맞고 막힘이 없는 서가 ${sgL.length.toLocaleString()}곳을 모두 승인합니다.\n되돌리려면 그 서가 카드에서 [승인 해제]를 누르세요.`,{ok:'승인'}))continue;
  if(!await snapAsk115('납품 전 일괄 승인 전'))continue;const t=now(),fresh=new Map(signCand48(hubData()).map(g=>[g.id,g]));let n=0;
  for(const g0 of sgL){const g=fresh.get(g0.id);if(!g)continue;const r=M.shelves[g.id]??=shNew(g.id,t,Object.keys(M.shelves).length);
   shSet(r,'sign',{state:'승인',by:M.dev.name,t,note:'납품 전 일괄 승인',sig:g.sig},t);shSet(r,'done',t,t);shSet(r,'by',M.dev.name,t);n++}
  markMeta();renderAll();toast('서가 '+n.toLocaleString()+'곳을 승인했습니다');continue}
 return}
}
async function handoff(){
 const a=hubData(),last=live().filter(x=>x.dev===M.dev.id||x.cBy===M.dev.name).sort((x,y)=>itT(y)-itT(x))[0],msg=[M.name+' · '+fmtT(now()),'작업자 '+M.dev.name,'현재 서가 '+(curShelf()||'-')+' · 상자 '+(M.cur.box??'-'),'최근 변경 철 '+(last?.id||'-')+' · 다음 번호 '+M.cur.next,'오늘 등록·점검 '+(a.actual.get(M.dev.name)?.[2]||0)+'철','미발견 '+a.list.reduce((n,g)=>n+g.missing,0)+'철 · 두 사람이 다르게 적은 것 '+(M.conflicts.length+(M.fconf||[]).length),'마지막 전체 내보내기 요청 '+(M.lastExport?fmtT(M.lastExport):'없음'),'남은 서가',...a.list.filter(g=>g.state!=='승인').map(g=>g.id+' · '+stName91(g.state)+' · '+g.block),'다음 작업 및 특이사항',''].join('\n');
 if(await modal('<h3>인수인계</h3><pre class="opRows" style="white-space:pre-wrap">'+esc(msg)+'</pre><input id="opNote" placeholder="다음 작업 및 특이사항">',[{label:'닫기',v:null},{label:'텍스트 저장',v:1,cls:'p'}]))download(new Blob(['\ufeff',msg,$('#opNote').value],{type:'text/plain;charset=utf-8'}),'인수인계_'+stamp()+'.txt')
}
async function excelParts(final){
 const L=live().sort((x,y)=>ncmp(locOf(x),locOf(y))||ordOf136(x)-ordOf136(y)||ncmp(x.id,y.id));
 if(!L.length)return toast('출력할 철이 없습니다','n');
 if(!await modal('<h3>'+(final?'납품용 기본 목록':'분할 Excel')+'</h3><p>삭제 제외 '+L.length+'행 · 단일 파일을 여러 시트로 분할합니다. 기관 양식은 기존 출력 탭을 이용하세요.</p><label class="fld">시트당 행 수 (100~20000)<input type="number" id="opLimit" value="10000"></label>',[{label:'닫기',v:null},{label:'Excel 저장',v:1,cls:'p'}]))return;
 const size=+$('#opLimit').value;if(!Number.isInteger(size)||size<100||size>20000)throw Error('행 수 범위 오류');
 waitUI('분할 Excel 준비');try{
 const cols=['관리번호','제목','서가','부서','단위과제','시작','종료','보존기간','권호','상자','등록번호','일련번호','점검','확정','비고','재조사 메모'],rows=[];
 if(zipOk30()&&L.length>=5000){
 const blob=await excel30([{name:'목록',split:true,length:L.length,cols:cols.map((name,i)=>({name,w:i===1?42:16})),make:(i,end)=>L.slice(i,end).map(x=>[x.id,x.title,locOf(x),dNow58(x.dept),tNow58(x.task),x.y1,x.y2,retL(x.ret),x.vol,x.pack??x.box,x.regNo,x.serial,x.chk,x.ok?'확정':'',x.note,x.reviewNote?.text])}],size);
 await download(blob,(final?'납품_':'분할_')+fileSafe(M.name)+'_'+stamp()+'.xlsx');return}
 for(let j=0;j<L.length;j+=2500){waitUI('출력 자료 정리',j,L.length);await delayFrame();if(jobCancel)throw Error('취소');
 for(const x of L.slice(j,j+2500))rows.push([x.id,x.title,locOf(x),dNow58(x.dept),tNow58(x.task),x.y1,x.y2,retL(x.ret),x.vol,x.pack??x.box,x.regNo,x.serial,x.chk,x.ok?'확정':'',x.note,x.reviewNote?.text])}
 const lib=[...document.scripts].find(s=>s.textContent.includes('SheetJS')&&s.textContent.length>500000&&s.textContent.includes('XLSX.version'))||[...document.scripts].find(s=>s.textContent.includes('SheetJS')&&s.textContent.length>500000);
 waitUI('Excel 생성',L.length,L.length);const out=await workerTask(lib.textContent+'\n;onmessage=({data:d})=>{try{let b=XLSX.utils.book_new();for(let i=0;i<d.rows.length;i+=d.size){let sheet=XLSX.utils.aoa_to_sheet([d.cols,...d.rows.slice(i,i+d.size)]);sheet["!cols"]=d.cols.map((v,k)=>({wch:k===1?42:16}));XLSX.utils.book_append_sheet(b,sheet,"목록_"+(1+i/d.size))}const out=XLSX.write(b,{type:"array",bookType:"xlsx",compression:true});postMessage({out},[out])}catch(e){postMessage({err:e.message})}}',{size,rows,cols});
 await download(new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),(final?'납품_':'분할_')+fileSafe(M.name)+'_'+stamp()+'.xlsx')
 }finally{stopWait()}
}

window.__slrDict=(v,f)=>match52(v,f,dict52()).key;window.__slr={ordOf136,Plan121,dropDraw19(){if(M){delete M.draw44;markMeta()}},placeAll,placeLeft,placeGroups,placeCols,placeFor,placeTest,pairList,pairJoin,cmpCat,mapGet,mapStat,CKS,MAPS,bxList,bxMove,bxFit,nmAll,nmResolve,nmApply,nmSimilar,sqCur,foundRows,outScope,auDraw,auStats,auSet,auPop,get AU(){return M&&M.au},migrate,fmtOf,FMT,packIn,setPack,gsFind,gsGo,volSync,volsOf,ckQty,setQty,archIndex,archOpen,dirMerge,dirMine,get dirh(){return dirh},shMerge,soRows,exRows,listItems,ledIndex,ledStats,setChk,autoChk,ledDiff,locOf,planPairs,planFill,setMoved,shelfSpan,soCmp,mergeMeta,rpData,outRows,shelfRanges,tdRows,rackGroups,get M(){return M},t16:{actions:actions49,snapPrune,journal,markMeta,rawDump16,kbHelp,get exporting(){return exporting49}},autoWrite,_setFsh:h=>{fsh=h;fshOk=true},workText,get I(){return I},flush,checks,mergeItem,boxSummary,importWork,workFile,parseId,form,scanSheet,buildForm,formSheet,cellVal,tYear,rkGen};
const col27={title:'제목',y1:'생산연도',dept:'생산부서',task:'단위과제',ret:'보존기간',form:'형태',x:'추가 항목'},fields27=['y1','dept','task','ret','form','x'],cancel27={label:'닫기',v:null},yes27=label=>({label,v:1,cls:'p'});
const pref27=()=>M.cur.p27||{},rules27=()=>M.policy27||{},all27=()=>live().filter(x=>!x.ledOf),entries27=(keys,on)=>keys.map(k=>'<label><input type="checkbox" data-p27="'+k+'" '+(on.includes(k)?'checked':'')+'> '+col27[k]+'</label>').join(''),chosen27=()=>$$('#modalBox [data-p27]:checked').map(x=>x.dataset.p27);
function carry27(v){
 const a={id:M.cur.next,reg:'미등록'},keys=pref27().pins||fields27;
 for(const k of keys)if(fields27.includes(k))a[k]=v[k];
 if(keys.includes('y1'))a.y2=v.y2;setForm(a,'new');F.carried=Object.fromEntries(keys.map(k=>[k,!!a[k]]));F.carried.y2=!!a.y2;F.xc=keys.includes('x');setXVals(F.xv);paintCarried();e9Snap();bar27();preview50(formVals())
}
/* v141: 옮긴 철이 옛 칸 번호를 그대로 달고 나왔음 → 서가가 칸보다 나중에 바뀌었으면 칸은 모르는 것으로 */
const placeOf141=x=>(x.ft?.shelf||0)>(x.ft?.place27||0)?'':x.place27||'';
function place27(){const p=pref27();return [p.side,p.level].filter(Boolean).join(' ')}
function bar27(){
 if(!M)return;context50();
 const p=pref27(),r=M.cur.stop27;
 /* 12-15R23: [연속 입력 화면]은 [집중 입력]과 같은 화면이라 하나로 합침. 옛 설정이 켜져 있었으면 집중 입력을 켬 */
 if(p.fast){delete M.cur.p27.fast;markMeta();if(!ux.focus){ux.focus=true;lsSet('slr-ux21',JSON.stringify(ux));uxDevice()}}
 /* v99: 서가 번호는 바로 옆 서가 칸에 이미 보여서 [위치] 단추에는 칸·단만(같은 정보 두 번 → 한 번) */$('#route27').textContent=curShelf()?(place27()||'위치'):'서가 선택';
 $('#pin27').textContent='입력 설정 · 유지 '+(p.pins||fields27).length;
 $('#last27').textContent=r?'직전 '+r.id+' · '+r.s:'이어서 입력';$('#last27').disabled=!r;
 $('#dock27').hidden=!p.hand||TAB!=='input';$('#dock27').classList.toggle('left27',p.hand==='left');
 $('#dockSave27').textContent=F.mode==='edit'?'수정 저장':'저장 · 다음'
}
async function pins27(){
 const p=pref27();
 if(!await modal('<h3>연속 입력 설정</h3><p>저장 후 다음 철에 유지할 값</p><div class="pick27">'+entries27(fields27,p.pins||fields27)+'</div><p class="sm mut">목록을 접고 입력 칸만 크게 보려면 입력 화면 위 [집중 입력]을 누르세요.</p><p>한 손 조작 <select id="hand27">'+[['','사용 안 함'],['left','왼손'],['right','오른손']].map(([k,n])=>'<option value="'+k+'" '+(p.hand===k?'selected':'')+'>'+n+'</option>').join('')+'</select></p><p class="sm">Alt+T 제목 · F4 위치 · F6 실물 대조 · Ctrl+Enter 저장</p>',[cancel27,yes27('설정 적용')]))return;
 M.cur.p27={...p,pins:chosen27(),hand:$('#hand27').value};markMeta();bar27();focusNext()
}
async function route27(){
 const p=pref27();
 if(!await modal('<h3>작업 위치 이동</h3><div class="pick27"><label>서가 <input id="rack27" list="rackList27" value="'+esc(curShelf())+'"></label><datalist id="rackList27">'+shelfList().map(a=>'<option value="'+esc(a.id)+'">').join('')+'</datalist><label>면 <input id="side27" maxlength="12" placeholder="A면" value="'+esc(p.side||'')+'"></label><label>칸 <input id="level27" type="number" min="1" placeholder="예: 1" value="'+esc(parseInt(p.level)||'')+'"></label></div><p class="sm">면·칸은 신규 철에 기록합니다. 기존 철의 위치는 바뀌지 않습니다.</p>',[cancel27,yes27('위치 적용')]))return;
 const s=$('#rack27').value.trim(),n=$('#level27').value;if(!s||!shelfList().some(x=>x.id===s)||n&&(!Number.isInteger(+n)||n<1))return toast('등록된 서가와 칸 번호를 확인하세요','w');
 if(F.mode==='edit'||draftTouched&&s!==curShelf())return toast('입력하던 철을 저장하거나 비운 뒤 누르세요','n');
 const side=$('#side27').value.trim();if(!await setShelf(s))return;M.cur.p27={...p,side,level:n?n+'칸':''};markMeta();bar27();focusNext()/* v144: 초점이 [위치] 단추에 남아 제목을 칠 수 없었음 */
}
async function resume27(){const r=M.cur.stop27;if(!r||F.mode==='edit'||draftTouched||!M.shelves[r.s]||M.shelves[r.s].del)return toast('입력하던 철을 저장하거나 비운 뒤 누르세요','n');if(!await setShelf(r.s))return;M.cur.p27={...pref27(),side:r.side,level:r.level};markMeta();bar27();focusNext()}
function step27(n){if(draftTouched||F.mode==='edit')return toast('현재 입력을 먼저 저장하세요','n');M.cur.p27={...pref27(),level:Math.max(1,(parseInt(pref27().level)||1)+n)+'칸'};markMeta();bar27()}
/* v143: 모든 열이 24칸이라 종이로 뽑으면 글자가 아주 작고 긴 제목은 옆으로 넘쳤음 → 내용에 맞는 너비, 긴 글 칸은 줄바꿈 */
const W143={'기록물 제목':46,'제목':46,'상세':46,'내용':40,'확인 사유':30,'사유':20,'메모':24,'검사':16,'구분':20,'값':36,'항목':16,'담당':12,'처리자':12,'작업자':14,'상태':10,'번호':11,'서가':11,'면·칸':10};
function sheet27(name,cols,rows){return {name,cols:cols.map(name=>({name,w:W143[name]||11,wrap:W143[name]>=20})),rows:rows.length?rows:[['해당 없음']]}}
function compare27(ids,a){
 const order=new Map(a.map((x,i)=>[x.id,i])),seen=new Set(),t=[],at=[],prev=[],keep=new Set(),rows=[];
 ids.forEach((id,i)=>{if(seen.has(id)){rows[i]=['중복 입력',id,i+1,''];return}seen.add(id);const j=order.get(id);if(j==null){rows[i]=['목록 외',id,i+1,''];return}
 let l=0,h=t.length;while(l<h){let m=(l+h)>>1;if(t[m]<j)l=m+1;else h=m}prev[i]=at[l-1];t[l]=j;at[l]=i});
 for(let i=at.at(-1);i!=null;i=prev[i])keep.add(i);
 ids.forEach((id,i)=>{if(!rows[i])rows[i]=[keep.has(i)?'일치':'이동 후보',id,i+1,order.get(id)+1]});
 a.forEach((x,i)=>{if(!seen.has(x.id))rows.push(['실물 미확인',x.id,'',i+1])});return rows
}
async function physical27(){
 if(!curShelf())return toast('서가를 먼저 선택하세요');
 if(!await modal('<h3>실물 순서 대조 · '+esc(curShelf())+'</h3><p>현재 서가의 전체 임시번호를 실물 순으로 붙여 넣으세요. 공백·줄바꿈·쉼표로 구분합니다.</p><textarea id="ids27" rows="5" style="width:100%" placeholder="A-0001 A-0003 A-0002"></textarea><p class="sm">면·칸 전체를 포함합니다. 순서가 바뀐 후보만 표시하며 원본을 수정하지 않습니다.</p>',[cancel27,yes27('대조 실행')]))return;
 const ids=$('#ids27').value.trim().split(/[\s,]+/).filter(Boolean).map(x=>parseId(x)?.id||x);if(!ids.length)return toast('번호를 입력하세요');
 const a=all27().filter(x=>locOf(x)===curShelf()).sort((a,b)=>ordOf136(a)-ordOf136(b)||ncmp(a.id,b.id)),rows=compare27(ids,a);
 return table27('실물 순서 대조',['판정','관리번호','실물 순번','목록 순번'],rows,'전체 '+rows.length+'건 · 확인 '+rows.filter(r=>r[0]!=='일치').length+'건',true)
}
async function table27(title,cols,rows,note='',diff=false){
 const b=diff?rows.filter(r=>r[0]!=='일치'):rows;
 if(await modal('<h3>'+esc(title)+'</h3><p>'+esc(note)+'</p><div class="opRows">'+b.slice(0,80).map(r=>title==='품질 후보'?issue28(r):'<article><b>'+esc(r[0])+'</b> '+esc(r.slice(1).join(' · '))+'</article>').join('')+(b.length?'':'확인할 항목이 없습니다.')+'</div><p class="sm">화면은 최대 80건 · Excel은 전체 내역</p>',[cancel27,yes27('전체 Excel')]))await book27(title,[sheet27(title,cols,rows)])
}
function distance27(a,b){
 if(a===b)return 0;if(Math.abs(a.length-b.length)>1)return 2;
 if(a.length>b.length)return distance27(b,a);
 let i=0,j=0,d=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++}else{if(++d>1)return 2;if(a.length===b.length)i++;j++}}return d+b.length-j
}
function anomalies27(a,similar=true){
 const rows=[],seen=new Map(),reg=new Map(),r=rules27();
 for(const x of a){
 const add=(k,v)=>rows.push([k,x.id,x.shelf||'',v||'',x.title||'']);
 for(const k of r.required||[])if(!String(x[k]??'').trim())add('필수값 누락',col27[k]);
 if(x.y1>x.y2&&x.y2)add('연도 역전',x.y1+'~'+x.y2);
 if(+x.y1>THIS_YEAR||+x.y2>THIS_YEAR)add('미래 연도',String(x.y2||x.y1));
 if(r.min&&+x.y1>0&&+x.y1<r.min)add('기준 이전',String(x.y1));
 if(x.regNo){if(reg.has(x.regNo))add('등록번호 중복',reg.get(x.regNo));else reg.set(x.regNo,x.id)}
 if(!similar||!x.title)continue;
 const s=x.title.normalize('NFC').replace(/\s/g,'').toLowerCase(),k=JSON.stringify([x.y1,x.dept,x.shelf]);if(s.length<3)continue;
 const q=seen.get(k)||[];for(let i=q.length-1;i>=0;i--){const d=distance27(s,q[i][0]);if(d<=1){add(d?'오타 후보':'동일 제목',q[i][1]+' '+q[i][2]);break}}
 q.push([s,x.id,x.title]);if(q.length>40)q.shift();seen.set(k,q)
 }return rows
}
async function policy27(){
 const p=rules27(),p140=modal('<h3>기관별 검사 기준</h3><p>'+esc(M.org||M.name)+' · 현재 조사에 적용</p><div class="pick27">'+entries27(['title','y1','dept','task','ret','form'],p.required||[])+'</div><label>생산연도 하한 <input id="min27" type="number" placeholder="제한 없음" value="'+esc(p.min||'')+'"></label><p class="sm">선택한 필수값 누락과 하한 미달은 납품 전 검사에 포함합니다. 기존 작업에는 합치기로 기준을 덮어쓰지 않습니다.</p>',[cancel27,yes27('기준 저장')]),yr=()=>+$('#min27').value;
 holdIf140(1,()=>Number.isInteger(yr())&&yr()>=0&&yr()<=THIS_YEAR?'':'생산연도 하한을 확인하세요 ('+THIS_YEAR+' 이하)');if(!await p140||ro65())return;const min=yr();M.policy27={required:chosen27(),min};markMeta();toast('검사 기준 저장')
}
async function projects27(){
 if(!archOk())return toast('이 브라우저에서는 조사를 보관할 수 없습니다','n');
 const a=(await archIndex()).filter(x=>(x.k||x.sid)!==M.sid);
 const p=modal('<h3>조사 전환</h3><p>현재 · '+esc(M.name)+' · '+I.size+'철</p><div class="opRows">'+a.map((x,i)=>'<article>'+esc(x.name)+' · '+(x.n+x.nl)+'철 '+linkBtn(i,'열기')+'</article>').join('')+'</div><p>전환 전 현재 조사를 이 기기에 보관합니다. 외부 ZIP도 저장하세요.</p>',[cancel27,yes27('보관 후 새 조사')]);
 $$('#modalBox [data-op]').forEach(b=>b.onclick=()=>{closeOps();setTimeout(()=>archOpen(a[+b.dataset.op].k||a[+b.dataset.op].sid),0)});if(await p)await archStash()
}
async function sample27(){
 const n=auPop({}).length;if(!n)return toast('추출할 철이 없습니다');
 if(M.au){card48='au';go('out');setTimeout(()=>$('#auBody').scrollIntoView(),60);return}
 const p140=modal('<h3>무작위 표본검수</h3><p>대상 '+n+'철 · 기본 5%, 최소 30철 이내에서 모집단 크기로 제한</p><input id="sn27" type="number" value="'+Math.min(n,Math.max(30,Math.ceil(.05*n)))+'">',[cancel27,yes27('표본 추출')]),num=()=>+$('#sn27').value;
 holdIf140(1,()=>Number.isInteger(num())&&num()>=1&&num()<=n?'':'표본 수는 1에서 '+n+' 사이로 적으세요');if(!await p140||ro65())return;const k=num();
 const seed=crypto.getRandomValues(new Uint32Array(1))[0]%2147483646+1;M.au={id:'AU'+rid(),t:now(),by:M.dev.name,seed,meth:'rand',scope:{},ids:auDraw(k,'rand',{},seed),res:{}};markMeta();AU.flt='all';AU.side='fwd';card48='au';go('out');setTimeout(()=>$('#auBody').scrollIntoView(),60)
}
function plan27(){
 const a=hubData(),v=[['남은 철',a.ledger?Math.max(0,a.total-a.done):a.list.reduce((s,g)=>s+Math.max(0,(g.s.expected??g.n)-g.n),0)/* v140: 실물 수를 안 적은 서가의 철까지 빼서 남은 철이 0으로 나왔음 */],['작업자 수',4],['1인당 하루 처리량',500],['효율 (%)',85],['목표 작업일',10]];
 modal('<h3>인력 및 일정 계산</h3><p>실측 완료 '+a.done+'철 · 예상 수량 미입력 '+a.unknown+'칸. 남은 철과 가정값을 확인하세요.</p><div class="pick27">'+v.map(([k,n],i)=>'<label>'+k+'<input id="pl27'+i+'" type="number" value="'+n+'"></label>').join('')+'</div><p class="result27" id="ans27"></p>',[cancel27]);
 const update=()=>{const [r,w,p,e,d]=v.map((_,i)=>+$('#pl27'+i).value);$('#ans27').textContent=r>=0&&[r,w,d].every(Number.isInteger)&&w>0&&p>0&&e>0&&e<=100&&d>0?'예상 '+Math.ceil(r*100/(w*p*e))+'작업일 · 목표 달성에 총 '+Math.ceil(r*100/(d*p*e))+'명 필요':'입력값을 확인하세요'};$$('#modalBox input').forEach(x=>x.oninput=update);update()
}
/* v141: 대장 점검 결과(있음·없음·위치다름·대장외)가 보고서 첫 장에 없었음 */
const led141=()=>{if(!LG())return [];const s=ledStats(ledIndex().L);return [['있음',s.ok],['없음',s.no],['위치다름',s.mv],['대장외 발견',live().filter(x=>!isLed(x)&&!x.ledOf).length]]};
async function report27(){
 await flush();if(saveErr)throw Error(saveErr);
 const {a,units}=auditData(),b=all27(),q=anomalies27(b),s=auStats(),L=a.list,ok=L.filter(g=>g.state==='승인').length;if(I.size>=5000){CK=null;CKv=-1}
 const ex=[...live().filter(x=>x.chk==='없음'||x.chk==='위치다름'||x.rv==='back'&&!x.ok).map(x=>[x.id,x.title,x.shelf,x.rv==='back'&&!x.ok?'반려':x.chk==='위치다름'&&x.real?'위치다름 → '+x.real:x.chk]/* v123: 어디 있는지도 */),...M.conflicts.map(x=>[x.id,x.title,x.shelf,'번호 충돌']),...(M.fconf||[]).map(c=>[c.id,I.get(c.id)?.title,I.get(c.id)?.shelf,'칸 충돌 '+fNm137(c.f)])];
 await book27('결과보고서',[sheet27('조사 개요',['구분','값'],[['기관',M.org||''],['조사명',M.name],['기준 시각',fmtT(now())],['작성자',M.dev?.name||''],['조사 방식',a.ledger?'대장 점검':'목록 작성'],['처리 철',a.done],['목표 철',a.unknown?'수량 미입력 서가 있음':a.total],['서가 칸 수',L.length],['승인 칸',ok],['번호 충돌',M.conflicts.length],['칸 충돌',M.fconf?.length||0],...led141(),['확인 필요 철',new Set([...live().filter(x=>x.chk==='없음'||x.chk==='위치다름'||x.rv==='back'&&!x.ok),...M.conflicts,...(M.fconf||[]).map(c=>I.get(c.id)).filter(Boolean)].map(itemKey)).size]/* v37: 사유 수가 아니라 철 수 */,['납품 검사 사항',units.length],['품질 후보',q.length],['표본검수 완료',s?.n||0],['표본 불합격',s?.bad||0],...merged124()]),
 sheet27('서가 현황',['서가','담당','실물 철','등록 철','차이','권 수','미점검','미발견','충돌 철','상태','사유','처리자','메모'],L.map(g=>[g.id||'미지정',g.s.asg||'',g.s.expected??'',g.n,g.s.expected==null?'':g.n-g.s.expected,g.q,g.left,g.missing,g.issues,stName91(g.state)/* v92: 엑셀 상태 열도 화면과 같은 이름(조사 중·완료·승인) */,g.block||'',g.s.sign?.by||'',g.s.sign?.note||''])),
 sheet27('작업자 실적',['작업자','입력 철','대장 점검','오늘 합계'],[...a.actual].map(([k,v])=>[k,...v.slice(0,3)])),
 sheet27('확인 필요',['번호','기록물 제목','서가','확인 사유'],ex),sheet27('납품 검사',['항목','번호','서가','상세'],units.slice().sort((x,y)=>ncmp(x[0],y[0])||ncmp(x[2]||'',y[2]||'')||ncmp(x[1]||'',y[1]||''))/* v123: 합친 순서에 따라 줄 순서가 달랐음 → 항목·서가·번호 순 */),sheet27('품질 후보',qc27,q),sheet27('실물 위치',['번호','서가','면·칸','제목'],b.filter(x=>x.chk!=='없음'&&(!isLed(x)||x.chk||x.mvd)/* v144: 아직 점검하지 않은 대장 철이 실물을 본 것처럼 실렸음 */)/* v141: 서가에 없는 철이 대장 서가에 있는 것처럼 나왔음 */.sort((x,y)=>ncmp(locOf(x)||'',locOf(y)||'')||ncmp(placeOf141(x),placeOf141(y))||ordOf136(x)-ordOf136(y)||ncmp(x.id,y.id))/* v42 G-18: 서가→면·칸→놓인 순서로(입력 순이라 찾기 어려웠음) */.map(x=>[x.id,locOf(x)||'',placeOf141(x),x.title]))])
}
const qc27=['검사','번호','서가','내용','제목'];
$('#pin27').onclick=pins27;$('#route27').onclick=route27;$('#last27').onclick=resume27;$('#cmp27').onclick=physical27;$('#dockSave27').onclick=()=>$('#fSave').click();$('#dockUp27').onclick=()=>step27(1);$('#dockDown27').onclick=()=>step27(-1);
document.addEventListener('keydown',e=>{if(TAB!=='input'||!M||e.isComposing||e.repeat||uiBusy()||document.body.classList.contains('pane32')&&$('#t-input').dataset.pane!=='write'||READONLY||LOCK_LOST)return;const fn=(e.altKey&&e.code==='KeyT'?focusNext:null)||({F4:route27,F6:physical27})[e.key]||(e.ctrlKey&&e.key==='Enter'?()=>$('#fSave').click():null);if(fn){e.preventDefault();e.stopImmediatePropagation();fn()}},true)
async function book27(name,sheets){
 if(sheets.reduce((n,s)=>n+s.rows.length,0)<5000)return hlpXlsx(name,sheets);
 const lib=[...document.scripts].find(s=>s.textContent.includes('SheetJS')&&s.textContent.length>500000);
 waitUI('대용량 보고서 작성 · 1만 행씩 분할');
 try{
 if(zipOk30()){const blob=await excel30(sheets);await download(blob,name+'_'+fileSafe(M.name)+'_'+stamp()+'.xlsx');return}
 const out=await workerTask(lib.textContent+'\n;onmessage=({data})=>{try{const b=XLSX.utils.book_new();for(const s of data){for(let j=0;j<s.rows.length;j+=10000){const x=XLSX.utils.aoa_to_sheet([s.cols.map(c=>c.name),...s.rows.slice(j,j+10000)]);x["!cols"]=s.cols.map(c=>({wch:c.w}));XLSX.utils.book_append_sheet(b,x,s.name+(s.rows.length>10000?"_"+(1+j/10000):""))}}const out=XLSX.write(b,{type:"array",bookType:"xlsx",compression:true});postMessage({out},[out])}catch(e){postMessage({err:e.message})}}',sheets);
 await download(new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name+'_'+fileSafe(M.name)+'_'+stamp()+'.xlsx')
 }finally{stopWait()}
}

const paths28={
 chart:'M4 4v16h17 M8 16v-4 M13 16V6 M18 16V9',
 box:'M3 5h18v15H3z M3 10h18 M9 14h6',
 tool:'M3 5h18 M3 12h18 M3 19h18 M8 3v4 M16 10v4 M10 17v4',
 sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13z M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 file:'M5 3h10l4 4v14H5z M9 11h6 M9 15h6',
 check:'M3 12l6 6L21 5',
 next:'M4 12h16m-7-7 7 7-7 7'};
const ico28=k=>'<svg class="ic28" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths28[k]+'"/></svg>';
const skins28={day:'기본',night:'다크',high:'고대비'};
function skin28(v,keep=true){if(!Object.hasOwn(skins28,v))v='day';document.documentElement.dataset.skin=v;$('#skin28').innerHTML=ico28('sun')+skins28[v]+(keep?'':'<span class="xs"> · 기기 설정</span>');if(keep)lsSet('slr-skin28',v)}
/* v34 화면 색을 한 번도 고르지 않은 기기는 기기 설정(다크·대비 높임)을 따름. 고른 적이 있으면 그 값을 그대로 씀(업데이트로 바뀌지 않음).
   윈도 고대비(forced-colors)는 브라우저가 색을 정하므로 기본을 두고 덧씌우지 않음. 버튼으로 한 번 고르면 그때부터 저장. */
const skinMq34=['(forced-colors: active)','(prefers-contrast: more)','(prefers-color-scheme: dark)'].map(q=>matchMedia(q));
const skinAuto34=()=>skinMq34[0].matches?'day':skinMq34[1].matches?'high':skinMq34[2].matches?'night':'day';
$('#skin28').onclick=()=>skin28(({day:'night',night:'high',high:'day'})[document.documentElement.dataset.skin]);
{const sv=lsGet('slr-skin28');if(sv)skin28(sv);else{skin28(skinAuto34(),false);for(const m of skinMq34)m.addEventListener('change',()=>{if(!lsGet('slr-skin28'))skin28(skinAuto34(),false)})}}
$('#opOpen').insertAdjacentHTML('afterbegin',ico28('tool'));
let key28='',num28=0,barTimer28;
function status28(){
 const el=$('#status28');el.hidden=!M;draw32();markEnd32();if(!M)return;if(TAB==='input')preview32();if(progress32())return;
 if(TAB==='move'&&panel33&&!panel33.classic){
 const p=panel33;
 el.innerHTML='<span>지금 서가 '+esc(from33(p.from))+'</span><span class="run28">옮길 차례 '+(p.waitCount||0)+'철 · 옮김 완료 '+(p.doneCount||0)+'철</span><small id="device32"></small>';device32();return
 }
 const s=curShelf(),key=[M.sid,ver,I.size,s].join('|');
 if(key!==key28){num28=0;for(const x of I.values())if(!x.del&&!x.ledOf&&locOf(x)===s&&(!isLed(x)||['있음','위치다름'].includes(x.chk)))num28++;key28=key}
 const n=M.shelves[s]?.expected,has=n!=null&&n!=='',pct=n>0?Math.round(num28/n*100):null;
 el.innerHTML='<span>'+ico28('pin')+esc(s?'서가 '+s+' '+place27():'서가 미선택')+'</span><span>'+esc(M.dev.name)+'</span><span class="run28">'+(s?num28.toLocaleString()+'철'+(has?' / '+esc(n)+'철':' · 실물 수 안 적음'):'전체 '+listItems().length.toLocaleString()+'철')+'</span>'+(pct!=null?'<progress max="100" value="'+Math.min(pct,100)+'" aria-label="현재 서가 수량 대비 등록률"></progress><b>'+pct+'%</b>':'')+(s&&TAB==='input'&&!READONLY?'<button type="button" class="btn s done22'+(M.shelves[s]?.done?' p':'')+'" data-done22>'+(M.shelves[s]?.done?'끝냄 · 풀기':'서가 완료')+'</button>':'');
}
/* v22 세로 화면에서는 [서가 완료]가 '서가·설정' 쪽에 숨어 있어, 위치 줄에도 같은 버튼을 둠 */
document.addEventListener('click',e=>{if(e.target.closest?.('[data-done22]'))$('#shDone')?.click()});
function tools28(options){
 const names=new Map(options),field=uiMode()==='field';
 const groups=[
 ['저장·백업','box','backupMenu zip points changes',''],
 ['여러 기기 합치기','file','import joinfiles collect compare trash','base delta stream resume'],
 ['검사','chart','health qa','performance']  /* v27: 파일로 나가는 것(내보내기 모음·표본 검수·결과보고서)은 [출력] 탭에만 */,
 ['현장 작업 관리','check','zone handoff again insert drafts plan',''],
 ['설정','tool','rules dmerge lock','']
 ];
 const hot=field?['zip','drafts','handoff','again']:['zip','import','health','zone'];
 const aliases=TOOL_AL34;
 const norm=v=>v.toLowerCase().replace(/[\s·]/g,'');
 const order=(field?[0,3,1,2,4]:[0,1,2,3,4]).filter(i=>(groups[i][2]+' '+groups[i][3]).split(' ').some(id=>names.has(id)));/* v62: 현장 모드에서 도구가 하나도 없는 칸(여러 기기 합치기·설정)의 이름 단추가 남았음 */
 modal('<h3>작업 도구</h3><input type="search" id="find28" placeholder="도구 검색  ·  예시  합치기, 백업, 되돌리기" aria-label="전체 작업 도구 검색">'+
 '<div id="toolNav28">'+[-1,...order].map(i=>'<button class="btn s" data-group="'+i+'" aria-pressed="'+(i===-1)+'">'+(i===-1?'전체':groups[i][0])+'</button>').join('')+'</div>'+
 '<div id="hot31" role="group" aria-label="주요 작업"></div><div class="tools28">'+order.map(i=>'<section data-block="'+i+'"><h4>'+ico28(groups[i][1])+groups[i][0]+'</h4>'+(groups[i][3]?'<details class="adv28"><summary>고급 · 평소에는 쓰지 않음</summary></details>':'')+'</section>').join('')+'</div><p id="empty28" role="status" hidden>일치하는 도구가 없습니다. 엑셀·보고서·표본 검수는 [출력] 탭에 있습니다.</p><p class="hint">[변경분 저장] 파일은 같은 [전체 기준본]을 받은 기기끼리만 합칠 수 있습니다.</p>',[{label:'닫기',v:null}]);
 const search=$('#find28'),quick=$('#hot31'),list=$('.tools28'),buttons=new Map();
 for(const [id,label] of options){const btn=document.createElement('button');btn.dataset.op=id;btn.innerHTML=esc(label)+ico28('next');buttons.set(id,btn)}
 let group=-1;
 function filter(){
 const q=norm(search.value);let count=0;
 quick.replaceChildren();quick.hidden=group!==-1||!!q;
 if(!quick.hidden)for(const id of hot)if(buttons.has(id))quick.append(buttons.get(id));/* v62: 현장용 목록에 없는 도구는 건너뜀 */
 $$('#toolNav28 button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.group===group)));
 for(const sec of $$('.tools28 section')){
 const i=+sec.dataset.block;
 const adv=sec.querySelector('details');let na=0;
 for(const [id,isAdv] of [...groups[i][2].split(' ').map(x=>[x,0]),...groups[i][3].split(' ').filter(Boolean).map(x=>[x,1])]){
 const btn=buttons.get(id);if(!btn)continue;if(!quick.hidden&&hot.includes(id))continue;
 const match=(group===-1||group===i)&&(!q||match34(q,names.get(id)+' '+(aliases[id]||''))||norm(id).includes(q));  /* v34 초성(ㅎㅊㄱ → 합치기)도 */
 if(match){if(isAdv){adv.append(btn);na++}else sec.insertBefore(btn,adv);count++}else btn.remove()
 }
 if(adv){adv.hidden=!na;adv.open=!!(q&&na)}
 sec.hidden=!sec.querySelector('button')
 }
 list.classList.toggle('single31',list.querySelectorAll('section:not([hidden])').length===1);
 list.scrollTop=0;$('#empty28').hidden=!!count||!quick.hidden
 }
 search.oninput=()=>{group=-1;filter()};
 search.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();if(norm(search.value)&&list.querySelectorAll('button').length===1)list.querySelector('button').focus()}};
 $$('#toolNav28 button').forEach(b=>b.onclick=()=>{group=+b.dataset.group;search.value='';filter()});
 filter();
}
const statusSize31=new ResizeObserver(([e])=>document.documentElement.style.setProperty('--offset31',Math.ceil(e.target.getBoundingClientRect().height)+'px'));statusSize31.observe($('#status28'));
async function jump28(i){
 const it=I.get(i[1]);if(it&&!it.del){if(draftTouched){rememberDraft();if(!isLed(it)/* v142: [직전 점검] 줄은 입력 칸을 건드리지 않는데 '입력 중인 내용이 있습니다'라고 물었음 */&&F.mode==='new'&&ux.resume!==false&&!await ask61('입력 중인 내용이 있습니다. 다른 철을 열까요?',{ok:'다른 철 열기'}))return}/* v39: 고치던 철(바뀐 값)과 복귀를 끈 새 철은 아래 openEditAsk22가 묻습니다(두 번 묻지 않게) */
 if(isLed(it)){CKS.cid=it.id;CKS.seq=true;CKS.shelf=it.shelf||'(서가 없음)';CKS.view='chk';CKS.q='';CKS.flt='all';go('check');sqGo(it);goCard32()}
 else{go('input');/* v39: openEdit 직접 호출 → 고치던 값·적던 새 철을 묻는 입구로. 거절하면 그대로 둠 */if(!await openEditAsk22(it.id))return;$('#fTitle').scrollIntoView({block:'center'});target32(i[0])}return}
 if(i[2]){const g=hubData().list.find(x=>x.id===i[2]);if(g)return shelfPanel(g)}
 if(i[0]==='배정 중복')return opRun('zone');if(it?.del)return opRun('trash');toast('개별 위치가 없는 검사 항목입니다.')
}
function issue28(r){const h=esc(r.filter(v=>v!==''&&v!=null).join(' · '));return I.has(r[1])||M.shelves[r[2]]||r[0]==='배정 중복'?'<button class="issue28" data-jump="'+esc(JSON.stringify(r.slice(0,3)))+'">'+h+ico28('next')+'</button>':'<p>'+h+'</p>'}
$('#modalBox').addEventListener('click',e=>{const b=e.target.closest('[data-jump]');if(!b)return;const row=JSON.parse(b.dataset.jump);closeOps();setTimeout(()=>jump28(row),0)});
function note29(a,f){
 if(!M.base||sim||f==='del'||f==='delDecision')return;
 const g=bundles.find(x=>x.includes(f)),key=g?.[0]||f;
 if(a.clock29?.base!==M.base)a.clock29={base:M.base,fields:{}};
 const fields=a.clock29.fields,old=fields[key],by=M.dev.id;
 const vv={...old?.v};vv[by]=(vv[by]||0)+1;
 fields[key]={before:old?old.before:clone((g?grpValue(a,g):fieldVal(a,f))??null),v:vv,op:uid(),by:M.dev.name}
}
function clock29(a,b,f,x,y,g){
 if(!MCTX?.causal||!M.base)return null;
 const A=a.clock29?.base===M.base?a.clock29.fields[f]:null,B=b.clock29?.base===M.base?b.clock29.fields[f]:null;
 if(!A&&!B)return null;
 const base=(A||B).before;
 if(A&&B&&!same(A.before,B.before)||!A&&!same(x??null,base)||!B&&!same(y??null,base))return null;
 const v={...A?.v},w=B?.v||{};let left=false,right=false;
 for(const k of new Set([...Object.keys(v),...Object.keys(w)])){if(BADK.has(k))throw Error('작업자 ID 오류');let l=v[k]||0,r=w[k]||0;if(!Number.isSafeInteger(l)||!Number.isSafeInteger(r)||l<0||r<0)throw Error('버전 오류');left||=l>r;right||=l<r;v[k]=Math.max(l,r)}
 const diff=!same(x??null,y??null),parallel=left===right&&diff;
 let win=right&&!left;
 if(left&&right&&!diff)win=String(B?.op)>String(A?.op);/* v127: 두 기기가 같은 값으로 고쳤으면 늘 받는 쪽 표식(op)을 남겨, 셋째 기기의 다른 값과 견줄 때 받은 순서에 따라 이긴 값이 달랐음 → 여기서도 큰 표식 */
 if(parallel){
 const xa=same(x??null,base),yb=same(y??null,base);
 win=xa!==yb?xa:String(B?.op)>String(A?.op);
 if(!xa&&!yb){
 const loser=win?A:B;
 problem(a,f,clone((win?x:y)??null),clone((win?y:x)??null),0,g,base,loser)
 }}
 const next={...(win?B:A)||B,v},T=z=>Math.max(0,...(g||[f]).map(k=>editT127(z,k))),late=Math.max(T(a),T(b));delete next.t;if(late>Math.max(0,...(g||[f]).map(k=>(custom(k)?(win?b:a).xt?.[k.slice(2)]:(win?b:a).ft?.[k])||0)))next.t=late;/* v127: 진 쪽이 더 나중에 고쳤으면 그 시각을 남김 */
 if(a.clock29?.base!==M.base)a.clock29={base:M.base,fields:{}};
 a.clock29.fields[f]=next;return {win,change:!same(A,next)}
}
function seq29(m,w,apply){
 const d=w.delta;if(!d||!d.round)return '';
 if(!Number.isSafeInteger(d.round)||d.round<1||d.round>1000000||d.device!==w.from?.id||!d.device||BADK.has(d.device))throw Error('변경분 회차 오류');
 const k=JSON.stringify([w.base,d.device]),r=m.rounds29?.[k]||{by:w.from.name,seen:{}};
 if(r.seen[d.round]&&r.seen[d.round]!==d.id)throw Error('동일 작업자·회차에 다른 파일이 있습니다. 원본을 확인하세요.');
 const high=Math.max(r.high||0,d.round),gap=high-Object.keys(r.seen).length-1;
 if(apply){r.code=w.from.code;r.high=high;r.seen[d.round]=d.id;(m.rounds29??={})[k]=r}
 return (r.by||'작업자')+' · '+d.round+'회차'+(gap>0?' · 미수신 '+gap+'회 (누적 변경분)':'')+(d.round<high?' · 역순 수신':'')
}
function pre29(w,meta){
 const rows=[],zs=safeEntries(meta.zones||{}).filter(([k,v])=>!v.del);
 for(let i=0;i<zs.length;i++){const [k,a]=zs[i];
 for(const [l,b] of zs.slice(i+1))if(a.s.some(q=>b.s.includes(q))||a.bl<=b.bh&&a.bh>=b.bl)rows.push(k+' / '+l+' 서가 또는 상자 중첩');
 const mine=M.zones?.[k],other=w.zones?.[k];if(mine&&other&&!mine.del&&!other.del&&mine.name!==other.name)rows.push(k+' 담당자 불일치')}
 const z=meta.zones?.[w.from?.code];
 if(z&&!z.del&&w.delta){let n=0;for(const a of w.items){if(a.del)continue;const id=parseId(a.id);if(!z.s.includes(a.shelf)||id?.code===w.from.code&&(id.n<z.lo||id.n>z.hi)||a.box!=null&&a.box!==''&&(+a.box<z.bl||+a.box>z.bh))n++}if(n)rows.push('배정 범위 밖 '+n+'철')}
 return rows
}
/* v65: 여러 기기로 나눠 일할 때, 어느 기기 작업 파일을 언제까지 받았는지 볼 곳이 없었음(합치기 기록은 회차 공백만 보여 줌).
   기기 목록(M.devs)과 합칠 때 남는 받은 기록(M.sync: 파일 저장 시각 r, 받은 시각 l)을 맞대어 보여 줌 */
function collectRows65(){const n=new Map(),last=new Map();for(const x of I.values()){if(x.del||x.dev==='LEDGER'||!x.dev)continue;n.set(x.dev,(n.get(x.dev)||0)+1);const a=x.at||0;if(a>(last.get(x.dev)||0))last.set(x.dev,a)}
 const day=864e5,t=now();return safeEntries(M.devs||{}).map(([id,d])=>{const s=(M.sync||{})[id],me=id===M.dev.id;
  const st=me?'이 기기':!s?'아직 안 받음':t-(s.l||0)>day?'하루 넘게 안 받음':'받음';
  return {id,code:d.code||'',name:d.name||'',me,r:s?.r||0,l:s?.l||0,n:n.get(id)||0,lastAt:last.get(id)||0,st}}).concat(Object.entries(join30Given()).filter(([c])=>!Object.values(M.devs||{}).some(d=>d.code===c)).map(([code,name])=>({id:'join30:'+code,code,name,me:false,r:0,l:0,n:0,lastAt:0,st:'참여 파일 줌 · 아직 안 받음'}))/* v140: 파일을 나눠 줬는데 한 번도 안 보낸 사람이 안 보였음 */).sort((a,b)=>(b.me-a.me)||String(a.code).localeCompare(String(b.code)))}
/* v124: 결과보고서만 보고도 어느 기기 자료까지 합쳤는지 알 수 있게. 변경분 파일로 받은 기기는 합친 시각이 남지 않아 회차로 적음 */
function merged124(){const R=collectRows65().filter(r=>!r.me);if(!R.length)return [];
 const V=R.map(r=>{const d=Object.entries(M.rounds29||{}).filter(([k,a])=>JSON.parse(k)[0]===M.base&&a.code===r.code).map(([,a])=>a.high);return [r,r.l?'마지막 합친 때 '+fmtT(r.l):d.length?'변경분 '+Math.max(...d)+'회까지 합침':'합친 기록 없음']}),no=V.filter(v=>v[1]==='합친 기록 없음').length;
 return [['다른 기기',R.length+'대'+(no?' (합친 기록 없는 기기 '+no+'대)':' 모두 합침')],...V.map(([r,t])=>['기기 '+(r.code||'?')+' · '+(r.name||'이름 없음'),t])]}
async function collect65(){const R=collectRows65(),bad=R.filter(r=>!r.me&&r.st!=='받음');
 const v=await modal('<h3>작업 파일 회수 현황</h3><p>'+(R.length<2?'아직 이 조사에 다른 기기가 없습니다. 기기별 참여 파일을 나눠 준 뒤 그 기기의 작업 파일을 받아 합치면 여기에 나옵니다.':'기기 '+R.length+'대 · 확인할 기기 <b>'+bad.length+'</b>대')+'</p>'
  +'<div class="tablewrap"><table><thead><tr><th>기호</th><th>작업자</th><th>상태</th><th>마지막으로 받은 때</th><th>받은 파일 저장 시각</th><th>이 기기에 있는 그 기기 철</th></tr></thead><tbody>'
  +R.map(r=>'<tr'+(r.st!=='받음'&&!r.me?' class="warn"':'')+'><td>'+esc(r.code)+'</td><td>'+esc(r.name)+'</td><td>'+esc(r.st)+'</td><td>'+(r.me?'-':r.l?esc(fmtT(r.l)):'-')+'</td><td>'+(r.me?'-':r.r?esc(fmtT(r.r)):'-')+'</td><td>'+r.n.toLocaleString()+'철</td></tr>').join('')+'</tbody></table></div>'
  +'<p class="sm">변경분 파일로만 받은 기기는 [합치기 이력] 기록에 따로 남아 여기서는 "아직 안 받음"으로 보일 수 있습니다. 받은 파일 저장 시각이 오래됐으면 그 기기에서 작업 파일을 새로 저장해 받으세요.</p>',
  [{label:'닫기',v:null},...(R.length>1?[{label:'엑셀로 저장',v:1}]:[]),{label:'다른 직원 파일 합치기',v:2,cls:'p'}]);
 if(v===1)await hlpXlsx('회수현황',[{name:'회수 현황',cols:['기호','작업자','상태','마지막으로 받은 때','받은 파일 저장 시각','그 기기 철 수'].map(name=>({name,w:18})),rows:R.map(r=>[r.code,r.name,r.st,r.me?'':r.l?fmtT(r.l):'',r.me?'':r.r?fmtT(r.r):'',r.n])}]);
 if(v===2)opRun('import')}
async function rounds29(){
 const rows=Object.entries(M.rounds29||{}).filter(([k])=>JSON.parse(k)[0]===M.base).map(([k,v])=>{const a=[];for(let i=1;i<=v.high&&a.length<30;i++)if(!v.seen[i])a.push(i);return '<p>'+esc(v.by)+' · 최근 '+v.high+'회 · '+(a.length?'미수신 회차 '+a.join(', '):'누락 없음')+'</p>'});
 const snaps=(await snapIndex()).filter(x=>x.sid===M.sid&&x.why.startsWith('병합 전'));
 const unseen=safeEntries(M.zones||{}).filter(([k,z])=>!z.del&&k!==M.dev.code&&!Object.entries(M.rounds29||{}).some(([id,a])=>JSON.parse(id)[0]===M.base&&a.code===k)).map(([k,z])=>k+' · '+z.name);
 if(unseen.length)rows.push('<p>현재 기준본에서 회차가 확인되지 않은 배정자 · '+esc(unseen.join(', '))+'</p>')
 const p=modal('<h3>합치기 이력 및 복구</h3><p>내 누적 변경분 발행 '+(M.round29||0)+'회</p>'+rows.join('')+'<p class="sm">수신한 회차 사이의 공백만 확인합니다. 누적본에 포함된 이전 변경도 있습니다.</p><h4>합치기 직전으로 전체 복구</h4><p>해당 회차 이후 수정도 함께 되돌립니다. 현재 자료는 복구 직전에 보관합니다.</p><div class="opRows">'+snaps.map((s,i)=>'<article>'+esc(fmtT(s.t)+' · '+s.why)+' '+linkBtn(i,'복구')+'</article>').join('')+'</div>',[cancel27]);
 $$('#modalBox [data-op]').forEach(b=>b.onclick=()=>{closeOps();setTimeout(()=>snapRestore(snaps[+b.dataset.op].k),0)});await p
}
