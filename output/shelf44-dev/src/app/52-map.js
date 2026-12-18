const MapP=(()=>{
 let stats,version=-1,owner,target;
 StateP.listen(s=>{
  const panel=$('#studio38');
  if(panel&&panel.open&&(s.tab==='draw'||!panel.classList.contains('embed44'))&&panel.survey54===s.sid&&panel.version54!==s.version)panel.update54?.()
 });
 function focus(id){target=id;go('draw');const root=$('#studio38');if(root?.navigate54)root.navigate54();else target=null}
 function next(doc,by){
  if(!target)return null;const id=target;target=null;
  const i=doc.objects.findIndex(o=>o.k==='서가'&&o.t===by.get(id));
  if(i<0){toast('이 서가의 도면 연결을 확인하세요','w');return null}
  return {id,i}
 }
 function index(){
  if(stats&&version===ver&&owner===M)return stats;
  stats=new Map();version=ver;owner=M;
  const get=k=>{if(!stats.has(k))stats.set(k,{n:0,left:0,bad:0});return stats.get(k)};
  const conflicts=new Set([...(M.fconf||[]),...M.conflicts].map(x=>x.id));
  for(const a of I.values()){
   if(a.del||a.ledOf)continue;
   const g=get(a.shelf);
   if(conflicts.has(a.id)||a.hold)g.bad++;
   if(isLed(a)&&!a.chk)g.left++;
   else if(isLed(a)&&a.chk==='없음')g.bad++;
   else get(locOf(a)).n++
  }
  return stats
 }
 const color=g=>g?.bad?'#ffaea0':g?.left?'#ffe29c':g?.n?'#8fddd0':'#d9e6ef';
 function paint(root,doc,by,sel,redraw){
  let box=root.querySelector('.map54');const view=root.querySelector('#view38');if(!box){box=document.createElement('div');box.className='map54';view.before(box)}
  const snap=index(),groups=new Map();
  for(const [id,r] of by){const g=snap.get(id)||{n:0,left:0,bad:0};if(!groups.has(r))groups.set(r,{n:0,left:0,bad:0,ids:[]});const v=groups.get(r);v.ids.push(id);v.n+=g.n;v.left+=g.left;v.bad+=g.bad}
  for(const el of view.querySelectorAll('[data-obj]')){
   const o=doc.objects[+el.dataset.obj],g=o?.k==='서가'&&groups.get(o.t);if(!g)continue;
   const top=el.querySelector(':scope>polygon,:scope>path');if(top)top.setAttribute('fill',color(g));
   el.setAttribute('data-live54',g.n+' / '+g.left+' / '+g.bad);
   const title=el.querySelector('title');if(title)title.textContent+=' · 등록 '+g.n+' · 미점검 '+g.left+' · 주의 '+g.bad
  }
  const chosen=doc.objects[sel],g=chosen?.k==='서가'?groups.get(chosen.t):null;
  const k37=box.querySelector('.rack54')?.value===String(sel)?box.querySelector('.cell54')?.value:null; /* v37: 다시 그릴 때 고른 칸이 첫 칸으로 돌아가던 문제 */
  box.innerHTML='<div class="legend54"><b>작업 현황</b> <i style="background:#8fddd0"></i>등록 <i style="background:#ffe29c"></i>미점검 <i style="background:#ffaea0"></i>미발견·충돌 <i style="background:#d9e6ef"></i>기록 없음</div><div class="row"><select aria-label="연결 서가 선택" class="rack54"><option value="">서가 선택</option>'+doc.objects.map((o,i)=>{const v=groups.get(o.t);return o.k==='서가'&&v?'<option value="'+i+'" '+(sel===i?'selected':'')+'>'+esc(o.t)+' · '+v.n+'철 / 미점검 '+v.left+' / 주의 '+v.bad+'</option>':''}).join('')+'</select>'+(g?'<select aria-label="작업할 칸" class="cell54">'+g.ids.map(k=>'<option value="'+esc(k)+'">'+esc(k)+' · '+(snap.get(k)?.n||0)+'철</option>').join('')+'</select><button class="btn s go54">'+(LG()?'이 칸 점검':'이 칸 입력')+'</button>':'')+'</div>';
  if(k37&&g?.ids.includes(k37))box.querySelector('.cell54').value=k37;
  box.querySelector('.rack54').onchange=e=>{if(e.target.value!=='')redraw(+e.target.value)};
  if(g)box.querySelector('.go54').onclick=async()=>{
   const id=box.querySelector('.cell54').value;
   if(root.dirty44?.()&&!root.healOnly44?.())return toast('도면 변경을 저장한 뒤 이동하세요','w');  /* v32: 자동 연결만 있으면 막지 않음 */
   if(!LG()&&F.mode==='edit')return toast('수정 중인 철을 먼저 저장하세요','w');
   if(!root.classList.contains('embed44')){root.close();root.remove()}
   if(LG()){CKS.shelf=id;CKS.view='chk';CKS.flt='all';go('check')}else{if(await setShelf(id)===false)return;go('input')}
  }
 }
 return {paint,focus,next,cell:id=>color(index().get(id))}
})();
const PanelQ={
 start(title,id){
  const el=document.createElement('dialog');el.id=id;el.className='panelQ';el.setAttribute('aria-label',title);
  el.innerHTML='<header><strong>'+esc(title)+'</strong><button type="button" class="btn s">닫기</button></header>';
  const close=()=>el.close();el.querySelector('button').onclick=close;
  el.onclose=()=>el.remove();document.body.append(el);el.showModal();return {el,close}
 }
};
