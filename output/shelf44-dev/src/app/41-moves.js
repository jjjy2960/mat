/* ===================== 이동 (서가에서 다른 서가로) =====================
   1) 계획: 서가 통째로(01-04 > 05-01) 또는 골라서 차례로 채우기(정렬·한 칸 철 수) → 철마다 to(옮길 서가). 칸 크기는 권 수 (실물이 여러 권인 대장 철은 qty)
   2) 옮기면서 체크: mvd(옮긴 시각)·mvBy·mvFrom. 대장에 없는 철은 서가번호(shelf)도 옮긴 곳으로 바꿈(취소하면 되돌림).
   대장 철은 대장 서가번호를 그대로 두고, 지금 위치 = 옮겼으면 to, 아니면 위치다름의 실제 서가, 아니면 대장 서가. */
SK.chk=['점검결과','t',x=>isLed(x)?(x.chk||'미점검'):'대장외'];
const locOf=it=>isLed(it)?(it.mvd&&it.to?it.to:previous34(it)?.to||(it.chk==='위치다름'&&it.real?it.real:it.shelf)):it.shelf;
/* v136: 옮긴 철은 처음 입력한 순서(대장 철은 엑셀 줄 번호)로만 줄을 서서, 정렬해서 채운 순서가 이동 지시서·목록에 남지 않았음
   → 철의 ords 칸에 서가마다 [순서값, 고친 시각, 계획 전 값]을 적음. 지금 서가에 적힌 값이 없으면 앞처럼 pos. 순서값은 pos와 같은 시각 값이라 이미 있던 철 뒤에 옴.
   합칠 때는 서가마다 나중에 고친 쪽을 씀(joinOrd136) — 한 기기는 계획을 세우고 다른 기기는 순서를 고쳐도 둘 다 남고, 충돌로 묻지 않음.
   권별 철은 따로 고치지 않았으면 대장 철 바로 뒤에 권 순서대로 */
let ORD136=0;
const newOrd136=()=>ORD136=Math.max(now(),ORD136+.004);
const ordAt136=(x,s)=>{const v=x.ords?.[s]?.[0];return Number.isFinite(v)?v:null};
function setOrd136(x,s,v,t,was=x.to===s?x.ords?.[s]?.[2]:undefined){const e=x.ords?.[s],n=[v,Math.max(t||now(),(e?.[1]||0)+1)];if(was!==undefined)n.push(was);setF(x,'ords',{...x.ords,[s]:n},t)}
/* 계획을 거두면 계획 전에 그 서가에 있던 순서로 */
function dropOrd136(x,s,t){const e=x.ords?.[s];if(e&&locOf(x)!==s)setOrd136(x,s,e[2]??null,t)}
/* 실행 취소·번호 다시 쓰기: 앞 값으로 돌리되 고친 시각은 지금으로(합칠 때 다른 기기의 되돌리기 전 값에 지지 않게) */
function backOrd136(x,v){const c=x.ords||{},p=v||{},o={};for(const s of new Set([...Object.keys(c),...Object.keys(p)]))o[s]=same(c[s],p[s])?c[s]:[p[s]?.[0]??null,Math.max(now(),(c[s]?.[1]||0)+1)];return Object.keys(o).length?o:null}
function joinOrd136(a,b){if(!b.ords||typeof b.ords!=='object')return false;const o={...a.ords};let ch=false;
  for(const [s,e] of safeEntries(b.ords)){if(!Array.isArray(e)||!Number.isFinite(e[1]))continue;const c=o[s];if(!c||!(c[1]>e[1])&&(e[1]>c[1]||JSON.stringify(e)>JSON.stringify(c))){o[s]=clone(e);ch=true}}
  if(ch){a.ords=Object.fromEntries(Object.entries(o).sort(([p],[q])=>p<q?-1:1));a.ft.ords=Math.max(a.ft.ords||0,b.ft?.ords||0)}return ch}
function ordOf136(x){const s=locOf(x),v=ordAt136(x,s);if(v!=null)return v;
  if(x.ledOf){const p=I.get(x.ledOf),w=p&&!p.del&&locOf(p)===s?ordAt136(p,s):null;if(w!=null)return w+.0005*Math.min(7,parseInt(x.vol,10)||1)}
  return x.pos||0}
const byOrd136=(a,b)=>ordOf136(a)-ordOf136(b)||ncmp(a.id,b.id);
const toOrd136=x=>ordAt136(x,x.to)??(x.pos||0); /* 받을 서가에 놓을 순서 */
/* 여러 철을 한꺼번에 다른 서가로 바꿀 때(상자·서가 옮기기) 지금 순서를 가져감. 순서를 적은 적 없으면 앞처럼 입력 순서 */
/* v137: 이동 계획에서 정한 순서는 그대로 두고, 받을 서가에 순서가 있으면 새로 온 철은 그 뒤로 */
function carryOrd136(L,to,t){const K=L.filter(x=>x.to!==to||x.mvd||ordAt136(x,to)==null);
 if(K.some(x=>ordAt136(x,locOf(x))!=null||ordAt136(x,to)!=null)||K.length&&(K.length<L.length||live().some(x=>locOf(x)===to&&ordAt136(x,to)!=null)))for(const x of K)setOrd136(x,to,newOrd136(),t)}
/* 받을 서가마다 몇 번째로 놓는지(그 서가에 이미 있던 철은 세지 않음) */
function putNo136(P){const m=new Map(),n=new Map();for(const x of P.slice().sort((a,b)=>toOrd136(a)-toOrd136(b))){const k=(n.get(x.to)||0)+1;n.set(x.to,k);m.set(x.id,k)}return m}
const mvFromOf=it=>it.mvd?(it.mvFrom||''):locOf(it);
/* 옮길 수 있는 철: 지운 것·대장 ‘없음’ 빼고 */
/* v67 M3·M5: 간편 이동과 같은 기준 — 대장 철은 [있음]이거나 [위치 다름]+실제 서가가 적힌 것만, 그리고 지금 서가가 적힌 철만.
   (전에는 점검 안 한 대장 철·서가 없는 철도 계획에 들어가, 간편 화면에서는 완료도 취소도 막힌 계획이 남았음) */
const mvOk67=x=>!!locOf(x)&&(!isLed(x)||x.chk==='있음'||x.chk==='위치다름'&&!!x.real);
const movable=()=>{const b=held37();return live().filter(x=>!x.ledOf&&!b.has(x.id)&&mvOk67(x))};
/* v37: 충돌·삭제 보류 철은 고급 이동에서도 옮기지 않음 (간단 이동과 같은 기준) */
/* v85: 여러 철을 한꺼번에 바꿀 때 철마다 전체를 다시 훑어 3천 철에 2초씩 멈췄음 → 한 번 만든 목록을 그 작업 동안 다시 씀 */
let H85=null;function withHeld85(fn){H85=null;H85=held37();try{return fn()}finally{H85=null}}
function held37(){if(H85)return H85;const b=new Set([...M.conflicts,...(M.fconf||[])].map(a=>a.id));for(const x of I.values())if(!x.del&&(x.hold||b.has(x.id))){b.add(x.id);if(x.ledOf)b.add(x.ledOf)}return b} /* v22: 권별 철은 대장 철을 따라 움직임 */
/* 서가 목록 글자: ‘05-01~05-12’(끝 숫자만 다르면 번호를 늘려 만듦), ‘01~03’(아는 서가 중 사이), 쉼표·줄바꿈으로 여러 개 */
function shelfSpan(q,known){const K=known||[...new Set([...shelfList().map(s=>s.id),...live().map(x=>locOf(x)).filter(Boolean)])].sort(ncmp);const out=[];
  for(const part of String(q||'').split(/[,\n]+/).map(s=>s.trim()).filter(Boolean)){const m=/^(.+?)\s*[~～]\s*(.+)$/.exec(part);
    if(!m){out.push(part);continue}const a=m[1].trim(),b=m[2].trim();
    const ma=/^(.*?)(\d+)$/.exec(a),mb=/^(.*?)(\d+)$/.exec(b);
    if(ma&&mb&&ma[1]===mb[1]){const x=+ma[2],y=+mb[2];if(!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||y<x||y-x>2000)return null;for(let k=x;k<=y;k++)out.push(ma[1]+pad(k,ma[2].length));continue}
    const inr=K.filter(s=>ncmp(s,a)>=0&&ncmp(s,b)<=0);if(!inr.length)return null;out.push(...inr)}
  return [...new Set(out)]}
/* 서가 범위에 든 철인지: 범위 글자의 서가거나, ‘01’처럼 줄 번호만 적으면 그 줄의 칸 */
function inSpan(sp,s){if(!sp)return true;if(sp.has(s))return true;for(const x of sp)if(s.startsWith(x+'-'))return true;return false}
const MV={from:'',flt:'left'};
function planPairs(txt){const lines=String(txt||'').split(/\n/).map(s=>s.trim()).filter(Boolean);let n=0;const bad=[],rep=[];const t=now();
  const L=movable().sort((a,b)=>ordOf136(a)-ordOf136(b)),sent=new Map(); /* v37: 같은 서가를 두 줄에 적으면 뒤 줄이 앞 계획을 덮고 두 번 세던 문제 */
  for(const ln of lines){const m=/^(.+?)\s*(?:>|→|->|=>)\s*(.+)$/.exec(ln);if(!m){bad.push(ln);continue}
    const A=shelfSpan(m[1]),B=shelfSpan(m[2]);if(!A||!B||!A.length||!B.length){bad.push(ln);continue}
    {const bb53=B.map(shelfBad22).find(Boolean);if(bb53){bad.push(ln+' ('+bb53+')');continue}}  /* v53: 고급 계획의 받을 서가는 번호 규칙을 안 봐서 '<img …>'·'__proto__' 같은 값도 서가로 들어갔음 → [입력]·간편 이동과 같은 규칙 */
    if(B.length!==1&&A.length!==B.length){bad.push(ln+' (보낼 칸 수와 받을 칸 수가 다름)');continue}
    let k=0;A.forEach((a,i)=>{const to=B.length===1?B[0]:B[i];if(a===to)return;if(sent.has(a)){if(sent.get(a)!==to)bad.push(`${a} > ${to} (위 줄에서 이미 ${sent.get(a)}로 보냄)`);return}sent.set(a,to);for(const it of L)if(locOf(it)===a){record34(it,'plan',a,to,'서가 일괄 계획','',t);markItem(it.id);k++}});
    const sk67=live().filter(x=>!x.ledOf&&!(x.to&&!x.mvd)&&A.includes(locOf(x))&&!mvOk67(x)&&!(isLed(x)&&x.chk==='없음')).length;/* v67: 빠진 철 수를 알려 줌 */
    rep.push(`${m[1].trim()} → ${m[2].trim()}: ${k}철`+(sk67?` (점검 안 한 대장 철 ${sk67}철은 빠짐 · 대장 점검 먼저)`:''));n+=k}
  return {n,bad,rep}}
function planFill(o){const sp=o.from?shelfSpan(o.from):null;if(o.from&&!sp)return {err:'옮길 철의 서가 범위를 확인하세요 (예: 01-01~03-08)'};
  const T=shelfSpan(o.to);if(!T||!T.length)return {err:'받을 서가를 적으세요 (예: 05-01~05-12)'};
  {const bb53=T.map(shelfBad22).find(Boolean);if(bb53)return {err:'받을 서가: '+bb53}}  /* v53 */
  const cap=Math.max(1,parseInt(o.cap,10)||0);if(!(parseInt(o.cap,10)>0))return {err:'한 칸에 넣을 권 수를 숫자로 적으세요'};
  const sps=sp?new Set(sp):null;
  let R=movable().filter(x=>inSpan(sps,locOf(x))); /* v85: 앞서 이 서가로 옮겨 온 철(mvd)이 서가 통째 계획에서 빠져 서가에 남았음 — 간편 이동처럼 지금 그 서가에 있는 철은 모두 포함 */
  if(o.fk&&SK[o.fk])R=R.filter(x=>skLabel(o.fk,x)===(o.fv||''));
  let cmp;if(o.sort&&o.sort.startsWith('p:')){const p=soPreset(o.sort.slice(2));cmp=soCmp(p?p.keys:SO.keys)}else if(o.sort==='dts')cmp=soCmp(SO.keys);else cmp=(a,b)=>ncmp(locOf(a),locOf(b))||ordOf136(a)-ordOf136(b);
  R.sort(cmp);
  /* 칸마다 권 수로 채움 (실물이 여러 권인 철은 그 권 수만큼 자리를 차지). 한 철이 칸보다 크면 그 칸에 혼자 들어감 */
  /* v135: 받을 서가에 이미 있는 권과 먼저 계획한 권을 세지 않아 '한 칸 40권'인데 30권 있는 칸에 40권을 더 넣었음 → 그 칸의 남은 자리만 채움 (이번에 고른 철과 다른 곳으로 나갈 계획인 철은 뺌) */
  const own=new Set(R),had=new Map(T.map(s=>[s,0]));let hadN=0;
  for(const x of live()){if(x.ledOf||own.has(x)||isLed(x)&&x.chk==='없음')continue;const s=x.to&&!x.mvd?x.to:locOf(x);if(had.has(s)){had.set(s,had.get(s)+qtyOf(x));hadN+=qtyOf(x)}}
  const plan=[];let i=0,used=had.get(T[0]),cur=null,left=0,leftV=0;
  for(const x of R){const q=qtyOf(x);
    while(i<T.length&&used>0&&used+q>cap){i++;used=had.get(T[i])||0}
    if(i>=T.length){left++;leftV+=q;continue}
    if(!cur||cur[0]!==T[i]){cur=[T[i],[]];plan.push(cur)}
    cur[1].push(x);used+=q}
  return {plan,left,leftV,had:hadN,n:R.length,nv:R.reduce((m,x)=>m+qtyOf(x),0),cap,T}}
/* v67 M1: 자릿수만 다른 같은 번호(5-1 ↔ 05-01, a-1 ↔ A-01)를 찾음 */
function near67(to,names){{const s29=typeof shelfNear29==='function'?shelfNear29(to):'';if(s29&&names.includes(s29))return s29} /* v85: [입력]과 같은 규칙으로 '5.1'·'5 1'도 05-01로 알아봄 */const k=s=>String(s).toUpperCase().replace(/\s/g,'').replace(/\d+/g,m=>String(+m));const key=k(to);return names.find(s=>s&&s!==to&&k(s)===key)||''}
function movePlanned(){return live().filter(x=>x.to)}
const labels34={plan:'이동 계획',move:'배치 완료',undo:'완료 취소',cancel:'계획 취소',review:'재검수',old:'이전 판 배치',box:'상자 이동',fit:'상자 위치 반영'};
const when34=t=>{const d=new Date(+t);return t&&Number.isFinite(d.getTime())?d.getFullYear()+'.'+pad(d.getMonth()+1,2)+'.'+pad(d.getDate(),2)+' '+pad(d.getHours(),2)+':'+pad(d.getMinutes(),2)+':'+pad(d.getSeconds(),2):'시각 미상'};
function legacy34(x){
 if(!(x.mvd&&x.to))return null;
 return {id:JSON.stringify(['old',itemKey(x),x.mvd,x.mvFrom||'',x.to]),k:'old',t:x.mvd,by:x.mvBy||'',from:x.mvFrom||'',to:x.to,title:x.title,num:x.id,qty:qtyOf(x),method:'이전 판에서 인계 · 제목과 권수는 인계 자료 기준'}
}
function active34(x){
 if(!x.mvd)return null;
 const a=x.moves34;return a?.find(e=>e.id===x.leg34&&e.t===x.mvd&&e.to===x.to)||(()=>{const e=a?.find(e=>e.id===x.leg34&&e.t===x.mvd&&e.k==='move');return e?{...e,to:x.to}:null})()||legacy34(x) /* v86: 상자 옮기기·서가 고침으로 받을 서가(to)만 따라 바뀌면 배치 완료 기록을 못 찾아 '이전 판 배치'로 보이고 재검수가 '미검수'로 돌아갔음 */
}
function previous34(x){return !x.mvd&&x.leg34&&x.moves34?.find(e=>e.id===x.leg34&&['move','old'].includes(e.k))}
function trail34(x){
 const a=x.moves34||[],e=active34(x);return e&&e.k==='old'&&!a.some(z=>z.id===e.id)?[e,...a]:a
}
function push34(x,k,from,to,method,extra={},t=now()){
 const e={id:uid(),k,t,by:M.dev.name,dev:M.dev.id,num:x.id,title:x.title||'',dept:x.dept||'',sn:x.lsn??'',box:packOf(x)??'',qty:qtyOf(x),from,to,method,...extra};
 (x.moves34??=[]).push(e);return e
}
function current34(x){
 const e=active34(x)||previous34(x);if(e?.k==='old'&&!x.moves34?.some(a=>a.id===e.id))(x.moves34??=[]).push(e);
 return e
}
function union34(x,y){
 if(!y.moves34?.length)return false;
 const known=new Map((x.moves34||[]).map(e=>[e.id,e]));let changed=false;
 for(const e of y.moves34){
 const old=known.get(e.id);
 if(old){if(!same(old,e)&&!(e.k==='old'&&old.k==='old'))throw Error('이동 이력 ID 충돌 · '+x.id);continue} /* v22: '이전 판 배치'는 기기마다 그때 제목·권수를 담아 내용이 달라도 같은 사건 */
 known.set(e.id,e);changed=true
 }
 if(changed)x.moves34=[...known.values()];
 return changed
}
/* v88: 이동 계획 칸. 계획을 세우거나 취소하는 것은 철 내용을 바꾸지 않으므로 서가 승인을 풀지 않음 */
const MOVEF88=new Set(['to','mvd','mvBy','mvFrom','leg34','moves34','ords']),noInv88=new Map();
/* v143: 옮긴 철의 칸(면·칸)도 적음. 안 적으면 비움(옛 칸이 새 서가의 칸처럼 보이지 않게) */
function setPl143(x,pl,t){setF(x,'place27',pl||(x.place27?'':x.place27),t);if(pl)x.ft.place27=Math.max(x.ft.place27||0,x.ft.shelf||0)/* 같은 칸 이름이면 setF가 시각을 안 바꿔 옛 칸으로 여김 */}
/* v144: 계획한 칸은 철마다 계획 기록에 둠(하나만 기억해 다른 철의 칸이 채워졌음). pl이 null이면 그 철의 계획 칸을 씀. 옮기기 전 칸(pl0)도 남겨 완료를 취소하면 되살림 */
const planPl144=x=>x.to&&x.moves34?.findLast(e=>e.k==='plan'&&e.to===x.to)?.pl||'';
function record34(x,action,from,to,method,note='',t=now(),pl=null){
 const last=current34(x),ref=last?.id||null;
 if(action==='plan'||action==='cancel'){noInv88.set(x.id,x.shelf+'|'+(x.real||''));queueMicrotask(()=>noInv88.delete(x.id))}
 if(action==='plan'){
 if(x.to&&!x.mvd&&x.to!==to){push34(x,'cancel',from,x.to,method,{note:'목적지 변경'},t);dropOrd136(x,x.to,t)}
 push34(x,'plan',from,to,method,{note,ref,...(pl?{pl}:{})},t);{const e=x.ords?.[to];setOrd136(x,to,newOrd136(),t,e&&e.length>2&&x.to===to&&!x.mvd?e[2]:ordAt136(x,to))}
 if(x.mvd){setF(x,'mvd',null,t);setF(x,'mvBy','',t);setF(x,'mvFrom',from,t)}
 setF(x,'leg34',ref,t);setF(x,'to',to,t);
 }else if(action==='cancel'){
 push34(x,'cancel',from,to,method,{note,ref},t);
 dropOrd136(x,to,t);
 setF(x,'to',last?.to||'',t);setF(x,'mvd',last?.t||null,t);setF(x,'mvBy',last?.by||'',t);setF(x,'mvFrom',last?.from||'',t);setF(x,'leg34',ref,t);
 }else if(action==='wait'){
 const own=pl??planPl144(x),e=push34(x,'move',from,to,method,{ref,note,pl:own,pl0:placeOf141(x)},t);
 setF(x,'mvFrom',from,t);setF(x,'mvd',t,t);setF(x,'mvBy',M.dev.name,t);setF(x,'leg34',e.id,t);
 if(!isLed(x))setF(x,'shelf',to,t);setPl143(x,own,t)
 }else if(action==='done'){
 push34(x,'undo',to,from,method,{ref,note},t);
 setF(x,'mvd',null,t);setF(x,'mvBy','',t);setF(x,'leg34',last?.ref||null,t);
 if(!isLed(x)&&from)setF(x,'shelf',from,t);setPl143(x,last?.pl0||'',t)
 }
}
function reviewResult34(x,leg=active34(x)){
 if(!leg)return null;
 const a=(x.moves34||[]).filter(e=>e.k==='review'&&e.ref===leg.id);
 const replaced=new Set(a.flatMap(e=>e.replaces||[])),top=a.filter(e=>!replaced.has(e.id));
 if(top.length>1)return {result:'중복 확인',ids:top.map(e=>e.id)};
 return top[0]
}
const path34=(a,b)=>'<b>'+esc(a||'출발 미상')+'</b> → <b>'+esc(b||'도착 미상')+'</b>';
function filter34(x,q){
 if(!q)return true;
 const has=v=>String(v??'').toLowerCase().includes(q);
 return [x.id,x.lsn,x.title,x.regNo,x.dept,x.to,x.mvFrom,x.mvBy].some(has)||x.moves34?.some(e=>[e.title,e.num,e.from,e.to,e.by,e.actual,e.note,e.method,e.box,e.result].some(has))
}
async function writeReview34(x,leg,result,actual,note){
 if(READONLY||LOCK_LOST||busyImport||lock33||I.get(x.id)!==x||active34(x)?.id!==leg.id)return;
 lock33=true;
 try{
 await flush();
 if(STORE_BAD||saveErr||pendItems.size||mode==='idb'&&metaUns||LOCK_LOST||busyImport||I.get(x.id)!==x)throw Error('저장 상태를 확인하세요');
 const a=clone(x),l=current34(a),old=reviewResult34(a,l);
 push34(a,'review',l.from,l.to,'도착 서가 실물 대조',{ref:l.id,result,actual,note,replaces:old?.ids||(old?[old.id]:[])});
 const meta=clone(M),items=new Map(I);items.set(a.id,a);
 const base=M;try{M=meta;versionItem(a);if(result!=='일치')invalidate(l.to)}finally{M=base}
 await commitStage({meta,items,ids:new Set([a.id])});toast(x.id+' · 재검수 '+result+' 저장');
 return true
 }catch(err){stopWait();toast('재검수 저장 실패 · '+say130(err),'w');return false}
 finally{lock33=false}
}
function events34(x){
 const a=trail34(x).slice();a.sort((u,v)=>u.t-v.t||String(u.id).localeCompare(String(v.id)));
 return a
}
async function export34(rows,csv=false){
 let count=0;for(const x of rows)count+=trail34(x).length;
 function* events(){for(const x of rows)for(const e of events34(x))yield [x,e]}
 let it=events();
 function next38(s,end){const a=[];for(let j=s;j<Math.min(end,count);j++){const v=it.next();if(v.done)throw Error('이력 건수가 달라졌습니다');a.push(v.value)}return a}

 const cols=['관리번호','기록 당시 번호','연번','기록 당시 제목','부서','단계','출발 서가','도착 서가','처리 시각','작업자','작업 방식','권수','상자','재검수','발견 서가','사유·메모','이력 ID','연결 이동 ID','현재 위치','기기 ID'].map((name,i)=>({name,w:i===3||i===15?42:21}));
 const make=(s,end)=>next38(s,end).map(([x,e])=>[x.id,e.num,e.sn??x.lsn,e.title,e.dept??x.dept,labels34[e.k],e.from,e.to,when34(e.t),e.by,e.method,e.qty,e.box,e.result,e.actual,e.note,e.id,e.ref,x.del?'삭제됨':locOf(x),e.dev]);
 if(!count)return;
 const clean=v=>typeof v==='string'?v.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'�').replace(/[\ud800-\udfff]/gu,'�'):v;
 const get=(s,end)=>make(s,end).map(row=>row.map(clean));
 const file='이동이력_'+stamp()+'_'+String(Date.now()).slice(-5);
 const heads=cols.map(c=>c.name),type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
 waitUI('이동 이력 검사');
 try{
 let blob;
 if(csv){
 const line=csvLine;
 const parts=['\ufeff',line(heads)];
 for(let i=0;i<count;i+=3000){if(jobCancel)throw Error('취소');waitUI('CSV 작성',i,count);await delayFrame();parts.push(new Blob([get(i,i+3000).map(line).join('')]))}
 blob=new Blob(parts,{type:'text/csv;charset=utf-8'})
 }else{
 if(count<=3000){
 const data=get(0,count);
 if(data.some(r=>r.some(v=>typeof v==='string'&&v.length>32767)))throw Error('한 셀이 Excel 길이 한도를 초과했습니다.');
 const wb=new ExcelJS.Workbook();xlsxAddSheets(wb,[{name:'이동 이력',cols,rows:data}/* v41: _x 처리는 모든 저장이 지나는 xlBuf로 옮김(두 번 바꾸지 않게) */]);
 const buf=await xlBuf(wb);
 const check=XLSX.read(new Uint8Array(buf),{type:'array',cellHTML:false,cellText:false});
 const tab=check.Sheets[check.SheetNames[0]];
 if(!tab||XLSX.utils.decode_range(tab['!ref']).e.r!==count)throw Error('이력 행 수 확인 실패');
 for(let j=0;j<count;j++)for(let c=0;c<20;c++){
 const k=String.fromCharCode(65+c)+(j+2),val=String(data[j][c]??'');
 if(String(tab[k]?.v??'').replace(/\r\n?/g,'\n')!==val.replace(/\r\n?/g,'\n'))throw Error(k+' 내용 검증 실패')
 }
 blob=new Blob([buf],{type})
 }else if(zipOk30()&&typeof Worker==='function'){
 blob=await excel30([{name:'이동 이력',cols,length:count,make:get}],5000)
 }else{
 const wb=XLSX.utils.book_new();
 for(let i=0;i<count;i+=5000){
 if(jobCancel)throw Error('취소');await delayFrame();
 const data=get(i,i+5000);
 if(data.some(r=>r.some(v=>typeof v==='string'&&v.length>32767)))throw Error('Excel 길이 한도 초과');
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([heads,...data]),'이동 이력_'+(1+i/5000))
 }
 blob=new Blob([XLSX.write(wb,{type:'array',bookType:'xlsx',bookSST:true,compression:true})],{type})
 }
 const tail=new DataView(await blob.slice(-22).arrayBuffer());
 if(tail.byteLength!==22||tail.getUint32(0,true)!==0x06054b50||tail.getUint32(12,true)+tail.getUint32(16,true)+22!==blob.size)throw Error('Excel 파일 구조 검사 실패')
 }
 if(jobCancel)throw Error('취소');
 if(await download(blob,file+(csv?'.csv':'.xlsx'))!==false)toast('이동 이력 '+count.toLocaleString()+'건 · '+(csv?'CSV':'Excel')+' 저장 요청')
 }catch(err){toast('내보내기 중단 · '+say130(err)+(csv||jobCancel?'':' · CSV도 이용할 수 있습니다.'),'w')}finally{stopWait()}
}

function panel34(p,d,el){
 const inspect=p.view==='review',data=[],shelves=new Set();
 for(const x of I.values()){
 if(inspect){if(x.del||!x.mvd||!x.to||x.ledOf)continue;shelves.add(x.to)}
 else if(!x.moves34?.length&&!x.mvd)continue;
 data.push(x)
 }
 if(inspect&&p.restore36&&p.dest34&&!shelves.has(p.dest34)){shelves.add(p.dest34);toast('이전 도착 서가에 검수할 철이 없습니다. 서가를 다시 선택하세요.','n')}
 else if(p.dest34!==""&&!shelves.has(p.dest34))p.dest34=shelves.has(p.to)?p.to:'';
 delete p.restore36;
 const cache=new WeakMap();
 const status=x=>{if(!cache.has(x))cache.set(x,reviewResult34(x)?.result||'미검수');return cache.get(x)};
 const target=()=>data.filter(x=>!p.dest34||p.dest34===x.to);
 let filtered=[],page=p.page35||0;
 const shell=$('#main34');
 shell.innerHTML='<div class="card33"><div class="mHead33"><h3>'+(inspect?'도착 서가 재검수':'철별 이동 이력')+'</h3>'+(inspect?'<select id="dest34" aria-label="재검수 서가"><option value="">전체 도착 서가</option>'+[...shelves].sort(ncmp).map(s=>'<option '+(p.dest34===s?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select>':'<button id="export34" class="btn">검색 결과 Excel</button><button id="csv38" class="btn">CSV</button>')+'</div>'+
 (inspect?'<div id="counts34" role="group" aria-label="서가별 검수 현황과 필터"></div><div class="line34"><select aria-label="검수 결과" id="filter34" hidden><option>미검수</option><option>불일치</option><option>일치</option><option>전체</option></select>':'<div class="line34">')+
 '<input type="search" id="search34" aria-label="이동 기록 검색" placeholder="임시번호 · 서류명 · 서가 · 작업자"></div>'+
 '<p class="hint33">'+(inspect?'실물을 대조하세요. 불일치를 기록해도 배치 위치는 유지됩니다.':'이력 보기에서 이동 당시 제목과 경로를 확인하세요.')+'</p><div id="result35" role="status"></div><div id="list34"></div><div id="pages34"></div></div>';
 const filter=$('#filter34'),search=$('#search34');
 if(inspect){
 filter.value=p.filter34||'미검수';
 $('#dest34').onchange=e=>{p.dest34=e.target.value;page=0;draw()};
 filter.onchange=()=>{p.filter34=filter.value;page=0;draw()}
 }else for(const id of ['export34','csv38'])$('#'+id).onclick=()=>{clearTimeout(timer);draw();return export34(filtered,id==='csv38')};
 search.value=p.query34||'';let timer;
 search.oninput=()=>{p.query34=search.value;page=0;clearTimeout(timer);timer=setTimeout(()=>{if(search.isConnected)draw()},140)};
 function draw(){
 const list=inspect?target():data;
 if(inspect){
 const total=list.length;let good=0,left=0;
 for(const x of list){const k=status(x);if(k==='일치')good++;else if(k==='미검수')left++}
 const counts=$('#counts34');
 counts.innerHTML=['전체','미검수','일치','불일치'].map((k,i)=>'<button type="button" aria-pressed="'+(filter.value===k)+'" data-count35="'+k+'">'+k+'<b>'+[total,left,good,total-good-left][i].toLocaleString()+'</b></button>').join('');
 counts.onclick=e=>{let b=e.target.closest('[data-count35]');if(b){filter.value=b.dataset.count35;filter.onchange();counts.querySelector('[aria-pressed=true]').focus({preventScroll:true})}}
 }
 const q=search.value.trim().toLowerCase();
 filtered=list.filter(x=>{
 if(inspect){const state=status(x);if(filter.value==='불일치'?['일치','미검수'].includes(state):filter.value!=='전체'&&state!==filter.value)return false}
 return filter34(x,q)
 });
 if(!inspect)$('#csv38').disabled=$('#export34').disabled=!filtered.length;
 if(p.anchor36){const i=filtered.findIndex(x=>itemKey(x)===p.anchor36);page=i<0?0:Math.floor(i/24);delete p.anchor36}
 const pages=Math.max(1,Math.ceil(filtered.length/24));page=Math.min(page,pages-1);p.page35=page;
 $('#result35').textContent=(inspect?filter.value:'이력 검색')+' · '+filtered.length.toLocaleString()+'철'+(pages>1?'　'+(page+1)+' / '+pages+'쪽':'');
 const visible=filtered.slice(page*24,page*24+24);
 $('#list34').innerHTML=visible.map((x,i)=>{
 const a=events34(x),leg=active34(x),r=inspect?leg:a.at(-1);
 const trace=a.filter(e=>['old','move','undo','box','fit'].includes(e.k));
 const summary=trace.map(e=>path34(e.from,e.to)+(e.k==='undo'?' (취소)':'')).join('　·　');
 return '<article class="entry34" data-id36="'+esc(x.id)+'">'+badge37(x)+cue37(x)+'<small>'+esc(x.id)+(x.lsn!=null?' · 연번 '+esc(x.lsn):'')+' · '+esc(x.dept||'')+' · '+qtyOf(x)+'권</small><h4>'+esc(title33(x))+'</h4><div class="path34">'+(inspect?path34(leg.from,leg.to):summary||'실제 이동 기록 없음')+'</div><small>'+esc(when34(r?.t))+' · '+esc(r?.by||'작업자 미상')+' · '+esc(inspect?status(x):labels34[r?.k]||'')+(x.del?' · 삭제됨':'')+(d.blocked.has(x.id)?' · 점검 또는 충돌 확인 필요':'')+'</small>'+
 (inspect?'<div class="line34"><button class="btn p" data-ok34="'+i+'" '+(d.blocked.has(x.id)?'disabled':'')+'>실물 일치</button><button class="btn" data-bad34="'+i+'">불일치 기록</button></div>':'')+
 '<button data-log34="'+i+'" class="btn s">이력 보기 · '+a.length+'건</button></article>'
 }).join('')||'<p class="hint33">조건에 맞는 철이 없습니다.</p>';
 $('#pages34').innerHTML='<button class="btn s" id="prev34" '+(!page?'disabled':'')+'>이전</button><span>'+filtered.length.toLocaleString()+'철 · '+(page+1)+' / '+pages+'</span><button class="btn s" id="next34" '+(page+1>=pages?'disabled':'')+'>다음</button>';
 for(const [k,n] of [['prev34',-1],['next34',1]])$('#'+k).onclick=()=>{page+=n;draw();shell.scrollIntoView({block:'start'})};
 $$('[data-log34]',shell).forEach(b=>b.onclick=()=>history34(visible[+b.dataset.log34]));
 $$('[data-ok34],[data-bad34]',shell).forEach(b=>b.onclick=async()=>{
 const bad=b.hasAttribute('data-bad34'),x=visible[+(bad?b.dataset.bad34:b.dataset.ok34)],leg=active34(x);
 const v=await modal('<h3>'+esc(x.id)+' · 재검수</h3><p>'+esc(title33(x))+'</p><div class="path33">'+path34(leg.from,leg.to)+'</div><p>배치 담당 '+esc(leg.by||'-')+' · 재검수자 '+esc(M.dev.name)+'</p>'+
 (bad?'<label class="fld">결과<select id="result34"><option>다른 서가</option><option>미발견</option><option>권수 불일치</option></select></label><label class="fld" id="actualLabel34">발견 서가<input id="actual34" aria-describedby="warn35" autocomplete="off"></label>':'<p>도착 서가에서 실물 '+qtyOf(x)+'권을 확인했나요?</p>')+'<label class="fld">재검수 메모<input id="note34" aria-describedby="warn35" maxlength="300" placeholder="특이사항 또는 확인한 권수"></label><div role="alert" id="warn35" data-dest="'+esc(leg.to)+'"></div>',[{label:'취소',v:null},{label:'검수 저장',v:1,cls:'p'}]);
 if(!v)return;
 const result=bad?$('#result34').value:'일치',actual=result==='다른 서가'?$('#actual34').value.trim():result==='미발견'?'':leg.to,note=$('#note34').value.trim();
 if(result==='다른 서가'&&(!actual||actual===leg.to))return toast('배치된 칸과 다른 발견 서가를 입력하세요.','w');
 if(result==='권수 불일치'&&!note)return toast('메모에 확인한 권수를 적어 주세요.','w');
 const y=b.closest('article').getBoundingClientRect().top;
 if(await writeReview34(x,leg,result,actual,note)&&shell.isConnected){
 p.query34=search.value;renderMove();status28();
 const cards=$$('#list34 article'),next=cards[Math.min(cards.length-1,visible.indexOf(x))]||$('#result35');
 if(next){next.tabIndex=-1;next.focus({preventScroll:true});window.scrollBy(0,next.getBoundingClientRect().top-Math.max(parseFloat(getComputedStyle(next).scrollMarginTop)||0,Math.min(y,innerHeight*.45)))}
 }
 })
 }
 draw()
}
function history34(x){
 const a=events34(x),l=active34(x);
 modal('<h3>'+esc(x.id)+' · 이동 이력</h3><p>'+esc(title33(x))+'</p><p>'+(isLed(x)?'대장 '+esc(x.shelf||'-')+' · ':'')+'등록 위치 <b>'+esc(locOf(x)||'-')+'</b>'+(x.to&&!x.mvd?' · 배치 대기 '+esc(x.to):'')+'</p><div class="events34">'+a.map(e=>'<article><small>'+esc(when34(e.t))+' · '+esc(e.by||'작업자 미상')+'</small><h4>'+esc(labels34[e.k])+(['move','old'].includes(e.k)?' · '+esc(reviewResult34(x,e)?.result||'미검수'):'')+(e.id===l?.id?' · 현재 배치':'')+'　'+path34(e.from,e.to)+'</h4><div>'+esc(e.num)+' · '+esc(e.title||'(제목 없음)')+' · '+esc(e.qty||1)+'권</div><div>'+esc(e.method||'')+(e.box!==''&&e.box!=null?' · 상자 '+esc(e.box):'')+'</div>'+(e.result?'<strong>'+esc(e.result)+(e.actual?' · 발견 '+esc(e.actual):'')+'</strong>':'')+(e.note?'<p>'+esc(e.note)+'</p>':'')+'</article>').join('')+'</div>',[{label:'닫기',v:null}]);
}
document.addEventListener('change',e=>{if(e.target.id==='result34'){$('#actualLabel34').hidden=e.target.value!=='다른 서가';$('#warn35').textContent='';for(const f of [$('#actual34'),$('#note34')])f.removeAttribute('aria-invalid')}});
function map34(p,d,apply){
 const groups=layouts42(),map=mapGet(groups),all=new Map(groups.map(([k,a])=>[k,a.map(o=>o.s.id)])),seen=new Set([...all.values()].flat());
 const extra=[...d.places.keys()].filter(s=>s&&!seen.has(s));if(extra.length)all.set('기타 서가',extra);
 if(!all.size)return toast('서가를 먼저 등록하세요','n');
 const choose=s=>[...all].find(([k,a])=>a.includes(s))?.[0];
 let from=p.from,to=p.to,mode=from?'to':'from',rack=choose(mode==='to'?to:from)||choose(from)||all.keys().next().value;
 const m=modal('<h3>배치도에서 서가 선택</h3><div class="line34" id="ends34"></div><div id="floor34"><div></div></div><div class="line34"><select id="rack34" aria-label="서가 줄">'+[...all.keys()].map(k=>'<option>'+esc(k)+'</option>').join('')+'</select><span class="sm">'+(map.auto?'자동 배치':'저장한 배치도')+'</span></div><div id="cells34"></div><p class="hint33" id="tip34"></p>',[{label:'닫기',v:null},{label:'경로 적용',v:1,cls:'p'}]);
 const floor=$('#floor34>div'),tip=$('#tip34');
 let height=0,width=0;const parts=[...all.keys()].map((k,i)=>{
 const [x,y,h]=map.r[k]||[0,height+1,1],[w,l]=mapWH(h);height=Math.max(height,y+l);width=Math.max(width,x+w);
 return '<button type="button" data-rack34="'+i+'" style="left:'+x*32+'px;top:'+y*32+'px;width:'+(w*32-4)+'px;height:'+(l*32-4)+'px">'+esc(k)+'</button>'
 });
 floor.innerHTML=parts.join('')+map.m.map(m=>'<span style="left:'+m.x*32+'px;top:'+m.y*32+'px">'+esc(m.t)+'</span>').join('');
 floor.style.height=height*32+'px';floor.style.width=width*32+'px';
 const racks=[...all.keys()];
 function draw(scroll){
 $('#ends34').innerHTML=[['from','출발',from],['to','도착',to]].map(([v,l,s])=>'<button class="btn" data-end34="'+v+'" aria-pressed="'+(mode===v)+'">'+l+' · '+esc(s||'선택')+'</button>').join('');
 $$('[data-end34]').forEach(b=>b.onclick=()=>{mode=b.dataset.end34;rack=choose(mode==='from'?from:to)||rack;draw(true)});
 $('#rack34').value=rack;
 $$('[data-rack34]').forEach((b,i)=>{
 b.setAttribute('aria-pressed',String(racks[i]===rack));b.classList.toggle('origin34',racks[i]===choose(from));b.classList.toggle('dest34',racks[i]===choose(to));
 if(scroll&&racks[i]===rack){$('#floor34').scrollLeft=Math.max(0,b.offsetLeft-80);$('#floor34').scrollTop=Math.max(0,b.offsetTop-35)}
 });
 const cells=all.get(rack);
 $('#cells34').innerHTML=cells.map((s,i)=>{const g=d.places.get(s);return '<button data-cell34="'+i+'" class="'+(s===from?'origin34':s===to?'dest34':'')+'"><b>'+esc(s)+'</b><small>'+(s===from?'출발 · ':s===to?'도착 · ':'')+(g?.q||0)+'권</small></button>'}).join('');
 $('#cells34').removeAttribute('style');grid42($('#cells34'),groups.find(g=>g[0]===rack)?.[1],$$('[data-cell34]'));$$('[data-cell34]').forEach((b,i)=>b.onclick=()=>{
 const s=cells[i];if(mode==='from'){from=s;if(from===to)to='';mode='to'}else{if(s===from){tip.textContent='출발 서가와 다른 칸을 선택하세요.';return}to=s}
 draw(false)
 });
 tip.textContent=mode==='from'?'출발할 서가 칸을 누르세요.':'도착할 서가 칸을 누르세요. 권수는 확인된 실물 기준입니다.';
 $('#modalBox .acts .p').disabled=!from||!to||from===to
 }
 $('#rack34').onchange=e=>{rack=e.target.value;draw(true)};
 $$('[data-rack34]').forEach((b,i)=>b.onclick=()=>{rack=racks[i];draw(false)});
 draw(true);m.then(ok=>{if(ok&&from&&to&&from!==to)apply(from,to)})
}

let panel33=null,lock33=false;
function focus36(){
 const host=$('#ckSeq'),active=TAB==='check'&&CKS.seq&&CKS.view==='chk'&&host&&LG();
 document.body.classList.toggle('field36',!!(active&&uiMode()==='field'));update44();
 if(!active||$('#tools36'))return;
 const head=document.createElement('div');head.id='tools36';
 head.innerHTML='<button class="btn" id="refresh36">새로 고침</button><button class="btn" id="save36">끝내기 전 확인</button>';
 host.prepend(head);
 $('#refresh36').onclick=refresh321;$('#save36').onclick=finish32
}
function point36(p){
 if(TAB==='check'&&CKS.seq&&CKS.view==='chk'){
 const x=I.get(CKS.cid);if(x){p.key36=itemKey(x);p.savedCheck36=x.chk||''}
 p.prev36=CKS.hist.slice(-16).map(id=>I.get(id)).filter(Boolean).map(x=>[x.id,itemKey(x)])
 }
 if(TAB!=='move'||!panel33||panel33.classic||!['review','history'].includes(panel33.view))return;
 const a=panel33,top=$('#status28')?.getBoundingClientRect().bottom||0;
 const cards=$$('#list34 .entry34'),node=cards.find(x=>x.getBoundingClientRect().bottom>top+30&&x.getBoundingClientRect().top<innerHeight);
 const x=node&&I.get(node.dataset.id36);
 p.move36={view:a.view,dest:a.dest34||'',filter:a.filter34||'미검수',q:a.query34||'',page:a.page35||0,id:x?.id,key:x&&itemKey(x),offset:node&&node.getBoundingClientRect().top}
}
function resume36(p){
 if(p.tab==='check'&&LG()&&p.seq&&CKS.view==='chk'){
 const x=I.get(p.cid),valid=x=>x&&!x.del&&isLed(x)&&(x.shelf||'(서가 없음)')===CKS.shelf;
 CKS.seq=true;
 if(p.cid==='#end')CKS.cid='#end';
 else if(!valid(x)||p.key36&&itemKey(x)!==p.key36||x&&CKS.flt==='left'&&x.chk&&p.savedCheck36!==x.chk){
 CKS.cid='';p.y=0;if(p.cid)p.notice36='이전 철이 변경되어 현재 조건에 맞는 첫 철을 표시합니다.'
 }
 CKS.hist=Array.isArray(p.prev36)?p.prev36.filter(pair=>Array.isArray(pair)&&valid(I.get(pair[0]))&&itemKey(I.get(pair[0]))===pair[1]).map(pair=>pair[0]):[]
 }
 const m=p.move36;
 if(p.tab!=='move'||!m||!['review','history'].includes(m.view))return;
 const a=state33();Object.assign(a,{view:m.view,dest34:String(m.dest||''),filter34:['미검수','일치','불일치','전체'].includes(m.filter)?m.filter:'미검수',query34:String(m.q||''),restore36:true,page35:Number.isSafeInteger(m.page)&&m.page>0?m.page:0,anchor36:m.key})
}
function compare36(from,to,d,rows,action){
 const get=s=>{const g=d.places.get(s);return [g?.n36||0,g?.q||0]};
 const undo=action==='done',src=undo?to:from,dst=undo?from:to;
 const n=rows.length,q=rows.reduce((n,x)=>n+qtyOf(x),0),a=get(src),b=get(dst);
 return {src,dst,n,q,a,b,c:[a[0]-n,a[1]-q],e:[b[0]+n,b[1]+q],t:now(),undo}
}
function diff36(z,actual=false){
 const fmt=v=>v[0].toLocaleString()+'철 · '+v[1].toLocaleString()+'권';
 return '<section class="diff36"><b>'+(actual?'옮긴 직후 기록':'옮긴 뒤 예상')+'　'+fmt([z.n,z.q])+'</b>'+[[z.src,z.a,z.c,'지금 서가'],[z.dst,z.b,z.e,'옮길 서가']].map(([s,l,r,label])=>'<div><small>'+label+'</small> <strong>'+esc(s||'미지정')+'</strong><p>'+fmt(l)+' <span>→</span> <b>'+fmt(r)+'</b></p></div>').join('')+'<small>점검으로 위치가 확인된 대장 철과 일반 철 기준 · 다른 대기 계획 제외</small></section>'
}
function receipt36(d){
 const z=uxRead(uxKey()+':receipt36',null);
 if(!z?.batch||![z.a,z.b,z.c,z.e].every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isSafeInteger)))return;
 const b=document.createElement('button');b.id='receipt36';b.className='btn';b.textContent='최근 이동 비교　'+z.src+' → '+z.dst;
 $('#main34').before(b);
 b.onclick=()=>{
 let total=0,same=0,q=0,checked=0;const lines=[];
 for(const x of I.values()){
 const event=x.moves34?.find(e=>e.batch36===z.batch);
 if(!event)continue;
 total++;const current=x.del?'삭제됨':locOf(x)||'위치 미상';
 if(!x.del&&current===z.dst){same++;q+=qtyOf(x)}
 if(!z.undo&&reviewResult34(x,event)?.result==='일치')checked++;
 if(lines.length<60)lines.push('<li>'+esc(x.id)+' · '+esc(event.title||x.title||'제목 없음')+'<br>현재 '+esc(current)+'</li>')
 }
 const current=s=>{const g=d.places.get(s);return esc(s)+'　'+(g?.n36||0)+'철 · '+(g?.q||0)+'권'};
 const html='<h3>최근 '+(z.undo?'완료 취소':'배치 완료')+'</h3><small>'+esc(when34(z.t))+' · 이 기기에서 처리한 마지막 묶음</small>'+diff36(z,true)+'<h4>현재 등록 위치</h4><p>'+current(z.src)+'<br>'+current(z.dst)+'</p><p role="status" class="'+(same===z.n&&q===z.q&&total===z.n?'ok36':'notice33')+'">도착지 유지 '+same+' / '+z.n+'철 · '+q+' / '+z.q+'권'+(z.undo?'':'<br>당시 이동 재검수 일치 '+checked+'철')+(same!==z.n||q!==z.q||total!==z.n?'<br>후속 이동·삭제·권수 변경 또는 누락을 이력에서 확인하세요.':'')+'</p><details><summary>대상 철 확인'+(total>60?' · 처음 60철':'')+'</summary><ol>'+lines.join('')+'</ol></details>';
 modal(html,[{label:'닫기',v:null}]);const h=$('#modalBox h3');h.tabIndex=-1;h.focus()
 }
}

function state33(){
 const key=uxKey()+':move33';
 if(!panel33||panel33.key!==key){
 const old=uxRead(key,{})||{};
 panel33={key,from:old.from||'',to:old.to||'',view:['plan','wait','done','review','history'].includes(old.view)?old.view:'plan',recent:Array.isArray(old.recent)?old.recent.filter(x=>typeof x==='string').slice(0,5):[],ids:new Set(),q:'',page:0,cap:'',classic:false}
 }
 return panel33
}
function remember33(p){lsSet(p.key,JSON.stringify({from:p.from,to:p.to,view:p.view,recent:p.recent}))}
function clean33(p){p.ids.clear();p.q='';p.page=0;p.cap=''}
function openMove33(s){
 const p=state33();clean33(p);p.from=s==='(서가 없음)'?'':s;p.to='';p.view='plan';p.classic=false;go('move');window.scrollTo(0,0)
}
function moveData33(){
 const places=new Map(),wait=new Map(),done=new Map(),kids=new Map(),reserved=new Map(),blocked=new Set([...M.conflicts,...(M.fconf||[])].map(a=>a.id));
 function get(s){if(!places.has(s))places.set(s,{rows:[],q:0,skip:0});return places.get(s)}
 function add(map,k,x){if(!map.has(k))map.set(k,[]);map.get(k).push(x)}
 for(const x of Object.values(M.shelves))if(!x.del)get(x.id);
 let pending=0,finished=0;
 for(const x of I.values()){
 if(x.del)continue;
 if(x.ledOf){add(kids,x.ledOf,x);if(x.to||x.hold||blocked.has(x.id))blocked.add(x.ledOf);continue}
 const src=locOf(x)||'',g=get(src),ok=!isLed(x)||x.chk==='있음'||x.chk==='위치다름'&&x.real;
 if(ok){g.q+=qtyOf(x);g.n36=(g.n36||0)+1}
 if(!ok||x.hold||blocked.has(x.id)){g.skip++;blocked.add(x.id)}
 if(x.to){get(x.to);const k=JSON.stringify([mvFromOf(x)||'',x.to]);if(x.mvd){add(done,k,x);finished++}else{add(wait,k,x);pending++;reserved.set(x.to,(reserved.get(x.to)||0)+qtyOf(x))}}
 if(ok&&(!x.to||x.mvd)&&!blocked.has(x.id))g.rows.push(x)
 }
 return {places,wait,done,kids,reserved,blocked,pending,finished}
}
const route33=(a,b)=>JSON.stringify([a,b]);
const title33=x=>String(titleV(x)||'(제목 없음)');
const from33=s=>s||'서가 미지정';
function renderMove(){
 if(!M)return;
 const p=state33(),el=$('#move33'),old=$('#mvBody');
 el.hidden=false;old.hidden=!p.classic;
 if(p.classic){
 el.innerHTML='<div class="mHead33"><button class="btn" id="simple33">← 서가 이동으로</button><b>서가 통째로 · 상자 옮기기</b></div>';
 status28();$('#simple33').onclick=()=>{p.classic=false;renderMove();window.scrollTo(0,0)};renderClassic33();return
 }
 old.replaceChildren();
 const d=moveData33(),names=[...d.places.keys()].sort(ncmp),v=p.view,plan=v==='plan',waiting=v==='wait',map=waiting?d.wait:d.done;
 p.waitCount=d.pending;p.doneCount=d.finished;status28();const place=s=>d.places.get(s)||{q:0,skip:0,rows:[]};
 if((!p.from||!d.places.has(p.from))&&!map.has(route33(p.from,p.to))/* v143: 등록 안 된 서가가 다 옮겨져 비면 방금 옮긴 경로를 버리고 다른 경로를 보여 줬음 */)p.from=[CKS.shelf,curShelf()].find(s=>s&&place(s).rows.length)||names.find(s=>place(s).rows.length)||names[0]||'';
 let routes=plan||v==='review'||v==='history'?[]:[...map.keys()].sort(ncmp);
 if(!plan&&routes.length&&!map.has(route33(p.from,p.to))){[p.from,p.to]=JSON.parse(routes.find(k=>JSON.parse(k)[0]===p.from)||routes[0]);clean33(p)}
 if(plan&&p.from===p.to)p.to='';
 const source=place(p.from);
 const aux=v==='history'||v==='review';const all=aux?[]:(plan?source.rows:map.get(route33(p.from,p.to))||[]).slice().sort((a,b)=>v==='done'?b.mvd-a.mvd:(plan?ordOf136(a)-ordOf136(b):toOrd136(a)-toOrd136(b))||ncmp(a.id,b.id));
 const available=new Set(all.filter(x=>!d.blocked.has(x.id)||!plan).map(x=>x.id));
 for(const id of p.ids)if(!available.has(id))p.ids.delete(id);
 remember33(p);
 const select=aux?'':plan?names.map(s=>'<option '+(s===p.from?'selected':'')+' value="'+esc(s)+'">'+esc(from33(s))+' · '+place(s).rows.length+'철</option>').join(''):routes.map((k,i)=>'<option value="'+i+'" '+(route33(p.from,p.to)===k?'selected':'')+'>'+esc(JSON.parse(k).map(from33).join(' → '))+' · '+map.get(k).length+'철</option>').join('');
 el.innerHTML=`<div class="mHead33"><h2>서가 이동</h2><span class="hint33 step67">${plan?'① 지금 있는 서가 → ② 옮길 철 → ③ 옮길 서가 → 저장':waiting?'실제로 옮긴 철을 고르고 [옮겼습니다]를 누르세요':v==='done'?'옮긴 기록입니다. 잘못 누른 것만 취소하세요':''}</span></div>
 <div class="flow33">${[['plan','계획 세우기'],['wait','옮길 차례 '+d.pending],['done','옮김 완료 '+d.finished]]/* v73: 안쪽 단계(①어디서 ②옮길 철 ③어디로)와 번호가 겹쳐 두 벌로 보였음 → 위 단계는 이름만 */.map(([k,l])=>'<button data-mode33="'+k+'" aria-pressed="'+(v===k)+'">'+l+'</button>').join('')}</div>
 <div id="main34"></div><div class="grid33"><div class="card33">
 <label class="label33" for="src33">${plan?'① 어디서 옮기나요 · 지금 있는 서가':'어디서 → 어디로'}</label>
 <select id="src33" ${select?'':'disabled'}>${select||'<option>해당하는 서가 없음</option>'}</select>
 <p class="hint33">${plan?'② 옮길 철을 고르세요.'+(source.skip?' 아직 점검하지 않았거나 없음·보류인 '+source.skip+'철은 빠져 있습니다.':''):waiting?'옮길 서가에 실제로 놓은 철만 고르세요.':'잘못 누른 철은 실물을 제자리에 돌려놓은 뒤 완료를 취소하세요.'}</p>
 <div class="find33"><input type="search" id="q33" aria-label="이동할 철 검색" placeholder="연번 · 제목 · 부서 · 관리번호" value="${esc(p.q)}"><button id="bulk33" class="btn s">검색 결과 선택</button></div>
 <div id="page33"></div><div id="hidden35" hidden><span role="status"></span><button type="button" class="btn s">검색 밖 선택 해제</button></div><div id="rows33"></div>
 </div><aside class="card33">
 ${plan?`<label class="label33" for="to33">③ 어디로 옮기나요 · 옮길 서가</label>
 <input id="to33" list="places33" placeholder="아래에서 고르거나 서가 번호 입력" value="${esc(p.to)}" autocomplete="off">
 <datalist id="places33">${names.filter(s=>s&&s!==p.from).map(s=>'<option value="'+esc(s)+'"></option>').join('')}</datalist>
 <div class="suggest33">${aux?"":[...new Set([...p.recent,...names.filter(s=>!place(s).q).slice(0,5),...names.slice(0,5)])].filter(s=>s&&s!==p.from&&names.includes(s)).slice(0,4).map(s=>'<button data-target33="'+esc(s)+'">'+esc(s)+'</button>').join('')}</div>
 <button class="btn" id="map34">배치도에서 고르기</button>`:'<b class="label33">'+(waiting?'옮길 서가':'옮긴 기록')+'</b>'}
 <div id="review33"></div>
 <div class="actions33"><button id="apply33" class="btn p"></button>${waiting?'<button id="cancel33" class="btn">고른 계획 취소</button>':''}</div>
 ${plan?`<details class="cap67"${p.cap?' open':''}><summary>칸에 들어가는 권 수 넘는지 확인 (선택)</summary><label class="hint33" for="cap33">옮길 칸에 들어가는 권 수</label><input id="cap33" type="number" min="1" step="1" inputmode="numeric" placeholder="적으면 넘칠 때 알려 줍니다" value="${esc(p.cap)}"></details>`:''}
 <p class="hint33">${plan?'계획만 저장하면 위치는 그대로입니다. 실제로 옮긴 뒤 [옮겼습니다]를 눌러야 위치가 바뀝니다. 대장에 적힌 원래 서가 번호는 그대로 남습니다.':waiting?'[옮겼습니다]를 누르면 철의 위치가 옮길 서가로 바뀝니다.':'완료를 취소하면 ‘옮길 차례’로 돌아갑니다.'}</p>
 </aside></div>
 <div class="more67"><span class="hint33">그 밖의 기능</span><div class="nav34"><button class="btn" data-mode33="review" aria-pressed="${v==='review'}">옮긴 뒤 다시 확인</button><button class="btn" data-mode33="history" aria-pressed="${v==='history'}">이동 기록</button><button class="btn" id="advanced33">서가 통째로 · 상자 옮기기</button><button id="sheet33" class="btn" ${d.pending+d.finished?'':'disabled'}>이동 지시서 엑셀</button></div></div>`;/* v67: 처음 쓰는 사람 기준으로 다시 놓음 — 위에 있던 보조 단추 6개(입력으로·고급·배치도·재검수·이동 이력·지시서)를 아래 ‘그 밖의 기능’으로, 배치도는 ③ 옮길 서가 옆으로. 탭 S7+ 가로에서 철 목록과 저장 단추가 첫 화면에 보이게 함 */
 async function change(fn){if(lock33)return;if(p.ids.size&&!await ask61('선택한 '+p.ids.size+'철을 해제하고 전환할까요?',{ok:'해제하고 전환'})){renderMove();return}clean33(p);fn();renderMove();
 if((p.view==='review'||p.view==='history')&&!p.classic&&innerWidth<=900){
 const bar=$('.flow33',el),current=$('[data-mode33][aria-pressed=true]',el);
 current?.focus({preventScroll:true});bar?.scrollIntoView({block:'start'})
 }else window.scrollTo(0,0)}
 receipt36(d);$('#advanced33').onclick=()=>change(()=>p.classic=true);
 $$('[data-mode33]',el).forEach(b=>b.onclick=()=>{if(v!==b.dataset.mode33)change(()=>{p.page35=0;p.view=b.dataset.mode33;p.query34='';if(v==='review'&&p.view==='plan'&&p.dest34)p.from=p.dest34;p.dest34=p.to;p.filter34='미검수';if(p.view==='plan'){if(v==='done'&&p.to)p.from=p.to;p.to=''}})});
 if($('#map34'))$('#map34').onclick=()=>map34(p,d,(from,to)=>{
 const use=()=>{p.view='plan';p.from=from;p.to=to;p.cap=''};
 if(plan&&from===p.from){use();renderMove()}else change(use)
 });
 if(v==='review'||v==='history'){$('.grid33',el).remove();panel34(p,d,el);return}
 $('#src33').onchange=e=>{const s=e.target.value;change(()=>{if(plan)p.from=s;else [p.from,p.to]=JSON.parse(routes[+s])})};
 const selected=()=>all.filter(x=>p.ids.has(x.id)).map(x=>I.get(x.id)); /* v136: 누른 순서가 아니라 목록 순서로(옮긴 서가에 놓을 순서가 됨) */
 const qty=a=>a.reduce((n,x)=>n+qtyOf(x),0);
 let filtered=all,match35=null;
 function rows(){
 const q=p.q.toLowerCase().trim();
 filtered=q?all.filter(x=>[x.id,x.title,x.dept,x.lsn,x.regNo,placeOf141(x)].some(v=>String(v??'').toLowerCase().includes(q))):all;
 match35=q?new Set(filtered.map(x=>x.id)):null;const size=30,n=Math.max(1,Math.ceil(filtered.length/size));p.page=Math.min(n-1,p.page);
 $('#page33').innerHTML='<span>'+filtered.length.toLocaleString()+'철 · 선택 <b id="n33"></b></span><button id="jump33" class="btn s">'+(plan?'도착지 ↓':'처리 ↓')+'</button><button class="btn s" id="clear33">선택 해제</button>'+(n>1?'<button class="btn s" id="prev33" '+(!p.page?'disabled':'')+'>이전</button>'+(p.page+1)+'/'+n+'<button class="btn s" id="next33" '+(p.page===n-1?'disabled':'')+'>다음</button>':'');
 $('#jump33').onclick=()=>{$('#move33 aside').scrollIntoView({block:'start'})};$('#clear33').onclick=()=>{p.ids.clear();rows()};
 if(n>1)for(const [id,step] of [['prev33',-1],['next33',1]])$('#'+id).onclick=()=>{p.page+=step;rows();$('#page33').scrollIntoView({block:'center'})};
 $('#rows33').scrollTop=0;$('#rows33').innerHTML=filtered.slice(p.page*size,(p.page+1)*size).map(x=>`<label class="pick33"><input type="checkbox" data-row33="${esc(x.id)}" ${p.ids.has(x.id)?'checked':''} ${plan&&d.blocked.has(x.id)?'disabled':''}><span>${badge37(x)}<small>${isLed(x)?'연번 '+esc(x.lsn??x.n)+' · ':''}${esc(x.id)} · ${esc(x.dept||'')} ${esc(yrs(x))}</small><strong>${esc(title33(x))}</strong><small>${(z=>z?'<b>'+esc(z)+'</b> · ':'')(waiting&&planPl144(x)?'놓을 칸 '+planPl144(x):placeOf141(x))}${v==='done'?esc(x.mvBy||'')+' · '+esc(fmtT(x.mvd)):d.blocked.has(x.id)?'점검 상태·충돌 확인 필요':isLed(x)?esc(x.chk||'미점검')+' · 대장 '+esc(x.shelf||'-'):'대장 외'}${hasPack(x)?' · 상자 '+esc(packOf(x)):''}</small></span><b>${qtyOf(x)}권</b></label>`).join('')||'<p class="hint33">'+(q?'검색 결과가 없습니다.':plan?'선택할 철이 없습니다. 점검 상태와 배치 대기를 확인하세요.':waiting?'배치를 기다리는 철이 없습니다.':'아직 완료된 이동이 없습니다.')+'</p>';
 $('#bulk33').disabled=!filtered.length;$('#bulk33').textContent=q?'검색 결과 선택':'전체 선택';
 review()
 }
 $('#rows33').onchange=e=>{const k=e.target.dataset.row33;if(k){if(e.target.checked)p.ids.add(k);else p.ids.delete(k);review()}};
 $('#bulk33').onclick=async()=>{if(filtered.length>30&&!await ask61('다른 페이지를 포함해 '+filtered.length+'철을 선택할까요?',{ok:'모두 선택'}))return;let skip67=0;filtered.forEach(x=>{if(plan&&d.blocked.has(x.id))skip67++;else p.ids.add(x.id)});/* v67 M4: 점검·충돌 확인이 필요한 철이 하나라도 섞이면 전체 선택 뒤 저장 단추가 꺼지고, 어느 철인지 알 길이 없었음 → 그런 철은 빼고 고르고 몇 철인지 알림 */if(skip67)toast('점검 결과나 충돌을 먼저 확인해야 하는 '+skip67+'철은 빼고 골랐습니다','n');rows()};
 let timer35;$('#q33').oninput=e=>{p.q=e.target.value;p.page=0;clearTimeout(timer35);if(all.length<2000)return rows();
 $('#bulk33').disabled=true;$('#apply33').disabled=true;if(waiting)$('#cancel33').disabled=true;
 const field=e.target;
 timer35=setTimeout(()=>{if(field.isConnected)rows()},120)};
 if(plan){
 $('#to33').oninput=e=>{p.to=e.target.value.trim();review()};
 $('#cap33').oninput=e=>{p.cap=e.target.value;review()};
 $$('[data-target33]',el).forEach(b=>b.onclick=()=>{$('#to33').value=p.to=b.dataset.target33;review()})
 }
 function review(){
 const a=selected(),q=qty(a),to=p.to,g=place(to),incoming=d.reserved.get(to)||0,total=g.q+incoming+(plan?q:0),blocked=a.some(x=>d.blocked.has(x.id));
 let err='';
 if(!p.from)err=plan?'서가가 적히지 않은 철입니다. [입력]이나 [목록 정리]에서 서가를 먼저 적으세요.':'서가가 적히지 않은 철의 계획입니다. [고른 계획 취소]로 지운 뒤 서가를 먼저 적으세요.';/* v67 M5 */
 else if(!to)err='③ 옮길 서가를 고르세요.';
 else if(to===p.from)err='지금 있는 서가와 옮길 서가가 같습니다.';
 else if(to.length>80||BADK.has(to)||Object.hasOwn(Object.prototype,to)||/[<>~～,→\x00-\x1f]/.test(to)||to==='(서가 없음)')err='서가번호 한 개를 입력하세요.';
 else if(plan&&!d.places.has(to)&&near67(to,names))err='이미 있는 서가 ‘'+near67(to,names)+'’와 같은 번호로 보입니다. 아래 단추로 바꾸세요.';/* v67 M1: 5-1처럼 자릿수만 다르게 치면 05-01과 다른 새 서가가 조용히 생겼음 */
 else if(plan&&!d.places.has(to)&&shelfBad22(to))err=shelfBad22(to);/* v67 M1: 새 서가는 [서가·칸]과 같은 규칙(20자, 숫자나 영문 포함, 따옴표·& 금지)으로 봄 */
 else if(blocked)err='점검 결과 또는 충돌을 먼저 확인하세요.';
 else if(plan&&($('#cap33').validity.badInput||p.cap&&(!Number.isSafeInteger(+p.cap)||+p.cap<=0)))err='칸에 들어가는 권 수는 1 이상의 숫자로 적으세요.';
 else if(plan&&p.cap&&total>+p.cap)err='칸에 들어가는 권 수보다 '+(total-Number(p.cap))+'권 많습니다.';
 const text=a.length.toLocaleString()+'철 · '+q.toLocaleString()+'권';
 $('#n33').textContent=text;
 const outside=match35?a.filter(x=>!match35.has(x.id)):[];
 const warning=$('#hidden35');warning.hidden=!outside.length;
 if(outside.length){$('span',warning).textContent='선택 중 '+outside.length+'철은 검색 결과 밖에 있습니다.';$('button',warning).onclick=()=>{outside.forEach(x=>p.ids.delete(x.id));rows()}}
 $('#review33').innerHTML='<div class="path33"><b>'+esc(from33(p.from))+'</b><span>→</span><b>'+esc(to||'도착지')+'</b></div><strong>'+text+' 선택</strong>'+
 (to&&plan?'<p>옮긴 뒤 이 서가 <b>'+total.toLocaleString()+'권</b> <span class="hint33">(지금 '+g.q+' + 옮길 차례 '+incoming+' + 고른 '+q+')</span></p>'+(g.skip?'<p class="notice33">이 서가에 점검 안 됨·없음·보류인 철이 있습니다. 따로 확인하세요.</p>':'')+(!M.shelves[to]||M.shelves[to].del?'<p class="notice33">새 서가로 등록됩니다.</p>':''):'')+
 (a.length&&err?'<p role="alert" class="notice33">'+esc(err)+'</p>':!a.length?'<p class="hint33">② 왼쪽에서 '+(plan?'옮길':p.view==='done'?'완료를 취소할':'옮긴')+' 철을 고르세요.</p>':'');
 /* v67: 옮기기 전·후 표는 저장 전 확인 창에서 보여 줌(여기 있으면 카드가 길어져 태블릿에서 저장 단추가 화면 밖으로 밀렸음) */
 {const n67=plan&&to&&!d.places.has(to)?near67(to,names):'';if(n67){$('#review33').insertAdjacentHTML('beforeend','<button type="button" class="btn" id="near67">‘'+esc(n67)+'’로 바꾸기</button>');$('#near67').onclick=()=>{$('#to33').value=p.to=n67;review()}}}
 $('#jump33').disabled=!a.length;$('#apply33').disabled=!!err||!a.length||lock33;
 $('#apply33').textContent=(a.length?a.length.toLocaleString()+'철 ':'')+(plan?'계획 저장':waiting?'옮겼습니다 (완료)':'완료 취소');
 if(waiting)$('#cancel33').disabled=!a.length||lock33;
 return !err&&a.length
 }
 async function run(action){
 if(lock33||READONLY||LOCK_LOST||busyImport||!p.ids.size)return;
 if(action!=='cancel'&&!review())return;
 const a=selected(),orig=ver,base=M,to=p.to,from=p.from,kind=action==='plan'?'계획 저장':action==='wait'?'옮김 완료':action==='cancel'?'계획 취소':'완료 취소';
 const msg=action==='plan'?'[계획 저장]은 위치를 바꾸지 않습니다. 실물을 옮긴 뒤 ‘옮길 차례’에서 [옮겼습니다]를 누르세요. 이미 옮겼으면 [이미 옮겼습니다]를 누르세요.':action==='wait'?'실물을 옮길 서가에 놓았는지 확인하세요.':action==='done'?'실물을 원래 서가로 되돌렸는지 확인하세요. 기록은 ‘옮길 차례’로 돌아갑니다.':'고른 철의 계획만 지웁니다. 지금 위치는 바뀌지 않습니다.';
 const destNew=plan&&(!M.shelves[to]||M.shelves[to].del),pack=a.some(hasPack),signed=[from,to].some(s=>['승인','요청'].includes(M.shelves[s]?.sign?.state));
 const z=action==='cancel'?null:compare36(from,to,d,a,action);
 const pls144=action==='wait'?[...new Set(a.map(planPl144))]:[],m144=/^(.*?)\s*(?:(\d+)칸)?$/.exec(pls144.length===1?pls144[0]:'');
 const ok=await modal('<h3>'+kind+'</h3><div class="path33"><b>'+esc(from)+'</b> → <b>'+esc(to)+'</b></div><p><b>'+a.length+'철 · '+qty(a)+'권</b> '+(match35&&a.some(x=>!match35.has(x.id))?' · 검색 밖 '+a.filter(x=>!match35.has(x.id)).length+'철 포함':'')+(destNew?' · 새 서가 생성':'')+'</p><p>'+msg+'</p>'+(z?diff36(z):'')+(pack?'<p class="notice33">상자에 담긴 철이 있습니다. 상자 자체를 옮기려면 고급 · 상자에서 처리하세요.</p>':'')+(signed?'<p class="notice33">이미 승인·요청된 서가는 재검토로 바뀝니다.</p>':'')+(action==='plan'||action==='wait'?'<div class="pl143"><label class="fld">'+(action==='plan'?'놓을 칸':'놓은 칸')+' (선택)<input id="lv143" type="number" min="1" step="1" inputmode="numeric" placeholder="예: 2" value="'+esc(m144[2]||'')+'"></label><label class="fld">면 (선택)<input id="sd143" maxlength="12" placeholder="예: A면" value="'+esc(m144[1]||'')+'"></label><p class="hint33">'+(pls144.length>1?'계획한 칸이 철마다 다릅니다. 비워 두면 철마다 계획한 칸을 적고, 적으면 모두 그 칸으로 적습니다.':a.length>1?'고른 '+a.length+'철에 모두 같은 칸을 적습니다. 칸이 다르면 나눠서 옮기세요.':'옮길 서가의 몇 번째 칸인지 적습니다.')+'</p></div>':'')+'<label class="fld">이동 사유·방법 (선택)<input id="memo34" maxlength="300" placeholder="예시  보존기간별 재배치 · 3번 상자"></label><details><summary>선택 내역 확인</summary>'+a.slice(0,60).map(x=>'<p>'+esc(x.id)+' · '+esc(title33(x))+'</p>').join('')+(a.length>60?'앞 60철 표시':'')+'</details>',[{label:'취소',v:null},...(action==='plan'?[{label:'이미 옮겼습니다 (바로 완료)',v:2}]:[]),{label:kind,v:1,cls:action==='cancel'||action==='done'?'w':'p'}]);/* v67: 계획 저장 → 옮길 차례에서 같은 철을 다시 골라 완료, 두 번 하던 것을 이미 옮긴 경우 한 번에 */
 if(!ok||lock33)return;
 const note67=$('#memo34')?.value.trim()||'',lv143=$('#lv143')?.value.trim()||'',sd143=$('#sd143')?.value.trim()||'';
 if($('#lv143')?.validity.badInput||lv143&&!/^[1-9]\d*$/.test(lv143))return toast('칸은 1, 2처럼 숫자로 적으세요','w');
 const pl143=[sd143,lv143&&lv143+'칸'].filter(Boolean).join(' ');
 if(READONLY||LOCK_LOST||busyImport||M!==base||ver!==orig||TAB!=='move')return toast(why131(),'w');
 lock33=true;
 try{
 await flush();
 if(saveErr||STORE_BAD||pendItems.size||metaUns&&mode==='idb'||M!==base||ver!==orig||LOCK_LOST||busyImport||TAB!=='move')throw Error('저장 상태 또는 작업 변경 확인 필요');
 const stage=stage33(a,action,from,to,d,note67,pls144.length>1&&!pl143?null:pl143);
 if(z&&action!=='plan'){
 z.batch=uid();
 for(const x of a){const y=stage.items.get(x.id),event=y.moves34.at(-1);
 if(locOf(y)!==z.dst||event.to!==z.dst||event.from!==z.src)throw Error('배치 결과와 예상 경로가 다릅니다');
 event.batch36=z.batch;z.t=event.t}
 }
 await commitStage(stage);
 if(z?.batch)lsSet(uxKey()+':receipt36',JSON.stringify(z));
 let now67=false;
 if(action==='plan'&&ok===2){/* v67: 방금 저장한 계획을 이어서 완료로. 실패하면 계획만 남고 ‘옮길 차례’에서 다시 누르면 됨 */
  const d2=moveData33(),a2=a.map(x=>I.get(x.id)),z2=compare36(from,to,d2,a2,'wait'),st2=stage33(a2,'wait',from,to,d2,note67,pl143);
  z2.batch=uid();for(const x of a2){const y=st2.items.get(x.id),event=y.moves34.at(-1);if(locOf(y)!==z2.dst||event.to!==z2.dst||event.from!==z2.src)throw Error('옮긴 결과가 예상과 다릅니다. 계획은 저장했으니 [옮길 차례]에서 다시 눌러 주세요');event.batch36=z2.batch;z2.t=event.t}
  await commitStage(st2);lsSet(uxKey()+':receipt36',JSON.stringify(z2));now67=true}
 clean33(p);
 p.recent=[to,...p.recent.filter(s=>s!==to)].slice(0,5);
 p.view=now67?'done':plan?'wait':action==='done'?'wait':action==='cancel'?'plan':'done';
 if(plan&&!now67)for(const x of a)p.ids.add(x.id);/* v67: 계획을 저장하면 ‘옮길 차례’에서 그 철이 이미 골라져 있어 [옮겼습니다]만 누르면 됨 */
 remember33(p);toast(now67?'옮김 완료 · '+a.length+'철 저장됨':kind+' · '+a.length+'철 저장됨'+(plan?' — 실제로 옮긴 뒤 [옮겼습니다]를 누르세요':''));
 }catch(e){stopWait();console.warn(e);toast('변경을 저장하지 못했습니다 · '+(/[가-힣]/.test(e&&e.message||'')?e.message:'다시 시도해 주세요'),'w')/* v67: 영어 오류 문구가 그대로 나올 수 있었음 */}
 finally{lock33=false;if(TAB==='move'){renderMove();status28();window.scrollTo(0,0)}}
 }
 $('#apply33').onclick=()=>run(v);if(waiting)$('#cancel33').onclick=()=>run('cancel');
 $('#sheet33').onclick=moveXlsx;rows()
}
function stage33(rows,action,from,to,d,note='',pl=null){
 const base=M,old=I,meta=clone(M),items=new Map(I),ids=new Set(),t=now();
 function copy(x){if(ids.has(x.id))throw Error('중복 선택');const it=clone(x);items.set(it.id,it);ids.add(it.id);return it}
 function finish(x){versionItem(x);for(const s of [x.shelf,x.real,x.to,from,to])if(s)invalidate(s)}
 try{
 M=meta;I=items;
 if(action==='plan'&&(!M.shelves[to]||M.shelves[to].del))M.shelves[to]=shNew(to,t,Object.keys(M.shelves).length,M.shelves[to]);
 for(const a of rows){
 if(!a||a.del||old.get(a.id)!==a||a.ledOf||(action==='plan'?locOf(a)!==from||!!a.to&&!a.mvd:mvFromOf(a)!==from||!!a.mvd!==(action==='done')||a.to!==to))throw Error('이동 대상이 달라졌습니다');
 const x=copy(a);
 record34(x,action,from,to,'서가 이동',note,t,pl);
 if(action==='wait'||action==='done'){
 const done=action==='wait';
 for(const a2 of d.kids.get(a.id)||[]){const child=copy(a2);if(done&&ordAt136(child,to)!=null)setOrd136(child,to,null,t);/* v136: 권별 철은 대장 철을 따라감 */setF(child,'shelf',done?to:from,t);setPl143(child,placeOf141(x),t);push34(child,done?'move':'undo',done?from:to,done?to:from,'권별 이동 · '+x.id,{note,ref:x.leg34},t);finish(child)}
 }
 finish(x)
 }
 return {meta,items,ids}
 }finally{I=old;M=base}
}

function renderClassic33(){if(!M)return;const box=$('#mvBody');
  const P=movePlanned();const done=P.filter(x=>x.mvd).length;const froms=[...new Set(P.map(mvFromOf).filter(Boolean))].sort(ncmp);
  const tos=new Set(P.map(x=>x.to));
  if(!MV.from||!froms.includes(MV.from))MV.from=froms.find(f=>P.some(x=>mvFromOf(x)===f&&!x.mvd))||froms[0]||'';
  const cur=P.filter(x=>mvFromOf(x)===MV.from).sort((a,b)=>ncmp(a.to,b.to)||toOrd136(a)-toOrd136(b)),no136=putNo136(P);
  const shown=cur.filter(x=>MV.flt==='all'||(MV.flt==='left'?!x.mvd:!!x.mvd));
  const fk=$('#mvFk')?$('#mvFk').value:'';
  box.innerHTML=`<div class="pan"><h2 style="margin-top:0">이동 (서가에서 다른 서가로)</h2>
    <p class="sm">먼저 <b>어디서 어디로</b> 옮길지 계획을 만들고, 옮기면서 철마다 [옮김]을 누릅니다. ${LG()?'대장 철은 대장의 서가번호를 그대로 두고 ‘옮긴 곳’을 따로 적습니다 (점검 결과 엑셀에서 서가번호를 옮긴 곳으로 바꿔 낼 수 있음).':'옮긴 철의 서가번호는 옮긴 곳으로 바뀝니다 (취소하면 되돌림).'}</p>
    ${!P.length?'<p class="sm mut" style="margin:6px 0 0">아직 계획이 없습니다. 아래 ① 또는 ②로 계획을 만드세요.</p>':''}<div class="kpis${P.length?'':' hide'}"><div class="kpi"><b>${P.length.toLocaleString()}</b><span>계획한 철</span></div><div class="kpi"><b>${done.toLocaleString()}</b><span>옮김</span></div><div class="kpi"><b>${(P.length-done).toLocaleString()}</b><span>남음</span></div><div class="kpi"><b>${froms.length} → ${tos.size}</b><span>보낼 서가 → 받을 서가</span></div></div></div>
   <div class="grid2">
    <div class="pan"><h3 style="margin-top:0">계획 ① 서가 통째로</h3>
     <p class="xs mut" style="margin:0 0 6px">한 줄에 하나: <b>보낼 서가 &gt; 받을 서가</b>. 범위도 됩니다(칸 수가 같아야 함).</p>
     <textarea id="mvPairs" rows="4" placeholder="${egShelf('01-04 > 05-01&#10;01-05~01-08 > 05-02~05-05')}">${esc(MV.pairs||'')}</textarea>
     <div class="row" style="margin-top:6px"><button class="btn p" id="mvPairGo">계획에 넣기</button></div><div id="mvPairMsg" class="sm" style="margin-top:6px"></div></div>
    <div class="pan"><h3 style="margin-top:0">계획 ② 골라서 차례로 채우기</h3>
     <div class="grid2"><label class="fld"><span>옮길 철이 있는 서가 (비우면 전체)</span><input id="mvFrom" placeholder="${egShelf('예: 01-01~03-08 또는 01')}" value="${esc(MV.f||'')}"></label>
      <label class="fld"><span>순서</span><select id="mvSort"><option value="shelf">지금 서가 순서 그대로</option><option value="dts">부서 → 단위과제 → 보존기간 → 종료연도</option>${soOptions()}</select></label></div>
     <div class="grid2"><label class="fld"><span>이것만 (걸러내기)</span><select id="mvFk"><option value="">(걸러내지 않음)</option>${['dept','task','ret','y2',...(LG()?['chk']:[])].map(k=>`<option value="${k}" ${fk===k?'selected':''}>${SK[k][0]}</option>`).join('')}</select></label><label class="fld"><span>값</span><select id="mvFv"></select></label></div>
     <div class="grid2"><label class="fld"><span>받을 서가</span><input id="mvTo" placeholder="예: 05-01~05-12" value="${esc(MV.t||'')}"></label><label class="fld"><span>한 칸에 권 수</span><input id="mvCap" inputmode="numeric" value="${esc(MV.c||'40')}"></label></div>
     <div class="row" style="margin-top:6px"><button class="btn" id="mvPrev">미리 보기</button><button class="btn p" id="mvFillGo" disabled>계획에 넣기</button></div>
     <div id="mvPrevBox" class="sm" style="margin-top:6px"></div></div>
   </div>
   <div class="pan"><h3 style="margin-top:0">옮기면서 체크 (이동 지시서)</h3>
    ${P.length?`<div class="ibar ckbar"><div class="grp"><label for="mvSel">보낼 서가</label><button class="btn s" id="mvP">◀</button><select id="mvSel">${froms.map(f=>{const a=P.filter(x=>mvFromOf(x)===f);const d=a.filter(x=>x.mvd).length;return `<option value="${esc(f)}" ${f===MV.from?'selected':''}>${esc(f)} · ${d}/${a.length}${d===a.length?' ✓':''}</option>`}).join('')}</select><button class="btn s" id="mvN">▶</button></div>
     <div class="grp chips">${[['left','남은 것'],['done','옮긴 것'],['all','전체']].map(([k,l])=>`<button type="button" class="chip sm" data-mf="${k}" aria-pressed="${MV.flt===k}">${l}</button>`).join('')}</div>
     <div class="grp" style="margin-left:auto"><button class="btn s" id="mvAll" ${cur.some(x=>!x.mvd)?'':'disabled'}>이 서가 남은 ${cur.filter(x=>!x.mvd).length}철 모두 옮김</button></div></div>
     <p class="xs mut" style="margin:4px 0">놓을 순서는 받을 서가에 이미 있던 철 뒤부터 셉니다.</p>
     <table class="t mvtab"><thead><tr><th>옮김</th><th>기록물철</th><th>보낼 → 받을</th></tr></thead><tbody>${shown.map(x=>`<tr data-id="${esc(x.id)}" class="${x.mvd?'mvd':''}"><td><button type="button" class="btn s ${x.mvd?'p':''}" data-mv aria-pressed="${!!x.mvd}">${x.mvd?'✓ 옮김':'옮김'}</button></td><td><b>${esc(titleV(x))||'(제목 없음)'}</b><div class="xs mut">놓을 순서 ${no136.get(x.id)} · ${isLed(x)?'연번 '+esc(x.lsn??''):'<span class="idt">'+esc(x.id)+'</span>'} · ${esc(x.dept||'')} · ${esc(x.y2||x.y1||'')} · ${esc(retL(x.ret))}${x.mvd?` · ${fmtT(x.mvd).slice(5)} ${esc(x.mvBy||'')}`:''}</div></td><td class="nw"><b>${esc(mvFromOf(x))}</b> → <b>${esc(x.to)}</b> <button type="button" class="btn s" data-un title="이 철 계획 빼기" ${x.mvd?'disabled':''}>빼기</button></td></tr>`).join('')||'<tr><td colspan="3" class="sm mut">이 보기에 맞는 철이 없습니다.</td></tr>'}</tbody></table>`:'<p class="sm mut">아직 계획이 없습니다. 위 ①이나 ②로 만드세요.</p>'}
    <div class="row" style="margin-top:10px"><button class="btn" id="mvXlsx" ${P.length?'':'disabled'}>이동 목록 엑셀 (지시서)</button><button class="btn w" id="mvClear" ${P.some(x=>!x.mvd)?'':'disabled'}>아직 안 옮긴 계획 모두 지우기</button></div></div>`;
  /* 계획 ① */
  $('#mvPairs').onkeydown=e=>e.stopPropagation();
  /* v39: 다른 버튼·거르기로 화면을 다시 그리면 아직 넣지 않은 계획 ①·② 글이 사라졌음 → MV에 둠 */
  $('#mvPairs').oninput=e=>MV.pairs=e.target.value;$('#mvFrom').oninput=e=>MV.f=e.target.value.trim();$('#mvTo').oninput=e=>MV.t=e.target.value.trim();$('#mvCap').oninput=e=>MV.c=e.target.value.trim();
  $('#mvPairGo').onclick=()=>{if(ro65())return; /* v85: 읽기 전용·합치는 중에는 저장되지 않으므로 막음 */snapTake('이동 계획 전');const r=planPairs($('#mvPairs').value);$('#mvPairMsg').innerHTML=(r.rep.length?r.rep.map(esc).join('<br>'):'')+(r.bad.length?`<div class="warnbox">알아보지 못한 줄: ${r.bad.map(esc).join(' / ')}</div>`:'');if(r.n){toast(`${r.n}철을 계획에 넣었습니다`);MV.pairs='';const m=$('#mvPairMsg').innerHTML;renderMove();$('#mvPairMsg').innerHTML=m}};
  /* 계획 ② */
  const fillFv=()=>{const k=$('#mvFk').value;const s=$('#mvFv');if(!k){s.innerHTML='<option value="">—</option>';s.disabled=true;return}s.disabled=false;
    const c=new Map();for(const x of movable())if(!x.mvd){const v=skLabel(k,x);c.set(v,(c.get(v)||0)+1)}
    s.innerHTML=[...c.entries()].sort((a,b)=>ncmp(a[0],b[0])).map(([v,n])=>`<option value="${esc(v)}">${esc(v||'(빈 값)')} · ${n}철</option>`).join('')};
  fillFv();$('#mvFk').onchange=fillFv;
  let last=null;
  const opt=()=>({from:$('#mvFrom').value.trim(),to:$('#mvTo').value.trim(),cap:$('#mvCap').value.trim(),sort:$('#mvSort').value,fk:$('#mvFk').value,fv:$('#mvFv').value});
  $('#mvPrev').onclick=()=>{const o=opt();MV.f=o.from;MV.t=o.to;MV.c=o.cap;const r=planFill(o);last=null;$('#mvFillGo').disabled=true;
    if(r.err){$('#mvPrevBox').innerHTML=`<div class="warnbox">${esc(r.err)}</div>`;return}
    if(!r.n){$('#mvPrevBox').innerHTML='<div class="warnbox">조건에 맞는 철이 없습니다 (이미 옮긴 철·대장 ‘없음’은 빠짐).</div>';return}
    last={o,r};$('#mvFillGo').disabled=false;const stay136=r.plan.reduce((m,[s,a])=>m+a.filter(x=>locOf(x)===s).length,0);
    $('#mvPrevBox').innerHTML=`<p><b>${r.n.toLocaleString()}철${r.nv>r.n?` (${r.nv.toLocaleString()}권)`:''}</b> → 받을 서가 ${r.T.length}칸 (칸마다 ${r.cap}권까지${r.nv>r.n?', 여러 권인 철은 권 수만큼':''}${r.had?`, 이미 있거나 올 예정인 ${r.had.toLocaleString()}권을 뺀 자리에`:''}). 받을 서가에 이미 있던 철 뒤에 이 순서로 놓습니다${stay136?` · 이미 받을 서가에 있는 ${stay136}철은 그 자리에 둡니다`:''}${r.left?` · <b class="warn">${r.left}철(${r.leftV}권)은 자리가 모자라 계획에 들어가지 않습니다</b>`:''}${r.plan.length<r.T.length?` · 이번에 넣지 않는 칸 ${r.T.length-r.plan.length}`:''}</p>
     <div class="scroll" style="max-height:260px"><table class="t sm"><thead><tr><th>받을 서가</th><th>철</th><th>권</th><th>처음</th><th>끝</th></tr></thead><tbody>${r.plan.map(([s,a])=>`<tr><td class="nw"><b>${esc(s)}</b></td><td class="n">${a.length}</td><td class="n">${a.reduce((m,x)=>m+qtyOf(x),0)}</td><td>${esc(titleV(a[0]))}</td><td>${esc(titleV(a[a.length-1]))}</td></tr>`).join('')}</tbody></table></div>`};
  $('#mvFillGo').onclick=()=>{if(!last||ro65())return;if(!same(opt(),last.o)){last=null;$('#mvFillGo').disabled=true;return toast('조건이 바뀌었습니다. [미리 보기]를 다시 누르세요','n')} /* v37: 바꾸기 전 미리 보기가 들어가던 문제 */
    snapTake('이동 계획 전');const t=now();let n=0;withHeld85(()=>{for(const [s,a] of last.r.plan)for(const it0 of a){const it=I.get(it0.id);if(!it||it.del||held37().has(it.id)||locOf(it)===s)continue; /* v85: 미리 보기 뒤 합치기 등으로 바뀐 철은 지금 값으로 다시 봄 */record34(it,'plan',locOf(it),s,'순차 배치 계획','',t);markItem(it.id);n++}});
    toast(`${n}철을 계획에 넣었습니다${last.r.left?` (자리가 모자란 ${last.r.left}철은 빠짐)`:''}`);last=null;renderMove()};
  /* 체크 */
  if(P.length){const pick=v=>{MV.from=v;renderMove()};$('#mvSel').onchange=()=>pick($('#mvSel').value);
    $('#mvP').onclick=()=>{const i=froms.indexOf(MV.from);if(i>0)pick(froms[i-1])};$('#mvN').onclick=()=>{const i=froms.indexOf(MV.from);if(i<froms.length-1)pick(froms[i+1])};
    $$('[data-mf]',box).forEach(b=>b.onclick=()=>{MV.flt=b.dataset.mf;renderMove()});
    $$('tr[data-id]',box).forEach(tr=>{const it=I.get(tr.dataset.id);$('[data-mv]',tr).onclick=()=>{if(ro65())return;setMoved(it,!it.mvd);renderMove()};$('[data-un]',tr).onclick=()=>{if(ro65())return;record34(it,'cancel',locOf(it),it.to,'고급 계획');markItem(it.id);renderMove()}});
    $('#mvAll').onclick=async()=>{const L=cur.filter(x=>!x.mvd);const v=await modal(`<h3>서가 ${esc(MV.from)}의 ${L.length}철을 모두 옮김으로</h3><p class="sm">실제로 다 옮긴 뒤에만 누르세요.</p>`,[{label:'취소',v:null,cls:'p'},{label:'모두 옮김',v:1}]);if(!v||ro65())return;if(!await snapAsk115('모두 옮김 전'))return;/* v67 M6: 한꺼번에 바꾸는데 복원 지점도, 읽기 전용 확인도 없었음 */let n=0;withHeld85(()=>{for(const it of L)if(setMoved(it,true)!==false)n++});renderMove();toast(`${n}철을 옮김으로 했습니다`+(n<L.length?` · 점검 ‘없음’·충돌·보류 ${L.length-n}철은 그대로 둠`:''),n<L.length?'w':'')}}
  $('#mvXlsx').onclick=moveXlsx;bxRender();
  $('#mvClear').onclick=async()=>{const L=P.filter(x=>!x.mvd);const v=await modal(`<h3>아직 안 옮긴 계획 ${L.length}철을 지웁니다</h3><p class="sm">옮김으로 체크한 철은 그대로입니다.</p>`,[{label:'취소',v:null,cls:'p'},{label:'지우기',v:1,cls:'w'}]);if(!v||ro65())return;if(!await snapAsk115('계획 모두 지우기 전'))return;/* v67 M6 */const t=now();for(const it of L){record34(it,'cancel',locOf(it),it.to,'고급 계획','',t);markItem(it.id)}renderMove()}}
/* v22: 고급 흐름도 간단 흐름(stage33)처럼 대장 철의 권별 철을 함께 옮김 */
function setMoved(it,on,how68){if(held37().has(it.id)){toast(`${it.id} 점검 결과 또는 충돌을 먼저 확인하세요`,'w');return false}
 if(on&&isLed(it)&&it.chk==='없음'){/* v114: 실물이 없는 철도 옮김으로 처리돼 위치가 바뀌었음 */toast(`${it.id}${jo131(it.id,'은','는')} 점검에서 ‘없음’인 철이라 옮김으로 하지 않았습니다`,'w');return false}
 const from=mvFromOf(it),to=it.to,t=now();record34(it,on?'wait':'done',from,to,how68||'이동 지시서','',t);markItem(it.id);
 if(isLed(it))for(const v of volsOf(it)){const want=on?to:from;if(want&&v.shelf!==want){if(on&&ordAt136(v,want)!=null)setOrd136(v,want,null,t);push34(v,on?'move':'undo',v.shelf,want,'권별 이동 · '+it.id,{},t);setF(v,'shelf',want,t);markItem(v.id)}}}
async function moveXlsx(){const P=movePlanned().sort((a,b)=>ncmp(mvFromOf(a),mvFromOf(b))||ncmp(a.to,b.to)||toOrd136(a)-toOrd136(b));if(!P.length)return;const no136=putNo136(P);
  const totals33=new Map();for(const x of P){const f=mvFromOf(x);let a=totals33.get(f);if(!a)totals33.set(f,a=[0,0]);a[0]++;if(x.mvd)a[1]++}
 const rows=[];let g=null;for(const x of P){const f=mvFromOf(x);if(f!==g){g=f;const a=totals33.get(f);rows.push({grp:`보낼 서가 ${f} · ${a[0]}철 (옮김 ${a[1]})`})}
    rows.push([f,x.mvd?active34(x)?.pl0||'':placeOf141(x),x.to,x.mvd?placeOf141(x):planPl144(x),no136.get(x.id),isLed(x)?x.lsn??'':'',isLed(x)?'':x.id,titleV(x),qtyOf(x),dNow58(x.dept),yrs(x),retL(x.ret),x.mvd?'옮김':'',x.mvd?fmtT(x.mvd):'',x.mvBy||''])}
  const byTo=new Map();for(const x of P){if(!byTo.has(x.to))byTo.set(x.to,[]);byTo.get(x.to).push(x)}
  await xlsxSave(`이동목록_${fileSafe(M.name)}_${stamp()}.xlsx`,[
   {name:'이동 목록',title:`${M.name} · 이동 목록 ${P.length}철 (옮김 ${P.filter(x=>x.mvd).length}) · ${ymd()}`,cols:[{name:'보낼 서가',w:10},{name:'꺼낼 칸',w:9},{name:'받을 서가',w:10},{name:'놓을 칸',w:9},{name:'놓을 순서',w:9},{name:'연번',w:8},{name:'임시번호',w:10},{name:'기록물철 제목',w:46,wrap:1},{name:'권수',w:6},{name:'부서명',w:18},{name:'생산연도',w:11},{name:'보존기간',w:9},{name:'옮김',w:7},{name:'옮긴 때',w:16},{name:'옮긴 사람',w:9}],rows},
   {name:'놓는 순서',title:'받을 서가마다 놓는 순서 (그 서가에 이미 있던 철 뒤로)',cols:[{name:'받을 서가',w:10},{name:'놓을 순서',w:9},{name:'보낼 서가',w:10},{name:'연번',w:8},{name:'임시번호',w:10},{name:'기록물철 제목',w:46,wrap:1},{name:'권수',w:6},{name:'옮김',w:7}],
    rows:P.slice().sort((a,b)=>ncmp(a.to,b.to)||no136.get(a.id)-no136.get(b.id)).map(x=>[x.to,no136.get(x.id),mvFromOf(x),isLed(x)?x.lsn??'':'',isLed(x)?'':x.id,titleV(x),qtyOf(x),x.mvd?'옮김':''])},
   {name:'받을 서가별',title:'받을 서가별 철 수',cols:[{name:'받을 서가',w:12},{name:'계획(철)',w:9},{name:'권',w:8},{name:'옮김',w:9},{name:'남음',w:9}],rows:[...byTo.entries()].sort((a,b)=>ncmp(a[0],b[0])).map(([s,a])=>{const d=a.filter(x=>x.mvd).length;return [s,a.length,a.reduce((m,x)=>m+qtyOf(x),0),d,a.length-d]})}]);
  toast('이동 목록 엑셀을 저장했습니다')}

/* v37: 상자 옮기기·서가 옮기기·일괄 서가 바꾸기처럼 이동 기록 밖에서 서가를 바꿀 때, 이미 끝난 이동의 목적지(to)도 따라가게 함
   (그대로 두면 끝내기 전 확인이 '경로 확인'으로 잡고 검토 화면에 옛 목적지 서가에 있다고 나옴) */
function followMv37(x,sh,t){if(x&&x.mvd&&x.to&&x.to!==sh){setF(x,'to',sh,t);if(isLed(x))setPl143(x,'',t)}else if(x&&!isLed(x)&&!x.mvd&&x.to&&x.to===x.shelf){record34(x,'cancel',sh,x.to,'서가 바꿈','',t);noInv88.delete(x.id)}} /* v88: 계획의 받을 서가로 철을 직접 옮기면(서가 검토의 철 옮기기·목록 정리 일괄 바꾸기) 보낼 곳=받을 곳인 계획이 남아 완료도 못 했음 → 상자 옮기기(v85)처럼 계획을 끝냄 */
