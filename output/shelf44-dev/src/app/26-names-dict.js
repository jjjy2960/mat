/* ---------------- 부서명·단위과제 사전 (이름 정리) ----------------
   같은 부서·단위과제가 ‘총무과 / 총무 과 / 총무팀’처럼 섞여 입력되는 것을 막고 정리함.
   M.alias={dept:{이름:{to,t}},task:{...}}  to가 다른 이름이면 ‘이 이름은 to로 씀’, to가 자기 자신이면 ‘다른 이름이 아님(그대로 둠)’.
   목록 철(listItems)만 다룸: 대장 철의 부서·단위과제는 대장 원래 값이라 건드리지 않음. */
const NM_F={dept:'생산부서',task:'단위과제'};
const nmKey=s=>String(s??'').toLowerCase().replace(/[\s·・.,\-_/()（）[\]{}<>「」『』'"]/g,'');
const NM_END=/(과|팀|계|실|부|처|국|단|소|원|담당|담당관)$/;
function nmLev1(a,b){/* 글자 하나 차이(바뀜·빠짐·더함)인지 */
  if(a===b)return true;const la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;
  let i=0;while(i<la&&i<lb&&a[i]===b[i])i++;
  if(la===lb)return a.slice(i+1)===b.slice(i+1);
  return la>lb?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)}
function nmSimilar(a,b){const x=nmKey(a),y=nmKey(b);if(!x||!y||a===b)return false;if(x===y)return true;
  const sx=x.replace(NM_END,''),sy=y.replace(NM_END,'');
  if(sx.length>=2&&sx===sy)return true;
  return Math.min(x.length,y.length)>=5&&nmLev1(x,y)}/* 오타(글자 하나)는 긴 이름만: ‘교무과/총무과’처럼 짧은 이름의 한 글자는 다른 부서 */
const nmA=f=>{M.alias=M.alias||{dept:{},task:{}};M.alias[f]=M.alias[f]||{};return M.alias[f]};
/* 사전을 따라간 표준 이름 (사슬은 5번까지) */
function nmResolve(f,v){let s=String(v??'').trim();if(!s||!M)return s;const A=nmA(f);if(!A[s])return s;/* v134: 거의 모든 철이 여기서 끝남(10만 철 정렬이 느렸음) */
  const seen=new Set([s]);for(let i=0;i<5;i++){const a=A[s];if(!a||!a.to||a.to===s||seen.has(a.to))break;s=a.to;seen.add(s)}return s}  /* v38: 고리(A→B→A)면 멈춤 */
function nmDict(f){/* 기준표 이름 */return f==='dept'?new Set(M.codes.depts||[]):new Set((M.codes.tasks||[]).map(t=>t.name).filter(Boolean))}
function nmCounts(f){const m=new Map();for(const it of listItems()){const v=String(it[f]||'').trim();if(v)m.set(v,(m.get(v)||0)+1)}return m}
let NMC=null,NMCv=-1,NMCa='';const NMG32={};
function nmGroups(f){
  const C=nmCounts(f),D=nmDict(f),A=nmA(f);
  const names=[...new Set([...C.keys(),...D])],nu=Math.min(C.size,6000);
  /* v32: 비슷한 이름 묶기(이중 반복)는 이름 목록만으로 정해짐 → 목록이 같으면 다시 계산하지 않음.
     전에는 철 하나를 저장할 때마다(ver 바뀜) 기준표 5천 건에서 약 1.8초가 걸렸음 */
  const key=nu+'\u0001'+names.join('\u0001');let G;
  if(NMG32[f]&&NMG32[f].key===key)G=new Map(NMG32[f].groups.map((g,i)=>[i,g.slice()]));
  else{const par=names.map((_,i)=>i);const fd=i=>par[i]===i?i:(par[i]=fd(par[i]));
  for(let i=0;i<nu;i++)for(let j=i+1;j<names.length;j++)if(nmSimilar(names[i],names[j]))par[fd(i)]=fd(j);
  G=new Map();names.forEach((n,i)=>{const r=fd(i);if(!G.has(r))G.set(r,[]);G.get(r).push(n)});
  NMG32[f]={key,groups:[...G.values()].map(g=>g.slice())}}
  const out=[];
  for(const g of G.values()){if(g.length<2)continue;
    const used=g.filter(n=>C.get(n));if(!used.length)continue;
    /* 모두 ‘그대로 둠’이거나, 쓰인 이름이 하나뿐이고 그것이 기준표 이름이면 정리할 것이 없음 */
    /* ‘다른 이름으로 둠’이 아닌 쓰인 이름이 하나뿐이고, 그것이 기준표 이름이거나 묶음에 기준표 이름이 따로 없으면 정리할 것이 없음 */
    const nk=used.filter(n=>!nmKeep39(A,n));  /* v39: 되돌림·규칙 지우기 표시(u)는 ‘그대로 둠’으로 보지 않음 */
    if(!nk.length)continue;
    if(nk.length===1&&(D.has(nk[0])||!g.some(n=>D.has(n)&&n!==nk[0]&&nmResolve(f,n)!==nk[0]/* v137: 이미 이 이름으로 합친 기준표 이름은 세지 않음 */)))continue;
    const rank=n=>(A[n]&&A[n].to&&A[n].to!==n?-1e9:D.has(n)?1e9:0)+(C.get(n)||0);
    g.sort((a,b)=>rank(b)-rank(a)||ncmp(a,b));
    out.push({f,names:g.map(n=>({v:n,n:C.get(n)||0,dict:D.has(n),keep:nmKeep39(A,n),rt:A[n]&&A[n].to&&A[n].to!==n?A[n].to:'',mg:!!(A[n]&&A[n].m&&A[n].to!==n)})),to:g[0]})}  /* v39: rt·mg = 이미 다른 이름으로 가는 규칙(부서 통합) */
  return out.sort((a,b)=>b.names.reduce((s,x)=>s+x.n,0)-a.names.reduce((s,x)=>s+x.n,0))}
/* v39: ‘그대로 둠’ = 자기 이름 규칙이면서 되돌림 표시(u)가 아닌 것 */
function nmKeep39(A,n){const a=A[n];return !!(a&&a.to===n&&!a.u)}
function nmAll(){const ak=JSON.stringify(M.alias||{});if(NMC&&NMCv===ver&&NMCa===ak)return NMC;NMC=[...nmGroups('dept'),...nmGroups('task')];NMCv=ver;NMCa=ak;return NMC}
/* 합치기: from 이름의 목록 철을 to로 바꾸고 사전에 적음. keep 이름은 ‘다른 이름’으로 적음 */
async function nmApply(f,from,to,keep){nmApply.skipped=[];if(!from.length&&!keep.length)return 0;
  /* v39: 부서 통합 규칙(m)이 있는 이름은 여기서 덮어쓰지 않음 (예전엔 확인 없이 통합 규칙을 지움). 고칠 때는 [부서 통합]에서 */
  const A0=nmA(f),mg=v=>!!(A0[v]&&A0[v].m&&A0[v].to!==v),mgTo=mg(to);if(mgTo&&from.length){nmApply.skipped=[to];return 0}nmApply.skipped=[...from,...keep].filter(mg);from=from.filter(v=>!mg(v));keep=keep.filter(v=>!mg(v));if(!from.length&&!keep.length)return 0;
  if(!await snapAsk115('이름 합치기 전'))return 0;const t=now(),A=nmA(f);let n=0;
  const F=new Set(from);
  for(const it of listItems()){const v=String(it[f]||'').trim();if(F.has(v)&&v!==to){setF(it,f,to,t);markItem(it.id);n++}}
  for(const v of from)if(v!==to)A[v]={to,t};
  for(const v of keep)if(!from.length||!(A[v]&&A[v].to!==v))A[v]={to:v,t};/* v137: 다른 이름을 하나 더 합칠 때, 표시 안 한 이름의 앞 규칙(총무팀→총무과)까지 '다른 이름'으로 덮었음. [모두 다른 이름]일 때만 덮음 */
  if(A[to]&&A[to].to!==to&&!mgTo)A[to]={to,t,u:1};/* v137: u가 없어 사용자가 정한 '다른 이름'으로 읽혀, 새로 들어온 비슷한 이름이 이름 정리에 안 나왔음 *//* 표준 이름이 다른 이름을 가리키던 규칙은 풂 (돌고 도는 것 막기) */
  markMeta();NMC=null;return n}
/* v37: 규칙을 그냥 지우면 옛 작업 파일을 합칠 때 되살아남 → '그대로 둠'(자기 이름)을 새 시각으로 적어 이기게 함 */
/* v39: 이렇게 남긴 표시에는 u:1을 붙여 ‘그대로 둠(다른 이름)’과 구별함. 이름 정리 묶음·[입력] 비슷한 이름 안내에서 빠지지 않게 */
function nmDrop37(f,k){const A=nmA(f),c=A[k];if(!c)return;if(c.to===k)delete A[k];else A[k]={to:k,t:Math.max(now(),(c.t||0)+1),u:1}}
function nmMerge(w){if(!w||!w.alias||typeof w.alias!=='object')return;
  for(const f of ['dept','task']){const A=nmA(f);for(const [k,v] of safeEntries(w.alias[f])){if(!v||typeof v.to!=='string')continue;const c=A[k];if(!c||(v.t||0)>(c.t||0))A[k]={to:v.to,t:v.t||0,...(v.m?{m:1,d:String(v.d||'').slice(0,10)}:{}),...(v.u&&v.to===k?{u:1}:{})}}  /* v39: 되돌림 표시(u)도 옮겨 적음 */
    /* v38: 두 기기가 서로 반대 표준을 정하면 고리가 생김(총무과→총무팀→총무과) → 고리에서 가장 새 규칙만 남기고 나머지는 '그대로 둠' */
    for(const k0 of Object.keys(A)){const path=[];let k=k0;const seen=new Set();while(A[k]&&A[k].to&&A[k].to!==k&&!seen.has(k)){seen.add(k);path.push(k);k=A[k].to}
      if(seen.has(k)){const cyc=path.slice(path.indexOf(k));const keep=cyc.reduce((a,b)=>(A[b].t||0)>(A[a].t||0)?b:a);const mt=Math.max(...cyc.map(x=>A[x].t||0));for(const x of cyc)if(x!==keep)A[x]={to:x,t:mt+1,u:1}}}}}


