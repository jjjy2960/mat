const MapP=(()=>{
 let stats,version=-1,owner,target;
 StateP.listen(s=>{
  const panel=$('#studio38');
  if(panel&&panel.open&&(s.tab==='draw'||!panel.classList.contains('embed44'))&&panel.survey54===s.sid&&panel.version54!==s.version)panel.update54?.()
 });
 function focus(id){if(Plan121.focus(id))return;target=id;go('draw');const root=$('#studio38');if(root?.navigate54)root.navigate54();else target=null}
 function next(doc,by){
  if(!target)return null;const id=target;target=null;
  const i=doc.objects.findIndex(o=>o.k==='서가'&&o.t===by.get(id));
  if(i<0){toast('이 서가의 도면 연결을 확인하세요','w');return null}
  return {id,i}
 }
 function index(){
  if(stats&&version===ver&&owner===M)return stats;
  stats=new Map();version=ver;owner=M;
  const get=k=>{if(!stats.has(k))stats.set(k,{n:0,left:0,bad:0,led:0});return stats.get(k)};
  const conflicts=new Set([...(M.fconf||[]),...M.conflicts].map(x=>x.id));
  for(const a of I.values()){
   if(a.del||a.ledOf)continue;
   const g=get(a.shelf);
   if(isLed(a))g.led++;
   if(conflicts.has(a.id)||a.hold)g.bad++;
   if(isLed(a)&&!a.chk)g.left++;
   else if(isLed(a)&&a.chk==='없음')g.bad++;
   else get(locOf(a)).n++
  }
  return stats
 }
 /* v43: 서가 도면 상태 색에 '마감'을 넣음(전에는 등록/미점검/주의/기록 없음뿐이라 끝난 칸과 하는 중인 칸이 같은 색). 색만으로 구분하지 않도록 칩·칸에 글자도 함께 씀 */
 const ST54=[['bad','주의','#ffaea0','!'],['left','미점검','#ffe29c','?'],['done','완료','#4fb8a8','✓'],['prog','조사 중','#a8e6dc',''],['none','기록 없음','#d9e6ef','']];
 const stOf=(g,done)=>g?.bad?'bad':g?.left?'left':done?'done':g?.n?'prog':'none';
 const colOf=k=>ST54.find(x=>x[0]===k)[2];
 const color=(g,done)=>colOf(stOf(g,done));
 /* v135: 대장 점검은 '서가 끝'을 누르지 않으므로 다 점검한 서가도 '조사 중'(모두 위치다름이면 '기록 없음')으로 남았음 → 대장 철을 모두 점검한 서가는 [대장 점검]의 ✓처럼 완료 */
 const dn=id=>{const g=index().get(id);return !!M.shelves?.[id]?.done||!!g?.led&&!g.left};
 let hi54=null;
 function paint(root,doc,by,sel,redraw){
  let box=root.querySelector('.map54');const view=root.querySelector('#view38');if(!box){box=document.createElement('div');box.className='map54';view.before(box)}
  const snap=index(),groups=new Map();
  for(const [id,r] of by){const g=snap.get(id)||{n:0,left:0,bad:0};if(!groups.has(r))groups.set(r,{n:0,left:0,bad:0,ids:[],done:0});const v=groups.get(r);v.ids.push(id);v.n+=g.n;v.left+=g.left;v.bad+=g.bad;if(dn(id))v.done++}
  const rst=g=>g.bad?'bad':g.left?'left':g.ids.length&&g.done===g.ids.length?'done':g.n?'prog':'none';
  for(const el of view.querySelectorAll('[data-obj]')){
   const o=doc.objects[+el.dataset.obj],g=o?.k==='서가'&&groups.get(o.t);if(!g)continue;
   const top=el.querySelector(':scope>polygon,:scope>path');if(top)top.setAttribute('fill',colOf(rst(g)));
   el.setAttribute('data-live54',g.n+' / '+g.left+' / '+g.bad);
   const title=el.querySelector('title');if(title)title.textContent+=' · 등록 '+g.n+' · 완료 '+g.done+'/'+g.ids.length+'칸 · 미점검 '+g.left+' · 주의 '+g.bad
  }
  const racks=doc.objects.map((o,i)=>({o,i,g:o.k==='서가'&&groups.get(o.t)})).filter(r=>r.g);
  const chosen=doc.objects[sel],g=chosen?.k==='서가'?groups.get(chosen.t):null,at=racks.findIndex(r=>r.i===sel);
  const k37=box.querySelector('.rack54')?.value===String(sel)?box.querySelector('.cell54')?.value:null; /* v37: 다시 그릴 때 고른 칸이 첫 칸으로 돌아가던 문제 */
  const q0=box.querySelector('.loc54')?.value||'',m0=box.querySelector('.locmsg54')?.textContent||'';
  const pct=g=>g.ids.length?Math.round(g.done/g.ids.length*100):0;
  /* v43: 서가 이동(칩)·찾기·범례를 한 상자에. 참고: 도서관 StackMap '위치 찾기', 창고 지도 점유 히트맵 */
  box.innerHTML='<div class="nav54"><button type="button" class="btn s prev54" aria-label="앞 서가"'+(at>0?'':' disabled')+'>‹</button><div class="chips54" role="list">'
   +racks.map(r=>{const k=rst(r.g),mk=ST54.find(x=>x[0]===k)[3];return '<button type="button" role="listitem" class="chip54 st-'+k+(r.i===sel?' on54':'')+'" data-i="'+r.i+'"'+(r.i===sel?' aria-current="true"':'')+' title="'+esc(r.o.t)+' · 등록 '+r.g.n+'철 · 완료 '+r.g.done+'/'+r.g.ids.length+'칸"><b>'+(mk?'<em>'+mk+'</em>':'')+esc(r.o.t)+'</b><span>'+r.g.n+'철 · 완료 '+r.g.done+'/'+r.g.ids.length+'칸</span><i style="--p:'+pct(r.g)+'%"></i></button>'}).join('')
   +'</div><button type="button" class="btn s next54" aria-label="다음 서가"'+(at>=0&&at<racks.length-1?'':' disabled')+'>›</button></div>'
   +'<div class="row find54"><input type="search" class="loc54" placeholder="서가 번호 · 임시번호 · 제목으로 찾기" aria-label="서가 찾기" value="'+esc(q0)+'"><button type="button" class="btn s locgo54">찾기</button><span class="locmsg54" role="status">'+esc(m0)+'</span></div>'
   +'<div class="row sel54"><select aria-label="서가 선택" class="rack54"><option value="">서가 선택</option>'+racks.map(r=>'<option value="'+r.i+'" '+(sel===r.i?'selected':'')+'>'+esc(r.o.t)+' · '+r.g.n+'철 / 완료 '+r.g.done+'/'+r.g.ids.length+'칸 / 주의 '+r.g.bad+'</option>').join('')+'</select>'+(g?'<select aria-label="작업할 칸" class="cell54">'+g.ids.map(k=>'<option value="'+esc(k)+'">'+esc(k)+' · '+(snap.get(k)?.n||0)+'철'+(dn(k)?' · 완료':'')+'</option>').join('')+'</select><button class="btn s go54">'+(LG()?'이 칸 점검':'이 칸 입력')+'</button>':'')+'</div>'
   +'<div class="legend54">'+ST54.map(x=>'<span><i style="background:'+x[2]+'">'+x[3]+'</i>'+x[1]+'</span>').join('')+'</div>';
  if(hi54&&g?.ids.includes(hi54))box.querySelector('.cell54').value=hi54;else if(k37&&g?.ids.includes(k37))box.querySelector('.cell54').value=k37;
  box.querySelector('.on54')?.scrollIntoView({block:'nearest',inline:'center'});
  box.querySelector('.rack54').onchange=e=>{if(e.target.value!==''){hi54=null;redraw(+e.target.value,true)}};
  box.querySelectorAll('.chip54').forEach(b=>b.onclick=()=>{hi54=null;redraw(+b.dataset.i,true)});
  box.querySelector('.prev54').onclick=()=>{if(at>0){hi54=null;redraw(racks[at-1].i,true)}};
  box.querySelector('.next54').onclick=()=>{const r=racks[at<0?0:at+1];if(r){hi54=null;redraw(r.i,true)}};
  const cs=box.querySelector('.cell54');if(cs)cs.onchange=()=>{hi54=cs.value;redraw(sel,false)};
  const loc=box.querySelector('.loc54'),msg=box.querySelector('.locmsg54');
  const find=()=>{const w=clean52(loc.value);if(!w){msg.textContent='찾을 말을 적으세요';return}
   let id=[...by.keys()].find(k=>clean52(k)===w)||[...by.keys()].find(k=>clean52(k).includes(w)),how='';
   if(!id){const a=[...I.values()].find(a=>!a.del&&(clean52(a.id||'')===w||clean52(a.id||'').includes(w)||clean52(a.title||'').includes(w)));
    if(a){const s=locOf(a);if(by.has(s)){id=s;how=(a.id||'')+' '+(a.title||'').slice(0,18)+' → '}else{msg.textContent=(a.id||'')+': 도면에 없는 서가 '+(s||'(서가 없음)');return}}}
   if(!id){msg.textContent='일치 없음';return}
   const i=doc.objects.findIndex(o=>o.k==='서가'&&o.t===by.get(id));if(i<0){msg.textContent='도면 연결 없음';return}
   hi54=id;msg.textContent=how+id;redraw(i,true)};
  box.querySelector('.locgo54').onclick=find;
  loc.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();find()}};
  if(g)box.querySelector('.go54').onclick=async()=>{
   const id=box.querySelector('.cell54').value;
   if(root.dirty44?.()&&!root.healOnly44?.())return toast('도면 변경을 저장한 뒤 이동하세요','n');  /* v32: 자동 연결만 있으면 막지 않음 */
   if(!LG()&&F.mode==='edit')return toast('고치던 철을 먼저 저장하세요','n');
   if(!root.classList.contains('embed44')){root.close();root.remove()}
   if(LG()){CKS.shelf=id;CKS.view='chk';CKS.flt='all';go('check')}else{if(await setShelf(id)===false)return;go('input')}
  }
 }
 return {paint,focus,next,kinds:ST54,st:id=>stOf(index().get(id),dn(id)),cell:id=>color(index().get(id),dn(id)),hi:()=>hi54,n:id=>index().get(id)?.n||0}
})();
const PanelQ={
 start(title,id){
  const el=document.createElement('dialog');el.id=id;el.className='panelQ';el.setAttribute('aria-label',title);
  el.innerHTML='<header><strong>'+esc(title)+'</strong><button type="button" class="btn s">닫기</button></header>';
  const close=()=>el.close();el.querySelector('button').onclick=close;
  el.onclose=()=>el.remove();document.body.append(el);el.showModal();return {el,close}
 }
};
