/* ---------------- 제안 목록 (자동완성) ---------------- */
const SUG={open:false,idx:-1,el:null,inp:null,items:[]};
function sugAttach(inp,src,onPick,opt){
  const show=()=>{const q=inp.value.trim();const all=src(q);SUG.items=all.slice(0,8);if(!SUG.items.length||(SUG.items.length===1&&SUG.items[0].v===inp.value)){sugClose();return}
    if(!SUG.el){SUG.el=document.createElement('div');SUG.el.className='sug';document.body.appendChild(SUG.el)}
    const r=inp.getBoundingClientRect();Object.assign(SUG.el.style,{left:Math.max(0,Math.min(r.left,document.documentElement.clientWidth-Math.max(r.width,260)-6)+scrollX)+'px',top:(r.bottom+scrollY+2)+'px',width:Math.max(r.width,260)+'px',display:'block'});
    SUG.inp=inp;SUG.open=true;SUG.idx=-1;paint();placeSug82(true)};
  const paint=()=>{SUG.el.innerHTML=SUG.items.map((x,i)=>`<div class="${i===SUG.idx?'on':''}" data-i="${i}">${esc(x.v)}${x.s?`<small>${esc(x.s)}</small>`:''}</div>`).join('');
    $$('div',SUG.el).forEach(d=>d.onmousedown=e=>{e.preventDefault();choose(+d.dataset.i)})};
  const choose=i=>{const x=SUG.items[i];if(!x)return;inp.value=x.v;sugClose();onPick&&onPick(x);inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}))};
  inp.addEventListener('input',e=>{if(e.isTrusted===false&&!SUG.open)return;show()});
  inp.addEventListener('focus',()=>{if(inp.value===''&&inp!==fEl('Title'))show()});
  inp.addEventListener('blur',()=>setTimeout(()=>{if(SUG.inp===inp&&document.activeElement!==inp)sugClose()},120));
  inp.addEventListener('keydown',e=>{if(!SUG.open||SUG.inp!==inp||e.isComposing||e.keyCode===229)return;
    if(e.key==='ArrowDown'&&!e.altKey){e.preventDefault();SUG.idx=Math.min(SUG.items.length-1,SUG.idx+1);paint();placeSug82()}
    else if(e.key==='ArrowUp'){e.preventDefault();SUG.idx=Math.max(-1,SUG.idx-1);paint();placeSug82()}
    else if(e.key==='Enter'&&SUG.idx>=0&&!e.isComposing){e.preventDefault();e.stopPropagation();choose(SUG.idx)}
    /* v41: 단위과제는 목록이 열린 채 Enter면 첫 줄을 고름(덜 친 '인사'가 그대로 저장되고 기준표 보존기간이 비던 문제). 새 이름은 Esc로 목록을 닫고 Enter */
    else if(e.key==='Enter'&&opt?.enterFirst&&!e.isComposing&&SUG.items.length&&!SUG.items.some(x=>x.v===inp.value.trim())){e.preventDefault();e.stopPropagation();const typed70=inp.value.trim();choose(0);/* v70: 새 이름을 적었는데 말없이 목록 첫 줄로 바뀌었음 → 알리고 되돌릴 길을 줌 */if(typed70&&inp.value.trim()!==typed70)toast(`‘${typed70}’ → ‘${inp.value.trim()}’로 골랐습니다`,'',{label:'적은 대로',fn:()=>{inp.value=typed70;inp.dataset.keep58=typed70;sugClose();inp.focus()}})}
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();sugClose()}})}
function sugClose(){SUG.open=false;SUG.idx=-1;if(SUG.el)SUG.el.style.display='none'}
const matchList=(arr,q,lim=8)=>{q=q.toLowerCase().replace(/\s/g,'');if(!q)return arr.slice(0,lim);const a=[],b=[];for(const x of arr){const v=x.k??String(x.v).toLowerCase().replace(/\s/g,'');/* v41: 제목 목록은 다듬은 글자(k)를 미리 들고 있음 */if(v.startsWith(q))a.push(x);else if(v.includes(q))b.push(x);if(a.length>=lim)break}return [...a,...b].slice(0,lim)};
let DSC=[],DSCv=-1;
function deptSrc(q){if(DSCv!==ver){/* v42 G-9: 많이 쓴 순. 기준표에 없는 이름이 1철뿐이면 '1철뿐(오타?)'를 붙여 오타가 퍼지지 않게 */const c=new Map(),std=new Set(M.codes.depts);for(const d of std)c.set(d,0);for(const it of I.values())if(!it.del&&it.dept)c.set(it.dept,(c.get(it.dept)||0)+1);
  DSC=[...c].sort((a,b)=>b[1]-a[1]||ncmp(a[0],b[0])).map(([v,n])=>({v,s:n===1&&!std.has(v)&&c.size>3?'1철뿐 · 오타?':n?n.toLocaleString()+'철':'기준표'}));DSCv=ver}
  return matchList(DSC,q)}
function taskSrc(q){const d=fEl('Dept').value.trim();const arr=[];const seen=new Set(),md=new Map();if(!d)for(const t of M.codes.tasks){const o=md.get(t.name),v=dNow58(t.dept);md.set(t.name,o===undefined||o===v?v:null)}
  for(const t of M.codes.tasks){if(d&&t.dept&&t.dept!==d&&dNow58(t.dept)!==dNow58(d)/* v137: 부서 통합 뒤 추천이 비었음 */)continue;if(seen.has(t.name))continue;seen.add(t.name);arr.push({v:t.name,s:md.get(t.name)===null?'여러 부서':[t.dept,retL(t.ret)].filter(Boolean).join(' · ')})}
  for(const it of I.values())if(!it.del/* v70 */&&it.task&&!seen.has(it.task)&&(!d||it.dept===d)){seen.add(it.task);arr.push({v:it.task,s:'입력한 값'})}
  return matchList(arr,q)}
let TSC=[],TSCv=-1;
function titleSrc(q){q=String(q??'').trim();if(q.length<2)return [];if(TSCv!==ver){/* v41: 제목마다 하나만 모음. v42: 쓴 횟수(n)·부서|단위과제별 횟수(dt)·초성(c)도 함께 */const m=new Map();for(const it of I.values()){if(it.del||!it.title)continue;let o=m.get(it.title);if(!o){o={v:it.title,it,n:0,dt:new Map(),k:it.title.toLowerCase().replace(/\s/g,'')};o.c=cho34(o.k);m.set(it.title,o)}o.n++;if(it.at>o.it.at)o.it=it;const dk=(it.dept||'')+'|'+(it.task||'');o.dt.set(dk,(o.dt.get(dk)||0)+1)}TSC=[...m.values()];TSCv=ver}
  /* v42: 순서 = 같은 부서·단위과제에서 쓴 횟수 > 이 서가에서 최근 > 최근 > 전체 횟수. 초성(ㅈㅊㄱㅇ)으로도 찾음. 옆에 쓴 횟수 */
  const n=q.toLowerCase().replace(/\s/g,''),ch=isCho34(n);const dk=fEl('Dept').value.trim()+'|'+fEl('Task').value.trim(),dOnly=fEl('Dept').value.trim()+'|',sh=curShelf();
  const hit=[];for(const x of TSC){const pre=x.k.startsWith(n)||ch&&x.c.startsWith(n);if(pre||x.k.includes(n)||ch&&x.c.includes(n))hit.push([x,pre?1:0])}
  const dc=x=>{let c=x.dt.get(dk)||0;if(!c&&dOnly!=='|')for(const [k,v] of x.dt)if(k.startsWith(dOnly))c+=v/1000;return c};
  hit.sort((A,B)=>B[1]-A[1]||dc(B[0])-dc(A[0])||(B[0].it.shelf===sh)-(A[0].it.shelf===sh)||(B[0].it.at||0)-(A[0].it.at||0)||B[0].n-A[0].n);
  return hit.slice(0,6).map(([x])=>({v:x.v,s:[x.it.y2||'',x.n>1?x.n+'번 씀':''].filter(Boolean).join(' · ')}))}
function shelfSrc(q){return matchList(shelfList().map(s=>({v:s.id,s:s.done?'끝':''})),q,10)}
sugAttach(fEl('Dept'),deptSrc);
sugAttach(fEl('Task'),taskSrc,x=>{},{enterFirst:1});
sugAttach(fEl('Title'),titleSrc);
sugAttach($('#inShelf'),shelfSrc,x=>{setShelf(x.v);setTimeout(()=>fEl('Title').focus(),0)});
$('#inShelf').addEventListener('keydown',e=>{if(!e.isComposing&&e.key==='Enter'&&!(SUG.open&&SUG.idx>=0)){e.preventDefault();sugClose();setShelf($('#inShelf').value).then(ok=>{if(ok)focusNext()})}});

