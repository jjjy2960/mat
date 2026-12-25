/* ===================== 입력 ===================== */
const F={mode:'new',id:'',reg:'미등록',form:'일반문서',cond:[],carried:{}};
let lastNew=null;                /* 바로 앞에 새로 저장한 철 */
let lastNewT41=0;                /* v41: 그 철을 저장한 때(빈 폼을 곧바로 또 저장하는 실수 막기) */
let freshId=null,freshT=0;       /* 방금 저장한 철: 목록에서 잠깐 노랗게 */
const fEl=k=>$('#f'+k);
/* 양식 이름으로 입력 칸 이름 바꾸기 + 양식의 다른 칸 */
const LB0={title:'기록물철 제목',y1:'생산연도 시작',y2:'종료',vol:'권호',dept:'생산부서',task:'단위과제',ret:'보존기간',form:'형태',note:'비고'};
function paintFormLabels(){for(const [k,d] of Object.entries(LB0)){const e=$('#lb_'+k);if(!e)continue;const c=fCol(k)||((k==='y1'||k==='y2')&&fCol('yr'));e.textContent=(c?plain36(c.nice,d):d)+(c?.src==='yr'?k==='y1'?' 시작':' 종료':'')/* v141: 연도가 한 칸인 양식에서 두 칸 이름이 똑같이 '생산연도'였음 */;e.classList.toggle('notpl',!c&&k!=='vol')}
/* v36 B4: 양식 열 이름이 쉬운 말을 괄호에 넣었으면(단위과제카드명 (기록물철 제목)) 쉬운 말을 앞으로. 엑셀 열 이름은 그대로 */
function plain36(nice,d){const n=String(nice||''),i=n.indexOf('('+d+')');if(i<=0)return n;const rest=(n.slice(0,i)+n.slice(i+d.length+2)).replace(/\s+/g,' ').trim();return rest?`${d} (${rest})`:d}
  const X=xCols();const el=$('#xFields');const sig=X.map(c=>c.key+'|'+c.nice+'|'+(c.def||'')+'|'+(c.opts||[]).join(',')).join(';');
  if(el.dataset.sig!==sig){el.dataset.sig=sig;F.xv=getXVals(F.xv);
    el.innerHTML=X.length?`<div class="lbl" style="margin-top:4px"><span>양식의 다른 칸</span><span class="xs">앞 철 값을 이어받음</span></div><div class="fg2">${X.map(c=>`<div><div class="lbl"><span>${esc(c.nice)}</span></div><input data-x="${esc(c.key)}" autocomplete="off" placeholder="${esc(c.def||'')}" ${c.opts?`list="xo_${esc(c.key)}"`:''}>${c.opts?`<datalist id="xo_${esc(c.key)}">${c.opts.map(o=>`<option value="${esc(o)}">`).join('')}</datalist>`:''}</div>`).join('')}</div>`:'';
    setXVals(F.xv||{})}
  moreSum()}
function setXVals(x){$$('#xFields [data-x]').forEach(i=>{i.value=(x&&x[i.dataset.x])||'';i.classList.toggle('carried',!!F.xc&&F.mode==='new'&&!!i.value)});moreSum()}
function getXVals(base){const o={...(base||{})};$$('#xFields [data-x]').forEach(i=>{const v=i.value.trim();if(v)o[i.dataset.x]=v;else delete o[i.dataset.x]});return o}
function moreSum(){const e=$('#moreSum');if(!e)return;const a=[];$$('#xFields [data-x]').forEach(i=>{if(i.value.trim()){const c=xCols().find(x=>x.key===i.dataset.x);a.push(`${c?c.nice:i.dataset.x} ${i.value.trim()}`)}});e.textContent=a.length?' · '+a.join(', '):''}
function chipRow(el,vals,get,set,multi,lab=v=>v){el.innerHTML=vals.map(v=>`<button type="button" class="chip${multi?' sm':''}" data-v="${esc(v)}" aria-pressed="${multi?get().includes(v):get()===v}">${esc(lab(v))}</button>`).join('');
  $$('button',el).forEach(b=>b.onclick=e=>{const kb=document.activeElement===b,v=b.dataset.v;if(multi){const a=get().slice();const i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);set(a)}else set(get()===v&&el.id==='retChips'?'':v);chipRow(el,vals,get,set,multi,lab);paintCarried();if(!e.detail&&kb)el.querySelector('[data-v="'+CSS.escape(v)+'"]')?.focus({preventScroll:true})/* v144: 스페이스로 고르면 초점이 사라져 다음 Tab이 처음 단추로 갔음 */})}
function paintChips(){
  chipRow($('#retChips'),RET,()=>normRet(fEl('Ret').value)||'',v=>{fEl('Ret').value=retL(v);F.carried.ret=false;F.ret137='';checkForm()},false,retL);
  chipRow($('#regChips'),REG,()=>F.reg,v=>{F.reg=v||'미등록'},false);
  chipRow($('#formChips'),formList(),()=>F.form,v=>{F.form=v||'일반문서'},false);
  chipRow($('#condChips'),CONDS,()=>F.cond,v=>{F.cond=v},true);
  $('#noteChips').innerHTML=NOTES.map(v=>`<button type="button" class="chip sm" data-v="${esc(v)}">${esc(v)}</button>`).join('');
  $$('#noteChips button').forEach(b=>b.onclick=()=>{const n=fEl('Note');{/* v70: 두 번 누르면 같은 말이 겹쳐 들어갔음 → 다시 누르면 뺌 */const a70=n.value.split(/\s*,\s*/).filter(Boolean),i70=a70.indexOf(b.dataset.v);if(i70>=0)a70.splice(i70,1);else a70.push(b.dataset.v);n.value=a70.join(', ')}n.dispatchEvent(new Event('input',{bubbles:true}))/* v39: 칩으로 넣은 비고도 초안 저장·검사가 돌게 */})}
// 12-15L 기기별 입력 화면. 모든 화면에서 같은 입력값과 저장 경로를 사용한다.
function pane50(mode){
 document.body.dataset.inputPane=mode;
 const root=$('#t-input');root.dataset.pane=mode;
 $$('[data-pane50]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pane50===mode)));
 if(mode==='tools')$('#uxSide').open=true
}
$('#switch50').onclick=e=>{
 const b=e.target.closest('[data-pane50]');if(!b)return;
 pane50(b.dataset.pane50);window.scrollTo({top:0,behavior:'instant'});
 if(b.dataset.pane50==='write')context50()
};
function context50(){
 if(!M)return;
 if(TAB==='input')$('#uxWhere').textContent=(curShelf()?'서가 '+curShelf():'서가 선택')+' · '+M.dev.name+' · '+(F.mode==='edit'?'수정 중 '+F.id:fEl('Id').value||M.cur.next||'');const info=F.mode==='edit'?F.id+' 수정':(fEl('Id').value||M.cur.next||'')+(M.cur.boxOn?' · 상자 '+(M.cur.box??'미지정'):'');
 $('#fSave').dataset.next=info;$('#dockSave27').dataset.next=info;{const b=$('#kb91');if(b&&!b.hidden){b.dataset.key='';kbFill91(b)}}/* v91: 번호가 바뀌면 키보드 위 막대 글도 */
 $('#switch50 [data-pane50=tools]').textContent=M.cur.boxOn?'상자 '+(M.cur.box??'?')+' · 설정':'서가·설정'
}
function preview50(v){
 context50();
 const ref=F.mode==='edit'?I.get(F.id):lastNew&&I.get(lastNew),box=$('#compare50'),changed=[],keep=[];
 for(const [key,el,title] of [['title','Title','제목'],['y1','Y1','시작연도'],['y2','Y2','종료연도'],['dept','Dept','부서'],['task','Task','과제'],['ret','Ret','보존기간'],['vol','Vol','권호'],['note','Note','비고']]){
  const node=fEl(el),enabled=ref&&!ref.del&&(F.mode==='edit'||ref.shelf===M.cur.shelf);
  const value=String(v[key]??''),prior=String(ref?.[key]??''),diff=enabled&&prior!==value&&(F.mode==='edit'||value||F.carried[key]===false&&node.dataset.touched50);
  node.classList.toggle('diff50',!!diff);
  if(diff)changed.push(title);else if(enabled&&value&&F.mode==='new'&&F.carried[key]&&prior===value)keep.push(title)
 }
 box.hidden=!changed.length&&!keep.length;
 box.textContent=box.hidden?'':[F.mode==='edit'?'원본 '+ref.id:'',keep.length?'앞 철에서 이어받음 · '+keep.join('·'):'',changed.length?'변경 '+changed.join('·'):''].filter(Boolean).join('　')
}
function showErrors50(v,idp){
 const issues=[],add=(el,msg)=>issues.push([el,msg]);
 if(!idp)add(fEl('Id'),'임시번호를 확인하세요. 예시 A-0042');
 else if(I.get(idp.id)?.dev==='LEDGER')add(fEl('Id'),'대장 철은 대장 점검에서 수정하세요.');
 else if(F.mode==='edit'&&idp.id!==F.id&&I.has(idp.id)&&!I.get(idp.id).del)add(fEl('Id'),'다른 철이 사용 중인 번호입니다.');
 if(!curShelf())add($('#inShelf'),'서가를 선택하세요.');
 if(!v.title&&!v.y1)add(fEl('Title'),'제목 또는 생산연도를 입력하세요.');
 if(v.title.length>300)add(fEl('Title'),'제목은 300자까지 입력하고 나머지는 비고에 적으세요.');
 if(!yOk(v.y1))add(fEl('Y1'),'시작연도는 '+YMIN+'~'+(THIS_YEAR+1)+' 또는 ?');
 if(fEl('Y2').value.trim()&&!yOk(v.y2))add(fEl('Y2'),'종료연도는 '+YMIN+'~'+(THIS_YEAR+1)+' 또는 ?');
 if(yNum(v.y1)&&yNum(v.y2)&&v.y1>v.y2)add(fEl('Y2'),'종료연도가 시작연도보다 앞섭니다.');
 if(fEl('Ret').value.trim()&&normRet(fEl('Ret').value)===null)add(fEl('Ret'),'보존기간을 선택하세요. 모르면 ?를 입력하세요.');
 if(!issues.length)return false;
 pane50('write');const box=$('#issues50');box.hidden=false;
 const title=document.createElement('b');box.append(title);
 const update=()=>{const n=box.querySelectorAll('button').length;title.textContent='저장 전 확인 '+n+'건';box.hidden=!n};
 function jump(el){el.focus({preventScroll:true});el.scrollIntoView({block:'center',behavior:'instant'})}
 document.querySelectorAll('#t-input .err23').forEach(x=>x.remove());
 for(const [el,msg] of issues){
  if(el.id!=='inShelf'){const m=document.createElement('small');m.className='err23';m.id='ie23'+el.id;m.setAttribute('aria-hidden','true');m.textContent=msg;el.insertAdjacentElement('afterend',m)}
  const b=document.createElement('button');b.type='button';b.textContent=msg;b.id='err50'+el.id;b.onclick=()=>jump(el);box.append(b);
  el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',b.id);el.classList.add('bad');
 }
 update();jump(issues[0][0]);return true
}
function clearOne50(el){
 const b=document.getElementById('err50'+el.id);if(!b)return;
 b.remove();document.getElementById('ie23'+el.id)?.remove();el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');el.classList.remove('bad');
 const box=$('#issues50'),n=box.querySelectorAll('button').length;box.hidden=!n;if(n)box.firstChild.textContent='저장 전 확인 '+n+'건'
}
$('#t-input').addEventListener('input',e=>{if(e.target.matches('input')){e.target.dataset.touched50='1';clearOne50(e.target)}},true);
$('#retChips').addEventListener('click',()=>clearOne50(fEl('Ret')));
$('#find50').oninput=()=>{slice50=0;renderList()};
for(const [id,step] of [['prev50',-1],['next50',1]])$('#'+id).onclick=()=>{slice50+=step;renderList();$('#listBody').scrollTop=0};
/* 12-15R14 가상 키보드: 화면이 키보드만큼 줄면(viewport의 interactive-widget=resizes-content) 그 방향의 가장 큰 높이와 견줘 키보드가 열린 것으로 봄.
   열린 동안(html.kb14) 태블릿은 위 메뉴줄·서가 줄을 붙여 두지 않고(번호·저장 줄만 남김), 초점 칸이 가려지면 보이는 곳으로 옮김. 창(dialog) 안 칸도 같음 */
var maxH14={};
function kb14(){
 const root=document.documentElement,a=document.activeElement,key=(innerWidth>innerHeight*1.2?'w':'t')+innerWidth;
 const text=!!a&&a.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=range]):not([type=file]),textarea,[contenteditable=true]');
 maxH14[key]=Math.max(maxH14[key]||0,innerHeight);
 const vvh=Math.min(innerHeight,window.visualViewport?.height||innerHeight),open=text&&vvh<maxH14[key]*0.78;
 root.classList.toggle('kb14',open);
 if(!text||!a.isConnected||a.offsetParent===null)return;
 const r=a.getBoundingClientRect(),dlg=a.closest('dialog[open],#modal.on'),vt=window.visualViewport?.offsetTop||0,vb=vt+vvh;
 let top=vt;
 if(!dlg)for(const e of $$('#mobile44,#status28,#t-input .numrow')){const c=getComputedStyle(e);if((c.position==='sticky'||c.position==='fixed')&&(e.offsetParent!==null||c.position==='fixed')){const b=e.getBoundingClientRect();if(b.left<r.right&&b.right>r.left&&!e.contains(a)&&b.top<=top+12&&b.bottom>top)top=b.bottom}}
 const fs=$('#fSave');let bot=!dlg&&fs&&fs.getClientRects().length&&getComputedStyle(fs).position==='fixed'?Math.min(vb,fs.getBoundingClientRect().top):vb;
 const kbb=$('#kb91');if(!dlg&&kbb&&!kbb.hidden&&kbb.getClientRects().length)bot=Math.min(bot,kbb.getBoundingClientRect().top);/* v91: 키보드 위 막대에 입력칸이 가리지 않게 */
 if(!dlg&&root.dataset.screen==='tablet'&&document.body.classList.contains('pane32')&&a.closest('#form')){const toast=$('#toast .ts')?.getBoundingClientRect();if(toast?.height&&toast.top>top+120)bot=Math.min(bot,toast.top)}
 const ac=dlg&&$('#modalBox>.acts:last-child');if(ac&&!ac.contains(a)&&ac.offsetParent!==null)bot=Math.min(bot,ac.getBoundingClientRect().top);
 if(!dlg&&root.dataset.screen==='tablet'&&a.id==='fTitle'&&vvh>=275){
  const y=$('#fY1').getBoundingClientRect();
  top=Math.max(top,vt+(document.body.classList.contains("pane32")?0:$("#form .numrow").getBoundingClientRect().height))+30;
  if(y.height&&y.bottom-r.top+14<bot-top)bot-=Math.max(0,y.bottom-r.bottom)+6
 }
 if(r.top>=top+2&&r.bottom<=bot-2)return;
 const gap=Math.max(10,(bot-top-r.height)/3);
 let sc=a.parentElement;while(sc&&sc!==document.body){const c=getComputedStyle(sc);if(/(auto|scroll)/.test(c.overflowY)&&sc.scrollHeight>sc.clientHeight+2)break;sc=sc.parentElement}
 if(sc&&sc!==document.body){const sr=sc.getBoundingClientRect();const t2=Math.max(sr.top,top),b2=Math.min(sr.bottom,bot);if(r.top<t2+2||r.bottom>b2-2)sc.scrollTop+=r.top-t2-Math.max(8,(b2-t2-r.height)/3)}
 const r2=a.getBoundingClientRect();if(r2.top<top+2||r2.bottom>bot-2)scrollBy({top:r2.top-top-gap,behavior:'instant'});
}
function keyboard50(){kb14();if(typeof kb91==='function'){const was=$('#kb91')?.hidden;kb91();if(was!==$('#kb91')?.hidden)kb14()}/* v91 */if(SUG.open)placeSug82();
 const vv=window.visualViewport,active=document.activeElement,typing=active?.matches('#t-input input,#t-input textarea'),root=document.documentElement;
 const bottom=vv&&typing&&vv.scale<1.05?Math.max(0,innerHeight-vv.offsetTop-vv.height):0;
 root.style.setProperty('--keyboard50',Math.round(bottom)+'px');
 if(typing&&vv&&vv.height>170&&root.dataset.screen==='phone'&&!$('#modal.on')){
  const r=active.getBoundingClientRect();if(r.bottom>vv.offsetTop+vv.height-80||r.top<vv.offsetTop+52)active.scrollIntoView({block:'center',behavior:'instant'})
 }
}
let pending50=0;function adjust50(){cancelAnimationFrame(pending50);pending50=requestAnimationFrame(keyboard50)}
window.visualViewport?.addEventListener('resize',adjust50);window.addEventListener('resize',adjust50);
window.visualViewport?.addEventListener('scroll',adjust50);
document.addEventListener('focusin',adjust50);document.addEventListener('focusout',adjust50);
function paintCarried(){[['Y1','y1'],['Y2','y2'],['Dept','dept'],['Task','task'],['Ret','ret']].forEach(([e,k])=>fEl(e).classList.toggle('carried',!!F.carried[k]&&F.mode==='new'));carryHint82()}
function setForm(v,mode){clearTimeout(draftTimer13);F.key13=null;F.ret137='';F.carried={};F.autoBak70=null;F.volPlan=null;/* v70: 다음 권 계획(앞 철 권호 바꾸기)은 저장할 때만 적용 */clearErr();$$("#form [data-touched50]").forEach(el=>delete el.dataset.touched50);draftTouched=false;if(M)$('#dockSave27').textContent=mode==='edit'?'수정 저장':'저장 · 다음';
  F.mode=mode;F.id=v.id||'';F.t0=null;F.cs=null;F.via='form';F.w9=0;F.y2user=mode==='edit'&&v.y2!=null&&v.y2!==''&&String(v.y2)!==String(v.y1??'');fEl('Id').value=v.id||'';fEl('Title').value=v.title||'';fEl('Y1').value=v.y1??'';fEl('Y2').value=v.y2??'';fEl('Vol').value=v.vol||'';
  fEl('Dept').value=v.dept||'';delete fEl('Dept').dataset.keep58;fEl('Task').value=v.task||'';delete fEl('Task').dataset.keep58;
  /* v37: '이 철은 그대로'로 저장한 옛 이름이 다른 칸만 고쳐도 새 이름으로 바뀌던 문제 */
  if(mode==='edit')for(const [e,f] of [['Dept','dept'],['Task','task']]){const s=String(v[f]||'').trim();if(s&&nmResolve(f,s)!==s)fEl(e).dataset.keep58=s}nmHintClear();fEl('Ret').value=retL(v.ret||'');fEl('RegNo').value=v.regNo||'';fEl('Note').value=v.note||'';
  F.reg=v.reg||'미등록';F.form=v.form||'일반문서';F.cond=(v.cond||[]).slice();F.xv=clone(v.x||{});F.xc=false;F.autoY=false;setXVals(F.xv);
  {/* v71: 고치기에서 이 철의 상자 번호를 보여 주고 바꿀 수 있게 */const it71=mode==='edit'?I.get(v.id):null;F.box71=it71&&it71.box!=null?String(it71.box):'';$('#eBox71').value=F.box71;$('#eBoxL71').textContent=boxKind69();/* v71: 대장 철의 포장 상자는 [대장 점검]에서 정하므로(점검 결과와 함께 움직임) 여기서는 칸을 숨김. 빈칸으로 보여 '상자 없음'처럼 읽히고, 적어도 저장되지 않았음 */const w71=$('#eBox71').closest('.ebox71');if(w71)w71.hidden=!!(it71&&isLed(it71))}
  $('#form').classList.toggle('edit',mode==='edit');$('#quickNew').classList.toggle('hide',mode==='edit');$('#quickEdit').classList.toggle('hide',mode!=='edit');
  $('#fSave').textContent=mode==='edit'?'고친 내용 저장':'저장하고 다음 철';
  $('#moreBox').open=!!((M&&M.preset&&M.preset!=='archive')/* v51: 도서관·박물관은 등록번호(소장품번호)가 주 칸이라 펼쳐 둠 */||v.regNo||v.note||(v.cond&&v.cond.length)||(v.reg&&v.reg!=='미등록')||(v.form&&v.form!=='일반문서'));
  paintChips();paintCarried();moreSum();checkForm();renderRecentT();e9After()}
/* v70: 권호를 1.2 · 1-2 · 1 2로 쳐도 1/2로 읽음 (화면 키보드에서 '/' 찾기가 번거롭고, '1 2'는 12로 저장됐음). 앞 수가 뒤 수보다 크면 그대로 둠 */
function vol70(s){s=String(s||'').trim();const m=/^(\d{1,3})\s*[.\-·, ]\s*(\d{1,3})$/.exec(s);if(m&&+m[1]>=1&&+m[1]<=+m[2])return m[1]+'/'+m[2];return s.replace(/\s/g,'')}
function formVals(){const y1=yy2(fEl('Y1').value),y2=yy2(fEl('Y2').value);
  return {title:fEl('Title').value.replace(/\s+/g,' ').trim(),y1:parseY(y1),y2:y2?parseY(y2):parseY(y1),vol:vol70(fEl('Vol').value),
   dept:(fEl('Dept').dataset.keep58&&fEl('Dept').dataset.keep58===fEl('Dept').value.trim()?fEl('Dept').value.trim():nmResolve('dept',fEl('Dept').value.trim())),task:(fEl('Task').dataset.keep58&&fEl('Task').dataset.keep58===fEl('Task').value.trim()?fEl('Task').value.trim():nmResolve('task',fEl('Task').value.trim())),ret:normRet(fEl('Ret').value)||'',reg:F.reg,regNo:fEl('RegNo').value.trim(),form:F.form,cond:F.cond.slice(),note:fEl('Note').value.trim(),x:getXVals(F.mode==='edit'&&I.get(F.id)?I.get(F.id).x:null)}}
let composing50=false;
// @LABEL@. Keep data entry and persistence in the original handlers.
function carryHint82(){
 const out=$('#hint82'),fields=[['Y1','연도'],['Y2','연도'],['Dept','부서'],['Task','과제'],['Ret','보존기간']];
 const names=[...new Set(fields.filter(([k])=>fEl(k).value&&fEl(k).classList.contains('carried')).map(x=>x[1]))];
 const text=names.length?'이어받음 · '+names.join(' / '):'';
 if(out.textContent!==text)out.textContent=text
}
function placeSug82(reset){
 const {el,inp,idx}=SUG;if(!SUG.open||!el||!inp)return;
 const vv=window.visualViewport,r=inp.getBoundingClientRect(),y=vv?.offsetTop||0,x=vv?.offsetLeft||0;
 const end=y+(vv?.height||innerHeight),w=Math.min(vv?.width||innerWidth,document.documentElement.clientWidth);
 let top=y+5;
 for(const e of $$('#t-input .numrow,#mobile44,#status28')){
  const b=e.getBoundingClientRect();
  if(b.height&&b.bottom<=r.top&&b.left<r.right&&b.right>r.left&&/sticky|fixed/.test(getComputedStyle(e).position))top=Math.max(top,b.bottom+3)
 }
 const up=r.top-top-3,down=end-r.bottom-8,above=down<Math.min(180,el.scrollHeight+2)&&up>down;
 const height=Math.min(300,Math.floor(above?up:down)),width=Math.min(w-12,Math.max(260,r.width));
 if(height<36||r.bottom<=top||r.top>=end||!r.width){el.style.visibility='hidden';return}
 Object.assign(el.style,{visibility:'visible',width:width+'px',maxHeight:height+'px',left:(scrollX+Math.max(x+6,Math.min(r.left,x+w-width-6)))+'px'});
 el.style.top=(scrollY+(above?r.top-el.offsetHeight-3:r.bottom+3))+'px';
 if(reset)el.scrollTop=0;
 const item=el.children[idx];if(item){
  if(item.offsetTop<el.scrollTop)el.scrollTop=item.offsetTop;
  else if(item.offsetTop+item.offsetHeight>el.scrollTop+el.clientHeight)el.scrollTop=item.offsetTop+item.offsetHeight-el.clientHeight
 }
}
(()=>{
 const form=$('#form'),next=$('#next82');let last=null,frame=0;
 document.addEventListener('keydown',e=>{
  if(e.target.closest?.('#t-input')&&['Enter','Tab','ArrowDown','ArrowUp'].includes(e.key)&&(e.isComposing||e.keyCode===229))e.stopImmediatePropagation() /* v83: composing50 표시만으로 막으면 조합 끝 신호를 안 보내는 키보드(삼성 등)에서 Enter 저장이 다시 무반응이 됨(v56 B1 회귀) — 브라우저가 실제 조합 중이라고 할 때만 막음 */
 },true);
 form.addEventListener('focusin',e=>{if(e.target!==next)last=e.target.matches('input,select')?e.target:null});
 next.addEventListener('mousedown',e=>e.preventDefault());
 next.onclick=()=>{
  const fields=$$('#form input:not([type=checkbox],[type=hidden],[type=radio],[type=button],[type=file]),#form select').filter(e=>e.offsetParent&&!e.disabled&&!e.readOnly);
  const i=fields.indexOf(last),el=i<0?fEl('Title'):fields[i+1];
  sugClose();
  if(!el){last?.focus();toast('마지막 칸입니다. 내용을 확인하고 저장하세요.');return}
  el.focus({preventScroll:true});if(el.select)el.select();adjust50()
 };
 document.addEventListener('scroll',e=>{
  if(SUG.open&&e.target!==SUG.el&&!frame)frame=requestAnimationFrame(()=>{frame=0;placeSug82()})
 },true);
 $('#fSave').addEventListener('mousedown',e=>{if(document.documentElement.dataset.screen==='tablet'&&form.contains(document.activeElement)&&!composing50)e.preventDefault()});
})();

/* v56(A6): [같은 철 다음 권]이 바꾼 앞 철 권호를 새 철 번호별로 기억 → 그 새 철을 [되돌리기]하면 앞 철 권호도 원래대로 */
const volBy56=new Map();
$('#form').addEventListener('compositionstart',()=>composing50=true);
$('#form').addEventListener('compositionend',()=>{composing50=false;checkForm()});
function checkForm(){if(composing50)return [];const w=[];const v=formVals();preview50(v);const idp=parseId(fEl('Id').value);
  if(!idp)w.push('임시번호 모양이 다릅니다 (예: A-0042)');
  else if(F.mode==='new'){const ex=I.get(idp.id);if(ex&&!ex.del)w.push(`${idp.id}${jo131(idp.id,'은','는')} 이미 입력했습니다 (${ex.title||'제목 없음'}, 서가 ${ex.shelf}). 저장하면 고치기로 엽니다`);else if(ledIds134()?.has(idp.id))w.push(`${idp.id}${jo131(idp.id,'은','는')} 지난 점검 때 붙인 번호로 대장에 있습니다. 이 철에 그 라벨이 붙어 있으면 [대장 점검]에서 찾으세요`)/* v135: 지난 점검 라벨 번호를 새 철에 적어도 알리지 않아 같은 번호가 두 철에 남았음 */}
  else if(idp.id!==F.id){const ex=I.get(idp.id);if(ex&&!ex.del)w.push(`${idp.id}${jo131(idp.id,'은','는')} 다른 철이 씁니다`)}
  if(fEl('Ret').value.trim()&&normRet(fEl('Ret').value)===null)w.push('보존기간은 1·3·5·10·30·준영구·영구·모름 중 하나');
  {const ty=tYear(v.title);if(tyOff(ty,v.y1,v.y2,0))w.push(`제목의 연도(${ty[0]}${ty[1]!==ty[0]?'~'+ty[1]:''})와 생산연도가 다릅니다${tyOff(ty,v.y1,v.y2,1)?'':' (귀속·학년도라 맞으면 그대로 저장)'}`)}
  if(!yOk(v.y1)||!yOk(v.y2))w.push(`연도는 ${YMIN}~${THIS_YEAR+1}`);else if(yNum(v.y1)&&yNum(v.y2)&&v.y1>v.y2)w.push('종료연도가 시작보다 앞입니다');
  else if([v.y1,v.y2].some(y=>yNum(y)&&y<YOLD))w.push(`${YOLD}년 이전 연도입니다. 실물과 맞는지 한 번 더 보세요 (맞으면 그대로 저장)`);
  if(v.title&&F.mode==='new'){const nt=normT(v.title),y=v.y2||v.y1;const d=!v.vol&&sameTitle(nt,y);if(d)w.push(d.dev==='LEDGER'?`대장에 있는 철입니다 (연번 ${d.lsn??''}, 대장 서가 ${d.shelf||'없음'}). 이 서가에 있으면 [대장 점검]에서 찾아 ‘여기 있음’을 누르세요`:`같은 제목·연도 ${d.id}(서가 ${d.shelf})가 있습니다. 다른 권이면 [같은 철 다음 권]`)}
  if(M.cur.boxOn&&M.cur.box!=null){const g=packIn(M.cur.box).filter(x=>x.id!==F.id);if(g.length){const y=v.y2||v.y1;const mix=[];if(y&&g.some(x=>(x.y2||x.y1)&&(x.y2||x.y1)!==y))mix.push('종료연도');if(v.ret&&g.some(x=>x.ret&&x.ret!==v.ret))mix.push('보존기간');if(v.task&&g.some(x=>x.task&&x.task!==v.task))mix.push('단위과제');if(mix.length)w.push(`상자 ${M.cur.box}에 ${mix.join('·')}${jo131(mix.join('·'),'이','가')} 다른 철이 있습니다`)}}
  w.push(...e9Soft(v,F.mode==='edit'?F.id:''));
  if(pii20(v.title+' '+(fEl('Note')?.value||'')))w.push('제목·비고에 주민등록번호나 전화번호 같은 개인정보 모양이 있습니다. 목록대장에 그대로 나가니 빼거나 가리세요 (예: 홍○○)');
  if(!composing50)$('#fWarn').textContent=w.join(' · ');return w}
function curShelf(){return M.cur.shelf||''}
/* 저장을 막은 칸 바로 아래에 이유를 적고 그 칸으로 감 */
function clearErr(){$$('#t-input .err23').forEach(e=>e.remove());/* v141 */$('#issues50').hidden=true;$('#issues50').replaceChildren();$$('#t-input input.bad,#t-input [aria-invalid=true]').forEach(e=>{e.classList.remove('bad');e.removeAttribute('aria-invalid');e.removeAttribute('aria-describedby')});const d=$('#ferr');if(d)d.remove()}
function fieldErr(el,msg){clearErr();el.classList.add('bad');el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby','ferr');const d=document.createElement('div');d.className='ferr';d.id='ferr';d.setAttribute('role','alert');d.textContent=msg;
  const at=el.closest('.row,.numbox,.grp')||el;at.insertAdjacentElement('afterend',d);el.focus();if(el.select)el.select();el.addEventListener('input',clearErr,{once:true})}
async function saveForm(){if(saving13||choosing13)return; saving13=true;try{return await write13()}finally{saving13=false}}
async function write13(){if(M&&!AccessQ.allow('입력'))return;
  /* v137: 부서·단위과제를 치고 바로 Enter로 저장하면 앞 부서의 보존기간이 저장됐음 → 칸을 넘긴 것과 같게 */
  if(M&&F.mode!=='edit'&&!composing50){const a=document.activeElement;if(a===fEl('Dept')||a===fEl('Task')){a.blur();a.focus()}}
  /* v22: 단위과제 칸에서 바로 Enter로 저장해도 기준표의 보존기간을 채움(Tab으로 넘길 때와 같게) */
  if(M&&F.mode!=='edit'/* v70 */&&!fEl('Ret').value.trim()&&fEl('Task').value.trim()){const t=taskRow135(fEl('Task').value,fEl('Dept').value);if(t?.ret){fEl('Ret').value=retL(t.ret);paintChips()}}
  /* v56(B1): 마지막 글자를 조합하는 중 [저장]을 누르면 아무 반응이 없었음 → 칸을 놓아 조합을 끝낸 뒤 이어서 저장 */
  if(composing50){const a=document.activeElement;if(a&&a.blur)a.blur();await new Promise(r=>setTimeout(r,80));composing50=false}
  if(busyImport||READONLY||LOCK_LOST||!M){/* v70: 아무 반응 없이 끝나 저장된 줄 알고 계속 입력했음 */if(M)toast(busyImport?'파일을 합치는 중입니다. 끝난 뒤 다시 저장하세요':LOCK_LOST?'다른 창이 이 조사를 열어 이 창에서는 저장할 수 없습니다. 이 철은 저장되지 않았습니다':'읽기 전용이라 저장할 수 없습니다. 이 철은 저장되지 않았습니다','w');return}
  {/* v70: 서가·상자 번호를 치고 칸을 벗어나지 않은 채 저장하면 옛 서가·옛 상자로 들어갔음 */const a70=document.activeElement;if(a70===$('#inShelf')&&a70.value.trim()!==String(M.cur.shelf||''))return toast('서가 번호를 바꾸는 중입니다. Enter로 서가를 정한 뒤 저장하세요','w');if(a70===$('#boxNo')&&a70.value.trim()!==String(M.cur.box??'')){a70.dispatchEvent(new Event('change'))}}
  {/* v70: 임시번호를 숫자만 쳐도 이 기기 기호로 읽음 (42 → A-0042) */const r70=fEl('Id').value.trim();if(F.mode==='new'&&/^\d{1,7}$/.test(r70))fEl('Id').value=fmtId(M.dev.code,+r70)}
  clearErr();const v=formVals();const idp=parseId(fEl('Id').value);
  if(showErrors50(v,idp))return;
  {const tt=v.title;
   /* v41: 저장 직후 2.5초 안에 빈 폼으로 또 [저장]을 누르면 빈 철을 묻지 않고 방금 저장했다고 알림(단위과제 Enter 뒤 [저장] 두 번으로 제목 없는 철이 생기던 문제) */
   if(!tt&&F.mode==='new'&&lastNew&&Date.now()-lastNewT41<2500){/* 이어받은 연도·부서는 남아 있으므로 제목만 봄 */toast(`방금 ${lastNew}를 저장했습니다. 다음 철 제목을 적으세요`);fEl('Title').focus();return}
   if(!tt){const k=fEl('Id').value;const d44=Date.now()-warnT44t;/* v147: 두 번 누르면 안내를 읽기 전에 제목 없는 철이 저장됐음 → 안내 뒤 0.6초 안의 누름은 확인으로 치지 않음 */if(warnT44!==k||d44>15000||d44<600){if(warnT44!==k||d44>15000)warnT44t=Date.now();warnT44=k;return fieldErr(fEl('Title'),'제목이 비었습니다. 이대로 저장하려면 한 번 더 저장하세요 (못 읽으면 ? 하나). 빈 제목 철은 [목록 정리]의 ‘제목·연도 빠짐’에 나옵니다')}}
   warnT44=''}
  if(M.shelves[curShelf()]?.sign?.state==='승인'&&!await ask61('승인한 서가입니다. 저장하면 재검토가 필요합니다. 계속할까요?',{ok:'저장하고 재검토로'}))return;
  /* v56(B3): 상자 담기가 켜져 있는데 상자 번호를 지우면 말없이 상자 없는 철로 저장되던 것 → 알리고 멈춤 */
  if(F.mode==='new'&&M.cur.boxOn&&M.cur.box==null)return fieldErr($('#boxNo'),'상자 담기가 켜져 있는데 상자 번호가 비었습니다. 번호를 적거나 상자 담기를 끄세요');
  if(F.mode==='new'&&!await drift42(v))return;/* v42: 서가 밀림 감지 질문 */
  /* v114: [같은 철 다음 권]을 누른 뒤 다른 철로 고쳐 저장해도 앞 철 권호가 바뀌었음 → 권호를 비웠으면 앞 철을 그대로 두고, 제목이 다르면 물음 */
  if(F.mode==='new'&&F.volPlan){const q=parseVol(v.vol),b0=I.get(F.volPlan[0][0]);if(!q||!b0||b0.del)F.volPlan=null;
   else if(normT(v.title)!==normT(b0.title)){const a=await modal(`<h3>앞 철과 제목이 다릅니다</h3><p>앞 철: ${esc(b0.title||'제목 없음')}${b0.vol?' · '+esc(b0.vol):''}<br>이번 철: ${esc(v.title)} · ${esc(v.vol)}</p><p class="sm">다른 철이면 앞 철은 그대로 두고 이번 철의 권호를 비웁니다. 같은 묶음이면 앞 철의 권호를 ${esc(F.volPlan[0][1])}로 바꿉니다.</p>`,[{label:'계속 입력',v:null},{label:'같은 묶음으로 저장',v:2},{label:'다른 철로 저장',v:1,cls:'p'}]);
    if(!a){fEl('Title').focus();return}if(a===1){v.vol='';F.volPlan=null}}}
  if(reserved13().has(idp.id)&&F.mode==='new')return fieldErr(fEl('Id'),'다른 서가의 초안에 사용 중인 번호입니다. 다른 번호를 선택하세요.');if(!await zoneOK(idp,curShelf(),M.cur.boxOn?M.cur.box:null))return;const t=now();
  if(F.mode==='new'){
    F.w9=checkForm().length;
    const ex=I.get(idp.id);
    if(ex&&!ex.del){const a=await modal(`<h3>${esc(idp.id)}는 이미 입력한 번호입니다</h3><p>${esc(ex.title||'제목 없음')} · 서가 ${esc(ex.shelf)} · ${fmtT(ex.at)} ${esc(ex.by)}</p><p class="sm">라벨이 두 장 찍혔거나 번호를 잘못 쳤을 수 있습니다.</p>`,[{label:'번호 다시 보기',v:null,cls:'p'},{label:'그 철 고치기로 열기',v:'edit',cls:'w'}]);/* v70: Enter를 한 번 더 치면 있던 철이 고치기로 열려 다음 제목이 그 철을 덮었음 → Enter는 [번호 다시 보기] */if(a==='edit')openEdit(ex.id);else{fEl('Id').focus();fEl('Id').select()}return}
    let it=ex;if(!it){it=blankItem(idp.id);I.set(it.id,it)}else{
      /* 지운 철 번호를 다시 씀: 확정·일련번호·상자·의견 등 옛 값을 모두 비움. 철 열쇠(기기·시각)는 그대로 두어 다른 PC에서 번호 겹침이 생기지 않게 함 */
      reuse124(it,blankItem(idp.id),t)}
    setF(it,'shelf',curShelf(),t);setF(it,'place27',place27(),t);M.cur.stop27={id:it.id,s:curShelf(),side:pref27().side,level:pref27().level};for(const k of Object.keys(v))setF(it,k,v[k],t);
    if(M.cur.boxOn&&M.cur.box!=null)setF(it,'box',M.cur.box,t);
    /* v71: 상자 담기를 모르고 끈 채(Alt+B 등) 계속 입력하면 상자 없는 철이 쌓였음 → 바로 앞 철은 상자에 담겼는데 이번 철은 아니면 저장 알림에 한 번 덧붙임([되돌리기]는 그대로) */
    let nobox71='';if(!(M.cur.boxOn&&M.cur.box!=null)){const pv71=I.get(lastNew);if(pv71&&pv71.id!==it.id&&!pv71.del&&pv71.box!=null&&pv71.box!==''&&pv71.shelf===curShelf())nobox71=` · 상자에 담지 않음 (앞 철은 상자 ${pv71.box})`}
    /* v71: 다른 서가로 옮겨 둔 상자에 이 서가에서 또 담으면 상자 목록에만 '위치 다른 철'로 나오고 저장할 때는 알 수 없었음 → 알림에 한 번(상자·서가마다) 덧붙임. 막지 않음 */
    else if(!isLed(it)){const b71=M.boxes[String(M.cur.box)],k71=M.cur.box+'|'+it.shelf;if(b71&&b71.loc&&b71.loc!==it.shelf&&!(F.bl71||(F.bl71=new Set())).has(k71)){F.bl71.add(k71);nobox71=` · 상자 ${M.cur.box}${jo131(M.cur.box,'은','는')} ${b71.loc}에 있습니다`}}
    lastNewT41=Date.now();markItem(it.id);if(F.volPlan){/* v70: [다음 권]을 누른 때가 아니라 새 권을 저장하는 지금 앞 철 권호를 바꿈 (저장 않고 다른 일을 하면 앞 철만 1/2로 남던 문제) */const u70=[];for(const [k70,nv70] of F.volPlan){const x70=I.get(k70);if(x70&&!x70.del){u70.push([k70,x70.vol||'']);setF(x70,'vol',nv70,t);markItem(k70)}}volBy56.set(it.id,{undo:u70,plan:F.volPlan})}if(++savedCount13>=3)document.body.classList.add('experienced13');/* v34: 다시 연 뒤 첫 저장에서 안내 줄이 도로 나오던 것(toggle) 고침 */preview32(it.id);clearDraft('new',it.id);lastNew=it.id;onSaved42(it);e9Log(it.id,v);AccessQ.event('신규 입력',it.id);freshId=it.id;freshT=Date.now();
    /* 다음 번호 */
    /* 다른 기기 기호 번호(예: 이 기기는 C인데 A-0005)로 저장했으면 다음 번호는 다시 이 기기 차례로 (그대로 이어가면 다른 PC 번호와 줄줄이 겹침) */
    const own=M.dev.code,held13=reserved13();let other=false;
    if(idp.code!==own){other=true;const p0=parseId(M.cur.next);M.cur.next=nextFree(own,p0&&p0.code===own?p0.n:1,held13)}
    else{const p1=parseId(M.cur.next);/* v55(A2): 앞 번호(A-0012)를 채워 저장하면 다음 번호가 A-0013으로 뒤로 가던 것 → 원래 다음 번호가 더 크면 그대로 */M.cur.next=nextFree(idp.code,Math.max(idp.n+1,p1&&p1.code===idp.code?p1.n:0),held13)}
    markMeta();
    
    slice50=0;$('#find50').value='';carry27(v);
    {const ty=tYear(v.title);const o=ty&&v.y1?v.y1-ty[0]:null;F.prevOff=o!=null&&Math.abs(o)<=1?o:null}
    /* v41: 띄어쓰기·기호만 다른 제목('회의 록')과 다른 서가의 같은 철도 잡음(같은 서가·글자까지 같은 제목만 잡던 문제). 같은 서가를 먼저 고름 */
    const twin29=it.title?(()=>{const nt=normT(it.title);let o=null;for(const x of I.values()){if(x===it||x.del||!x.title||x.dev==='LEDGER'||x.y1!==it.y1||x.y2!==it.y2||(x.vol||'')!==(it.vol||'')||normT(x.title)!==nt)continue;if(x.shelf===it.shelf)return x;o??=x}return o})():null;
    /* v35 끝낸 서가에 늦게 찾은 철을 넣음: 저장은 그대로, 적어 둔 실물 수와 입력 수가 어긋남을 알림(막지 않음, 교훈 74) */
    const sh35=M.shelves[it.shelf];if(sh35?.done&&!other&&!twin29){const n=hubData().list.find(g=>g.id===sh35.id)?.n||0;
      toast(`${it.id} 저장 · 서가 ${sh35.id}는 ${fmtHM(sh35.done)}에 완료한 서가입니다`+(sh35.expected!=null?` (센 실물 ${sh35.expected}철 · 입력 ${n}철)`:` (입력 ${n}철)`),'w',{label:'되돌리기',fn:()=>undoNew(it.id),more:{label:'실물 수 고치기',fn:()=>fixCount35(sh35.id)}});
      renderList();renderBox();/* v69: 저장 뒤 상자 줄의 'N철 담음'이 안 바뀌던 것 */renderTodayCnt();focusNext();return}
    const left35=other||twin29?null:labLeft35(it.id);
    if(left35){toast(`${it.id} 저장 · ${left35}`,'n',{label:'되돌리기',fn:()=>undoNew(it.id)});renderList();renderBox();/* v69: 저장 뒤 상자 줄의 'N철 담음'이 안 바뀌던 것 */renderTodayCnt();focusNext();return}
    toast(other?`${it.id} 저장 · 이 기기 기호(${own})가 아닌 번호입니다. 다음 번호는 다시 ${M.cur.next}`:twin29?`${it.id} 저장 · ${twin29.shelf===it.shelf?'이 서가':'서가 '+twin29.shelf}에 제목·연도가 같은 철(${twin29.id})이 이미 있습니다. 두 번 입력했다면 [되돌리기]`:`${it.id} 저장 · ${it.title||'(제목 없음)'}${nobox71}`,other||twin29||nobox71?'w':'',{label:'되돌리기',fn:()=>undoNew(it.id)});
    renderList();renderBox();/* v69: 저장 뒤 상자 줄의 'N철 담음'이 안 바뀌던 것 */renderTodayCnt();
    focusNext();
  }else{
    const it=I.get(F.id);if(!it)return;const idp0=F.id;
    if(it.del){/* v88: 고치는 사이 합치기로 지워진 철에 저장하면 '고쳤습니다'라고 나오지만 철은 지운 채로 남았음 → 묻고 되살림 */if(!await ask61(`${it.id}${jo131(it.id,'은','는')} 고치는 사이 다른 기기에서 지워졌습니다.\n되살리고 고친 내용을 저장할까요?`,{ok:'되살리고 저장'}))return;setF(it,'del',false,now())}
    if(idp.id!==F.id){const ex=I.get(idp.id);if(ex&&!ex.del){toast(`${idp.id}${jo131(idp.id,'은','는')} 다른 철이 씁니다`,'w');return}
      /* v56(B4): 다른 서가 초안이 쓰는 번호로 바꿀 수 있었음 */if(reserved13().has(idp.id))return fieldErr(fEl('Id'),'다른 서가의 초안에 사용 중인 번호입니다. 다른 번호를 선택하세요.');
      /* 번호 바꾸기: 새 번호로 옮기고 옛 번호는 지움 */
      const n=clone(it);n.id=idp.id;n.code=idp.code;n.n=idp.n;n.ft=Object.fromEntries(FIELDS.map(f=>[f,t]));if(ex){n.dev=ex.dev;n.at=ex.at;I.delete(idp.id);CK=null/* v134: 순서가 바뀌어 점검을 처음부터 */}I.set(n.id,n);setF(it,'del',true,t);markItem(it.id);markItem(n.id);F.id=n.id;if(lastNew===idp0)lastNew=n.id;/* v70 */
      /* v37: 다음 번호로 바꿔 쓰면 그 번호를 새 철에 또 내던 문제 */
      if(M.cur.next===n.id){M.cur.next=nextFree(n.code,n.n+1,reserved13());markMeta()}}
    const cur=I.get(F.id);let chg=false;
    {const nb71=$('#eBox71').value.trim();if(nb71!==(F.box71||'')&&!isLed(cur)){chg=setF(cur,'box',nb71===''?null:(/^\d+$/.test(nb71)?+nb71:nb71),t)||chg;if(nb71!==''&&!BADK.has(nb71)&&!M.boxes[nb71]){M.boxes[nb71]={no:/^\d+$/.test(nb71)?+nb71:nb71,t,by:M.dev.name,dev:M.dev.id};markMeta()}}}
    /* v38: 고치려고 연 뒤 손대지 않은 칸은 쓰지 않음 — 그사이 합친 다른 기기 값을 옛 화면 값으로 덮던 문제 */
    const o38=F.orig38&&(F.orig38.id===F.id||F.orig38.id===idp0)?F.orig38.v:null;
    for(const k of Object.keys(v)){if(o38&&k in o38&&same(v[k],o38[k]))continue;chg=setF(cur,k,v[k],t)||chg}if(chg)rvFixed(cur,t);markItem(cur.id);
    AccessQ.event('철 수정',cur.id);clearDraft('edit',cur.id);UNDO=null;preview32(cur.id);toast(`${cur.id} 고쳤습니다`);
    /* 12-15R10 고치려고 연 철의 값은 다음 새 철로 이어받지 않음: 바로 앞에 새로 저장한 철 값을 다시 이어받음 */
    {const p=parseId(M.cur.next);if(p&&I.get(p.id)&&!I.get(p.id).del){M.cur.next=nextFree(p.code,p.n,reserved13());markMeta()}}
    {const x=I.get(lastNew);carry27(x&&!x.del?x:{})}
    renderList();/* v71: 고치기에서 상자 번호를 바꾼 뒤 입력 줄의 [N철 담음]이 옛 수로 남던 것 */renderBox();back32();restoreNew22(cur.id+' 고쳤습니다.');focusNext()}
}
function focusNext(){if(TAB!=='input'||$('#modal.on')||document.body.classList.contains('pane32')&&$('#t-input').dataset.pane==='list')return;
 const e=(F.mode==='new'&&e9Get().line&&$('#line9'))||fEl('Title');e.focus({preventScroll:true});const r=e.getBoundingClientRect(),v=window.visualViewport,top=v?.offsetTop||0;
 if(r.top<top+85||r.bottom>top+(v?.height||innerHeight)-105)e.scrollIntoView({block:'center',behavior:'instant'})}
function undoNew(id){const it=I.get(id);if(!it)return;if(READONLY||LOCK_LOST)return toast(why131(),'w');if(F.mode==='edit')return toast('고치던 철을 저장하거나 취소한 뒤 되돌리세요','w');if(fEl('Title').value.trim()||draftTouched)return toast('다음 철 칸에 입력 중인 내용이 있어 되돌리지 않았습니다. 칸을 비우고 다시 누르세요','w'); /* v85: 제목만 보고 부서·권호에 친 내용은 말없이 지웠음 */
  if(it.shelf&&it.shelf!==curShelf()){commitShelf13(it.shelf);$('#inShelf').value=it.shelf}setF(it,'del',true);markItem(id);M.cur.next=id;markMeta();
  const vu70=volBy56.get(id);if(vu70){const t=now();for(const [k,v] of vu70.undo){const x=I.get(k);if(x){setF(x,'vol',v,t);markItem(k)}}volBy56.delete(id)}
  setForm({...it,id},'new');/* v70: 되돌린 뒤 그대로 다시 저장하면 앞 철 권호도 다시 맞춤 */if(vu70)F.volPlan=vu70.plan;F.carried={};paintCarried();renderList();renderBox();/* v69: 저장 뒤 상자 줄의 'N철 담음'이 안 바뀌던 것 */renderTodayCnt();fEl('Title').focus();toast(`${id} 입력을 되돌렸습니다. 다시 입력하세요`)}
const formSnap=()=>$$('#form input,#form select').map(x=>x.type==='checkbox'?x.checked:x.value).join('\u0001');
/* v22: 고치던 철의 바뀐 값을 묻지 않고 버리지 않게 하는 입구 */
async function openEditAsk22(id){if(F.mode==='edit'&&F.id!==id&&formSnap()!==F.snap&&!await ask61('고치던 철의 바뀐 값을 두고 다른 철을 열까요?',{ok:'다른 철 열기'}))return false;
  /* v38: '마지막 작업 위치로 복귀'를 꺼 두면 입력 중인 새 철이 말없이 사라지던 문제 */
  if(F.mode==='new'&&ux.resume===false&&(draftTouched||fEl('Title').value.trim())&&!await ask61('입력 중인 새 철을 버리고 다른 철을 열까요?',{ok:'버리고 열기'}))return false;openEdit(id);return true}
function openEdit(id){if(draftTouched&&F.mode==='new'&&ux.resume!==false)rememberDraft();pane50('write');const it=I.get(id);if(!it)return;if(it.shelf&&it.shelf!==M.cur.shelf){/* v39: 복귀를 꺼 두면 rememberDraft가 늘 실패해, [버리고 열기]를 골라도 다른 서가 철이 열리지 않았음 → 복귀가 꺼져 있으면 버리기로 이미 정한 것 */if(draftTouched&&ux.resume!==false&&rememberDraft()!==true)return toast('입력 중인 철을 먼저 저장하세요','n');if(ux.resume===false)draftTouched=false;const back=M.cur.shelf,bp71={side:pref27().side||'',level:pref27().level||''};/* v71: 다른 서가 철을 고치고 돌아오면 적어 둔 면·칸이 지워졌음(서가를 바꾸면 비우는 규칙 때문) → 돌아올 때 되살림 */commitShelf13(it.shelf);const keep=F.back32,keepP=F.backP71;setForm(it,'edit');F.back32=keep||back;F.backP71=keep?keepP:bp71}else setForm(it,'edit');F.carried={};renderList();F.snap=formSnap();F.orig38={id:F.id,v:formVals()};fEl('Title').focus();fEl('Title').select()}
async function editEsc(){if(F.snap!==undefined&&formSnap()===F.snap)return cancelEdit();
  const v=await modal(`<h3>고친 것을 저장할까요?</h3><p>${esc(F.id||'')}에서 고친 칸이 있습니다.</p>`,[{label:'계속 고치기',v:null},{label:'고친 것 버리기',v:'d',cls:'w'},{label:'저장',v:'s',cls:'p'}]/* v90: 머무는 단추 왼쪽, 실행 오른쪽 */);
  if(v==='s')saveForm();else if(v==='d')cancelEdit();else fEl('Title').focus()}
function cancelEdit(){const b=F.back32,bp71=F.backP71;clearDraft('edit',F.id);const x=I.get(lastNew);carry27(x&&!x.del?x:{});F.back32=b;F.backP71=bp71;renderList();renderBox();renderTodayCnt();/* v70 */back32();restoreNew22();focusNext()}
/* v32: 다른 서가의 철을 고치러 갔다가 저장·취소하면 원래 입력하던 서가로 돌아감 (전에는 옛 서가에 남아 다음 새 철이 그 서가로 들어감) */
function back32(){const b=F.back32,bp=F.backP71;F.back32=null;F.backP71=null;if(b&&M.shelves[b]&&b!==curShelf()){commitShelf13(b);if(bp&&(bp.side||bp.level)){const p=pref27();p.side=bp.side;p.level=bp.level;markMeta();bar27()}renderList();toast(`입력하던 서가 ${b}로 돌아왔습니다`)}}
/* v22: 다른 철을 고치러 가기 전에 적던 새 철(초안)을 고치기가 끝나면 되돌려 놓음 */
function restoreNew22(said){try{const a=Object.values(drafts()).filter(d=>d.mode==='new'&&d.shelf===curShelf()).sort((a,b)=>b.t-a.t)[0];const it=a&&I.get(a.id);if(a&&!(it&&!it.del))recoverDraft(a,said)}catch{}}
const pick=(o,ks)=>Object.fromEntries(ks.map(k=>[k,o[k]]));
function yearPlus(){if(F.mode==='edit')return toast('고치던 철을 저장하거나 취소한 뒤 쓰세요','n');if(fEl('Title').value.trim()&&!F.carried?.title&&F.via!=='vol'&&F.via!=='year')return toast('제목 칸에 입력 중인 내용이 있습니다. 저장하거나 칸을 비운 뒤 쓰세요','n');const base=lastNew&&I.get(lastNew);if(!base||base.del)return toast('바로 앞에 저장한 철이 없습니다','n');
  const dy=1,t=shiftYears114(base.title,base.y1,base.y2,dy);
  setForm({id:M.cur.next,title:t,y1:yNum(base.y1)?base.y1+dy:base.y1,y2:yNum(base.y2)?base.y2+dy:base.y2,dept:base.dept,task:base.task,ret:base.ret,form:base.form,x:base.x},'new');F.xc=true;setXVals(F.xv);
  F.carried={y1:1,y2:1,dept:1,task:1,ret:1};paintCarried();e9Snap();F.via='year';draftTouched=true;scheduleDraft13();fEl('Title').focus();fEl('Title').setSelectionRange(9999,9999);checkForm()}
function nextVol(){if(F.mode==='edit')return toast('고치던 철을 저장하거나 취소한 뒤 쓰세요','n');if(fEl('Title').value.trim()&&!F.carried?.title&&F.via!=='vol'&&F.via!=='year')return toast('제목 칸에 입력 중인 내용이 있습니다. 저장하거나 칸을 비운 뒤 쓰세요','n');const base=lastNew&&I.get(lastNew);if(!base||base.del)return toast('바로 앞에 저장한 철이 없습니다','n');
  let pv=parseVol(base.vol);const undo=[];
  /* v114: 한 묶음이 다음 서가로 이어지면 앞 서가의 권은 전체 권수가 안 바뀌어 1/2, 2/3, 3/3이 됐음 → 같은 서가에 없는 권 번호는 다른 서가에 하나만 있을 때 같은 묶음으로 봄 */
  const all114=live().filter(x=>x.id!==base.id&&normT(x.title)===normT(base.title)&&(x.y2||x.y1)===(base.y2||base.y1)&&(x.dept||'')===(base.dept||'')&&(x.task||'')===(base.task||'')),here114=all114.filter(x=>x.shelf===base.shelf),
   k114=x=>{const q=parseVol(x.vol);return pv&&q&&q.n===pv.n?q.k:0},hk114=new Set([k114(base),...here114.map(k114)]),far114=all114.filter(x=>x.shelf!==base.shelf&&k114(x)&&!hk114.has(k114(x))),
   sib=[...here114,...far114.filter(x=>far114.filter(y=>k114(y)===k114(x)).length===1)]; /* v37: 부서·단위과제·전체 권수가 다른 철은 다른 묶음 */
  let vol;
  const bv=String(base.vol||'').trim();
  /* v37: "2"·"제2권"처럼 k/n이 아닌 권호는 앞 철을 고치지 않음 (숫자만이면 다음 수) */
  if(!pv&&bv){const m=bv.match(/^(\D*)(\d+)(\D*)$/);vol=m?m[1]+(+m[2]+1)+m[3]:''}
  else if(!pv){undo.push([base.id,'1/2']);vol='2/2'}
  else if(pv.k<pv.n)vol=`${pv.k+1}/${pv.n}`;
  else{const n=pv.n+1;for(const x of [base,...sib]){const q=parseVol(x.vol);if(q&&q.n===pv.n)undo.push([x.id,`${q.k}/${n}`])}vol=`${n}/${n}`}
  setForm({id:M.cur.next,title:base.title,y1:base.y1,y2:base.y2,dept:base.dept,task:base.task,ret:base.ret,form:base.form,x:base.x,vol},'new');F.xc=true;setXVals(F.xv);
  F.carried={y1:1,y2:1,dept:1,task:1,ret:1};paintCarried();e9Snap();F.via='vol';F.volPlan=undo.length?undo:null;draftTouched=true;scheduleDraft13();/* v39: 앞 권호가 '상'·'별책'처럼 숫자가 없으면 빈 권호로 '이번 철을 로 합니다'가 나왔음 → 직접 적게 안내 */
  if(!vol){fEl('Vol').focus();return toast(`앞 철 권호(${bv})에서 다음 권을 정할 수 없습니다. 권호 칸에 직접 적으세요`,'n')}
  fEl('Title').focus();fEl('Title').setSelectionRange(9999,9999);{const pb70=undo.find(u=>u[0]===base.id);toast(pb70?`이번 철은 ${vol} · 저장하면 앞 철이 ${pb70[1]}로 바뀝니다`:`이번 철을 ${vol}로 합니다`)}}
/* v32: [같은 철 다음 권]으로 바꾼 앞 철 권호를 원래대로 (새 권을 저장하지 않고 취소할 때) */
function volUndo32(){F.volPlan=null}
async function clearForm(){
 if(F.mode==='edit'||$('#modal').classList.contains('on'))return;
 if(draftTouched||$('#fTitle').value.trim()){/* v70: 이어받은 값만 있을 때도 늘 물었음 */
 const ok=await modal('<h3>현재 입력칸을 비울까요?</h3><p>현재 초안과 이어받은 값을 비웁니다. 저장된 철은 그대로 유지됩니다.</p>',[{label:'계속 입력',v:null,cls:'p'},{label:'입력칸 비우기',v:1,cls:'w'}]);
 if(!ok){fEl('Title').focus();return}
 }
 volUndo32();clearDraft('new',fEl('Id').value);setForm({id:M.cur.next},'new');F.carried={};paintCarried();fEl('Title').focus()}
/* 서가 */
function commitShelf13(s){uxIndex=-1;s=String(s||'').trim();const prev=M.cur.shelf;if(prev!==s&&M.cur.p27){M.cur.p27.side='';M.cur.p27.level=''}M.cur.shelf=s;queueMicrotask(renderRecentT);if(prev&&prev!==s)queueMicrotask(()=>e9ShelfLeft(prev));
  {const r=M.shelves[s];if(s&&s!==prev&&r&&r.asg&&r.asg!==M.dev.name)toast(`서가 ${s}는 ${r.asg} 배정입니다. 맞게 왔는지 보세요 (입력은 됩니다)`,'w')}if(s&&(!M.shelves[s]||M.shelves[s].del)){const fresh=!M.shelves[s],lk=like139(s);/* v139: 다른 기기가 뺐지만 철이 있는 칸은 완료·실물 수를 비우지 않고 지움 표시만 풂 */if(!fresh&&[...I.values()].some(x=>!x.del&&x.shelf===s))shSet(M.shelves[s],'del',0);else M.shelves[s]=shNew(s,now(),Object.keys(M.shelves).length,M.shelves[s]);if(lk&&!M.shelves[s].parts49)M.shelves[s].parts49=lk;if(fresh){M.shelves[s].typed37=1;/* v41: 입력하다 처음 연 서가는 실물 수·완료·서명 등의 시각을 0으로(값이 없으니). 합칠 때 다른 기기가 먼저 적은 실물 수·서가 완료가 이 빈 칸에 지워지던 문제. 삭제·순서 시각만 남김 */for(const f of SHF)if(f!=='del'&&f!=='order')M.shelves[s].tf[f]=0}}
  /* v37: 번호만 치고 철도 서가 기록(실물 수·완료·배정·예외)도 없이 떠난 서가는 지움 — 잘못 친 번호(01-0l 등)가 서가 목록·남은 서가 수에 남지 않게 */
  if(prev&&prev!==s){const r=M.shelves[prev];if(r&&r.typed37&&!r.done&&(r.expected==null||r.expected==='')&&!r.asg&&!r.exception&&!r.sign&&![...I.values()].some(x=>!x.del&&x.shelf===prev)&&!Object.values(drafts()).some(d=>d&&d.shelf===prev))delete M.shelves[prev]}markMeta();$('#inShelf').value=s;if(s)clearOne50($('#inShelf'));renderList();renderShelfDone();status28();
  /* v22: 서가를 옮긴 뒤 입력칸 번호가 다른 서가 초안이 쓰는 번호면 다음 빈 번호로 (그대로 두면 저장·여러 철 등록이 막힘) */
  if(F.mode==='new'){const p=parseId(fEl('Id').value),h=reserved13();if(p&&h.has(p.id)){const q=parseId(M.cur.next);M.cur.next=nextFree(M.dev.code,q?.code===M.dev.code?q.n:1,h);fEl('Id').value=M.cur.next;markMeta()}}
  preview50(formVals())}
let choosing13=false,saving13=false,savedCount13=0;
function reserved13(){
 return new Set(Object.values(drafts()).filter(x=>x.mode==='new'&&x.shelf!==curShelf()).map(x=>parseId(x.id)?.id||x.id))
}
function scheduleDraft13(){
 clearTimeout(draftTimer13);
 draftTimer13=setTimeout(rememberDraft,180)
}
function flushDraft13(){if(draftTouched&&draftTimer13)rememberDraft()}
$('#form').addEventListener('focusout',flushDraft13);
function shelfChoice13(from,to,takeFirst){
 const d=document.createElement('dialog');
 d.className='r13dlg';d.setAttribute('aria-labelledby','moveTitle13');
 d.innerHTML='<form method="dialog"><h2 id="moveTitle13">입력하던 철이 있습니다</h2><p></p><button value="save" class="btn p">현재 서가에 저장 후 이동</button><button value="hold" class="btn">초안으로 보관 후 이동</button><button value="take" class="btn">입력 내용을 새 서가로 가져가기</button><button value="cancel" autofocus class="btn">취소</button></form>';
 d.querySelector('p').textContent='서가 '+from+' → '+to+'  ·  '+fEl('Id').value+'  '+fEl('Title').value.slice(0,55);
 d.querySelector('[value=hold]').disabled=ux.resume===false||READONLY||LOCK_LOST;
 /* v55(A7): '아직 서가 X가 맞나요?'에 [서가 바꾸기]로 답한 바로 뒤에는 이 철이 새 서가 것이므로 [가져가기]를 진한 버튼·첫 초점으로 */
 if(takeFirst){const tk=d.querySelector('[value=take]'),sv=d.querySelector('[value=save]');tk.classList.add('p');sv.classList.remove('p');tk.parentNode.insertBefore(tk,sv);tk.textContent='입력 내용을 새 서가 '+to+'로 가져가기';d.querySelector('[value=cancel]').removeAttribute('autofocus');tk.setAttribute('autofocus','')}
 document.body.append(d);
 return new Promise(res=>{d.onclose=()=>{const v=d.returnValue;d.remove();res(v)};d.showModal()})
}
/* v29 서가 번호 오타 막이: 목록에 없는 번호가 0 빠짐·줄표 빠짐만 다르면(01-1, 1-1, 0101 → 01-01) 목록 번호로 맞춤. 후보가 하나일 때만 */
/* v32: 줄표를 뺀 비교는 적은 번호에 줄표가 없을 때만(11-2가 1-12로 맞춰지던 것), 지운 서가는 후보에서 뺌 */
function shelfNear29(to){if(!to||!M||M.shelves[to])return '';const K=Object.keys(M.shelves).filter(k=>!M.shelves[k].del);if(!K.length)return '';
 const parts=v=>String(v).toUpperCase().split(/[^0-9A-Z가-힣]+/).filter(Boolean).map(x=>/^\d+$/.test(x)?String(+x):x).join('-'),flat=v=>String(v).toUpperCase().replace(/[^0-9A-Z가-힣]/g,'');
 const a=parts(to);let hit=K.filter(k=>parts(k)===a);if(hit.length!==1&&!/[^0-9A-Za-z가-힣]/.test(String(to).trim())){const f=flat(to);hit=K.filter(k=>flat(k)===f)}
 return hit.length===1?hit[0]:''}
/* v35 A2: 미리 만든 서가 목록이 없는 조사에서 1-1, 1 1, 1.1 처럼 친 번호를 조사의 번호 모양(기본 01-01)으로 맞춤.
   이미 입력한 서가 중 같은 숫자가 있으면 그 이름을 따름(적은 대로 쓰기로 정한 모양 유지) */
function shelfFmt35(to){if(!to||!M||M.rk||isLedSurvey()||Object.values(M.shelves).some(r=>!r.del&&Array.isArray(r.parts49)))return '';  /* 미리 만든 서가 목록([서가·칸]을 연 기기, 서가 만들기로 만든 칸)이 있으면 하지 않음 */
 const m=/^\s*(\d{1,3})[^0-9A-Za-z가-힣]+(\d{1,3})\s*$/.exec(to);if(!m)return '';
 const seen=shelfList().map(x=>x.id).find(id=>{const q=/^(\d+)[^0-9A-Za-z가-힣]+(\d+)$/.exec(id);return q&&+q[1]===+m[1]&&+q[2]===+m[2]});
 if(seen)return seen===to?'':seen;
 const ids=shelfList().map(x=>x.id),q0=ids.map(id=>/^(\d+)([^0-9A-Za-z가-힣]+)(\d+)$/.exec(id)).find(Boolean);
 const f=q0?{pa:q0[1].length,sep:q0[2],pc:q0[3].length}:M.rk?.fmt||{pa:2,sep:'-',pc:2},pad=(x,n)=>String(+x).padStart(Math.min(4,+n||1),'0'),sep=typeof f.sep==='string'&&!/\d/.test(f.sep)?f.sep:'-';
 const v=pad(m[1],f.pa)+sep+pad(m[2],f.pc);return v===to?'':v}
/* v32: 목록 정리에서 서가를 고칠 때도 입력 탭과 같은 기준으로 맞춤 (1-1 → 01-01). 목록에 없는 번호면 알리고 그대로 씀 */
function shelfFix32(v){v=String(v||'').trim();/* v39: 목록 정리 서랍도 shelfNear29만 써서 '9-9'가 '09-09' 모양으로 맞춰지지 않았음(K-4) → setShelf·shelfMove30과 같게 shelfFmt35도 */const near=shelfNear29(v),fix=near||shelfFmt35(v);if(fix&&fix!==v){toast(`${v} → ${fix} · `+(near?'서가 목록에 있는 번호로 맞췄습니다':'이 조사의 서가 번호 모양으로 맞췄습니다'));return fix}if(v&&M&&!M.shelves[v]&&Object.keys(M.shelves).length)toast(`${v}는 서가 목록에 없는 번호입니다`,preMade98()?'w':'n');return v}
/* v98 경고 피로: 서가 위치를 미리 만든 조사(손대지 않은 빈 서가가 있음)에서 목록 밖 번호는 잘못 친 번호일 수 있어 경고. 미리 만들지 않은 조사(대장 없는 서고)에서는 새 서가를 치는 것이 평소 일이라 보통 알림 */
function preMade98(){if(!M)return false;const has=new Set();for(const it of I.values())if(!it.del&&it.shelf)has.add(it.shelf);return Object.values(M.shelves).some(s=>!s.del&&!s.done&&!has.has(s.id)&&s.id!==curShelf())}
async function setShelf(raw,exact){
 let to=String(raw||'').trim();const from=curShelf(),field=$('#inShelf');
 {const near=exact?'':shelfNear29(to),fix=near||(exact?'':shelfFmt35(to));if(fix&&fix!==to){const typed=to;toast(`${typed} → ${fix} · `+(near?'서가 목록에 있는 번호로 맞췄습니다':'이 조사의 서가 번호 모양으로 맞췄습니다'),'',{label:'적은 대로 쓰기',fn:()=>setShelf(typed,true)});to=fix}
  else if(to&&to!==from&&M&&!M.shelves[to]&&Object.keys(M.shelves).length)toast(preMade98()?`${to}는 미리 만든 서가 목록에 없는 번호입니다. 번호를 확인하세요 (철을 저장하면 새 서가로 추가됩니다)`:`${to} 새 서가 · 철을 저장하면 서가 목록에 추가됩니다`,preMade98()?'w':'n')}
 field.value=from;
 if(choosing13||saving13)return false;
 if(to===from)return true;
 if(F.mode==='edit'){toast('고치던 철을 저장하거나 취소한 뒤 이동하세요.','n');return false}
 const pending=['Title','Vol','Note','RegNo'].some(k=>fEl(k).value.trim());  /* 12-15R14 앞 철에서 이어받은 값만 있으면 작성 중이 아님(서가를 옮길 때마다 묻지 않게) */
 if(from&&!to&&pending){toast('입력하던 철을 저장하거나 비운 뒤 서가를 비우세요','n');return false}
 if(pending)draftTouched=true;
 const id=fEl('Id').value,sid=M.sid;
 let action='empty';
 if(pending&&from){
  choosing13=true;
  try{const tf=!!(F42.wrong55&&F42.wrong55.s===from&&Date.now()-F42.wrong55.t<10*60000);action=await shelfChoice13(from,to,tf)}finally{choosing13=false}F42.wrong55=null
  if(!M||sid!==M.sid||from!==curShelf()||!['save','hold','take'].includes(action))return false;
  if(action==='save'){
   const n=savedCount13;
   await saveForm();if(n===savedCount13)return false
  }else if(action==='hold'){
   if(!rememberDraft()){toast('초안 보관에 실패해 현재 서가를 유지합니다.','w');return false}
   const p=parseId(M.cur.next);const held=reserved13();held.add(parseId(id)?.id||id);
   M.cur.next=nextFree(M.dev.code,p?.code===M.dev.code?p.n:1,held);
   setForm({id:M.cur.next},'new')
  }
 }else if(pending)action='take';
 /* v55(A1): 제목 없이 부서만 고치거나 친 글자를 지우고 서가를 옮기면, 앞 서가에 남은 빈 초안이 번호(A-0042)를 쥐고 있어 새 서가가 A-0043으로 건너뜀 → 작성 중이 아니면 그 초안을 지움 */
 if(action==='empty'&&from){clearTimeout(draftTimer13);draftTimer13=0;const d=drafts(),k=draftId('new',id,from);if(d[k]){delete d[k];putDrafts(d)}draftTouched=false}
 if(action==='take'){
  clearTimeout(draftTimer13);
  const d=drafts(),old=draftId('new',id,from),dest=draftId('new',id,to);
  if(d[dest]){toast('대상 서가에 같은 번호의 초안이 있습니다. 먼저 초안을 확인하세요.','w');return false}
  if(ux.resume!==false){
   if(!rememberDraft())return false;
   const all=drafts();if(!all[old])return false;
   all[dest]={...all[old],shelf:to};delete all[old];if(!putDrafts(all))return false
  }
 }
 commitShelf13(to);
 if(action!=='take'&&!draftTouched&&ux.resume!==false){
  const back=Object.values(drafts()).filter(x=>x.mode==='new'&&x.shelf===to&&!I.has(x.id)).sort((a,b)=>b.t-a.t)[0];
  if(back)recoverDraft(back)
 }
 if(action==='hold')toast('서가 '+from+'에 '+id+' 초안을 보관했습니다.');
 if(action==='take'&&from)toast('입력하던 철의 위치를 서가 '+to+'로 변경했습니다.');
 return true
}

/* v34 [서가 완료] 뒤 [다음 서가]: 끝낸 서가는 건너뛰고, 내게 배정된 서가 → 배정 없는 서가 순(다른 사람 배정은 건너뜀).
   지금 서가 뒤에서 먼저 찾고, 없으면 앞쪽에 남은 서가로 돌아감 */
function nextShelf34(cur){const me=M.dev.name,S=shelfList().filter(x=>!x.done&&x.id!==cur);
  const after=S.filter(x=>ncmp(x.id,cur)>0),before=S.filter(x=>ncmp(x.id,cur)<0);
  for(const pool of [after,before]){const mine=pool.find(x=>M.shelves[x.id]?.asg===me);if(mine)return mine;const free=pool.find(x=>!M.shelves[x.id]?.asg);if(free)return free}
  return null}
/* v35 끝낸 서가의 실물 철 수만 다시 적기 (서가는 끝낸 그대로) */
async function fixCount35(sid){const s=M.shelves[sid];if(!s)return;v21=null;
  const r=await modal(`<h3>서가 ${esc(sid)} 실물 철 수</h3><p class="sm">서가를 다시 보고 센 실물 철 수를 적으세요.</p><label class="fld"><span>실물 철 수</span><input id="cnt21" inputmode="numeric" autocomplete="off" value="${esc(s.expected??'')}"></label>`,[{label:'취소',v:null},{label:'적기',v:'ok',cls:'p'}]);
  if(r!=='ok')return;const v=String(v21??$('#cnt21')?.value??'').trim();v21=null;const c=+v;if(v===''||!Number.isSafeInteger(c)||c<0||c>9999)return toast('실물 철 수는 0 이상의 숫자로 적으세요','w');
  const t=now();if(s.expected!==c){invalidate(s.id);shSet(s,'expected',c,t);markMeta()}
  const n=hubData().list.find(g=>g.id===sid)?.n||0;toast(c===n?`서가 ${sid} · 실물과 입력 수가 맞습니다 (${c}철)`:`서가 ${sid} · 실물 ${c}철 · 입력 ${n}철 (${c>n?c-n+'철 덜 입력':n-c+'철 더 입력'})`,c===n?'':'w')}
/* v35 A6: 남은 임시라벨 알림. 출력한 끝 번호는 이미 조사 자료(M.labels[기호].to, 합치기에서 큰 값)에 있음 → 방금 쓴 번호와 비교.
   20·10·5·3·1장 남았을 때와 다 썼을 때 한 번씩, 다 쓴 뒤에는 10철마다 */
function labLeft35(id){const p=parseId(id);if(!p||!M?.labels)return '';const to=M.labels[p.code]?.to||0;if(!to)return '';const left=to-p.n;
 if(left<0)return (-left)%10===1?`출력한 라벨(${fmtId(p.code,to)}까지)을 넘었습니다. [임시라벨]에서 더 출력하세요`:'';
 if(left===0)return `${fmtId(p.code,to)}까지 출력한 라벨을 다 썼습니다. [임시라벨]에서 더 출력하세요`;
 return [20,10,5,3,1].includes(left)?`라벨이 ${left}장 남았습니다 (${fmtId(p.code,to)}까지 출력)`:''}
/* v35 A3: 목록 끝 서가에서 멈추지 않고 아직 없는 다음 번호 두 개를 제안 (01-02 → 다음 칸 01-03, 다음 서가 02-01) */
function newIds35(cur){if(!cur)return [];const [rk,sep,cl]=parts49(cur);if(sep==null||!/^\d+$/.test(cl))return [];
 const pad=(n,w)=>String(n).padStart(w,'0'),have=new Set(shelfList().map(x=>x.id)),out=[];
 const c=rk+sep+pad(+cl+1,cl.length);if(!have.has(c))out.push({id:c,label:'다음 칸 '+c});
 const m=/^(.*?)(\d+)$/.exec(rk);if(m){const r=m[1]+pad(+m[2]+1,m[2].length)+sep+pad(1,cl.length);if(!have.has(r))out.push({id:r,label:'다음 서가 '+r})}
 return out}
function newActs35(cur){const a=newIds35(cur).map(o=>({label:o.label,fn:()=>{setShelf(o.id).then(ok=>{if(ok)focusNext()})}}));if(!a.length)return null;const act=a[0];if(a[1])act.more=a[1];return act}
function shelfStep(d){const S=shelfList().map(x=>x.id);if(!S.length)return toast('등록한 서가가 아직 없습니다. 서가 번호를 적어 시작하세요','n');let i=S.indexOf(M.cur.shelf);if(i>=0&&(i+d<0||i+d>=S.length))return d<0?toast('첫 서가입니다'):(a=>toast(a?'마지막 서가입니다. 이어서 만들 번호를 고르세요':'마지막 서가입니다. 새 서가는 번호를 적어 시작하세요','',a))(newActs35(M.cur.shelf));i=i<0?0:Math.max(0,Math.min(S.length-1,i+d));setShelf(S[i]).then(ok=>{if(ok)focusNext()})}
let v21=null;document.addEventListener('input',e=>{if(e.target?.id==='cnt21')v21=e.target.value},true);
/* v141: 칸 이름을 눌러도 그 칸으로 갔으면 */
$('#t-input').addEventListener('click',e=>{const l=e.target.closest('.lbl>[id^=lb_]');if(l&&getSelection().isCollapsed)l.closest('.lbl').parentElement.querySelector('input:not([type=checkbox])')?.focus()});
/* v141: 이미 적힌 번호를 눌러 새로 치면 뒤에 붙었음(실물 철 수 12 → 1212, 칸 1 → 12, 서가 1 → 12) → 누르면 전체 선택 */
{let on=null;const pick=e=>e.target?.matches?.('#cnt21,#level27,#rack27,#inShelf');document.addEventListener('focusin',e=>{on=null;if(pick(e)&&e.target.value){on=e.target;on.select()}});
 document.addEventListener('mouseup',e=>{if(on&&e.target===on){e.preventDefault();on.select()}on=null})}
/* v34 라벨 확인 안내는 이 조사에서 이 기기가 처음 3철을 저장할 때까지만(다시 열어도). 따로 저장하지 않고 자료에서 셈
   (저장 직후 새로 열면 localStorage 기록이 빠질 수 있어 자료 기준으로 함) */
function exp34(){if(!M||document.body.classList.contains('experienced13'))return;let n=0;const me=M.dev?.name;
  for(const it of I.values())if(!it.del&&!isLed(it)&&it.by===me&&++n>=3){document.body.classList.add('experienced13');return}}
/* v36 C1: 서가 줄에 남은 서가 수(창고 실사 앱처럼 남은 일을 숫자로). 내 배정이 있으면 내 서가만 */
function left36(){const e=$('#left36');if(!e)return;e.style.background='';e.style.paddingBottom='';if(!M||isLedSurvey()){e.textContent='';return}const me=M.dev.name,S=shelfList();if(S.length<2){e.textContent='';return}
 const mine=S.filter(x=>M.shelves[x.id]?.asg===me),pool=mine.length?mine:S,n=pool.filter(x=>!x.done).length;
 /* v97 진도(목표 기울기·작은 영역 가설, Koo & Fishbach 2012): 아직 하나도 못 끝냈을 때는 남은 양, 절반 전에는 해낸 양(서가 2/10 끝), 절반 뒤에는 남은 양(남은 서가 3)을 보이고, 아래에 얇은 진도 막대 */
 const tot=pool.length,dn=tot-n,pct=Math.round(dn/tot*100),who=mine.length?'내 서가':'서가';
 e.textContent=n?(dn&&dn*2<tot?`${who} ${dn}/${tot} 끝`:(mine.length?`내 서가 ${n} 남음`:`남은 서가 ${n}`)):(mine.length?'내 서가 다 끝냄':'서가 다 끝냄');
 e.style.background=`linear-gradient(var(--accent),var(--accent)) left bottom/${pct}% 3px no-repeat,linear-gradient(var(--track),var(--track)) left bottom/100% 3px no-repeat`;e.style.paddingBottom='5px';
 e.title=`서가 ${tot}곳 중 ${dn}곳 끝 (${pct}%)`}
function renderShelfDone(){exp34();left36();  /* v34 라벨 확인 안내는 이 조사에서 처음 3철만(다시 열어도) */
 bar27();uxSideDraw();const s=M.shelves[M.cur.shelf];const b=$('#shDone');b.textContent=s&&s.done?`끝 ${fmtHM(s.done)} (풀기)`:'서가 완료';b.classList.toggle('p',!!(s&&s.done))}
/* v132: 실물 철 수를 묻고 맞춰 보는 창. [입력]의 [서가 완료]에만 있던 것을 [대장 점검]에서도 씀(led). 돌려주는 값: null 그만둠, {} 건너뜀, {same} 맞음, {mis} 다름 */
async function askCount132(s,led){const n=hubData().list.find(g=>g.id===s.id)?.n||0,name=led?'있다고 적은':'입력한';let v=s.expected!=null?String(s.expected):'';
  for(let round=0;;round++){v21=null;
    const r=await modal(`<h3>서가 ${esc(s.id)} ${led?'실물 철 수':'끝내기'}</h3><p class="sm">${round?'<b>다시 세어 주세요.</b> ':''}이 서가에 <b>실물로 몇 철</b> 있나요? 서가를 보고 세어 적으세요. 적은 뒤에 ${name} 철 수와 맞춰 봅니다.${led?' 여러 권으로 나뉜 철은 한 철로 셉니다.':''}</p><label class="fld"><span>실물 철 수</span><input id="cnt21" type="number" inputmode="numeric" min="0" max="9999" value="${esc(v)}" data-nodirty style="width:8em"></label><p class="xs mut">세지 않았으면 [${led?'세지 않고 넘어가기':'세지 않고 끝내기'}]. 나중에 작업 현황에서도 적을 수 있습니다.</p>`,[{label:'취소',v:null}/* v142: 그만두는 단추가 없고 [건너뛰기]가 서가를 끝내 버려, 잘못 연 사람이 서가를 완료로 만들었음 */,{label:led?'세지 않고 넘어가기':'세지 않고 끝내기',v:'skip'},{label:led?'맞춰 보기':'끝내기',v:'ok',cls:'p'}]);
    if(r==null){v21=null;return null}
    if(r!=='ok'){v21=null;return {}}
    v=String(v21??v).trim();v21=null;if(v==='')return {};const c=+v;if(!Number.isSafeInteger(c)||c<0||c>9999){toast('실물 철 수는 0 이상의 숫자로 적으세요','w');return null}
    const t=now();if(s.expected!==c){invalidate(s.id);shSet(s,'expected',c,t);markMeta()}
    if(c===n)return {same:1};
    const k=Math.abs(c-n),gap=led?(c>n?`실물이 ${k}철 많음`:`실물이 ${k}철 적음`):c>n?k+'철 덜 입력':k+'철 더 입력';
    const why=led?(c>n?'대장에 없는 철이 꽂혀 있을 수 있습니다. 찾으면 아래 ‘이 서가에 있는데 목록에 없는 철’에 넣으세요.':'서가에 없는 철을 [있음]으로 눌렀을 수 있습니다.'):'빠진 철이나 두 번 넣은 철이 있을 수 있습니다. 다시 세거나, 이대로 끝내고 나중에 확인하세요.';
    const r2=await modal(`<h3>서가 ${esc(s.id)} · 수가 다릅니다</h3><p>센 실물 <b>${c}철</b> · ${name} 철 <b>${n}철</b> (${gap})</p><p class="sm">${why}</p>`,led?[{label:'다시 세기',v:'again'},{label:'이대로 넘어가기',v:'ok'},{label:'이 서가 다시 보기',v:'back',cls:'p'}]:[{label:'다시 세기',v:'again'},{label:'이대로 끝내기',v:'ok',cls:'p'}]);
    if(r2==null||r2==='back')return null;
    if(r2==='again'){v='';continue}
    return {mis:led?`실물 ${c}철인데 있다고 적은 철은 ${n}철입니다 (${gap})`:`실물 ${c}철인데 입력은 ${n}철입니다 (${gap}). 빠진 철·두 번 넣은 철을 확인하세요`}}}
$('#shDone').onclick=async()=>{const s=M.shelves[M.cur.shelf];if(['승인','요청'].includes(s?.sign?.state))return toast('작업 현황에서 승인을 먼저 해제하세요','w');if(!s)return toast('서가를 먼저 고르세요','n');
  /* v21 서가를 끝낼 때 실물 철 수를 한 번 셈 (NAA 통제 합계): 작업 현황의 '실물 철 수'와 같은 칸. 건너뛸 수 있음 */
  /* v33 보지 않고 세기(블라인드 카운트): 입력한 철 수를 먼저 보이면 세지 않고 그 수를 적기 쉬움 → 수를 먼저 적게 하고, 적은 뒤에 맞춰 봄. 다르면 [다시 세기]·[이대로 끝내기] */
  let mis='',same33=false;if(!s.done&&!READONLY){const r=await askCount132(s);if(!r)return;mis=r.mis||'';same33=!!r.same}
  if(READONLY||LOCK_LOST)return toast(why131(),'w');/* v70 */const was70=s.done;{const t=now();shSet(s,'done',s.done?0:t,t);shSet(s,'by',M.dev.name,t)}markMeta();renderShelfDone();
  if(was70)toast(`서가 ${s.id} 완료를 풀었습니다`,'',{label:'되돌리기',fn:()=>{const t=now();shSet(s,'done',was70,t);markMeta();renderShelfDone()}});/* v70: 잘못 눌러도 알림이 없었음 */
  if(s.done){const nx=nextShelf34(s.id);toast(mis?`서가 ${s.id} 끝 · ${mis}`:same33?`서가 ${s.id} 끝 · 실물과 입력 수가 맞습니다`:`서가 ${s.id} 끝`,mis?'w':'',nx?{label:`다음 ${nx.id}`,fn:()=>{setShelf(nx.id);fEl('Title').focus()},more:ncmp(nx.id,s.id)<0?(a=>a&&{label:a.label,fn:a.fn})(newActs35(s.id))||undefined:undefined}:newActs35(s.id))}};  /* 남은 서가가 앞쪽에만 있으면 새 번호(다음 칸)도 같이 */
$('#shPick').onclick=()=>{modal(`<h3>서가 고르기</h3><p class="xs mut">칸의 작은 숫자: 입력한 철 수 · 색이 진할수록 철이 많음 · 초록 ✓: 완료한 칸 · 파랑: 지금 칸</p>${shelfList().length>12?`<div class="row pick71" style="gap:10px;align-items:center;margin:0 0 8px"><input type="search" id="pick71q" placeholder="서가 번호${shelfList().some(x=>x.asg)?' · 담당자':''}" aria-label="서가 찾기" autocomplete="off" style="flex:1;min-width:0">${shelfList().some(x=>x.asg===M.dev.name)?'<label class="sm" style="white-space:nowrap"><input type="checkbox" id="pick71m" style="width:auto"> 내 배정만</label>':''}</div>`:''}<div class="scroll" style="max-height:62vh">${rackGrid(true)}</div>`,[{label:'닫기',v:null}]);
 /* v71: 현장 모드 가로 태블릿에는 [서가 탐색](번호·담당자로 찾기, 내 배정만)이 숨겨져 있어 서가가 많으면 판에서 눈으로 찾아야 했음 → 같은 찾기를 서가 판 안에 넣음 */
 {const q=$('#pick71q'),m=$('#pick71m'),f=()=>{const t=(q?q.value:'').trim().toLowerCase(),mine=!!(m&&m.checked);/* 칸마다 자리(grid-area)가 정해져 있어, 걸러도 남은 칸이 아래쪽 제자리에 있어 안 보였음 → 거르는 동안은 자리를 풀어 위로 모음 */$$('#modalBox table.rk .cells').forEach(c=>c.classList.toggle('f71',!!t||mine));$$('#modalBox table.rk tr').forEach(tr=>{const C71=$$('[data-go]',tr);if(!C71.length)return;let any=false;C71.forEach(c=>{const r=M.shelves[c.dataset.go]||{};const ok=(!mine||r.asg===M.dev.name)&&(!t||(c.dataset.go+' '+(r.asg||'')).toLowerCase().includes(t));c.hidden=!ok;if(ok)any=true});tr.hidden=!any})};if(q)q.oninput=f;if(m)m.onchange=f}
 wireRack($('#modalBox'),true,()=>{const b=$('#modalBox .acts button');if(b)b.click();setTimeout(()=>fEl('Title').focus(),60)})};
$('#shPrevB').onclick=()=>shelfStep(-1);$('#shNextB').onclick=()=>shelfStep(1);
$('#inShelf').addEventListener('change',()=>setShelf($('#inShelf').value));
/* 상자 */
/* v63: 새 상자 번호가 늘 "가장 큰 번호+1"이라 두 기기가 따로 일하면 같은 번호(예: 5번)를 만들고, 합칠 때 한 상자로 섞였음.
   이제 새 상자 번호를 이렇게 정함: (1) 이 기기 기호에 [구역·번호 배정] 상자 범위가 있으면 그 범위 안 다음 번호,
   (2) 범위가 없고 이 조사에 기기가 둘 이상이면 기기 기호를 붙인 번호(A-001), (3) 기기가 하나면 예전처럼 숫자 */
function boxMulti63(){return new Set(Object.values(M.devs||{}).map(d=>d&&d.code).filter(Boolean)).size>1}
function nextBox63(){
 const used=new Set();for(const it of I.values()){const v=it.dev==='LEDGER'?it.pack:it.box;if(v!=null&&v!=='')used.add(String(v))}for(const k of Object.keys(M.boxes||{}))if(!planFree71(k,used))used.add(String(k));
 const z=(M.zones||{})[M.dev.code];
 if(z&&!z.del&&Number.isSafeInteger(+z.bl)&&Number.isSafeInteger(+z.bh)){let top=+z.bl-1;for(const k of used){const n=+k;if(Number.isSafeInteger(n)&&n>=+z.bl&&n<=+z.bh&&n>top)top=n}
  if(top<+z.bh)return top+1;toast(M.dev.code+' 구역의 상자 범위('+z.bl+'~'+z.bh+')를 다 썼습니다. [작업 도구] → [구역·번호 배정]에서 범위를 늘리세요','w')}
 if(boxMulti63()&&M.dev.code){const pre=M.dev.code+'-';let top=0;for(const k of used)if(k.startsWith(pre)){const n=parseInt(k.slice(pre.length),10);if(n>top)top=n}return pre+String(top+1).padStart(3,'0')}
 return maxBox()+1}
/* v71: [보존상자 자동 배정]을 [일괄 작업 되돌리기]로 되돌려도 계획으로 만든 상자 기록(M.boxes)은 남아, 빈 상자가 상자 목록에 그대로 보이고 새 상자 번호가 그 뒤로 건너뛰었음.
   계획으로만 만들어졌고(plan) 놓인 서가·옮긴 기록이 없으며 담긴 철도 없는 상자는 '안 쓰는 번호'로 봄 */
function planFree71(k,used){const b=(M.boxes||{})[k];return !!(b&&b.plan&&!b.loc&&!(b.mv&&b.mv.length)&&!used.has(String(k)))}
function maxBox(){let m=0;const u=new Set();for(const it of I.values()){const v=it.dev==='LEDGER'?it.pack:it.box;if(v!=null&&v!=='')u.add(String(v));const n=parseInt(v,10);if(n>m)m=n}for(const k of Object.keys(M.boxes)){if(planFree71(k,u))continue;const n=parseInt(k,10);if(n>m)m=n}return m}
function boxKind69(){return '보존상자'}/* v74: 대장 점검 조사에서만 '포장 상자'라 부르던 것을 '보존상자' 하나로 통일(사용자 결정) */
function renderBox(){context50();const on=M.cur.boxOn;const b=M.cur.box;
  const n=b!=null?packIn(b).length:0;
  /* v69: 어떤 상자인지 이름을 밝힘 (목록 조사 = 보존상자, 대장 점검 조사 = 포장 상자) */
  const kd=boxKind69();$('#boxSt').textContent=b!=null?`${n}철 담음`:'← 번호를 적으세요';$('#boxSt').classList.toggle('on',on);
  {const tx=$('#boxToggle').childNodes[1];if(tx&&tx.nodeType===3)tx.nodeValue=kd+' 담기 ';$('#boxNo').placeholder='번호';$('#boxNo').title=$('#boxNo').ariaLabel='지금 '+kd+' 번호';$('#boxNew').textContent='새 상자';$('#boxNew').title='새 '+kd+' 번호로 넘어가기';$('#boxToggle').title=kd+' 담기 켜기/끄기 (Alt+B)';$('.ibar').classList.toggle('boxon69',!!on)}
  const t=$('#boxToggle');t.setAttribute('aria-pressed',on);t.classList.toggle('on',on);t.querySelector('b').textContent=on?'켬':'끔';
  ['#boxSt','#boxNew','#boxNo'].forEach(q=>$(q).hidden=!on);$('#boxNo').value=b??'';}
function boxToggle(){M.cur.boxOn=!M.cur.boxOn;if(M.cur.boxOn&&M.cur.box==null){M.cur.box=nextBox63();/* v56(B3): [새 상자]와 달리 상자 기록에 안 남던 것 */M.boxes[M.cur.box]??={no:M.cur.box,t:now(),by:M.dev.name,dev:M.dev.id}}markMeta();renderBox();renderList();checkForm()}
function boxNew(){M.cur.box=nextBox63();M.cur.boxOn=true;M.boxes[M.cur.box]={no:M.cur.box,t:now(),by:M.dev.name,dev:M.dev.id};markMeta();renderBox();checkForm();toast(`새 ${boxKind69()} ${M.cur.box}`)}
$('#boxToggle').onclick=boxToggle;$('#boxNew').onclick=boxNew;
$('#boxNo').onchange=()=>{const v=$('#boxNo').value.trim();M.cur.box=v===''?null:(/^\d+$/.test(v)?+v:v);markMeta();renderBox();checkForm()};
/* 목록 */
let slice50=0,listKey50='';
function renderList(){
 const s=M.cur.shelf,key=JSON.stringify([M.sid,s]);
 if(key!==listKey50){listKey50=key;$('#find50').value='';slice50=0}
 checks();const L=ckItems(4,s??'').filter(x=>!isLed(x));
 L.sort((a,b)=>byOrd136(b,a));
  $('#listTitle').textContent=s?`서가 ${s}`:'서가를 고르세요';
  const nRet=L.filter(x=>!x.ret||x.ret==='모름').length;
  $('#listSum').textContent=`${L.length}철${nRet?` · 보존기간 안 적음 ${nRet}`:''}`;
  const query=$('#find50').value.toLowerCase().trim(),matches=query?L.filter(x=>[x.id,x.title,x.dept].some(v=>String(v||'').toLowerCase().includes(query))):L;
  const pages=Math.max(1,Math.ceil(matches.length/60));slice50=Math.min(pages-1,Math.max(0,slice50));
  const shown=matches.slice(slice50*60,slice50*60+60);
  $('#page50').textContent=matches.length?(slice50+1)+'/'+pages:'0건';
  $('#prev50').disabled=!slice50;$('#next50').disabled=slice50+1===pages;
  const bx=M.cur.boxOn||L.some(x=>x.box!=null&&x.box!=='');
  $('#listBody').innerHTML=query&&!matches.length?'<p>검색 결과가 없습니다. 검색어를 지우면 전체를 볼 수 있습니다.</p>':L.length?`<table class="t"><thead><tr><th>번호</th><th>기록물철 제목</th><th>연도</th><th>부서</th><th>보존</th>${bx?'<th>상자</th>':''}</tr></thead><tbody>${shown.map(x=>`<tr data-id="${esc(x.id)}" class="${x.id===F.id&&F.mode==='edit'?'cur':''}${x.id===freshId&&Date.now()-freshT<1500?' fresh':''}"><td><span class="idt">${esc(x.id)}</span></td><td>${esc(titleV(x))||'<span class="mut">(제목 없음)</span>'} ${flagHtml(x.id,['unok','rvq','nobox','dup','volgap','boxmix','okchg'])}</td><td class="n">${x.y1&&x.y2&&x.y1!==x.y2?esc(`${x.y1}~${x.y2}`):esc(x.y2||x.y1||'')}</td><td>${esc(x.dept)}</td><td>${esc(retL(x.ret))}</td>${bx?`<td class="n">${x.box!=null&&x.box!==''?'상자 '+esc(x.box):''}</td>`:''}</tr>`).join('')}</tbody></table>`:(curShelf()?emptyArt('이 서가에 입력한 철이 아직 없습니다',steps40(2)):emptyArt('먼저 서가 번호를 고르세요',steps40(1)));/* v39: 서가 없이 안내대로 제목만 치면 '서가를 선택하세요' 오류가 났음(L-9) */
  $$('tbody tr',$('#listBody')).forEach(r=>{
   const cell=r.cells[0],b=document.createElement('button');b.className='row50';b.type='button';b.textContent=r.dataset.id;b.setAttribute('aria-label',r.dataset.id+' 수정');cell.replaceChildren(b);
   r.onclick=async()=>{if((draftTouched||F.mode==='edit'&&formSnap()!==F.snap)&&!await ask61('입력하던 값을 두고 다른 철을 열까요?',{ok:'다른 철 열기'}))return;if(draftTouched&&draftTimer13)rememberDraft();pane50('write');openEdit(r.dataset.id)}
  });
  /* 좁은 화면: 입력 칸 위에 이 서가의 방금 저장한 3철 (목록이 아래로 밀려 안 보이므로) */
  const R=L.slice(0,3);$('#recent').innerHTML=R.length?`<h4>방금 저장 · 서가 ${esc(s)} (${L.length}철) — 누르면 고치기</h4>${R.map(x=>`<div data-id="${esc(x.id)}"><span class="idt">${esc(x.id)}</span><span class="t">${esc(titleV(x))||'(제목 없음)'}</span><span class="n">${esc(x.y1||'')}</span></div>`).join('')}`:'';
  $$('div[data-id]',$('#recent')).forEach(r=>r.onclick=()=>openEditAsk22(r.dataset.id))}
/* 12-15R8 새 입력을 빠르게: 다음 해·다음 권 버튼을 제목 바로 아래로 옮기고(휴대폰에서 엄지가 닿는 곳),
   제목이 비어 있으면 이 서가에서 최근에 쓴 제목을 4개까지 칩으로 보여 줌(누르면 제목에 넣고 끝에 커서) */
(()=>{const q=$('#quickNew'),slot=$('#quickSlot');if(q&&slot)slot.appendChild(q)})();

function renderRecentT(){const box=$('#recentT');if(!box)return;
  /* v142: 제목 첫 글자를 치면 이 줄이 사라져 아래 칸이 위로 올라가, 누르려던 칸이 아닌 칸이 눌렸음 → 자리는 남기고 안 보이게 */
  if(M&&F.mode==='new'&&!box.hidden&&fEl('Title').value.trim()){box.style.visibility='hidden';return}
  box.style.visibility='';if(!M||F.mode!=='new'||fEl('Title').value.trim()){box.hidden=true;return}
  const s=M.cur.shelf,seen=new Set(),out=[];
  for(const it of [...I.values()].filter(x=>!x.del&&x.title&&x.shelf===s).sort((a,b)=>b.at-a.at)){const k=normT(it.title);if(seen.has(k))continue;seen.add(k);out.push(it.title);if(out.length>=4)break}
  box.hidden=!out.length;box.innerHTML=out.length?'<span class="xs mut">최근 제목</span>'+out.map((t,i)=>'<button type="button" class="chip sm" title="'+esc(t)+'" data-rt="'+i+'">'+esc(t.length>18?t.slice(0,17)+'…':t)+'</button>').join(''):'';
  $$('[data-rt]',box).forEach(b=>b.onmousedown=e=>e.preventDefault());
  $$('[data-rt]',box).forEach(b=>b.onclick=()=>{const t=fEl('Title');t.value=out[+b.dataset.rt];t.dispatchEvent(new Event('input',{bubbles:true}));t.focus();t.setSelectionRange(9999,9999)})}
function renderTodayCnt(){uxSideDraw();/* v141: 저장해도 [서가 탐색]의 철 수가 그대로였음 */const t0=dayStart();const mine=[];for(const x of I.values())if(!x.del&&!x.ledOf/* v127 */&&x.dev===M.dev.id&&x.at>=t0)mine.push(x);
  /* v96: 현장 층에는 속도(시간당)를 보이지 않음. 속도 숫자는 정확도보다 빠르기를 재촉함(속도-정확도 맞바꿈). 관리 층과 일일 보고에는 그대로 */
  let rate='';if(mine.length>=10&&uiMode()!=='field'){const a=mine.reduce((t,x)=>Math.min(t,x.at),Infinity),b=mine.reduce((t,x)=>Math.max(t,x.at),0);const h=(b-a)/36e5;if(h>.2)rate=` · 시간당 ${Math.round(mine.length/h)}철`}
  $('#todayCnt').textContent=`오늘 이 기기 ${mine.length}철${rate}`}
function renderInput(){if(!M)return;bar27();pane50('write');renderRecentT();
  paintFormLabels();
  $('#inShelf').value=M.cur.shelf||'';$('#inShelf').placeholder=egShelf('예: 01-01');
  if(!M.cur.next||!parseId(M.cur.next))M.cur.next=nextFree(M.dev.code,1);
  else{const p=parseId(M.cur.next);const nf=nextFree(p.code,p.n);if(nf!==M.cur.next){M.cur.next=nf;markMeta();if(F.mode!=='edit')fEl('Id').value=nf}}
  if(F.mode!=='edit'&&!fEl('Id').value){setForm({id:M.cur.next},'new')}
  /* v70: 앱을 다시 열면 앞 철 값 이어받기와 [다음 해]·[다음 권]이 끊겼음 → 이 서가에서 마지막으로 저장한 철을 다시 잡음 */
  if(!lastNew&&F.mode==='new'&&!draftTouched&&!fEl('Title').value){const x70=I.get(M.cur.stop27?.id);if(x70&&!x70.del&&!isLed(x70)&&x70.shelf===curShelf()&&x70.dev===M.dev.id){lastNew=x70.id;carry27(x70)}}
  else if(F.mode!=='edit'&&fEl('Id').value!==M.cur.next&&!fEl('Title').value&&!fEl('Id').dataset.touched50){/* v56(A9): 손으로 친 번호는 그대로 */fEl('Id').value=M.cur.next}
  paintChips();renderBox();renderList();renderShelfDone();renderTodayCnt();checkForm();
  {const a0=document.activeElement;setTimeout(()=>{const a=document.activeElement;if(a!==a0&&a&&a!==document.body)return;if(TAB!=='input'||$('#modal.on'))return;if(!M.cur.shelf)$('#inShelf').focus({preventScroll:true});else focusNext()},30)}}
/* 입력 칸 동작 */
$('#form').addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.x!=null){t.classList.remove('carried');moreSum()}
  if(t===fEl('Title')){renderRecentT();const ty=tYear(t.value);if(ty){const y1=fEl('Y1').value.trim();let off=null;
    if(!y1)off=0;else if(F.autoY)off=F.autoOff||0;
    /* 앞 철의 ‘제목 연도 → 생산연도’ 차이(0 또는 귀속처럼 1)를 그대로 따라감: 제목 연도만 바꾸고 생산연도를 안 바꾸는 실수 막기 */
    /* 12-15R8 앞 철 제목에 연도가 없었어도(prevOff 없음) 이어받은 연도면 제목 연도를 따름: 학적부(2005) 다음 '2016 예산서'가 2005년으로 남던 문제 */
    else if(F.carried.y1&&(+y1!==ty[0]+(F.prevOff??0)||F.carried.y2&&+fEl('Y2').value.trim()!==ty[1]+(F.prevOff??0)))off=F.prevOff??0; /* v85: '2010~2012 예산서'처럼 시작 연도는 앞 철과 같고 끝 연도만 다르면 끝 연도가 앞 철 값(2010)으로 저장됐음 */
    if(off!=null){if(!F.autoY)F.autoBak70={y1:fEl('Y1').value,y2:fEl('Y2').value,c1:F.carried.y1,c2:F.carried.y2};fEl('Y1').value=ty[0]+off;fEl('Y2').value=ty[1]+off;F.carried.y1=false;F.carried.y2=false;F.autoY=true;F.autoOff=off}}
   /* v70: '2000-3호 관련철'처럼 치는 도중에만 연도로 보였던 제목 — 연도가 아니게 되면 자동으로 넣은 연도를 치기 전 값으로 되돌림 */
   else if(F.autoY&&F.autoBak70){ /* v85: 제목을 다 지워도 자동으로 넣은 연도를 되돌림 */const b=F.autoBak70;fEl('Y1').value=b.y1;fEl('Y2').value=b.y2;F.carried.y1=b.c1;F.carried.y2=b.c2;F.autoY=false;F.autoBak70=null}}
 if(t===fEl('Y1'))F.carried.y1=false,F.carried.y2=false,F.autoY=false;if(t===fEl('Y2'))F.autoY=false;if(t===fEl('Y2')){F.carried.y2=false;F.y2user=true}if(t===fEl('Dept'))F.carried.dept=false;if(t===fEl('Task'))F.carried.task=false;if(t===fEl('Ret')){F.carried.ret=false;F.ret137='';chipRow($('#retChips'),RET,()=>normRet(fEl('Ret').value)||'',v=>{fEl('Ret').value=retL(v);checkForm()},false,retL)}paintCarried();checkForm()});
/* 시작연도를 넣으면 종료연도를 같은 값으로 채움. 12-15R8: 이 철에서 종료연도를 직접 쓰지 않았으면(F.y2user) 언제나 따라감.
   전에는 시작연도를 한 글자 치는 순간 '이어받음' 표시가 꺼져, 앞 철 연도 위에 새 연도를 치면 종료연도가 앞 철 값으로 남았음
   (2010 → 2012로 고치면 '종료연도가 앞섭니다'로 막히고, 2009로 고치면 2009~2010으로 말없이 저장). 고치려고 연 범위 철(시작≠종료)은 직접 쓴 것으로 봄. 새 철로 이어받은 범위는 따라감(이어받은 1995~1997 위에 1990을 치면 1990~1997로 말없이 저장되지 않게) */
fEl('Y1').addEventListener('input',()=>{if(!F.y2user)clearOne50(fEl('Y2'));/* v141: 시작연도를 고치면 종료연도도 따라 바뀌는데 종료연도의 오류 글은 계속 남았음 */const a=yy2(fEl('Y1').value);if(/^\d{4}$/.test(a)&&!F.y2user)fEl('Y2').value=a;else if(/^(미상|\?|？|모름)$/.test(a.trim())&&!F.y2user)fEl('Y2').value='미상';else if(!a.trim()&&!F.y2user)fEl('Y2').value=''});
/* 12-15R8 앞 철에서 이어받은 칸(연도·부서·단위과제·보존기간)을 누르면 내용이 모두 선택되어, 바로 새 값을 치면 바뀜(지우는 동작이 필요 없음) */
['Y1','Y2','Dept','Task','Ret'].forEach(k=>{const e=fEl(k);let fresh=false;
  e.addEventListener('focus',()=>{if(!(e.classList.contains('carried')&&e.value))return;fresh=true;e.select();setTimeout(()=>{if(document.activeElement===e&&fresh)e.select()},0)});
  /* 마우스·손가락으로 누르면 떼는 순간 브라우저가 선택을 풀어 버리므로, 처음 한 번은 막고 다시 전체 선택 */
  e.addEventListener('mouseup',ev=>{if(fresh){ev.preventDefault();e.select()}fresh=false});
  e.addEventListener('keydown',()=>{fresh=false});e.addEventListener('blur',()=>{fresh=false})});
['Y1','Y2'].forEach(k=>fEl(k).addEventListener('blur',()=>{const v=fEl(k).value;if(parseY(v)==='미상')fEl(k).value='미상';else if(/^\d{2}$/.test(v.trim()))fEl(k).value=yy2(v)}));
fEl('Ret').addEventListener('blur',()=>{const r=normRet(fEl('Ret').value);if(r)fEl('Ret').value=retL(r)});
/* F.ret137: 기준표에서 저절로 채운 값. 고른 값이 아니므로 부서·단위과제를 바로잡으면 다시 채움 */
function retFill137(t){const cur=fEl('Ret').value.trim(),want=retL(t.ret);/* v55(A4): 작업자가 고른 보존기간을 단위과제를 고르는 순간 말없이 덮어쓰던 것 → 비었거나 앞 철에서 이어받은 값만 바꾸고, 직접 고른 값은 두고 알림 */
    if(!cur||F.carried.ret||normRet(cur)===t.ret||F.mode==='new'&&F.ret137===cur){fEl('Ret').value=F.ret137=want;if(F.carried.ret){F.carried.ret=0;paintCarried()}paintChips()}
    else toast(`보존기간은 고른 값(${cur})을 그대로 둡니다. 기준표의 이 단위과제는 ${want}입니다`,'w',{label:want+jo131(want,'으로','로')+' 바꾸기',fn:()=>{fEl('Ret').value=want;paintChips();checkForm()}})}
/* 기준표에 다른 부서 값만 여럿이면 앞 철·앞 부서의 값을 남기지 않고 비움 */
function retNone137(){const n=tNow58(fEl('Task').value),r=fEl('Ret').value.trim();if(F.mode==='new'&&r&&(F.ret137===r||F.carried.ret&&M?.codes?.tasks?.some(x=>x.name===n))){fEl('Ret').value=F.ret137='';F.carried.ret=0;paintCarried();paintChips()}}
fEl('Task').addEventListener('change',()=>{const t=taskRow135(fEl('Task').value,fEl('Dept').value);if(t?.ret)retFill137(t);else retNone137();if(!fEl('Dept').value&&t?.dept)fEl('Dept').value=t.dept;checkForm()});
/* v137: 단위과제는 두고 부서만 바꾸면 앞 부서의 보존기간이 그대로 저장됐음 → 그 부서의 기준이 기준표에 있을 때만 같은 규칙으로 */
fEl('Dept').addEventListener('change',()=>{const d=dNow58(fEl('Dept').value),t=d&&taskRow135(fEl('Task').value,d);if(t?.ret&&(!t.dept||dNow58(t.dept)===d))retFill137(t);else if(d&&!t?.ret)retNone137();checkForm()});
fEl('Id').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();const p=parseId(fEl('Id').value);if(p){fEl('Id').value=p.id;const ex=I.get(p.id);if(ex&&!ex.del&&F.mode==='new'){/* v39: 묻지 않고 열어 복귀가 꺼져 있으면 적던 새 철이 사라졌음 → 다른 입구와 같이 openEditAsk22 */openEditAsk22(p.id).then(ok=>{if(!ok){fEl('Id').focus();fEl('Id').select()}});return}}fEl('Title').focus()}});
fEl('Id').addEventListener('blur',()=>{const p=parseId(fEl('Id').value);if(p)fEl('Id').value=p.id;checkForm()});
$('#form').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.repeat&&!e.isComposing&&!e.ctrlKey&&!e.metaKey&&e.target.matches('input')&&e.target!==fEl('Id')){if(SUG.open&&SUG.idx>=0)return;e.preventDefault();saveForm()}
});
/* v70: 외장 키보드 Tab이 칩·보조 단추(최근 제목, 다음 해, 연도 모름 …)를 하나씩 거쳐 엑셀보다 느렸음 → 입력칸에서 Tab은 다음 입력칸으로. 칩·단추는 단축키·터치로 씀 */
$('#form').addEventListener('keydown',e=>{if(e.key!=='Tab'||F.mode==='edit'/* v144: 고칠 때는 상태·비고·[이 철 지우기]에도 자판으로 가야 함 */||e.altKey||e.ctrlKey||e.metaKey||!e.target.matches('input:not([type=checkbox]),select'))return;const L=$$('#form input:not([type=checkbox]):not([type=hidden]),#form select').filter(x=>x.offsetParent&&!x.disabled&&!x.readOnly);const i=L.indexOf(e.target),d=e.shiftKey?-1:1;if(i<0)return;for(let k=i+d;k>=0&&k<L.length;k+=d){const n=L[k];n.focus();if(document.activeElement===n){e.preventDefault();sugClose();if(n.select)n.select();return}}e.target.focus()});
$('#fSave').onclick=saveForm;$('#qYear').onclick=yearPlus;$('#qVol').onclick=nextVol;$('#qClear').onclick=clearForm;
$('#eCancel').onclick=editEsc;/* v70: Esc는 묻는데 이 단추는 묻지 않고 버렸음 */
$('#eDel').onclick=async()=>{const it=I.get(F.id);if(!it)return;if(READONLY||LOCK_LOST)return toast(why131(),'w');if(isLed(it))return toast('대장 철은 [대장 점검]에서 다룹니다','n');/* v70 *//* v71: 현장 모드에서도 이 기기가 오늘 넣은 철은 지울 수 있음(두 번 넣은 철을 작업자가 바로 지우지 못했음). 지운 철은 되살릴 수 있고 기록에 남음. 그 밖의 철은 지금처럼 관리 모드에서 */const own71=it.dev===M.dev.id&&it.at>=dayStart()&&!it.ok;if(M&&!own71&&!AccessQ.allow('철 지우기',()=>$('#eDel').click()))return;if(own71)AccessQ.event('철 지우기',it.id,'오늘 넣은 철');const v=await modal(`<h3>${esc(it.id)} 철을 지웁니다</h3><p>${esc(it.title)}</p><p class="sm mut">지운 철은 ${uiMode()==='field'?'관리 모드의 ':''}[목록 정리] &gt; ‘지운 철’에서 되살릴 수 있습니다. 라벨이 붙은 실물이 있으면 라벨도 떼세요.</p>`,[{label:'취소',v:null,cls:'p'},{label:'지우기',v:1,cls:'w'}]);if(!v)return;setF(it,'del',true);markItem(it.id);toast(`${it.id} 지웠습니다`,'',{label:'되살리기',fn:()=>{setF(it,'del',false);markItem(it.id);renderList()}});cancelEdit()};
document.addEventListener('keydown',e=>{if(TAB!=='input'||!M||uiBusy()||document.body.classList.contains('pane32')&&$('#t-input').dataset.pane!=='write')return;
  if(e.altKey&&e.key==='ArrowDown'){e.preventDefault();yearPlus()}
  else if(e.altKey&&(e.key==='v'||e.key==='V'||e.code==='KeyV')){e.preventDefault();nextVol()}
  else if(e.altKey&&(e.code==='KeyX')){e.preventDefault();clearForm()}
  else if(e.altKey&&(e.code==='KeyB')){e.preventDefault();boxToggle()}
  else if(e.altKey&&(e.code==='KeyN')){e.preventDefault();boxNew()}
  else if(e.key==='Escape'&&!e.defaultPrevented/* v144: 찾기 창을 닫는 Esc가 밑의 고치기까지 닫았음 */&&!SUG.open&&F.mode==='edit'){e.preventDefault();editEsc()}});


/* v40 처음 쓰는 작업자: 빈 목록 안내를 한 문장 대신 순서 3단계로. 지금 할 단계를 굵게 */
function steps40(cur){const S=['서가에 붙은 번호를 위 <b>서가</b> 칸에 적거나 고르기 <span class="nw40">('+egShelf('예: 01-01')+')</span>','철 하나를 꺼내 <b>제목</b>·생산연도 적기 (모르면 [연도 모름])','철에 붙인 라벨 번호가 화면 번호와 같은지 보고 <b>[저장하고 다음 철]</b>'];
 return '<ol class="steps40">'+S.map((t,i)=>`<li${i+1===cur?' class="on" aria-current="step"':i+1<cur?' class="done"':''}><span>${t}</span></li>`).join('')+'</ol>'}
