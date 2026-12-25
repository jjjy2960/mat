/* ---------------- 공통 화면 도구 ---------------- */
/* v32 W1: 확인 창(dialog 맨 위 층)이 떠 있으면 알림이 창 뒤에 가려졌음 → 그동안은 맨 위 층 알림 상자(#toastTop, popover)에 냄 */
function toastBox32(){const main=$('#toast');let top=$('#toastTop');
  if(!top&&main){top=document.createElement('div');top.id='toastTop';top.setAttribute('popover','manual');top.setAttribute('aria-live','polite');document.body.appendChild(top)}let modalOpen=false;try{modalOpen=!!document.querySelector('dialog:modal')}catch{}
  if(!top||!top.showPopover)return main;
  const hide=()=>{try{if(top.matches(':popover-open'))top.hidePopover()}catch{}};
  if(!modalOpen){[...top.children].forEach(x=>main.appendChild(x));hide();if(top.parentElement!==document.body)document.body.appendChild(top);return main}
  /* 창 밖 요소는 창이 떠 있는 동안 눌리지 않으므로(inert) 지금 창 안으로 옮겨 띄움 */
  const dl=[...document.querySelectorAll('dialog:modal')].pop();hide();if(top.parentElement!==dl){dl.appendChild(top);
    /* v37: 창이 닫히거나 지워지면(ask61·opWait는 remove) 알림 상자를 body로 돌려놓음 */
    const back=()=>{if(top.parentElement===dl){[...top.children].forEach(x=>main.appendChild(x));hide();document.body.appendChild(top)}};dl.addEventListener('close',back,{once:true});
    const mo=new MutationObserver(()=>{if(!dl.isConnected||!dl.open){mo.disconnect();if(!top.isConnected||top.parentElement===dl){[...top.children].forEach(x=>main.appendChild(x));/* v141: 진행 창처럼 지워지는 창 위에 뜬 '저장했습니다'가 닫힌 상자에 남아 안 보였음 */hide();document.body.appendChild(top)}}});mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})}
  [...main.children].forEach(x=>top.appendChild(x));try{top.showPopover()}catch{}return top}
/* v131: '99-01(으)로'·'A-0003는'처럼 읽기 어색하던 조사를 끝소리에 맞춤. 숫자·영문은 읽는 소리로(1 일, 3 삼, L 엘) */
function jo131(w,a,b){const c=String(w).trim().replace(/[)\]’”'"]+$/,'').slice(-1).toUpperCase(),u=c.charCodeAt(0);
  const n=u>=0xAC00&&u<=0xD7A3?(u-0xAC00)%28:'178LR'.includes(c)&&c?8:'036MN'.includes(c)&&c?1:0;return n&&!(n===8&&b==='로')?a:b}
/* v131: '작업 상태를 확인하세요'는 무엇을 하라는지 알 수 없었음 → 막힌 까닭을 한곳에서 말함 */
function why131(){return !M?'조사를 먼저 시작하거나 불러오세요':busyImport?'파일을 합치는 중입니다. 끝난 뒤 다시 누르세요':LOCK_LOST?'다른 창에서 이 조사를 쓰고 있어 이 창은 멈췄습니다':READONLY?'보기 전용으로 열려 있어 바꿀 수 없습니다':batch?'다른 일괄 작업이 끝난 뒤 다시 누르세요':'그사이 자료가 바뀌었습니다. 다시 확인하고 누르세요'}
function toast(msg,kind,act){const box=toastBox32();
  /* v98 경고 피로: 'n'은 머무는 시간·지우는 순서는 경고('w')와 같고 색만 보통 알림. 평소 작업 안내·앞 조건 안내는 'n', 자료가 틀어지거나 잃을 수 있을 때만 'w' */
  const note98=kind==='n';if(note98)kind='w';
  /* v91: 입력 화면에서 [되돌리기] 알림이 떠 있는데 안내 알림이 오면 두 상자가 겹쳐 오른쪽 철 목록을 가렸음 → 안내는 떠 있는 알림 안의 둘째 줄로 (상자는 하나) */
  if(!act&&kind!=='w'&&TAB==='input'&&document.documentElement.dataset.screen!=='pc'){/* PC 넓은 화면은 지금처럼 두 개까지(t_v34) */const u=[...box.querySelectorAll('.ts.act:not(.keep)')].pop();if(u){let n=u.querySelector('.note91');if(!n){n=document.createElement('small');n.className='note91';(u.querySelector('span')||u).appendChild(n)}n.textContent=msg;return}}const d=document.createElement('div');d.className='ts'+(kind==='w'&&!note98?' w':'')+(note98?' n98':'');
  const sp=document.createElement('span');sp.textContent=saveWord131(msg);if(/^\S+-\d+ 저장( ·|$)/.test(msg))d.msg131=msg;/* v131 */d.appendChild(sp);
  /* v55(A3): 쉬기 알림·번호 자리 수 알림(keep)이 바로 뒤 저장 알림(되돌리기)에 지워져 보이지 않던 것 → keep 알림은 다른 알림이 지우지 않고, 개수에도 세지 않음 */
  if(act){if(act.keep)d.classList.add('keep');else{if(TAB==='input')$$('.ts:not(.act):not(.w):not(.n98):not(.keep)',box).forEach(x=>x.remove());$$('.ts.act:not(.keep)',box).forEach(x=>x.remove())}d.classList.add('act');const b=document.createElement('button');b.textContent=act.label;b.onclick=()=>{if(UNDO&&UNDO.el===d)UNDO=null;act.fn();d.remove()};d.appendChild(b);if(act.label==='되돌리기'){UNDO={fn:act.fn,at:now(),el:d,sid:M?.sid,tab:TAB};if(TAB==='input')b.title='Ctrl+Z'}
    if(act.more){const b2=document.createElement('button');b2.textContent=act.more.label;b2.onclick=()=>{act.more.fn();d.remove()};d.appendChild(b2)}}  /* v35 알림 버튼 둘(예: 되돌리기 + 실물 수 고치기) */
  if(!act)$$('.ts:not(.act):not(.keep)',box).forEach(x=>x.remove());box.appendChild(d);const max34=document.body.classList.contains('pane32')&&!document.body.classList.contains('one32')&&TAB==='input'?1:2;{const nk=()=>[...box.children].filter(x=>!x.classList.contains('keep'));while(nk().length>max34)nk()[0].remove()}  /* v34 휴대폰·태블릿 세로 입력: 알림은 한 번에 하나 */{/* v36 B3: 글자 수만큼 머묾(한 글자 0.15초, 2.6~8초), 손가락·마우스를 대거나 버튼에 초점이 있으면 멈춤 */
   const base=act?5000:(kind==='w'?5000:2600),len=(msg||'').length+(act?act.label.length+(act.more?.label.length||0):0);let left=Math.min(8000,Math.max(base,1500+len*150)),t0=0,tm=0,held=false;
   const kill=()=>{d.remove();if(box.id==='toastTop'&&!box.children.length)try{box.hidePopover()}catch{}};
   const run=()=>{if(held)return;t0=Date.now();clearTimeout(tm);tm=setTimeout(kill,left)},hold=()=>{if(held)return;held=true;clearTimeout(tm);left=Math.max(1500,left-(Date.now()-t0))},free=()=>{if(!held)return;held=false;run()};
   d.addEventListener('pointerenter',hold);d.addEventListener('pointerdown',hold);d.addEventListener('pointerleave',free);d.addEventListener('pointercancel',free);d.addEventListener('focusin',hold);d.addEventListener('focusout',free);run()}}
function validate35(){
 const field=$('#result34'),kind=field?.value,a=$('#actual34'),m=$('#note34'),warning=$('#warn35');
 if(!field||!warning)return true;
 const dest=warning.dataset.dest;
 let target,message;
 if(kind==='다른 서가'&&(!a.value.trim()||a.value.trim()===dest||/[<>~～,→]/.test(a.value)||a.value.trim().length>80)){
 target=a;message='배치 위치('+dest+')와 다른 서가를 한 곳만 입력하세요.'
 }else if(kind==='권수 불일치'&&!/[0-9０-９]/.test(m.value)){target=m;message='메모에 실제 확인한 권수를 숫자로 적어 주세요. 예시 2권'}
 for(const el of [a,m])el.setAttribute('aria-invalid',String(el===target));
 warning.textContent=message||'';
 if(target){target.focus();return false}return true
}
/* v146: 두 번 누르는 버릇이 있으면 첫 누름으로 창이 닫히거나 화면이 바뀐 뒤, 둘째 누름이 그 자리에 새로 온 다른 단추·줄을 눌렀음
   (예: [지우기] 창을 닫자마자 뒤 목록의 다른 철이 열림). 0.4초 안, 같은 자리인데 눌리는 것이 달라졌으면 둘째 누름을 버림 */
{let last=null,drop=false;const hit=el=>el.closest?.('button,a,input,select,textarea,summary,label,tr,[role=button]');
 addEventListener('pointerdown',e=>{const el=hit(e.target),row=el&&(el.closest('tr,li')||el.parentElement?.parentElement),k=el?(el.id||el.tagName+el.textContent.trim()+'|'+(row?.textContent||'')):'';/* v147: 줄마다 같은 이름 단추가 있는 목록에서 다음 줄이 올라오면 그 줄까지 눌렸음(맞춰 보기 [같은 철]이 두 짝을 합침) → 줄 내용도 견줌 */
  drop=!!last&&!!el&&el!==last.el&&k!==last.k&&e.timeStamp-last.t<400&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<12;
  last={el,k,t:e.timeStamp,x:e.clientX,y:e.clientY}},true);
 addEventListener('click',e=>{if(drop&&e.isTrusted&&e.detail){e.preventDefault();e.stopImmediatePropagation()}},true)
 /* v147: Enter도 같음. 창이 막 열리거나 닫힌 뒤 0.4초 안의 둘째 Enter(누르고 있을 때의 되풀이도)를 버림. 전에는 [서가 완료] 창을 읽기 전에 끝나거나, 끝낸 것이 도로 풀렸음. 칸을 넘기는 빠른 Enter는 창 수가 그대로라 막지 않음 */
 let kt=-1e9,kn=0;addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;const n=document.querySelectorAll('dialog[open],#gs.on').length;
  if(n!==kn&&(e.repeat||e.timeStamp-kt<400)){e.preventDefault();e.stopImmediatePropagation();return}kt=e.timeStamp;kn=n},true)}
/* 12-15R6 창이 떠 있는지 한 곳에서: 키보드 처리기들이 이것만 씀.
   #modal, 맨 위 층 <dialog>(확인 창·도면 창 전체 화면·작업 중 창), 전체 찾기, 옆 서랍. 도면 탭 안에 붙은 도면(show)은 창이 아님 */
function uiBusy(){if(document.querySelector('#modal.on,#gs.on,#drawer.on'))return true;try{return !!document.querySelector('dialog:modal')}catch{return !!document.querySelector('dialog[open]:not(.embed44)')}}
/* v144: 창을 단추로 닫으면 빈칸에 테두리만 돌아오고 커서가 없어, 다시 누르기 전까지 글자가 들어가지 않았음 → 커서 자리를 다시 정함 */
const pos144=el=>el?.matches?.('input,textarea')?[el.selectionStart,el.selectionEnd]:null;
function caret144(el,p){if(!p||document.activeElement!==el)return;try{el.setSelectionRange(...p)}catch{/* 숫자 칸 등은 커서 자리를 정할 수 없음 */}}
/* v144: 창에서 [확인]을 눌렀을 때 틀린 값이면 창을 닫지 않고 칸 밑에 까닭을 적음. bad()는 틀린 까닭(없으면 '') */
function okIf144(inp,bad){const b=$('#modalBox .acts button.p');b?.addEventListener('click',e=>{const t=bad();let m=$('#modalBox .bad144');if(!t){m?.remove();return}
 e.stopImmediatePropagation();if(!m){m=document.createElement('p');m.className='bad144 sm';m.setAttribute('role','alert');m.style.color='var(--warn)';inp.closest('label').after(m)}m.textContent=t;inp.setAttribute('aria-invalid','true');inp.focus()},true)}
function modal(html,buttons){const prior=document.activeElement,at144=pos144(prior);return new Promise(res=>{const m=$('#modal'),b=$('#modalBox');
  b.innerHTML=html+`<div class="acts">${buttons.map((x,i)=>`<button class="btn ${x.cls||''}" data-i="${i}">${esc(x.label)}</button>`).join('')}</div>`;
  m.setAttribute('aria-label',b.querySelector('h3,h2')?.textContent||'작업 확인');m.classList.add('on');if(m.showModal&&!m.open)try{m.showModal()}catch{}b.scrollTop=0;let dirty=false,asking=false;b.oninput=e=>{const t=e.target;if(t.matches?.('textarea,input:not([type=search]):not([type=checkbox]):not([type=radio]):not([data-nodirty])'))dirty=true};
  /* 12-15R23: 적던 내용이 있으면 Esc·뒤로 가기로 바로 닫지 않고 한 번 묻습니다 */
  const leave=async()=>{if(asking)return;if(dirty&&buttons.some(x=>x.v!=null&&x.v!==false)){asking=true;const ok=await ask61('적은 내용을 버리고 닫을까요?',{ok:'버리고 닫기',danger:true});asking=false;if(!ok)return}done(null)};
  m.oncancel=e=>{e.preventDefault();leave()};
 const local=!!b.querySelector('#audit37,#note34,#memo34,.events34,#ends34');
 const done=v=>{if(v&&b.querySelector('#warn35')&&!validate35())return;
 m.classList.remove('on');if(m.open)try{m.close()}catch{}if(prior?.isConnected){prior.focus({preventScroll:true});caret144(prior,at144)}document.removeEventListener('keydown',kd,true);res(v)};
  const kd=e=>{
 if(!m.classList.contains('on')||e.target?.closest?.('dialog.ask61'))return;
 if(e.key==='Escape'&&!e.isComposing){e.preventDefault();leave();return}
 if(e.key==='Tab'){
 const a=Array.from(b.querySelectorAll('button,input,textarea,select,summary,a[href],[tabindex]')).filter(x=>x.tabIndex>=0&&!x.disabled&&x.getClientRects().length);
 const i=a.indexOf(document.activeElement);
 if(a.length&&(i<0||(e.shiftKey?i===0:i===a.length-1))){e.preventDefault();a[e.shiftKey?a.length-1:0].focus()}
 }
};document.addEventListener('keydown',kd,true);
  $$('.acts button',b).forEach(x=>x.onclick=()=>done(buttons[+x.dataset.i].v));
  /* Enter = 확인(실행하는 버튼). 진한 버튼이 ‘취소’면 그 옆의 실행 버튼으로. Esc = 취소 */
  const ei=modalEnterIdx(buttons),eb=ei>=0?$(`.acts button[data-i="${ei}"]`,b):null;
  {if(eb){eb.insertAdjacentHTML('beforeend',' <kbd>Enter</kbd>');eb.classList.add('enter')}const c=buttons.findIndex(x=>x.v===null);if(c>=0&&c!==ei)$(`.acts button[data-i="${c}"]`,b).insertAdjacentHTML('beforeend',' <kbd>Esc</kbd>')}
  b.onkeydown=e=>{if(e.target.matches('input[type=search]')&&e.key==='Enter'){e.preventDefault();return}/* v140: 검색칸에서 Enter를 누르면 [통합]·[복원]이 실행됐음 */if((local&&e.target.matches('select'))||e.key!=='Enter'||e.isComposing||e.defaultPrevented||!eb||!e.target.matches('input:not([type=checkbox]):not([type=radio]),select'))return;e.preventDefault();
    /* v39: Enter 버튼이 '취소'(위험한 'w' 버튼이 있는 창)일 때 eb.click()은 done(null)을 바로 불러, 글 칸에 적은 내용이 확인 없이 사라졌음 → leave()로 보내 적은 것이 있으면 '버리고 닫을까요'를 묻게 함. 실행 버튼이 Enter인 보통 확인 창은 그대로 */
    const ev=buttons[ei]?.v;if(ev===null||ev===false)leave();else eb.click()};
  const head=local&&$('h3',b);if(head)head.tabIndex=-1;
 const f=head||$('input,select,textarea',b)||eb||$('.acts button',b);setTimeout(()=>{const ae=document.activeElement;if(f&&m.classList.contains('on')&&b.contains(f)&&(!b.contains(ae)||(f===eb&&ae!==eb&&ae?.tagName==='BUTTON')))f.focus({preventScroll:!!head})},30)})}
/* v140: 값이 틀리면 창이 닫혀 적은 것이 모두 사라졌음 → 창 안에서 알리고 열어 둠. i=실행 단추 차례, check()=틀린 까닭(없으면 '') */
function holdIf140(i,check){const b=$(`#modalBox .acts [data-i="${i}"]`),real=b.onclick;b.onclick=e=>{const m=check();if(!m)return real.call(b,e);
 let p=$('#hold140');if(!p){p=document.createElement('p');p.id='hold140';p.className='warn58';p.setAttribute('role','alert');b.closest('.acts').before(p)}p.textContent=m;p.scrollIntoView({block:'center'})/* 아래에 붙은 단추 줄에 가리지 않게 */}}
/* 12-15R5 확인 창: 브라우저 confirm() 대신. 자기 <dialog>를 맨 위에 띄우므로 #modal이나 도면 창 위에서도 보임.
   ask61(문구, {ok:'실행 버튼 이름', no:'취소 이름', danger:참이면 빨간 버튼·처음 초점은 취소, title}) → Promise<참/거짓>
   문구는 글자로 넣음(HTML 아님). 첫 줄은 제목, 나머지 줄은 본문. */
function ask61(text,o={}){return new Promise(res=>{
 const prior=document.activeElement,at144=pos144(prior),lines=String(text).split('\n').map(x=>x.trim()).filter(Boolean),d=document.createElement('dialog');
 const head=o.title||lines.shift()||'확인';d.className='ask61';d.setAttribute('aria-labelledby','h61');d.setAttribute('role','alertdialog');
 d.innerHTML='<h3 id="h61">'+esc(head)+'</h3>'+lines.map(l=>'<p>'+esc(l)+'</p>').join('')+'<div class="acts"><button type="button" class="btn" data-v="0">'+esc(o.no||'취소')+' <kbd>Esc</kbd></button><button type="button" class="btn '+(o.danger?'w':'p')+'" data-v="1">'+esc(o.ok||'계속')+'</button></div>';
 let v=false;d.querySelectorAll('button').forEach(b=>b.onclick=()=>{v=b.dataset.v==='1';d.close()});
 d.addEventListener('keydown',e=>{e.stopPropagation();if(e.repeat&&e.key==='Enter')e.preventDefault()/* v137: 길게 누른 Enter가 묻는 창까지 눌렀음 */});
 d.onclose=()=>{d.remove();try{if(prior?.isConnected){prior.focus({preventScroll:true});caret144(prior,at144)}}catch{}res(v)};
 document.body.append(d);d.showModal();d.querySelector(o.danger?'[data-v="0"]':'[data-v="1"]').focus()})}
function modalEnterIdx(B){const safe=B.findIndex(x=>x.v===null);if(safe>=0&&B.some(x=>/(^| )w( |$)/.test(x.cls||'')))return safe;const pi=B.findIndex(x=>/(^| )p( |$)/.test(x.cls||''));const cancel=x=>x.v===null||x.v===false;
  if(pi>=0&&!cancel(B[pi]))return pi;const a=B.findIndex(x=>!cancel(x));return a>=0?a:(pi>=0?pi:0)}
function download(blob,name){if(typeof expLog19==='function')expLog19(name,blob&&blob.size);if(DESK)return deskSave(blob,name);const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},120000)}
function pickFiles(accept,multiple){return new Promise(res=>{const f=$('#filePick');f.value='';f.accept=accept;f.multiple=!!multiple;f.onchange=()=>res([...f.files]);f.oncancel=()=>res([]);f.click()})}

const readBuf=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsArrayBuffer(f)});

