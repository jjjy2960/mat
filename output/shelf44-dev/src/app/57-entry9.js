/* ---------------- 12-15R10 새 대장 입력 간편화 ----------------
   근거: reports/Shelf44 새 대장 입력 간편화.md
   1 철마다 입력 시간·이어받은 값 고침·경고 수 기록(이 기기 localStorage, 작업 파일에는 넣지 않음) + 서가를 옮기면 요약
   2 고치려고 연 철의 값은 다음 새 철로 이어받지 않음(23-input saveForm 편집 분기)
   3 이상한 값은 저장을 막지 않고 노란 표시(권호, 같은 제목의 다른 보존기간)
   4 칸마다 [유지] 핀(다음 철에도 이 값)
   5 한 번 누르기 표시: 연도 모름·연도 추정·표지 훼손·표지와 내용 다름·임의 제목
   6 연도 범위 × 권 여러 철 한 번에(미리보기 → 등록 → 라벨 출력)
   7 이름 붙인 입력 묶음
   8 같은 제목 철의 단위과제·보존기간 제안(채우지 않음)
   9 한 줄 입력(예: 2016 예산서 행정실 5년 1/2)
   10 서가 검토 표(확인할 철 먼저) */
const e9Sec=ms=>ms<10000?(ms/1000).toFixed(1):String(Math.round(ms/1000));
var E9K=()=>uxKey()?uxKey()+':e9':'';
function e9Get(){const k=E9K();if(!k)return {};try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){return {}}}
function e9Put(f){const k=E9K();if(!k)return;const o=e9Get();f(o);try{localStorage.setItem(k,JSON.stringify(o))}catch(e){quiet(e)}}
var E9_MARKS=[['y?','연도 모름'],['연도 추정','연도 추정'],['표지 훼손','표지 훼손'],['표지와 내용 다름','표지·내용 다름'],['임의 제목','제목 임의 부여']];
var e9Key=t=>normT(String(t||'').replace(/(1[5-9]|20)\d{2}(\s*[-~]\s*(1[5-9]|20)?\d{2})?\s*(학?년도?)?/g,' '));
var e9Note=()=>String(fEl('Note').value||'').split(/\s*,\s*/).filter(Boolean);

/* 입력 묶음은 조사를 바꿔도 쓰도록 이 기기 전체에 하나(조사·기기 열쇠 없이) */
function e9TplGet(){try{return JSON.parse(localStorage.getItem('slr-e9-tpl')||'[]')||[]}catch(e){return []}}
function e9TplPut(f){const a=f(e9TplGet());try{localStorage.setItem('slr-e9-tpl',JSON.stringify(a))}catch(e){quiet(e)}}
/* ---- 1 기록 ---- */
function e9Snap(){F.cs={};for(const k of ['y1','y2','dept','task','ret'])if(F.carried[k])F.cs[k]=k==='ret'?(normRet(fEl('Ret').value)||''):fEl(({y1:'Y1',y2:'Y2',dept:'Dept',task:'Task'})[k]).value.trim()}
function e9Log(id,v){if(!M)return;const now9=Date.now();
  const ck=F.cs?Object.keys(F.cs).filter(k=>String(F.cs[k]??'')!==String(v[k]??'')):[];
  const e={i:id,s:curShelf(),t:now9,d:F.t0?now9-F.t0:null,c:ck.length,ck,w:F.w9||0,via:F.via||'form'};
  e9Put(o=>{o.log=(o.log||[]).concat(e).slice(-3000)})}
function e9Stats(shelf,since=0){let L=(e9Get().log||[]).filter(x=>x.s===shelf&&x.t>=since&&I.get(x.i)&&!I.get(x.i).del);
  /* v53: 저장 → 되돌리기 → 다시 저장하면 같은 번호가 기록에 두 번 남아 '이 기기 입력 2철'로 셌음 → 번호마다 마지막 기록만 */
  {const last53=new Map();for(const x of L)last53.set(x.i,x);L=[...last53.values()]}
  const ds=L.map(x=>x.d).filter(d=>d!=null&&d>0&&d<600000).sort((a,b)=>a-b);
  const med=ds.length?ds[Math.floor(ds.length/2)]:null;
  const span=L.length>1?(L[L.length-1].t-L[0].t)/36e5:0;
  return {n:L.length,med,rate:span>.05?Math.round(L.length/span):null,chg:L.reduce((a,x)=>a+x.c,0),warn:L.filter(x=>x.w).length,via:L.reduce((a,x)=>(a[x.via]=(a[x.via]||0)+1,a),{})}}
function e9ShelfLeft(prev){if(!M||!prev||TAB!=='input')return;const o=e9Get(),since=(o.sum||{})[prev]||0,st=e9Stats(prev,since);if(st.n<3)return;
  e9Put(x=>{x.sum=Object.assign(x.sum||{},{[prev]:Date.now()})});
  const fl=e9Rows(prev).filter(r=>r.w.length).length;
  /* v96: 현장 층에서는 '철당 N초'를 빼고 확인할 철만 알림. v97: 서가를 마친 것은 잘한 일이라 경고색(w)을 쓰지 않음(같은 경고가 반복되면 경고 피로). 확인할 철은 [검토 표] 단추로 */
  const fd96=uiMode()==='field';toast(`서가 ${prev} 마침 · ${st.n}철${st.med&&!fd96?' · 철당 '+e9Sec(st.med)+'초':''}${fl?' · 확인할 철 '+fl:''}`,'',{label:'검토 표',fn:()=>e9Review(prev)})}

/* ---- 3 노란 표시(저장은 막지 않음) ---- */
var E9R=null,E9Rv=-1;
function e9RetIdx(){if(E9Rv===ver&&E9R)return E9R;const m=new Map();
  for(const x of I.values()){if(x.del||!x.title||!x.ret||x.ret==='모름')continue;const k=e9Key(x.title);if(!k)continue;let a=m.get(k);if(!a)m.set(k,a=[]);a.push(x)}
  E9R=m;E9Rv=ver;return m}
function e9Same(title,id){const k=e9Key(title);return k?(e9RetIdx().get(k)||[]).filter(x=>x.id!==id):[]}
var e9Top=(arr,f)=>{const c=new Map();for(const x of arr){const v=x[f];if(v)c.set(v,(c.get(v)||0)+1)}let b=null,n=0;for(const [v,k] of c)if(k>n){b=v;n=k}return b?{v:b,n,all:arr.length}:null};
function e9VolBad(vol){if(!vol)return '';const m=/^(\d+)\/(\d+)$/.exec(vol);if(!m)return `권호 ‘${vol}’는 1/3처럼 쓰세요`;if(+m[1]<1||+m[2]<1)return `권호 ${vol}: 0은 쓸 수 없습니다. 1부터 쓰세요 (예: 1/3)`;/* v39: 0이 든 권호에도 '앞 숫자가 큽니다'라고 했음 */if(+m[1]>+m[2])return `권호 ${vol}: 앞 숫자가 전체 권수보다 큽니다`;return ''}
function e9Soft(v,id){const w=[];const vb=e9VolBad(v.vol);if(vb)w.push(vb);
  if(v.title&&v.ret&&v.ret!=='모름'){const t=e9Top(e9Same(v.title,id),'ret');if(t&&t.n>=2&&t.v!==v.ret)w.push(`같은 제목 철 ${t.n}건은 보존기간 ${retL(t.v)}입니다`)}
  return w}
/* 서가 검토 표의 한 줄: w=확인할 것(노랑), i=표시해 둔 것 */
function e9Rows(shelf){const L=live().filter(x=>x.shelf===shelf&&!isLed(x));const tix=new Map();
  for(const x of L){const k=JSON.stringify([normT(x.title||''),x.y2||x.y1]);tix.set(k,(tix.get(k)||0)+1)}
  return L.map(x=>{const w=[],i=[];
    if(!x.title||x.title==='?')w.push('제목 없음');if(!x.ret||x.ret==='모름')w.push('보존기간 없음');
    if(!x.dept)w.push('부서 없음');
    const ty=tYear(x.title);if(tyOff(ty,x.y1,x.y2,0))w.push('제목 연도와 생산연도 다름');
    if(yNum(x.y1)&&yNum(x.y2)&&x.y1>x.y2)w.push('종료연도가 앞');
    if(!x.vol&&x.title&&(tix.get(JSON.stringify([normT(x.title),x.y2||x.y1]))||0)>1)w.push('같은 제목·연도 겹침');
    w.push(...e9Soft(x,x.id));
    const n=String(x.note||'');if(x.y1==='미상')i.push('연도 모름');for(const [k,l] of E9_MARKS.slice(1))if(n.includes(k))i.push(l);
    return {x,w,i}})}

/* ---- 4 [유지] 핀 · 5 한 번 표시 · 8 제안 · 7 묶음 칩 : 입력칸 주변 그리기 ---- */
var E9_PIN=[['y1','lb_y1'],['dept','lb_dept'],['task','lb_task'],['ret','lb_ret']];
function e9Pins(){if(!M)return;const box=$('#pins9');if(!box)return;const pins=(pref27().pins||fields27);box.hidden=F.mode!=='new';
  if(!box.dataset.on){box.dataset.on='1';box.innerHTML='<span class="xs mut">다음 철에도 유지</span>'+E9_PIN.map(([k,lb])=>`<button type="button" class="chip sm" data-pin9="${k}" aria-pressed="true">${esc($('#'+lb).textContent.replace(/^생산/,'').replace(/\s*\(.*$/,''))}</button>`).join('');
    $$('[data-pin9]',box).forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const k=b.dataset.pin9,p=M.cur.p27||(M.cur.p27={});const cur=(p.pins||fields27).slice();const on=cur.includes(k);p.pins=on?cur.filter(x=>x!==k):cur.concat(k);markMeta();bar27();e9Pins();toast(on?`다음 철부터 ‘${b.textContent}’ 칸을 비웁니다`:`다음 철에도 ‘${b.textContent}’ 값을 이어받습니다`)}})}
  $$('[data-pin9]',box).forEach(b=>{const on=pins.includes(b.dataset.pin9);b.setAttribute('aria-pressed',String(on));b.title=on?'다음 철에도 이 값을 이어받음 (누르면 끔)':'다음 철에는 비움 (누르면 이어받기)'})}
function e9MarksPaint(){const box=$('#mk9');if(!box)return;box.hidden=!M;const n=e9Note();
  $$('[data-mk9]',box).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mk9==='y?'?parseY(fEl('Y1').value)==='미상':n.includes(b.dataset.mk9))))}
function e9Mark(k){if(k==='y?'){const on=parseY(fEl('Y1').value)==='미상';fEl('Y1').value=on?'':'미상';fEl('Y2').value=on?'':'';F.y2user=false;fEl('Y1').dispatchEvent(new Event('input',{bubbles:true}));if(on)fEl('Y1').focus()}
  else{const n=e9Note();const i=n.indexOf(k);if(i>=0)n.splice(i,1);else n.push(k);fEl('Note').value=n.join(', ');fEl('Note').dispatchEvent(new Event('input',{bubbles:true}))}
  e9MarksPaint()}
var e9SugT=0;
function e9Sug(){clearTimeout(e9SugT);e9SugT=setTimeout(()=>{const box=$('#sug9');if(!box||!M)return;const t=fEl('Title').value.trim();
  if(F.mode!=='new'||t.length<2){box.hidden=true;return}
  const same=e9Same(t,F.id),task=e9Top(same.filter(x=>x.task),'task'),ret=e9Top(same,'ret');
  const curT=fEl('Task').value.trim(),curR=normRet(fEl('Ret').value)||'';
  const dT=task&&task.v!==curT,dR=ret&&ret.v!==curR;
  if(!same.length||!(dT||dR)){box.hidden=true;return}
  box.hidden=false;box.innerHTML=`<span>같은 제목 철 ${same.length}건:</span> ${[task?`단위과제 <b>${esc(task.v)}</b>`:'',ret?`보존 <b>${esc(retL(ret.v))}</b>`:''].filter(Boolean).join(' · ')} <button type="button" class="btn s" id="sug9ok">이 값으로</button>`;
  $('#sug9ok').onmousedown=e=>e.preventDefault();
  $('#sug9ok').onclick=()=>{if(task){fEl('Task').value=task.v;F.carried.task=false}if(ret){fEl('Ret').value=retL(ret.v);F.carried.ret=false}
    ['Task','Ret'].forEach(k=>fEl(k).dispatchEvent(new Event('input',{bubbles:true})));paintChips();box.hidden=true;fEl('Title').focus()}},120)}
function e9TplChips(){const box=$('#tpl9');if(!box)return;const T=e9TplGet();
  box.hidden=!M||F.mode!=='new'||!T.length||!!fEl('Title').value.trim();if(box.hidden){box.innerHTML='';return}
  box.innerHTML='<span class="xs mut">입력 묶음</span>'+T.slice(0,6).map((t,i)=>`<button type="button" class="chip sm" data-tp9="${i}">${esc(t.name)}</button>`).join('');
  $$('[data-tp9]',box).forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>e9TplApply(T[+b.dataset.tp9])})}
function e9After(){if(!M)return;e9Pins();e9MarksPaint();e9TplChips();e9Sug();$('#more9')&&($('#more9').hidden=F.mode!=='new');
  $('#line9box')&&($('#line9box').hidden=!(e9Get().line&&F.mode==='new'));$('#line9t')?.setAttribute('aria-pressed',String(!!e9Get().line))}

/* ---- 7 입력 묶음 ---- */
function e9TplApply(t){if(!t)return;
  if(t.title&&!fEl('Title').value.trim())fEl('Title').value=t.title;
  for(const [k,el] of [['dept','Dept'],['task','Task']])if(t[k]){fEl(el).value=t[k];F.carried[k]=false}
  if(t.ret){fEl('Ret').value=retL(t.ret);F.carried.ret=false}if(t.form)F.form=t.form;
  F.via='tpl';paintChips();paintCarried();['Title','Dept','Task','Ret'].forEach(k=>fEl(k).dispatchEvent(new Event('input',{bubbles:true})));
  fEl('Title').focus();fEl('Title').setSelectionRange(9999,9999);toast(`입력 묶음 ‘${t.name}’을 넣었습니다`)}
/* v39: 첫 네 자리 연도만 빼 '2015-16 학년도 …'가 '-16 학년도 …'로 저장됐음 → 맨 앞 연도(범위·학년도 포함)만 뺌 (tYear와 같은 규칙) */
function e9StripY(t){return String(t||'').replace(/^\s*[‘'"(\[]?(1[5-9]|20)\d{2}(\s*년?\s*[-~～]\s*((1[5-9]|20)?\d{2}))?\s*(학?년도?)?[\s.·,)\]]*/,'').trim()}
async function e9Tpl(){if(!M)return;const T=e9TplGet();const v=formVals();
  const p=modal(`<h3>입력 묶음</h3><p class="sm">자주 쓰는 부서·단위과제·보존기간(과 제목)을 이름으로 저장해 두고 한 번에 넣습니다. 이 기기에 저장되며 다른 조사에서도 쓸 수 있습니다.</p>
   <div id="tp9l">${T.length?T.map((t,i)=>`<div class="row" style="gap:6px;margin:4px 0"><button type="button" class="btn s p" data-tpa="${i}">${esc(t.name)}</button><span class="sm mut">${esc([t.title,t.dept,t.task,retL(t.ret)].filter(Boolean).join(' · '))}</span><button type="button" class="btn s" data-tpd="${i}" aria-label="${esc(t.name)} 지우기">지우기</button></div>`).join(''):'<p class="sm mut">아직 없습니다.</p>'}</div>
   <hr><p class="sm">지금 입력칸 값으로 새 묶음: <b>${esc([v.dept,v.task,retL(v.ret)].filter(Boolean).join(' · ')||'값 없음')}</b></p>
   <label class="fld">이름<input id="tp9n" maxlength="20" placeholder="예: 행정실 예산"></label><label><input type="checkbox" id="tp9t" style="width:auto"> 제목(연도 뺀 것)도 넣기${v.title?': '+esc(e9StripY(v.title)):''}</label>
   <p class="xs warnmsg" id="tp9m" role="status"></p>`,
   [{label:'닫기',v:null},{label:'새 묶음 저장',v:'save',cls:'p'}]);
  /* v39: 이름·값이 없으면 창이 먼저 닫힌 뒤에야 알려 적은 것이 사라졌음 → 창 안에서 알리고 그대로 둠 (joinFiles30과 같은 방식) */
  {const btn=$('#modalBox .acts [data-i="1"]');if(btn){const real=btn.onclick;btn.onclick=e=>{const say=t=>{$('#tp9m').textContent=t};
    if(!($('#tp9n')?.value||'').trim()){$('#tp9n')?.focus();return say('묶음 이름을 적으세요')}
    if(!v.dept&&!v.task&&!v.ret)return say('부서·단위과제·보존기간 중 하나는 있어야 합니다. 창을 닫고 입력칸을 먼저 채우세요');
    if(real)real.call(btn,e)}}}
  $$('#modalBox [data-tpa]').forEach(b=>b.onclick=()=>{const t=T[+b.dataset.tpa];$('#modalBox .acts button').click();setTimeout(()=>e9TplApply(t),0)});
  $$('#modalBox [data-tpd]').forEach(b=>b.onclick=()=>{const old=T[+b.dataset.tpd],nm=old.name;e9TplPut(a=>a.filter(x=>x.name!==nm));b.closest('.row').remove();e9TplChips();
    toast(`입력 묶음 ‘${nm}’을 지웠습니다`,'',{label:'되돌리기',fn:()=>{e9TplPut(a=>[old,...a.filter(x=>x.name!==nm)].slice(0,20));e9TplChips()}})/* v39: 확인·되돌리기 없이 지웠음 */});
  const r=await p;if(r!=='save')return;
  const name=($('#tp9n')?.value||'').trim().slice(0,20);if(!name)return toast('묶음 이름을 적으세요','w');
  if(!v.dept&&!v.task&&!v.ret)return toast('부서·단위과제·보존기간 중 하나는 있어야 합니다','w');
  const t={name,dept:v.dept,task:v.task,ret:v.ret,form:v.form,title:$('#tp9t')?.checked?e9StripY(v.title):''};
  e9TplPut(a=>[t,...a.filter(x=>x.name!==name)].slice(0,20));e9TplChips();toast(`입력 묶음 ‘${name}’ 저장`)}

/* ---- 9 한 줄 입력 ---- */
function e9Names(){const d=new Set(M.codes.depts||[]),t=new Set((M.codes.tasks||[]).map(x=>x.name));for(const x of I.values()){if(x.del)continue;if(x.dept)d.add(x.dept);if(x.task)t.add(x.task)}return {d,t}}
function e9Parse(s){const out={toks:[]};const N=e9Names();const words=String(s||'').trim().split(/\s+/).filter(Boolean);
  /* v71: 제목 안에 든 낱말(‘총무과 업무계획 2019’의 총무과, ‘5년 계획 수립’의 5년)까지 칸으로 가져가며 제목에서 빼 버렸음.
     → 제목에서 빼는 것은 줄 끝에 이어 붙인 낱말만. 보존기간·권호는 줄 끝 낱말에서만 읽고, 연도·부서·단위과제는 제목 안에 있어도 칸에 채움(제목은 그대로) */
  const RET=/^(영구|준영구|(1|3|5|10|30)\s*년)$/,VOL=/^\d+\/\d+$/,YR=/^((?:1[5-9]|20)\d{2})(?:\s*[-~]\s*((?:1[5-9]|20)?\d{2}))?(년도?|학년도)?$/;
  /* v85: 두 자리 끝은 앞 연도보다 크거나 같을 때만 범위(1999-00은 2000). '회의록 2015-03'의 03은 월이라 연도로 보지 않음 */
  const yr85=w=>{const m=YR.exec(w);if(!m)return null;const a=+m[1];if(!m[2])return [a,a];let b=+m[2];if(m[2].length===2){b=Math.floor(a/100)*100+b;if(b<a){if((a+1)%100===+m[2])b+=100;else return null}}return [a,b>=a?b:a]};
  const kind=w=>RET.test(w)?'ret':VOL.test(w)?'vol':yr85(w)?'y':N.d.has(w)?'dept':N.t.has(w)?'task':'';
  let cut=words.length;{const seen=new Set();while(cut>0){const k=kind(words[cut-1]);if(!k||seen.has(k))break;seen.add(k);cut--}}
  if(cut===0&&words.length&&kind(words[0])==='y')cut=1;  /* 낱말이 모두 칸 값이면 맨 앞 연도는 제목으로도 둠(예전과 같음) */
  /* 줄 끝 낱말을 먼저 읽고(‘예산 2019 2020 5년’의 연도는 2020), 없는 칸만 제목 안 낱말로 채움 */
  [...words.keys()].sort((a,b)=>(a>=cut?0:1)-(b>=cut?0:1)||a-b).forEach(i=>{const w=words[i];let m;const tail=i>=cut;
    if(tail&&!out.ret&&(m=RET.exec(w))){out.ret=normRet(m[1].replace(/\s/g,''));out.toks.push(['보존',retL(out.ret)]);return}
    if(tail&&!out.vol&&VOL.test(w)){out.vol=w;out.toks.push(['권호',w]);return}
    if(!out.y1&&(m=yr85(w))){const a=m[0];out.y1=a;out.y2=m[1];out.toks.push(['연도',a+(out.y2!==a?'~'+out.y2:'')]);return}
    if(!out.dept&&N.d.has(w)){out.dept=w;out.toks.push(['부서',w]);return}
    if(!out.task&&N.t.has(w)){out.task=w;out.toks.push(['단위과제',w]);return}});
  out.title=words.slice(0,cut).join(' ');return out}
function e9LinePaint(){const p=e9Parse($('#line9').value);const box=$('#line9p');
  box.innerHTML=(p.title?`<span class="chip sm on">제목 ${esc(p.title)}</span>`:'')+p.toks.map(([k,v])=>`<span class="chip sm on">${esc(k)} ${esc(v)}</span>`).join('')+(p.title||p.toks.length?'<span class="xs mut">Enter로 저장 · 빠진 칸은 앞 철 값</span>':'');return p}
async function e9LineSave(){const p=e9Parse($('#line9').value);if(!p.title&&!p.toks.length)return;
  fEl('Title').value=p.title;
  if(p.y1){fEl('Y1').value=p.y1;fEl('Y2').value=p.y2;F.carried.y1=F.carried.y2=false;F.autoY=false;F.y2user=p.y2!==p.y1}
  if(p.vol)fEl('Vol').value=p.vol;if(p.dept){fEl('Dept').value=p.dept;F.carried.dept=false}if(p.task){fEl('Task').value=p.task;F.carried.task=false}
  if(p.ret){fEl('Ret').value=retL(p.ret);F.carried.ret=false}
  F.via='line';paintChips();paintCarried();checkForm();const before=fEl('Id').value;await saveForm();
  if(fEl('Id').value!==before){$('#line9').value='';e9LinePaint();$('#line9').focus()}}
function e9LineToggle(){const on=!e9Get().line;e9Put(o=>{o.line=on});e9After();if(on){$('#line9').focus()}else fEl('Title').focus()}

/* ---- 6 연도 범위 × 권 ---- */
async function e9Batch(){if(!M||READONLY||LOCK_LOST||F.mode!=='new')return toast('새 입력 상태에서 사용하세요','w');
  if(!AccessQ.allow('입력'))return;
  const v=formVals(),s=curShelf(),id0=parseId(fEl('Id').value);
  if(!s||!id0)return toast('서가와 임시번호를 확인하세요','w');if(!v.title)return toast('제목을 먼저 적으세요 (연도가 있으면 해마다 바꿔 넣습니다)','w');
  if(!v.ret)return toast('보존기간을 먼저 고르세요','w');if(v.regNo)return toast('등록번호는 철마다 따로 넣으세요. 공통 등록번호 칸을 비워 주세요','w');
  if(M.ledger&&id0.code==='L')return toast('대장 기호 L은 사용할 수 없습니다','w');
  /* v38: '2015-16'·'2015~16'처럼 끝 해를 두 자리로 쓴 제목은 두 해를 함께 옮김 ('2016-16' 같은 거꾸로 된 범위 방지) */
  /* v39: '2015-03 회의록'(연도-월)도 범위로 읽어 해마다 월이 밀렸음 → 끝 두 자리가 바로 다음 해일 때만 범위, 날짜(2015-03-02)는 제외 */
  const sr38=(m=>m&&+m[4]===(+m[2]+1)%100&&!/^\s*[-./]\d/.test(v.title.slice(m[0].length))?m:null)(/^(\s*[‘'"(\[]?)((?:1[5-9]|20)\d{2})(\s*년?\s*[-~～]\s*)(\d{2})(?!\d)/.exec(v.title||''));
  const short38=y=>{const d=y-(+sr38[2]);return sr38[1]+y+sr38[3]+String((+sr38[4]+d+100)%100).padStart(2,'0')+v.title.slice(sr38[0].length)};
  const ty=sr38?[+sr38[2],+sr38[2]]:tYear(v.title),y0=yNum(v.y1)?v.y1:(ty?ty[0]:''/* v71: 연도가 비었거나 ‘미상’이면 올해를 채워 넣었음 → 비워 두고, 비운 채 등록하면 연도 없이(입력 칸 값 그대로) 권만 만듦 */);
  const keepY2=yNum(v.y2)&&yNum(v.y1)&&yNum(v.y2)>yNum(v.y1);
  /* 12-15R23: [묶음 등록]을 합침 — 첫 권 번호(예: 3/5부터)와, 한 해만 고르면 입력 칸의 연도 범위(예: 2015~2019)를 그대로 씀 */
  const rows=(a,b,n,s0=1)=>{const out=[];if(a===null&&b===null){if(!(n>=1&&n<=50&&Number.isInteger(n)&&Number.isInteger(s0)&&s0>=1&&s0<=n))return null;for(let k=s0;k<=n;k++)out.push({title:v.title,y1:v.y1,y2:v.y2,vol:n>1?k+'/'+n:''});return out.map((r,j)=>Object.assign(r,{id:fmtId(id0.code,id0.n+j)}))}if(!(Number.isInteger(a)&&Number.isInteger(b)&&a<=b&&b-a<=60&&n>=1&&n<=50&&Number.isInteger(s0)&&s0>=1&&s0<=n&&yOk(a)&&yOk(b)))return null;
    for(let y=a;y<=b;y++)for(let k=s0;k<=n;k++){const keep=a===b&&keepY2&&yNum(v.y1)===y;/* v31: 입력 칸 연도 범위를 그대로 쓰면 제목도 그대로(2015~2019 → 2015~2015 방지) */const t=sr38&&!keep?short38(y):ty&&!keep?v.title.replace(String(ty[0]),'\u0001').replace(ty[1]!==ty[0]?String(ty[1]):'\u0000',String(y+ty[1]-ty[0])/* v70: 2014~2015가 2014~2014로 됐음 → 간격 유지 */).replace('\u0001',String(y)):v.title;
      out.push({title:t,y1:keep?v.y1:y,y2:keep?v.y2:y,vol:n>1?k+'/'+n:''})}
    if(out.length>500)return null;return out.map((r,j)=>Object.assign(r,{id:fmtId(id0.code,id0.n+j)}))};
  const p=modal(`<h3>여러 철 한 번에</h3><p class="sm">${esc(s)} · ${esc(v.dept||'부서 없음')} · ${esc(retL(v.ret))} · ${esc(id0.id)}부터. ${sr38?`제목의 두 해(${esc(sr38[2]+sr38[3].trim()+sr38[4])})를 함께 해마다 바꿔 넣습니다.`:ty?'제목의 연도를 해마다 바꿔 넣습니다.':'제목은 그대로 두고 연도만 바꿉니다.'}</p>
   <div class="row" style="gap:8px;flex-wrap:wrap"><label class="fld">첫 해<input id="b9a" inputmode="numeric" maxlength="4" value="${y0}"></label><label class="fld">끝 해<input id="b9b" inputmode="numeric" maxlength="4" value="${y0}"></label><label class="fld">해마다 권 수<input id="b9n" inputmode="numeric" maxlength="2" value="1"></label><label class="fld">첫 권<input id="b9s" inputmode="numeric" maxlength="2" value="1"></label></div><p class="sm mut">같은 제목 여러 권은 첫 해=끝 해로 두고 권 수만 바꾸세요. 일부만 있으면 첫 권을 바꿉니다(예: 5권 중 3권부터).</p>
   <div id="b9p" class="scroll" style="max-height:38vh;margin-top:8px"></div>`,[{label:'취소',v:null},{label:'등록',v:1,cls:'p'}]);
  const val=()=>{const A=$('#b9a').value.trim(),B=$('#b9b').value.trim();if(!A&&!B)return rows(null,null,+$('#b9n').value,+($('#b9s').value||1));return rows(+yy2(A||B),+yy2(B||A),+$('#b9n').value,+($('#b9s').value||1))};
  /* v39: 연도가 제목 뒤에 있으면('예산서 2015년') 해마다 바뀌지 않는데 알리지 않았음 → 미리보기에 경고 */
  const yIn39=!ty&&/^\d{4}$/.test(String(y0))&&new RegExp('(^|\\D)'+y0+'(?!\\d)').test(v.title);
  const paint=()=>{const R=val();$('#b9p').innerHTML=(R&&yIn39&&R.some(r=>String(r.y1)!==String(y0))?`<p class="inline-warn">제목의 ${y0}은 해마다 바뀌지 않고 그대로 남습니다. 제목의 연도를 맨 앞으로 옮기거나 빼세요.</p>`:'')+(!R?'<p class="inline-warn">연도(첫 해 ≤ 끝 해, 60년 안)와 권 수(1~50), 첫 권(권 수 이하)을 확인하세요. 한 번에 500철까지입니다.</p>':`<p class="sm"><b>${R.length}철</b>을 만듭니다 (${R[0].id} ~ ${R[R.length-1].id})${!$('#b9a').value.trim()&&!$('#b9b').value.trim()?` · <b class="warnmsg">${yNum(v.y1)?'연도는 입력 칸 값 그대로':'연도 없음 — 생산연도는 '+(v.y1?esc(String(v.y1)):'빈칸')+'으로 들어갑니다'}</b>`:''}</p><table class="t"><thead><tr><th>번호</th><th>제목</th><th>연도</th><th>권호</th></tr></thead><tbody>${R.slice(0,60).map(r=>`<tr><td>${esc(r.id)}</td><td>${esc(r.title)}</td><td>${esc(String(r.y1??""))}</td><td>${esc(r.vol)}</td></tr>`).join('')}${R.length>60?`<tr><td colspan="4">… ${R.length-60}철 더</td></tr>`:''}</tbody></table>`)};
  ['b9a','b9b','b9n','b9s'].forEach(i=>$('#'+i).addEventListener('input',paint));paint();
  if(!await p)return;const R=val();if(!R)return toast('연도와 권 수를 확인하세요','w');
  const held=reserved13(),dup=R.find(r=>I.get(r.id)&&!I.get(r.id).del||held.has(r.id));if(dup)return toast(dup.id+(I.get(dup.id)?.del?' 번호는 지운 철이 쓰던 번호입니다':held.has(dup.id)?' 번호는 다른 서가 초안이 쓰고 있습니다':' 번호가 이미 있습니다')+'. 시작 번호를 바꾸세요','w');
  if(R.some(r=>r.id&&parseId(r.id)?.n>9999999))return toast('번호 범위를 넘습니다','w');
  if(!await zoneOK(id0,s,M.cur.boxOn?M.cur.box:null,R.length))return;
  clearDraft('new',id0.id);const t=now(),group=rid();
  for(const r of R){const a=blankItem(r.id);Object.assign(a,clone(v),{title:r.title,y1:r.y1,y2:r.y2,vol:r.vol,shelf:s,batch:group,place27:place27()});if(M.cur.boxOn)a.box=M.cur.box;
    const ex=I.get(r.id);if(ex&&ex.del){for(const f of FIELDS)setF(ex,f,clone(a[f]??null),t);ex.pos=t;ex.batch=group}else{for(const f of FIELDS)if(a[f]!=null)a.ft[f]=t;a.log=[];I.set(r.id,a)}markItem(r.id)}
  {const T0=Date.now();e9Put(o=>{o.log=(o.log||[]).concat(R.map(r=>({i:r.id,s,t:T0,d:null,c:0,ck:[],w:0,via:'batch'}))).slice(-3000)})}
  const rv=new Map(R.map(r=>[r.id,I.get(r.id).revision?.id])); /* v37: 지운 철의 이력을 남기고, 묶음 취소는 이력 유무가 아니라 그 뒤 고쳤는지로 판단 */
  const last=parseId(R[R.length-1].id);{/* v70: 앞 번호부터 묶음 등록하면 다음 번호가 뒤로 갔음 */const p70=parseId(M.cur.next);M.cur.next=nextFree(M.dev.code,Math.max(last.code===M.dev.code?last.n+1:1,p70&&p70.code===M.dev.code?p70.n:1),reserved13())}/* v56(B4) */markMeta();lastNew=R[R.length-1].id;
  carry27(Object.assign({},v,{y1:R[R.length-1].y1,y2:R[R.length-1].y2}));renderList();renderBox();renderTodayCnt();await flush();if(saveErr)return toast(saveErr,'w');
  const ids=R.map(r=>r.id);
  const undo=async()=>{if(!ids.every(k=>I.get(k)?.batch===group&&!I.get(k).del&&I.get(k).revision?.id===rv.get(k)))return toast('고친 철이 있어 묶음 전체를 취소할 수 없습니다','w');
    for(const k of ids){setF(I.get(k),'del',true);markItem(k)}M.cur.next=ids[0];markMeta();renderAll();await flush();toast(`${ids.length}철 묶음을 취소했습니다`)};
  toast(`${ids.length}철 등록 · 실물과 번호를 맞춰 보세요`,'',{label:'묶음 취소',fn:undo});
  const r=await modal(`<h3>${ids.length}철을 등록했습니다</h3><p>${esc(ids[0])} ~ ${esc(ids[ids.length-1])}. 철에 붙일 임시라벨을 지금 출력할까요?</p><p class="xs mut">잘못 만들었으면 [묶음 취소]로 한꺼번에 지울 수 있습니다.</p>`,[{label:'나중에',v:null},{label:'묶음 취소',v:'undo',cls:'danger25'},{label:'이 번호들 라벨 출력',v:1,cls:'p'}]/* v90: 순서 통일 */);
  if(r==='undo')return undo();
  if(r){/* v38 수정: 라벨 탭이 조사·기기 기호가 바뀐 줄 알고 방금 넣은 번호 목록을 지우던 문제 → 기호 표시를 먼저 맞춰 둠 */const lc=$('#lbCode');if(lc){lc.value=M.dev.code;lc.dataset.k=M.sid+'|'+M.dev.code}$('#lbList').value=ids.join(', ');go('labels');$('#lbList').dispatchEvent(new Event('input',{bubbles:true}))}}

/* ---- 10 서가 검토 표 ---- */
async function e9Review(shelf){if(!M)return;shelf=shelf||curShelf();if(!shelf)return toast('서가를 먼저 고르세요','w');
  const R=e9Rows(shelf).sort((a,b)=>(b.w.length-a.w.length)||(b.i.length-a.i.length)||(a.x.pos-b.x.pos));
  const st=e9Stats(shelf),nW=R.filter(r=>r.w.length).length;
  const via={form:'입력칸',line:'한 줄 입력',year:'다음 해',vol:'다음 권',tpl:'묶음',batch:'여러 철'};
  const p=modal(`<h3>서가 ${esc(shelf)} 검토</h3>
   <p class="sm">${R.length}철 · <b class="${nW?'warn9':''}">확인할 철 ${nW}</b>${st.n?` · 이 기기 입력 ${st.n}철${st.med&&uiMode()!=='field'?' · 철당 '+e9Sec(st.med)+'초(가운데값)':''}${st.rate&&uiMode()!=='field'?' · 시간당 '+st.rate+'철':''} · 이어받은 값 고침 ${st.chg}번 · 경고 뜬 철 ${st.warn}`:''}</p>
   ${st.n?`<p class="xs mut">입력 방법: ${Object.entries(st.via).map(([k,n])=>(via[k]||k)+' '+n+'철').join(' · ')}. 시간은 첫 글자부터 저장까지이며, 철을 집는 시간은 빠집니다.</p>`:''}
   <div class="scroll" style="max-height:55vh"><table class="t rv9"><thead><tr><th>번호</th><th>제목</th><th>연도</th><th>권</th><th>부서</th><th>보존</th><th>확인</th></tr></thead><tbody>
   ${R.map(r=>`<tr data-rv9="${esc(r.x.id)}" class="${r.w.length?'w9':''}"><td><button type="button" class="row50">${esc(r.x.id)}</button></td><td class="t9">${esc(r.x.title||'')}</td><td>${esc(r.x.y1??'')}${r.x.y2&&r.x.y2!==r.x.y1?'~'+esc(r.x.y2):''}</td><td>${r.x.vol?esc(r.x.vol)+'권':''}</td><td>${esc(r.x.dept||'')}</td><td>${esc(retL(r.x.ret))}</td><td>${r.w.map(m=>`<span class="flag9">${esc(m)}</span>`).join('')}${r.i.map(m=>`<span class="flag9 i">${esc(m)}</span>`).join('')}</td></tr>`).join('')||'<tr><td colspan="7">이 서가에 철이 없습니다</td></tr>'}
   </tbody></table></div><p class="xs mut">줄을 누르면 그 철을 고치기로 엽니다. 노란 표시는 저장을 막지 않습니다.</p>`,[{label:'닫기',v:null,cls:'p'}]);
  $('#modalBox').classList.add('wide9');
  $$('#modalBox [data-rv9]').forEach(tr=>tr.onclick=()=>{const id=tr.dataset.rv9;$('#modalBox .acts button').click();setTimeout(()=>{if(TAB!=='input')go('input');pane50('write');openEditAsk22(id)},0)});
  await p;$('#modalBox').classList.remove('wide9')}

/* v34 입력 칸 한 덩어리: 덜 쓰는 도구 4개(여러 철 한 번에·입력 묶음·한 줄 입력·서가 검토)는 보존기간 아래로 내려
   제목→연도→부서→보존기간이 이어지게 함. [다음 해]·[다음 권]은 제목을 채우는 버튼이라 제목 아래에 둠(12-15R9).
   휴대폰은 [도구] 버튼으로 여닫는 묶음 안에 둠(열었을 때 버튼 바로 아래 나오게). */
function place34(phone){const m=$('#more9'),slot=$('#quickSlot'),box=$('#moreBox');if(!m||!slot||!box)return;
  if(phone){if(m.parentElement!==slot)slot.appendChild(m)}else if(m.nextElementSibling!==box&&m.nextElementSibling?.id!=='pins9')($('#pins9')||box).before(m)}
/* v75: 태블릿 가로 입력 — [입력 설정]·[실물 대조] 줄을 위 서가 줄로, '직전 저장'을 번호 칸 안으로 옮김.
   제목 칸이 화면 높이 64%에 있어 가상 키보드에 가렸음(1120×610 기준) → 두 줄을 없애 제목 칸을 올림. 다른 화면에서는 원래 자리로 되돌림 */
function place75(on){const ib=$('#t-input .ibar'),f=$('#form'),bar=$('#t-input .bar27'),li=$('#lastI32'),nb=$('#form .numbox'),row=$('#form .numrow');if(!ib||!f||!bar||!li||!nb||!row)return;
  document.documentElement.classList.toggle('in75',on);
  if(on){if(bar.parentElement!==ib)ib.firstElementChild.after(bar);if(li.parentElement!==nb)nb.appendChild(li)}
  else{if(bar.parentElement!==f)f.prepend(bar);if(li.parentElement!==f)row.before(li)}}
/* ---- 화면 붙이기 ---- */
(()=>{const tb=fEl('Title').parentElement;
  const sug=document.createElement('div');sug.id='sug9';sug.className='sug9 sm';sug.hidden=true;sug.setAttribute('role','status');tb.insertBefore(sug,$('#recentT'));
  const tpl=document.createElement('div');tpl.id='tpl9';tpl.className='chips';tpl.hidden=true;$('#quickSlot').before(tpl);/* v34: 보조 버튼 묶음이 보존기간 아래로 옮겨져 제목 칸 묶음의 자식이 아닐 수 있음 */
  const more=document.createElement('div');more.id='more9';more.className='more9';
  more.innerHTML='<button type="button" class="btn s" id="batch9">여러 철 한 번에</button><button type="button" class="btn s" id="tpl9b">입력 묶음</button><button type="button" class="btn s" id="line9t" aria-pressed="false">한 줄 입력</button><button type="button" class="btn s" id="rev9">서가 검토</button>';
  $('#quickSlot').appendChild(more);place34(document.documentElement.dataset.screen==='phone');
  const lb=document.createElement('div');lb.id='line9box';lb.hidden=true;
  lb.innerHTML='<div class="lbl"><span>한 줄 입력</span><span class="xs">예: 2016 예산서 행정실 5년 1/2 · Enter 저장</span></div><input id="line9" autocomplete="off" spellcheck="false" enterkeyhint="done" aria-describedby="line9p"><div class="chips" id="line9p" aria-live="polite"></div>';
  tb.parentElement.insertBefore(lb,tb);
  const mk=document.createElement('div');mk.id='mk9';mk.className='chips mk9';mk.setAttribute('aria-label','한 번 눌러 표시');
  mk.innerHTML=E9_MARKS.map(([k,l])=>`<button type="button" class="chip sm" data-mk9="${esc(k)}" aria-pressed="false">${esc(l)}</button>`).join('');
  $('#form .fg3').after(mk);
  const pn=document.createElement('div');pn.id='pins9';pn.className='chips pins9';pn.setAttribute('aria-label','다음 철에도 유지할 칸');$('#moreBox').before(pn);
  $$('[data-mk9]',mk).forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>e9Mark(b.dataset.mk9)});
  $('#batch9').onclick=e9Batch;$('#tpl9b').onclick=e9Tpl;$('#line9t').onclick=e9LineToggle;$('#rev9').onclick=()=>e9Review();
  $('#line9').addEventListener('input',e9LinePaint);
  $('#line9').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();e9LineSave()}else if(e.key==='Escape'){e.stopPropagation();$('#line9').value='';e9LinePaint()}});
  $('#form').addEventListener('input',e=>{if(F.mode==='new'&&!F.t0&&e.target!==fEl('Id'))F.t0=Date.now();if(e.target===fEl('Title')){e9Sug();e9TplChips()}if(e.target===fEl('Note')||e.target===fEl('Y1'))e9MarksPaint()});
})();
