// v134 점검: 바뀐 것만 다시 보는 checks()가 전체를 처음부터 보는 옛 점검(v133의 것. 상자 섞임·기준표와 다름의 뜻은 v134와, 부서별 기준·통합한 부서·대장 철을 담은 상자의 뜻은 v137과 같게)과 늘 같은지.
// 까다로운 자료로 철을 무작위로 바꾸고 지우고 되살리고 번호·상자·서가·기준표·무시한 중복을 바꾸며 매번 비교
const run=require('./base.js');const SEED=+(process.env.SEED||0),N=+(process.env.N||700);
const OLD=String.raw`function oldChecks(){
  const L=live(), flags=new Map(), add=(id,f)=>{let a=flags.get(id);if(!a)flags.set(id,a=[]);if(!a.includes(f))a.push(f)};
  const dep=v=>nmResolve('dept',String(v||'').trim());
  /* v137: 같은 부서 줄 → 통합한 이름이 같은 줄 → 부서 없는 줄 → 값이 하나뿐인 같은 이름 */
  const rets=(n,d0)=>{const a=M.codes.tasks.filter(t=>t.name===n&&t.ret),d=dep(d0);for(const f of [t=>t.dept&&t.dept===d,t=>t.dept&&dep(t.dept)===d,t=>!t.dept]){const b=a.filter(f);if(b.length)return b.map(t=>t.ret)}return a.length&&new Set(a.map(t=>t.ret)).size===1?[a[0].ret]:null};
  const dupG=new Map(), volG=new Map(), volI=new Map(), boxG=new Map();
  for(const it of L){
    {const tt=String(it.title||'').trim();if(!tt||/[?？]/.test(tt)||!it.y2&&!it.y1)add(it.id,'need')}
    if(!yOk(it.y1)||!yOk(it.y2)||(yNum(it.y1)&&yNum(it.y2)&&it.y1>it.y2)||!it.ok&&[it.y1,it.y2].some(y=>yNum(y)&&+y<YOLD))add(it.id,'year'); /* v41: 1900년 이전은 확정 전까지 '연도 이상'으로(1998→1098·1898 오타가 하한 1000에 걸리지 않던 문제). 옛 문서는 확정하면 빠짐 */
    if(tyOff(tYear(it.title),it.y1,it.y2,1))add(it.id,'tyear');
    if(!it.ret||it.ret==='모름')add(it.id,'ret');
    if(pii20(it.title+' '+(it.note||'')))add(it.id,'pii');
    {const tr=it.task&&(rets(nmResolve('task',it.task),it.dept)||rets(it.task,it.dept));if(it.ret&&it.ret!=='모름'&&tr&&!tr.includes(it.ret))add(it.id,'retdiff')} /* v41: 빈 보존기간은 '미정'에만(두 번 세던 문제) */
    if(it.box==null||it.box==='')add(it.id,'nobox');
    if(!it.ok){add(it.id,'unok');if(!isLed(it))add(it.id,it.rv==='back'?'rvback':'rvq')}
    if(okChanged(it))add(it.id,'okchg');
    const nt=normT(it.title);
    if(nt){const k=nt+'|'+(it.y2||it.y1||'')+'|'+normT(dep(it.dept));
      if(!it.vol){let g=dupG.get(k);if(!g)dupG.set(k,it);else if(Array.isArray(g))g.push(it);else dupG.set(k,[g,it])}
      else{let g=volI.get(k);if(!g)volI.set(k,g=[]);g.push(it)}
      const pv=parseVol(it.vol);if(pv){let g=volG.get(k);if(!g)volG.set(k,g=[]);g.push(pv)}}
    if(it.box!=null&&it.box!==''){let g=boxG.get(String(it.box));if(!g)boxG.set(String(it.box),g=[]);g.push(it)}
  }
  const dupGroups=[],dupWeak=[],SR48=new Map();let byS=null;/* v128: 중복이 있는 서가마다 전체 철을 다시 훑어, 5만 철에서 한 철 저장에 0.4초가 더 걸렸음 → 서가별로 한 번만 나눔 */
  const shRank48=sv=>{let m=SR48.get(sv);if(!m){if(!byS){byS=new Map();for(const x of L){const a=byS.get(x.shelf);a?a.push(x):byS.set(x.shelf,[x])}}m=new Map();(byS.get(sv)||[]).sort((a,b)=>a.pos-b.pos).forEach((x,i)=>m.set(x.id,i));SR48.set(sv,m)}return m};
  /* v48 G-7: 묶는 열쇠는 제목·종료연도·부서라 시작연도가 다른 철(해마다 이어 만든 철)도 묶여 거짓 후보가 많았음 → 시작연도가 둘 이상이면 '약한 후보'(dupw)로 따로 두고 접음.
     확실한 묶음부터 보이게: 같은 서가 +2, 같은 서가에서 연이은 자리 +2, 입력 간격 10분 안 +1 */
  for(const [k,g] of dupG){if(!Array.isArray(g)||g.length<2)continue;const gk=g.map(x=>x.id).sort().join(',');if(M.dupIgnore[gk])continue;
    const y1s=new Set(g.map(x=>x.y1).filter(v=>v!=null&&v!==''));
    if(y1s.size>1){dupWeak.push({k,items:g,gk,weak:true,ys:[...y1s].sort()});g.forEach(x=>add(x.id,'dupw'));continue}
    const sh=new Set(g.map(x=>x.shelf)),ats=g.map(x=>+x.at||0);let adj=false;
    if(sh.size===1){const rk=shRank48(g[0].shelf),rs=g.map(x=>rk.get(x.id)).filter(v=>v!=null);adj=rs.length===g.length&&Math.max(...rs)-Math.min(...rs)===g.length-1}/* pos는 넣은 시각 값이라 같은 서가 안 순번으로 비교 */
    const sc=(sh.size===1?2:0)+(adj?2:0)+(Math.max(...ats)-Math.min(...ats)<=6e5?1:0);
    dupGroups.push({k,items:g,gk,sc});g.forEach(x=>add(x.id,'dup'))}
  dupGroups.sort((a,b)=>b.sc-a.sc);
  for(const [k,g] of volG){const n=g.reduce((a,v)=>Math.max(a,v.n),0);const have=new Set(g.map(v=>v.k));let gap=false;gap=!Number.isSafeInteger(n)||n<1||have.size!==n||g.some(v=>v.n!==n||v.k<1||v.k>n)||g.length!==have.size;
    if(gap)for(const it of volI.get(k)||[])add(it.id,'volgap')}
  const boxMix=new Map(), boxDev=new Map();
  for(const [b,g] of boxG){const ys=new Set(g.map(x=>x.y2||x.y1||'')),rs=new Set(g.map(x=>x.ret==='모름'?'':x.ret||'')),ts=new Set(g.map(x=>nmResolve('task',x.task)));
    if(ys.size>1||rs.size>1||ts.size>1){boxMix.set(b,{ys:[...ys],rs:[...rs],ts:[...ts]});g.forEach(x=>add(x.id,'boxmix'))}
    {const lc=(M.boxes[b]&&M.boxes[b].loc)||bxMode(g.concat(L.filter(x=>isLed(x)&&x.pack!=null&&String(x.pack)===b)).sort((p,q)=>L.indexOf(p)-L.indexOf(q)));if(lc)for(const x of g)if(!isLed(x)&&x.shelf!==lc)add(x.id,'boxloc')}
    const ds=new Set(g.map(x=>x.dev));if(ds.size>1)boxDev.set(b,[...ds])}
  return {flags,dupGroups,dupWeak,dupAll:dupGroups.concat(dupWeak),boxMix,boxDev,boxG}}`;
/* 옛 점검이 쓰는 작은 함수·값은 프로그램 파일에 적힌 줄을 그대로 가져옴 (화면 쪽에서는 이름으로 부를 수 없음) */
const HTML=require('fs').readFileSync(process.argv[2],'utf8').split('\n');
const DEF=['NT7','normT0','normT','parseVol','tYear','tyOff','YMIN','yOk','yNum','isLed','WATCH','okChanged'].map(n=>{const l=HTML.find(x=>x.startsWith('const '+n+'='));if(!l)console.log('Error: 정의를 못 찾음 '+n);return (l||'').replace(/^const /,'var ')}).join('\n')+'\nvar THIS_YEAR=new Date().getFullYear();var live=()=>[...__slr.I.values()].filter(x=>!x.del);';
run(process.argv[2],1,async({pg,S,errs})=>{let bad=0;
 for(const seed of SEED?[SEED]:[1,2,3]){const r=await S(async([OLD,seed,N])=>{window.oldChecks=new Function(OLD+'\n;return oldChecks')();const normT=window.oldNorm=new Function(OLD+'\n;return normT')();const s=__slr;let q=seed*7919;const R=n=>{q=(Math.imul(q,1103515245)+12345)&0x7fffffff;return Math.floor(q/0x80000000*n)}/* 아래 자리만 쓰면 홀짝이 번갈아 나와 어떤 동작은 한 번도 안 눌렸음 */,P=a=>a[R(a.length)];
  const T=['예산 서류','예산서류','학적부 2010','2010~2012 인사','회의록?','','제목 (1)','Ａ급 공사','991231-1234567 명단'],D=['총무과','인사과',''],K=['예산','인사',''],Y=[2009,2010,2010,2011,null,'미상',1850],V=['','','','1/2','2/2','1/3','상권'],SH=['A-01','A-02','B-01','B-01',''],B=[null,'',1,1,2,'3-1'],RT=['5','10','모름','','영구'];
  const mk=(id,i)=>{const x=blankItem(id);Object.assign(x,{at:1.7e12+R(60)*6e4,by:'김',dev:P(['d1','d1','d2','LEDGER']),n:i,pos:R(200),title:P(T),y1:P(Y),y2:P(Y),dept:P(D),task:P(K),vol:P(V),shelf:P(SH),box:P(B),ret:P(RT),ok:R(4)===0,rv:R(6)?'':'back'});if(x.dev==='LEDGER'){x.lsn=i;x.lr=[];x.pack=P([null,null,1,2])}return x};
  const A=[];for(let i=1;i<=60;i++)A.push(mk('A-'+String(i).padStart(4,'0'),i));const m=JSON.parse(JSON.stringify(s.M));m.boxes={};m.dupIgnore={};m.codes.tasks=[{name:'예산',dept:'총무과',ret:'5'},{name:'예산',dept:'인사과',ret:'10'},{name:'인사',dept:'',ret:'영구'}];await replaceAll(m,A);
  const J=c=>JSON.stringify({f:[...c.flags].filter(e=>e[1].length).sort((a,b)=>a[0]<b[0]?-1:1),g:c.dupGroups.map(g=>[g.k,g.gk,g.sc,g.items.map(x=>x.id),g.items.every(x=>s.I.get(x.id)===x)]),w:c.dupWeak.map(g=>[g.k,g.gk,g.weak,g.ys,g.items.map(x=>x.id)]),a:c.dupAll.length,m:[...c.boxMix].sort(),d:[...c.boxDev].sort()});
  const list=()=>{const f=(nt,y)=>[...s.I.values()].find(x=>!x.del&&!x.vol&&normT(x.title)===nt&&String(x.y2||x.y1||'')===String(y||''))?.id;for(let i=0;i<4;i++){const x=P([...s.I.values()]);const y=x.y2||x.y1,a=sameTitle(normT(x.title),y)?.id,b=f(normT(x.title),y);if(a!==b)return '같은 제목 '+a+' ≠ '+b}
   for(const sh of SH){const a=ckItems(4,sh).map(x=>x.id).join(),b=[...s.I.values()].filter(x=>!x.del&&(x.shelf??'')===sh).map(x=>x.id).join();if(a!==b)return '서가 '+sh+' 목록'}return ''};
  let no=60,steps=0;const did=[],kinds=new Set();
  for(let k=0;k<N;k++){const L=[...s.I.values()],x=P(L),o=R(21);let w='';
   if(o<11){const f=P(['title','y1','y2','dept','task','vol','shelf','box','ret','note']);const v={title:T,y1:Y,y2:Y,dept:D,task:K,vol:V,shelf:SH,box:B,ret:RT,note:['','010-1234-5678']}[f];setF(x,f,P(v),Date.now()+k);markItem(x.id);w=x.id+' '+f}
   else if(o<13){setF(x,'del',!x.del,Date.now()+k);markItem(x.id);w=x.id+' 지움/되살림'}
   else if(o<15){const id='A-'+String(++no).padStart(4,'0');s.I.set(id,mk(id,no));markItem(id);w='새 철'}
   else if(o===15){x.ok=!x.ok;x.ft.ok=Date.now()+k;x.pos=R(200);markItem(x.id);w=x.id+' 확정'}
   else if(o===16){const c=JSON.parse(JSON.stringify(x));c.title=P(T);s.I.set(x.id,c);markItem(x.id);w=x.id+' 통째로 바꿈'}
   else if(o===17){const g=P(checks().dupGroups.concat([null]));if(g){if(R(2))s.M.dupIgnore[g.gk]=1;else for(const z in s.M.dupIgnore)delete s.M.dupIgnore[z];markMeta();markItem(x.id)}w='중복 무시'}
   else if(o===18){s.M.boxes[P(['1','2'])]={loc:P(['A-01','',undefined])};markMeta();markItem(x.id);w='상자 자리'}
   else if(o===19){const y=P(L.filter(x=>x.dev==='LEDGER'));setF(y,'pack',P([null,1,2]),Date.now()+k);markItem(y.id);w=y.id+' 대장 철 상자'}
   else{if(R(2))s.M.codes.tasks[R(3)].ret=P(['5','10','']);else s.M.alias={dept:R(2)?{'인사과':{to:'총무과',t:1}}:{},task:R(2)?{'인사':{to:'예산',t:1}}:{}};markMeta();markItem(x.id);w='기준표·이름 통합'}
   did.push(w);kinds.add(w.replace(/^A-\d+ /,''));if(R(3)===0)continue;/* 여러 번 바꾼 뒤 한 번에 점검하는 때도 */
   steps++;const a=J(checks()),b=J(oldChecks());if(a!==b){let i=0;while(a[i]===b[i])i++;return {k,did:did.slice(-4),a:a.slice(Math.max(0,i-80),i+120),b:b.slice(Math.max(0,i-80),i+120)}}
   const l=list();if(l)return {k,did:did.slice(-4),l}}
  return {steps,n:s.I.size,kinds:kinds.size}},[DEF+'\n'+OLD.replace('function oldChecks(){','function oldChecks(){const M=__slr.M,I=__slr.I;'),seed,N]);
  if(r.steps){console.log('씨앗',seed,'비교',r.steps+'번 모두 같음 · 철',r.n,'· 동작',r.kinds+'가지');if(r.kinds<18){bad++;console.log('Error: 안 해 본 동작이 있음')}}else{bad++;console.log('Error: 씨앗',seed,JSON.stringify(r))}}
 /* 속도: 2만 철에서 한 철 바꾼 뒤 점검이 처음부터 점검보다 훨씬 빨라야 함 */
 const t=await S(async()=>{const s=__slr,A=[];for(let i=1;i<=20000;i++){const x=blankItem('B-'+String(i).padStart(5,'0'));Object.assign(x,{at:1.7e12+i*1e6,by:'김',dev:'d1',title:'대장 '+i%9000,shelf:'S-'+i%1000,y1:2010,y2:2010,ret:'5',dept:'가',pos:i,box:i%2000+1});A.push(x)}const T=async(f,n)=>{const g=[];for(let i=0;i<n;i++){await f(i);const a=performance.now();checks();g.push(performance.now()-a)}return g.sort((a,b)=>a-b)[n>>1]};const all=await T(()=>replaceAll(JSON.parse(JSON.stringify(s.M)),A),4),one=await T(i=>markItem('B-0000'+(i+1)),9);return [all,one].map(x=>+x.toFixed(1))});
 console.log('처음부터 '+t[0]+'ms · 한 철 바꾼 뒤 '+t[1]+'ms');if(t[1]>t[0]/3)console.log('Error: 한 철만 바꿔도 전체를 다시 봄');
 if(errs.length)console.log('Error: 화면 오류 '+errs[0]);if(!bad)console.log('모두 맞음')});
