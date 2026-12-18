/* ---------------- 제안 목록 (자동완성) ---------------- */
const SUG={open:false,idx:-1,el:null,inp:null,items:[]};
function sugAttach(inp,src,onPick,opt){
  const show=()=>{const q=inp.value.trim();const all=src(q);SUG.items=all.slice(0,8);if(!SUG.items.length||(SUG.items.length===1&&SUG.items[0].v===inp.value)){sugClose();return}
    if(!SUG.el){SUG.el=document.createElement('div');SUG.el.className='sug';document.body.appendChild(SUG.el)}
    const r=inp.getBoundingClientRect();Object.assign(SUG.el.style,{left:Math.max(0,Math.min(r.left,document.documentElement.clientWidth-Math.max(r.width,260)-6)+scrollX)+'px',top:(r.bottom+scrollY+2)+'px',width:Math.max(r.width,260)+'px',display:'block'});
    SUG.inp=inp;SUG.open=true;SUG.idx=-1;paint()};
  const paint=()=>{SUG.el.innerHTML=SUG.items.map((x,i)=>`<div class="${i===SUG.idx?'on':''}" data-i="${i}">${esc(x.v)}${x.s?`<small>${esc(x.s)}</small>`:''}</div>`).join('');
    $$('div',SUG.el).forEach(d=>d.onmousedown=e=>{e.preventDefault();choose(+d.dataset.i)})};
  const choose=i=>{const x=SUG.items[i];if(!x)return;inp.value=x.v;sugClose();onPick&&onPick(x);inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}))};
  inp.addEventListener('input',e=>{if(e.isTrusted===false&&!SUG.open)return;show()});
  inp.addEventListener('focus',()=>{if(inp.value===''&&inp!==fEl('Title'))show()});
  inp.addEventListener('blur',()=>setTimeout(()=>{if(SUG.inp===inp)sugClose()},120));
  inp.addEventListener('keydown',e=>{if(!SUG.open||SUG.inp!==inp)return;
    if(e.key==='ArrowDown'&&!e.altKey){e.preventDefault();SUG.idx=Math.min(SUG.items.length-1,SUG.idx+1);paint()}
    else if(e.key==='ArrowUp'){e.preventDefault();SUG.idx=Math.max(-1,SUG.idx-1);paint()}
    else if(e.key==='Enter'&&SUG.idx>=0&&!e.isComposing){e.preventDefault();e.stopPropagation();choose(SUG.idx)}
    /* v41: 단위과제는 목록이 열린 채 Enter면 첫 줄을 고름(덜 친 '인사'가 그대로 저장되고 기준표 보존기간이 비던 문제). 새 이름은 Esc로 목록을 닫고 Enter */
    else if(e.key==='Enter'&&opt?.enterFirst&&!e.isComposing&&SUG.items.length&&!SUG.items.some(x=>x.v===inp.value.trim())){e.preventDefault();e.stopPropagation();choose(0)}
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();sugClose()}})}
function sugClose(){SUG.open=false;SUG.idx=-1;if(SUG.el)SUG.el.style.display='none'}
const matchList=(arr,q,lim=8)=>{q=q.toLowerCase().replace(/\s/g,'');if(!q)return arr.slice(0,lim);const a=[],b=[];for(const x of arr){const v=x.k??String(x.v).toLowerCase().replace(/\s/g,'');/* v41: 제목 목록은 다듬은 글자(k)를 미리 들고 있음 */if(v.startsWith(q))a.push(x);else if(v.includes(q))b.push(x);if(a.length>=lim)break}return [...a,...b].slice(0,lim)};
function deptSrc(q){const set=new Set(M.codes.depts);for(const it of I.values())if(it.dept)set.add(it.dept);return matchList([...set].sort(ncmp).map(v=>({v})),q)}
function taskSrc(q){const d=fEl('Dept').value.trim();const arr=[];const seen=new Set();
  for(const t of M.codes.tasks){if(d&&t.dept&&t.dept!==d)continue;if(seen.has(t.name))continue;seen.add(t.name);arr.push({v:t.name,s:[t.dept,retL(t.ret)].filter(Boolean).join(' · ')})}
  for(const it of I.values())if(it.task&&!seen.has(it.task)&&(!d||it.dept===d)){seen.add(it.task);arr.push({v:it.task,s:'입력한 값'})}
  return matchList(arr,q)}
let TSC=[],TSCv=-1;
function titleSrc(q){if(q.length<2)return [];if(TSCv!==ver){/* v41: 철 전체를 정렬하던 것을 제목마다 가장 최근 철 하나만 모아 정렬(5만 철에서 저장 직후 첫 글자가 0.15~0.25초 멈추던 문제) */const m=new Map();for(const it of I.values()){if(it.del||!it.title)continue;const o=m.get(it.title);if(!o||it.at>o.at)m.set(it.title,it)}TSC=[...m.values()].sort((a,b)=>b.at-a.at).map(it=>({v:it.title,s:it.y2||'',k:it.title.toLowerCase().replace(/\s/g,'')}));TSCv=ver}return matchList(TSC,q,6)}
function shelfSrc(q){return matchList(shelfList().map(s=>({v:s.id,s:s.done?'끝':''})),q,10)}
sugAttach(fEl('Dept'),deptSrc);
sugAttach(fEl('Task'),taskSrc,x=>{},{enterFirst:1});
sugAttach(fEl('Title'),titleSrc);
sugAttach($('#inShelf'),shelfSrc,x=>{setShelf(x.v);setTimeout(()=>fEl('Title').focus(),0)});
$('#inShelf').addEventListener('keydown',e=>{if(!e.isComposing&&e.key==='Enter'&&!(SUG.open&&SUG.idx>=0)){e.preventDefault();sugClose();setShelf($('#inShelf').value).then(ok=>{if(ok)focusNext()})}});

