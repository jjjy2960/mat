/* ---------------- 제안 목록 (자동완성) ---------------- */
const SUG={open:false,idx:-1,el:null,inp:null,items:[]};
function sugAttach(inp,src,onPick){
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
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();sugClose()}})}
function sugClose(){SUG.open=false;SUG.idx=-1;if(SUG.el)SUG.el.style.display='none'}
const matchList=(arr,q,lim=8)=>{q=q.toLowerCase().replace(/\s/g,'');if(!q)return arr.slice(0,lim);const a=[],b=[];for(const x of arr){const v=String(x.v).toLowerCase().replace(/\s/g,'');if(v.startsWith(q))a.push(x);else if(v.includes(q))b.push(x);if(a.length>=lim)break}return [...a,...b].slice(0,lim)};
function deptSrc(q){const set=new Set(M.codes.depts);for(const it of I.values())if(it.dept)set.add(it.dept);return matchList([...set].sort(ncmp).map(v=>({v})),q)}
function taskSrc(q){const d=fEl('Dept').value.trim();const arr=[];const seen=new Set();
  for(const t of M.codes.tasks){if(d&&t.dept&&t.dept!==d)continue;if(seen.has(t.name))continue;seen.add(t.name);arr.push({v:t.name,s:[t.dept,retL(t.ret)].filter(Boolean).join(' · ')})}
  for(const it of I.values())if(it.task&&!seen.has(it.task)&&(!d||it.dept===d)){seen.add(it.task);arr.push({v:it.task,s:'입력한 값'})}
  return matchList(arr,q)}
let TSC=[],TSCv=-1;
function titleSrc(q){if(q.length<2)return [];if(TSCv!==ver){const seen=new Set();TSC=[];for(const it of [...I.values()].filter(x=>!x.del&&x.title).sort((a,b)=>b.at-a.at)){if(seen.has(it.title))continue;seen.add(it.title);TSC.push({v:it.title,s:it.y2||''})}TSCv=ver}return matchList(TSC,q,6)}
function shelfSrc(q){return matchList(shelfList().map(s=>({v:s.id,s:s.done?'끝':''})),q,10)}
sugAttach(fEl('Dept'),deptSrc);
sugAttach(fEl('Task'),taskSrc,x=>{});
sugAttach(fEl('Title'),titleSrc);
sugAttach($('#inShelf'),shelfSrc,x=>{setShelf(x.v);setTimeout(()=>fEl('Title').focus(),0)});
$('#inShelf').addEventListener('keydown',e=>{if(!e.isComposing&&e.key==='Enter'&&!(SUG.open&&SUG.idx>=0)){e.preventDefault();sugClose();setShelf($('#inShelf').value).then(ok=>{if(ok)focusNext()})}});

