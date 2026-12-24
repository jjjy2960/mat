/* Local display preferences and navigation */
const uxRead=(key,d)=>{try{return JSON.parse(lsGet(key))??d}catch{return d}};
let ux=uxRead('slr-ux21',{}),uxIndex=-1,uxStarted=false,uxPoint=null,uxTimer,uxSelected='',uxScale=34;
if(!ux||typeof ux!=='object'||Array.isArray(ux))ux={};
const uxTabs=()=>$$('#tabs button[data-t]'),uxWide=matchMedia('(min-width:960px)'),uxTouch=matchMedia('(pointer:coarse)');
const uxKey=()=>M?'slr-position:'+M.sid+':'+M.dev.id:'';
const names44={pc:'PC',phone:'모바일',tablet:'태블릿'};
const mode44=()=>{
 if(Object.hasOwn(names44,ux.device))return ux.device;
 const w=innerWidth,h=innerHeight,t=uxTouch.matches||navigator.maxTouchPoints>0&&!matchMedia('(any-pointer:fine)').matches;
 // v76: keep touch tablets at landscape widths and when the keyboard opens.
 const coarse=t || (navigator.maxTouchPoints>0 && matchMedia('(any-pointer:coarse)').matches && /Android|iPad/i.test(navigator.userAgent));
 return w<=620||coarse&&w<900&&h<=500&&screen.height<=600?'phone':w<960||coarse&&w<=1600?'tablet':'pc' 
};
function uxDevice(){StateP.notify();
 const sel76=$('#view76');if(sel76){sel76.value=Object.hasOwn(names44,ux.device)?ux.device:'auto';sel76.options[0].textContent=sel76.value==='auto'?'자동 · '+names44[mode44()]:'자동 선택' }
 const root=document.documentElement,d=mode44(),phone=d==='phone',tablet=d==='tablet',switched=root.dataset.screen!==d;
 const phone121=(root.dataset.screen==='phone')!==(d==='phone');root.dataset.screen=d;if(phone121&&M&&TAB==='draw')renderDraw44();/* v121: 모눈 배치도는 PC·태블릿에만 */// v81: use the same pane rule on first load, split view, rotation and resize.
 const land=tablet&&innerWidth>=900;
 root.dataset.layout13=phone?'phone':tablet?(land?'wide':'portrait'):'desktop';root.classList.toggle('bigTouch',!!ux.big);root.classList.toggle('tablet',tablet||phone);root.classList.toggle('calm',!!ux.calm);
 document.body.classList.toggle('phone32',phone);const pane=phone||tablet&&!land,paneSw=document.body.classList.contains('pane32')!==pane;document.body.classList.toggle('pane32',pane);if(typeof place34==='function')place34(phone);if(typeof place75==='function')place75(tablet&&root.dataset.layout13==='wide');
 $('#uxPrefs').textContent=names44[d]+' · 화면 설정';
 $('#uxSide').open=d==='pc'&&uxWide.matches; if(switched||paneSw)pane50('write');
 $('#tabs').setAttribute('aria-orientation',d==='pc'&&innerWidth>=1024?'vertical':'horizontal');
 $('#t-input').classList.toggle('focusWork',!!M&&!!ux.focus);
 $('#uxFocus').textContent=ux.focus?'전체 입력 보기':'집중 입력';
 $('#uxFocus').setAttribute('aria-pressed',String(!!ux.focus));
 if(uxStarted&&M){renderHead();kbTitles();context50();if(TAB==='input'&&!ux.focus)uxSideDraw()}
 if(uxStarted){barKey32='';draw32();if(switched&&M&&TAB==='check'&&CKS.view==='chk'&&CKS.seq)progress32()}
}
function update44(){
 const d=document.documentElement.dataset.screen;
 const nav=$('#mobile44'),simple=document.body.classList.contains('simple32'),focus=document.body.classList.contains('field36');
 nav.hidden=d!=='phone'&&!simple&&!focus;
 if(nav.hidden)return;
 $('#view44').textContent=names44[d]+' ▾';
 const k=M?(isLedSurvey()?'check':'input'):'start';
 const b=$('#task44');b.dataset.page=k;b.textContent=M?(k==='check'?'점검':'입력'):'시작';b.setAttribute('aria-current',String(TAB===k));
 /* v108: 대장이 있는 조사는 첫 단추가 [점검]이라 [입력]이 왼쪽 줄에 없었음 */
 $('#input44').hidden=k!=='check';$('#input44').setAttribute('aria-current',String(TAB==='input'));
 $('#find44').hidden=!M;$('#move44').hidden=!M;$('#move44').setAttribute('aria-current',String(TAB==='move'));
 $('#menu44').hidden=!M;$('#menu44').textContent=(d!=='phone'?'':uiMode()==='field'?'현장 ':'관리 ')+'메뉴';/* v109: 휴대폰은 모드 띠를 없애고 지금 모드를 여기에 */
}
async function jump44(k){
 /* v113: 대장 점검에서 왼쪽 [입력]으로 가면 예전 입력 서가가 그대로여서 대장에 없는 철이 다른 서가에 저장됐음 → 점검하던 서가로 맞춤([대장에 없는 철 입력] 단추와 같게) */
 if(k==='input'&&TAB==='check'&&CKS.shelf&&CKS.shelf!=='(서가 없음)'&&M&&!READONLY&&!await setShelf(CKS.shelf))return;
 if(k!==TAB)go(k);
 window.scrollTo({top:0,behavior:'instant'})
}
$('#task44').onclick=e=>jump44(e.currentTarget.dataset.page);
$('#input44').onclick=()=>jump44('input');
$('#move44').onclick=()=>jump44('move');
$('#find44').onclick=()=>$('#gsBtn').click();
$('#view44').onclick=()=>$('#uxPrefs').click();
$('#menu44').onclick=async()=>{
 if(!M||$('#modal.on'))return;
 const tabs=uxTabs().filter(b=>!b.classList.contains('fhide'));
 /* v99: 현장 모드는 왼쪽 레일에 [입력]·[이동]·[찾기]가 늘 있어 즐겨찾기에 같은 단추를 또 두지 않음(같은 곳 입구 3개 → 1개) */
 const favs99=fav32().filter(k=>!(uiMode()==='field'&&['input','move','find'].includes(k)));
 const p=modal('<div id="sheet44"><h3>작업 메뉴</h3><p class="sm">'+esc(M.name)+' · '+esc(M.dev.name)+'</p>'+(favs99.length?'<h4>즐겨찾기</h4><div class="links44">'+favs99.map(k=>'<button class="btn" data-favorite44="'+k+'">'+esc(choices32[k])+'</button>').join('')+'</div>':'')+'<h4>전체 메뉴</h4><div class="links44">'+tabs.map(b=>'<button class="btn" data-page44="'+b.dataset.t+'" '+(b.dataset.t===TAB?'aria-current="page"':'')+'>'+esc(b.textContent.trim())+'</button>').join('')+'</div><h4>작업 도구</h4><div class="links44">'+[['studio44','도면 · 3D'],['uxGoMap','서고 배치도'],['opOpen',uiMode()==='field'?'작업 도구 (현장용)':'전체 도구'],/* v62: 현장 모드에서 인수인계·재조사·초안 관리로 갈 입구가 없었음 */['chipDev','작업자 설정'],['uxPrefs','화면 설정'],['edit32','왼손·오른손'],['skin28','화면 색 (밝게·어둡게)'],['fs36','글자 크기']/* v142: 휴대폰에는 [설정 ▾]가 없어 글자 크기를 바꿀 길이 없었음 */,['end32','끝내기 전 확인'],['chipMode',uiMode()==='field'?'관리 모드로':'현장 모드로'],['safe321','화면 새로 고침'],['diag109','기기 점검']].map(([id,name])=>'<button class="btn" data-btn44="'+id+'">'+name+'</button>').join('')+'</div></div>',[{label:'닫기',v:null}]);
 let chosen=null;
 $('#sheet44').onclick=e=>{const b=e.target.closest('button');if(!b)return;chosen=b.dataset;$('#modalBox .acts button').click()};
 await p;
 if(!chosen){$('#menu44').focus({preventScroll:true});return}
 if(chosen.btn44==='studio44'){go('draw');return}
 if(chosen.favorite44){const fb=$('#bar32 [data-fav32="'+chosen.favorite44+'"]');if(fb){fb.click();return}const k=chosen.favorite44;if(k==='find'){$('#gsBtn')?.click();return}jump44(k);return}
 if(chosen.page44)jump44(chosen.page44);else if(chosen.btn44==='diag109')diagnostic13();else if(chosen.btn44==='chipMode')setLayer45(uiMode()==='field'?'admin':'field');else $('#'+chosen.btn44)?.click()
};
function uxOrder(){
 if(!ux.order?.length)return;
 if(!ux.order.includes('shelf')){const i=ux.order.indexOf('codes');ux.order.splice(i<0?ux.order.length:i+1,0,'shelf')}  /* v27: 옛 탭 순서에 새 [서가·칸] 탭 끼우기 */
 const nav=$('#tabs'),all=uxTabs().sort((a,b)=>(ux.order.indexOf(a.dataset.t)+1||99)-(ux.order.indexOf(b.dataset.t)+1||99));
 for(const b of all)nav.appendChild(b);const sep=$('#tabSep');if(sep)sep.style.display='none';if(typeof groups92==='function')groups92()
}
// v76 • display preferences only. Share the existing screen setting.
$('#view76').onchange=e=>{
 ux.device=e.target.value;
 lsSet('slr-ux21',JSON.stringify(ux));uxDevice();update44();
};
$('#guide76').onclick=()=>{
 const steps={
 start:M?['진행 중인 조사','[작업 현황]에서 내 작업과 미완료 서가를 확인합니다.','다른 기기의 파일을 합칠 때는 관리 모드에서 [시작]을 엽니다. 합치기 전에 현재 작업 파일을 따로 저장하세요.']:['처음 시작하기','관리자가 보낸 파일이 있으면 [참여·작업 파일 열기]를 누릅니다.','직접 만들 때는 대장이 있는지 먼저 확인합니다. 엑셀이 있으면 [대장 점검], 없으면 [목록 만들기]를 선택합니다.','여러 대에서 함께 작업할 때는 한 대에서만 조사를 만든 뒤 각 기기에 서로 다른 라벨 기호를 배정합니다.'],
 input:['첫 철 등록','[서가]에 실물 위치를 입력하고 임시번호와 라벨을 맞춥니다.','제목과 연도를 적습니다. 연도를 모르면 [연도 모름]을 누릅니다.','[저장하고 다음 철]을 한 번 누르고 직전 저장 번호를 확인합니다. 앞 철에서 이어받은 연도와 부서도 다시 봅니다.'],
 check:['대장과 대조','서가를 고른 뒤 제목과 연도를 대조합니다.','제자리에 있으면 [있음], 찾지 못하면 [없음], 다른 곳에 있으면 [위치다름…]에서 실제 서가를 적습니다.','해당 서가에 없는 철은 [대장에서 찾기]로 먼저 검색합니다. 대장 전체에 없을 때만 새 철로 등록합니다.'],
 hub:['작업 현황','내 작업과 담당 서가를 확인합니다.','실제 수량과 등록 건수가 다른 서가를 열어 차이가 나는 철을 먼저 점검합니다.'],
 move:['서가 이동','계획에서 출발지와 도착지, 대상 수량을 확인합니다.','옮길 차례를 보고 실제로 이동한 뒤 완료 목록과 실물을 맞춥니다.'],
 shelf:['서가 준비','실제 서가 표기와 화면 번호를 맞춥니다.','칸 수와 담당자를 확인하고 참여 파일을 만듭니다.'],
 labels:['임시라벨 출력','기기 기호와 시작 번호를 확인합니다.','먼저 [맞춤 시험 1장]으로 인쇄 위치를 확인합니다. 인쇄 배율을 100%로 설정합니다.'],
 codes:['목록 양식','기관 양식과 제목·연도 등 입력 항목을 확인합니다.','기준표의 부서·단위과제·보존기간을 점검하고 현장 기기에 배포하세요.'],
 tidy:['목록 검토','검토할 서가와 상태를 먼저 고릅니다.','일괄 수정 전 대상 건수와 예시를 확인하고 작업 파일을 보관합니다.'],
 draw:['서가 도면','서가 번호를 찾아 위치를 확인합니다.','필요한 보기를 선택한 뒤 그림을 저장합니다.'],
 out:['출력과 납품','[작업 도구]의 [납품 전 검사]에서 미확정과 누락을 점검합니다.','목적에 맞는 파일을 저장한 뒤 실제 파일을 열어 열 이름과 건수를 확인합니다.']
 };
 const [h,...lines]=steps[TAB]||steps.start;
 modal('<div class="how76"><h3>'+h+'</h3><ol>'+lines.map(x=>'<li>'+x+'</li>').join('')+'</ol><p><b>현장·관리 모드 바꾸기</b><br>'+modeHow102()+'</p><p><b>작업을 마칠 때</b><br>입력 중인 철을 먼저 등록한 뒤 작업 파일을 저장합니다. 다운로드 폴더에서 최신 JSON 파일을 확인하세요.</p></div>',[{label:'닫기',v:1,cls:'p'}]);
};
// Place repeat controls after the main metadata in wide layouts.
// Move the original nodes to preserve keyboard shortcuts and listener identity.
function flow76(){
 const s=$('#quickSlot'),recent=$('#recentT'),marker=$('#mk9'),title=$('#fTitle');
 if(!marker||!s||!title||!recent)return;
 const narrow=mode44()==='phone';
 let wrap=$('#repeat76');
 if(!narrow&&!wrap){
  wrap=document.createElement('div');wrap.id='repeat76';wrap.className='repeat76';
  marker.after(wrap);wrap.append(recent,s);
 }else if(narrow&&wrap){
  title.parentElement.append(recent,s);wrap.remove();
 }
}
addEventListener('DOMContentLoaded',flow76);
new MutationObserver(flow76).observe(document.documentElement,{attributes:true,attributeFilter:['data-screen']});

$('#uxPrefs').onclick=async()=>{
 let tabs=uxTabs();const p=modal(`<h3>화면 설정</h3><p class="sm mut">현재 브라우저에 기억합니다. 자동 선택은 창 크기와 터치 환경에 맞춰 전환합니다. 직접 선택하면 창 크기가 바뀌어도 유지됩니다.</p>
 <label class="uxSettings">화면 방식<select id="uxDevice"><option value="auto">자동 선택</option><option value="pc">PC · 비교와 편집</option><option value="tablet">태블릿 · 터치 작업</option><option value="phone">모바일 · 한 손 점검</option></select></label>
 <label class="uxSettings">대형 터치 모드<input id="opBig" type="checkbox" ${ux.big?'checked':''}></label><label class="uxSettings">저자극 색상<input id="uxCalm" type="checkbox" ${ux.calm?'checked':''}></label>
 <label class="uxSettings">마지막 작업 위치로 복귀<input id="uxResume" type="checkbox" ${ux.resume===false?'':'checked'}></label>
 <p class="sm mut">같은 기기에서 저장한 위치와 입력하다 만 철을 되살립니다. 작업 파일에 입력하다 만 철은 포함되지 않습니다.</p>
 <details class="more"><summary>메뉴 순서 바꾸기</summary><div id="uxSort"></div><button class="btn s" id="uxDefault">기본 순서</button></details>`,[{label:'취소',v:null},{label:'적용',v:1,cls:'p'}]);
 $('#uxDevice').value=Object.hasOwn(names44,ux.device)?ux.device:'auto';let changed=false;
 function sort(){ $('#uxSort').innerHTML=tabs.map((b,i)=>`<div class="uxOrder"><span>${esc(b.textContent.trim())}</span><button class="btn s" aria-label="위로" ${!i?'disabled':''}>↑</button><button class="btn s" aria-label="아래로" ${i===tabs.length-1?'disabled':''}>↓</button></div>`).join('');
 $$('#uxSort button').forEach((b,i)=>b.onclick=()=>{const k=i>>1,j=k+(i%2?1:-1);[tabs[k],tabs[j]]=[tabs[j],tabs[k]];changed=true;sort()})}
 $('#uxDefault').onclick=()=>{const main=TAB_MAIN[M&&isLedSurvey()?'ledger':'list'];const order=[...new Set([...main,'start','hub','codes','shelf','labels','input','check','tidy','move','draw','out'])];tabs.sort((a,b)=>order.indexOf(a.dataset.t)-order.indexOf(b.dataset.t));changed=null;sort()};sort();
 if(!await p)return;
 ux.big=$('#opBig').checked;ux.device=$('#uxDevice').value;ux.calm=$('#uxCalm').checked;ux.resume=$('#uxResume').checked;
 if(changed!==false)ux.order=changed?tabs.map(t=>t.dataset.t):[];
 if(!ux.resume&&M){lsSet(uxKey(),'null');lsSet(uxKey()+':board50','null')}
 lsSet('slr-ux21',JSON.stringify(ux));$('#tabs').dataset.kind='';if($('#tabSep'))$('#tabSep').style.display='';
 uxDevice();uxOrder();uxRemember();toast('화면 설정을 적용했습니다')
};
$('#uxFocus').onclick=()=>{pane50('write');ux.focus=!ux.focus;lsSet('slr-ux21',JSON.stringify(ux));uxDevice();fEl('Title').focus()};
$('#uxGoMap').onclick=()=>{go('hub');$('#uxMap').open=true;$('#uxMap').scrollIntoView({block:'start'})};
$('#uxPast').onclick=()=>{let id=fEl('Id').value;/* v70: 새 입력 상태에서는 빈 창이 떴음 → 방금 저장한 철 */if(!I.has(id)&&M.cur.stop27&&I.has(M.cur.stop27.id))id=M.cur.stop27.id;if(I.has(id))actions49('item',id);else actions49('history')};
function uxSideDraw(){
 if(!M||TAB!=='input')return;
 const s=curShelf(),r=M.shelves[s];$('#uxWhere').textContent=(s?'서가 '+s:'서가 선택')+' · '+(r?.asg||M.dev.name)+' · '+(F.mode==='edit'?'수정 중 '+F.id:(M.cur.next||''));
 if($('#t-input').classList.contains('focusWork')&&mode44()!=='phone')return;
 const q=$('#uxFilter').value.trim().toLowerCase(),mine=$('#uxMine').checked;
 const cache=hlp('uxShelfStats',()=>{const n=new Map();for(const x of I.values())if(!x.del&&!isLed(x)&&!x.ledOf)n.set(x.shelf,(n.get(x.shelf)||0)+1);return n});
 const rows=shelfList().filter(a=>(!mine||a.asg===M.dev.name)&&(a.id+' '+(a.asg||'')).toLowerCase().includes(q));
 const pages=Math.max(1,Math.ceil(rows.length/60));uxIndex=uxIndex<0?Math.max(0,Math.floor(rows.findIndex(a=>a.id===s)/60)):Math.min(pages-1,uxIndex);
 $('#uxPages').textContent=(uxIndex+1)+' / '+pages;$('#uxLeft').disabled=!uxIndex;$('#uxRight').disabled=uxIndex+1>=pages;
 const slice=rows.slice(uxIndex*60,uxIndex*60+60);
 $('#uxShelfRows').innerHTML=slice.map(a=>`<button aria-current="${a.id===s}"><b>${esc(a.id)}</b><small>${cache.get(a.id)||0}철 등록 · ${esc(a.asg||'미배정')}${a.done?' · 끝':''}</small></button>`).join('')||'해당 서가가 없습니다.';
 $$('#uxShelfRows button').forEach((b,j)=>b.onclick=async()=>{if(F.mode==='edit')return toast('고치던 철을 저장하거나 취소하세요','n');if(!await setShelf(slice[j].id))return;if(mode44()!=='pc'){pane50('write');$('#uxSide').open=false}uxRemember();fEl('Title').focus()});
}
$('#uxFilter').oninput=$('#uxMine').onchange=()=>{uxIndex=0;uxSideDraw()};$('#uxLeft').onclick=()=>{uxIndex--;uxSideDraw()};$('#uxRight').onclick=()=>{uxIndex++;uxSideDraw()};
function uxRemember(){
 if(!uxStarted||!M||READONLY||LOCK_LOST||ux.resume===false)return;rememberDraft();
 const p={tab:TAB,check:CKS.shelf,view:CKS.view,cid:CKS.cid,seq:CKS.seq,q:CKS.q,filter:CKS.flt,y:window.scrollY,tidy:$('#tdSearch').value,at:now()};
 point36(p);lsSet(uxKey(),JSON.stringify(p))
}
function uxResumeTab(){
 if(!M||ux.resume===false)return '';
 uxPoint=uxRead(uxKey(),null);if(!uxPoint)return '';
 const p=uxPoint;if(p.check&&(LG()||M.shelves[p.check]&&!M.shelves[p.check].del))CKS.shelf=p.check;
 if(p.tab==='check'&&LG()){CKS.view=Object.hasOwn(HVIEW,p.view)?p.view:'chk';CKS.q=p.q||'';CKS.flt=p.filter||'all';if(p.cid&&I.has(p.cid)){CKS.cid=p.cid;CKS.seq=!!p.seq}}
 resume36(p);if(p.tab==='tidy'){$('#tdSearch').value=p.tidy||'';TD.q=p.tidy||''}
 return p.tab
}
function uxRestore(){
 uxStarted=true;const p=uxPoint;uxPoint=null;if(!M||!p)return;
 if(TAB==='input')recoverDraft();else if(Object.keys(drafts()).length)toast('입력하다 만 철이 있습니다. [작업 도구] → [초안 관리]에서 확인하세요.');
 if(p.notice36)toast(p.notice36,'w');
 if(p.move36?.key&&TAB==='move'){
 const node=$$('#list34 .entry34').find(b=>{const x=I.get(b.dataset.id36);return x&&itemKey(x)===p.move36.key});
 if(node){const off=Number(p.move36.offset)||0;window.scrollBy(0,node.getBoundingClientRect().top-Math.max($('#status28').offsetHeight,Math.min(off,innerHeight*.65)));return}
 toast('이전 철이 목록에서 변경되어 현재 결과를 표시합니다.','n');return
 }
 if(p.y>0)setTimeout(()=>{if(TAB===p.tab)window.scrollTo(0,p.y)},100)
}
for(const event of ['input','click','scroll'])document.addEventListener(event,()=>{clearTimeout(uxTimer);uxTimer=setTimeout(uxRemember,280)},true);
window.addEventListener('pagehide',()=>{uxRemember();keep123()},true);document.addEventListener('visibilitychange',()=>{if(document.hidden)uxRemember()},true);
let frame44;
const pane44=()=>{const d=mode44();return d==='phone'||d==='tablet'&&innerWidth<900};
let settle81=0;
function resize44(){
 cancelAnimationFrame(frame44);frame44=requestAnimationFrame(()=>{
 const root=document.documentElement;
 clearTimeout(settle81);
 const editing=document.activeElement;
 if(editing?.matches('#t-input input,#t-input textarea'))settle81=setTimeout(()=>{
  if(document.activeElement===editing&&editing.isConnected&&!document.querySelector('dialog[open]')&&(window.visualViewport?.scale||1)<1.05)adjust50()
 },160);
 if(root.dataset.screen!==mode44()||document.body.classList.contains('pane32')!==pane44()){uxDevice();if(M&&TAB==='hub'&&!$('#modal.on'))hub()}
 $('#tabs').setAttribute('aria-orientation',mode44()==='pc'&&innerWidth>=1024?'vertical':'horizontal')
 })
}
uxTouch.addEventListener('change',resize44);window.addEventListener('resize',resize44);uxDevice();
function uxMapDraw(){
 const host=$('#uxMapInner');if(!host||!M)return;
 const group=layouts42(),d=mapGet(group),summary=new Map(hubData().list.map(g=>[g.id,g]));
 if(!group.length){host.textContent=uiMode()==='field'?'아직 서가가 없습니다. 서가 번호를 적고 철을 입력하면 여기에 나타납니다.':'[서가·칸] 탭에서 서가를 먼저 추가하세요.';return}
 const coords=group.map(([k,a])=>{const [x,y,h]=d.r[k],[w,l]=mapWH(h),gs=a.map(v=>summary.get(v.s.id)).filter(Boolean);
 return {k,x,y,w,l,gs,h,label:k,warn:gs.some(g=>g.issues||g.state==='수량차이'||g.state==='재검토')}});
 for(const m of d.m)coords.push({...m,k:'marker:'+m.i,w:3,l:1,label:m.t,marker:true});
 const sel=coords.find(o=>o.k===uxSelected)||coords.find(o=>o.gs?.some(g=>g.id===curShelf()))||coords[0];
 uxSelected=sel.k;const U=uxScale,edit=uiMode()!=='field'&&!READONLY&&!LOCK_LOST;
 const old=$('#uxPlane'),sx=old?.scrollLeft||0,sy=old?.scrollTop||0;
 const width=coords.reduce((v,o)=>Math.max(v,o.x+o.w+2),15),height=coords.reduce((v,o)=>Math.max(v,o.y+o.l+2),8);
 const overlap=(a,b)=>a!==b&&a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.l&&b.y<a.y+a.l;
 host.innerHTML=`<p class="hint">${d.auto?'번호순 자동 배치 · 현장과 다르면 관리 모드에서 조정하세요.':'저장한 배치 · 대장 점검 배치도와 공유합니다.'} 숫자는 승인 칸 / 전체 칸입니다. 주황색은 확인이 필요한 열입니다.</p>
 <div class="row"><select id="uxLocate" aria-label="열과 표지 선택">${coords.map((o,i)=>`<option value="${i}" ${o===sel?'selected':''}>${esc(o.label)}</option>`).join('')}</select>${hb('uxZoomOut','축소')}${hb('uxZoomIn','확대')}${hb('uxCenter','선택 위치 찾기')}</div>
 <div id="uxPlane"><div id="uxCanvas" style="width:${width*U}px;height:${height*U}px;background-size:${U}px ${U}px">${coords.map(o=>`<button data-picked="${o===sel}" data-mark="${!!o.marker}" data-warn="${!!o.warn}" style="left:${o.x*U+2}px;top:${o.y*U+2}px;width:${o.w*U-4}px;height:${o.l*U-4}px"><b>${esc(o.label)}</b>${o.marker?'':'<br>'+o.gs.filter(g=>g.state==='승인').length+' / '+o.gs.length+(o.warn?' !':'')}</button>`).join('')}</div></div>
 <h3>${esc(sel.label)} ${sel.marker?'':'열'} · 가로 ${sel.x} / 세로 ${sel.y}</h3>
 ${edit?`<div class="row"><label>가로 <input id="uxX" type="number" min="0" max="200" value="${sel.x}"></label><label>세로 <input id="uxY" type="number" min="0" max="200" value="${sel.y}"></label>${hb('uxMove','위치 저장','p')}${hb('uxTurn',sel.marker?'표지 삭제':'90° 회전')}</div>
 <div class="row" style="margin-top:8px"><input id="uxMark" maxlength="14" placeholder="출입문 · 기둥 등" aria-label="표지 이름">${hb('uxAdd','표지 추가')}<small>위 좌표를 사용합니다. 서가를 끌어서 옮길 수도 있습니다.</small></div>`:''}
 <div class="row" style="margin-top:10px">${(sel.gs||[]).map(g=>`<button class="btn s uxRack">${esc(g.id)} · ${esc(stName91(g.state))} · ${g.n}철</button>`).join('')}</div>`;
 const plane=$('#uxPlane');plane.scrollLeft=sx;plane.scrollTop=sy;
 const center=()=>{plane.scrollLeft=(sel.x+sel.w/2)*U-plane.clientWidth/2;plane.scrollTop=(sel.y+sel.l/2)*U-plane.clientHeight/2};
 const btn42=$$('.uxRack',host);grid42(btn42[0]?.parentElement,group.find(g=>g[0]===sel.k)?.[1].filter(v=>summary.has(v.s.id)),btn42);$('#uxCenter').onclick=center;
 $('#uxLocate').onchange=e=>{uxSelected=coords[+e.target.value].k;uxMapDraw();$('#uxCenter').click()};
 $('#uxZoomIn').onclick=()=>{uxScale=Math.min(64,U+6);uxMapDraw();$('#uxCenter').click()};$('#uxZoomOut').onclick=()=>{uxScale=Math.max(26,U-6);uxMapDraw();$('#uxCenter').click()};
 $$('.uxRack',host).forEach((b,j)=>b.onclick=()=>shelfPanel(sel.gs[j]));
 function move(o,x,y,h=o.h){
 if(!edit)return;
 const [w,l]=o.marker?[3,1]:mapWH(h);
 if(![x,y].every(v=>Number.isInteger(v)&&v>=0&&v<=200))return toast('0~200 사이 정수 좌표를 입력하세요','w');
 if(coords.some(z=>z!==o&&overlap({...o,x,y,w,l},z)))return toast('다른 서가나 표지와 겹칩니다','w');
 if(o.marker){const m=d.m.find(m=>m.i===o.i);if(m)Object.assign(m,{x,y});else d.m.push({i:o.i,t:o.label,x,y})}
 else d.r[o.k]=[x,y,h];
 uxSelected=o.k;mapSave(d);uxMapDraw();$('#uxCenter').click()
 }
 $$('#uxCanvas button').forEach((b,i)=>{const o=coords[i];b.onclick=()=>{uxSelected=o.k;uxMapDraw()};
 if(!edit)return;b.style.touchAction='none';b.onpointerdown=e=>{if(e.button!==0)return;b.setPointerCapture(e.pointerId);let x=o.x,y=o.y;b.onpointermove=p=>{x=o.x+Math.round((p.clientX-e.clientX)/U);y=o.y+Math.round((p.clientY-e.clientY)/U);b.style.transform='translate('+((x-o.x)*U)+'px,'+((y-o.y)*U)+'px)'};
 b.onpointercancel=b.onpointerup=p=>{b.onpointermove=b.onpointerup=b.onpointercancel=null;b.style.transform='';if(p.type==='pointerup'&&(x!==o.x||y!==o.y))move(o,x,y)}}});
 if(!edit)return;
 $('#uxMove').onclick=()=>move(sel,$('#uxX').valueAsNumber,$('#uxY').valueAsNumber);
 $('#uxTurn').onclick=async()=>{if(!sel.marker)return move(sel,sel.x,sel.y,sel.h?0:1);if(await ask61('표지를 삭제할까요?',{ok:'삭제',danger:1})){d.m=d.m.filter(m=>m.i!==sel.i);mapSave(d);uxMapDraw()}};
 $('#uxAdd').onclick=()=>{const label=$('#uxMark').value.trim();if(!label||d.m.length>=60)return toast('표지 이름을 입력하세요. 최대 60개입니다.','w');const i=rid();
  /* v39: 좌표 칸이 고른 열 좌표로 미리 채워져 있어 그대로 누르면 늘 '겹칩니다'로 실패했음 → 겹치면 맨 아래 빈 줄에 놓고 알림 */
  let x=$('#uxX').valueAsNumber,y=$('#uxY').valueAsNumber,moved39=false;
  if(coords.some(z=>overlap({x,y,w:3,l:1},z))){x=0;y=coords.reduce((v,o)=>Math.max(v,o.y+o.l),0)+1;moved39=true;if(y>200)return toast('빈 자리가 없습니다. 가로·세로 칸에 빈 자리 좌표를 넣으세요','n')}
  move({marker:true,i,label,k:'marker:'+i},x,y);if(moved39&&d.m.some(m=>m.i===i))toast(`그 자리에 서가가 있어 빈 자리(가로 ${x} · 세로 ${y})에 놓았습니다. 위치를 고치려면 좌표를 바꾸고 [위치 저장]을 누르세요`)}
}
/* v31 (W2): 입력·대장 점검 화면이 보이는 동안 태블릿 화면이 꺼지지 않게 (Screen Wake Lock, 지원하는 브라우저만. 못 쓰면 아무 일 없음) */
let wake31=null,wakeBusy88=false;
async function wake31Sync(){const want=document.visibilityState==='visible'&&['input','check'].includes(document.body.dataset.tab);
 try{if(want&&!wake31&&!wakeBusy88&&navigator.wakeLock){wakeBusy88=true;/* v88: 빠르게 두 번 불리면 둘 다 요청해 화면 켜 둠 하나가 풀리지 않고 남았음 */try{wake31=await navigator.wakeLock.request('screen')}finally{wakeBusy88=false}wake31.addEventListener('release',()=>{wake31=null});if(!(document.visibilityState==='visible'&&['input','check'].includes(document.body.dataset.tab))){const w=wake31;wake31=null;await w.release()}}else if(!want&&wake31){const w=wake31;wake31=null;await w.release()}}catch(e){wake31=null}}
document.addEventListener('visibilitychange',wake31Sync);
new MutationObserver(wake31Sync).observe(document.body,{attributes:true,attributeFilter:['data-tab']});
