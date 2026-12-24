/* v112: 배치도 그리기 — 방(여러 개·층)을 모양에서 골라 벽 길이로 맞추고, 문·기둥을 놓고, 서가를 한꺼번에 채움.
   자료: doc.rooms112=[{id,n:이름,f:층,p:[[x,y]…] 시계 방향 직각 다각형(mm),d:[{x,y,w}] 문}]. 서가·기둥은 지금처럼 doc.objects(단위 500mm).
   어느 방의 서가인지는 따로 적지 않고 가운데 점이 들어 있는 방으로 봄. 아직 놓지 않은 서가는 x>=PARK에 둠(도면에 안 그림) */
const Room112=(()=>{
 const U=500,PARK=9000,GAP=2500,MIN=100;
 const key=n=>Math.round(n);
 /* ---- 도형 ---- */
 const edge=(p,i)=>{const n=p.length,a=p[(i+n)%n],b=p[(i+1+n)%n];return {a,b,h:a[1]===b[1],len:Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]),dx:Math.sign(b[0]-a[0]),dy:Math.sign(b[1]-a[1])}};
 const box=p=>{const X=p.map(q=>q[0]),Y=p.map(q=>q[1]),x=Math.min(...X),y=Math.min(...Y);return {x,y,w:Math.max(...X)-x,h:Math.max(...Y)-y}};
 const area=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2);
 function tidy(p){p=p.map(q=>[key(q[0]),key(q[1])]);for(let again=true;again&&p.length>3;){again=false;for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length];
   if(b[0]===c[0]&&b[1]===c[1]||a[0]===b[0]&&b[0]===c[0]||a[1]===b[1]&&b[1]===c[1]){p.splice(i,1);again=true;break}}}return p}
 function valid(p){const n=p?.length;if(!Array.isArray(p)||n<4||n>60||n%2)return false;
  if(!p.every(q=>Array.isArray(q)&&q.length===2&&q.every(v=>Number.isInteger(v)&&v>=-1e6&&v<=5e6)))return false;
  const E=p.map((_,i)=>edge(p,i));for(let i=0;i<n;i++){if(E[i].len<MIN||E[i].h===E[(i+1)%n].h||!E[i].h&&E[i].a[0]!==E[i].b[0])return false}
  const s=E.map(e=>[Math.min(e.a[0],e.b[0]),Math.min(e.a[1],e.b[1]),Math.max(e.a[0],e.b[0]),Math.max(e.a[1],e.b[1])]);
  for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;if(s[i][0]<=s[j][2]&&s[j][0]<=s[i][2]&&s[i][1]<=s[j][3]&&s[j][1]<=s[i][3])return false}
  return true}
 const inside=(p,x,y)=>{let c=false;for(let i=0;i<p.length;i++){const e=edge(p,i);if(e.h)continue;const y0=Math.min(e.a[1],e.b[1]),y1=Math.max(e.a[1],e.b[1]);if(y>=y0&&y<y1&&x<e.a[0])c=!c}return c};
 const holds=(p,r)=>{if(!inside(p,r.x+r.w/2,r.y+r.h/2))return false;for(let i=0;i<p.length;i++){const e=edge(p,i),x0=Math.min(e.a[0],e.b[0]),x1=Math.max(e.a[0],e.b[0]),y0=Math.min(e.a[1],e.b[1]),y1=Math.max(e.a[1],e.b[1]);if(x0<r.x+r.w-1&&x1>r.x+1&&y0<r.y+r.h-1&&y1>r.y+1)return false}return true};
 const hits=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1;
 function overlap(p,q){const A=box(p),B=box(q);if(!hits(A,B))return false;const s=(i)=>[...new Set([...p,...q].map(v=>v[i]))].sort((a,b)=>a-b),X=s(0),Y=s(1);
  for(let i=1;i<X.length;i++)for(let j=1;j<Y.length;j++){const x=(X[i]+X[i-1])/2,y=(Y[j]+Y[j-1])/2;if(inside(p,x,y)&&inside(q,x,y))return true}return false}
 /* 벽 i를 직각 방향으로 d만큼(가로 벽은 아래가 +, 세로 벽은 오른쪽이 +) */
 function near(r,x,y){let best=null;for(let i=0;i<r.p.length;i++){const e=edge(r.p,i),k=e.h?0:1,lo=Math.min(e.a[k],e.b[k]),hi=Math.max(e.a[k],e.b[k]),t=Math.min(hi,Math.max(lo,k?y:x)),d=Math.hypot(e.h?x-t:x-e.a[0],e.h?y-e.a[1]:y-t);if(!best||d<best.d)best={d,i,e,t,lo,hi}}return best}
 function stick(r,d){const q=near(r,d.x,d.y);if(!q)return d;const w=Math.min(d.w,q.e.len-100);if(w<300)return null;const t=Math.min(q.hi-w/2-50,Math.max(q.lo+w/2+50,q.t));return q.e.h?{x:key(t),y:q.e.a[1],w}:{x:q.e.a[0],y:key(t),w}}
 function shift(r,i,d){const e=edge(r.p,i),n=r.p.length,k=e.h?1:0,p=r.p.map(q=>[...q]);p[(i+n)%n][k]+=d;p[(i+1+n)%n][k]+=d;
  const doors=(r.d||[]).map(z=>near(r,z.x,z.y).i===(i+n)%n?{...z,[e.h?'y':'x']:z[e.h?'y':'x']+d}:z),q=tidy(p);if(!valid(q))return null;const next={...r,p:q};next.d=doors.map(z=>stick(next,z)).filter(Boolean);return next}
 function setLen(r,i,len,end){const e=edge(r.p,i),d=len-e.len,s=e.h?e.dx:e.dy;return shift(r,end?i+1:i-1,end?d*s:-d*s)}
 function notch(r,i,out){const e=edge(r.p,i);if(e.len<900)return null;const w=Math.max(300,Math.round(e.len/300)*100),a=Math.round((e.len-w)/200)*100,k=out?-1:1;
  for(const dep of [1000,500,300]){const at=(t,v)=>[e.a[0]+e.dx*t-e.dy*v*k,e.a[1]+e.dy*t+e.dx*v*k],p=r.p.map(q=>[...q]);p.splice(i+1,0,at(a,0),at(a,dep),at(a+w,dep),at(a+w,0));if(valid(p)){const next={...r,p};next.d=(r.d||[]).map(z=>stick(next,z)).filter(Boolean);return {r:next,i:i+2}}}return null}
 const SH={rect:(W,H)=>[[0,0],[W,0],[W,H],[0,H]],
  L:(W,H)=>{const x=Math.round(W/200)*100,y=Math.round(H/200)*100;return [[0,0],[x,0],[x,y],[W,y],[W,H],[0,H]]},
  U:(W,H)=>{const a=Math.round(W/300)*100,y=Math.round(H/200)*100;return [[0,0],[a,0],[a,y],[W-a,y],[W-a,0],[W,0],[W,H],[0,H]]},
  T:(W,H)=>{const a=Math.round(W/300)*100,y=Math.round(H/200)*100;return [[0,0],[W,0],[W,y],[W-a,y],[W-a,H],[a,H],[a,y],[0,y]]}};
 const icon=k=>{const p=SH[k](3000,2400);return '<svg viewBox="-200 -200 3400 2800" width="52" height="44" aria-hidden="true"><path d="M'+p.map(q=>q.join(' ')).join('L')+'Z" fill="none" stroke="currentColor" stroke-width="190" stroke-linejoin="round"/></svg>'};
 /* v119: 방과 벽은 m로 보여 줌(줄자·거리 측정기 단위). 적을 때는 12.8(m)과 12800(mm)을 모두 받음: 단위가 없으면 100보다 작은 수를 m로 봄. 못 읽으면 NaN */
 const toMM=v=>{const m=/^(\d*\.?\d+)(m|cm|mm)?$/i.exec(String(v).replace(/[,\s]/g,''));if(!m)return NaN;const n=+m[1],u=(m[2]||(n<100?'m':'mm')).toLowerCase();return Math.round(n*({m:1000,cm:10,mm:1})[u])},asM=n=>String(+(n/1000).toFixed(3));
 const okRooms=v=>v==null||Array.isArray(v)&&v.length<=60&&new Set(v.map(r=>r?.id)).size===v.length&&v.every(r=>r&&/^[\w-]{1,40}$/.test(r.id)&&typeof r.n==='string'&&r.n.length<=40&&typeof r.f==='string'&&r.f.length<=20&&valid(r.p)&&Array.isArray(r.d)&&r.d.length<=60&&r.d.every(z=>z&&[z.x,z.y,z.w].every(Number.isFinite)&&z.w>=100&&z.w<=20000));
 const parked=o=>o.k==='서가'&&o.x>=PARK;
 const mm=(o,fp)=>{const q=fp(o);return {x:q.x*U,y:q.y*U,w:q.w*U,h:q.h*U}};
 const roomOf=(rooms,b)=>rooms.find(r=>inside(r.p,b.x+b.w/2,b.y+b.h/2));
 const park=(o,i)=>{o.x=PARK+i%20*45;o.y=Math.floor(i/20)};
 const floorNo=f=>{const m=/(\d+)/.exec(f),n=m?+m[1]:1;return /지하|^B/i.test(f)?-n:n};
 const floors=rooms=>[...new Set(rooms.map(r=>r.f))].sort((a,b)=>floorNo(a)-floorNo(b)||a.localeCompare(b));
 /* 층마다 아래로 따로 두어 다른 층의 방이 겹치지 않게 함. 방 안의 것도 같이 옮김. cur 층이 옮겨진 거리를 돌려줌 */
 function arrange(d,fp,cur,at){const own=new Map(),out115=Object.create(null);for(const o of d.objects){if(parked(o))continue;
   /* v119: 층들은 좌표로만 떨어져 있어, 한 층의 방을 키우면 잠깐 겹친 자리에서 다른 층 서가가 이 방 것이 되었음 → at(o)가 알려 준 층의 방만 봄 */
   const fl=at?.(o),mine=d.rooms112.filter(q=>q.f===fl),rs=mine.length?mine:d.rooms112,r=roomOf(rs,mm(o,fp));if(r)own.set(o,r.id);else{/* v115: 방 밖에 둔 기둥·메모가 제자리에 남아 다른 층에 섞였음 → 가장 가까운 방의 층을 따라감 */const b=mm(o,fp),far=q=>Math.hypot(Math.max(q.x-b.x-b.w,b.x-q.x-q.w,0),Math.max(q.y-b.y-b.h,b.y-q.y-q.h,0));let n=null,m=Infinity;for(const q of rs){const e=far(box(q.p));if(e<m){m=e;n=q}}if(n){own.set(o,n.id);(out115[n.f]??=[]).push(b)}}}
  let y=U,move=[0,0];for(const f of floors(d.rooms112)){const rs=d.rooms112.filter(r=>r.f===f),bs=[...rs.map(r=>box(r.p)),...(out115[f]||[])],x0=Math.min(...bs.map(b=>b.x)),y0=Math.min(...bs.map(b=>b.y)),h=Math.max(...bs.map(b=>b.y+b.h))-y0,dx=Math.round(U-x0),dy=Math.round(y-y0);
   if(dx||dy){const ids=new Set(rs.map(r=>r.id));for(const r of rs){r.p=r.p.map(q=>[q[0]+dx,q[1]+dy]);r.d=r.d.map(z=>({...z,x:z.x+dx,y:z.y+dy}))}for(const [o,id] of own)if(ids.has(id)){o.x+=dx/U;o.y+=dy/U}}
   if(f===cur)move=[dx,dy];y+=h+GAP}return move}
 /* 문 앞 90cm는 비움 */
 const doorway=(r,z)=>{const q=near(r,z.x,z.y),e=q.e,nx=-e.dy,ny=e.dx,D=900;return e.h?{x:z.x-z.w/2,y:ny>0?z.y:z.y-D,w:z.w,h:D}:{x:nx>0?z.x:z.x-D,y:z.y-z.w/2,w:D,h:z.w}};
 /* 서가 줄 채우기: 한 묶음(위에서 아래로) → 중앙 통로 → 다음 묶음. 기둥·문 앞·벽에 걸리면 비켜서 놓고 서가를 잘라내지 않음(등록된 칸이 사라지지 않게) */
 function plan(r,blocks,queue,o){const all=[];while(all.length<queue.length){const g=o.aisle,near=all.map(b=>({x:b.x-g,y:b.y-g,w:b.w+g*2,h:b.h+g*2})),got=sweep(r,[...blocks,...near],queue.slice(all.length),o);if(!got.length)break;all.push(...got)}return all}
 function sweep(r,blocks,queue,o){const A=o.area,out=[],step=Math.max(A.w,A.h)>40000?200:100,flat=o.dir==='h',X=flat?A.w:A.h,Y=flat?A.h:A.w,ru=flat?o.right:o.down,rv=flat?o.down:o.right;
  const put=(u,v,L,D)=>{const a=ru?X-u-L:u,b=rv?Y-v-D:v;return flat?{x:A.x+a,y:A.y+b,w:L,h:D}:{x:A.x+b,y:A.y+a,w:D,h:L}};
  const free=q=>holds(r.p,q)&&!blocks.some(b=>hits(b,q));
  let i=0,u=0;while(i<queue.length&&u<X){let v=0,wide=0,run=0;
   while(i<queue.length){const s=queue[i],L=s.length,D=s.depth;if(v+D>Y+1||u+L>X+1)break;const q=put(u,v,L,D);
    if(free(q)){out.push(q);wide=Math.max(wide,L);i++;run++;const nx=queue[i];v+=D+(s.drive&&nx?.drive&&run%o.per?50:o.aisle)}else{v+=step;run=0}}
   u+=wide?wide+o.main:step}
  return out}
 /* ---- 그리기 화면 ---- */
 function open(ctx){
  const {footprint:fp,spec,order,profile}=ctx,D=clone(ctx.doc);D.rooms112??=[];
  const undo=[],redo=[],dlg=document.createElement('dialog');dlg.id='room112';dlg.setAttribute('aria-label','배치도 그리기');
  dlg.innerHTML='<header><b>배치도 그리기</b><div class="floors112" role="group" aria-label="층"></div><span class="grow112"></span><button type="button" class="btn s" data-a="undo">되돌리기</button><button type="button" class="btn s" data-a="redo">다시 실행</button><button type="button" class="btn" data-a="cancel">취소</button><button type="button" class="btn p" data-a="done">완료 · 저장</button></header>'
   +'<div class="body112"><div class="stage112"><svg tabindex="0" role="img" aria-label="방 배치도"></svg><div class="tools112"><button type="button" class="btn" data-a="new">＋ 방 추가</button><button type="button" class="btn" data-a="fit">전체 보기</button><button type="button" class="btn" data-a="in" aria-label="확대">＋</button><button type="button" class="btn" data-a="out" aria-label="축소">－</button></div></div><aside></aside></div><p class="msg112" role="status"></p>';
  document.body.append(dlg);dlg.showModal();
  const q=s=>dlg.querySelector(s),svg=q('svg'),side=q('aside'),msg=t=>q('.msg112').textContent=t||'';
  let floor='',sel=null,mode='',end=true,V={s:.05,x:0,y:0},live=null,guides=[],fill=null,ghost=[],shape='rect',changed=false;
  const R=()=>D.rooms112,here=()=>R().filter(r=>r.f===floor),room=id=>R().find(r=>r.id===id),cur=()=>sel?.room?room(sel.room):null;
  const racks=()=>D.objects.filter(o=>o.k==='서가'),waiting=()=>{const w=new Set(D.objects.filter(parked));return [...order(D).filter(o=>w.has(o)),...[...w].filter(o=>!order(D).includes(o))]};
  /* v113: 두 방이 겹친 자리의 서가는 어느 방 것인지 알 수 없음 → 한 방을 지우거나 옮길 때 딸려 가지 않게 뺌 */
  const inRoom=r=>D.objects.filter(o=>!parked(o)&&roomOf([r],mm(o,fp))&&!R().some(z=>z!==r&&z.f===r.f&&roomOf([z],mm(o,fp)))),clashes=()=>{const L=R();let n=0;for(let i=0;i<L.length;i++)for(let j=0;j<i;j++)if(L[i].f===L[j].f&&overlap(L[i].p,L[j].p))n++;return n};
  /* 물건이 지금 속한 방(없으면 가장 가까운 방의 층) */
  const homeOf=o=>{const b=mm(o,fp),r=roomOf(R(),b);if(r)return {id:r.id,f:r.f};let n=null,m=Infinity;for(const v of R()){const q=box(v.p),e=Math.hypot(Math.max(q.x-b.x-b.w,b.x-q.x-q.w,0),Math.max(q.y-b.y-b.h,b.y-q.y-q.h,0));if(e<m){m=e;n=v}}return n&&{f:n.f}};
  const stray=()=>R().length?racks().filter(o=>!parked(o)&&!roomOf(R(),mm(o,fp))):[];
  const snap=()=>JSON.stringify({r:D.rooms112,o:D.objects,b:D.room44});
  const load=s=>{const v=JSON.parse(s);D.rooms112=v.r;D.objects=v.o;if(v.b)D.room44=v.b;else delete D.room44};
  function commit(fn){const before=snap(),keep=sel,was=floor,c0=clashes(),home=new Map(D.objects.filter(o=>!parked(o)).map(o=>[o,homeOf(o)])),back=()=>{load(before);sel=keep;floor=was};if(fn()===false){back();return false}
   /* v113: 방이 겹치면 겹친 자리의 서가가 어느 방 것인지 섞여, 한 방을 지울 때 다른 방 서가까지 빠졌음 → 겹치게 놓이면 제자리로 */
   if(clashes()>c0){back();msg('다른 방과 겹쳐서 제자리로 돌려놓았습니다. 빈 곳에 놓거나 옆 방을 먼저 옮기세요.');draw();return false}const m=R().length?arrange(D,fp,floor,o=>{if(!home.has(o))return floor;const h=home.get(o);return (h?.id&&room(h.id)||h)?.f}):[0,0];
   /* 벽 가까이에서 돌리거나 끌면 0보다 작은 자리가 되어 저장이 막히므로 안으로 맞춤 */
   for(const o of D.objects)if(!parked(o)){o.x=Math.max(0,o.x);o.y=Math.max(0,o.y)}
   if(!okRooms(R())||R().some(r=>{const b=box(r.p);return b.x+b.w>4e6||b.y+b.h>4e6})){const many=R().length>60;back();msg(many?'방은 60개까지 놓을 수 있습니다.':'방이 너무 멀리 떨어집니다. 가까이 놓으세요.');draw();return false}
   V.x-=m[0]*V.s;V.y-=m[1]*V.s;if(snap()===before)return true;undo.push({s:before,sel:keep,floor:was,m});if(undo.length>60)undo.shift();redo.length=0;changed=true;stash();if(keep===sel)check();draw();return true}
  function check(){if(sel?.room&&!room(sel.room)||sel?.obj!=null&&!D.objects[sel.obj]||sel?.wall!=null&&sel.wall>=cur().p.length||sel?.door!=null&&!cur().d[sel.door])sel=room(sel.room)?{room:sel.room}:null;/* v119: 되돌리면 방 고름까지 풀렸음 */if(!floors(R()).includes(floor)){floor=floors(R())[0]||'';fit()}}
  /* v119: 되돌리면 고른 것의 번호가 다른 기둥·벽을 가리켜 엉뚱한 것이 지워졌음 → 고른 것과 층도 그때로 */
  function step(from,to,k){if(!from.length)return;const v=from.pop(),f=floor;to.push({s:snap(),sel,floor,m:v.m});load(v.s);sel=v.sel;floor=v.floor;V.x+=k*v.m[0]*V.s;V.y+=k*v.m[1]*V.s;stash();stop();check();if(floor!==f)fit();aim();draw()}
  const stop=()=>{mode='';fill=null;ghost=[]};
  /* v119: 벽을 새로 고를 때마다 오른쪽(아래쪽) 끝이 움직이게. 전에는 도는 방향을 따라가 아래 벽은 왼쪽이 움직였고, 앞 벽에서 고른 쪽이 남았음 */
  const aim=()=>{if(sel?.wall!=null){const e=edge(cur().p,sel.wall);end=(e.h?e.dx:e.dy)>0}};
  const put=r=>{const i=R().findIndex(x=>x.id===r.id);R()[i]=r};
  const nid=()=>'r'+now().toString(36)+Math.random().toString(36).slice(2,6);
  const S=(x,y)=>[x*V.s+V.x,y*V.s+V.y],W=(x,y)=>[(x-V.x)/V.s,(y-V.y)/V.s];
  function fit(only){const rs=only?[only]:here(),b=svg.getBoundingClientRect();if(!rs.length){V={s:.05,x:40,y:40};return}const B=rs.map(r=>box(r.p)),x=Math.min(...B.map(v=>v.x)),y=Math.min(...B.map(v=>v.y)),w=Math.max(...B.map(v=>v.x+v.w))-x,h=Math.max(...B.map(v=>v.y+v.h))-y,top=44,low=104;V.s=Math.max(.004,Math.min((b.width-150)/w,(b.height-top-low)/h,.25));V.x=(b.width-w*V.s)/2-x*V.s;V.y=top+(b.height-top-low-h*V.s)/2-y*V.s} /* 아래 104px는 단추와 벽 숫자 자리 */
  const T=(x,y,t,size=14,c='#17394b',a='middle',x2='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="'+a+'" '+x2+'>'+esc(t)+'</text>';
  const num=n=>Math.round(n).toLocaleString();
  function draw(){
   svg.innerHTML=picture();panel();q('[data-a=undo]').disabled=!undo.length;q('[data-a=redo]').disabled=!redo.length;
   const F=floors(R());q('.floors112').innerHTML=F.length>1?F.map(f=>'<button type="button" class="chip sm" data-floor="'+esc(f)+'" aria-pressed="'+(f===floor)+'">'+esc(f)+' · 방 '+R().filter(r=>r.f===f).length+'</button>').join(''):'';
  }
  function picture(){const out=[],B=svg.getBoundingClientRect(),g=1000*V.s;
   if(g>=9){const x0=((V.x%g)+g)%g,y0=((V.y%g)+g)%g;let d='';for(let x=x0;x<B.width;x+=g)d+='M'+x+' 0V'+B.height;for(let y=y0;y<B.height;y+=g)d+='M0 '+y+'H'+B.width;out.push('<path d="'+d+'" stroke="#dde7ea" stroke-width="1"/>')}
   const rooms=here().map(r=>live?.room?.id===r.id?live.room:r),clash=new Set();
   for(let i=0;i<rooms.length;i++)for(let j=i+1;j<rooms.length;j++)if(overlap(rooms[i].p,rooms[j].p)){clash.add(rooms[i].id);clash.add(rooms[j].id)}
   for(const r of rooms){const on=sel?.room===r.id,P=r.p.map(v=>S(...v));out.push('<path d="M'+P.map(v=>v.join(' ')).join('L')+'Z" fill="'+(clash.has(r.id)?'#fde8e4':'#fff')+'" stroke="'+(clash.has(r.id)?'#b33621':mode==='door'?'#0b6b60':'#36505e')+'" stroke-width="'+(mode==='door'?9:on?6:5)+'" stroke-linejoin="miter" data-floorhit="'+r.id+'"/>')}
   const vis=o=>{const b=mm(o,fp);if(live?.objs?.has(o)){b.x+=live.dx;b.y+=live.dy}return b},ids=new Set(rooms.map(r=>r.id)),bs=new Map();
   for(const o of D.objects){if(parked(o))continue;const own=live?.objs?.has(o)?here()[0]:roomOf(R(),mm(o,fp));if(own&&!ids.has(own.id))continue;bs.set(o,vis(o))}
   const rk=[...bs].filter(([o])=>o.k==='서가'),bad=new Set();for(const [o,b] of rk){if(rooms.length&&!rooms.some(r=>holds(r.p,b)))bad.add(o);for(const [p,c] of bs)if(p!==o&&!['메모','화살표'].includes(p.k)&&hits(b,c))bad.add(o)}
   for(const [o,b] of bs){const i=D.objects.indexOf(o),on=sel?.obj===i,[x,y]=S(b.x,b.y),w=b.w*V.s,h=b.h*V.s,rack=o.k==='서가',c=bad.has(o)?'#b33621':rack?(o.dup44?'#7a5a12':'#0b6b60'):'#52697d',tall=h>w*1.2,size=Math.min(15,(tall?w:h)*.7,(tall?h:w)/Math.max(2,o.t.length)*1.5);
    out.push('<g data-obj="'+i+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(rack?(bad.has(o)?'#fde8e4':o.dup44?'#fbf1d9':'#d8efe9'):o.k==='기둥'?'#52697d':'#e8eef2')+'" stroke="'+(on?'#ea8b18':c)+'" stroke-width="'+(on?4:1.5)+'" '+(o.dup44?'stroke-dasharray="5 3"':'')+'/>'
     +(size>=8?T(x+w/2,y+h/2,o.t,size,o.k==='기둥'?'#fff':c,'middle','font-weight="700" dominant-baseline="central"'+(tall?' transform="rotate(-90 '+(x+w/2)+' '+(y+h/2)+')"':'')):'')
     +'<rect x="'+(x-Math.max(0,(30-w)/2))+'" y="'+(y-Math.max(0,(30-h)/2))+'" width="'+Math.max(w,30)+'" height="'+Math.max(h,30)+'" fill="transparent"/></g>')}
   const dims=[];for(const r of rooms){const on=sel?.room===r.id&&sel.obj==null,alone=rooms.length===1;
    r.d.forEach((z,i)=>{const e=near(r,z.x,z.y).e,[x,y]=S(z.x,z.y),w=z.w*V.s/2,act=on&&sel.door===i,l=e.h?['M'+(x-w)+' '+y+'H'+(x+w)]:['M'+x+' '+(y-w)+'V'+(y+w)];
     out.push('<path d="'+l+'" stroke="#fff" stroke-width="7"/><path d="'+l+'" stroke="'+(act?'#ea8b18':'#c98a1b')+'" stroke-width="'+(act?6:3)+'"/>'+T(x+(e.h?0:12),y+(e.h?-9:4),'문',12,'#8a5a00',e.h?'middle':'start')+'<path data-door="'+r.id+':'+i+'" d="'+l+'" stroke="transparent" stroke-width="30" stroke-linecap="round"/>')});
    for(let i=0;i<r.p.length;i++){const e=edge(r.p,i),a=S(...e.a),b=S(...e.b),act=on&&sel.wall===i,mv=on&&sel.wall!=null&&(end?(sel.wall+1)%r.p.length:(sel.wall+r.p.length-1)%r.p.length)===i;
     if(act||mv)out.push('<path d="M'+a.join(' ')+'L'+b.join(' ')+'" stroke="'+(act?'#0b6b60':'#ea8b18')+'" stroke-width="8" '+(mv&&!act?'stroke-dasharray="10 6"':'')+'/>');
     out.push('<path data-wall="'+r.id+':'+i+'" d="M'+a.join(' ')+'L'+b.join(' ')+'" stroke="transparent" stroke-width="26"/>');
    }
    if(on||alone)dims.push(...r.p.map((_,i)=>({r,i,e:edge(r.p,i),act:on&&sel.wall===i})));
    const b=box(r.p),spot=label(r),[x0,y0]=S(...spot),t=(on?'✥ ':'')+r.n,w=[...t].reduce((s,c)=>s+(c.charCodeAt(0)>255?13:8),0)+18;
    /* v119: 이름표가 구석의 서가를 가렸음 → 위쪽 벽이 넉넉하고 그 위에 다른 방이 없으면 벽 바깥에 */
    const top=edge(r.p,near(r,spot[0]+60,spot[1]).i),free=top.h&&top.len*V.s>w*2+50&&!rooms.some(o=>o!==r&&hits(box(o.p),{x:spot[0],y:spot[1]-44/V.s,w:w/V.s,h:40/V.s})),x=x0-(free?9:0),y=y0-(free?42:0);if(b.w*V.s>30)out.push('<g data-name="'+r.id+'" style="cursor:'+(on?'move':'pointer')+'"><rect x="'+(x+7)+'" y="'+(y+7)+'" width="'+Math.max(w,44)+'" height="28" rx="7" fill="'+(on?'#0b6b60':'#eaf2f0')+'" stroke="#0b6b60"/>'+T(x+16,y+26,t,13,on?'#fff':'#0b4f47','start','font-weight="700"')+'</g>')}
   const laid=[];for(const {r,i,e,act} of dims.filter(d=>d.act||d.e.len*V.s>34).sort((a,b)=>b.act-a.act||b.e.len-a.e.len)){const a=S(...e.a),b=S(...e.b),t=asM(e.len)+' m',w=t.length*8.4+16;let x=(a[0]+b[0])/2+e.dy*(w/2+9),y=(a[1]+b[1])/2-e.dx*20;
    /* v119: 벽 바깥 자리가 다른 숫자와 겹치면 벽 안쪽에 */const spot2=[[x,y],[x-e.dy*(w+18),y+e.dx*40]].find(([a,b])=>!laid.some(z=>hits(z,{x:a-w/2,y:b-12,w,h:24})));if(!spot2)continue;[x,y]=spot2;const q={x:x-w/2,y:y-12,w,h:24};laid.push(q);
    out.push('<g data-dim="'+r.id+':'+i+'" style="cursor:pointer"><rect x="'+(x-Math.max(w,44)/2)+'" y="'+(y-18)+'" width="'+Math.max(w,44)+'" height="36" fill="transparent"/><rect x="'+q.x+'" y="'+q.y+'" width="'+w+'" height="24" rx="6" fill="'+(act?'#0b6b60':'#fff')+'" stroke="#0b6b60"/>'+T(x,y+5,t,14,act?'#fff':'#0b4f47','middle','font-weight="700"')+'</g>')}
   for(const b of ghost){const [x,y]=S(b.x,b.y);out.push('<rect x="'+x+'" y="'+y+'" width="'+b.w*V.s+'" height="'+b.h*V.s+'" fill="#0b6b60" fill-opacity=".28" stroke="#0b6b60" stroke-width="1.5" stroke-dasharray="4 3" pointer-events="none"/>')}
   if(fill?.area&&fill.drawn){const a=fill.area,[x,y]=S(a.x,a.y);out.push('<rect x="'+x+'" y="'+y+'" width="'+a.w*V.s+'" height="'+a.h*V.s+'" fill="none" stroke="#ea8b18" stroke-width="2" stroke-dasharray="8 5" pointer-events="none"/>')}
   for(const v of guides){const p=v.x!=null?S(v.x,0):S(0,v.y);out.push('<path d="'+(v.x!=null?'M'+p[0]+' 0V'+B.height:'M0 '+p[1]+'H'+B.width)+'" stroke="#d0420c" stroke-width="1.5" stroke-dasharray="6 4" pointer-events="none"/>')}
   if(sel?.obj!=null&&!fill){const o=D.objects[sel.obj],b=bs.get(o);if(b&&o.k!=='메모')for(const g of gaps(o,b,bs,rooms)){const p=S(...g.a),z=S(...g.b),mx=(p[0]+z[0])/2,my=(p[1]+z[1])/2;if(Math.hypot(z[0]-p[0],z[1]-p[1])<24)continue;const t=num(g.n)+' mm',w=t.length*8+10,c=g.rack&&g.n<700?'#b33621':'#8a5a00';out.push('<path d="M'+p.join(' ')+'L'+z.join(' ')+'" stroke="'+c+'" stroke-width="1.5" pointer-events="none"/><rect x="'+(mx-w/2)+'" y="'+(my-10)+'" width="'+w+'" height="20" rx="5" fill="#fff" stroke="'+c+'" pointer-events="none"/>'+T(mx,my+5,t,13,c,'middle','font-weight="700" pointer-events="none"'))}}
   if(!R().length)out.push(T(B.width/2,26,bs.size?'지금 서가 배치 · 방은 아직 없습니다':'방 모양을 고르면 여기에 그려집니다',16));
   if(rooms.length&&g>=9)out.push(T(B.width-10,20,'모눈 한 칸 1 m',12,'#52697d','end','pointer-events="none"'));
   return out.join('')}
  /* 이름표를 놓을 방 안의 왼쪽 위 구석 */
  const label=r=>r.p.filter(v=>inside(r.p,v[0]+60,v[1]+60)).sort((a,b)=>a[1]-b[1]||a[0]-b[0])[0]||r.p[0];
  /* 고른 것에서 네 방향으로 가장 가까운 벽·서가까지 */
  function gaps(o,b,bs,rooms){const r=roomOf(rooms,b);if(!r)return [];const cx=b.x+b.w/2,cy=b.y+b.h/2,res=[];
   for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const from=dx<0?b.x:dx>0?b.x+b.w:dy<0?b.y:b.y+b.h;let n=Infinity,rack=false;const see=(lo,hi,face,k)=>{const d=(face-from)*(dx||dy),a=dx?b.y:b.x,z=a+(dx?b.h:b.w);if(d>=-1&&d<n&&lo<z-1&&hi>a+1){n=d;rack=k}};
    for(let i=0;i<r.p.length;i++){const e=edge(r.p,i);if(dx?!e.h:e.h){const k=dx?1:0;see(Math.min(e.a[k],e.b[k]),Math.max(e.a[k],e.b[k]),dx?e.a[0]:e.a[1],false)}}
    for(const [p,c] of bs)if(p!==o&&!['메모','화살표'].includes(p.k))see(dx?c.y:c.x,dx?c.y+c.h:c.x+c.w,dx<0?c.x+c.w:dx>0?c.x:dy<0?c.y+c.h:c.y,p.k==='서가');
    if(Number.isFinite(n))res.push(dx?{n,rack,a:[from,cy],b:[from+dx*n,cy]}:{n,rack,a:[cx,from],b:[cx,from+dy*n]})}return res}
  /* ---- 옆 칸 ---- */
  const F=(l,a,v,x='')=>'<label>'+l+'<input data-i="'+a+'" value="'+esc(v)+'" '+x+'></label>',NUM='inputmode="numeric" type="number" step="50" min="0"',LEN='inputmode="decimal" autocomplete="off"',READ='<p class="sm mut" data-read></p>';
  /* v119: 적은 길이를 어떻게 읽었는지 바로 보여 줌 */
  const span=(k,lo)=>{const n=toMM(val(k));return n>=lo&&n<=100000?n:null};
  const read=()=>{const p=q('[data-read]');if(!p)return;const w=q('[data-i=nw]')?[span('nw',1000),span('nh',1000)]:[span('len',MIN)];p.textContent=w.includes(null)?'숫자로 적으세요. 12.8은 12.8 m, 12800은 12,800 mm로 읽습니다.':w.length>1?'가로 '+asM(w[0])+' m, 세로 '+asM(w[1])+' m로 그립니다.':asM(w[0])+' m ('+num(w[0])+' mm)'};
  /* v119: 그리는 순서. 누르면 그 일로 바로 감 */
  const steps=r=>{const o=sel?.obj!=null?D.objects[sel.obj]:null,at=mode==='new'||!r?0:fill||o?.k==='서가'?3:mode==='door'||sel.door!=null||o?2:sel.wall!=null?1:0;return '<div class="steps112" role="group" aria-label="그리는 순서">'+[['up','방'],['walls','벽 길이'],['pickdoor','문·기둥'],['fill','서가']].map(([a,t],i)=>'<button type="button" class="btn" data-a="'+a+'"'+(at===i?' aria-current="step"':'')+(r&&mode!=='new'?'':' disabled')+'><b>'+(i+1)+'</b>'+t+'</button>').join('')+'</div>'};
  const FLOORS='<datalist id="floors112">'+['지하 2층','지하 1층','1층','2층','3층','4층'].map(f=>'<option value="'+f+'">').join('')+'</datalist>';
  const Bt=(a,t,c='',x='')=>'<button type="button" class="btn '+c+'" data-a="'+a+'" '+x+'>'+t+'</button>';
  /* v119: 칸을 고치고 바로 단추를 누르면, 누르는 사이 옆 칸이 다시 그려져 그 누름이 사라졌음 → 누름이 끝난 뒤에 그림 */
  let press=0,late=false;const calm=()=>{press=0;if(late&&dlg.isConnected)panel()};
  dlg.addEventListener('pointerdown',e=>{const a=document.activeElement;clearTimeout(press);press=e.target.closest('button')&&a!==e.target&&side.contains(a)&&a.matches('input,select')?-1:0},true);
  for(const t of ['pointerup','pointercancel'])dlg.addEventListener(t,()=>{if(press===-1)press=setTimeout(calm,400)},true);
  function panel(){if(press){late=true;return}late=false;const r=cur(),w=waiting(),lost=stray(),h=r||!R().length?[steps(r)]:[];
   if(mode==='new'||!R().length){h.push('<h3>방 모양 고르기</h3><div class="shapes112" role="group" aria-label="방 모양">'+[['rect','네모'],['L','ㄱ자'],['U','ㄷ자'],['T','ㅜ자']].map(([k,t])=>'<button type="button" class="btn" data-shape="'+k+'" aria-pressed="'+(shape===k)+'">'+icon(k)+t+'</button>').join('')+'</div><div class="pair112">'+F('가로','nw',dlg.dataset.nw??'10',LEN)+F('세로','nh',dlg.dataset.nh??'8',LEN)+'</div>'+READ+'<div class="pair112">'+F('방 이름','nn',dlg.dataset.nn||'제'+(R().length+1)+'서고','maxlength="40"')+F('층','nf',dlg.dataset.nf||floor||'1층','maxlength="20" list="floors112"')+'</div>'+FLOORS+''
     +(!R().length&&racks().some(o=>!parked(o))?'<hr>'+Bt('wrap','지금 서가 배치를 둘러싸는 방 만들기')+'<p class="sm mut">도면에서 서가 자리를 이미 맞춰 두었을 때 씁니다. 모양을 골라 새로 놓으면 서가는 ‘아직 놓지 않은 서가’로 옮겨집니다.</p>':'')+'<div class="foot112"><p class="sm mut">대강 적어도 됩니다. 놓은 뒤 벽마다 고칩니다.</p><div class="row112">'+(R().length?Bt('stop','닫기'):'')+Bt('make','이 방 놓기','p')+'</div></div>')}
   else if(mode==='door')h.push('<h3>문·기둥</h3><p>그림에서 <b>문이 있는 벽</b>을 누르세요. 누른 자리에 문이 달립니다.</p><div class="row112">'+Bt('column','기둥 놓기')+Bt('up','그만')+'</div>');
   else if(fill){const n=waiting().length;h.push('<h3>'+esc(r.n)+' · 서가 채우기</h3><p class="sm">'+(fill.drawn?'주황 점선 안에만 채웁니다.':'방 전체에 채웁니다.')+' 방 안을 끌면 그만큼만 채웁니다.</p><div class="row112" role="group" aria-label="서가 방향">'+[['h','가로로 길게'],['v','세로로 길게']].map(([k,t])=>'<button type="button" class="chip" data-dir="'+k+'" aria-pressed="'+(fill.dir===k)+'">'+t+'</button>').join('')+'</div>'
     +stepper('서가 수','n',fill.n,1,Math.max(1,n+(fill.plan?200:0)))+stepper('서가 사이 통로 mm','aisle',fill.aisle,0,5000,50)+stepper('묶음 사이 중앙 통로 mm','main',fill.main,0,8000,100)
     +(waiting().some(o=>spec(o).drive)?stepper('이동식: 몇 줄마다 통로','per',fill.per,1,20):'')
     +'<label>1번 서가를 둘 구석<select data-i="corner">'+[['00','왼쪽 위'],['10','오른쪽 위'],['01','왼쪽 아래'],['11','오른쪽 아래']].map(([k,t])=>'<option value="'+k+'"'+(k===fill.corner?' selected':'')+'>'+t+'</option>').join('')+'</select></label>'
     +'<label class="check112"><input type="checkbox" data-i="plan"'+(fill.plan?' checked':'')+'> 모자라면 계획용 서가로 채우기</label>'+(fill.plan?stepper('계획용 서가 련 수','bays',fill.bays,1,16):'')
     +'<p class="sm mut">기둥, 문 앞 90cm, 벽은 비켜서 놓습니다. 국가기록원 기준(NAK 11:2025)의 권장 통로는 서가 사이 700~1,000mm, 중앙 통로 1,500~2,000mm입니다.'+(fill.aisle<700||fill.main<1500?' <b>지금 값은 권고보다 좁습니다.</b>':'')+'</p><div class="foot112"><p class="note112" role="status"><b>'+ghost.length+'개</b>가 들어갑니다'+(fill.miss>0?'. '+fill.miss+'개는 자리가 모자랍니다':'')+(fill.first?'<br><span class="sm">'+esc(fill.first)+'</span>':'')+'</p><div class="row112">'+Bt('stop','취소')+Bt('place','이대로 놓기','p',ghost.length?'':'disabled')+'</div></div>')}
   else if(sel?.wall!=null){const e=edge(r.p,sel.wall),side=k=>{const a=e.h?(k?e.dx:-e.dx):(k?e.dy:-e.dy);return e.h?(a>0?'오른쪽':'왼쪽'):(a>0?'아래쪽':'위쪽')};h.push('<h3>벽 길이</h3><div class="pair112">'+F('길이','len',asM(e.len),LEN)+Bt('setlen','적용','p')+'</div>'+READ+'<div class="row112" role="group" aria-label="움직일 쪽">'+((e.h?e.dx:e.dy)>0?[0,1]:[1,0]).map(k=>'<button type="button" class="chip" data-end="'+k+'" aria-pressed="'+(end===!!k)+'">'+side(k)+'이 움직임</button>').join('')+'</div><p class="sm mut">주황 점선 벽이 움직입니다. 고른 벽은 끌어서 옮길 수도 있습니다.</p>'+Bt('nextwall','다음 벽 ▶')+'<div class="row112">'+Bt('door','문 달기')+Bt('dent','안으로 들이기')+Bt('bump','밖으로 내기')+'</div>'+Bt('up','방 전체 보기'))}
   else if(sel?.door!=null){const z=r.d[sel.door];h.push('<h3>문</h3>'+F('너비 mm','dw',z.w,NUM)+'<p class="sm mut">문을 끌면 벽을 따라 움직이고 다른 벽으로도 옮겨집니다.</p><div class="row112">'+Bt('deldoor','문 지우기')+Bt('up','방 전체 보기')+'</div>')}
   else if(sel?.obj!=null){const o=D.objects[sel.obj],b=mm(o,fp),rack=o.k==='서가',gone=ctx.gone?.(o);h.push('<h3>'+esc(o.t)+(o.dup44?' <span class="sm mut">계획용</span>':'')+'</h3>'+(gone?'<div class="warn112"><b>[서가·칸]에 없는 서가입니다.</b> 이름을 바꾸거나 지운 서가이면 [지우기]를 누르세요.</div>':'')+(rack?'<p class="sm">'+spec(o).bays+'련 '+spec(o).levels+'칸 · '+num(b.w)+' × '+num(b.h)+' mm</p>':'<div class="pair112">'+F('가로 mm','ow',b.w,NUM)+F('세로 mm','oh',b.h,NUM)+'</div>')+'<p class="sm mut">끌어서 옮깁니다. 벽과 옆 서가에 줄이 맞으면 붙습니다. 화살표 키는 50mm씩 움직입니다.</p><div class="row112">'+(rack?Bt('turn','90° 돌리기')+(o.dup44?'':Bt('unplace','방에서 빼기'))+(o.dup44||gone?Bt('delobj','지우기'):''):Bt('copyobj','복제')+Bt('delobj','지우기'))+'</div>')}
   else if(r){const c=inRoom(r),rk=c.filter(o=>o.k==='서가');h.push('<h3>방</h3><div class="pair112">'+F('방 이름','rn',r.n,'maxlength="40"')+F('층','rf',r.f,'maxlength="20" list="floors112"')+'</div>'+FLOORS+'<p class="sm">넓이 '+(area(r.p)/1e6).toFixed(1)+'㎡ · 서가 '+rk.length+'개 · 문 '+r.d.length+'개</p>'+Bt('fill','서가 채우기','p')+'<div class="row112">'+Bt('pickdoor','문 달기')+Bt('column','기둥 놓기')+Bt('rotroom','90° 돌리기')+Bt('fliproom','좌우 뒤집기')+Bt('copyroom','방 복제')+(rk.length?Bt('clearroom','서가 모두 빼기'):'')+Bt('delroom','방 지우기')+'</div><p class="sm mut">벽이나 숫자를 누르면 길이를 고칩니다. 초록 이름표를 끌면 방이 안의 것과 함께 움직이고, 옆 방에 가까이 대면 붙습니다.</p>')}
   else h.push('<h3>'+esc(floor)+' · 방 '+here().length+'개</h3><p class="sm">방 이름을 눌러 고르세요.</p><div class="list112">'+here().map(x=>'<button type="button" class="btn" data-room="'+x.id+'">'+esc(x.n)+' · 서가 '+inRoom(x).filter(o=>o.k==='서가').length+'개</button>').join('')+'</div>');
   if(R().length&&!fill&&!mode){const hr=here(),dup=hr.filter(a=>hr.some(b=>b!==a&&overlap(a.p,b.p)));if(dup.length)h.push('<div class="warn112"><b>방이 서로 겹칩니다</b> '+dup.map(x=>esc(x.n)).join(', ')+'<br><span class="sm">초록 이름표를 끌어 떼어 놓으세요.</span></div>');if(lost.length)h.push('<div class="warn112"><b>방 밖에 있는 서가 '+lost.length+'개</b> '+Bt('gather','아직 놓지 않은 서가로','s')+'</div>');
    h.push('<section class="wait112"><h3>아직 놓지 않은 서가 '+w.length+'개</h3>'+(w.length?'<p class="sm mut">누르면 '+(r?'이 방':'고른 방')+'의 빈자리에 놓입니다.</p><div class="chips112">'+w.slice(0,120).map(o=>'<button type="button" class="chip sm" data-put="'+D.objects.indexOf(o)+'"'+(r?'':' disabled')+'>'+esc(o.t)+'</button>').join('')+(w.length>120?'<span class="sm">외 '+(w.length-120)+'개</span>':'')+'</div>':'<p class="sm mut">모두 놓았습니다.</p>')+'</section>')}
   const k=mode+JSON.stringify(sel),at=side.dataset.k===k?side.scrollTop:0;side.innerHTML=h.join('');side.scrollTop=at;side.dataset.k=k;read()}
  const stepper=(t,k,v,lo,hi,st=1)=>'<div class="step112"><span>'+t+'</span><button type="button" class="btn s" data-step="'+k+':'+-st+'" aria-label="'+t+' 줄이기"'+(v<=lo?' disabled':'')+'>－</button><input data-i="'+k+'" inputmode="numeric" type="number" min="'+lo+'" max="'+hi+'" value="'+v+'" aria-label="'+t+'"><button type="button" class="btn s" data-step="'+k+':'+st+'" aria-label="'+t+' 늘리기"'+(v>=hi?' disabled':'')+'>＋</button></div>';
  const LIM={n:[1,1000],aisle:[0,5000],main:[0,8000],per:[1,20],bays:[1,16]};
  function preview(){const r=cur();if(!r)return stop();const w=waiting(),B=box(r.p);
   const list=w.slice(0,fill.n).map(o=>({o,...spec(o)}));if(fill.plan)while(list.length<fill.n){const s={...profile(1),bays:fill.bays,length:fill.bays*900};list.push({s,...s})}
   const two=list.some(x=>x.faces===2&&!x.drive)?fill.aisle:100,[px,py]=fill.dir==='h'?[100,two]:[two,100];fill.area=fill.drawn||{x:B.x+px,y:B.y+py,w:B.w-px*2,h:B.h-py*2};fill.list=list;ghost=plan(r,blocks(r,fill.aisle),list,{area:fill.area,dir:fill.dir,aisle:fill.aisle,main:fill.main,per:fill.per,right:fill.corner[0]==='1',down:fill.corner[1]==='1'});fill.miss=list.length-ghost.length;
   const names=list.slice(0,ghost.length).filter(x=>x.o).map(x=>x.o.t);fill.first=names.length?names[0]+(names.length>1?' → '+names[names.length-1]+' 순서로 놓습니다':'')+(ghost.length>names.length?' · 계획용 '+(ghost.length-names.length)+'개':''):''}
  /* v119: 먼저 놓은 서가 옆에도 통로(gap)를 둠(전에는 두 번에 나눠 채우면 맞붙었음). 붙어 있는 옆방에 단 문 앞도 비움 */
  const blocks=(r,gap=0)=>[...inRoom(r).filter(o=>!['메모','화살표'].includes(o.k)).map(o=>{const b=mm(o,fp),g=o.k==='서가'?gap:0;return {x:b.x-g,y:b.y-g,w:b.w+g*2,h:b.h+g*2}}),
   ...R().filter(v=>v.f===r.f).flatMap(v=>v.d.filter(z=>v===r||near(r,z.x,z.y).d<=300).map(z=>doorway(r,v===r?z:{...z,...stick(r,z)})))];
  const seat=(o,b)=>{const s=spec(o),flat=Math.abs(b.w-s.length)<1&&b.w!==b.h||b.w>b.h&&Math.abs(b.h-s.depth)<1;o.w=flat?3:2;o.h=flat?2:3;o.x=b.x/U;o.y=b.y/U};
  const name2=(base,used)=>{let t=base,i=2;while(used.has(t))t=base.slice(0,36)+' '+i++;return t};
  function add(p,n,f){const same=R().filter(r=>r.f===f).map(r=>box(r.p)),loose=same.length?[]:D.objects.filter(o=>!parked(o)&&!roomOf(R(),mm(o,fp))).map(o=>mm(o,fp)),all=[...same,...loose],X=all.length?Math.max(...all.map(b=>b.x+b.w))+1000:U,Y=same.length?Math.min(...same.map(b=>b.y)):R().length?Math.max(...R().map(r=>{const b=box(r.p);return b.y+b.h}))+GAP:U;
   const r={id:nid(),n:name2(n,new Set(R().map(x=>x.n))),f,p:p.map(v=>[v[0]+X,v[1]+Y]),d:[]};R().push(r);floor=f;sel={room:r.id};return r}
  const val=a=>q('[data-i="'+a+'"]')?.value.trim()??'';
  function resize(r,next){if(!next){msg('이 크기로는 방 모양이 꼬입니다. 다른 쪽이 움직이게 하거나 값을 바꿔 보세요.');return false}put(next);if(sel?.wall>=next.p.length)sel={room:r.id};return true}
  function turnRoom(r,f){const c=inRoom(r),B=box(r.p),m=c.map(o=>[o,mm(o,fp)]);r.p=f.p(r.p.map(v=>[v[0]-B.x,v[1]-B.y]),B).map(v=>[v[0]+B.x,v[1]+B.y]);r.d=r.d.map(z=>{const [x,y]=f.q(z.x-B.x,z.y-B.y,B);return {...z,x:x+B.x,y:y+B.y}});
   for(const [o,b] of m){const [x,y]=f.q(b.x+b.w/2-B.x,b.y+b.h/2-B.y,B);if(f.turn)[o.w,o.h]=[o.h,o.w];const s=mm(o,fp);o.x=(x+B.x-s.w/2)/U;o.y=(y+B.y-s.h/2)/U}}
  /* v113: [완료 · 저장] 전에 앱이 닫히거나 새로 고침되면 그린 것이 모두 사라졌음 → 바꿀 때마다 이 기기에 적어 두고, 다시 열 때 이어 그림. exitRisk32가 changed112로 닫기 전에 물음 */
  const stash=()=>ctx.draft?.({rooms112:D.rooms112,objects:D.objects,...(D.room44?{room44:D.room44}:{}),...(D.plan42?{plan42:D.plan42}:{})});dlg.changed112=()=>changed;if(ctx.resumed)changed=true;
  /* 등록 서가는 ‘아직 놓지 않은 서가’로, 계획용 서가와 기둥은 지움 */
  const empty=L=>{const c=new Set(L.filter(o=>o.k!=='서가'||o.dup44));for(const o of L)if(!c.has(o))park(o,D.objects.indexOf(o));D.objects=D.objects.filter(o=>!c.has(o))};
  const act={
   undo:()=>step(undo,redo,1),redo:()=>step(redo,undo,-1),
   fit:()=>{fit();draw()},in:()=>zoom(1.35),out:()=>zoom(1/1.35),
   new:()=>{stop();mode='new';for(const k of ['nw','nh','nn','nf'])delete dlg.dataset[k];panel()},stop:()=>{stop();draw()},up:()=>{stop();sel={room:sel.room};draw()},
   walls:()=>{stop();sel={room:sel.room,wall:0};aim();draw()},pickdoor:()=>{stop();mode='door';sel={room:sel.room};draw()},
   nextwall:()=>{if(act.setlen()===false)return;const r=cur();sel={room:r.id,wall:((sel.wall??-1)+1)%r.p.length};aim();draw();const i=q('[data-i=len]');i.focus({preventScroll:true});i.select()},
   make:()=>{const w=span('nw',1000),h=span('nh',1000);if(w==null||h==null)return msg('가로와 세로를 1 m에서 100 m 사이로 적으세요. 예: 12.8');const n=val('nn')||'서고',f=val('nf')||'1층';if(!commit(()=>{if(!R().length){D.objects.forEach((o,i)=>{if(o.k==='서가')park(o,i)});delete D.room44}add(SH[shape](w,h),n,f)}))return;for(const k of ['nw','nh','nn','nf'])delete dlg.dataset[k];stop();fit();draw();msg('방을 놓았습니다. 벽이나 숫자를 누르면 길이를 고칩니다.')},
   wrap:()=>{commit(()=>{const b=D.objects.filter(o=>!parked(o)).map(o=>mm(o,fp)),B=D.room44?{x:0,y:0,w:D.room44.w,h:D.room44.h}:(()=>{const x=Math.min(...b.map(v=>v.x))-U,y=Math.min(...b.map(v=>v.y))-U;return {x,y,w:Math.max(...b.map(v=>v.x+v.w))+U-x,h:Math.max(...b.map(v=>v.y+v.h))+U-y}})();delete D.room44;floor=val('nf')||'1층';const r={id:nid(),n:val('nn')||'제1서고',f:floor,p:tidy(SH.rect(B.w,B.h).map(v=>[v[0]+B.x,v[1]+B.y])),d:[]};R().push(r);sel={room:r.id}});stop();fit();draw()},
   setlen:()=>{const r=cur(),n=span('len',MIN);if(n==null){msg('벽 길이를 0.1 m에서 100 m 사이로 적으세요. 예: 12.8');return false}
    const done=commit(()=>resize(r,setLen(r,sel.wall,n,end)||setLen(r,sel.wall,n,!end)));
    /* 벽을 늘려 방이 화면 밖으로 나가면 다시 맞춤 */const b=box(cur().p),[x,y]=S(b.x,b.y),v=svg.getBoundingClientRect();if(x<8||y<24||x+b.w*V.s>v.width-8||y+b.h*V.s>v.height-90){fit();draw()}return done},/* v119: 고른 쪽으로 안 되면 반대쪽을 움직여 봄 */
   door:()=>{const r=cur(),e=edge(r.p,sel.wall),z=stick(r,{x:(e.a[0]+e.b[0])/2,y:(e.a[1]+e.b[1])/2,w:900});if(!z)return msg('이 벽은 짧아서 문을 달 수 없습니다.');commit(()=>{r.d.push(z);sel={room:r.id,door:r.d.length-1}})},
   dent:()=>dent(false),bump:()=>dent(true),
   deldoor:()=>commit(()=>{cur().d.splice(sel.door,1);sel={room:sel.room}}),
   column:()=>{const r=cur(),B=box(r.p);commit(()=>{let b=null;for(const [fx,fy] of [[.5,.5],[.33,.5],[.66,.5],[.5,.33],[.5,.66],[.25,.25],[.75,.75],[.25,.75],[.75,.25]]){const c={x:Math.round((B.x+B.w*fx-300)/50)*50,y:Math.round((B.y+B.h*fy-300)/50)*50,w:600,h:600};if(holds(r.p,c)&&!blocks(r).some(z=>hits(z,c))){b=c;break}b??=holds(r.p,c)?c:null}if(!b){msg('기둥을 놓을 자리가 없습니다.');return false}sel={room:r.id,obj:D.objects.push({k:'기둥',t:'기둥',x:b.x/U,y:b.y/U,w:b.w/U,h:b.h/U})-1}})},
   turn:()=>commit(()=>{const o=D.objects[sel.obj],b=mm(o,fp);[o.w,o.h]=[o.h,o.w];const c=mm(o,fp);o.x=(b.x+b.w/2-c.w/2)/U;o.y=(b.y+b.h/2-c.h/2)/U}),
   unplace:()=>commit(()=>{park(D.objects[sel.obj],sel.obj);sel=sel.room?{room:sel.room}:null}),
   delobj:()=>commit(()=>{D.objects.splice(sel.obj,1);sel=sel.room?{room:sel.room}:null}),
   copyobj:()=>commit(()=>{const o=clone(D.objects[sel.obj]),r=cur();o.x+=o.w+1;if(r&&!roomOf([r],mm(o,fp))){msg('오른쪽에 놓을 자리가 없습니다. 왼쪽으로 옮긴 뒤 복제하세요.');return false}sel={room:sel.room,obj:D.objects.push(o)-1}}),
   fill:()=>{const w=waiting().length,none=!w;fill={dir:'h',n:w||10,aisle:900,main:1500,per:5,corner:'00',plan:none,bays:6,drawn:null};mode='fill';fit(cur());preview();const h=ghost.length;fill.dir='v';preview();if(ghost.length<=h){fill.dir='h';preview()}draw()},
   place:()=>{const r=cur(),g=ghost,list=fill.list;commit(()=>{const used=new Set(racks().map(o=>o.t));let k=1;g.forEach((b,i)=>{let o=list[i].o;if(!o){while(used.has('계획 '+num42(k)))k++;const t='계획 '+num42(k);used.add(t);o={k:'서가',t,x:0,y:0,w:2,h:3,spec:list[i].s,dup44:1};D.objects.push(o)}seat(o,b)})});stop();sel={room:r.id};draw();msg(g.length+'개를 놓았습니다. 고칠 서가는 눌러서 고른 뒤 끌어 옮기세요.')},
   rotroom:()=>commit(()=>{turnRoom(cur(),{turn:1,p:(p,B)=>p.map(v=>[B.h-v[1],v[0]]),q:(x,y,B)=>[B.h-y,x]})}),
   fliproom:()=>commit(()=>{turnRoom(cur(),{p:(p,B)=>p.map(v=>[B.w-v[0],v[1]]).reverse(),q:(x,y,B)=>[B.w-x,y]})}),
   copyroom:()=>{if(!commit(()=>{const r=cur(),B=box(r.p),kept=inRoom(r).filter(o=>o.k!=='서가').map(clone),c=add(r.p.map(v=>[v[0]-B.x,v[1]-B.y]),r.n,r.f),N=box(c.p),dx=N.x-B.x,dy=N.y-B.y;c.d=r.d.map(z=>({...z,x:z.x+dx,y:z.y+dy}));for(const o of kept){o.x+=dx/U;o.y+=dy/U;D.objects.push(o)}}))return;fit();draw();msg('모양, 문, 기둥을 복제했습니다. 서가는 복제하지 않습니다.')},
   clearroom:()=>commit(()=>empty(inRoom(cur()).filter(o=>o.k==='서가'))),
   delroom:()=>{const r=cur(),n=r.n;commit(()=>{empty(inRoom(r));D.rooms112=R().filter(x=>x!==r);sel=null;if(!here().length)floor=floors(R())[0]||''});fit();draw();msg(n+' 방을 지웠습니다. 서가는 ‘아직 놓지 않은 서가’로 돌아갔습니다. [되돌리기]로 살릴 수 있습니다.')},
   gather:()=>commit(()=>{for(const o of stray())park(o,D.objects.indexOf(o))}),
   cancel:()=>shut(),done:()=>{if(!R().length)return msg('방이 없습니다. 방을 하나 이상 놓거나 [취소]로 닫으세요.');if(ctx.done(clone(D))===false)return msg('저장하지 못했습니다. 그린 것은 이 기기에 남아 있습니다. 저장 공간을 확인하고 다시 누르세요.');ctx.draft?.(null);bye()}
  };
  /* v119: 방 밖으로 끌면 다른 층 방으로 들어가 화면에서 사라졌음 → 서가·기둥은 이 층의 방 안에만 놓임 */
  function nudge(dx,dy){let out=false;commit(()=>{const o=D.objects[sel.obj],was=roomOf(here(),mm(o,fp));o.x=Math.max(0,o.x+dx/U);o.y=Math.max(0,o.y+dy/U);const r=roomOf(here(),mm(o,fp));if(was&&!r&&!['메모','화살표'].includes(o.k)){out=true;return false}sel={...sel,room:r?.id||null}});if(out){draw();msg('방 밖에는 놓을 수 없어 제자리로 돌려놓았습니다.')}}
  function dent(out){const r=cur();commit(()=>{const v=notch(r,sel.wall,out);if(!v){msg('이 벽에는 '+(out?'내밀':'들일')+' 자리가 없습니다.');return false}put(v.r);sel={room:r.id,wall:v.i};aim()})}
  /* v119: Esc를 잇달아 누르면 브라우저가 창을 억지로 닫아, 닫힌 창이 남고 저장 안 함 경고가 계속 떴음 → 다시 엶 */
  let ending=false;const bye=()=>{ending=true;dlg.close();dlg.remove()};dlg.onclose=()=>{if(!ending&&dlg.isConnected){document.querySelectorAll('dialog.ask61[open]').forEach(d=>d.close());dlg.showModal();draw()}};
  async function shut(){if(changed&&!await ask61('그린 배치도를 저장하지 않고 닫을까요?',{ok:'저장하지 않고 닫기',danger:1}))return;if(changed)ctx.draft?.(null);bye()}
  function zoom(k,cx,cy){const b=svg.getBoundingClientRect();cx??=b.width/2;cy??=b.height/2;const s=Math.min(1,Math.max(.004,V.s*k)),f=s/V.s;V={s,x:cx-(cx-V.x)*f,y:cy-(cy-V.y)*f};paint()}
  let raf=0;const paint=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(dlg.isConnected)svg.innerHTML=picture()})};
  dlg.addEventListener('click',e=>{clearTimeout(press);press=0;const b=e.target.closest('button');if(!b){if(late)panel();return}const d=b.dataset;if(d.a){msg('');act[d.a]()}
   else if(d.floor!=null){stop();floor=d.floor;sel=null;fit();draw()}
   else if(d.shape){shape=d.shape;panel()}
   else if(d.room){sel={room:d.room};draw()}
   else if(d.end){end=d.end==='1';draw()}
   else if(d.dir){fill.dir=d.dir;preview();draw()}
   else if(d.step){const [k,v]=d.step.split(':');set(k,fill[k]+ +v);}
   else if(d.put){const r=cur(),o=D.objects[+d.put],B=box(r.p),s=spec(o);let b=null,tight=false;for(const gap of [900,0]){for(const dir of B.h>B.w*1.6?['v','h']:['h','v']){b=plan(r,blocks(r,gap),[s],{area:{x:B.x+300,y:B.y+300,w:B.w-600,h:B.h-600},dir,aisle:900,main:1500,per:5})[0];if(b)break}if(b){tight=!gap;break}}if(!b)return msg(o.t+jo131(o.t,'을','를')+' 놓을 빈자리가 없습니다.');commit(()=>{seat(o,b);sel={room:r.id,obj:+d.put}});if(tight)msg('자리가 좁아 옆 서가와 통로 90cm를 두지 못했습니다. 끌어서 맞추세요.')}if(late)panel()});
  function set(k,v){const [lo,hi]=LIM[k];fill[k]=mint(v,lo,k==='n'&&!fill.plan?Math.max(1,waiting().length):hi);preview();draw()}
  side.addEventListener('input',e=>{const k=e.target.dataset.i;if(['nw','nh','nn','nf'].includes(k))dlg.dataset[k]=e.target.value;read()});
  const bad=()=>{msg('0보다 큰 숫자로 적으세요.');draw()};
  side.addEventListener('change',e=>{const k=e.target.dataset.i,v=e.target.value.trim(),r=cur();
   if(fill&&LIM[k])set(k,v);else if(k==='corner'){fill.corner=v;preview();draw()}else if(k==='plan'){fill.plan=e.target.checked;if(!fill.plan)fill.n=Math.min(fill.n,Math.max(1,waiting().length));preview();draw()}
   else if(k==='rn')commit(()=>{r.n=v||r.n});
   else if(k==='rf'){if(v&&v!==r.f){commit(()=>{const c=inRoom(r),B=box(r.p),same=R().filter(x=>x.f===v).map(x=>box(x.p)),X=same.length?Math.max(...same.map(b=>b.x+b.w))+1000:U,Y=same.length?Math.min(...same.map(b=>b.y)):Math.max(...R().map(x=>{const b=box(x.p);return b.y+b.h}))+GAP,dx=X-B.x,dy=Y-B.y;for(const o of c){o.x+=dx/U;o.y+=dy/U}r.p=r.p.map(q=>[q[0]+dx,q[1]+dy]);r.d=r.d.map(z=>({...z,x:z.x+dx,y:z.y+dy}));r.f=v;floor=v});fit();draw()}}
   else if(k==='dw'){if(!(+v>0))return bad();commit(()=>{const z=stick(r,{...r.d[sel.door],w:mint(v,300,10000)});if(!z)return false;r.d[sel.door]=z})}
   else if(k==='ow'||k==='oh'){if(!(+v>0))return bad();commit(()=>{D.objects[sel.obj][k==='ow'?'w':'h']=mint(v,50,50000)/U})}});
  dlg.addEventListener('keydown',e=>{e.stopPropagation();const inp=e.target.matches('input,select');if(e.key==='Enter'&&e.target.dataset?.i==='len'){e.preventDefault();act.setlen();return}if(inp)return;
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();act[e.shiftKey?'redo':'undo']();return}
   if(sel?.obj!=null&&e.target===svg){const m={ArrowLeft:[-50,0],ArrowRight:[50,0],ArrowUp:[0,-50],ArrowDown:[0,50]}[e.key];if(m){e.preventDefault();nudge(...m)}else if(e.key==='Delete'){e.preventDefault();const o=D.objects[sel.obj];act[o.k==='서가'&&!o.dup44?'unplace':'delobj']()}}});
  dlg.oncancel=e=>{e.preventDefault();if(fill||mode&&R().length){act.stop()}else shut()};
  /* ---- 손가락·마우스 ---- 두 손가락은 언제나 화면 옮기기·확대이고 하던 끌기는 취소. 손가락은 먼저 눌러 고른 것만 끌림(실수로 밀리지 않게) */
  const pts=new Map();let g=null,pinch=null;
  const at=e=>{const b=svg.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
  const pick=t=>{const f=(k,s)=>t.closest?.('['+s+']')?.dataset[k],w=f('wall','data-wall'),d=f('dim','data-dim'),z=f('door','data-door'),o=f('obj','data-obj'),n=f('name','data-name'),r=f('floorhit','data-floorhit');
   if(d||w){const [id,i]=(d||w).split(':');return {kind:'wall',dim:!!d,sel:{room:id,wall:+i}}}if(z){const [id,i]=z.split(':');return {kind:'door',sel:{room:id,door:+i}}}
   if(o!=null)return {kind:'obj',sel:{room:roomOf(R(),mm(D.objects[+o],fp))?.id||null,obj:+o}};if(n)return {kind:'room',sel:{room:n}};if(r)return {kind:'floor',sel:{room:r}};return {kind:'',sel:null}};
  const same=(a,b)=>a&&b&&a.room===b.room&&a.wall===b.wall&&a.door===b.door&&a.obj===b.obj;
  svg.addEventListener('pointerdown',e=>{if(e.button)return;svg.focus({preventScroll:true});try{svg.setPointerCapture(e.pointerId)}catch{}const p=at(e);pts.set(e.pointerId,p);
   if(pts.size===2){if(g?.op==='fill'&&g.moved)undraw(g);g=null;live=null;guides=[];const [a,b]=[...pts.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2],V:{...V}};paint();return}if(pts.size>2)return;
   const h=pick(e.target),touch=e.pointerType==='touch';let op='pan';if(fill&&roomOf([cur()],{x:W(...p)[0],y:W(...p)[1],w:0,h:0}))op='fill';else if(!fill&&mode!=='door'&&(h.kind==='obj'||h.kind==='wall'&&!h.dim||h.kind==='door'||h.kind==='room')&&(!touch||same(h.sel,sel)))op=h.kind;
   g={p,h,op,V:{...V},w:W(...p),moved:false,far:touch?10:4,was:fill?.drawn}});
  /* v113: 채울 자리를 끌다가 두 손가락으로 확대하면 끌던 작은 자리가 남아, 안내는 N개인데 0개가 놓였음 → 끌기 전 자리로 */
  const undraw=a=>{fill.drawn=a.was;preview()};
  svg.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=at(e);pts.set(e.pointerId,p);
   if(pinch&&pts.size>=2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],s=Math.min(1,Math.max(.004,pinch.V.s*d/Math.max(20,pinch.d))),f=s/pinch.V.s;V={s,x:m[0]-(pinch.m[0]-pinch.V.x)*f,y:m[1]-(pinch.m[1]-pinch.V.y)*f};paint();return}
   if(!g)return;if(!g.moved){if(Math.hypot(p[0]-g.p[0],p[1]-g.p[1])<g.far)return;g.moved=true;if(!['pan','fill'].includes(g.op)){sel=g.h.sel;aim();panel()}}
   const w=W(...p),dx=w[0]-g.w[0],dy=w[1]-g.w[1],tol=10/V.s;guides=[];
   if(g.op==='pan'){V={s:V.s,x:g.V.x+p[0]-g.p[0],y:g.V.y+p[1]-g.p[1]}}
   else if(g.op==='fill'){const B=box(cur().p),c=(v,lo,hi)=>Math.round(Math.min(hi,Math.max(lo,v))/50)*50,x0=c(Math.min(w[0],g.w[0]),B.x,B.x+B.w),x1=c(Math.max(w[0],g.w[0]),B.x,B.x+B.w),y0=c(Math.min(w[1],g.w[1]),B.y,B.y+B.h),y1=c(Math.max(w[1],g.w[1]),B.y,B.y+B.h);fill.drawn={x:x0,y:y0,w:x1-x0,h:y1-y0};if(!(g.t>performance.now()-60)){preview();g.t=performance.now()}}
   else if(g.op==='wall'){const r=cur(),e2=edge(r.p,sel.wall),k=e2.h?1:0;let d=k?dy:dx;const v=e2.a[k]+d;let to=Math.round(v/100)*100;for(const o of here())for(const c of o.p)if(!(o===r&&(c===e2.a||c===e2.b))&&Math.abs(c[k]-v)<tol){to=c[k];guides=[k?{y:to}:{x:to}]}g.d=to-e2.a[k];const n=g.d?shift(r,sel.wall,g.d):r;if(n)g.next=n;live={room:n&&n.p.length===r.p.length?n:g.next||r};msg('벽 길이를 바꾸는 중 · '+(g.d>0?'+':'')+num(g.d)+' mm')}
   else if(g.op==='door'){const z=cur().d[sel.door];let best=null;for(const o of here()){const n=near(o,w[0],w[1]);if(!best||n.d<best.d)best={d:n.d,o}}const s=stick(best.o,{x:w[0],y:w[1],w:z.w});if(s){g.door={id:best.o.id,z:{...s,w:z.w<=s.w?z.w:s.w}};const r=cur();live={room:{...r,d:r.d.map((v,i)=>i===sel.door?g.door.z:v)}}}}
   else if(g.op==='obj'){const o=D.objects[sel.obj],b=mm(o,fp);[g.dx,g.dy]=magnet(o,b,dx,dy,tol);live={objs:new Set([o]),dx:g.dx,dy:g.dy}}
   else if(g.op==='room'){const r=cur();let X=null,Y=null;for(const o of here())if(o!==r){for(const a of r.p)for(const c of o.p){const x=c[0]-a[0],y=c[1]-a[1];if(Math.abs(x-dx)<tol&&(X==null||Math.abs(x-dx)<Math.abs(X-dx)))X=x;if(Math.abs(y-dy)<tol&&(Y==null||Math.abs(y-dy)<Math.abs(Y-dy)))Y=y}}g.dx=X??Math.round(dx/100)*100;g.dy=Y??Math.round(dy/100)*100;g.objs??=new Set(inRoom(r));live={room:{...r,p:r.p.map(v=>[v[0]+g.dx,v[1]+g.dy]),d:r.d.map(z=>({...z,x:z.x+g.dx,y:z.y+g.dy}))},objs:g.objs,dx:g.dx,dy:g.dy}}
   paint()});
  /* 벽, 옆 서가 끝선, 옆 서가에서 통로 90cm 떨어진 자리에 붙음 */
  function magnet(o,b,dx,dy,tol){const r=here().find(v=>inside(v.p,b.x+b.w/2+dx,b.y+b.h/2+dy)),X=[],Y=[];if(r)for(const c of r.p){X.push([c[0],0],[c[0],1]);Y.push([c[1],0],[c[1],1])}
   for(const p of D.objects){if(p===o||parked(p)||['메모','화살표'].includes(p.k))continue;const c=mm(p,fp);if(r&&!inside(r.p,c.x+c.w/2,c.y+c.h/2))continue;X.push([c.x,0],[c.x+c.w,1],[c.x+c.w,0],[c.x,1],[c.x+c.w+900,0],[c.x-900,1]);Y.push([c.y,0],[c.y+c.h,1],[c.y+c.h,0],[c.y,1],[c.y+c.h+900,0],[c.y-900,1])}
   const go=(L,p,w,d,k)=>{let best=null;for(const [v,far] of L){const t=v-(far?p+w:p);if(Math.abs(t-d)<tol&&(!best||Math.abs(t-d)<Math.abs(best[0]-d)))best=[t,v]}if(best){guides.push({[k]:best[1]});return best[0]}return Math.round((p+d)/50)*50-p};return [go(X,b.x,b.w,dx,'x'),go(Y,b.y,b.h,dy,'y')]}
  /* v119: [문 달기]를 누른 뒤 벽을 누르면 그 자리에 문 */
  function hang(w){let best=null;for(const r of here()){const n=near(r,...w);if(!best||n.d<best.d)best={...n,r}}if(!best||best.d>40/V.s)return msg('벽을 눌러 주세요. 초록으로 굵게 보이는 선이 벽입니다.');
   const r=best.r,z=stick(r,{x:w[0],y:w[1],w:900});if(!z)return msg('이 벽은 짧아서 문을 달 수 없습니다. 다른 벽을 누르세요.');stop();commit(()=>{r.d.push(z);sel={room:r.id,door:r.d.length-1}});msg('문을 달았습니다. 끌어서 옮기거나 너비를 고칠 수 있습니다.')}
  const finish=e=>{if(!pts.delete(e.pointerId))return;if(pinch){if(!pts.size)pinch=null;return}const a=g;g=null;live=null;guides=[];if(!a)return;if(e.type==='pointercancel'){if(a.op==='fill'&&a.moved&&fill)undraw(a);draw();return}
   if(!a.moved){if(fill)return;if(mode==='door')return hang(a.w);sel=a.h.sel;aim();draw();if(a.h.dim)setTimeout(()=>{const i=q('[data-i=len]');i?.focus();i?.select()},0);return}
   if(a.op==='fill'){if(fill.drawn.w<500||fill.drawn.h<500)fill.drawn=null;preview();draw()}
   else if(a.op==='wall'){if(a.d&&a.next)commit(()=>{const r=cur();put(a.next);if(a.next.p.length!==r.p.length)sel={room:r.id}});msg('');draw()}
   else if(a.op==='door'&&a.door)commit(()=>{const r=cur();r.d.splice(sel.door,1);const t=room(a.door.id);t.d.push(a.door.z);sel={room:t.id,door:t.d.length-1}});
   else if(a.op==='obj'&&(a.dx||a.dy))nudge(a.dx,a.dy);
   else if(a.op==='room'&&(a.dx||a.dy))commit(()=>{const r=cur();for(const o of a.objs){o.x+=a.dx/U;o.y+=a.dy/U}r.p=r.p.map(v=>[v[0]+a.dx,v[1]+a.dy]);r.d=r.d.map(z=>({...z,x:z.x+a.dx,y:z.y+a.dy}))});
   else draw()};
  svg.addEventListener('pointerup',finish);svg.addEventListener('pointercancel',finish);
  svg.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15,...at(e))},{passive:false});
  const ro=new ResizeObserver(()=>{if(dlg.isConnected)paint();else ro.disconnect()});ro.observe(svg);
  floor=floors(R())[0]||'';if(R().length===1)sel={room:R()[0].id};fit();draw();
  if(ctx.test)ctx.test({D,V:()=>V,S,W,sel:()=>sel})
 }
 return {open,okRooms,parked,park,inside,holds,box,edge,near,floors,roomOf,mm,U,_:{tidy,valid,shift,setLen,notch,SH,overlap,plan,arrange,stick,toMM}}
})();
