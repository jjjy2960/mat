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
 return w<=620||t&&h<=500&&w<=960?'phone':w<960||t&&w<1280?'tablet':'pc'
};
function uxDevice(){StateP.notify();
 const root=document.documentElement,d=mode44(),phone=d==='phone',tablet=d==='tablet',switched=root.dataset.screen!==d;
 root.dataset.screen=d;root.dataset.layout13=phone?'phone':tablet?(innerWidth>=innerHeight?'wide':'portrait'):'desktop';root.classList.toggle('bigTouch',!!ux.big);root.classList.toggle('tablet',tablet||phone);root.classList.toggle('calm',!!ux.calm);
 document.body.classList.toggle('phone32',phone);const pane=phone||tablet&&innerWidth<innerHeight&&innerWidth<900,paneSw=document.body.classList.contains('pane32')!==pane;document.body.classList.toggle('pane32',pane);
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
 $('#find44').hidden=!M;$('#move44').hidden=!M;$('#move44').setAttribute('aria-current',String(TAB==='move'));
 $('#menu44').hidden=!M;
}
function jump44(k){
 if(k!==TAB)go(k);
 window.scrollTo({top:0,behavior:'instant'})
}
$('#task44').onclick=e=>jump44(e.currentTarget.dataset.page);
$('#move44').onclick=()=>jump44('move');
$('#find44').onclick=()=>$('#gsBtn').click();
$('#view44').onclick=()=>$('#uxPrefs').click();
$('#menu44').onclick=async()=>{
 if(!M||$('#modal.on'))return;
 const tabs=uxTabs().filter(b=>!b.classList.contains('fhide'));
 const p=modal('<div id="sheet44"><h3>작업 메뉴</h3><p class="sm">'+esc(M.name)+' · '+esc(M.dev.name)+'</p>'+(fav32().length?'<h4>즐겨찾기</h4><div class="links44">'+fav32().map(k=>'<button class="btn" data-favorite44="'+k+'">'+esc(choices32[k])+'</button>').join('')+'</div>':'')+'<h4>전체 메뉴</h4><div class="links44">'+tabs.map(b=>'<button class="btn" data-page44="'+b.dataset.t+'" '+(b.dataset.t===TAB?'aria-current="page"':'')+'>'+esc(b.textContent.trim())+'</button>').join('')+'</div><h4>작업 도구</h4><div class="links44">'+[['studio44','도면 · 3D'],['uxGoMap','서고 배치도'],...(uiMode()==='field'?[]:[['opOpen','전체 도구']]),['chipDev','작업자 설정'],['uxPrefs','화면 설정'],['edit32','왼손·오른손'],['skin28','색상 전환'],['end32','마감 점검'],['chipMode',uiMode()==='field'?'관리 모드로':'현장 모드로'],['safe321','화면 갱신']].map(([id,name])=>'<button class="btn" data-btn44="'+id+'">'+name+'</button>').join('')+'</div></div>',[{label:'닫기',v:null}]);
 let chosen=null;
 $('#sheet44').onclick=e=>{const b=e.target.closest('button');if(!b)return;chosen=b.dataset;$('#modalBox .acts button').click()};
 await p;
 if(!chosen){$('#menu44').focus({preventScroll:true});return}
 if(chosen.btn44==='studio44'){go('draw');return}
 if(chosen.favorite44){$('#bar32 [data-fav32="'+chosen.favorite44+'"]')?.click();return}
 if(chosen.page44)jump44(chosen.page44);else $('#'+chosen.btn44)?.click()
};
function uxOrder(){
 if(!ux.order?.length)return;
 const nav=$('#tabs'),all=uxTabs().sort((a,b)=>(ux.order.indexOf(a.dataset.t)+1||99)-(ux.order.indexOf(b.dataset.t)+1||99));
 for(const b of all)nav.appendChild(b);const sep=$('#tabSep');if(sep)sep.style.display='none'
}
$('#uxPrefs').onclick=async()=>{
 let tabs=uxTabs();const p=modal(`<h3>화면 설정</h3><p class="sm mut">현재 브라우저에 기억합니다. 자동 선택은 창 크기와 터치 환경에 맞춰 전환합니다. 직접 선택하면 창 크기가 바뀌어도 유지됩니다.</p>
 <label class="uxSettings">화면 방식<select id="uxDevice"><option value="auto">자동 선택</option><option value="pc">PC · 비교와 편집</option><option value="tablet">태블릿 · 터치 작업</option><option value="phone">모바일 · 한 손 점검</option></select></label>
 <label class="uxSettings">대형 터치 모드<input id="opBig" type="checkbox" ${ux.big?'checked':''}></label><label class="uxSettings">저자극 색상<input id="uxCalm" type="checkbox" ${ux.calm?'checked':''}></label>
 <label class="uxSettings">마지막 작업 위치로 복귀<input id="uxResume" type="checkbox" ${ux.resume===false?'':'checked'}></label>
 <p class="sm mut">같은 기기에서 저장한 위치와 작성 중인 입력을 복구합니다. 작업 파일에 초안은 포함되지 않습니다.</p>
 <details class="more"><summary>메뉴 순서 바꾸기</summary><div id="uxSort"></div><button class="btn s" id="uxDefault">기본 순서</button></details>`,[{label:'취소',v:null},{label:'적용',v:1,cls:'p'}]);
 $('#uxDevice').value=Object.hasOwn(names44,ux.device)?ux.device:'auto';let changed=false;
 function sort(){ $('#uxSort').innerHTML=tabs.map((b,i)=>`<div class="uxOrder"><span>${esc(b.textContent.trim())}</span><button class="btn s" aria-label="위로" ${!i?'disabled':''}>↑</button><button class="btn s" aria-label="아래로" ${i===tabs.length-1?'disabled':''}>↓</button></div>`).join('');
 $$('#uxSort button').forEach((b,i)=>b.onclick=()=>{const k=i>>1,j=k+(i%2?1:-1);[tabs[k],tabs[j]]=[tabs[j],tabs[k]];changed=true;sort()})}
 $('#uxDefault').onclick=()=>{const main=TAB_MAIN[M&&isLedSurvey()?'ledger':'list'];const order=[...new Set([...main,'start','hub','codes','labels','input','check','tidy','move','draw','out'])];tabs.sort((a,b)=>order.indexOf(a.dataset.t)-order.indexOf(b.dataset.t));changed=null;sort()};sort();
 if(!await p)return;
 ux.big=$('#opBig').checked;ux.device=$('#uxDevice').value;ux.calm=$('#uxCalm').checked;ux.resume=$('#uxResume').checked;
 if(changed!==false)ux.order=changed?tabs.map(t=>t.dataset.t):[];
 if(!ux.resume&&M){lsSet(uxKey(),'null');lsSet(uxKey()+':board50','null')}
 lsSet('slr-ux21',JSON.stringify(ux));$('#tabs').dataset.kind='';if($('#tabSep'))$('#tabSep').style.display='';
 uxDevice();uxOrder();uxRemember();toast('화면 설정을 적용했습니다')
};
$('#uxFocus').onclick=()=>{pane50('write');ux.focus=!ux.focus;lsSet('slr-ux21',JSON.stringify(ux));uxDevice();fEl('Title').focus()};
$('#uxGoMap').onclick=()=>{go('hub');$('#uxMap').open=true;$('#uxMap').scrollIntoView({block:'start'})};
$('#uxPast').onclick=()=>{const id=fEl('Id').value;if(I.has(id))actions49('item',id);else actions49('history')};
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
 $$('#uxShelfRows button').forEach((b,j)=>b.onclick=async()=>{if(F.mode==='edit')return toast('고치기를 먼저 마치세요','w');if(!await setShelf(slice[j].id))return;if(mode44()!=='pc'){pane50('write');$('#uxSide').open=false}uxRemember();fEl('Title').focus()});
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
 if(TAB==='input')recoverDraft();else if(Object.keys(drafts()).length)toast('미완료 초안이 있습니다. 작업 도구에서 확인하세요.');
 if(p.notice36)toast(p.notice36,'w');
 if(p.move36?.key&&TAB==='move'){
 const node=$$('#list34 .entry34').find(b=>{const x=I.get(b.dataset.id36);return x&&itemKey(x)===p.move36.key});
 if(node){const off=Number(p.move36.offset)||0;window.scrollBy(0,node.getBoundingClientRect().top-Math.max($('#status28').offsetHeight,Math.min(off,innerHeight*.65)));return}
 toast('이전 철이 목록에서 변경되어 현재 결과를 표시합니다.','w');return
 }
 if(p.y>0)setTimeout(()=>{if(TAB===p.tab)window.scrollTo(0,p.y)},100)
}
for(const event of ['input','click','scroll'])document.addEventListener(event,()=>{clearTimeout(uxTimer);uxTimer=setTimeout(uxRemember,280)},true);
window.addEventListener('pagehide',uxRemember,true);document.addEventListener('visibilitychange',()=>{if(document.hidden)uxRemember()},true);
let frame44;
const pane44=()=>{const d=mode44();return d==='phone'||d==='tablet'&&innerWidth<innerHeight&&innerWidth<900};
function resize44(){
 cancelAnimationFrame(frame44);frame44=requestAnimationFrame(()=>{
 const root=document.documentElement;
 if(root.dataset.screen!==mode44()||document.body.classList.contains('pane32')!==pane44()){uxDevice();if(M&&TAB==='hub'&&!$('#modal.on'))hub()}
 $('#tabs').setAttribute('aria-orientation',mode44()==='pc'&&innerWidth>=1024?'vertical':'horizontal')
 })
}
uxTouch.addEventListener('change',resize44);window.addEventListener('resize',resize44);uxDevice();
function uxMapDraw(){
 const host=$('#uxMapInner');if(!host||!M)return;
 const group=layouts42(),d=mapGet(group),summary=new Map(hubData().list.map(g=>[g.id,g]));
 if(!group.length){host.textContent='양식·서가에서 서가를 먼저 추가하세요.';return}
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
 <div class="row" style="margin-top:10px">${(sel.gs||[]).map(g=>`<button class="btn s uxRack">${esc(g.id)} · ${esc(g.state)} · ${g.n}철</button>`).join('')}</div>`;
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
 $('#uxAdd').onclick=()=>{const label=$('#uxMark').value.trim();if(!label||d.m.length>=60)return toast('표지 이름을 입력하세요. 최대 60개입니다.','w');const i=rid();move({marker:true,i,label,k:'marker:'+i},$('#uxX').valueAsNumber,$('#uxY').valueAsNumber)}
}
async function uxReport(){
 if(uiMode()==='field')return;
 const a=hubData(),L=a.list,s=auStats(),n=L.filter(g=>g.state==='승인').length;
 const ok=await modal(`<h3>관리자 결과보고서</h3><p>${esc(M.name)} · ${esc(M.org)} · ${fmtT(now())}</p><p>승인 ${n} / ${L.length}칸 · 미해결 충돌 ${M.conflicts.length+(M.fconf||[]).length}건</p><p>현재 기기에 합친 자료로 요약, 서가, 작업자, 예외 목록을 만듭니다. 예외 목록에 관리번호와 제목이 포함됩니다.</p>`,[{label:'닫기',v:null},{label:'Excel 저장',v:1,cls:'p'}]);if(!ok)return;
 const sheet=(name,names,rows)=>({name,title:M.name+' · '+name,cols:names.map((name,j)=>({name,w:j===1?34:20,wrap:true})),rows});
 try{await hlpXlsx('관리자결과보고서',[
 sheet('조사 요약',['지표','결과'],[['기관',M.org],['조사명',M.name],['기준 시각',fmtT(now())],['작성자',M.dev.name],['대상',a.ledger?'대장 점검':'목록 작성'],['처리 철',a.done],['목표 철',a.unknown?'미입력 서가 있음':a.total],['서가 수',L.length],['승인 수',n],['번호 충돌',M.conflicts.length],['칸 충돌',M.fconf?.length||0],['표본 검수',s?.n||0],['표본 오류',s?.bad||0]]),
 sheet('서가별 현황',['서가','담당','실물 철','등록 철','차이','권 수','미점검','미발견','충돌 철','마감','처리자','메모'],L.map(g=>[g.id,g.s.asg,g.s.expected,g.n,g.s.expected==null?'':g.n-g.s.expected,g.q,g.left,g.missing,g.issues,g.state,g.s.sign?.by,g.s.sign?.note])),
 sheet('작업자별 실적',['작업자','입력 철','대장 점검','오늘 합계'],[...a.actual].map(([k,v])=>[k,...v])),
 sheet('예외 목록',['번호','기록물 제목','서가','확인 사유'],[...live().filter(x=>x.chk==='없음'||x.chk==='위치다름'||x.rv==='back').map(x=>[x.id,x.title,x.shelf,x.rv==='back'?'반려':x.chk]),...M.conflicts.map(x=>[x.id,x.title,x.shelf,'번호 충돌']),...(M.fconf||[]).map(c=>[c.id,I.get(c.id)?.title,I.get(c.id)?.shelf,'칸 충돌 '+(FNAME[c.f]||c.f)])])
 ])}catch(e){toast('보고서 생성 실패 · '+e.message,'w')}
}
