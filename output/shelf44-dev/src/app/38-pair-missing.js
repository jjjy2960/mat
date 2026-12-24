/* ---------------- 짝 찾기: ‘없음’인 대장 철 ↔ 대장외로 입력한 철 ---------------- */
const bigr=s=>{const m=new Map();for(let i=0;i<s.length-1;i++){const b=s.slice(i,i+2);m.set(b,(m.get(b)||0)+1)}return m};
const dice=(a,b,la,lb)=>{let n=0;for(const [k,c] of a)if(b.has(k))n+=Math.min(c,b.get(k));return la+lb?2*n/(la+lb):0};
/* 제목 속 번호(권·월·차수). 연도는 뺌: ‘지출증빙서 2-1’과 ‘2-2’는 다른 철 */
/* v39: 권호 칸(vol)과 제목 속 '(1/2)'를 다른 형식으로 비교해 같은 철도 '번호' 다름이 됐음 → 둘 다 titleV(제목+권호)로 */
const ttlNums=x=>(String(titleV(x)||'').replace(/(1[5-9]|20)\d{2}/g,' ').match(/\d+/g)||[]).map(Number).join(',');
function pairScore(a,b){const s=dice(a.g,b.g,a.l,b.l);const x=a.x,y=b.x;let w=s*.65;const d=[];
  const ya=x.y2||x.y1,yb=y.y2||y.y1;if(ya&&yb){if(+ya===+yb)w+=.2;else{w+=Math.abs(ya-yb)<=1?.08:-.15;d.push('연도')}}else w+=.06;
  if(x.dept&&y.dept){if(normT(x.dept)===normT(y.dept))w+=.1;else d.push('부서')}else w+=.03;
  if(x.ret&&y.ret){if(x.ret===y.ret)w+=.05;else d.push('보존기간')}
  if(a.num!==b.num){w-=.25;d.push('번호')}if(s<1)d.unshift('제목');return {w,d}}
/* ‘다른 철’로 정한 것: 합쳐도 남음 (M.dupIgnore는 합칠 때 더해지기만 함) */
const pairKey=(a,b)=>`pair:${a.id},${b.id}`;
function pairList(){return hlp('pr',()=>{if(!LG())return [];const A=ledIndex().L.filter(x=>x.chk==='없음'),B=live().filter(x=>!isLed(x)&&!x.ledOf&&x.title);if(!A.length||!B.length)return [];
  const mk=x=>{const t=normT(titleV(x))/* v39: 화면에 보이는 제목(권호 포함)과 같은 기준 */;return {x,g:bigr(t),l:Math.max(0,t.length-1),num:ttlNums(x)}};const inv=new Map();const BB=B.map(mk);BB.forEach((b,i)=>{for(const k of b.g.keys()){let a=inv.get(k);if(!a)inv.set(k,a=[]);a.push(i)}});
  const out=[];for(const x of A){const a=mk(x);const hit=new Map();for(const k of a.g.keys())for(const i of inv.get(k)||[])hit.set(i,(hit.get(i)||0)+1);
    const R=[];for(const [i,n] of hit){if(n<a.g.size*.35)continue;const b=BB[i];if(M.dupIgnore[pairKey(x,b.x)])continue;const s=pairScore(a,b);if(s.w>=.55)R.push({a:x,b:b.x,...s})}
    out.push(...R.sort((p,q)=>q.w-p.w).slice(0,3))}
  return out.sort((p,q)=>q.w-p.w)})}
/* 같은 철: 대장 철은 있음/위치다름, 대장외 철은 지움(되돌릴 수 있음). 비고·상자·상태를 옮겨 적음 */
function pairJoin(a,b){const keep=clone(Object.fromEntries(['chk','real','cAt','cBy','note','cond','pack','pkBy'].map(f=>[f,a[f]??''])));
  if(b.shelf&&b.shelf!==a.shelf)setChk(a,'위치다름',b.shelf);else setChk(a,'있음');
  const t=now();setF(a,'note',[a.note,b.note,`임시라벨 ${b.id}와 같은 철`].filter(Boolean).join(', '),t);if((b.cond||[]).length)setF(a,'cond',[...new Set([...(a.cond||[]),...b.cond])],t);
  if(b.box!=null&&b.box!==''){setF(a,'pack',b.box,t);setF(a,'pkBy',b.by||'',t)}
  setF(b,'del',true,t);markItem(a.id);markItem(b.id);
  return ()=>{const u=now();for(const [f,v] of Object.entries(keep))setF(a,f,f==='cond'&&!v?[]:v,u);setF(b,'del',false,u);markItem(a.id);markItem(b.id);renderCheck()}}
function renderPair(){const box=$('#ckBody');const P=pairList();const A=ledIndex().L.filter(x=>x.chk==='없음').length,B=live().filter(x=>!isLed(x)&&!x.ledOf).length;
  const cell=(x,o,lab,wh)=>{const df=(f,v)=>o.has(f)?`<mark>${esc(v||'(빈 값)')}</mark>`:esc(v||'');return `<div class="prc"><div class="xs mut">${lab}</div><b class="ckt">${o.has('번호')?`<mark>${esc(titleV(x))}</mark>`:esc(titleV(x))}</b><div class="xs">${[df('부서',x.dept),df('연도',yrs(x)),df('보존기간',retL(x.ret))].filter(Boolean).join(' · ')}</div><div class="xs"><b>${wh}</b></div></div>`};
  box.innerHTML=ckNav()+`<div class="pan"><h2>‘없음’과 ‘대장외’ 맞춰 보기</h2>
    <p class="sm">대장에는 있는데 못 찾은 철(없음 <b>${A.toLocaleString()}</b>)과 대장에 없던 철(대장외 <b>${B.toLocaleString()}</b>) 가운데 제목·연도·부서가 비슷한 짝입니다. 실물을 보고 정하세요.</p></div>
   ${P.length?P.slice(0,60).map((p,i)=>{const o=new Set(p.d);return `<div class="pan prow"><div class="prg">${cell(p.a,o,`대장 · 연번 ${esc(p.a.lsn??'')}`,`대장 서가 ${esc(p.a.shelf||'없음')} · 못 찾음`)}${cell(p.b,o,`대장외 · 임시라벨 ${esc(p.b.id)}`,`찾은 서가 ${esc(p.b.shelf||'없음')}`)}</div>
     <div class="row prb"><button type="button" class="btn p" data-pj="${i}">같은 철</button><button type="button" class="btn" data-pn="${i}">다른 철</button><span class="sm ${p.d.includes('번호')?'warnmsg':'mut'}">${p.d.length?`다른 점: ${esc(p.d.join(', '))}`:'모두 같음'}</span></div></div>`}).join('')+(P.length>60?'<p class="sm mut">앞 60짝만 보입니다. 정하면 다음 짝이 나옵니다.</p>':''):
    `<div class="pan">${emptyArt(A&&B?'비슷한 짝이 없습니다':'아직 비교할 철이 없습니다',A&&B?'점검을 더 하면 다시 찾아봅니다.':'짝을 찾으려면 ‘없음’으로 누른 철과 대장외로 입력한 철이 모두 있어야 합니다.')}</div>`}`;
  ckNavWire(box);
  $$('[data-pj]',box).forEach(b=>b.onclick=()=>{const p=P[+b.dataset.pj];const u=pairJoin(p.a,p.b);renderPair();toast(`연번 ${p.a.lsn??''}: ${p.a.chk}${p.a.real?' '+p.a.real:''}. 대장외 ${p.b.id}${jo131(p.b.id,'은','는')} 목록에서 뺐습니다`,'',{label:'되돌리기',fn:u})});
  $$('[data-pn]',box).forEach(b=>b.onclick=()=>{const p=P[+b.dataset.pn];const k=pairKey(p.a,p.b);M.dupIgnore[k]=now();markMeta();ver++;renderPair();
    toast('다른 철로 정했습니다','',{label:'되돌리기',fn:()=>{delete M.dupIgnore[k];markMeta();ver++;renderCheck()}})/* v39: 잘못 눌러도 되돌릴 곳이 없었음 */})}

