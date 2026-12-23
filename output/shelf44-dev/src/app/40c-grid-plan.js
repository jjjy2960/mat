/* v121: 모눈 배치도 — 치수를 묻지 않고 모눈에 네모를 끌어 그림. 서가·캐비닛·보관장소는 모두 "칸 나눈 네모" 하나로 다룸.
   자료: M.plan121={t,by,d:{v:1,items:[…]}} (단위는 모눈 한 칸)
    방   {k:'room',x,y,w,h,t}   두 방이 일부만 겹치면 한 방처럼 이어지고(ㄱ자), 안에 쏙 들어가면 작은 방
    칸   {k:'rack',x,y,w,h,s:모양,n:한 줄의 칸 수,m:줄 수,ax:'h'|'v' 줄이 뻗는 쪽,gaps:[몇째 줄 다음이 통로],rule:{t,c,l,dc,dl}|null,lab:{'칸/줄':글자},t:이름}
         rule: (c,l) 자리의 번호가 t이고 거기서 이어짐. c·l의 -1은 맨 끝(칸 수를 바꿔도 끝에 붙어 있게)
    문   {k:'door',x,y,w,v:세로 벽,sw:0~3 여는 쪽,gap:문 없이 트임}   글자 {k:'text',x,y,t} */
const Plan121=(()=>{
 const U=10,MAXI=600,KINDS=[['서가','#fbf3f5'],['보관장소','#e6ebea'],['기둥','#52606a'],['그 밖의 네모','#ffffff']],INK='#1e2326',WALL='#2f363a',END='#a8405e';
 /* ---- 번호 이어 가기 ---- */
 const HAN='가나다라마바사아자차카타파하';
 const token=s=>{let m=/^(.*?)(\d+)$/.exec(s);if(m)return {pre:m[1],v:m[2]};m=/^(|.*[^A-Za-z])([A-Za-z])$/.exec(s)||/^(|.*[^가-힣])([가나다라마바사아자차카타파하])$/.exec(s);return m?{pre:m[1],v:m[2]}:null};
 const bump=(v,d)=>{if(!d)return v;if(/^\d+$/.test(v)){const n=+v+d;return n<Math.min(1,+v)?'':String(n).padStart(v.length,'0')}
  const S=HAN.includes(v)?HAN:v<'a'?'ABCDEFGHIJKLMNOPQRSTUVWXYZ':'abcdefghijklmnopqrstuvwxyz';return S[S.indexOf(v)+d]||''};
 const tail=s=>/^(.+?)([-_./ ])(\d+)$/.exec(s);
 /* "A1-1~A1-6"은 6개 단을 묶은 한 칸, "A1-1~6"으로 적어도 같음 */
 function norm(t){t=String(t||'').replace(/[〜～∼]/g,'~').replace(/\s*~\s*/g,'~').trim().slice(0,40);const m=/^(.+)~(\d+)$/.exec(t),a=m&&tail(m[1]);return a?m[1]+'~'+a[1]+a[2]+m[2].padStart(a[3].length,'0'):t}
 /* 번호를 나눔: base는 이어 갈 때 바뀌는 부분, make는 그 부분으로 다시 만든 번호 */
 function split(t){const p=t.split('~');if(p.length===2){const a=tail(p[0]),b=tail(p[1]);return a&&b&&a[1]===b[1]?{base:a[1],make:h=>h+a[2]+a[3]+'~'+h+b[2]+b[3]}:null}return p.length===1?{base:t,make:h=>h}:null}
 /* 옆 칸으로 a, 다음 줄로 b만큼 간 번호. 앞에 글자나 숫자가 하나 더 있으면(A1, 01-01) 줄마다 그것이 바뀌고, 없으면(47) 줄이 바뀌어도 계속 이어짐 */
 function step(t,a,b,n){if(!a&&!b)return t;const s=split(t),x=s&&token(s.base);if(!x)return '';const sep=/[-_./ ]$/.exec(x.pre)?.[0]||'',y=x.pre&&token(sep?x.pre.slice(0,-1):x.pre);
  if(!y){const v=bump(x.v,a+b*n);return v&&s.make(x.pre+v)}const v=bump(x.v,a),w=bump(y.v,b);return v&&w&&s.make(y.pre+w+sep+v)}
 const lineName=t=>{const s=split(t),x=s&&token(s.base),y=x&&x.pre&&!/[-_./ ]$/.test(x.pre)&&token(x.pre);return y&&!/\d/.test(y.v)?y.v:''};
 const at=(r,o)=>[r.c<0?o.n-1:Math.min(r.c,o.n-1),r.l<0?o.m-1:Math.min(r.l,o.m-1)];
 function label(o,c,l){const own=o.lab?.[c+'/'+l];if(own!=null)return own;const r=o.rule;if(!r)return '';const [c0,l0]=at(r,o);return step(r.t,(c-c0)*r.dc,(l-l0)*r.dl,o.n)}
 /* ---- 등록된 서가와 잇기 ---- */
 function reg(){const G=new Map(),all=new Map();for(const [k,a] of rackGroups()){if(a[0].sep==null)for(const v of a)G.set(v.s.id,[v.s.id]);else G.set(k,a.map(v=>v.s.id));for(const v of a)all.set(v.s.id,[k,+v.cl])}return {G,all}}
 function idsOf(t,R){if(!t)return [];if(R.all.has(t))return [t];if(R.G.has(t))return R.G.get(t);const p=t.split('~');if(p.length!==2)return [];const a=tail(p[0]),b=tail(p[1]);if(!a||!b||a[1]!==b[1])return [];
  return (R.G.get(a[1])||[]).filter(id=>{const n=R.all.get(id)[1];return n>=+a[3]&&n<=+b[3]})}
 const range=a=>a.length>1?a[0]+'~'+a[a.length-1]:a[0];
 /* ---- 자리 ---- */
 const lines=o=>o.m+o.gaps.length;
 const slot=(o,l)=>l+o.gaps.filter(g=>g<=l).length;
 function cell(o,c,l){const k=lines(o),s=slot(o,l);return o.ax==='h'?{x:o.x+o.w*c/o.n,y:o.y+o.h*s/k,w:o.w/o.n,h:o.h/k}:{x:o.x+o.w*s/k,y:o.y+o.h*c/o.n,w:o.w/k,h:o.h/o.n}}
 function cellAt(o,x,y){for(let l=0;l<o.m;l++)for(let c=0;c<o.n;c++){const b=cell(o,c,l);if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return [c,l]}return null}
 const has=(r,x,y)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
 const hit=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>.01&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>.01;
 const within=(a,b)=>a.x>=b.x&&a.y>=b.y&&a.x+a.w<=b.x+b.w&&a.y+a.h<=b.y+b.h;
 /* 방의 네 벽. 일부만 겹친 방끼리는 서로의 안쪽에 든 벽을 지워 한 방처럼 */
 function walls(items){const R=items.filter(o=>o.k==='room'),out=[];
  for(const r of R)for(const [v,p,a,b] of [[0,r.y,r.x,r.x+r.w],[0,r.y+r.h,r.x,r.x+r.w],[1,r.x,r.y,r.y+r.h],[1,r.x+r.w,r.y,r.y+r.h]]){let parts=[[a,b]];
   for(const q of R){if(q===r||!hit(q,r)||within(q,r)||within(r,q))continue;const lo=v?q.x:q.y,hi=v?q.x+q.w:q.y+q.h,s=v?q.y:q.x,e=v?q.y+q.h:q.x+q.w;if(p<=lo||p>=hi)continue;parts=parts.flatMap(([m,n])=>[[m,Math.min(n,s)],[Math.max(m,e),n]].filter(z=>z[1]-z[0]>.01))}
   for(const [m,n] of parts)out.push({v,p,a:m,b:n})}return out}
 function nearWall(W,x,y,only){let best=null;for(const w of W){if(only!=null&&w.v!==only)continue;const u=w.v?y:x,t=Math.min(w.b,Math.max(w.a,u)),d=Math.hypot((w.v?x:y)-w.p,u-t);if(!best||d<best.d)best={d,w,t}}return best}
 function onWall(q,w){const len=Math.min(w,q.w.b-q.w.a),s=Math.round(Math.min(q.w.b-len,Math.max(q.w.a,q.t-len/2))*2)/2;return q.w.v?{x:q.w.p,y:s,w:len,v:1}:{x:s,y:q.w.p,w:len,v:0}}
 /* 벽이 옮겨지거나 없어진 문: 가까운 벽으로 붙이고, 가까운 벽이 없으면 지움 */
 function rehang(items){const W=walls(items);return items.filter(o=>{if(o.k!=='door')return true;const x=o.x+(o.v?0:o.w/2),y=o.y+(o.v?o.w/2:0);if(W.some(w=>w.v===o.v&&Math.abs(w.p-(o.v?o.x:o.y))<.01&&w.a<=(o.v?o.y:o.x)+.01&&w.b>=(o.v?o.y:o.x)+o.w-.01))return true;const q=nearWall(W,x,y);if(!q||q.d>3||q.w.b-q.w.a<1)return false;Object.assign(o,onWall(q,o.w));return true})}
 /* ---- 자료 검사 ---- 합친 파일이나 손상된 자료가 화면을 멈추지 않게 */
 const num=v=>Number.isFinite(v)&&Math.abs(v)<=5000,str=(v,n)=>v==null||typeof v==='string'&&v.length<=n,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 const okItem=o=>!!o&&num(o.x)&&num(o.y)&&str(o.t,60)&&(o.k==='text'||o.k==='door'&&num(o.w)&&o.w>=.5&&int(o.v,0,1)&&int(o.sw,0,3)||num(o.w)&&num(o.h)&&o.w>=1&&o.h>=1&&(o.k==='room'||o.k==='rack'&&int(o.n,1,60)&&int(o.m,1,60)&&int(o.s,0,3)&&(o.ax==='h'||o.ax==='v')&&Array.isArray(o.gaps)&&o.gaps.every(g=>int(g,1,o.m-1))&&new Set(o.gaps).size===o.gaps.length
  &&(!o.rule||str(o.rule.t,40)&&!!o.rule.t&&int(o.rule.c,-1,59)&&int(o.rule.l,-1,59)&&[1,-1].includes(o.rule.dc)&&[1,-1].includes(o.rule.dl))&&!!o.lab&&typeof o.lab==='object'&&Object.entries(o.lab).every(([k,v])=>/^\d{1,2}\/\d{1,2}$/.test(k)&&str(v,40)&&v!=null)));
 const okDoc=d=>!!d&&Array.isArray(d.items)&&d.items.length<=MAXI&&d.items.every(okItem);
 const saved=()=>okDoc(M?.plan121?.d)?M.plan121.d.items:null;
 const rack=(x,y,w,h,p={})=>({k:'rack',x,y,w,h,s:0,n:1,m:1,ax:w>=h?'h':'v',gaps:[],rule:null,lab:{},t:'',...p});
 /* ---- 그림 ---- */
 const wide=t=>[...t].reduce((s,c)=>s+(c.charCodeAt(0)>255?1:/[\-.1il|]/.test(c)?.46:.66),0);
 const T=(x,y,t,z,c=INK,p='')=>'<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-size="'+z.toFixed(1)+'" fill="'+c+'" text-anchor="middle" dominant-baseline="central" '+p+'>'+esc(t)+'</text>';
 /* 칸에 맞는 가장 큰 글자: 한 줄, 두 줄(~에서 나눔), 세워서 */
 function fit(t,b,c){const x=(b.x+b.w/2)*U,y=(b.y+b.h/2)*U,W=b.w*U-4,H=b.h*U-3,two=t.includes('~')?[t.slice(0,t.indexOf('~')),t.slice(t.indexOf('~'))]:null;let best=null;
  for(const [ls,turn,like] of [[[t],0,1.25],[two,0,1.1],[[t],1,1],[two,1,.9]]){if(!ls)continue;const [w,h]=turn?[H,W]:[W,H],z=Math.min(12,w/Math.max(...ls.map(wide)),h/(ls.length*1.12));if(!best||z*like>best.z*best.like)best={ls,turn,like,z}}
  if(best.z<2.2)return '';const g=best.ls.map((s,i)=>T(x,y+(i-(best.ls.length-1)/2)*best.z*1.12,s,best.z,c)).join('');return best.turn?'<g transform="rotate(90 '+x+' '+y+')">'+g+'</g>':g}
 const bounds=I=>{const X=[],Y=[];for(const o of I){const w=o.k==='text'?wide(o.t)*1.1:o.k==='door'&&o.v?0:o.w,h=o.k==='text'?1.2:o.k==='door'?o.v?o.w:0:o.h;X.push(o.x,o.x+w);Y.push(o.y,o.y+h);if(o.k==='door')o.v?X.push(o.x-o.w*(o.sw&2?0:1),o.x+o.w*(o.sw&2?1:0)):Y.push(o.y-o.w*(o.sw&2?0:1),o.y+o.w*(o.sw&2?1:0))}if(!X.length)return {x:0,y:0,w:40,h:30};const x=Math.min(...X),y=Math.min(...Y);return {x,y,w:Math.max(...X)-x,h:Math.max(...Y)-y}};
 /* 줄마다 붙는 글자판(A, B …): 1번 칸이 있는 쪽 바깥. 그쪽이 벽에 붙어 있으면 반대쪽(v122: 벽 밖으로 나가던 것) */
 function ends(o,rooms=[]){if(o.m<2||!o.rule||!lineName(o.rule.t))return [];const D=1.7,strip=f=>o.ax==='h'?{x:f?o.x+o.w:o.x-D,y:o.y,w:D,h:o.h}:{x:o.x,y:f?o.y+o.h:o.y-D,w:o.w,h:D},room=f=>rooms.some(q=>within(strip(f),q)),near=at(o.rule,o)[0]*2>=o.n&&o.n>1,first=room(near)||!room(!near)?near:!near;return Array.from({length:o.m},(_,l)=>{const b=cell(o,first?o.n-1:0,l),t=lineName(label(o,at(o.rule,o)[0],l)||'');return t&&(o.ax==='h'?{x:first?o.x+o.w:o.x-D,y:b.y,w:D,h:b.h,t}:{x:b.x,y:first?o.y+o.h:o.y-D,w:b.w,h:D,t})}).filter(Boolean)}
 /* look(id들) → {fill,mark}: 진행 색. 없으면 그림 그대로 */
 function art(I,look,R,find){const out=[],W=walls(I),rooms=I.filter(o=>o.k==='room'),racks=I.filter(o=>o.k==='rack'),busy=[...racks,...racks.flatMap(o=>ends(o,rooms))],P=(x,y)=>(x*U).toFixed(1)+' '+(y*U).toFixed(1);
  for(const r of rooms)out.push('<rect x="'+r.x*U+'" y="'+r.y*U+'" width="'+r.w*U+'" height="'+r.h*U+'" fill="#fff"/>');
  for(const w of W)out.push('<path d="M'+(w.v?P(w.p,w.a)+'L'+P(w.p,w.b):P(w.a,w.p)+'L'+P(w.b,w.p))+'" stroke="'+WALL+'" stroke-width="5" stroke-linecap="square"/>');
  for(const o of racks){const i=I.indexOf(o);out.push('<g data-i="'+i+'">');for(let l=0;l<o.m;l++)for(let c=0;c<o.n;c++){const b=cell(o,c,l),t=label(o,c,l),ids=look&&t?idsOf(t,R):[],v=ids.length?look(ids):null,on=find&&find(t,ids);
    out.push('<g data-cell="'+i+':'+c+'/'+l+'"'+(ids.length?' role="button" tabindex="0" aria-label="'+esc(t+' '+v.say)+'"':'')+'><rect x="'+b.x*U+'" y="'+b.y*U+'" width="'+b.w*U+'" height="'+b.h*U+'" fill="'+(v?v.fill:KINDS[o.s][1])+'" stroke="'+(on?'#0b57d0':INK)+'" stroke-width="'+(on?3:.8)+'"/>'+(t?fit(t,b,o.s===2?'#fff':INK):'')+(v?.mark&&Math.min(b.w,b.h)>1.4?T(b.x*U+5,b.y*U+5.5,v.mark,8,INK,'font-weight="700"'):'')+'</g>')}
   for(const e of ends(o,rooms))out.push('<rect x="'+e.x*U+'" y="'+e.y*U+'" width="'+e.w*U+'" height="'+e.h*U+'" fill="'+END+'"/>'+T((e.x+e.w/2)*U,(e.y+e.h/2)*U,e.t,Math.min(13,e.w*U*.8,e.h*U*.8),'#fff','font-weight="700"'));
   for(const g of o.gaps){const a=cell(o,0,g-1),b=cell(o,o.n-1,g-1),h=o.ax==='h',q=h?{x:o.x,y:a.y+a.h,w:o.w,h:a.h}:{x:a.x+a.w,y:o.y,w:a.w,h:o.h};if(b)out.push(fit('통로',{x:q.x+q.w/2-3,y:q.y+q.h/2-1.5,w:6,h:3,...(h?{y:q.y,h:q.h}:{x:q.x,w:q.w})},'#5a6468'))}out.push('</g>')}
  for(const o of I)if(o.k==='door'){const i=I.indexOf(o),q=o.v?[o.x,o.y,o.x,o.y+o.w]:[o.x,o.y,o.x+o.w,o.y],s=o.sw&2?1:-1,e=o.sw&1,hx=e?q[2]:q[0],hy=e?q[3]:q[1],tx=e?q[0]:q[2],ty=e?q[1]:q[3],lx=hx+(o.v?s*o.w:0),ly=hy+(o.v?0:s*o.w),cross=(lx-hx)*(ty-hy)-(ly-hy)*(tx-hx);
   out.push('<g data-i="'+i+'"><path d="M'+P(q[0],q[1])+'L'+P(q[2],q[3])+'" stroke="#fff" stroke-width="6.5"/>'+(o.gap?'':'<path d="M'+P(hx,hy)+'L'+P(lx,ly)+'" stroke="'+INK+'" stroke-width="2"/><path d="M'+P(lx,ly)+'A'+o.w*U+' '+o.w*U+' 0 0 '+(cross>0?1:0)+' '+P(tx,ty)+'" stroke="#5a6468" stroke-width="1" fill="none"/>')+'</g>')}
  /* 이름: 네모 바깥의 빈 쪽에. 빈 곳이 없으면 아래 */
  const free=b=>!busy.some(z=>hit(z,b))&&!W.some(w=>w.v?w.p>b.x&&w.p<b.x+b.w&&w.b>b.y&&w.a<b.y+b.h:w.p>b.y&&w.p<b.y+b.h&&w.b>b.x&&w.a<b.x+b.w),spot=(L,t,z,c)=>{const b=L.find(free)||L[0];busy.push(b);const x=(b.x+b.w/2)*U,y=(b.y+b.h/2)*U;out.push(T(x,y,t,z,c,b.turn?'transform="rotate(90 '+x+' '+y+')"':''))};
  for(const o of racks)if(o.t){const w=wide(o.t)*1.15+.4,cx=o.x+o.w/2,cy=o.y+o.h/2,h=1.7,side=[{x:o.x-w,y:cy-h/2,w,h},{x:o.x+o.w,y:cy-h/2,w,h}],up=[{x:cx-w/2,y:o.y+o.h,w,h},{x:cx-w/2,y:o.y-h,w,h}],turn=[{x:o.x-h,y:cy-w/2,w:h,h:w,turn:1},{x:o.x+o.w,y:cy-w/2,w:h,h:w,turn:1}];spot(o.w>=o.h?[...up,...side,...turn]:o.h>w?[...turn,...side,...up]:[...side,...up,...turn],o.t,11,INK)}
  for(const r of rooms)if(r.t){const w=wide(r.t)*1.35+.6,h=2;spot([.5,.35,.65,.2,.8,.1,.9].flatMap(f=>[.5,.3,.7].map(g=>({x:r.x+r.w*g-w/2,y:r.y+r.h*f-h/2,w,h}))),r.t,13,'#36505e')}
  for(const o of I)if(o.k==='text')out.push('<g data-i="'+I.indexOf(o)+'"><text x="'+o.x*U+'" y="'+(o.y+.95)*U+'" font-size="11" fill="'+INK+'">'+esc(o.t)+'</text></g>');
  return out.join('')}
 /* 방 묶음: 겹치거나 안에 든 방은 한 묶음(ㄱ자 방, 방 안의 작은 방). 벽만 맞댄 방은 따로 */
 function zones(I){const Z=[];for(const o of I)if(o.k==='room'){const m=Z.filter(z=>z.some(q=>hit(q,o)));for(const z of m)Z.splice(Z.indexOf(z),1);Z.push([...m.flat(),o])}return Z.map((z,i)=>({rooms:z,b:bounds(z),t:z.map(o=>o.t).filter(Boolean).join('·')||'방 '+(i+1)}))}
 /* 한 묶음에 든 것만. 맞댄 벽의 문은 양쪽 방에 다 보임 */
 const part=(I,z)=>I.filter(o=>{if(o.k==='room')return z.rooms.includes(o);const x=o.x+(o.k==='rack'?o.w/2:o.k==='door'&&!o.v?o.w/2:0),y=o.y+(o.k==='rack'?o.h/2:o.k==='door'&&o.v?o.w/2:0);return z.rooms.some(q=>x>=q.x-.01&&x<=q.x+q.w+.01&&y>=q.y-.01&&y<=q.y+q.h+.01)});
 const svgOf=(I,b,inner,x='')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[b.x*U,b.y*U,b.w*U,b.h*U].map(v=>v.toFixed(1)).join(' ')+'" font-family="\'Malgun Gothic\',\'맑은 고딕\',\'Noto Sans KR\',sans-serif" fill="none" '+x+'>'+inner+'</svg>';
 const pad=(b,p)=>({x:b.x-p,y:b.y-p,w:b.w+p*2,h:b.h+p*2});
 /* ---- 등록된 번호로 자동 그리기 ---- */
 function auto(R,x0=2,y0=2){const used=new Set(),A=[],keys=[...R.G.keys()],run=(L,next)=>{const o=[];for(const k of L){const a=o[o.length-1];a&&next(a[a.length-1],k)?a.push(k):o.push([k])}return o},lab=k=>range(R.G.get(k));
  const make=(rows,n)=>{const o=rack(0,0,Math.max(n,2)*4,rows.length*2.2,{n,m:rows.length,ax:'h'});o.rule={t:lab(rows[0][0]),c:0,l:0,dc:1,dl:1};rows.forEach((r,l)=>{for(let c=0;c<n;c++){const w=r[c]?lab(r[c]):'';if(label(o,c,l)!==w)o.lab[c+'/'+l]=w}});if(!split(o.rule.t)||Object.keys(o.lab).length===n*rows.length)o.rule=null;rows.flat().forEach(k=>used.add(k));A.push(o)};
  /* A1 A2 … B1 B2 …, 01-1 01-2 … 02-1 …: 앞부분마다 한 줄. 뒤 숫자가 같은 이웃끼리 한 묶음 */
  const L=new Map();for(const k of keys){const m=/^(.*[^\d\-_./ ])()(\d+)$/.exec(k)||/^(.+)([-_./ ])(\d+)$/.exec(k);if(m){const c=m[1]+'\n'+m[2];if(!L.has(c))L.set(c,[]);L.get(c).push([+m[3],k])}}
  /* 앞부분이 바로 다음 것인지: A→B, 01→02. 사이 기호도 같아야 함 */
  const next=(p,q)=>{const [a,x]=p.split('\n'),[b,y]=q.split('\n'),t=token(a);return x===y&&!!t&&t.pre+bump(t.v,1)===b};
  const rows=[...L].sort((a,b)=>ncmp(a[0],b[0])).map(([c,a])=>({c,a:a.sort((p,q)=>p[0]-q[0])})),sig=r=>r.a.map(v=>v[0]).join();
  for(const g of run(rows,(p,q)=>next(p.c,q.c)&&sig(p)===sig(q)))for(let i=0;i<g[0].a.length;i+=12)for(let j=0;j<g.length;j+=30)make(g.slice(j,j+30).map(r=>r.a.slice(i,i+12).map(v=>v[1])),Math.min(12,g[0].a.length-i));
  /* 01 02 03 … 이나 A B C …: 다섯 칸씩 한 줄(7칸까지는 한 줄로) */
  const plain=keys.filter(k=>!used.has(k)&&(/^\d+$/.test(k)||/^[A-Za-z]$/.test(k))).sort(ncmp),chunk=(g,n)=>{const o=[];for(let i=0;i<g.length;i+=n)o.push(g.slice(i,i+n));return o};
  for(const g of run(plain,(p,q)=>bump(p,1)===q))for(const b of chunk(g.length>7?chunk(g,5):[g],30))make(b,b[0].length);
  for(const b of chunk(chunk(keys.filter(k=>!used.has(k)),5),30))make(b,b[0].length);
  /* 위에서 아래로, 길어지면 다음 단으로 */
  let x=x0+3,y=y0+3,w=0,W=0,H=0;for(const o of A){if(y>y0+3&&y+o.h>y0+50){x+=w+5;y=y0+3;w=0}o.x=Math.ceil(x);o.y=Math.ceil(y);o.w=Math.ceil(o.w);o.h=Math.ceil(o.h);y=o.y+o.h+3;w=Math.max(w,o.w);W=Math.max(W,o.x+o.w-x0);H=Math.max(H,o.y+o.h-y0)}
  return A.length?[{k:'room',x:x0,y:y0,w:W+3,h:H+3,t:''},...A]:[]}
 const sample=()=>[{k:'room',x:2,y:2,w:34,h:22,t:''},{k:'room',x:26,y:16,w:10,h:8,t:'사무실'},rack(2,2,20,2,{s:1,n:5,t:'벽면 캐비닛'}),rack(2,8,18,10,{n:5,m:4,gaps:[1],rule:{t:'A1-1~A1-6',c:0,l:0,dc:1,dl:1}}),rack(34,4,2,10,{s:1,n:3,t:'보관장소'}),{k:'door',x:27,y:2,w:4,v:0,sw:1}];
 /* 배치도에 아직 없는 번호, 두 번 나온 번호 */
 function census(I,R){const seen=new Map();for(const o of I)if(o.k==='rack')for(let l=0;l<o.m;l++)for(let c=0;c<o.n;c++)for(const id of idsOf(label(o,c,l),R))seen.set(id,(seen.get(id)||0)+1);
  const left=[];for(const a of R.G.values()){const m=a.filter(id=>!seen.has(id));if(m.length)left.push(range(m))}return {seen,left,twice:[...seen].filter(v=>v[1]>1).map(v=>v[0])}}
 /* ---- 배치도 번호로 서가 등록 (v122) ---- 규칙은 [서가·칸]과 같음(shelfBad22·addShelves). 기둥·그 밖의 네모는 빼고 */
 const spread=t=>{const p=t.split('~'),a=p.length===2&&tail(p[0]),b=a&&tail(p[1]);if(!b||a[1]!==b[1]||a[2]!==b[2]||+b[3]<+a[3]||b[3]-a[3]>=100)return null;return Array.from({length:b[3]-a[3]+1},(_,i)=>{const no=String(+a[3]+i).padStart(a[3].length,'0');return [a[1]+a[2]+no,[a[1],a[2],no]]})};
 /* 아직 등록 안 된 것: ids 바로 등록할 칸, bare 단 번호가 없는 번호(A1), bad 서가 번호로 쓸 수 없는 글자(창고) */
 function fresh(I,R,only){const ids=new Map(),bare=new Set(),bad=new Set();for(const o of I)if(o.k==='rack'&&o.s<2)for(let l=0;l<o.m;l++)for(let c=0;c<o.n;c++){const t=label(o,c,l);if(!t||only&&t!==only)continue;
   const a=spread(t);if(a&&a.every(v=>!shelfBad22(v[0]))){for(const [id,p] of a)if(!R.all.has(id))ids.set(id,p)}else if(idsOf(t,R).length)continue;else if(a||shelfBad22(t))bad.add(t);else{const z=tail(t);z?ids.set(t,[z[1],z[2],z[3]]):bare.add(t)}}
  return {ids,bare:[...bare],bad:[...bad],n:ids.size+bare.size}}
 const ranges=F=>{const G=new Map();for(const [k,p] of F.ids){if(!G.has(p[0]))G.set(p[0],[]);G.get(p[0]).push(k)}return [...[...G.values()].map(range),...F.bare]};
 const short=a=>a.slice(0,4).join(', ')+(a.length>4?' 외 '+(a.length-4)+'개':'');
 /* 확인 창을 거쳐 등록. 돌려주는 값: 새로 등록한 서가 번호들(취소면 null) */
 async function register(I,only){if(ro65())return null;const R=reg(),F=fresh(I,R,only);if(!F.n){toast(F.bad.length?'서가 번호로 쓸 수 없는 글자입니다: '+short(F.bad):'새로 등록할 번호가 없습니다','n');return null}
  /* 단 번호 모양은 배치도에 적은 다른 번호를 따르고, 없으면 [서가·칸]의 모양 */
  const f=rkState().fmt,like=[...F.ids.values()][0]||[...R.all].map(v=>parts49(v[0])).find(v=>v[1]),sep=like?like[1]:f.sep||'-';let steps=6,wide=like?like[2].length:f.pc||1;
  const all=()=>{const m=new Map(F.ids);for(const b of F.bare)if(steps>1)for(let i=1;i<=steps;i++){const no=String(i).padStart(wide,'0');m.set(b+sep+no,[b,sep,no])}else m.set(b,null);for(const k of [...m.keys()])if(R.all.has(k)||shelfBad22(k))m.delete(k);return m};
  const say=()=>{const m=all(),G=new Map();for(const [k,p] of m){const h=p?p[0]:k;if(!G.has(h))G.set(h,[]);G.get(h).push(k)}return '<b>'+m.size.toLocaleString()+'칸</b>을 등록합니다: '+esc(short([...G.values()].map(range)))};
  const done=modal('<h3>배치도 번호로 서가 등록</h3><p id="regSay121" role="status">'+say()+'</p>'+(F.bare.length?'<div class="reg121"><p>'+esc(short(F.bare))+'에는 단 번호가 없습니다.</p><label>한 서가의 단 수 <input id="regN121" type="number" inputmode="numeric" min="1" max="60" value="6" data-nodirty></label><label>단 번호 모양 <select id="regW121"><option value="1">1, 2, 3</option><option value="2"'+(wide>1?' selected':'')+'>01, 02, 03</option></select></label><p class="sm mut">단을 나누지 않으려면 1을 적으세요.</p></div>':'')+(F.bad.length?'<p class="sm">서가 번호로 쓸 수 없어 뺀 글자: '+esc(short(F.bad))+'</p>':'')+'<p class="sm mut">이미 등록된 서가와 철 기록은 바뀌지 않습니다.</p>',[{label:'취소',v:null},{label:'등록',v:1,cls:'p'}]);
  const n=$('#regN121'),z=$('#regW121'),upd=()=>{steps=mint(+n.value||1,1,60);wide=+z.value;$('#regSay121').innerHTML=say()};if(n){n.addEventListener('input',upd);z.addEventListener('change',upd)}
  if(!await done||ro65())return null;const m=all(),was=new Set(Object.keys(M.shelves).filter(k=>!M.shelves[k].del)),ids=[...m.keys()].filter(k=>!was.has(k));addShelves(ids,new Map([...m].filter(v=>v[1])));renderCodes();return ids}
 /* 방금 등록한 것 취소: 그 사이 철이 들어간 서가는 남김 */
 function unregister(ids){if(ro65())return 0;const used=new Set(live().map(x=>x.shelf));let n=0;for(const k of ids){const v=M.shelves[k];if(!v||v.del||used.has(k)||v.done)continue;shSet(v,'del',1);if(M.cur.shelf===k)M.cur.shelf='';n++}markMeta();renderCodes();return n}
 /* ---- 저장 ---- 바꿀 때마다 바로 작업 파일에 */
 function store(items){if(!M||READONLY||LOCK_LOST)return false;M.plan121={t:Math.max(now(),(M.plan121?.t||0)+1),by:M.dev?.id||'',d:{v:1,items:clone(items)}};markMeta();return true}
 function merge(w){const p=w?.plan121;if(M.sid===w?.sid&&p&&okDoc(p.d)&&(+p.t||0)>(M.plan121?.t||0))M.plan121=clone(p)}
 /* ---- 그리기 화면 ---- */
 const TOOLS=[['pick','고르기','<path d="M5 3l14 8-6 2-3 6z"/>'],['room','방','<path d="M4 4h16v16H4z"/>'],['rack','서가','<path d="M3 8h18v8H3zM9 8v8M15 8v8"/>'],['store','보관장소','<path d="M4 5h16v14H4zM4 12h16M10 8h4M10 15h4"/>'],['door','문','<path d="M4 20h4M8 20V6M8 6a14 14 0 0 1 12 14"/>'],['text','글자','<path d="M5 6h14M12 6v13"/>']];
 const HINT={pick:'눌러서 고르고, 고른 것은 끌어서 옮깁니다. 빈 곳을 끌면 화면이 움직입니다.',room:'모눈 위를 끌면 방이 그려집니다. 두 방을 겹치면 ㄱ자로 이어집니다.',rack:'서가 자리를 끌어 그립니다. 칸 수는 그린 뒤에 바꿉니다.',store:'캐비닛이나 보관장소 자리를 끌어 그립니다.',door:'문을 달 벽을 누르세요.',text:'글자를 넣을 자리를 누르세요.'};
 function open(){
  if(!M||READONLY||LOCK_LOST)return toast('보기 전용이라 배치도를 고칠 수 없습니다','n');if($('#edit121'))return;
  let I=clone(saved()||[]),sel=null,tool='pick',V={s:10,x:0,y:0},g=null,pinch=null,R=reg(),just=null;const undo=[],redo=[],pts=new Map();
  const dlg=document.createElement('dialog');dlg.id='edit121';dlg.setAttribute('aria-label','배치도 그리기');
  dlg.innerHTML='<header><b>배치도 그리기</b><span class="grow121"></span><button type="button" class="btn s" data-a="undo">되돌리기</button><button type="button" class="btn s" data-a="redo">다시 실행</button><button type="button" class="btn p" data-a="close">다 그렸음</button></header>'
   +'<div class="body121"><nav aria-label="그릴 것">'+TOOLS.map(([k,t,p])=>'<button type="button" data-tool="'+k+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg><span>'+t+'</span></button>').join('')+'</nav><div class="stage121"><svg fill="none" tabindex="0" role="img" aria-label="배치도 모눈"></svg><div class="zoom121"><button type="button" class="btn" data-a="fit">전체 보기</button><button type="button" class="btn" data-a="in" aria-label="확대">＋</button><button type="button" class="btn" data-a="out" aria-label="축소">－</button></div></div><aside></aside></div><p class="msg121" role="status"></p>';
  document.body.append(dlg);dlg.showModal();
  const q=s=>dlg.querySelector(s),svg=q('.stage121>svg'),side=q('aside'),msg=t=>q('.msg121').textContent=t||HINT[tool],cur=()=>sel?I[sel.i]:null;
  const Bt=(a,t,c='',x='')=>'<button type="button" class="btn '+c+'" data-a="'+a+'" '+x+'>'+t+'</button>';
  /* 고침 하나 = 되돌리기 하나. fn이 false를 돌려주면 없던 일로 */
  function edit(fn){const was=JSON.stringify(I),ws=sel&&clone(sel);if(fn()===false){I=JSON.parse(was);sel=ws;draw();return false}if(JSON.stringify(I)!==was){if(I.length>MAXI){I=JSON.parse(was);sel=ws;draw();msg('배치도에는 '+MAXI+'개까지 그릴 수 있습니다.');return false}
    if(!store(I)){I=JSON.parse(was);sel=ws;draw();msg('다른 창에서 이 조사를 열어 저장하지 못했습니다. 이 창을 닫고 다시 여세요.');return false}undo.push([was,ws]);if(undo.length>100)undo.shift();redo.length=0}draw();return true}
  function back(a,b){if(!a.length)return;const [s,w]=a.pop();b.push([JSON.stringify(I),sel&&clone(sel)]);I=JSON.parse(s);sel=w&&I[w.i]?w:null;if(!store(I))msg('저장하지 못했습니다. 이 창을 닫고 다시 여세요.');draw()}
  const S=(x,y)=>[x*U*V.s/10+V.x,y*U*V.s/10+V.y],W=(x,y)=>[(x-V.x)/V.s,(y-V.y)/V.s];
  /* 창이 열리며 커지는 동안에는 getBoundingClientRect가 실제보다 작게 나와 clientWidth로 잼 */
  const size=()=>({width:svg.clientWidth,height:svg.clientHeight});
  function fitView(){const r=size(),b=I.length?bounds(I):{x:0,y:0,w:44,h:30};V.s=Math.max(2,Math.min(26,(r.width-70)/b.w,(r.height-90)/b.h));V.x=(r.width-b.w*V.s)/2-b.x*V.s;V.y=(r.height-50-b.h*V.s)/2-b.y*V.s}
  function zoom(k,cx,cy){const r=size();cx??=r.width/2;cy??=r.height/2;const s=Math.min(60,Math.max(2,V.s*k)),f=s/V.s;V={s,x:cx-(cx-V.x)*f,y:cy-(cy-V.y)*f};paint()}
  const HS=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]],/* 얇은 네모는 손잡이를 바깥으로 벌려 서로 겹치지 않게 */grips=o=>o&&(o.k==='room'||o.k==='rack')?HS.map(([a,b])=>{const [x,y]=S(o.x+o.w*a,o.y+o.h*b),out=n=>Math.max(0,48-n*V.s)/2;return [x+(a-.5)*2*out(o.w),y+(b-.5)*2*out(o.h),a,b]}):[];
  function picture(){const r=size(),s=V.s,out=[],st=s>=7?1:5,line=(k,c,w)=>{const d=k*s,x0=((V.x%d)+d)%d,y0=((V.y%d)+d)%d;let p='';for(let x=x0;x<r.width;x+=d)p+='M'+x.toFixed(1)+' 0V'+r.height;for(let y=y0;y<r.height;y+=d)p+='M0 '+y.toFixed(1)+'H'+r.width;out.push('<path d="'+p+'" stroke="'+c+'" stroke-width="'+w+'"/>')};
   line(st,'#e3ebee',1);if(st===1)line(5,'#cbd8dd',1);
   out.push('<g transform="translate('+V.x+' '+V.y+') scale('+s/U+')">'+art(g?.view||I)+'</g>');
   const o=g?.view?g.view[g.sel]:I[sel?.i];if(o){const b=o.k==='text'?{x:o.x,y:o.y,w:wide(o.t)*1.1,h:1.3}:o.k==='door'?o.v?{x:o.x-.6,y:o.y,w:1.2,h:o.w}:{x:o.x,y:o.y-.6,w:o.w,h:1.2}:o,[x,y]=S(b.x,b.y);
    if(o.k==='rack'&&g?.op!=='draw'&&sel?.c){const c=cell(o,Math.min(sel.c[0],o.n-1),Math.min(sel.c[1],o.m-1)),[cx,cy]=S(c.x,c.y);out.push('<rect x="'+cx+'" y="'+cy+'" width="'+c.w*s+'" height="'+c.h*s+'" fill="#0b57d0" fill-opacity=".16" stroke="#0b57d0" stroke-width="2.5"/>')}
    out.push('<rect x="'+x+'" y="'+y+'" width="'+b.w*s+'" height="'+b.h*s+'" stroke="#0b57d0" stroke-width="2" stroke-dasharray="7 4"/>');for(const [hx,hy] of grips(o))out.push('<rect x="'+(hx-6)+'" y="'+(hy-6)+'" width="12" height="12" rx="3" fill="#fff" stroke="#0b57d0" stroke-width="2"/>')}
   for(const [ax,v] of g?.guide||[]){const [x,y]=S(v,v);out.push('<path d="'+(ax?'M0 '+y+'H'+r.width:'M'+x+' 0V'+r.height)+'" stroke="#0b57d0" stroke-width="1.5"/>')}
   return out.join('')}
  let raf=0;const paint=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(dlg.isConnected)svg.innerHTML=picture()})};
  function draw(){svg.innerHTML=picture();panel();q('[data-a=undo]').disabled=!undo.length;q('[data-a=redo]').disabled=!redo.length;for(const b of dlg.querySelectorAll('nav [data-tool]'))b.setAttribute('aria-pressed',b.dataset.tool===tool);svg.dataset.tool=tool;msg('')}
  const stepper=(t,k,v,hi=60)=>'<div class="step121"><span>'+t+'</span>'+Bt('less','－','',`data-k="${k}" aria-label="${t} 줄이기"${v<=1?' disabled':''}`)+'<input type="number" inputmode="numeric" min="1" max="'+hi+'" data-n="'+k+'" aria-label="'+t+'" value="'+v+'">'+Bt('more','＋','',`data-k="${k}" aria-label="${t} 늘리기"${v>=hi?' disabled':''}`)+'</div>';
  const chips=(L,h)=>L.length?'<section><h3>'+h+'</h3><div class="chips121">'+L.slice(0,24).map(t=>'<button type="button" class="chip sm" data-use="'+esc(t)+'">'+esc(t)+'</button>').join('')+(L.length>24?'<span class="sm mut">외 '+(L.length-24)+'개</span>':'')+'</div></section>':'';
  /* 적은 뒤 바로 옆 단추를 누르면, 적은 것이 반영되며 단추가 새로 그려져 누름이 사라짐 → 손을 뗀 다음에 다시 그림 */
  let held=false,stale=false,filling=false;
  const typing=()=>side.contains(document.activeElement)&&document.activeElement.matches('input');
  function panel(){if(held){stale=true;return}stale=false;const o=cur(),h=[],C=census(I,R),F=fresh(I,R);
   if(!o){if(!I.length)h.push('<h3>어떻게 시작할까요?</h3>'+(R.G.size?Bt('auto','등록된 번호로 자동 그리기','p')+'<p class="sm mut">등록된 서가 '+R.G.size+'개를 칸까지 나눠 한꺼번에 놓습니다. 그다음 끌어서 자리만 맞춥니다.</p>':'')+Bt('start','빈 모눈에 방부터 그리기',R.G.size?'':'p')+Bt('sample','예시 그림을 넣어 고쳐 보기'));
    else{h.push('<h3>그린 것</h3><p class="sm">방 '+I.filter(x=>x.k==='room').length+'개, 서가·보관장소 '+I.filter(x=>x.k==='rack').length+'개. 고칠 것을 누르세요.</p>');if(C.twice.length)h.push('<p class="warn121"><b>두 번 나온 번호</b> '+esc(C.twice.slice(0,6).join(', '))+(C.twice.length>6?' 외 '+(C.twice.length-6)+'개':'')+'</p>');
     if(R.all.size)h.push(C.left.length?chips(C.left,'아직 안 그린 번호 '+C.left.length+'개')+'<p class="sm mut">누르면 그 번호로 새 서가를 놓습니다.</p>':'<p class="sm mut">등록된 번호를 모두 그렸습니다.</p>');if(F.n)h.splice(1,0,'<section class="no121"><b>등록 안 된 번호 '+ranges(F).length+'개</b><p class="sm">'+esc(short(ranges(F)))+'</p>'+Bt('reg','서가로 등록','p')+'</section>');if(just)h.splice(1,0,'<section class="no121"><p>서가 '+just.length.toLocaleString()+'칸을 등록했습니다.</p>'+Bt('unreg','등록 취소')+'</section>');h.push(Bt('clear','모두 지우고 새로 그리기','s'))}}
   else if(o.k==='room')h.push('<h3>방</h3><label>방 이름 (안 적어도 됩니다)<input data-f="t" maxlength="40" value="'+esc(o.t||'')+'"></label><p class="sm mut">파란 네모 손잡이를 끌면 크기가 바뀝니다. 방을 끌면 안의 것도 함께 움직입니다.</p><div class="row121">'+Bt('del','방 지우기')+'</div>');
   else if(o.k==='door')h.push('<h3>문</h3>'+stepper('너비','door',o.w,20)+'<div class="row121">'+(o.gap?'':Bt('swing','여는 쪽 바꾸기'))+Bt('gap',o.gap?'문 달기':'문 없이 트기')+Bt('del','지우기')+'</div>');
   else if(o.k==='text')h.push('<h3>글자</h3><label>적을 글자<input data-f="t" maxlength="60" value="'+esc(o.t)+'"></label><div class="row121">'+Bt('del','지우기')+'</div>');
   else{const [c,l]=sel.c||=[0,0],t=label(o,c,l),aisle=o.gaps.includes(l+1);
    h.push('<h3>'+KINDS[o.s][0]+(o.n*o.m>1?' <span class="sm mut">'+o.n*o.m+'칸</span>':'')+'</h3>',stepper(o.m>1?'한 줄의 칸 수':'칸 수','n',o.n),stepper('줄 수','m',o.m));
    h.push('<section class="no121"><label>'+(o.n*o.m>1?'파란 칸의 번호':'번호')+'<input data-no maxlength="40" autocomplete="off" autocapitalize="characters" placeholder="예: A1-1~A1-6" value="'+esc(t)+'"></label><div class="row121">'+(o.n*o.m>1?Bt('fill','이어서 채우기','p')+Bt('one','이 칸만'):Bt('one','적기','p'))+'</div>'+(o.n*o.m>1&&!o.rule?'<p class="sm mut">한 칸만 적고 [이어서 채우기]를 누르면 나머지 번호가 저절로 들어갑니다.</p>':'')+'</section>');
    h.push('<div class="row121">'+(o.rule&&o.n>1?Bt('flip','번호 거꾸로'):'')+(o.n*o.m>1?Bt('turn','칸 방향 바꾸기'):'')+(l<o.m-1?Bt('aisle',aisle?'이 줄 다음 통로 없애기':'이 줄 다음에 통로'):'')+'</div>');
    h.push('<label>이름 (안 적어도 됩니다)<input data-f="t" maxlength="40" value="'+esc(o.t||'')+'" placeholder="예: 벽면 캐비닛"></label><div class="chips121" role="group" aria-label="모양">'+KINDS.map((k,i)=>'<button type="button" class="chip sm" data-s="'+i+'" aria-pressed="'+(o.s===i)+'">'+k[0]+'</button>').join('')+'</div><div class="row121">'+Bt('copy','복사')+Bt('del','지우기')+'</div>'+(o.n*o.m>1?'':chips(C.left.slice(0,12),'아직 안 그린 번호')))}
   const top=side.dataset.k===String(sel?.i)?side.scrollTop:0;/* 적던 칸이 사라질 때 브라우저가 change를 한 번 더 냄 → 그것은 받지 않음 */filling=true;side.innerHTML=h.join('');filling=false;side.scrollTop=top;side.dataset.k=String(sel?.i)}
  const noVal=()=>norm(q('[data-no]')?.value);
  /* 고른 칸의 번호에서 나머지를 이어 채움. 끝 칸에서 시작하면 반대쪽으로 */
  function fill(o,c,l,t){const e=c===o.n-1&&o.n>1,b=l===o.m-1&&o.m>1;o.rule={t,c:e?-1:c,l:b?-1:l,dc:e?-1:c?o.rule?.dc||1:1,dl:b?-1:l?o.rule?.dl||1:1};o.lab={}}
  function trim(o){for(const k of Object.keys(o.lab)){const [c,l]=k.split('/').map(Number);if(c>=o.n||l>=o.m)delete o.lab[k]}o.gaps=o.gaps.filter(x=>x<o.m)}
  function place(o){I.push(o);sel={i:I.length-1,...(o.k==='rack'?{c:[0,0]}:{})};tool='pick'}
  const inside=(L,r)=>L.filter(o=>o!==r&&(o.k==='room'?within(o,r):o.k==='door'?has(r,o.x+(o.v?0:o.w/2),o.y+(o.v?o.w/2:0)):o.k==='text'?has(r,o.x+.5,o.y+.6):has(r,o.x+o.w/2,o.y+o.h/2)));
  const viewC=()=>{const r=size();return W(r.width/2,r.height/2).map(Math.round)};
  const act={reg:async()=>{const ids=await register(I);if(!ids?.length)return;just=ids;R=reg();draw();msg('서가 '+ids.length.toLocaleString()+'칸을 등록했습니다. 이제 배치도에서 칸을 눌러 바로 '+(LG()?'점검':'입력')+'할 수 있습니다.')},
   unreg:()=>{const n=unregister(just);just=null;R=reg();draw();msg('서가 '+n+'칸의 등록을 취소했습니다.')},undo:()=>back(undo,redo),redo:()=>back(redo,undo),close:()=>shut(),fit:()=>{fitView();paint()},in:()=>zoom(1.35),out:()=>zoom(1/1.35),
   auto:()=>{edit(()=>{I=auto(R);sel=null});fitView();draw();msg('등록된 번호를 모두 놓았습니다. 서가를 눌러 고른 뒤 끌어서 자리를 맞추세요.')},start:()=>{tool='room';draw()},sample:()=>{edit(()=>{I=sample();sel=null});fitView();draw();msg('예시입니다. 눌러서 고쳐 보세요. [되돌리기]를 누르면 빈 모눈으로 돌아갑니다.')},
   clear:async()=>{if(await ask61('그린 것을 모두 지울까요? 등록된 서가와 철 기록은 그대로입니다. [되돌리기]로 살릴 수 있습니다.',{ok:'모두 지우기',danger:1})){edit(()=>{I=[];sel=null});fitView();draw()}},
   del:()=>edit(()=>{I.splice(sel.i,1);I=rehang(I);sel=null}),
   less:k=>count(k,-1),more:k=>count(k,1),
   fill:()=>{const t=noVal(),o=cur();if(!t)return msg('이 칸의 번호를 먼저 적으세요. 예: A1-1~A1-6, 47-01~47-08, 01');if(edit(()=>fill(o,...sel.c,t))!==false){const L=[];for(let l=0;l<cur().m;l++)for(let c=0;c<cur().n;c++)L.push(label(cur(),c,l));const no=L.filter(x=>!x).length;msg(!no?'번호 '+L.length+'칸을 채웠습니다.':no===L.length-1?'이 번호는 이어 갈 규칙을 찾지 못해 이 칸에만 적었습니다. A1, 01, A1-1~A1-6처럼 숫자나 글자 하나로 끝나게 적으세요.':'번호 '+(L.length-no)+'칸을 채웠습니다. '+no+'칸은 번호가 끝나 비워 두었습니다.')}},
   one:()=>edit(()=>{const o=cur(),t=noVal(),k=sel.c.join('/');if(o.n*o.m===1){o.rule=null;o.lab=t?{[k]:t}:{}}else{delete o.lab[k];if(label(o,...sel.c)!==t)o.lab[k]=t}}),
   flip:()=>edit(()=>{const o=cur(),r=o.rule,[c]=at(r,o);r.c=o.n-1-c;if(r.c===o.n-1)r.c=-1;r.dc=-r.dc;o.lab=Object.fromEntries(Object.entries(o.lab).map(([k,v])=>{const [a,b]=k.split('/').map(Number);return [(o.n-1-a)+'/'+b,v]}))}),
   turn:()=>edit(()=>{const o=cur();o.ax=o.ax==='h'?'v':'h'}),
   aisle:()=>edit(()=>{const o=cur(),k=sel.c[1]+1;o.gaps=o.gaps.includes(k)?o.gaps.filter(x=>x!==k):[...o.gaps,k].sort((a,b)=>a-b)}),
   swing:()=>edit(()=>{cur().sw=(cur().sw+1)%4}),gap:()=>edit(()=>{cur().gap?delete cur().gap:cur().gap=1}),
   /* 복사하면 번호도 다음 것으로 이어짐: A~D 묶음 → E부터 */
   copy:()=>edit(()=>{const o=clone(cur()),r=o.rule;if(r)r.t=step(r.t,0,o.m*r.dl*(r.dl<0?-1:1),o.n)||r.t;o.lab={};if(o.w>=o.h)o.y+=o.h+2;else o.x+=o.w+2+(ends(o,I.filter(z=>z.k==='room')).length?2:0);place(o)})};
  function count(k,d){edit(()=>{const o=cur();if(k==='door'){const W1=walls(I),x=o.x+(o.v?0:o.w/2),y=o.y+(o.v?o.w/2:0),w=o.w+d;if(w<1)return false;const n=nearWall(W1,x,y,o.v);if(n)Object.assign(o,onWall(n,w));return}
    o[k]=mint(o[k]+d,1,60);trim(o);/* 그린 크기는 그대로 두고, 줄이 너무 납작해질 때만 키움 */if(k==='m'&&d>0){const side=o.ax==='h'?'h':'w';o[side]=Math.max(o[side],Math.ceil(lines(o)*1.6))}sel.c=[Math.min(sel.c[0],o.n-1),Math.min(sel.c[1],o.m-1)]})}
  dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
   if(d.a)act[d.a](d.k);else if(d.tool){tool=d.tool;if(tool!=='pick')sel=null;draw()}
   else if(d.s)edit(()=>{const o=cur(),was=KINDS[o.s][0];o.s=+d.s;if(o.s===1&&!o.t)o.t='보관장소';else if(o.t===was&&o.s!==1)o.t=''});
   else if(d.use){const t=d.use;if(cur()?.k==='rack')edit(()=>{const o=cur();o.lab={};o.rule=null;o.lab['0/0']=t});else edit(()=>{const [x,y]=viewC();place(rack(x-2,y-1,4,2,{lab:{'0/0':t}}))})}});
  let heldT=0;const release=ms=>{clearTimeout(heldT);heldT=setTimeout(()=>{held=false;/* v122: 이름·번호를 적는 중에는 다시 그리지 않음(적던 글자가 끊기던 것) */if(stale&&!typing())panel()},ms)};
  side.addEventListener('focusout',()=>{if(stale&&!held)release(0)});
  side.addEventListener('pointerdown',()=>{held=true;release(3000)});
  /* 터치는 손을 뗀 뒤에야 입력 칸이 닫히고 누름이 옴 → 누름(click)이 오면 바로, 안 오면 0.4초 뒤 */
  dlg.addEventListener('pointerup',()=>release(400));dlg.addEventListener('pointercancel',()=>release(0));dlg.addEventListener('click',()=>release(0));
  /* 번호를 적고 단추를 안 누른 채 다른 곳을 눌러도 그 칸에는 남김 */
  side.addEventListener('change',e=>{if(filling)return;const n=e.target.dataset.n;if(n){const o=cur(),v=Math.round(+e.target.value);if(o&&v>0)count(n,mint(v,1,n==='door'?20:60)-(n==='door'?o.w:o[n]));else draw();return}if('no' in e.target.dataset){if(cur()?.k==='rack')act.one();return}const f=e.target.dataset.f;if(f)edit(()=>{const v=e.target.value.trim();if(cur().k==='text'&&!v)return false;cur()[f]=v})});
  side.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing||!e.target.matches('input'))return;e.preventDefault();if('no' in e.target.dataset){const o=cur(),[c,l]=sel.c;(o.n*o.m>1&&!o.rule&&(c===0||c===o.n-1)&&(l===0||l===o.m-1)?act.fill:act.one)()}else e.target.blur()});
  dlg.addEventListener('keydown',e=>{e.stopPropagation();if(e.target.matches('input'))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();act[e.shiftKey?'redo':'undo']();return}
   const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!sel||e.target!==svg)return;if(m){e.preventDefault();edit(()=>shift(I,sel.i,...m))}else if(e.key==='Delete'){e.preventDefault();act.del()}});
  let ending=false;function shut(){ending=true;dlg.close();dlg.remove();if(TAB==='draw')renderDraw44()}
  dlg.oncancel=e=>{e.preventDefault();if(tool!=='pick'||sel){tool='pick';sel=null;draw()}else shut()};dlg.onclose=()=>{if(!ending&&dlg.isConnected){dlg.showModal();draw()}};
  /* 벽이나 옆 네모 가까이에서는 거기에 붙음(손가락으로는 한 눈금을 정확히 맞추기 어려움). 붙은 자리는 파란 줄로 보임. 크게 보면 붙는 거리가 줄어 떼어 놓기 쉬움 */
  function edges(skip,ax){const E=new Set();for(const o of I)if(!skip.includes(o)&&(o.k==='room'||o.k==='rack')){const [a,n]=ax?[o.y,o.h]:[o.x,o.w];E.add(a);E.add(a+n)}return [...E]}
  function stick(v,E){const tol=Math.min(1.5,10/V.s);let b=null;for(const e of E)if(Math.abs(e-v)<tol&&(b==null||Math.abs(e-v)<Math.abs(b-v)))b=e;return b}
  function snap(x,y,E){const a=stick(x,E[0]),b=stick(y,E[1]);if(g){if(a!=null)g.guide.push([0,a]);if(b!=null)g.guide.push([1,b])}return [a??Math.round(x),b??Math.round(y)]}
  /* 옮길 때는 양쪽 끝 가운데 더 가까운 쪽을 붙임 */
  function snapMove(o,dx,dy,E){const one=(p,n,d,L,ax)=>{let best=null;for(const q of [p+d,p+n+d]){const e=stick(q,L);if(e!=null&&(!best||Math.abs(e-q)<Math.abs(best[0])))best=[e-q,e]}if(!best)return Math.round(d);g.guide.push([ax,best[1]]);return Math.round(d+best[0])};return [one(o.x,o.w,dx,E[0],0),one(o.y,o.h,dy,E[1],1)]}
  /* 옮기기: 방은 안의 것과 함께, 문은 벽을 따라 */
  function shift(L,i,dx,dy){const o=L[i];if(o.k==='door'){const n=nearWall(walls(L),o.x+(o.v?0:o.w/2)+dx,o.y+(o.v?o.w/2:0)+dy);if(n)Object.assign(o,onWall(n,o.w));return}for(const z of [o,...(o.k==='room'?inside(L,o):[])]){z.x+=dx;z.y+=dy}}
  /* 방의 벽을 옮기면 그 벽에 단 문도 따라감 */
  function resize(L,i,a,b,x,y){const o=L[i],was={...o};stretch(o,a,b,x,y);if(o.k!=='room')return;for(const z of L)if(z.k==='door'){const p=z.v?z.x:z.y,u=(z.v?z.y:z.x)+z.w/2,lo=z.v?was.y:was.x,hi=z.v?was.y+was.h:was.x+was.w;if(u<lo||u>hi)continue;if(z.v){if(p===was.x)z.x=o.x;else if(p===was.x+was.w)z.x=o.x+o.w}else if(p===was.y)z.y=o.y;else if(p===was.y+was.h)z.y=o.y+o.h}}
  function stretch(o,a,b,x,y){const x0=a===0?Math.min(x,o.x+o.w-1):o.x,x1=a===1?Math.max(x,o.x+1):o.x+o.w,y0=b===0?Math.min(y,o.y+o.h-1):o.y,y1=b===1?Math.max(y,o.y+1):o.y+o.h;Object.assign(o,{x:x0,y:y0,w:x1-x0,h:y1-y0})}
  /* ---- 손가락·마우스 ---- 두 손가락은 언제나 옮겨 보기·확대이고, 하던 그리기는 취소 */
  const pos=e=>{const b=svg.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
  function find(x,y){const slack=10/V.s;for(let i=I.length-1;i>=0;i--)if(I[i].k==='text'&&has({x:I[i].x-slack/2,y:I[i].y-slack/2,w:wide(I[i].t)*1.1+slack,h:1.3+slack},x,y))return i;
   for(let i=I.length-1;i>=0;i--)if(I[i].k==='rack'&&has(I[i],x,y))return i;
   for(let i=I.length-1;i>=0;i--){const o=I[i];if(o.k==='door'&&has(o.v?{x:o.x-slack-.3,y:o.y,w:slack*2+.6,h:o.w}:{x:o.x,y:o.y-slack-.3,w:o.w,h:slack*2+.6},x,y))return i}
   for(let i=I.length-1;i>=0;i--)if(I[i].k==='rack'&&has({x:I[i].x-slack,y:I[i].y-slack,w:I[i].w+slack*2,h:I[i].h+slack*2},x,y)&&Math.min(I[i].w,I[i].h)*V.s<24)return i;
   let r=-1;I.forEach((o,i)=>{if(o.k==='room'&&has(o,x,y)&&(r<0||o.w*o.h<I[r].w*I[r].h))r=i});return r}
  svg.addEventListener('pointerdown',e=>{if(e.button)return;svg.focus({preventScroll:true});try{svg.setPointerCapture(e.pointerId)}catch{}const p=pos(e);pts.set(e.pointerId,p);
   if(pts.size===2){g=null;const [a,b]=[...pts.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2],V:{...V}};paint();return}if(pts.size>2)return;
   const w=W(...p),touch=e.pointerType==='touch';let op='pan',hd=null,i=-1;
   if(['room','rack','store'].includes(tool))op='draw';else if(tool==='pick'){let m=touch?22:12;for(const z of grips(cur())){const d=Math.hypot(z[0]-p[0],z[1]-p[1]);if(d<m){m=d;hd=z}}i=find(...w);
    /* 작은 네모에서는 손잡이가 가운데까지 덮어 옮길 수 없으므로, 안쪽 가운데를 누르면 옮기기 */
    const o=cur();if(hd&&o&&i===sel.i&&Math.abs(w[0]-o.x-o.w/2)<o.w*.25&&Math.abs(w[1]-o.y-o.h/2)<o.h*.25)hd=null;
    if(hd)op='size';else if(i>=0&&(sel?.i===i||!touch&&I[i].k!=='room'))op='move'}
   g={p,w,op,hd,i:op==='size'?sel.i:i,V:{...V},far:touch?9:4,moved:false}});
  svg.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=pos(e);pts.set(e.pointerId,p);
   if(pinch&&pts.size>=2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],s=Math.min(60,Math.max(2,pinch.V.s*d/Math.max(20,pinch.d))),f=s/pinch.V.s;V={s,x:m[0]-(pinch.m[0]-pinch.V.x)*f,y:m[1]-(pinch.m[1]-pinch.V.y)*f};paint();return}
   if(!g)return;if(!g.moved){if(Math.hypot(p[0]-g.p[0],p[1]-g.p[1])<g.far)return;g.moved=true;if(g.op==='move'&&sel?.i!==g.i)sel={i:g.i,...(I[g.i].k==='rack'?{c:[0,0]}:{})}}
   const w=W(...p);g.guide=[];const Eo=()=>{const o=I[g.i],k=o.k==='room'?[o,...inside(I,o)]:[o];return [edges(k,0),edges(k,1)]};if(g.op==='pan')V={s:V.s,x:g.V.x+p[0]-g.p[0],y:g.V.y+p[1]-g.p[1]};
   else if(g.op==='draw'){const E=[edges([],0),edges([],1)];g.box=boxOf(snap(...g.w,E),snap(...w,E));const o=drawn(g.box,tool);g.view=[...I,o];g.sel=I.length;q('.msg121').textContent=o.k==='room'?'방 크기를 맞추고 손을 떼세요.':o.m>1?'한 줄 '+o.n+'칸, '+o.m+'줄. 손을 뗀 뒤에 바꿀 수 있습니다.':o.n+'칸. 손을 뗀 뒤에 바꿀 수 있습니다.'}
   else{const L=clone(I);const z=L[g.i];if(g.op==='size'){resize(L,g.i,g.hd[2],g.hd[3],...snap(...w,Eo()));g.view=rehang(L)}else{const o=I[g.i],dx=w[0]-g.w[0],dy=w[1]-g.w[1],d=o.k==='door'?[dx,dy]:o.k==='text'?[Math.round(dx),Math.round(dy)]:snapMove(o,dx,dy,Eo());shift(L,g.i,...d);g.view=I[g.i].k==='room'?rehang(L):L}g.sel=g.view.indexOf(z)}/* 문이 빠지면 번호가 밀리므로 옮긴 것의 새 번호를 적어 둠 */
   paint()});
  const boxOf=(a,b)=>{const x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]);return {x,y,w:Math.max(1,Math.abs(a[0]-b[0])),h:Math.max(1,Math.abs(a[1]-b[1]))}};
  /* 끈 크기로 칸 수를 어림잡음: 띠 모양이면 한 줄, 넓은 네모면 여러 줄 */
  function drawn(b,kind){if(kind==='room')return {k:'room',...b,w:Math.max(3,b.w),h:Math.max(3,b.h),t:''};const store=kind==='store',big=Math.min(b.w,b.h)>=7,ax=big||b.w>=b.h?'h':'v',len=ax==='h'?b.w:b.h;
   return rack(b.x,b.y,b.w,b.h,{s:store?1:0,t:store?'보관장소':'',ax,n:mint(len/3.7,1,12),m:big&&!store?mint(b.h/2.2,1,30):1})}
  const finish=e=>{if(!pts.delete(e.pointerId))return;if(pinch){if(!pts.size)pinch=null;return}const a=g;g=null;if(!a)return;if(e.type==='pointercancel')return draw();
   const [x,y]=a.w,rx=Math.round(x),ry=Math.round(y);
   if(a.moved){if(a.op==='draw'){const k=tool;edit(()=>place(drawn(a.box,k)));msg(k==='room'?'방을 그렸습니다. 이어서 [서가]나 [문]을 누르세요.':'칸 수를 맞추고, 번호를 적어 [이어서 채우기]를 누르세요.')}else if(a.view)edit(()=>{I=a.view;sel=a.sel<0?null:{...sel,i:a.sel}});else draw();return}
   if(a.op==='draw'){const k=tool;edit(()=>place(drawn(k==='room'?{x:rx,y:ry,w:30,h:20}:{x:rx,y:ry,w:18,h:2},k)));return}
   if(tool==='door'){const n=nearWall(walls(I),x,y);if(!n||n.d>Math.max(2,28/V.s))return msg(n?'벽을 눌러 주세요. 굵은 검은 선이 벽입니다.':'방을 먼저 그리세요. 문은 벽에 답니다.');edit(()=>place({k:'door',...onWall(n,Math.min(4,n.w.b-n.w.a)),sw:0}));msg('문을 달았습니다. [여는 쪽 바꾸기]로 방향을 맞추고, 끌면 벽을 따라 움직입니다.');return}
   if(tool==='text'){edit(()=>place({k:'text',x:rx,y:ry,t:'글자'}));const i=q('[data-f=t]');i?.focus();i?.select();return}
   /* 모서리 칸은 손잡이와 겹침: 끌지 않고 누르기만 했으면 칸을 고른 것 */if(a.hd&&(a.i=find(x,y))<0)return draw();if(a.i<0)sel=null;else{const o=I[a.i];sel={i:a.i};if(o.k==='rack')sel.c=cellAt(o,x,y)||[0,0]}draw()};
  svg.addEventListener('pointerup',finish);svg.addEventListener('pointercancel',finish);
  svg.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15,...pos(e))},{passive:false});
  const ro=new ResizeObserver(()=>{if(dlg.isConnected)paint();else ro.disconnect()});ro.observe(svg);fitView();draw()
 }
 /* ---- [서가 도면] 탭에서 보기 ---- */
 let word='',lit='',sid='',big=1,zone=-1;
 const looks=ids=>{const s=ids.map(id=>MapP.st(id)),k=s.includes('bad')?'bad':s.includes('left')?'left':s.every(v=>v==='done')?'done':s.some(v=>v!=='none')?'prog':'none',z=MapP.kinds.find(v=>v[0]===k);return {fill:k==='none'?'#fff':z[2],mark:z[3],say:z[1]+(ids.length>1?', 완료 '+s.filter(v=>v==='done').length+'/'+ids.length+'칸':'')}};
 function which(){let v='';try{v=localStorage.getItem('slr-pane121')||''}catch(e){quiet(e)}return v||(saved()||!M?.draw44?'plan':'rack')}
 function keep(v){try{localStorage.setItem('slr-pane121',v)}catch(e){quiet(e)}}
 function show(v){keep(v);renderDraw44()}
 async function goCell(id){if(!LG()&&F.mode==='edit')return toast('수정 중인 철을 먼저 저장하세요','n');if(LG())ckOpen(id);else{if(await setShelf(id)===false)return;go('input')}}
 async function pickCell(t,ids){if(ids.length===1)return goCell(ids[0]);const say=id=>MapP.kinds.find(v=>v[0]===MapP.st(id))[1]+' · '+MapP.n(id)+'철';
  const p=modal('<h3>'+esc(t)+'</h3><p class="sm mut">'+(LG()?'점검':'입력')+'할 칸을 누르세요.</p><div class="list121">'+ids.map(id=>'<button type="button" class="btn" data-id="'+esc(id)+'"><b>'+esc(id)+'</b><span class="sm">'+say(id)+'</span></button>').join('')+'</div>',[{label:'닫기',v:null}]);
  let want='';$$('#modalBox [data-id]').forEach(b=>b.onclick=()=>{want=b.dataset.id;$('#modalBox .acts button').click()});await p;if(want)goCell(want)}
 function print(){const I=saved();if(!I?.length)return;const z=zones(I)[zone],b=pad(z?z.b:bounds(I),2),tall=b.h>b.w,f=document.createElement('iframe');f.style.cssText='position:fixed;width:1px;height:1px;left:-9999px';document.body.append(f);f.onload=()=>{const w=f.contentWindow;w.onafterprint=()=>setTimeout(()=>f.remove(),200);w.focus();w.print()};
  f.srcdoc='<!doctype html><meta charset="utf-8"><title>서고 배치도</title><style>@page{size:'+(tall?'portrait':'landscape')+';margin:8mm}body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}svg{display:block;width:100%;height:calc(100vh - 2mm)}</style>'+svgOf(I,b,art(z?part(I,z):I))}
 /* 탭을 그림. 배치도를 보이는 중이면 true(3D 도면은 만들지 않음) */
 function render(){const tab=$('#t-draw'),old=$('#draw44');/* 휴대폰에서는 쓰지 않음(사용자 지시): 예전 도면만. 자료는 작업 파일에 그대로 남음 */if(!tab||!old||!M||mode44()==='phone'){$('#plan121')?.remove();if(old)old.hidden=false;return false}
  if(sid!==M.sid){sid=M.sid;word=lit='';big=1;zone=-1}let el=$('#plan121');if(!el){el=document.createElement('div');el.id='plan121';old.before(el)}const on=which()==='plan',I=saved(),ro=READONLY||LOCK_LOST;old.hidden=on;el.classList.remove('on121');
  const bar='<div class="bar121"><div class="seg121" role="group" aria-label="도면 종류"><button type="button" data-pane="plan" aria-pressed="'+on+'">배치도</button><button type="button" data-pane="rack" aria-pressed="'+!on+'">정면도 · 3D</button></div>';
  if(!on)el.innerHTML=bar+'</div>';
  else if(!I?.length){const n=rackGroups().length;el.innerHTML=bar+'</div><div class="none121"><h3>아직 그린 배치도가 없습니다</h3><p>모눈종이에 네모를 끌듯이 방과 서가를 그립니다. 치수를 몰라도 됩니다.'+(n?'':' 서가를 등록하지 않았어도 그릴 수 있고, 그린 번호를 한꺼번에 서가로 등록합니다.')+'</p><div class="row121">'+(n?'<button type="button" class="btn p" data-go121="auto"'+(ro?' disabled':'')+'>등록된 번호로 자동 그리기</button>':'')+'<button type="button" class="btn'+(n?'':' p')+'" data-go121="edit"'+(ro?' disabled':'')+'>직접 그리기</button></div></div>'}
  else{const R=reg(),C=census(I,R),F=fresh(I,R),K=MapP.kinds,w=clean52(word),match=(t,ids)=>!!w&&(clean52(t)===w||ids.some(id=>clean52(id)===w)||w.length>1&&ids.some(id=>clean52(id).startsWith(w))),cells=ids=>ids.some(id=>id===lit),found=(t,ids)=>match(t,ids)||!!lit&&cells(ids),Z=zones(I);if(zone>=Z.length)zone=-1;const b=pad(zone<0?bounds(I):Z[zone].b,1.5),J=zone<0?I:part(I,Z[zone]);
   el.classList.add('on121');el.innerHTML=bar+'<input type="search" id="find121" placeholder="서가 번호 찾기" aria-label="배치도에서 서가 번호 찾기" value="'+esc(word)+'"><span class="grow121"></span><button type="button" class="btn s" data-go121="small"'+(big<=1?' disabled':'')+'>작게</button><button type="button" class="btn s" data-go121="big"'+(big>=4?' disabled':'')+'>크게</button><button type="button" class="btn s" data-go121="print">인쇄</button><button type="button" class="btn'+(F.n&&!ro?'':' p')+'" data-go121="edit"'+(ro?' disabled':'')+'>고치기</button></div>'
    +(F.n&&!ro?'<div class="todo121"><span>배치도에 적은 번호 <b>'+ranges(F).length+'개</b>가 아직 서가로 등록되지 않았습니다.</span><button type="button" class="btn p" data-go121="reg">서가로 등록</button></div>':'')+(Z.length>1?'<div class="zones121" role="group" aria-label="볼 방">'+[{t:'전체'},...Z].map((z,i)=>'<button type="button" class="chip" data-zone="'+(i-1)+'" aria-pressed="'+(zone===i-1)+'">'+esc(z.t)+'</button>').join('')+'</div>':'')+'<div class="view121">'+svgOf(J,b,art(J,R.all.size?looks:null,R,w||lit?found:null),'role="group" aria-label="서고 배치도" style="width:'+big*100+'%;height:'+big*100+'%"')+'</div><p class="legend121 sm">'+(C.seen.size?K.map(k=>'<span><i style="background:'+(k[0]==='none'?'#fff':k[2])+'">'+k[3]+'</i>'+k[1]+'</span>').join(''):'')+(C.left.length?'<span class="mut">아직 안 그린 번호 '+C.left.length+'개</span>':'')+'</p>';
   const inp=$('#find121');inp.oninput=()=>{word=inp.value;lit='';const p=inp.selectionStart;render();const n=$('#find121');n.focus();n.setSelectionRange(p,p)};
   const tap=t=>{const c=t.closest?.('[data-cell]');if(!c)return;const [i,k]=c.dataset.cell.split(':'),[a,l]=k.split('/').map(Number),s=label(J[+i],a,l),ids=idsOf(s,R);if(ids.length)pickCell(s,ids);else if(s&&J[+i].s<2)regHere(s)};
   const v=$('.view121',el);v.onclick=e=>tap(e.target);v.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap(e.target)}}}
  $$('[data-zone]',el).forEach(b=>b.onclick=()=>{zone=+b.dataset.zone;big=1;render()});
  $$('[data-pane]',el).forEach(b=>b.onclick=()=>show(b.dataset.pane));
  $$('[data-go121]',el).forEach(b=>b.onclick=()=>{const k=b.dataset.go121;if(k==='print')return print();if(k==='reg')return regHere();if(k==='big'||k==='small'){const v=$('.view121',el),cx=(v.scrollLeft+v.clientWidth/2)/big,cy=(v.scrollTop+v.clientHeight/2)/big;big+=k==='big'?1:-1;render();const w=$('.view121',el);w.scrollLeft=cx*big-w.clientWidth/2;w.scrollTop=cy*big-w.clientHeight/2;$('#plan121 [stroke="#0b57d0"]')?.scrollIntoView({block:'center',inline:'center'});return}if(k==='auto'){const L=auto(reg());if(L.length>MAXI)return toast('서가가 너무 많아 저절로 그릴 수 없습니다','n');if(!store(L))return toast('보기 전용이라 그릴 수 없습니다','n')}open()});
  return on}
 async function regHere(only){const ids=await register(saved(),only);if(!ids?.length)return;render();toast('서가 '+ids.length.toLocaleString()+'칸을 등록했습니다','',{label:'되돌리기',fn:()=>{toast('서가 '+unregister(ids)+'칸의 등록을 취소했습니다');if(TAB==='draw')render()}})}
 /* 다른 화면의 [도면에서 보기]: 배치도에 있는 번호면 배치도에서 짚어 줌 */
 function focus(id){const I=saved();if(!I?.length||mode44()==='phone'||!census(I,reg()).seen.has(id)){keep('rack');return false}keep('plan');sid=M.sid;lit=id;word='';zone=-1;go('draw');render();$('#plan121 [stroke="#0b57d0"]')?.scrollIntoView({block:'center',inline:'center'});return true}
 return {open,render,merge,focus,_:{zones,part,ends,fresh,step,norm,label,auto,okDoc,walls,idsOf,census,bounds}}
})();
