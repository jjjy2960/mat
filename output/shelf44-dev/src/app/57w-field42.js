/* v42 현장 입력 돕기 (5만 철 대장 없는 서고 시뮬레이션 5장·4-2장에서 고른 것)
   - 재개 카드(5장 8번): 쉬었다(15분) 돌아오거나 앱을 새로 열면 마지막 철과 다음 할 일을 한 번 크게
   - 쉬기 알림(5장 10번): 쉬지 않고(저장 간격 10분 미만) 55분 이어서 입력하면 5분 쉬기를 한 번 권함. 오늘은 끄기 가능
   - 서가 밀림 질문(5장 6번): 한 서가 철 수가 끝낸 서가 중앙값의 1.5배를 넘거나, 한 부서만 이어지던 서가에 갑자기 다른 부서가 오면 '아직 서가 ○○가 맞나요?'를 서가·사유마다 한 번
   - 외장 키보드(5장 14번): 태블릿에서 물리 키 입력이 3번 보이면 숨겨 둔 단축키 안내를 보임(이 기기에 기억)
   - 번호 자리 수(G-14): 기호별 9,000번째·9,900번째에서 '곧 다섯 자리가 됩니다' 알림
   - 저장 공간(G-19): 앱 저장 공간이 90%를 넘으면 하루 한 번 미리 알림 */
const F42={streak:0,last:0,remind:0,shown:'',drift:new Set(),keys:0,warn9:new Set(),stoDay:''};
const day42=()=>new Date().toISOString().slice(0,10);
function last42Key(){return M?'slr-last42:'+M.sid:''}
function last42(){try{return JSON.parse(localStorage.getItem(last42Key())||'null')}catch{return null}}
/* v131: 입력 도중에 뜨면 하던 철이 끊김 → 55분이 지나면 서가를 마칠 때 권하고, 서가가 길면 15분 더 기다렸다 권함 */
function rest131(t=Date.now()){if(!F42.last||t-F42.last>CFG.rest.resetMin*60000)return;/* 이미 쉬었음 */
  if(!F42.remind&&t-F42.streak>=CFG.rest.afterMin*60000&&localStorage.getItem('slr-break42-off')!==day42()){F42.remind=1;
    toast(`${Math.round((t-F42.streak)/60000)}분째 쉬지 않고 입력 중입니다. 5분 쉬면 눈 피로와 실수가 줄어듭니다`,'n',{label:'오늘은 그만 알림',keep:true,fn:()=>{try{localStorage.setItem('slr-break42-off',day42())}catch{}}})}}
function onSaved42(it){if(!M||!it)return;const t=Date.now();
  try{localStorage.setItem(last42Key(),JSON.stringify({id:it.id,s:it.shelf||'',title:it.title||'',y:it.y1||'',t}))}catch{}
  $('#resume42')?.remove();$('#lastI32')?.classList.remove('resume42');
  /* 쉬기 알림: 앞 저장과 10분 넘게 떨어지면 새로 셈 */
  if(!F42.last||t-F42.last>CFG.rest.resetMin*60000){F42.streak=t;F42.remind=0}F42.last=t;
  if(t-F42.streak>=(CFG.rest.afterMin+CFG.rest.graceMin)*60000)rest131(t);
  /* G-14: 네 자리 번호가 거의 찼을 때 */
  const p=parseId(it.id);if(p&&(p.n===9000||p.n===9900)&&!F42.warn9.has(p.code+p.n)){F42.warn9.add(p.code+p.n);
    toast(`${p.code} 기호 번호가 ${p.n.toLocaleString()}번입니다. 9,999 다음은 다섯 자리가 되어 라벨·정렬이 섞이니, 관리자에게 기호를 하나 더 받으세요`,'w',{label:'확인',keep:true,fn:()=>{}})}
  sto42()}
async function sto42(){const d=day42();if(F42.stoDay===d||!navigator.storage?.estimate)return;F42.stoDay=d;
  try{const e=await navigator.storage.estimate();if(e.quota&&e.usage/e.quota>=CFG.storageWarn)toast(`이 기기 저장 공간을 ${Math.round(e.usage/e.quota*100)}% 썼습니다. 작업 파일을 보내고 오래된 복구 지점을 지우세요`,'w')}catch{}}
/* 재개 카드: 입력 화면에 들어올 때 마지막 저장이 15분 넘게 지났거나, 앱을 연 뒤 처음이면 */
function resume42(){if(!M||TAB!=='input'||F.mode!=='new')return;const L=last42();if(!L||!L.id||F42.shown===L.t+'')return;
  const gap=Date.now()-L.t;if(F42.last&&gap<CFG.rest.resumeMin*60000)return;F42.shown=L.t+'';
  const ago=gap<3600000?Math.max(1,Math.round(gap/60000))+'분 전':gap<86400000?Math.round(gap/3600000)+'시간 전':Math.round(gap/86400000)+'일 전';
  /* 태블릿처럼 '직전 저장' 줄이 보이는 화면: 같은 내용을 카드로 또 넣으면 겹치고, 제목 칸으로 화면이 내려가 카드가 위로 잘렸음 → 그 줄을 강조하고 지난 시간만 덧붙임 */
  const li=$('#lastI32');if(li&&!li.hidden&&li.offsetParent&&li.textContent.includes(L.id)){li.classList.add('resume42');li.dataset.r42=ago+' · 이어서 다음(오른쪽) 철';return}/* 이 줄은 저장 때마다 내용이 다시 그려져 안에 넣은 글이 지워짐 → 속성+::after로 표시 */
  const el=document.createElement('div');el.id='resume42';el.setAttribute('role','status');
  el.innerHTML=`<div><b>이어서 하기</b> <span class="xs">${esc(ago)}</span><br>마지막: 서가 <b>${esc(L.s||'-')}</b> · ${esc(L.id)} 「${esc(L.title||'제목 없음')}」${L.y?' '+esc(L.y):''}<br><span class="xs">다음은 그 철의 오른쪽(다음) 철입니다. 서가가 다르면 서가부터 바꾸세요</span></div><button type="button" class="btn s">닫기</button>`;
  el.querySelector('button').onclick=()=>{el.remove();fEl('Title').focus()};
  const at=$('#recent');if(at?.parentNode)at.parentNode.insertBefore(el,at);else $('#form')?.prepend(el)}
new MutationObserver(()=>{if(document.body.dataset.tab==='input')setTimeout(resume42,0)}).observe(document.body,{attributes:true,attributeFilter:['data-tab']});
/* 서가 밀림 질문 */
async function drift42(v){const s=curShelf();if(!M||!s)return true;
  const cnt=new Map(),mine=[];for(const it of I.values()){if(it.del||!it.shelf||it.dev==='LEDGER')continue;cnt.set(it.shelf,(cnt.get(it.shelf)||0)+1);if(it.shelf===s)mine.push(it)}
  const why=[];const c=(cnt.get(s)||0)+1;
  const done=Object.values(M.shelves).filter(x=>!x.del&&x.done&&x.id!==s).map(x=>cnt.get(x.id)||0).filter(n=>n>=5).sort((a,b)=>a-b);
  if(done.length>=3){const md=done[done.length>>1];if(c>Math.ceil(md*1.5)&&!F42.drift.has(M.sid+s+'n')){why.push(`이 서가에 벌써 ${c}철입니다. 완료한 서가는 보통 ${md}철이었습니다`);F42.drift.add(M.sid+s+'n')}}
  const d=(v.dept||'').trim();if(d&&mine.length>=8&&!F42.drift.has(M.sid+s+'d'+d)){const R=mine.sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,8);const d0=R[0].dept;
    if(d0&&R.every(x=>x.dept===d0)&&d!==d0&&!mine.some(x=>x.dept===d)){why.push(`앞의 철은 모두 '${d0}'이었는데 이 철은 '${d}'입니다`);F42.drift.add(M.sid+s+'d'+d)}}
  if(!why.length)return true;
  const ok=await ask61(`아직 서가 ${s}가 맞나요?\n${why.join('\n')}\n다음 서가로 넘어갔다면 서가부터 바꾸세요. 맞으면 그대로 저장합니다`,{ok:'맞습니다 · 저장',no:'서가 바꾸기'});
  if(!ok){F42.wrong55={s,t:Date.now()};const b=$('#inShelf');b?.focus();b?.select?.()}return ok}
/* 외장 키보드 */
(()=>{const on=()=>{document.documentElement.classList.add('hwkb42')};try{if(localStorage.getItem('slr-hwkb42')==='1')on()}catch{}
  const coarse=matchMedia('(pointer:coarse)');
  document.addEventListener('keydown',e=>{if(!coarse.matches||!e.isTrusted||e.isComposing||e.keyCode===229||e.key==='Unidentified'||document.documentElement.classList.contains('hwkb42'))return;
    if(!(e.key.length===1||['Tab','ArrowDown','ArrowUp','F1','Escape'].includes(e.key)||e.ctrlKey||e.altKey))return;
    if(++F42.keys>=3){on();try{localStorage.setItem('slr-hwkb42','1')}catch{}toast('외장 키보드를 찾았습니다. 단축키 안내를 보입니다 · 전체 목록은 F1')}},true)})();
/* v42 5장 4번: 기호별 건너뛴 임시번호(1부터 가장 큰 번호 사이에 한 번도 쓰지 않은 번호). 지운 철 번호는 쓴 것으로 셈.
   실물 라벨을 붙이고 입력을 빠뜨렸거나 번호를 잘못 친 곳을 찾는 단서. 일일보고 '확인이 필요한 철'에 나옴 */
function skip42(){const by=new Map();for(const it of I.values()){if(it.dev==='LEDGER')continue;const p=parseId(it.id);if(!p)continue;let g=by.get(p.code);if(!g)by.set(p.code,g={max:0,has:new Set()});g.has.add(p.n);if(p.n>g.max)g.max=p.n}
  const out=[];let n=0;for(const [c,g] of [...by].sort((a,b)=>ncmp(a[0],b[0]))){const miss=[];for(let i=1;i<g.max;i++)if(!g.has.has(i))miss.push(i);if(!miss.length)continue;n+=miss.length;out.push(c+': '+miss.slice(0,15).map(i=>fmtId(c,i)).join(', ')+(miss.length>15?` 외 ${miss.length-15}개`:''))}
  return n?n+'개 ('+out.join(' / ')+')':0}
