/* ---------------- 서고 배치도 ----------------
   M.map={t, r:{서가:[x,y,가로놓임]}, m:[{i,x,y,t}]}. 한 칸 = MU px. 서가 한 줄은 2×3칸(세로) 또는 3×2칸(가로) */
const MU=26,MAPS={ed:false,sel:'',md:'prog',open:''};
const MMD=[['prog','점검 진행'],['bad','없음·위치다름'],['old','보존기간 경과'],['spot','찾아볼 철']];
const mint=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v)||0));
function code42(id){
 const [k,sep,cl]=parts49(id);
 return (/^\d{2,3}$/.test(k)&&+k>0||/^[A-Z]$/.test(k))&&/^\d{1,2}$/.test(cl)&&+cl>0&&+cl<=12?[k,cl]:null
}
const num42=n=>String(n).padStart(2,'0');
/* v59: 알파벳 서가(A-01, B-03)도 도면을 자동으로 그림. 숫자 서가가 먼저, 그다음 A~Z */
const kL59=k=>/^[A-Z]$/.test(k);
const kCmp59=(a,b)=>(kL59(a)-kL59(b))||(kL59(a)?a.localeCompare(b):+a-+b||a.localeCompare(b));
const kAt59=(s,j)=>kL59(s)?(s.charCodeAt(0)+j<=90?String.fromCharCode(s.charCodeAt(0)+j):''):(+s+j<=999?String(+s+j).padStart(s.length,'0'):'');
function plan42(ids,bays=5,faces=2,rev=false,manual=''){
 const keys=new Set(),plain=new Set(),top=new Map(),slots50=new Set(),over53=new Set();let levels=0;
 for(const id of ids){const c=code42(id);if(c){const sig=c[0]+':'+Number(c[1]);if(slots50.has(sig))plain.add(c[0]);slots50.add(sig);keys.add(c[0]);top.set(c[0],Math.max(top.get(c[0])||0,+c[1]))}else{const p=parts49(id);if(/^\d{2,3}$/.test(p[0])&&/^\d{1,3}$/.test(p[2])&&+p[2]>12){over53.add(p[0]);continue}plain.add(p[0])}}/* v53 D2: 13칸 이상인 열은 칸 하나 때문에 열 전체가 도면에서 빠졌음 → 12칸까지 그리고 나머지 칸만 뺌 */
 plan42.over53=[...over53];
 for(const k of plain)keys.delete(k);
 if(!keys.size)return null;if(!Number.isInteger(bays)||bays<1||bays>16||![1,2].includes(faces))throw Error('서가 묶음 규격을 확인하세요.');
 const used=new Set(),groups=[];
 function add(a,b=[]){
 if(!a.length||Math.max(a.length,b.length)>16)throw Error('한 면은 1~16열까지 가능합니다.');
 for(const k of [...a,...b]){
 if(used.has(k))throw Error(k+'열이 중복되었습니다.');
 if(plain.has(k))throw Error(k+'열의 번호 형식이 섞여 있습니다.');
 used.add(k)
 }
 const t='랙 '+num42(groups.length+1);
 if(plain.has(t))throw Error(t+' 이름이 이미 사용 중입니다.');
 groups.push({t,cols:[a,b]})
 }
 if(manual.trim()){
 for(const line of manual.trim().split(/\n+/)){
 const sides=line.trim().split('/');if(sides.length>2)throw Error('한 서가 묶음에는 A면과 B면만 지정하세요.');
 add(...sides.map(str=>str.trim().split(/[,， ]+/).flatMap(v=>{
 const L=/^([A-Za-z])(?:[-~]([A-Za-z]))?$/.exec(v);if(L){const a=L[1].toUpperCase().charCodeAt(0),b=(L[2]||L[1]).toUpperCase().charCodeAt(0);if(Math.abs(b-a)>=16)throw Error('번호 범위를 확인하세요. 예) A-D / E-H');return Array.from({length:Math.abs(b-a)+1},(_,i)=>String.fromCharCode(a+i*Math.sign(b-a)))}
 const m=/^(\d{1,3})(?:[-~](\d{1,3}))?$/.exec(v);
 if(!m||!+m[1]||m[2]&&(!+m[2]||Math.abs(+m[2]-m[1])>=16))throw Error('번호 범위를 확인하세요. 예) 01-04 / 05-08');
 const a=+m[1],b=+(m[2]||a);
 return Array.from({length:Math.abs(b-a)+1},(_,i)=>String(a+i*Math.sign(b-a)).padStart(Math.max(2,m[1].length),'0'))
 })))
 }
 const missing=[...keys].filter(k=>!used.has(k));if(missing.length)throw Error('빠진 번호대가 있습니다. '+missing.slice(0,8).join(', '))
 }else{
 const sorted=[...keys].sort(kCmp59),size=bays*faces;
 for(let i=0;i<sorted.length;){
 const start=sorted[i],arr=[];if(used.has(start)){i++;continue}
 for(let j=0;j<size&&kAt59(start,j);j++){
 const k=kAt59(start,j);
 if(used.has(k)||plain.has(k))break;
 arr.push(k);if(sorted[i]===k)i++
 }
 add(arr.slice(0,bays),arr.slice(bays))
 }
 }
 for(const g of groups){g.need=Math.max(0,...g.cols.flat().map(k=>top.get(k)||0));g.levels=g.need||5;levels=Math.max(levels,g.levels)}/* v54: 새 도면을 최소 5단으로 그려 '전체 50칸'처럼 실제(30칸)보다 많게 나옴 → 등록된 칸 수만큼(칸이 하나도 없는 서가만 5단) */
 levels=levels||5;
 return {groups,rev,bays,faces,levels,manual}
}
/* v20 서고 도면 고르기: 작업 파일 도면(M.draw44)이 기본. 이 기기 초안이 더 늦게 저장됐거나(읽기 전용·다른 창 잠금 때) 작업 파일 도면이 깨졌으면 이 기기 것 */
function pick44(local,key,ok){const w=M?.draw44,f=ok||(p=>p&&typeof p==='object'&&Array.isArray(p.objects)),lt=+lsGet(key+':t')||0,lg=local!=null&&f(local);
  if(w&&w.d&&f(w.d)&&!(lg&&lt>(w.t||0)))return w.d;return lg?local:(w?.d??local??null)}
/* v115: 합치면 더 늦게 저장한 도면으로 바뀌는데, 바뀌기 전 도면을 다시 열 길이 없었음 → 이 기기에 남겨 두고(keepDraw115) 서가 도면에서 엶 */
function keepDraw115(){const w=M?.draw44,k=uxKey()+':drawing43';if(!w?.d||READONLY||(+lsGet(k+':t')||0)>(w.t||0))return;try{localStorage.setItem(k,JSON.stringify(w.d));localStorage.setItem(k+':t',String(w.t||1))}catch(e){quiet(e)}}
function layouts42(){
 const g=rackGroups(),ids=g.flatMap(([,a])=>a.map(v=>v.s.id));
 const d=pick44(uxRead(uxKey()+':drawing43',uxRead(uxKey()+':drawing42',null)),uxKey()+':drawing43');
 if(d&&!d.plan42)return g;
 try{
 const p=d?.plan42||plan42(ids);
 if(!p)return g;
 const rows=new Map(g),out=[];
 for(const {t,cols,levels=p.levels} of p.groups){
 const a=[],height=Math.max(levels,...cols.flat().flatMap(k=>(rows.get(k)||[]).map(v=>+v.cl||0)));
 cols.forEach((side,f)=>side.forEach((k,b)=>{
 for(const v of rows.get(k)||[])a.push({...v,cl:v.s.id,grid42:[f,b,p.rev?height-+v.cl:+v.cl-1,height]});
 rows.delete(k)
 }));
 if(a.length)out.push([t,a])
 }
 return [...out,...rows]
 }catch{return g}
}
function grid42(host,items,nodes){
 if(!host||!items?.[0]?.grid42||nodes.length!==items.length)return;
 const rows=Math.max(1,...items.map(x=>x.grid42[3]||x.grid42[2]+1)),n=Math.max(...items.map(x=>x.grid42[1]+1));
 host.style.cssText+=';display:grid;grid-template-columns:repeat('+n+',minmax(74px,1fr));overflow:auto;gap:5px;grid-auto-rows:minmax(38px,auto);';
 const faces=new Set();
 items.forEach((v,i)=>{
 const [f,b,l]=v.grid42,offset=f*(rows+1);
 if(!nodes[i])return;
 nodes[i].style.gridArea=(offset+2+l)+' / '+(b+1);
 if(!faces.has(f)){
 faces.add(f);const h=document.createElement('strong');h.textContent=f?'B면':'A면';h.style.cssText='align-self:center;grid-column:1/-1;grid-row:'+(offset+1);host.append(h)
 }
 })
}
function studio38(){
 if(!M)return toast('조사를 먼저 시작하세요','n');
 {const old=$('#studio38');if(old){if(old.classList.contains('embed44')&&TAB!=='draw')go('draw');else old.scrollIntoView?.({block:'nearest'});return}} // v13: 이미 열린 도면이 있으면 조용히 끝내지 않고 그 도면으로 보냄
 const dlg=document.createElement('dialog'),key=uxKey()+':drawing43',base=M,history=[],types=['벽','출입구','통로','책상','기둥','메모','화살표'];
 /* v32: 보기 상태면 랙을 옮기지 않음. 태블릿 가로는 [도면 설정]을 열었을 때만 옮김 */
 let heal32=false;  /* v32: 새 번호 자동 연결만 있고 사람이 고친 것은 없음 */
 const viewLock32=()=>(dlg.classList.contains('view28')||document.documentElement.dataset.layout13==='wide'&&dlg.classList.contains('embed44'))&&!(document.documentElement.dataset.layout13==='wide'&&dlg.classList.contains('config13'));/* v57(A5): 넓은 화면 보기에서는 [도면 설정]을 열었을 때만 랙을 끎(실수로 옮기면 되돌릴 단추가 숨어 있었음) */
 const initial=()=>{
 const d=mapGet();
 return {title:String(M.name||'서고')+' 배치도',objects:[...d.ks.map(k=>{const [x,y,r]=d.r[k],[w,h]=mapWH(r);return {k:'서가',t:k,x,y,w,h}}),...d.m.map(m=>({k:'메모',t:m.t,x:m.x,y:m.y,w:4,h:1}))]}
 };
 const original=initial(),names=new Set(original.objects.filter(o=>o.k==='서가').map(o=>o.t));
 const $r=id=>dlg.querySelector('#'+id+'39');
 const presets=[
 ['고정 단식 · 예시',0,1,1,6,900,320,2100,120],
 ['고정 복식 · 예시',0,2,1,6,900,600,2100,120],
 ['이동 복식 · 예시',1,2,3,6,2700,650,2200,150],
 ['기관 사례 · 이동 4련',1,2,4,6,3695,505,2255,150],
 ['기관 사례 · 이동 7련',1,2,7,6,6395,505,2255,150],
 ['기관 사례 · 고정 6련',0,2,6,6,5395,1000,2255,120],
 ['기관 사례 · 고정 4련',0,2,4,6,3695,505,2255,120]];
 const fields=['drive','faces','bays','levels','length','depth','height','base'],limits=[[0,1],[1,2],[1,16],[1,12],[300,20000],[200,2000],[700,5000],[0,500]];
 const profile=i=>Object.fromEntries(fields.map((k,j)=>[k,presets[i][j+1]]));
 const spec=o=>o.spec||profile(1);
 const valid39=p=>p&&typeof p==='object'&&fields.every((k,i)=>Number.isInteger(p[k])&&p[k]>=limits[i][0]&&p[k]<=limits[i][1]);
 const israck=o=>o?.k==='서가';
 function footprint(o){if(!israck(o))return o;const s=spec(o),across=o.w===3;return {...o,spec:s,w:(across?s.length:s.depth)/500,h:(across?s.depth:s.length)/500,across}}
 const count39=new Map(),byCell=new Map();
 for(const [k,cells] of rackGroups()){count39.set(k,{cells:cells.length,n:0,q:0});for(const v of cells)byCell.set(v.s.id,k)}
 for(const x of I.values()){
 if(x.del||x.ledOf||isLed(x)&&!x.mvd&&!(x.chk==='있음'||x.chk==='위치다름'&&x.real))continue; /* v86: 실제 위치를 안 적은 '위치다름'을 대장 서가에 세어 칸 합·이동 화면과 달랐음 */
 const g=count39.get(byCell.get(locOf(x)));if(g){g.n++;g.q+=qtyOf(x)}
 }
 const cells41=[...byCell.keys()],base41=new Map(byCell),counts41=new Map(count39);
 const slotIds50=new Map();
 for(const id of cells41){const c=code42(id);if(!c)continue;const k=c[0]+':'+Number(c[1]);slotIds50.set(k,slotIds50.has(k)?null:id)}
 const number50=(k,l)=>slotIds50.get(k+':'+Number(l))??(k+'-'+num42(l));
 const pair41=id=>/^(0[1-9]|[1-9]\d)-(0[1-9]|1[0-6])$/.exec(id);
 
 const pad41=n=>String(n).padStart(2,'0');
 let first42=null;try{first42=plan42(cells41)}catch(e){quiet(e)}
 function make42(base,p){
 const next=clone(base),taken=new Set(),before=new Map(base.objects.filter(israck).map(o=>[o.t,o])),racks=[];
 /* v57(A1): 옛 랙을 이름('랙 02')으로 찾아, 묶음이 밀리면 다른 열을 담은 랙이 옛 랙의 자리·규격·칸 번호 지정을 물려받았음(겹친 번호로 저장도 막힘)
    → 열 구성이 같은 랙을 먼저, 없으면 열이 가장 많이 겹치는 랙을 한 번씩만 씀. 열 구성이 다르면 칸 번호 지정은 버리고 알림 */
 const used57=new Set(),pick57=(cols,t)=>{const sig=JSON.stringify(cols);let o=[...before.values()].find(x=>!used57.has(x)&&x.cols42&&JSON.stringify(x.cols42)===sig);if(o){used57.add(o);return [o,true]}
  const own=new Set(cols.flat());let best=null,bn=0;for(const x of before.values()){if(used57.has(x)||!x.cols42)continue;const n=x.cols42.flat().filter(k=>own.has(k)).length;if(n>bn){bn=n;best=x}}
  if(!best){const x=before.get(t);if(x&&!x.cols42&&!used57.has(x))best=x}if(best)used57.add(best);return [best,false]};drop57=0;
 const ids=new Set(cells41);
 for(const {t,cols,levels:lv44=p.levels} of p.groups){
 const levels=lv44;
 const j=racks.length,bays=Math.max(cols[0].length,cols[1].length),faces=cols[1].length?2:1;
 const [old,same57]=pick57(cols,t),w=old?.w||2;
 const o={k:'서가',t,x:old?.x??(1+j%6*4),y:old?.y??(1+Math.floor(j/6)*32),w,h:5-w,spec:{...(old?.spec?grow43(old.spec,levels):levels>profile(faces-1).levels?grow43(profile(faces-1),levels):profile(faces-1)),faces,bays,levels,length:old?.spec?.bays===bays?old.spec.length:bays*900},cols42:cols,links40:{}};
 cols.forEach((side,f)=>side.forEach((k,b)=>{
 taken.add(k);
 for(let l=1;l<=levels;l++){
 const id=number50(k,l);
 if(ids.has(id))o.links40[[f+1,b+1,p.rev?l:levels-l+1].join('/')]=id
 }
 }));
  if(!old&&next.rooms112?.length)Room112.park(o,j);
  if(old?.map44&&same57){o.map44=clone(old.map44);map44(o,p.rev)}else if(old?.map44)drop57+=Object.keys(old.map44).length;
 racks.push(o)
 }
 const orig=new Set(original.objects.map(o=>o.t)),rest=[...original.objects.filter(o=>israck(o)&&!taken.has(o.t)).map(o=>clone(before.get(o.t)||o)),...base.objects.filter(o=>israck(o)&&!taken.has(o.t)&&!orig.has(o.t)&&!o.cols42/* v37: 앞서 만든 묶음이 겹쳐 남아 저장이 안 되던 문제 */).map(clone)];
 if(next.rooms112?.length)rest.forEach((o,i)=>{if(!before.has(o.t))Room112.park(o,racks.length+i)});next.objects=[...racks,...rest,...next.objects.filter(o=>!israck(o))];delete next.rows41;next.plan42=p;return next
 }
 function valid42(p){
 if(p.plan42===undefined)return !p.objects.some(o=>o.cols42);
 const v=p.plan42;if(!v||p.rows41||typeof v.manual!=='string'||v.manual.length>12000||typeof v.rev!=='boolean'||![1,2].includes(v.faces)||!Number.isInteger(v.bays)||v.bays<1||v.bays>16||!Number.isInteger(v.levels)||v.levels<1||v.levels>12||!Array.isArray(v.groups))return false;
 const seen=new Set(),r=p.objects.filter(o=>o.cols42);
 if(r.some(o=>o.map44!==undefined&&(!o.map44||typeof o.map44!=='object'||Object.entries(o.map44).some(([k,x])=>!/^[12]\/\d{1,2}\/\d{1,2}$/.test(k)||!okCode44(x)))))return false;
 if(!r.length||r.length!==v.groups.length||v.groups.some(g=>!g||!Array.isArray(g.cols)||g.levels!==undefined&&(!Number.isInteger(g.levels)||g.levels<1||g.levels>12)))return false;
 for(const [i,o] of r.entries()){
 const c=o.cols42,s=o.spec;
 if(!israck(o)||!s||!Array.isArray(c)||c.length!==2||!c.every(a=>Array.isArray(a)&&a.length<=16)||!c[0].length||s.levels!==(v.groups[i]?.levels??v.levels)||s.bays!==Math.max(...c.map(a=>a.length))||s.faces!==(c[1].length?2:1)||v.groups[i]?.t!==o.t||JSON.stringify(c)!==JSON.stringify(v.groups[i].cols))return false;
 for(const k of c.flat()){if(typeof k!=='string'||!(/^\d{2,3}$/.test(k)&&+k||kL59(k))||seen.has(k))return false;seen.add(k)}
 for(const [key,id] of Object.entries(o.links40||{})){
 const [f,b,l]=key.split('/').map(Number);
 if(!c[f-1]?.[b-1]||!(l>=1&&l<=s.levels)||typeof id!=='string'||!id)return false
 }
 }
 return true
 }
 const menu43=()=>Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'칸</option>').join('');
 const q43=k=>dlg.querySelector('#'+k+'43');
 function bound43(o){
 let n=1,id='';
 if(o.cols42){
 const own=new Set(o.cols42.flat()),placed=new Set(Object.values(o.links40||{}));
 for(const v of cells41){if(placed.has(v))continue;
 const c=code42(v);if(c&&own.has(c[0])&&+c[1]>=n){n=+c[1];id=v}
 }
 for(const k of Object.keys(o.links40||{})){const l=+k.split('/')[2],d=doc.plan42?.rev?l:spec(o).levels-l+1;if(d>n){n=d;id=o.links40[k]}}
 }else for(const [k,v] of Object.entries(o.links40||{})){
 const l=+k.split('/')[2];if(l>=n){id=v;n=l}
 }
 return {n,id}
 }
 function pitch43(s){return s.pitch43&&(s.height===700||s.height===5000)?s.pitch43:(s.height-s.base)/s.levels}
 function grow43(s,n){if(s.levels===n)return s;const p=pitch43(s),h=s.base+p*n,c=mint(h,700,5000),o={...s,levels:n,height:c};if(c!==Math.round(h))o.pitch43=p;else delete o.pitch43;return o}
 function relink43(o,n){
 const ids=new Set([...cells41,...Object.values(o.links40||{})]),rev=doc.plan42.rev,links={};
 o.cols42.forEach((side,f)=>side.forEach((k,b)=>{
 for(let l=1;l<=n;l++){const v=number50(k,l);if(ids.has(v))links[slot40(f+1,b+1,rev?l:n-l+1)]=v}
 }));
 o.links40=links;map44(o)
 }
 /* 칸 번호 직접 지정: o.map44 = {'면/련/단': 번호 또는 ''(번호 없음)}. 서류 위치는 바꾸지 않고 도면 칸에 보이는 번호와 연결만 바꿈 */
 let drop57=0;
 const cells57=(o,s)=>o.cols42?(o.cols42[0].length+(o.cols42[1]?.length||0))*s.levels:s.faces*s.bays*s.levels;/* v57(A8): A면 5열·B면 2열 랙이 60칸으로 나오던 것 */
 function map44(o,rev){
 const m=o.map44;if(!m||!o.cols42)return;const s=spec(o);
 if(!Object.keys(m).length){delete o.map44;return}
 const L=o.links40||(o.links40={}),use=Object.entries(m).filter(([k])=>{const [f,b,d]=k.split('/').map(Number);return f<=s.faces&&b<=s.bays&&d<=s.levels&&o.cols42[f-1]?.[b-1]}).map(([k,v])=>[in44(k,o,rev),v]),set=new Set(use.map(x=>x[0]));
 for(const [k,v] of use){if(v){for(const [k2,v2] of Object.entries(L))if(v2===v&&k2!==k&&!set.has(k2))delete L[k2];L[k]=v}else delete L[k]}
 }
 const in44=(k,o,rev=doc.plan42?.rev)=>{const [f,b,l]=k.split('/').map(Number);return f+'/'+b+'/'+(rev?l:spec(o).levels-l+1)};/* v57(A2): 방향을 바꿔 적용할 때 옛 방향으로 계산해 직접 지정 번호가 위아래 뒤집힌 칸에 붙던 것 → make42는 새 방향을 넘김 *//* 표시 단 ↔ 내부 칸 (같은 식으로 양방향) */
 const okCode44=v=>typeof v==='string'&&v.length<=20&&!/[<>&"'`\u0000-\u001f]/.test(v)&&(v===''||/[0-9A-Za-z]/.test(v));
 let notice43='';
 function out44(o){const n=spec(o).levels,b=bound43(o);if(!o.cols42||b.n<=n)return null;const own=new Set(o.cols42.flat()),L=[];
  const placed=new Set(Object.values(o.links40||{}));for(const v of cells41){if(placed.has(v))continue;const c=code42(v);if(c&&own.has(c[0])&&+c[1]>n)L.push(v)}return {n:b.n,id:b.id,list:L}}
 function heal43(){
 if(!doc.plan42)return '';
 const before=clone(doc),outs=[];let added=0;
 const sig=v=>JSON.stringify(Object.entries(v||{}).sort());
 for(const o of doc.objects){
 if(!o.cols42)continue;
 const n=spec(o).levels,was=Object.keys(o.links40||{}).length,old=sig(o.links40);
 relink43(o,n);
 if(sig(o.links40)!==old)added+=Math.max(0,Object.keys(o.links40).length-was);
 const x=out44(o);if(x)outs.push(o.t+' '+n+'칸 밖 '+x.list.length+'곳(예: '+x.id+')')
 }
 if(added){history.push(before);dirty=true;heal32=true}
 return (added?'초안 이후 등록된 번호 '+added+'칸을 연결했습니다. ':'')+(outs.length?'칸 수는 그대로 두었습니다 · '+outs.slice(0,3).join(', ')+(outs.length>3?' 외 '+(outs.length-3)+'개 서가 묶음':'')+'은 도면에 안 보입니다. 필요하면 그 랙의 칸 수를 늘리세요.':'')
 }
 function sync43(){
 const o=hit();q43('bar').hidden=!israck(o);if(!israck(o))return;
 const n=spec(o).levels;
  const min=bound43(o),low=Math.max(1,min.n),s=spec(o);
 for(const op of q43('select').options)op.disabled=false;
 q43('select').value=n;q43('minus').disabled=n<=1;q43('plus').disabled=n>=12;$r('levels').min=1;
 const pitch=Math.round(pitch43(s));
 q43('note').textContent=n<low?(x=>(x?x.list.length+'곳':min.id)+' 등록 위치('+min.id+' 등)가 '+n+'칸 밖이라 도면에 안 보입니다. 모두 보이려면 '+low+'칸.')(out44(o))+' 높이 '+s.height+' mm · 칸 높이 약 '+Math.round(pitch43(s))+' mm':'1~12칸'+' · 높이 '+s.height+' mm · 칸 높이 약 '+pitch+' mm · 변경 후 초안 저장';
 q43('note').classList.toggle('warn43',n<low);
 }
 async function change43(n){
 const o=hit();if(!israck(o))return;
 const old=spec(o).levels,limit=bound43(o);
 if(!Number.isInteger(n)||n<1||n>12){
 const reason=Number.isInteger(n)&&n>0&&n<limit.n?limit.id+' 위치를 유지하려면 최소 '+limit.n+'칸이 필요합니다.':'1~12 사이의 정수를 선택하세요.';
 q43('select').value=old;$r('levels').value=old;
 q43('note').classList.add('warn43');q43('note').textContent=reason;msg(reason);return
 }
 if(old===n)return;
 if(n<old&&n<limit.n&&!await ask61(limit.id+' 등 일부 등록 위치가 도면에서 숨겨집니다. 등록 자료는 유지됩니다. 축소할까요?',{ok:'축소'})){sync43();$r('levels').value=old;return}
 edit(()=>{
 o.spec=grow43(spec(o),n);
 if(o.cols42){
 const g=doc.plan42.groups.find(x=>x.t===o.t);
 g.levels=n;
  const rev=doc.plan42.rev,selected=rev?level40:old-level40+1;
 relink43(o,n);
 level40=rev?Math.min(n,selected):n-Math.min(n,selected)+1;
 doc.plan42.levels=Math.max(...doc.plan42.groups.map(a=>a.levels));
 }
 });
 if(ctl42('panel').open)q43('bulk').dispatchEvent(new Event('input'))
 }
 function bind43(){
 q43('select').innerHTML=menu43();q43('bulk').insertAdjacentHTML('beforeend',menu43());
 q43('select').onchange=e=>change43(+e.target.value);
 q43('minus').onclick=()=>change43(spec(hit()).levels-1);
 q43('plus').onclick=()=>{const o=hit();change43(spec(o).levels+1)};
 {let t44=0;const L=$r('levels');const go=()=>{clearTimeout(t44);t44=0;const n=+L.value;if(Number.isInteger(n)&&n>=1&&n<=12&&n!==spec(hit()).levels)change43(n)};
  L.onchange=go;L.oninput=()=>{clearTimeout(t44);if(L.value!=='')t44=setTimeout(go,700)};L.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};L.setAttribute('inputmode','numeric')}
 }
 function settings42(){
 const q=id=>dlg.querySelector('#'+id+'42'),v=doc.plan42||first42;
 if(!v)return;
 q43('bulk').value='';q('bays').value=v.bays;q('sides').value=v.faces;q('dir').value=+v.rev;q('manual').value=v.manual;
 function preview(){
 try{
 const n=+q('bays').value;
 if(!Number.isInteger(n)||n<1||n>16)throw Error('한 면의 열 수는 1~16입니다.');
 const p=plan42(cells41,n,+q('sides').value,!!+q('dir').value,q('manual').value);
 if(!p)throw Error('현재 대장에 연결할 번호가 없습니다.');
 const forced=+q43('bulk').value,prev=new Map((doc.plan42?.groups||[]).map(g=>[JSON.stringify(g.cols),g.levels??doc.plan42.levels]));
 const max43=new Map();
 for(const id of cells41){const c=code42(id);if(c)max43.set(c[0],Math.max(max43.get(c[0])||0,+c[1]))}
 for(const g of p.groups){
 const required=Math.max(1,...g.cols.flat().map(k=>max43.get(k)||0));
 if(forced&&forced<required){const k=g.cols.flat().find(k=>max43.get(k)===required);throw Error(g.t+'의 '+k+'-'+num42(required)+' 위치를 유지하려면 최소 '+required+'칸이 필요합니다.')}
 g.levels=forced||Math.max(required,prev.get(JSON.stringify(g.cols))||(g.cols.flat().some(k=>max43.get(k))?required:5))/* v54: 처음 만들 때도 등록 칸 수 기준 */
 }
 p.levels=Math.max(...p.groups.map(g=>g.levels));
 q('hint').textContent=p.groups.length+'개 서가 묶음 · 최대 '+p.levels+'칸\n'+p.groups.map(g=>g.t+' ('+g.levels+'칸)　A  '+g.cols[0].join('  ')+(g.cols[1].length?'　/　B  '+g.cols[1].join('  '):'')).join('\n');
 q('apply').disabled=false;return p
 }catch(e){q('hint').textContent=e.message;q('apply').disabled=true}
 }
 for(const k of ['bays','sides','dir','manual'])q(k).oninput=preview;q43('bulk').oninput=preview;
 const same43=()=>doc.plan42&&+q('bays').value===doc.plan42.bays&&+q('sides').value===doc.plan42.faces&&!!+q('dir').value===doc.plan42.rev&&q('manual').value===doc.plan42.manual;
 q43('bulk').onchange=async()=>{
 const n=+q43('bulk').value;preview();
 if(!n)return;
 if(!same43()){q('hint').textContent+='\n→ 열 구성을 바꿨으므로 [서가 묶음 구성 적용]을 눌러야 반영됩니다.';return}
 const rs=doc.objects.filter(o=>o.cols42),bad=rs.map(o=>[o,bound43(o)]).find(([o,min])=>n<min.n&&n<spec(o).levels);
 if(bad){const t=bad[0].t+'의 '+bad[1].id+' 위치를 유지하려면 최소 '+bad[1].n+'칸이 필요합니다.';q('hint').textContent=t;msg(t);q43('bulk').value='';return}
 if(!await ask61('모든 서가 묶음('+rs.length+'개)을 '+n+'칸으로 바꿀까요? 칸 높이는 유지되고 높이가 바뀝니다. 실행 취소할 수 있습니다.',{ok:'바꾸기'})){q43('bulk').value='';preview();return}
 edit(()=>{for(const o of rs){const sp=spec(o);if(sp.levels===n)continue;o.spec=grow43(sp,n);const g=doc.plan42.groups.find(x=>x.t===o.t);if(g)g.levels=n;relink43(o,n)}
 doc.plan42.levels=n;if(hit()?.cols42)level40=doc.plan42.rev?1:n});
 q43('bulk').value='';preview();q('hint').textContent='모든 서가 묶음을 '+n+'칸으로 바꿨습니다. 초안을 저장하세요.\n'+q('hint').textContent
 };
 q('apply').onclick=async()=>{
 const p=preview();if(!p){toast((q('hint').textContent||'').split('\n')[0]||'먼저 열 구성을 적으세요','w');return}if(!await ask61('미리보기대로 서가 묶음과 칸 연결을 다시 구성할까요? 기존 수동 연결과 일부 규격이 바뀝니다. 대장과 이동 이력은 유지됩니다.',{ok:'다시 구성'}))return;
 edit(()=>{doc=make42(doc,p);sel=0;face40=bay40=1;level40=p.rev?1:spec(hit()).levels;elevation=true;iso=solo=false});if(drop57)toast('열 구성이 바뀐 랙의 칸 번호 직접 지정 '+drop57+'곳을 지웠습니다. 필요하면 정면도에서 다시 지정하세요','w');q('panel').open=false
 };
 q('fill').onclick=()=>{const p=preview();if(!p)return toast((q('hint').textContent||'').split('\n')[0]||'먼저 열 구성을 적으세요','w');if(p){q('manual').value=p.groups.map(g=>g.cols.filter(a=>a.length).map(a=>a.join(',')).join(' / ')).join('\n');preview()}};
 preview()
 }
 function index41(){
 byCell.clear();count39.clear();
 for(const [k,v] of base41)byCell.set(k,v);
 for(const [k,v] of counts41)count39.set(k,v);
 if(doc.plan42){
 const dest=new Map();
 for(const o of group39())if(o.cols42){
 const total={cells:0,q:0,n:0};count39.set(o.t,total);
 for(const k of o.cols42.flat()){
 const g=counts41.get(k);dest.set(k,o.t);
 if(g){total.cells+=g.cells;total.n+=g.n;total.q+=g.q}
 }}
 for(const [id,k] of base41)if(code42(id)&&dest.has(k))byCell.set(id,dest.get(k));
 return
 }
 if(!doc.rows41)return;
 const dest=new Map();
 for(const o of group39()){
 const total={cells:0,q:0,n:0};count39.set(o.t,total);
 for(let j=0;j<doc.rows41.levels;j++){
 const k=pad41(o.start41+j),g=counts41.get(k);dest.set(k,o.t);
 if(g){total.cells+=g.cells;total.n+=g.n;total.q+=g.q}
 }}
 for(const [id,k] of base41)if(pair41(id)&&dest.has(k))byCell.set(id,dest.get(k))
 }
 function valid41(p){
 if(p.rows41===undefined)return true;
 const v=p.rows41;
 if(!v||!Number.isInteger(v.levels)||v.levels<1||v.levels>12||typeof v.rev!=='boolean')return false;
 const starts=new Set();
 for(const o of p.objects.filter(israck)){
 const a=o.start41;
 if(!Number.isInteger(a)||a<1||a>99||(a-1)%v.levels||starts.has(a))return false;starts.add(a);
 for(const id of Object.values(o.links40||{}))if(!pair41(id)||+id.slice(0,2)<a||+id.slice(0,2)>=a+v.levels)return false
 }
 return true
 }
 const group39=()=>doc.objects.filter(israck);
 let elevation=false,solo=false,aisles=[];
 const label39=s=>(s.drive?'이동':'고정')+(s.faces===2?'복식':'단식');
 const brief39=s=>label39(s)+' · '+s.bays+'련 '+s.levels+'칸';
 const collides=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1e-6&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1e-6;
 function analyze39(a,a0){
 const clash=new Set(),solid=a.filter(o=>['서가','벽','책상','기둥','출입구','통로'].includes(o.k)).sort((a,b)=>a.x-b.x);
 aisles=[];
 for(let i=0;i<solid.length;i++){
 const f=solid[i];for(let j=i+1;j<solid.length&&solid[j].x<f.x+f.w;j++){
 const b=solid[j];if((israck(f)||israck(b))&&collides(f,b)){clash.add(f);clash.add(b)}
 }}
 if(israck(a0)){
 for(const sign of [-1,1]){
 let neighbor=null,dist=Infinity;
 for(const b of solid){
 if(b===a0||!israck(b)||a0.across!==b.across)continue;
 const [l,c,w,d]=a0.across?['x','y','w','h']:['y','x','h','w'];
 if(Math.min(a0[l]+a0[w],b[l]+b[w])<=Math.max(a0[l],b[l]))continue;
 const gap=sign===1?b[c]-a0[c]-a0[d]:a0[c]-b[c]-b[d];
 if(gap>=-1e-6&&gap<dist){neighbor=b;dist=gap}
 }
 if(neighbor)aisles.push([neighbor.t,Math.round(dist*500),a0.spec.drive&&neighbor.spec.drive])
 }}
 return clash
 }
 function sync39(o){
 const rack=israck(o);$r('solo').disabled=!rack;$r('solo').setAttribute('aria-pressed',String(solo));$r('solo').textContent=solo?'전체 보기':'한 서가 묶음 보기';$r('rack').hidden=!rack;$r('front').disabled=!rack;
 $r('front').setAttribute('aria-pressed',String(elevation));
 if(!rack){$r('read').textContent='선택한 요소의 위치와 크기는 mm 단위입니다.';return}
 const s=spec(o),g=count39.get(o.t);
 fields.forEach(k=>$r(k).value=s[k]);$r('preset').value=presets.findIndex((a,i)=>fields.every(k=>profile(i)[k]===s[k]));
 $r('read').innerHTML='<b>'+xml(o.t)+'　'+brief39(s)+'</b><br>'+s.length+' × '+s.depth+' × '+s.height+' mm　·　'+cells57(o,s)+'칸(도면)'+(g?'<br>등록 서가 '+g.cells+'칸　·　확인 위치 '+g.n.toLocaleString()+'철 / '+g.q.toLocaleString()+'권':'<br>현재 조사에 없는 서가')+
 aisles.map(([t,n,m])=>'<br>↔ '+xml(t)+'　'+n.toLocaleString()+' mm　'+(m&&n<700?'밀집 간격':n<700?'통로 폭 확인':n<=1000?'열 간 권장 범위':n>=1500&&n<=2000?'중앙통로 폭 범위':'참고 간격')).join('')+
 '<br>칸 높이 약 '+Math.round((s.height-s.base)/s.levels)+' mm (전체 높이 − 첫 선반) ÷ '+s.levels+'칸'+(s.base<85?'<br>첫 선반 바닥 이격 확인':'')
 }
 function bind39(){
 $r('preset').innerHTML='<option value="-1">직접 설정</option>'+presets.map((p,i)=>'<option value="'+i+'">'+p[0]+'</option>').join('');
 $r('preset').onchange=e=>{if(+e.target.value>=0)edit(()=>{const p=profile(+e.target.value),o=hit();o.spec=o.cols42?{...spec(o),drive:p.drive,length:Math.round(p.length/p.bays*spec(o).bays),height:p.height,depth:p.depth,base:p.base}:{...p}})};
 fields.forEach((k,i)=>$r(k).onchange=e=>edit(()=>hit().spec={...spec(hit()),[k]:mint(e.target.value,...limits[i])}));
 $r('all').onclick=async()=>{if(await ask61('현재 규격을 모든 서가에 적용할까요? 서가 묶음 구성의 열 수와 칸 수는 유지하고 열 수에 따라 길이를 환산합니다.',{ok:'모두 적용'}))edit(()=>{const s=spec(hit());for(const o of group39())o.spec=o.cols42?{...spec(o),drive:s.drive,height:s.height,depth:s.depth,base:s.base,length:mint(Math.round(s.length/s.bays*spec(o).bays),300,20000)}:{...s}})};
 $r('align').onclick=async()=>{
 const rs=group39(),cap=mint($r('per').value,1,40),gap=mint($r('gap').value,0,5000),main=mint($r('main').value,0,8000);
 if(!rs.length||!await ask61('도면의 서가만 번호 순서로 정렬합니다. 벽과 시설물은 유지합니다.',{ok:'정렬'}))return;
 edit(()=>{let x=500;
 for(let i=0;i<rs.length;i+=cap){let y=500,longest=0;
 const line=rs.slice(i,i+cap);
 const selected=line.indexOf(hit()),opening=selected>=0?Math.min(selected,line.length-2):Math.floor((line.length-1)/2);
 line.forEach((o,j)=>{const s=spec(o);o.w=3;o.h=2;o.x=x/500;o.y=y/500;longest=Math.max(longest,s.length);
 y+=s.depth+(s.drive&&spec(line[j+1]||o).drive&&j!==opening?50:gap)});
 x+=longest+main}
 elevation=false;iso=false
 })
 };
 $r('solo').onclick=()=>{solo=!solo;iso=true;elevation=false;draw()};
 $r('front').onclick=()=>{solo=false;iso=false;elevation=true;draw()};
 }
 const good=p=>p&&typeof p.title==='string'&&Array.isArray(p.objects)&&p.objects.length<=Math.max(5000,names.size+500)&&p.objects.every(o=>o&&[...types,'서가'].includes(o.k)&&typeof o.t==='string'&&o.t.length<=300&&[o.x,o.y,o.w,o.h].every(Number.isFinite)&&(!o.spec||valid39(o.spec))&&o.x>=0&&o.y>=0&&o.x<10000&&o.y<10000&&o.w>=0.002&&o.h>=0.002&&o.w<=200&&o.h<=200&&(o.k!=='서가'||o.w+o.h===5&&Math.min(o.w,o.h)===2))&&check40(p)&&valid41(p)&&valid42(p)&&Room112.okRooms(p.rooms112)&&(!p.room44||[p.room44.w,p.room44.h].every(v=>Number.isFinite(v)&&v>=1000&&v<=100000));
 const saved=clone(pick44(uxRead(key,uxRead(uxKey()+":drawing42",null)??uxRead(uxKey()+':drawing41',uxRead(uxKey()+':drawing40',uxRead(uxKey()+':drawing39',uxRead(uxKey()+':drawing38',null))))),key,good)); /* v37: 저장 안 한 편집이 작업 파일 도면에 바로 남던 문제 → 베껴서 고침 */const lost43=saved!=null&&!good(saved);if(lost43)try{localStorage.setItem(key+':unread',JSON.stringify(saved))}catch{}
 const wait112=o=>!!o&&Room112.parked(o),lim112=()=>doc.rooms112?.length?8000:200,fileSafe112=t=>t.replace(/[^\p{L}\p{N}-]+/gu,'');let area112='',seen112=-1;
 let doc=good(saved)?saved:first42?make42(original,first42):clone(original),sel=doc.objects.length?0:-1,iso=false,angle=0,zoom=1,drag=null,scale=1,dirty=false,over=false,rout44=[],supp44=false;
 if(!M.draw44&&saved!=null&&good(saved)&&M===base&&!READONLY&&!LOCK_LOST){M.draw44={d:clone(saved),t:+lsGet(key+':t')||1,by:M.dev.id};markMeta()} /* v19: 이 기기에만 있던 예전 도면을 작업 파일로 옮김 */
 dlg.id='studio38';dlg.innerHTML=`<header><b>서가 도면</b><button id="flat38">평면</button><button id="iso38">3D</button><button id="front39">정면도</button><button id="solo39">한 열 보기</button><select id="area112" aria-label="볼 방" hidden></select><button id="turn38">시점 회전</button><span class="ver44 xs" style="align-self:center;opacity:.75;white-space:nowrap">@LABEL@</span><button id="draw112">치수로 그리기</button><button id="exit38">닫기</button></header>
 <div class="work38"><div style="min-width:0"><details id="panel42" style="padding:10px;background:#edf6f5;color:#12434a;border-radius:9px;margin-bottom:6px"><summary style="cursor:pointer;font-weight:700" id="summary42">서가 묶음 구성</summary><div class="line38"><label>한 면의 열 수<input type="number" min="1" max="16" id="bays42" style="width:68px"></label><select id="sides42" aria-label="사용 면"><option value="1">A면만</option><option value="2">A면 → B면</option></select><select id="dir42" aria-label="칸 번호 방향"><option value="0">위에서 아래로</option><option value="1">아래에서 위로</option></select><label>전체 랙 칸 수 · 고르면 바로 적용<select id="bulk43"><option value="">기존 유지 · 새 서가 자동</option></select></label></div><p>01-01부터 01-05까지 한 세로열입니다. 자동 구성에서 비어 있는 번호는 자리만 표시합니다.</p><label>랙별 번호대 직접 지정 · 한 줄이 한 서가 묶음, / 뒤는 B면<textarea id="manual42" maxlength="12000" rows="3" style="width:100%;font:inherit" placeholder="01-04 / 05-08&#10;09,10,15 / 16-18"></textarea></label><small>직접 지정하면 위의 열 수와 사용 면보다 입력한 번호대가 우선합니다. 비우면 자동 구성됩니다.</small><pre style="white-space:pre-wrap;font:inherit;max-height:150px;overflow:auto" id="hint42" role="status"></pre><div class="line38"><button id="fill42">미리보기를 입력칸에 복사</button><button class="solid38" id="apply42">서가 묶음 구성 적용</button></div></details><div id="nav42" class="line38" style="margin-bottom:6px"><select id="rack42" aria-label="랙 선택"></select><button id="a42">A면</button><button id="b42">B면</button><span id="range42"></span></div><div id="bar43"><div class="line38"><label for="select43">고른 서가 칸 수</label><button id="minus43" aria-label="한 칸 줄이기">−</button><select id="select43" aria-label="고른 서가 칸 수"></select><button id="plus43" aria-label="한 칸 늘리기">＋</button></div><small id="note43" role="status"></small></div><div id="view38"></div><section id="loc40"><b id="state40"></b><div class="line38"><select id="face40" aria-label="면"></select><select id="bay40" aria-label="련"></select><select id="level40" aria-label="칸"></select><button id="look40" class="solid38">칸 찾기 · 번호 바꾸기</button></div><small>정면도나 3D에서 칸을 누르세요. 번호 앞부분은 세로열, 뒷부분은 칸입니다. 세로열 도면의 방향은 서가 묶음 구성에서 지정합니다. 작은 칸은 위 목록에서 선택하세요.</small></section><div class="line38" style="margin-top:8px"><button id="minus38">−</button><button id="fit38">맞춤</button><button id="plus38">＋</button><button id="undo38">실행 취소</button><button id="rotq44" title="선택 대상 90° 회전 (R)">↻ 회전</button><button id="dup44" title="선택 대상 복제 (D)">⧉ 복제</button><button id="reset38">현재 배치 불러오기</button></div><div id="msg38" role="status"></div><div id="read39" role="status"></div><details id="room44" open><summary>서고 공간 설정</summary><div class="line38"><label>서고 가로 mm<input type="number" id="rw44" min="1000" max="100000" step="100" inputmode="numeric" placeholder="예: 12000"></label><label>서고 세로 mm<input type="number" id="rh44" min="1000" max="100000" step="100" inputmode="numeric" placeholder="예: 8000"></label></div><div class="line38"><button id="fit44">서가에 맞춰 공간 크기</button><button id="pack44">공간에 맞춰 자동 정렬</button><button id="clear44">공간 설정 지우기</button></div><p id="roomnote44" class="xs"></p></details><details id="layout39"><summary>통로 폭 설정 및 서가 정렬</summary><div class="line38"><label>그룹당 열 수<input type="number" id="per39" value="6"></label><label>열 사이 mm<input type="number" id="gap39" value="800"></label><label>중앙통로 mm<input type="number" id="main39" value="1600"></label></div><button id="align39">통로 기준으로 자동 정렬</button><p>이동식은 그룹 안에서 선택 열 뒤 또는 가운데에 통로를 열며 나머지 간격은 50mm로 가정합니다. 실측 후 조정하세요.</p></details>
<details><summary>규격 근거 및 도면 읽기</summary><p>국가기록원 NAK 11:2025 4.5.2는 열 사이 700~1,000mm, 중앙통로 1,500~2,000mm를 권장합니다. 간격은 선택한 서가와 나란한 인접 서가 외곽 사이 거리이며 장애물은 따로 확인하세요.</p><p>MF 규격은 나라장터 R26BK01766649의 마이크로필름 서고 설치 사례에서 외형과 련 수를 가져왔습니다. 6칸은 신규 선반 예시이며 바닥 이격과 일반 서가 치수는 조정용 초기값입니다. 도면의 자리 수는 련 수 × 칸 수 × 면 수로 계산합니다. 서류별 실제 배가 칸이나 허용 하중을 의미하지 않습니다.</p></details>
<small>평면에서 대상을 끌거나 좌표로 옮기세요. 3D는 같은 좌표를 입체로 보여 줍니다. 격자 한 칸은 500mm입니다. 기존 좌표는 환산한 초안입니다. 샘플 규격은 실측 후 바꾸세요. 정렬을 실행하면 도면의 서가 위치가 바뀝니다.</small></div>
 <aside><label>보고서 제목<input id="title38" maxlength="70"></label><details id="info40"><summary>표제란 · 자동 범례</summary><label>기관명<input id="org40" maxlength="36" placeholder="조사명 사용"></label><label>작성자<input id="author40" maxlength="24" placeholder="안 적으면 —"></label><label>도면번호 앞자리<input id="code40" maxlength="20" placeholder="AR"></label><small>보기 유형·출력일·범례는 자동으로 생성됩니다. 표제란은 이미지와 도면 파일(JSON)에 포함됩니다.</small></details><div class="line38"><select aria-label="추가할 요소" id="kind38">${types.map(k=>'<option>'+k+'</option>').join('')}</select><button id="add38">＋ 추가</button></div>
 <label>대상 선택<select id="obj38"></select></label><label>표시 이름<input id="text38" maxlength="32"></label>
 <div id="rack39">
<label>서가 유형과 규격<select id="preset39"></select></label>
<div class="pair39"><label>구동<select id="drive39"><option value="0">고정식</option><option value="1">이동식</option></select></label><label>꽂는 면<select id="faces39"><option value="1">단식</option><option value="2">복식</option></select></label>
<label>련 수<input id="bays39" type="number" min="1" max="16"></label><label>칸 수<input id="levels39" type="number" min="1" max="12"></label>
<label>전체 길이<input type="number" id="length39"></label><label>전체 깊이<input type="number" id="depth39"></label><label>전체 높이<input type="number" id="height39"></label><label>첫 선반 높이<input type="number" id="base39"></label></div>
<button id="all39">모든 서가에 규격 적용</button></div>
<small>위치 및 크기 · mm</small><div class="line38">${['가로 위치','세로 위치','너비','깊이'].map((t,i)=>'<label>'+t+'<input inputmode="numeric" type="number" id="n38'+i+'" min="'+(i<2?0:1)+'" max="100000"></label>').join('')}</div>
 <div class="line38" id="nudge44" aria-label="선택 대상 옮기기 (평면 기준)"><button data-n44="0,-1" aria-label="위로(세로 −)">↑</button><button data-n44="0,1" aria-label="아래로(세로 ＋)">↓</button><button data-n44="-1,0" aria-label="왼쪽으로(가로 −)">←</button><button data-n44="1,0" aria-label="오른쪽으로(가로 ＋)">→</button><select id="step44" aria-label="한 번에 옮길 거리"><option value="100">100mm</option><option value="500" selected>500mm</option><option value="1000">1m</option></select></div><small class="xs">평면·3D에서 랙을 끌어 옮기거나, 도면을 누른 뒤 키보드 화살표로 옮깁니다(Shift: 1m · R 회전 · D 복제).</small><div class="line38"><button id="rot38">90° 회전</button><button id="dup38">복제</button><button id="del38">삭제</button></div><button id="apply38">서가 좌표만 실제 배치도에 반영</button>
 <small>도면은 이 기기의 별도 초안입니다. 다른 기기에서는 도면 파일(JSON)을 불러오세요. 좌표를 반영해도 서류의 배치 기록은 바뀌지 않습니다.</small>
 <div class="line38"><button id="json38">도면 파일(JSON)</button><button id="load38">불러오기</button><button id="mine115" hidden>이 기기에 남은 도면 열기</button></div><input hidden type="file" accept=".json" id="file38"></aside></div>
 <footer><button class="solid38" id="png38">그림 저장(PNG)</button><button id="svg38">도면 그림 저장(SVG)</button><button id="print38">인쇄 / PDF</button><button id="drawSave38">초안 저장</button></footer>`;
 dlg.survey54=M.sid;dlg.version54=ver;
 dlg.update54=()=>{if(drag||M?.sid!==dlg.survey54)return;
  for(const [k,cells] of rackGroups())if(counts41.has(k))for(const v of cells)if(!base41.has(v.s.id))base41.set(v.s.id,k); /* v86: 도면을 연 뒤 만든 서가의 철이 수에서 빠졌음 */
  for(const g of counts41.values()){g.n=0;g.q=0}
  for(const x of I.values()){if(x.del||x.ledOf||isLed(x)&&!x.mvd&&!(x.chk==='있음'||x.chk==='위치다름'&&x.real))continue; /* v86: 실제 위치를 안 적은 '위치다름'을 대장 서가에 세어 칸 합·이동 화면과 달랐음 */
   const g=counts41.get(base41.get(locOf(x)));if(g){g.n++;g.q+=qtyOf(x)}}
  draw()
 };
 dlg.navigate54=()=>{const t=MapP.next(doc,byCell);if(!t)return;
  sel=t.i;iso=true;elevation=solo=false;face40=bay40=level40=1;
  const code=Object.entries(doc.objects[sel].links40||{}).find(([k,v])=>v===t.id);
  if(code)[face40,bay40,level40]=code[0].split('/').map(Number);
  draw();const c=dlg.querySelector('.cell54');if(c)c.value=t.id
 };
 dlg.dirty44=()=>dirty;dlg.healOnly44=()=>dirty&&heal32;dlg.base44=base;if(EMBED44){dlg.classList.add('embed44');$('#draw44').append(dlg);dlg.show()}else{document.body.append(dlg);dlg.showModal()}
 if(doc.plan42)for(const g of doc.plan42.groups)g.levels??=doc.plan42.levels;
 const el=id=>dlg.querySelector('#'+id+(id.startsWith('n38')||id.endsWith('44')?'':'38')),msg=t=>el('msg').textContent=t,hit=()=>doc.objects[sel],keys=['x','y','w','h'];
 const xml=v=>esc(String(v).replace(/[\x00-\x1f\ufffe\uffff]/g,' '));
 let face40=1,bay40=1,level40=1;
 const q40=id=>dlg.querySelector('#'+id+'40');
 const slot40=(f,b,l)=>[f,b,l].join('/');
 const label40=(f,b,l,obj=hit())=>obj?.cols42?('AB'[f-1]+'면 '+(obj.cols42[f-1]?.[b-1]||'빈')+'열 '+num42(doc.plan42.rev?l:spec(obj).levels-l+1)+'칸'):(f===1?'A':'B')+'면 '+b+'련 '+l+'칸';
 const validSlot40=(k,s)=>{const [f,b,l]=k.split('/').map(Number);return f<=s.faces&&b<=s.bays&&l<=s.levels};
 function check40(p){
 if(p.report40!=null&&(!p.report40||typeof p.report40!=='object'||Object.values(p.report40).some(t=>typeof t!=='string'||t.length>100)))return false;
 const used=new Set(),racks=new Set();
 for(const o of p.objects){
 if(!israck(o))continue;
 if(racks.has(o.t))return false;racks.add(o.t);
 if(o.links40==null)continue;
 if(typeof o.links40!=='object'||Array.isArray(o.links40))return false;
 for(const [k,v] of Object.entries(o.links40)){
 if(!/^[12]\/([1-9]|1[0-6])\/([1-9]|1[0-2])$/.test(k)||typeof v!=='string'||!v||v.length>200||used.has(v))return false;
 used.add(v)
 }}
 return true
 }
 const pick40=(i,f,b,l,x,y,w,h)=>'<rect data-slot40="'+[i,f,b,l].join(',')+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="transparent" style="cursor:pointer"><title>'+xml(doc.objects[i].t+' · '+label40(f,b,l,doc.objects[i]))+'</title></rect>';
 function controls40(){
 const o=hit();q40('loc').hidden=!israck(o);
 for(const k of ['org','author','code'])q40(k).value=doc.report40?.[k]??'';
 if(!israck(o))return;
 const s=spec(o),opts=(n,t)=>Array.from({length:n},(_,j)=>'<option value="'+(j+1)+'">'+(t==='면'?'AB'[j]:j+1)+t+'</option>').join('');
 for(const [k,n,v,t] of [['face',s.faces,face40,'면'],['bay',s.bays,bay40,'련'],['level',s.levels,level40,'칸']]){
 const z=q40(k);z.innerHTML=opts(n,t);z.value=v;
 if(o.cols42&&k==='bay')z.innerHTML=o.cols42[face40-1].map((c,i)=>'<option value="'+(i+1)+'">'+c+'열</option>').join('');
 if(o.cols42&&k==='level')z.innerHTML=Array.from({length:n},(_,i)=>'<option value="'+(doc.plan42.rev?i+1:n-i)+'">'+num42(i+1)+'칸</option>').join('');
 z.value=v
 }
 const links=Object.entries(o.links40||{}),lost=links.filter(([k,v])=>!validSlot40(k,s)||byCell.get(v)!==o.t);
 const id=o.links40?.[slot40(face40,bay40,level40)];
 q40('state').textContent=o.t+' · '+(doc.rows41&&face40===1&&level40<=doc.rows41.levels?pad41(o.start41+(doc.rows41.rev?level40-1:s.levels-level40))+'줄 '+bay40+'칸 · ':'')+(id&&byCell.get(id)===o.t?'연결 '+id:'미연결')+'　'+(links.length-lost.length)+' / '+cells57(o,s)+'칸 연결'+(lost.length?' · 기존 연결 '+lost.length+'개 범위 밖. 규격 또는 서가번호를 확인하세요.':'')
 }
 function inspect40(){
 const o=hit();if(!israck(o))return;
 const key=slot40(face40,bay40,level40),linked=o.links40?.[key],id=byCell.get(linked)===o.t?linked:null;
 const d=document.createElement('dialog');d.id='lookup40';
 const choices=o.cols42?[]:[...byCell].filter(([code,k])=>k===o.t).map(([code])=>code).sort(ncmp);
 const linkedBy=new Map(Object.entries(o.links40||{}).map(([k,v])=>[v,k]));
 const rows=[];let pending=0,missing=0,uncertain=0;
 if(id)for(const x of I.values()){
 if(x.del||x.ledOf)continue;
 const loc=locOf(x);
 if(!x.mvd&&x.to===id&&loc!==id)pending++;
 if(loc!==id)continue;
 if(isLed(x)&&!x.mvd&&!['있음','위치다름'].includes(x.chk)){
 if(x.chk==='없음')missing++;else uncertain++;continue}
 if(isLed(x)&&!x.mvd&&x.chk==='위치다름'&&!x.real){uncertain++;continue}
 rows.push(x)
 }
 rows.sort(byOrd136); /* v136 */
 d.innerHTML='<div class="top40"><b>'+xml(o.t)+'　'+label40(face40,bay40,level40)+'</b><button id="close40">닫기</button></div><div class="inside40"><label>연결할 서가번호<select id="cell40"><option value="">번호 선택</option>'+choices.map((v,i)=>'<option value="'+i+'" '+(v===id?'selected':'')+'>'+xml(v)+(linkedBy.has(v)?'　· '+label40(...linkedBy.get(v).split('/').map(Number)):'')+'</option>').join('')+'</select></label><div class="row40"><button id="link40">이 칸에 연결</button><button id="unlink40" '+(!linked?'disabled':'')+'>연결 해제</button></div><div role="status" id="hint40"></div><small>연결은 도면 초안에만 적용됩니다. 계속 사용하려면 초안을 저장하세요.</small>'+
 (id?'<h3>'+xml(id)+' · 현재 등록 위치 '+rows.length.toLocaleString()+'철 / '+rows.reduce((a,x)=>a+qtyOf(x),0).toLocaleString()+'권</h3><small>목록 제외　미점검·위치 미확정 '+uncertain+'철 · 대장 없음 '+missing+'철 · 도착 대기 '+pending+'철</small><input id="find40" type="search" placeholder="임시번호 · 제목 · 부서" aria-label="서류 검색"><div class="row40"><button id="prev40">이전</button><span id="count40"></span><button id="next40">다음</button></div><div id="list40"></div>':'<p>'+(choices.length?'실제 칸의 번호를 선택해 연결하면 서류 목록을 볼 수 있습니다.':'현재 조사에 이 서가의 등록 번호가 없습니다.')+'</p>')+'</div>';
 if(o.cols42){
 for(const n of d.querySelectorAll('.inside40>label,.inside40>.row40:first-of-type,#hint40,.inside40>small:first-of-type'))n.remove();
 if(!id)d.querySelector('.inside40').textContent='이 칸에 등록된 서가번호가 없습니다. 번호 추가 후 서가 묶음 구성을 다시 적용하세요.'
 }
 if(o.cols42){const cur=o.links40?.[key]||'',[ff,bb,ll]=key.split('/').map(Number),def=number50(o.cols42[ff-1][bb-1],doc.plan42.rev?ll:spec(o).levels-ll+1),mine=[...byCell].filter(([c,k])=>k===o.t).map(([c])=>c).sort(ncmp);
  /* v42: 칸을 누르면 맨 위에 '칸 번호 바꾸기'(도면 고치기)가 크게 나와 보기 중에도 번호를 잘못 바꿀 수 있었음 → 접어 두고, 편집 중일 때만 펼침 */
  const box44=document.createElement('details');box44.className='relabel44';box44.open=!dlg.classList.contains('view28');
  box44.innerHTML='<summary><b>칸 번호 바꾸기</b></summary><small>지금: '+xml(cur||'번호 없음')+' · 기본: '+xml(def)+(o.map44&&in44(key,o) in o.map44?' · 직접 지정함':'')+'</small><div class="row40"><input id="code44" list="codes44" maxlength="20" autocomplete="off" aria-label="이 칸에 표시할 번호" placeholder="예: 01-03" value="'+xml(cur||def)+'"><datalist id="codes44">'+mine.map(c=>'<option value="'+xml(c)+'">').join('')+'</datalist><button id="set44" class="solid38">바꾸기</button></div><div class="row40"><button id="def44">기본 번호로</button><button id="none44">번호 없음</button></div><small id="hint44">같은 랙 안의 다른 칸에 있는 번호를 넣으면 두 칸의 번호를 서로 바꿉니다. 서류의 실제 위치는 바뀌지 않고, 도면 칸과 번호의 연결만 바뀝니다.</small>';
  d.querySelector('.inside40').prepend(box44)}
 /* v42: 고른 칸으로 바로 입력(대장 점검이면 점검)하는 버튼. 전에는 이 창에 없고 '작업 현황' 줄의 [이 칸 입력]은 랙 첫 칸으로 가서, 3D에서 고른 칸과 다른 서가로 갔음 */
 const to40=id||(o.cols42?(o.links40?.[key]||(o.map44?.[in44(key,o)]===''?'':d.querySelector('#code44')?.value)||'').trim():'');/* v57(A6): '번호 없음'으로 지운 칸은 입력 시작 번호 없음 *//* 아직 철이 없는 칸도 도면에 적힌 번호로 입력 시작(대장 없는 서고) */
 if(!id&&to40){const tn=[...d.querySelector('.inside40').childNodes].find(n=>n.nodeType===3);if(tn)tn.textContent='서가 '+to40+'에 아직 입력한 철이 없습니다. [이 칸 입력]을 누르면 이 서가로 입력을 시작합니다.'}
 if(to40){const g40=document.createElement('button');g40.id='go40';g40.className='solid38';g40.textContent=LG()?'이 칸 점검':'이 칸 입력';
  g40.onclick=async()=>{if(dlg.dirty44?.()&&!dlg.healOnly44?.())return toast('도면 변경을 저장한 뒤 이동하세요','w');if(!LG()&&F.mode==='edit')return toast('고치던 철을 먼저 저장하세요','w');
   d.querySelector('#close40').click();if(!dlg.classList.contains('embed44')){dlg.close();dlg.remove()}
   if(LG()){CKS.shelf=to40;CKS.view='chk';CKS.flt='all';go('check')}else{if(await setShelf(to40)===false)return;go('input')}};
  d.querySelector('#close40').before(g40)}
 {const c54=dlg.querySelector('.cell54');if(to40&&c54&&[...c54.options].some(x=>x.value===to40))c54.value=to40}/* v42: 아래 '작업 현황' 줄의 칸도 고른 칸으로 맞춤 */
 dlg.append(d);d.showModal();const node=k=>d.querySelector('#'+k+'40');
 if(o.cols42){const q=k=>d.querySelector('#'+k+'44'),hint=t=>{q('hint').textContent=t;q('hint').classList.add('warn43')};
  const put=v=>{v=String(v).trim();if(!okCode44(v))return hint('번호는 20자 이하로, 숫자나 영문을 넣고 < > & 따옴표는 빼 주세요.');
   const cur=o.links40?.[key]||'';if(v===cur&&(v||o.map44&&in44(key,o) in o.map44)){close();return}/* v37: 미등록 예상 번호 칸도 '번호 없음'으로 */
   const other=v&&doc.objects.find(x=>x!==o&&Object.values(x.links40||{}).includes(v));if(other)return hint(v+' 번호는 '+other.t+'에 있습니다. 그 랙에서 먼저 바꾸세요.');
   const owner=v&&byCell.get(v);if(owner&&owner!==o.t)return hint(v+' 번호는 '+owner+'에 속한 서가입니다.');
   const was=v?Object.entries(o.links40||{}).find(([k2,x])=>x===v&&k2!==key):null;
   close();edit(()=>{o.map44??={};if(v)for(const [k2,x] of Object.entries(o.map44))if(x===v)delete o.map44[k2];/* v37: 숨은 칸에 남은 같은 번호가 칸을 늘릴 때 겹치던 문제 */o.map44[in44(key,o)]=v;if(was)o.map44[in44(was[0],o)]=cur;map44(o)});
   msg(was?label40(...key.split('/').map(Number))+' 칸과 '+label40(...was[0].split('/').map(Number))+' 칸의 번호를 서로 바꿨습니다 ('+v+' ↔ '+(cur||'번호 없음')+'). 초안을 저장하세요.':'칸 번호를 '+(v||'번호 없음')+jo131(v||'번호 없음','으로','로')+' 바꿨습니다. 초안을 저장하세요.')};
  q('set').onclick=()=>put(q('code').value);q('code').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();put(q('code').value)}};
  q('none').onclick=()=>put('');
  q('def').onclick=()=>{const dk=in44(key,o);if(!o.map44||!(dk in o.map44)){close();return}close();edit(()=>{delete o.map44[dk];const [f0,b0,l0]=key.split('/').map(Number),def0=number50(o.cols42[f0-1][b0-1],doc.plan42.rev?l0:spec(o).levels-l0+1);for(const [k2,x] of Object.entries(o.map44))if(x===def0)delete o.map44[k2];relink43(o,spec(o).levels)});msg('기본 번호로 되돌렸습니다. 초안을 저장하세요.')}}
 d.onkeydown=e=>e.stopPropagation();
 const close=()=>{d.close();d.remove()};node('close').onclick=close;d.oncancel=e=>{e.preventDefault();close()};
 async function assign(v){
 if(v===linked)return;
 const other=v&&linkedBy.get(v);
 if(other&&other!==key&&validSlot40(other,spec(o))){node('hint').textContent='이미 '+label40(...other.split('/').map(Number))+'에 연결된 번호입니다. 먼저 기존 연결을 해제하세요.';return}
 if((other||linked)&&!await ask61('기존 도면 연결을 변경할까요? 실제 서류 위치는 바뀌지 않습니다.',{ok:'연결 바꾸기'}))return;
 close();edit(()=>{o.links40??={};if(other)delete o.links40[other];if(v)o.links40[key]=v;else delete o.links40[key]});inspect40()
 }
 if(!o.cols42){node('link').onclick=()=>{const z=node('cell').value;if(z===''){node('hint').textContent='서가번호를 선택하세요.';return}assign(choices[+z])};
 node('unlink').onclick=()=>assign(null)}
 if(!id)return;
 let page=0,list=rows;
 function display(){
 const n=Math.max(1,Math.ceil(list.length/12));node('count').textContent=list.length.toLocaleString()+'철 · '+(page+1)+' / '+n;
 node('prev').disabled=!page;node('next').disabled=page+1>=n;
 node('list').innerHTML=list.slice(page*12,page*12+12).map(x=>'<article><small>'+xml(x.id)+' · '+xml(x.dept||'부서 미입력')+' · '+qtyOf(x)+'권</small><b>'+xml(title33(x))+'</b><small>'+xml(x.mvd?'배치 완료 · '+(reviewResult34(x)?.result||'미검수'):x.to?'이동 대기 → '+x.to:x.chk||'등록')+'</small></article>').join('')||'<p>표시할 서류가 없습니다.</p>'
 }
 node('prev').onclick=()=>{page--;display()};node('next').onclick=()=>{page++;display()};
 node('find').oninput=e=>{const q=e.target.value.toLowerCase().trim();page=0;list=q?rows.filter(x=>[x.id,x.title,x.dept,x.regNo].some(v=>String(v??'').toLowerCase().includes(q))):rows;display()};display()
 }
 function bind40(){
 for(const k of ['org','author','code'])q40(k).onchange=e=>edit(()=>{doc.report40??={};doc.report40[k]=e.target.value.trim()});
 for(const k of ['face','bay','level'])q40(k).onchange=()=>{face40=+q40('face').value;bay40=+q40('bay').value;level40=+q40('level').value;draw()};
 q40('look').onclick=inspect40;
 el('view').onclick=e=>{const t=e.target.closest('[data-slot40]');if(!t)return;
 [sel,face40,bay40,level40]=t.dataset.slot40.split(',').map(Number);draw();inspect40()}
 }
 function art(edit){
 const isolated=solo&&iso&&israck(hit()),{rooms,ox,oy,hide}=scope112();
 const complete=doc.objects.map(o=>{const q=footprint(o);return ox||oy?{...q,x:q.x-ox,y:q.y-oy}:q}),at112=new Map(complete.map((o,i)=>[o,i]));
 const a=isolated?[{...complete[sel],x:.5,y:.5}]:hide.size?complete.filter((o,i)=>!hide.has(i)):complete;let W=isolated||rooms.length?1:10,H=isolated||rooms.length?1:7;
 if(!isolated)for(const r of rooms){const b=Room112.box(r.p);W=Math.max(W,(b.x+b.w)/500-ox+1);H=Math.max(H,(b.y+b.h)/500-oy+1)}
 for(const o of a){W=Math.max(W,o.x+o.w+1);H=Math.max(H,o.y+o.h+1)}
 const R44=!isolated&&doc.room44?[doc.room44.w/500,doc.room44.h/500]:null;if(R44){W=Math.max(W,R44[0]);H=Math.max(H,R44[1])}
 const rot=(x,y)=>!iso||!angle?[x,y]:angle===1?[H-y,x]:angle===2?[W-x,H-y]:[y,W-x];
 const pt=(x,y,z=0)=>{const [u,v]=rot(x,y);return iso?[(u-v)*.866,(u+v)*.5-z]:[u,v]};
 const corners=[[0,0],[W,0],[W,H],[0,H]].map(([x,y])=>pt(x,y));
 const xx=corners.map(p=>p[0]),yy=corners.map(p=>p[1]),minX=Math.min(...xx),minY=Math.min(...yy)-(iso?a.reduce((m,o)=>Math.max(m,(o.spec?.height||0)/500),2):0);
 scale=Math.min(1240/(Math.max(...xx)-minX),730/(Math.max(...yy)-minY));
 const dx=720-(Math.max(...xx)+minX)*scale/2,dy=514-(Math.max(...yy)+minY)*scale/2;
 const pos=(x,y,z=0)=>{const [u,v]=pt(x,y,z);return [dx+u*scale,dy+v*scale]};
 const poly=(points,f,s='#b4c8d3',w=1)=>'<polygon points="'+points.map(p=>p.join(',')).join(' ')+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
 const text=(x,y,str,size=19,c='#14394b',anchor='middle',wt=650)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+c+'" font-size="'+size+'" font-weight="'+wt+'">'+xml(str)+'</text>';
 const out=['<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1000" viewBox="0 0 1440 1000" font-family="Noto Sans CJK KR,Malgun Gothic,Arial,sans-serif"><rect width="1440" height="1000" fill="white"/><path d="M54 118H1386" stroke="#afc5cb" stroke-width="2"/>',
 text(55,47,'ARCHIVE    /    '+(elevation?'FRONT':iso?'AXONOMETRIC':'PLAN'),17,'#09766b','start'),text(55,93,doc.title,Math.min(34,1080/Math.max(1,doc.title.length)),'#0b3344','start'),text(1385,88,elevation?'정면도':iso?(isolated?'상세도  ':'입체도  ')+angle*90+'°':'평면도',24,'#06766b','end'),
 '<g transform="translate(108 22) scale(.85)">',
 poly(corners.map(([x,y])=>[dx+x*scale,dy+y*scale]),'#f3f7f9','#91abb9',2)];
 if(edit&&!elevation)out[0]=out[0].replace('width="1440" height="1000" viewBox="0 0 1440 1000"','width="1332" height="655" viewBox="54 130 1332 655"');
 if(!elevation&&!iso&&scale>12)for(let axis=0;axis<2;axis++)for(let i=1;i<(axis?H:W);i++){const p=axis?pos(0,i):pos(i,0),q=axis?pos(W,i):pos(i,H);out.push('<path stroke="#dbe5eb" stroke-width="1" d="M'+p+'L'+q+'"/>')}
 const clash=analyze39(complete.filter((o,i)=>!wait112(doc.objects[i])),complete[sel]);
 over=!!clash.size;
 rout44=R44?complete.filter(o=>israck(o)&&(o.x<0||o.y<0||o.x+o.w>R44[0]+1e-6||o.y+o.h>R44[1]+1e-6)):doc.rooms112?.length?complete.filter((o,i)=>israck(o)&&!wait112(doc.objects[i])&&!doc.rooms112.some(r=>Room112.holds(r.p,Room112.mm(doc.objects[i],footprint)))):[];for(const o of rout44)clash.add(o);
 if(rooms.length&&!elevation&&!isolated)out.push(...roomArt112(rooms,ox,oy,pos,poly,text));
 if(R44&&!elevation){const wall=[[0,0],[R44[0],0],[R44[0],R44[1]],[0,R44[1]]].map(p=>pos(...p));
  for(let i=2;i<R44[0];i+=2){out.push('<path stroke="#c9d8e0" stroke-width="1" d="M'+pos(i,0)+'L'+pos(i,R44[1])+'"/>')}
  for(let i=2;i<R44[1];i+=2){out.push('<path stroke="#c9d8e0" stroke-width="1" d="M'+pos(0,i)+'L'+pos(R44[0],i)+'"/>')}
  out.push(poly(wall,'none','#36505e',5));const a1=pos(R44[0]/2,0),a2=pos(0,R44[1]/2);
  out.push(text(a1[0],a1[1]-12,'서고 가로 '+Math.round(R44[0]*500).toLocaleString()+' mm',17,'#36505e'),text(a2[0]-10,a2[1],'세로 '+Math.round(R44[1]*500).toLocaleString()+' mm',17,'#36505e','end'))}
 function rackArt(o,i){
 const s=o.spec,{x,y,w,h}=o,z=iso?s.height/500:0,top=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(p=>pos(...p,z));
 const active=edit&&sel===i,accent=clash.has(o)?'#b33621':s.drive?'#22639b':'#00776b';
 const path=(a,b,color,width=1)=>'<path d="M'+a+'L'+b+'" stroke="'+color+'" stroke-width="'+width+'"/>';
 const across=o.across;
 const xy=(l,d,ht=z)=>across?pos(x+l,y+d,ht):pos(x+d,y+l,ht);
 const len=s.length/500,dep=s.depth/500;
 const detailed=scale*len/s.bays>16&&a.length<450;
 out.push('<g data-obj="'+i+'"><title>'+xml(o.t+' · '+brief39(s))+'</title>');
 if(iso){
 const shadow=top.map(([u,v])=>[u+5,v+scale*z+5]);out.push(poly(shadow,'#c9d6dc','none'));
 for(let n=0;n<4;n++){
 const l=(n+1)%4;if(top[l][0]>=top[n][0])continue;
 const [u,v]=top[l],[p,q]=top[n],long=(n%2===0)===across,dx=p-u,dy=q-v,bh=scale*z;
 out.push('<g transform="matrix('+[dx/1000,dy/1000,0,bh/1000,u,v].join(' ')+')">');
 const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const base=Math.max(16,s.base/s.height*1000);
 out.push(rect(0,0,1000,1000,long?'#697f90':'#c4d0dc'),rect(0,1000-base,1000,base,'#254254'));
 if(long){
 if(s.faces===1&&(n===0||n===3))out.push(rect(0,0,1000,1000-base,'#b4c6d2'));
 else if(detailed){
 const pw=1000/s.bays,ph=(980-base)/s.levels;
 for(let b=0;b<s.bays;b++){
 for(let t=0;t<s.levels;t++){
 const left=b*pw+pw*.03,up=18+t*ph;
 out.push(rect(left,up,pw*.94,ph*.9,'#354f61'),rect(left,up+ph*.13,pw*.92,ph*.74,'#6e8491'),rect(left,up+ph*.74,pw*.94,ph*.17,'#afc0c9'),rect(left,up+ph*.86,pw*.94,ph*.11,'#e5ecf0'))
 }
 out.push(rect(b*pw,0,pw*.048,1000-base,'#d5e0e6'))
 }
 out.push(rect(982,0,18,1000-base,'#b5c9d3'))
 if((doc.rows41||o.cols42)&&Math.abs(dx)/s.bays>=42&&bh/s.levels>=11){
 for(let b=0;b<s.bays;b++)for(let t=0;t<s.levels;t++){
 const id=o.links40?.[slot40((n===0||n===3)?2:1,b+1,s.levels-t)];
 if(!id||byCell.get(id)!==o.t)continue;
 const size=Math.min(ph*.46,pw*.22*Math.abs(dx)/bh);
 out.push(rect((b+.09)*pw,18+(t+.18)*ph,pw*.82,ph*.54,MapP.cell(id)),'<g transform="translate('+((b+.5)*pw)+' '+(18+(t+.45)*ph)+') scale('+(bh/Math.abs(dx))+' 1)">',text(0,size*.34,id,size,'#075953'),'</g>')
 }}
 if(edit){for(let b=0;b<s.bays;b++)for(let t=0;t<s.levels;t++)if(!o.cols42||o.cols42[n===0||n===3?1:0][b])out.push(pick40(i,(n===0||n===3)?2:1,b+1,s.levels-t,b*pw,18+t*ph,pw,ph))}
 }else for(let j=1;j<s.levels;j++)out.push(rect(0,j*(1000-base)/s.levels,1000,10,'#cfdee1'))
 }else{
 out.push(rect(42,15,916,978-base,'#e3e9ed'),rect(42,15,916,54,accent),rect(140,104,720,102,'#fff'));
 out.push(text(500,177,o.t,Math.min(81,610/Math.max(1,o.t.length)),accent).replace('<text ','<text transform="translate(500 0) scale('+Math.min(4,s.height/s.depth)+ ' 1) translate(-500 0)" ' ).replace('font-size="'+Math.min(81,610/Math.max(1,o.t.length))+'"','font-size="'+Math.min(72,580/Math.max(1,o.t.length)/Math.min(4,s.height/s.depth))+'"'));
 for(let t=0;t<4;t++)out.push(rect(290,830+t*20,420,7,'#73889a'));
 if(s.drive)out.push('<g transform="translate(500 530) scale(1 '+Math.min(.8,s.depth/s.height)+')"><circle r="250" stroke="#213d51" stroke-width="42" fill="#ccd6de"/><path d="M0 0V-250M0 0L212 125M0 0L-212 125" stroke="#2b4758" stroke-width="37"/><circle r="63" fill="#243c4c"/><circle cx="212" cy="125" r="48" fill="#d88b35"/></g>')
 }
 out.push('</g>')
 }
 }
 out.push(poly(top,iso?'#e5edf2':s.drive?'#e1effc':'#d8efe9',accent,1.6));
 if(s.faces===2)out.push(path(xy(0,dep/2),xy(len,dep/2),'#93aebc',1.5));
 for(let b=1;b<s.bays;b++)out.push(path(xy(len*b/s.bays,0),xy(len*b/s.bays,dep),'#96acb9'));
 out.push(poly([xy(0,0),xy(len,0),xy(len,dep*.1),xy(0,dep*.1)],accent,'none'));
 const [cx,cy]=xy(len/2,dep/2),size=Math.min(24,scale*dep*(iso?.55:.65),scale*len*.78/Math.max(2,o.t.length));
 const tilt=iso?(((angle+(across?0:1))%2)?-30:30):(across?0:-90);
 const bw=Math.min(len*scale*.9,Math.max(2.5,o.t.length+1)*size);
 out.push('<g transform="translate('+cx+' '+cy+') rotate('+tilt+')"><rect x="'+(-bw/2)+'" y="'+(-size*.64)+'" width="'+bw+'" height="'+size*1.28+'" rx="3" fill="'+accent+'"/>',text(0,size*.35,o.t,size,'#fff'),'</g>');
 if(active)out.push(poly(top,'none','#ea8b18',3));out.push('</g>')
 }
 if(elevation&&israck(hit())){
 /* v111: 화면에서는 표제란·범례를 빼고 서가 부분만 크게, 글자도 크게(칸의 철 수가 5px쯤이었음). 저장·인쇄(edit=false)는 그대로 */
 const fs=(n,m)=>edit?m:n;if(edit)out[0]=out[0].replace('width="1440" height="1000" viewBox="0 0 1440 1000"','width="1332" height="655" viewBox="54 130 1332 655"');
 const o=hit(),s=spec(o),sc=Math.min(1020/s.length,536/s.height),ww=s.length*sc,hh=s.height*sc,X=(1440-ww)/2,Y=785-hh,bw=ww/s.bays,base=s.base*sc,step=(hh-base)/s.levels;
 const box=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const hi54=[]; /* v43: 찾은 칸 테두리는 이웃 칸에 가려지지 않게 맨 나중에 그림 */
 out.pop();out.push(text(720,172,o.t+'   /   '+brief39(s),28),text(720,207,(face40===1?'A면':'B면')+(o.cols42?'   ·   '+(doc.plan42.rev?'아래':'위')+'부터 01칸   ·   회색은 미등록':doc.rows41?'   ·   진한 번호는 연결됨 / 회색은 미등록   ·   mm':'   ·   칸 번호는 아래부터 표시   ·   mm'),fs(18,24),'#466779'),box(X,Y,ww,hh,'#294558'));
 for(let b=0;b<s.bays;b++){
 out.push(text(X+(b+.5)*bw,Y-14,o.cols42?(o.cols42[face40-1][b]?o.cols42[face40-1][b]+'열':'—'):(b+1)+'련',Math.min(fs(21,28),bw*fs(.29,.36))));
 for(let l=0;l<s.levels;l++){
 const x=X+b*bw,y=Y+l*step;
 out.push(box(x+3,y+3,bw-6,step-6,'#c9d8e1'),box(x+3,y+3,bw-6,step*.14,'#96abba'),box(x,y+step-4,bw,4,'#738a97'));
 const code=o.links40?.[slot40(face40,b+1,s.levels-l)],row41=doc.rows41&&face40===1?o.start41+(doc.rows41.rev?s.levels-l-1:l):0;
 const col42=o.cols42?.[face40-1]?.[b],sn42=doc.plan42?.rev?s.levels-l:l+1;const guess=col42?number50(col42,sn42):row41&&row41<=99&&row41<o.start41+doc.rows41.levels?pad41(row41)+'-'+pad41(b+1):'';
 const sk44=in44(slot40(face40,b+1,s.levels-l),o),tag=code||(o.map44&&sk44 in o.map44?'':guess&&!byCell.has(guess)?guess:'');if(o.map44?.[sk44]!==undefined)out.push(box(x+bw-14,y+6,8,8,'#d08a1f'));
 if(tag){
 const live=code&&byCell.get(code)===o.t;
 if(live)out.push(box(x+4,y+step*.16,bw-8,step*.78,MapP.cell(code)));
 const cnt=live&&bw>=60&&step>=34&&MapP.n(code)?MapP.n(code)+'철':'';if(cnt)out.push(edit?text(x+bw-7,y+step*.66,cnt,Math.min(28,step*.32,bw*.28/(cnt.length*.56+.44)),'#14394b','end',600):text(x+bw-7,y+step*.34,cnt,Math.min(14,step*.26),'#14394b','end',600)); /* v43: 칸마다 철 수 */
 if(code&&code===MapP.hi())hi54.push('<rect class="hi54" x="'+(x+2)+'" y="'+(y+2)+'" width="'+(bw-4)+'" height="'+(step-4)+'" fill="none" stroke="#c2410c" stroke-width="5" rx="5"/>');
 out.push(text(x+bw*(edit&&cnt?.36:.5),y+step*.68,tag,edit&&cnt?Math.min(step*.43,bw*.55/(tag.length*.53),34):Math.min(step*.43,bw*.85/tag.length*1.42,34),live?'#075953':'#617584'))
 }
 if(edit&&(!o.cols42||col42))out.push(pick40(sel,face40,b+1,s.levels-l,x,y,bw,step));
 if(!b)out.push(text(X-14,y+step*.6,o.cols42?num42(sn42)+"칸":(row41&&row41<=99&&row41<o.start41+doc.rows41.levels?pad41(row41)+'줄':(s.levels-l)+'칸'),Math.min(fs(17,27),step*.59),'#285160','end'))
 }
 out.push(box(X+b*bw,Y,4,hh-base,'#849cab'))
 }
 out.push(...hi54);
 out.push(box(X,Y,ww,5,'#047667'),box(X,Y+hh-base,ww,base,'#264657'),text(X+ww+22,Y+hh/2,'높이 '+s.height,fs(19,26),'#235164','start'),text(720,831,'←　전체 길이 '+s.length+'　→',fs(22,26)),text(720,878,'깊이 '+s.depth+' mm　 /　첫 선반 '+s.base+' mm　 /　전체 '+cells57(o,s)+'칸',fs(20,26)))
 }else{
 for(const o of a)if(israck(o)&&o.spec.drive)for(const t of [.12,.88]){
 const d=o.across?o.x+o.w*t:o.y+o.h*t;
 const seg=v=>o.across?pos(d,v):pos(v,d),u=o.across?o.y:o.x,w=o.across?o.h:o.w;
 out.push('<path d="M'+seg(u-.32)+'L'+seg(u+w+.32)+'" stroke="#8497a7" stroke-width="3"/>')
 }
 const list=a.map((o,i)=>({o,i:isolated?i:at112.get(o),depth:pt(o.x+o.w/2,o.y+o.h/2)[1],floor:['통로','화살표','출입구'].includes(o.k)}));
 function order43(L){
 if(!iso||L.length>400)return L.sort((a,b)=>b.floor-a.floor||(iso?a.depth-b.depth:0));
 const box=L.map(({o})=>{const c=[[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.h],[o.x,o.y+o.h]].map(p=>rot(...p)),u=c.map(p=>p[0]),v=c.map(p=>p[1]);return [Math.min(...u),Math.max(...u),Math.min(...v),Math.max(...v)]});
 const n=L.length,deg=new Array(n).fill(0),next=Array.from({length:n},()=>[]),e=1e-6;
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
 const A=box[i],B=box[j];let ij=A[1]<=B[0]+e||A[3]<=B[2]+e,ji=B[1]<=A[0]+e||B[3]<=A[2]+e;
 if(L[i].floor!==L[j].floor){ij=L[i].floor>L[j].floor;ji=!ij}else if(ij&&ji){ij=L[i].depth<=L[j].depth;ji=!ij}
 if(ij===ji)continue;
 if(ij){next[i].push(j);deg[j]++}else{next[j].push(i);deg[i]++}
 }
 const out=[],ready=[];for(let k=0;k<n;k++)if(!deg[k])ready.push(k);
 while(ready.length){ready.sort((a,b)=>L[a].floor-L[b].floor||L[b].depth-L[a].depth);const k=ready.pop();out.push(L[k]);for(const m of next[k])if(!--deg[m])ready.push(m)}
 if(out.length<n){const left=L.filter(x=>!out.includes(x)).sort((a,b)=>b.floor-a.floor||a.depth-b.depth);out.push(...left)}
 return out
 }
 list.splice(0,list.length,...order43(list));
 for(const {o,i} of list){if(israck(o)){rackArt(o,isolated?sel:i);continue}
 const {x,y,w,h,k}=o,rack=k==='서가',z=iso?({서가:1.85,벽:1.15,책상:.65,기둥:2}[k]||0):0;
 const fill=clash.has(o)?'#bf4534':({서가:'#147b76',벽:'#455b6e',기둥:'#52697d',책상:'#477fa5',통로:'#d7e9f6',출입구:'#ffd48b',메모:'#fff0bc',화살표:'#e6edfa'})[k];
 const rect=d=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([u,v])=>pos(u,v,d));
 const top=rect(z),low=rect(0),center=pos(x+w/2,y+h/2,z);
 out.push('<g data-obj="'+i+'"><title>'+xml(k+' '+o.t)+'</title>');
 if(z){for(let j=0;j<4;j++){const l=(j+1)%4;if(top[l][0]>=top[j][0])continue;
 out.push(poly([low[j],low[l],top[l],top[j]],rack?(top[j][1]>top[l][1]?'#164759':'#105c61'):'#526677','#f6fbff'));
 if(rack)for(let n=1;n<5;n++)out.push('<path d="M'+[top[j][0],top[j][1]+n*scale*z/5]+'L'+[top[l][0],top[l][1]+n*scale*z/5]+'" stroke="#91c6c6" stroke-width="1.6"/>')}}
 out.push(poly(top,fill,edit&&sel===i?'#ef7c11':rack?'#ffffff':'#93acb6',edit&&sel===i?5:1.6));
 let label=o.t;if(k==='화살표')label=['→','↓','←','↑'][((o.dir||0)+(iso?angle:0))%4];
 const size=Math.min(k==='화살표'?44:27,scale*(iso?Math.min(w,h)*.95:w*.88)/Math.max(1,label.length),scale*h*.62);
 if(k==='화살표'&&iso)out.push('<g transform="rotate('+(((o.dir||0)+angle)%2?-30:30)+' '+center.join(' ')+')">');
 out.push(text(center[0],center[1]+size*.34,label,size,rack||z||['책상','벽','기둥'].includes(k)?'#fff':'#17394b'));
 if(k==='화살표'&&iso)out.push('</g>');
 out.push('</g>')
 }
 }
 if(rooms.length&&!elevation&&!isolated)for(const r of rooms){const v=[...r.p].sort((a,b)=>a[1]-b[1]||a[0]-b[0])[0],[x,y]=pos(v[0]/500-ox,v[1]/500-oy),b=Room112.box(r.p),t=r.n+(rooms.length>1?'  '+(b.w/1000).toFixed(1)+'×'+(b.h/1000).toFixed(1)+'m':''),n=[...t].reduce((s,c)=>s+(c.charCodeAt(0)>255?17:9.5),0)+16;
  out.push('<g pointer-events="none"><rect x="'+(x-2)+'" y="'+(y-31)+'" width="'+n+'" height="26" rx="5" fill="#fff" fill-opacity=".92" stroke="#36505e"/>',text(x+6,y-12,t,17,'#14394b','start',700),'</g>')}
 if(!iso&&!elevation&&scale>6&&a.length<600){
 const rs=a.filter(israck),used=new Set();
 for(const o of rs){
 const [l,c,w,d]=o.across?['x','y','w','h']:['y','x','h','w'];
 for(const main of [false,true]){
 const [u,v,b,t]=main?[c,l,d,w]:[l,c,w,d];
 let gap=Infinity,mid=0;
 for(const f of rs){
 if(o===f||o.across!==f.across)continue;
 const lo=Math.max(o[u],f[u]),hi=Math.min(o[u]+o[b],f[u]+f[b]),g=f[v]-o[v]-o[t];
 if(hi<=lo||g<0||g>=gap)continue;
 gap=g;mid=(lo+hi)/2
 }
 if(gap===Infinity||gap*scale<27||gap<.35)continue;
 const id=v+'_'+Math.round(500*(o[v]+o[t]))+'_'+Math.round(gap*500);
 if(used.has(id))continue;
 used.add(id);
 const k=o[v]+o[t],pt=(n)=>v==='x'?pos(n,mid):pos(mid,n);
 const [px,py]=pt(k+gap/2),len=gap*scale,wide=v==='x'?len:scale*o[b],height=v==='x'?scale*o[b]:len;
 const lab=Math.round(gap*500)+' mm',fs=Math.min(18,wide/5.25,height*.55);if(fs<9)continue;
 out.push('<g pointer-events="none"><path d="M'+pt(k)+'L'+pt(k+gap)+'" stroke="#8ca9b1" stroke-width="1.5" stroke-dasharray="4 3"/><rect x="'+(px-2.45*fs)+'" y="'+(py-.72*fs)+'" width="'+(4.9*fs)+'" height="'+(1.44*fs)+'" rx="4" fill="#fff"/>',text(px,py+fs*.34,lab,fs,'#436574'),'</g>')
 }
 }
 }
 if(isolated){const z=spec(hit());out.push(text(720,896,hit().t+'　·　'+brief39(z)+'　 /　'+z.length+' × '+z.depth+' × '+z.height+' mm',20))}
 out.push('</g>');
 const rep=doc.report40||{},date=new Date(),kind=elevation?'정면도 '+(face40===1?'A':'B')+'면':isolated?'개별 상세도':iso?'입체 배치도':'평면 배치도';
 const no=(rep.code||'AR')+'-'+(elevation?'E'+face40:isolated?'D':iso?'I':'P')+(iso?'-'+angle*90:'')+(isolated||elevation?'-'+hit().t:'');
 const day=date.getFullYear()+'.'+String(date.getMonth()+1).padStart(2,'0')+'.'+String(date.getDate()).padStart(2,'0');
 const shown=isolated||elevation?[hit()]:a,types40=new Set(shown.map(o=>israck(o)?spec(o).drive?'이동식':'고정식':o.k));
 const legend=[['고정식','#00776b'],['이동식','#22639b'],['벽','#455b6e'],['기둥','#52697d'],['책상','#477fa5'],['통로','#d7e9f6'],['출입구','#ffd48b'],['메모','#fff0bc'],['화살표','#e6edfa']].filter(([t])=>types40.has(t));
 if(over&&!isolated&&!elevation)legend.push(['겹침','#b33621']);
 const box40=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const fit40=(x,y,t,w,sz=18,c='#17374b')=>text(x,y,t,Math.min(sz,w/Math.max(1,String(t).replace(/[\x00-\x7f]/g,'a').length)),c,'start');
 out.push(box40(54,827,1332,139,'#f1f6f8'),box40(54,827,1332,3,'#153f52'),text(72,854,'범례',16,'#087667','start'));
 legend.forEach(([t,c],i)=>{const x=72+i%5*103,y=874+Math.floor(i/5)*29;out.push(box40(x,y,18,15,c),text(x+24,y+13,t,15,'#174353','start'))});
 out.push(text(72,951,over&&!elevation&&!isolated?'배치 겹침 확인 필요 · 단위 mm':'계획도 · 축척 없음 · 단위 mm',16,over?'#993517':'#455f70','start'));
 const field=(x,y,k,v,width)=>out.push(text(x,y,k,14,'#557183','start'),fit40(x+62,y,v,width-70));
 out.push('<path d="M595 829V966 M1048 829V966 M595 874H1386 M595 919H1386" stroke="#b2c8cf"/>');
 field(610,858,'도면명',doc.title+name112(),432);field(610,903,'기관',rep.org||M.name||'—',432);field(610,949,'도면번호',no,432);
 field(1064,858,'구분',kind,319);field(1064,903,'작성자',rep.author||'—',319);field(1064,949,'출력일',day,319);
 out.push('</svg>');
 return out.join('')
 }
 function draw(){
 if(area112&&sel!==seen112&&israck(hit())&&!elevation&&scope112().hide.has(sel)){const r=Room112.roomOf(doc.rooms112,Room112.mm(hit(),footprint));area112=r?'r:'+r.id:''}seen112=sel;
 index41();
 const q=id=>dlg.querySelector('#'+id+'42'),o42=hit();
 q('panel').hidden=!first42;
 const linked42=new Set(doc.plan42?doc.objects.flatMap(o=>Object.values(o.links40||{})):[]);
 const pending50=doc.plan42?cells41.filter(k=>code42(k)&&!linked42.has(k)):[],missing42=pending50.length;q('summary').textContent=doc.plan42?'서가 묶음 구성 변경 · '+doc.plan42.groups.length+'개 서가 묶음 · 세로열 방식'+(missing42?' · 미연결 '+missing42+'칸 ('+pending50.slice(0,3).join(', ')+') · 구성 확인':' · 번호 연결 확인'):'기존 도면 유지 중 · 세로열 방식으로 전환';
 q('nav').hidden=!o42?.cols42;
 if(o42?.cols42){
 face40=Math.min(face40,o42.spec.faces);bay40=Math.min(bay40,o42.cols42[face40-1].length);
 q('rack').innerHTML=doc.objects.map((o,i)=>o.cols42?'<option value="'+i+'">'+xml(o.t)+'</option>':'').join('');q('rack').value=sel;
 q('b').disabled=o42.spec.faces===1;
 for(const [i,k] of ['a','b'].entries())q(k).setAttribute('aria-pressed',String(face40===i+1));
 q('range').textContent=o42.cols42[face40-1].join(' · ')+'열';
 }
 if(israck(hit())){const s=spec(hit());face40=Math.min(face40,s.faces);bay40=Math.min(bay40,s.bays);level40=Math.min(level40,s.levels)}
  controls40();if(!israck(hit())){elevation=false;solo=false}if(!iso)solo=false;
 dlg.classList.toggle('flat38',!iso);
 el('view').innerHTML=art(true);dlg.version54=ver;MapP.paint(dlg,doc,byCell,sel,(i,front)=>{sel=i;face40=bay40=level40=1;if(front&&israck(doc.objects[i])){if(doc.plan42&&!doc.plan42.rev)level40=spec(hit()).levels;solo=iso=false;elevation=true}draw()}); /* v43: 서가 칩·찾기로 고르면 정면도로 바로 보여 줌 */
 el('view').setAttribute('aria-label',(elevation?'정면도':iso?'3D 도면':'평면도')+' · '+cells41.length+'칸');
 el('view').setAttribute('role','region');
 el('view').firstChild.style.width=zoom*100+'%';el('view').style.setProperty('--z13',zoom*100+'%');
 const slider=dlg.querySelector('#zoomQ');if(slider){slider.value=zoom*100;dlg.querySelector('#pctQ').textContent=Math.round(zoom*100)+'%'}
 if(dlg.querySelector('#findQ')?.value.trim())el('view').querySelector('[data-obj="'+sel+'"]')?.classList.add('foundQ');
 for(const k of ['iso','flat'])el(k).setAttribute('aria-pressed',String(!elevation&&(k==='iso'?iso:!iso)));
 el('turn').disabled=!iso;el('undo').disabled=!history.length;
 el('title').value=doc.title;
 el('obj').innerHTML=doc.objects.map((o,i)=>'<option value="'+i+'">'+xml(o.k+' · '+o.t)+'</option>').join('');
 el('obj').value=sel;const o=hit(),fixed=o?.k==='서가';
 el('text').value=o?.t||'';el('text').disabled=!o||fixed||o.k==='화살표';
 keys.forEach((k,i)=>{const f=el('n38'+i);f.value=o?Math.round(500*(fixed?footprint(o):o)[k]):'';f.disabled=!o||i>1&&fixed||wait112(o)});
 el('del').disabled=!o||fixed&&!o.dup44;el('rot').disabled=!o;for(const k of ['rotq44','dup44','dup'])el(k).disabled=!o||elevation;el('text').disabled=!o||fixed&&!o.dup44||o.k==='화살표';
 el('apply').hidden=!!doc.rows41;
 el('apply').disabled=!!doc.rows41||over||READONLY||LOCK_LOST||!names.size;
 sync39(o);
 sync43();for(const k of ['faces','bays'])$r(k).disabled=!!o?.cols42;
 $r('all').disabled=false;
 el('reset').textContent=doc.plan42?'서가 묶음 배치 처음대로':'현재 배치 불러오기';
 tools112();room44();const w112=group39().filter(wait112).length;msg((notice43?notice43+' ':'')+(w112?'아직 놓지 않은 서가 '+w112+'개. ':'')+(rout44.length?'서고 공간 밖 랙 '+rout44.length+'개('+rout44.slice(0,3).map(o=>o.t).join(', ')+'). ':'')+(over?'서가와 다른 요소가 겹칩니다. ':'')+(dirty?'편집 중 · 초안 저장 필요':saved&&!lost43?'저장된 초안 사용 중':'현재 배치 기반 · 도면 초안'+(doc.rooms112?.length?'':'. 방과 벽은 [치수로 그리기]에서 그립니다')))
 }
 /* v112: 방. 보기에서 고른 층·방만 그리고, 그리기는 40b-room-draw.js */
 function scope112(){const R=doc.rooms112||[],hide=new Set();if(area112&&!R.some(r=>area112==='f:'+r.f||area112==='r:'+r.id))area112='';
  const rooms=area112?R.filter(r=>area112==='f:'+r.f||area112==='r:'+r.id):R;let ox=0,oy=0;
  if(area112){const B=rooms.map(r=>Room112.box(r.p));ox=Math.min(...B.map(b=>b.x))/500-1;oy=Math.min(...B.map(b=>b.y))/500-1}
  doc.objects.forEach((o,i)=>{if(wait112(o)||area112&&!rooms.includes(Room112.roomOf(R,Room112.mm(o,footprint))))hide.add(i)});return {rooms,ox,oy,hide}}
 function roomArt112(rooms,ox,oy,pos,poly,text){const out=[],P=(x,y)=>pos(x/500-ox,y/500-oy);
  for(const r of rooms){out.push(poly(r.p.map(q=>P(...q)),'rgba(255,255,255,.6)','#36505e',5));
   for(const z of r.d){const e=Room112.near(r,z.x,z.y).e,h=z.w/2,a=e.h?P(z.x-h,z.y):P(z.x,z.y-h),b=e.h?P(z.x+h,z.y):P(z.x,z.y+h);out.push('<path d="M'+a+'L'+b+'" stroke="#fff" stroke-width="8"/><path d="M'+a+'L'+b+'" stroke="#c98a1b" stroke-width="4"/>')}
   if(rooms.length===1&&!iso)for(let i=0;i<r.p.length;i++){const e=Room112.edge(r.p,i),a=P(...e.a),b=P(...e.b);if(Math.hypot(b[0]-a[0],b[1]-a[1])<70)continue;const x=(a[0]+b[0])/2+(e.h?0:e.dy>0?22:-10),y=(a[1]+b[1])/2+(e.h?(e.dx>0?-10:22):0);out.push(text(x,y,Math.round(e.len).toLocaleString(),16,'#36505e').replace('<text ','<text transform="rotate('+(e.h?0:-90)+' '+x+' '+y+')" '))}}
  return out}
 function name112(){const r=(doc.rooms112||[]).find(r=>area112==='r:'+r.id);return elevation?'':r?' · '+r.n:area112?' · '+area112.slice(2):''}
 function tools112(){const R=doc.rooms112||[],F=Room112.floors(R),s=dlg.querySelector('#area112');dlg.classList.toggle('rooms112',!!R.length);dlg.querySelector('#draw112').disabled=READONLY||LOCK_LOST;s.hidden=R.length<2;if(s.hidden)return;
  const by=new Map();for(const [id,k] of byCell){if(!by.has(k))by.set(k,[0,0]);const g=by.get(k);g[1]++;if(M.shelves?.[id]?.done)g[0]++}
  const sum=rs=>{let n=0,d=0,c=0;for(const o of doc.objects)if(israck(o)&&!wait112(o)&&rs.includes(Room112.roomOf(R,Room112.mm(o,footprint)))){n++;const g=by.get(o.t);if(g){d+=g[0];c+=g[1]}}return '서가 '+n+(c?' · 완료 '+d+'/'+c+'칸':'')};
  s.innerHTML='<option value="">전체 · 방 '+R.length+'개</option>'+F.map(f=>(F.length>1?'<option value="'+xml('f:'+f)+'">'+xml(f)+' 전체 · '+sum(R.filter(r=>r.f===f))+'</option>':'')+R.filter(r=>r.f===f).map(r=>'<option value="r:'+r.id+'">'+(F.length>1?'　':'')+xml(r.n)+' · '+sum([r])+'</option>').join('')).join('');s.value=area112}
 dlg.querySelector('#area112').onchange=e=>{area112=e.target.value;elevation=false;solo=false;seen112=sel;draw()};
 dlg.querySelector('#draw112').onclick=async()=>{const d=clone(doc),dk=key+':room112';d.rooms112??=[];let resumed=false;
  /* v113: [완료 · 저장] 전에 닫힌 배치도 이어 그리기 */
  {let w=null;try{w=JSON.parse(lsGet(dk)||'null')}catch(e){quiet(e)}
   if(w?.d?.rooms112?.length&&good({...d,...w.d})){const v=await modal('<h3>그리던 배치도가 있습니다</h3><p>'+fmtT(w.t)+'에 저장하지 않고 닫힌 배치도입니다. 방 '+w.d.rooms112.length+'개가 있습니다.</p>'+((M.draw44?.t||0)>w.t?'<p class="inline-warn">그 뒤에 저장된 도면이 있습니다. 이어 그려서 저장하면 그 도면 대신 이 배치도가 남습니다.</p>':''),[{label:'취소',v:null},{label:'버리고 저장된 도면 열기',v:1,cls:'w'},{label:'이어 그리기',v:2,cls:'p'}]);
    if(!v)return;if(v===2){delete d.room44;Object.assign(d,w.d);resumed=true}else try{localStorage.removeItem(dk)}catch(e){quiet(e)}}
   /* v119: 맞지 않는 초안을 말없이 버렸음 → 알리고, 새로 고치기 전에는 지우지 않음 */
   else if(w?.d?.rooms112?.length&&!await modal('<h3>그리던 배치도를 이어 그릴 수 없습니다</h3><p>'+fmtT(w.t)+'에 저장하지 않고 닫힌 배치도가 지금 서가 구성과 맞지 않습니다. 저장된 도면을 열어 새로 그리면 그리던 배치도는 지워집니다.</p>',[{label:'취소',v:null},{label:'저장된 도면 열기',v:1,cls:'p'}]))return}
  /* 도면을 만든 뒤 등록한 서가도 [구성 적용]을 따로 누르지 않아도 목록에 나오게 */
  if(!d.rows41){const have=new Set(d.objects.filter(israck).flatMap(o=>[o.t,...(o.cols42||[]).flat()]));for(const o of initial().objects)if(israck(o)&&!have.has(o.t)){d.objects.push(o);if(d.rooms112.length)Room112.park(o,d.objects.length)}}
  const reg=new Set(initial().objects.filter(israck).map(o=>o.t));
  Room112.open({doc:d,resumed,gone:o=>israck(o)&&!o.dup44&&!d.rows41&&![o.t,...(o.cols42||[]).flat()].some(t=>reg.has(t)),draft:v=>{try{v?localStorage.setItem(dk,JSON.stringify({t:now(),d:v})):localStorage.removeItem(dk)}catch(e){quiet(e)}},footprint,spec,profile,order:x=>x.objects.filter(israck),done:v=>{edit(()=>{doc=v;sel=doc.objects.length?Math.min(Math.max(sel,0),doc.objects.length-1):-1;area112='';elevation=solo=iso=false;zoom=1});el('drawSave').click();const ok=!dirty;if(!dlg.isConnected)renderDraw44();return ok}})};
 function remember(){history.push(clone(doc));if(history.length>25)history.shift();dirty=true;heal32=false}
 function edit(fn){remember();fn();draw()}
 el('obj').onchange=e=>{sel=+e.target.value;draw()};
 el('title').onchange=e=>edit(()=>doc.title=e.target.value.trim()||'서고 배치도');
 el('text').onchange=e=>{const o=hit(),v=e.target.value.trim()||o?.k;/* v39: 복제 랙을 기존 랙 이름으로 바꿔도 받아 [초안 저장]이 막연히 실패했음 */
  if(israck(o)&&doc.objects.some(z=>z!==o&&israck(z)&&z.t===v)){e.target.value=o.t;return msg(v+' 이름의 서가가 이미 있습니다. 다른 이름을 쓰세요.')}
  edit(()=>hit().t=v)};
 keys.forEach((k,i)=>el('n38'+i).onchange=e=>edit(()=>hit()[k]=mint(e.target.value,i<2?0:1,i<2?lim112()*500:100000)/500));
 el('add').onclick=()=>edit(()=>{
 const k=el('kind').value,[w,h]=({벽:[6,1],통로:[5,1],출입구:[3,1],기둥:[1,1],메모:[4,1],책상:[3,2],화살표:[2,1]})[k];
 const r=scope112().rooms[0],b=r&&Room112.box(r.p);sel=doc.objects.push({k,t:k,x:b?(b.x+b.w/2)/500-w/2:1,y:b?(b.y+b.h/2)/500-h/2:Math.min(200,doc.objects.reduce((m,o)=>Math.max(m,o.y+footprint(o).h),0)+1),w,h})-1
 });
 el('del').onclick=()=>edit(()=>{doc.objects.splice(sel,1);sel=doc.objects.length-1});
 const rot44=()=>{const o=hit();if(!o||elevation||wait112(o))return;edit(()=>{const a=footprint(o),cx=o.x+a.w/2,cy=o.y+a.h/2;[o.w,o.h]=[o.h,o.w];o.dir=((o.dir||0)+1)%4;const b=footprint(o);
  o.x=Math.min(lim112(),Math.max(0,Math.round((cx-b.w/2)*10)/10));o.y=Math.min(lim112(),Math.max(0,Math.round((cy-b.h/2)*10)/10))})};
 const dup44=()=>{const o=hit();if(!o||elevation||wait112(o))return;const used=new Set(doc.objects.map(v=>v.t));let n=1,t;do{t=String(o.t).slice(0,280)+' 복제'+(n>1?' '+n:'');n++}while(used.has(t));
  const a=footprint(o),c=clone(o);delete c.cols42;delete c.links40;c.t=t;if(israck(o))c.dup44=1;
  const right=o.x+a.w+(israck(o)?1.6:.4);if(right+a.w<=lim112()){c.x=Math.round(right*10)/10;c.y=o.y}else{c.x=o.x;c.y=Math.min(lim112(),Math.round((o.y+a.h+1.6)*10)/10)}
  edit(()=>{sel=doc.objects.push(c)-1});msg(t+'를 만들었습니다'+(israck(o)?' · 복제한 서가 묶음은 서가 번호와 연결되지 않은 계획용 랙입니다(삭제 가능).':'')+(over?' 다른 요소와 겹쳐 [반영]이 꺼졌습니다. 옮기세요.':''))/* v39: draw()의 겹침 안내를 덮어써 [반영]이 왜 꺼졌는지 안 보였음 */};
 el('rot').onclick=rot44;el('rotq44').onclick=rot44;el('dup').onclick=dup44;el('dup44').onclick=dup44;
 el('undo').onclick=()=>{ctl42('panel').open=false;doc=history.pop();if(!history.length)notice43='';sel=Math.min(sel,doc.objects.length-1);dirty=true;draw()};
 const ctl42=k=>dlg.querySelector('#'+k+'42');
 ctl42('summary').onclick=()=>{if(!ctl42('panel').open)settings42()};
 function face42(f){face40=f;bay40=1;level40=doc.plan42.rev?1:spec(hit()).levels;solo=iso=false;elevation=true;draw()}
 ctl42('rack').onchange=e=>{sel=+e.target.value;face42(1)};
 ctl42('a').onclick=()=>face42(1);ctl42('b').onclick=()=>face42(2);
  el('reset').onclick=async()=>{if(doc.plan42){if(await ask61('서가 묶음 구성과 번호 연결은 유지하고 랙 좌표만 초기화할까요?',{ok:'좌표 초기화'}))edit(()=>{group39().forEach((o,j)=>{o.x=1+j%6*4;o.y=1+Math.floor(j/6)*32;o.w=2;o.h=3})});return}if(doc.rows41&&!await ask61('줄별 도면을 닫고 기존 간편 배치로 돌아갈까요? 현재 연결은 실행 취소로 복구할 수 있습니다.',{ok:'계속'}))return;edit(()=>{const prev=new Map(doc.objects.filter(israck).map(o=>[o.t,o])),next=initial();
 if(doc.report40)next.report40=doc.report40;
 for(const o of next.objects.filter(israck)){
 const old=prev.get(o.t);if(!old?.links40)continue;
 o.links40=old.links40;if(old.spec)o.spec=old.spec
 }
 doc=next;sel=doc.objects.length?0:-1})};
 el('iso').onclick=()=>{elevation=false;iso=true;draw()};el('flat').onclick=()=>{solo=false;elevation=false;iso=false;draw()};
 el('turn').onclick=()=>{angle=(angle+1)%4;draw()};
 for(const [k,d] of [['minus',-.5],['plus',.5],['fit',0]])el(k).onclick=()=>{zoom=d?Math.max(1,Math.min(12,zoom+d)):1;draw()};
 const view=el('view');
 const barQ=document.createElement('div');barQ.className='qline mapQ';
 barQ.innerHTML='<input id="findQ" type="search" aria-label="도면 서가 검색" placeholder="서가명 또는 번호"><button class="btn s" id="nextQ" type="button">다음 찾기</button><span role="status" id="hitsQ"></span><input type="range" min="100" max="1200" step="25" value="100" aria-label="도면 배율" id="zoomQ"><output id="pctQ">100%</output>';
 view.before(barQ);
 const qget=id=>barQ.querySelector('#'+id+'Q');
 qget('zoom').oninput=e=>{zoom=e.target.value/100;draw()};
 let cursorQ=-1;
 qget('find').oninput=()=>{cursorQ=-1;qget('hits').textContent='';view.querySelector('.foundQ')?.classList.remove('foundQ')};
 qget('find').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();qget('next').click()}};
 qget('next').onclick=()=>{
  const word=clean52(qget('find').value),hits=[];
  doc.objects.forEach((o,i)=>{
   if(!israck(o)||!word)return;
   const ids=[...byCell].filter(([id,k])=>k===o.t).map(a=>a[0]).concat(Object.values(o.links40||{}));
   const id=ids.find(v=>clean52(v).includes(word));
   if(id||clean52(o.t).includes(word))hits.push({i,id})
  });
  if(!hits.length){qget('hits').textContent='일치 없음';return}
  cursorQ=(cursorQ+1)%hits.length;const h=hits[cursorQ];sel=h.i;iso=true;solo=elevation=false;zoom=Math.max(2,zoom);
  face40=bay40=level40=1;
  const link=Object.entries(doc.objects[sel].links40||{}).find(a=>a[1]===h.id);
  if(link)[face40,bay40,level40]=link[0].split('/').map(Number);
  draw();const c=dlg.querySelector('.cell54');if(c&&h.id)c.value=h.id;
  qget('hits').textContent=(cursorQ+1)+' / '+hits.length+' · '+doc.objects[sel].t;
  view.querySelector('.foundQ')?.scrollIntoView({block:'center',inline:'center'})
 };

 const k44=()=>.85*view.firstChild.getBoundingClientRect().width/view.firstChild.viewBox.baseVal.width;
 const fromScreen44=(cx,cy)=>{let du,dv;if(iso){const X=cx/scale,Y=cy/scale,a=X/.866,b=Y/.5;du=(a+b)/2;dv=(b-a)/2}else{du=cx/scale;dv=cy/scale}
  if(!iso||!angle)return [du,dv];return angle===1?[dv,-du]:angle===2?[-du,-dv]:[-dv,du]};
 const toScreen44=(dx,dy)=>{let du=dx,dv=dy;if(iso&&angle)[du,dv]=angle===1?[-dy,dx]:angle===2?[-dx,-dy]:[dy,-dx];return iso?[(du-dv)*.866*scale,(du+dv)*.5*scale]:[du*scale,dv*scale]};
 view.onpointerdown=e=>{
 if(viewLock32())return;  /* v28 보기에서는 랙을 끌어 옮기지 않음. v32 태블릿 가로는 [도면 설정]을 열었을 때만 */
 if(elevation||iso&&solo)return;const slot=e.target.closest('[data-slot40]');if(slot&&!iso)return;const g=e.target.closest('[data-obj]');if(!g||e.button||!e.isPrimary)return;
 const i=+g.dataset.obj,o=doc.objects[i];if(!o)return;
 drag={g,i,slot,touch:e.pointerType==='touch',id:e.pointerId,x:e.clientX,y:e.clientY,bx:o.x,by:o.y,k:k44(),dx:0,dy:0,moved:false}
 };
 view.onpointermove=e=>{const d=drag;if(!d||e.pointerId!==d.id)return;
 const cx=e.clientX-d.x,cy=e.clientY-d.y;if(!d.moved&&Math.hypot(cx,cy)<6)return;if(!d.moved){d.moved=true;try{view.setPointerCapture(d.id)}catch(err){quiet(err)}}
 const [fx,fy]=fromScreen44(cx/d.k,cy/d.k);
 d.dx=Math.min(lim112(),Math.max(0,Math.round(10*(d.bx+fx))/10))-d.bx;d.dy=Math.min(lim112(),Math.max(0,Math.round(10*(d.by+fy))/10))-d.by;
 const [sx,sy]=toScreen44(d.dx,d.dy);d.g.setAttribute('transform','translate('+sx+' '+sy+')');
 if(!d.tip){d.tip=1;msg('끌어서 옮기는 중 · 놓으면 적용됩니다 (실행 취소 가능)')}};
 view.onpointerup=e=>{const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;
 if(d.moved){supp44=true;setTimeout(()=>{supp44=false},400);sel=d.i;if(d.dx||d.dy)edit(()=>{const o=hit();o.x=Math.round((o.x+d.dx)*10)/10;o.y=Math.round((o.y+d.dy)*10)/10});else draw();return}
 if(d.slot){if(d.touch)d.slot.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}sel=d.i;draw()};
 view.addEventListener('touchstart',e=>{if(!viewLock32()&&!elevation&&!(iso&&solo)&&e.touches.length===1&&e.target.closest&&e.target.closest('[data-obj]'))e.preventDefault()},{passive:false});
 view.addEventListener('click',e=>{if(supp44){supp44=false;e.stopImmediatePropagation();e.preventDefault()}},true);
 const nudge44=(ax,ay,mm)=>{const o=hit();if(!o||elevation||wait112(o))return;const st=(mm||+el('step44').value||500)/500;edit(()=>{o.x=Math.min(lim112(),Math.max(0,Math.round((o.x+ax*st)*10)/10));o.y=Math.min(lim112(),Math.max(0,Math.round((o.y+ay*st)*10)/10))})};
 el('nudge44').onclick=e=>{const b=e.target.closest('[data-n44]');if(!b)return;const [ax,ay]=b.dataset.n44.split(',').map(Number);nudge44(ax,ay)};
 view.tabIndex=0;view.setAttribute('aria-label','도면 보기 · 화살표 키로 선택한 대상을 옮깁니다');
 view.onkeydown=e=>{if(viewLock32())return;if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!elevation){if(e.key==='r'||e.key==='R'){e.preventDefault();rot44();return}if(e.key==='d'||e.key==='D'){e.preventDefault();dup44();return}}const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!m||elevation)return;e.preventDefault();nudge44(m[0],m[1],e.shiftKey?1000:0)};
 const room44=()=>{const r=doc.room44;el('rw44').value=r?r.w:'';el('rh44').value=r?r.h:'';
  const n=doc.objects.filter(israck).length,ext=ext44();
  el('roomnote44').textContent=r?'격자 한 칸 1m · 굵은 선이 서고 벽입니다.'+(rout44.length?' 공간 밖 랙 '+rout44.length+'개는 빨간색으로 표시됩니다.':' 모든 서가 묶음이 공간 안에 있습니다.'):'서고 크기를 넣으면 벽과 1m 격자가 그려지고, 공간 밖에 놓인 랙을 알려 줍니다. 랙 '+n+'개가 차지하는 범위: 가로 '+ext[0].toLocaleString()+' × 세로 '+ext[1].toLocaleString()+' mm'};
 const ext44=()=>{let w=0,h=0;for(const o of doc.objects.map(footprint)){w=Math.max(w,o.x+o.w);h=Math.max(h,o.y+o.h)}return [Math.round(w*500),Math.round(h*500)]};
 const setRoom44=()=>{const w=mint(el('rw44').value,0,100000),h=mint(el('rh44').value,0,100000);if(!w&&!h)return;
  if(w<1000||h<1000){msg('서고 가로·세로는 1,000~100,000 mm로 둘 다 넣으세요.');return}edit(()=>{doc.room44={w,h}})};
 el('rw44').onchange=setRoom44;el('rh44').onchange=setRoom44;
 el('fit44').onclick=()=>{const [w,h]=ext44();edit(()=>{doc.room44={w:mint(Math.ceil((w+500)/100)*100,1000,100000),h:mint(Math.ceil((h+500)/100)*100,1000,100000)}})};
 el('clear44').onclick=()=>{if(doc.room44)edit(()=>{delete doc.room44})};
 el('pack44').onclick=()=>{const r=doc.room44;if(!r)return msg('먼저 서고 가로·세로를 넣거나 [서가에 맞춰 공간 크기]를 누르세요.');
  const rs=group39();if(!rs.length)return;const gap=mint($r('gap').value,0,5000);let y=500,n=0;
  for(const o of rs){const sp=spec(o);if(y+sp.depth+500>r.h&&n)break;y+=sp.depth+gap;n++}
  $r('per').value=Math.max(1,n);dlg.querySelector('#layout39').open=true;$r('align').click()};
 view.onpointercancel=()=>{drag=null;draw()};
 el('drawSave').onclick=()=>{if(!good(doc))return msg('랙 구성과 도면을 확인하세요.');const wf=(M===base||!!M&&!!base&&M.sid===base.sid)&&!READONLY&&!LOCK_LOST;/* v57(A3): 작업 파일을 합친 뒤(M이 새 객체) 저장하면 이 기기에만 남던 것 → 같은 조사면 작업 파일에 담음 */let loc=true;
  if(wf){M.draw44={d:clone(doc),t:Math.max(now(),(M.draw44?.t||0)+1),by:M.dev.id};markMeta()}
  try{localStorage.setItem(key,JSON.stringify(doc));try{localStorage.setItem(key+':t',String(wf?M.draw44.t:Math.max(now(),(M.draw44?.t||0)+1)))/* v37: 이 기기 초안 시각이 작업 파일보다 늦게 */}catch{}}catch{loc=false}
  if(!wf&&!loc)return msg('저장 공간을 확인하거나 도면 파일(JSON)을 저장하세요.');dirty=false;notice43='';
  msg(wf?(loc?'도면을 저장했습니다. 작업 파일에도 함께 담깁니다.':'도면을 작업 파일에 담았습니다. 이 기기 사본은 저장 공간이 모자라 남기지 못했습니다.'):'이 기기에 도면 초안을 저장했습니다.')};
 el('apply').onclick=async()=>{
 if(M!==base||LOCK_LOST||busyImport||READONLY||over||lock33)return msg(over?'서가가 겹치거나 서고 밖에 있습니다. 옮긴 뒤 다시 누르세요.':why131());
 /* v39: [복제]로 만든 계획용 랙(dup44)까지 세어 수가 안 맞아 반영이 막혔음 → 계획용 랙은 반영에서 뺌 */
 const plan44=doc.objects.filter(o=>o.k==='서가'&&o.dup44).length;
 const d=mapGet(doc.plan42?group39().filter(o=>!o.dup44).map(o=>[o.t,[]]):rackGroups()),racks=doc.objects.filter(o=>o.k==='서가'&&!o.dup44),by=new Map(racks.map(o=>[o.t,o]));const w112=racks.filter(wait112).length;if(w112)return msg('아직 놓지 않은 서가가 '+w112+'개 있어 반영하지 않았습니다. [치수로 그리기]에서 놓은 뒤 다시 누르세요.');
 if(d.ks.length!==racks.length||d.ks.some(k=>!by.has(k))||racks.some(o=>o.x>200||o.y>200))return msg('서가 이름·수 또는 좌표 범위가 맞지 않습니다. 현재 배치를 불러오세요.');
 const cells=new Set();
 for(const o of racks)for(let x=0;x<o.w;x++)for(let y=0;y<o.h;y++){const k=[Math.round(o.x)+x,Math.round(o.y)+y].join();if(cells.has(k))return msg('간편 배치도 격자로 환산하면 겹칩니다. 정밀 도면은 JSON으로 저장하세요.');cells.add(k)}
 if(doc.plan42&&(dirty||!uxRead(key,null)?.plan42))return msg('먼저 초안 저장 후 적용하세요.');if(!await ask61('기존 배치도에 서가 시작 좌표를 격자로 반올림해 적용할까요? 상세 규격과 시설물은 도면에만 유지됩니다.',{ok:'적용'}))return;
 for(const k of d.ks){const o=by.get(k);d.r[k]=[Math.round(o.x),Math.round(o.y),o.w===3?1:0]}
 mapSave(d);try{await flush();msg(saveErr||STORE_BAD||metaUns?'저장 상태를 확인하세요.':'기존 배치도에 서가 좌표 반영 완료'+(plan44?' · 계획용 랙 '+plan44+'개는 반영하지 않았습니다.':''))}catch{msg('좌표 저장 오류 · 작업 파일을 확인하세요.')}
 };
 const name=()=> '서고도면_'+(name112()?fileSafe112(name112())+'_':'')+(elevation?'정면':solo?'상세':iso?'3D':'평면')+'_'+stamp();
 el('json').onclick=()=>download(new Blob([JSON.stringify({schema:doc.plan42?'shelf-drawing/6':doc.rows41?'shelf-drawing/4':'shelf-drawing/3',survey40:M.sid,doc})],{type:'application/json'}),name()+'.json');
 el('load').onclick=()=>el('file').click();
 {const b=dlg.querySelector('#mine115'),k=key+':t',L=()=>{const d=uxRead(key,null);return d&&M?.draw44?.d&&(+lsGet(k)||0)<(M.draw44.t||0)&&good(d)&&!same(d,M.draw44.d)?d:null};b.hidden=!L();
  b.onclick=async()=>{const d=L();if(!d)return b.hidden=true;if(!await ask61('이 기기에 남은 도면('+(+lsGet(k)>1?fmtT(+lsGet(k)):'시각 모름')+' 저장)을 엽니다.\n[초안 저장]을 눌러야 작업 파일의 도면이 이것으로 바뀝니다.',{ok:'열기'}))return;
   edit(()=>{doc=clone(d);sel=doc.objects.length?0:-1;area112='';solo=iso=elevation=false;zoom=1})}}
 el('file').onchange=async e=>{const file=e.target.files[0];if(!file)return;
 try{if(file.size>6000000)throw Error();const p=JSON.parse(await file.text());if(!['shelf-drawing/1','shelf-drawing/2','shelf-drawing/3','shelf-drawing/4','shelf-drawing/5','shelf-drawing/6'].includes(p.schema)||!good(p.doc))throw Error();
 if(p.survey40!==M.sid&&p.doc.objects.some(o=>israck(o)&&Object.keys(o.links40||{}).length)&&!await ask61('현재 조사와 출처가 다른 도면입니다. 같은 서가번호가 다른 위치를 뜻할 수 있습니다. 칸 연결을 포함해 불러올까요?',{ok:'그래도 불러오기'})){e.target.value='';return}
 edit(()=>{ctl42('panel').open=false;doc=p.doc;sel=doc.objects.length?0:-1;if(doc.plan42){for(const g of doc.plan42.groups)g.levels??=doc.plan42.levels;face40=bay40=1;level40=doc.plan42.rev?1:spec(hit()).levels;elevation=true;iso=solo=false}})}catch{msg('도면 파일이 아니거나 깨졌습니다. [도면 파일(JSON)]로 저장한 파일을 고르세요.')}e.target.value=''};
 const svg=()=>new Blob([art(false)],{type:'image/svg+xml;charset=utf-8'});
 el('svg').onclick=()=>download(svg(),name()+'.svg');
 el('png').onclick=async()=>{
 const url=URL.createObjectURL(svg());
 try{const im=new Image();im.src=url;await im.decode();
 const c=document.createElement('canvas');c.width=2880;c.height=2000;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 const b=await new Promise(r=>c.toBlob(r,'image/png'));if(!b)throw Error();await download(b,name()+'.png')
 }catch{msg('PNG 변환 실패 · SVG로 저장하세요.')}finally{URL.revokeObjectURL(url)}
 };
 el('print').onclick=async()=>{
 let pages=[art(false)];const R=doc.rooms112||[];
 if(R.length>1&&!elevation&&!(iso&&solo)){const F=Room112.floors(R),v=await modal('<h3>어떻게 인쇄할까요?</h3><p>방 '+R.length+'개'+(F.length>1?', '+F.length+'개 층':'')+'가 있습니다.</p>',[{label:'취소',v:null},{label:'지금 보이는 대로 한 장',v:1},...(F.length>1?[{label:'층마다 한 장',v:2}]:[]),{label:'방마다 한 장',v:3,cls:'p'}]);if(!v)return;
  if(v>1){const keep=area112;pages=(v===2?F.map(f=>'f:'+f):R.map(r=>'r:'+r.id)).map(k=>{area112=k;return art(false)});area112=keep;draw()}}
 const frame=document.createElement('iframe');frame.style.cssText='position:fixed;width:1px;height:1px;left:-9999px';dlg.append(frame);
 frame.onload=()=>{const w=frame.contentWindow;w.onafterprint=()=>setTimeout(()=>frame.remove(),200);w.focus();w.print()};
 frame.srcdoc='<!doctype html><meta charset="utf-8"><title>서고 배치도</title><style>@page{size:A4 landscape;margin:8mm}body{margin:0}svg{display:block;width:100%;height:auto;max-height:192mm;break-after:page}svg:last-child{break-after:auto}</style>'+pages.join('')
 };
 async function close(){if(dirty&&!await ask61('저장하지 않은 도면 편집을 닫을까요?',{ok:'저장하지 않고 닫기',danger:1}))return;dlg.close();dlg.remove();if(TAB==='check'&&CKS.view==='map')renderMap()}
 dlg.oncancel=e=>{e.preventDefault();close()};el('exit').onclick=close;
 dlg.onkeydown=e=>{if(dlg.matches(':modal'))e.stopPropagation()};bind39();bind40();bind43();notice43=[lost43?'저장된 도면 초안을 읽지 못해 현재 배치로 새로 시작했습니다(이전 초안은 이 기기에 따로 보관).':'',heal43()].filter(Boolean).join(' ');if(doc.plan42){elevation=true;level40=doc.plan42.rev?1:spec(hit()).levels}else if(doc.rows41){elevation=true;level40=doc.rows41.rev?1:doc.rows41.levels}draw()
}

function mapAuto(ks){const r={},per=Math.max(6,Math.ceil(Math.sqrt(ks.length*3.2)));ks.forEach((k,i)=>{const c=i%per;r[k]=[c*2+Math.ceil(c/2),Math.floor(i/per)*4,0]});return r}
function mapGet(groups=rackGroups()){const ks=groups.map(g=>g[0]);const s=M.map&&M.map.r||{};const r={};let maxY=0;
  if(!M.map)return {r:mapAuto(ks),m:[],auto:true,ks};
  for(const k of ks){const v=s[k];if(Array.isArray(v)){r[k]=[mint(v[0],0,200),mint(v[1],0,200),v[2]?1:0];maxY=Math.max(maxY,r[k][1]+3)}}
  let i=0;for(const k of ks)if(!r[k]){r[k]=[i%16*2,maxY+1+Math.floor(i/16)*4,0];i++}
  return {r,m:(Array.isArray(M.map.m)?M.map.m:[]).filter(x=>x&&typeof x==='object').slice(0,60).map(x=>({i:String(x.i),x:mint(x.x,0,200),y:mint(x.y,0,200),t:String(x.t||'').slice(0,14)})),auto:false,ks}}
function mapSave(D){saveCoordinates({...D,r:{...M.map?.r,...D.r}});markMeta()}
function mapStat(groups){return hlp('ms'+JSON.stringify(groups.map(([k,a])=>[k,a.map(v=>[v.s.id,v.grid42])])),()=>{const R=new Map();const at=new Map();for(const [k,a] of groups){const o={n:0,d:0,bad:0,old:0,spot:0,ext:0,cells:a};R.set(k,o);for(const c of a)at.set(c.s.id,o)}
  const X=ledIndex();for(const x of X.L){const o=at.get(x.shelf);if(o){o.n++;if(x.chk)o.d++;if(x.chk==='없음'||x.chk==='위치다름')o.bad++;const e=expiry(x);if(typeof e==='number'&&e<THIS_YEAR)o.old++}
    if(!x.shelf&&!x.chk){const c=placeFor(x)[0];const q=at.get(x.spot||(c&&plGrade(c.w)==='강함'&&plOk(c.w)?c.s:''))/* v39: 서가 화면(herePan)과 같게 적중률(plOk)도 봄 */;if(q)q.spot++}}
  for(const [s,a] of X.ext){const o=at.get(s);if(o)o.ext+=a.length}return R})}
function mapCell(k,o,mx){if(MAPS.md==='prog'){const p=o.n?o.d/o.n:0;return {lv:!o.n?'none':p>=1?'done':p?'l'+Math.min(3,Math.ceil(p*3)):'l0',t:!o.n?'-':p>=1?'✓':p?`${Math.max(1,Math.floor(p*100))}%`:'0%',a:`점검 ${o.d}/${o.n}철`}}
  const v=o[MAPS.md],lab=MMD.find(m=>m[0]===MAPS.md)[1];return {lv:v?'w'+Math.min(3,Math.ceil(v/mx*3)):'l0',t:v?String(v):'',a:`${lab} ${v}철`}}
const mapWH=h=>h?[3,2]:[2,3];
function renderMap(){const box=$('#ckBody');const groups=layouts42(),D=mapGet(groups),S=mapStat(groups),ed=MAPS.ed;
  if(!D.ks.length){box.innerHTML=ckNav()+`<div class="pan">${emptyArt('아직 서가가 없습니다','대장을 불러오면 서가가 생깁니다.')}</div>`;ckNavWire(box);return}
  const keep=$('#ckBody .mpwrap');const sx0=keep?keep.scrollLeft:0,sy0=keep?keep.scrollTop:0;
  if(MAPS.open&&!S.has(MAPS.open))MAPS.open='';let W=10,H=6;const hit=new Map();const rect=k=>{const [x,y,h]=D.r[k],[w,hh]=mapWH(h);return [x,y,w,hh]};
  for(const k of D.ks){const [x,y,w,h]=rect(k);W=Math.max(W,x+w);H=Math.max(H,y+h);for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++){const q=i+','+j;hit.set(q,[...(hit.get(q)||[]),k])}}
  for(const m of D.m){W=Math.max(W,m.x+4);H=Math.max(H,m.y+1)}const ov=new Set([...hit.values()].filter(a=>a.length>1).flat());if(ed){W+=6;H+=4}
  const mx=MAPS.md==='prog'?1:Math.max(1,...[...S.values()].map(z=>z[MAPS.md]));const sel=MAPS.sel,sm=D.m.find(m=>'m'+m.i===sel);
  const det=()=>{const o=S.get(MAPS.open);return `<div class="mpd" id="mpD"><div class="row"><h3 style="margin:0">서가 ${esc(MAPS.open)}</h3><span class="sm">점검 ${o.d}/${o.n} · 없음·위치다름 ${o.bad} · 대장외 ${o.ext} · 보존기간 경과 ${o.old}${o.spot?` · 찾아볼 철 ${o.spot}`:''}</span></div><div class="cells" style="margin-top:8px">${o.cells.map(({s,cl})=>ledCell(s,cl)).join('')}</div><p class="xs mut" style="margin:6px 0 0">칸을 누르면 그 칸을 점검합니다.</p></div>`};
  box.innerHTML=ckNav()+`<div class="pan"><div class="row"><h2 style="margin:0">서고 배치도</h2><button class="btn" id="floorEdit38">도면 · 3D</button><button type="button" class="btn${ed?' p':''}" id="mpEd" style="margin-left:auto">${ed?'배치 마치기':'배치 고치기'}</button></div>
    ${D.auto&&!ed?'<p class="sm note" style="margin-top:8px">아직 실제 모양이 아닙니다. 서가 번호 순서로 늘어놓았습니다. [배치 고치기]에서 서고와 같은 모양으로 옮기세요.</p>':''}
    ${ed?`<div class="mptool"><p class="sm">서가를 끌어서 옮기세요. 키보드는 고른 뒤 화살표로 옮기고 <kbd>R</kbd>로 돌립니다.${ov.size?` <b class="warnmsg">겹친 서가: ${esc([...ov].sort(ncmp).slice(0,8).join(', '))}</b>`:''}</p>
      <div class="row"><button type="button" class="btn s" id="mpRot" ${sel&&!sm?'':'disabled'}>고른 서가 돌리기</button><button type="button" class="btn s" id="mpDel" ${sm?'':'disabled'}>고른 표시 지우기</button>
       <span class="mpg"><input id="mpTx" placeholder="출입문, 책상…" aria-label="표시할 이름" maxlength="14"><button type="button" class="btn s" id="mpAdd">표시 넣기</button></span>
       <span class="mpg"><input id="mpRg" placeholder="서가 01~08" aria-label="한꺼번에 놓을 서가"><button type="button" class="btn s" data-ln="x">가로로 줄 세우기</button><button type="button" class="btn s" data-ln="y">세로로 줄 세우기</button></span>
       <button type="button" class="btn s" id="mpRe">번호 순서로 다시 놓기</button></div></div>`:
     `<div class="grp chips" role="group" aria-label="색으로 볼 것" style="margin-top:10px">${MMD.map(([k,l])=>`<button type="button" class="chip sm" data-md="${k}" aria-pressed="${MAPS.md===k}">${l}</button>`).join('')}</div>
      <p class="xs mut" style="margin:8px 0 0">${MAPS.md==='prog'?'숫자는 점검한 비율, ✓는 다 본 서가입니다.':'숫자는 철 수입니다. 색이 진할수록 많습니다.'} 서가를 누르면 칸이 나옵니다.</p>`}
    <div class="mpwrap"><div class="mp${ed?' ed':''}" style="width:${W*MU}px;height:${H*MU}px">${D.ks.map(k=>{const [x,y,w,h]=rect(k),o=S.get(k),c=mapCell(k,o,mx);return `<button type="button" class="mr ${c.lv}${ov.has(k)&&ed?' ov':''}" data-mr="${esc(k)}" aria-pressed="${ed?sel===k:MAPS.open===k}" aria-label="서가 ${esc(k)}, ${c.a}" title="서가 ${esc(k)} · ${c.a}" style="left:${x*MU}px;top:${y*MU}px;width:${w*MU-3}px;height:${h*MU-3}px"><b>${esc(k)}</b><small>${ed?'':c.t}</small></button>`}).join('')}
      ${D.m.map(m=>`<${ed?'button type="button"':'span'} class="mm" data-mm="${esc(m.i)}" ${ed?`aria-pressed="${sel==='m'+m.i}"`:''} style="left:${m.x*MU}px;top:${m.y*MU}px">${esc(m.t)}</${ed?'button':'span'}>`).join('')}</div></div>
    ${MAPS.open&&!ed?det():''}</div>`;
  ckNavWire(box);const wr=$('#ckBody .mpwrap');wr.scrollLeft=sx0;wr.scrollTop=sy0;
  const foc=(k,m)=>$(m?`#ckBody [data-mm="${CSS.escape(m.i)}"]`:`#ckBody [data-mr="${CSS.escape(k)}"]`)?.focus({preventScroll:true});
  grid42($('#mpD .cells',box),S.get(MAPS.open)?.cells,$$('#mpD [data-ck]',box));$('#floorEdit38',box).onclick=studio38;$('#mpEd').onclick=()=>{MAPS.ed=!ed;MAPS.sel='';MAPS.open='';renderMap();$('#mpEd').focus()};
  $$('[data-md]',box).forEach(b=>b.onclick=()=>{MAPS.md=b.dataset.md;renderMap();$(`#ckBody [data-md="${MAPS.md}"]`).focus()});
  $$('[data-ck]',box).forEach(b=>b.onclick=()=>ckOpen(b.dataset.ck));
  if(!ed){$$('[data-mr]',box).forEach(b=>b.onclick=()=>{const k=b.dataset.mr;MAPS.open=MAPS.open===k?'':k;renderMap();foc(k);$('#mpD')?.scrollIntoView({block:'nearest'})});return}
  const pos=(k,m)=>m?[m.x,m.y]:[D.r[k][0],D.r[k][1]],put=(k,m,x,y)=>{x=mint(x,0,200);y=mint(y,0,200);if(m){m.x=x;m.y=y}else{D.r[k][0]=x;D.r[k][1]=y}};
  const drag=(el,k,m)=>{const id=m?'m'+m.i:k;const pick=()=>{MAPS.sel=id;renderMap();foc(k,m)};
    el.onpointerdown=e=>{if(e.button)return;const sx=e.clientX,sy=e.clientY,[x0,y0]=pos(k,m);let mv=false;el.setPointerCapture(e.pointerId);
      el.onpointermove=q=>{const dx=Math.round((q.clientX-sx)/MU),dy=Math.round((q.clientY-sy)/MU);if(dx||dy)mv=true;put(k,m,x0+dx,y0+dy);const [x,y]=pos(k,m);el.style.left=x*MU+'px';el.style.top=y*MU+'px'};
      el.onpointerup=()=>{el.onpointermove=el.onpointerup=el.onpointercancel=null;if(mv)mapSave(D);pick()};
      el.onpointercancel=()=>{el.onpointermove=el.onpointerup=el.onpointercancel=null;put(k,m,x0,y0);renderMap()}};
    el.onclick=e=>{if(e.detail===0)pick()};
    el.onkeydown=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(d){const [x,y]=pos(k,m);put(k,m,x+d[0],y+d[1])}else if(!m&&(e.code==='KeyR'))D.r[k][2]=D.r[k][2]?0:1;else if(e.key==='Delete'&&m){D.m=D.m.filter(z=>z!==m);MAPS.sel='';mapSave(D);renderMap();return}else return;
      e.preventDefault();mapSave(D);pick()}};
  $$('[data-mr]',box).forEach(b=>drag(b,b.dataset.mr));$$('[data-mm]',box).forEach(b=>drag(b,null,D.m.find(m=>m.i===b.dataset.mm)));
  $('#mpRot').onclick=()=>{if(D.r[sel]){D.r[sel][2]=D.r[sel][2]?0:1;mapSave(D);renderMap();$('#mpRot').focus()}};
  $('#mpDel').onclick=()=>{D.m=D.m.filter(m=>'m'+m.i!==sel);MAPS.sel='';mapSave(D);renderMap()};
  const add=()=>{const t=$('#mpTx').value.trim();if(!t){$('#mpTx').focus();return toast('표시할 이름을 적으세요 (예: 출입문)','n')}if(D.m.length>=60)return toast('배치도 표시는 60개까지입니다. 안 쓰는 표시를 지운 뒤 넣으세요','w');/* v37: 61번째부터 말없이 사라지던 문제 */const i='m'+now().toString(36)+Math.random().toString(36).slice(2,6);const y=Math.max(...D.ks.map(k=>{const r=rect(k);return r[1]+r[3]}),...D.m.map(m=>m.y+1),0)+1;D.m.push({i,x:0,y:Math.min(200,y),t});MAPS.sel='m'+i;mapSave(D);renderMap();foc('',{i});$(`#ckBody [data-mm="${CSS.escape(i)}"]`)?.scrollIntoView({block:'nearest',inline:'nearest'});toast(`‘${t}’ 표시를 맨 아래에 넣었습니다. 끌어서 옮기세요`)};
  $('#mpAdd').onclick=add;$('#mpTx').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();add()}};
  $$('[data-ln]',box).forEach(b=>b.onclick=()=>{const m=/^\s*(?:서가\s*)?(\S+?)\s*[~\-–]\s*(\S+)\s*$/.exec($('#mpRg').value);const one=k=>D.ks.find(z=>z===k||z==='랙 '+num42(+k))||D.ks.find(z=>/^\d+$/.test(z)&&/^\d+$/.test(k)&&+z===+k);const a=m?D.ks.indexOf(one(m[1])):-1,z=m?D.ks.indexOf(one(m[2])):-1;
    if(a<0||z<a){$('#mpRg').focus();return toast('서가 번호를 확인하세요 (예: 01~08)','w')}
    const G=D.ks.slice(a,z+1),[x0,y0,h]=D.r[G[0]],[w,hh]=mapWH(h),ax=b.dataset.ln==='x';if((ax?x0+G.length*w:y0+G.length*hh)>200)return toast('배치도 밖으로 나갑니다. 나누어 놓으세요','w');
    G.forEach((k,i)=>{D.r[k]=ax?[x0+i*w,y0,h]:[x0,y0+i*hh,h]});mapSave(D);renderMap();toast(`서가 ${G.length}개를 ${G[0]} 자리부터 줄 세웠습니다`)});
  $('#mpRe').onclick=async()=>{const v=await modal('<h3>번호 순서로 다시 놓을까요?</h3><p class="sm">지금까지 옮긴 서가 위치가 모두 바뀝니다. 출입문 같은 표시는 그대로 둡니다.</p>',[{label:'취소',v:null,cls:'p'},{label:'다시 놓기',v:1}]);if(!v)return;D.r=mapAuto(D.ks);mapSave(D);renderMap()}}

