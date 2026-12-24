/* ---------------- 검사 ---------------- */
let CK=null, CKv=-1, CKm=-1;const CKd=new Set();/* CKd: 마지막 점검 뒤 바뀐 철 번호 */
/* v134: 한 철만 바꿔도 전체를 다시 점검해 10만 철에서 저장마다 태블릿 흉내로 1초 넘게 걸렸음 → 바뀐 철과 그 철이 든 묶음(중복·권호·상자)만 다시 봄.
   markItem만 거친 변경이면 이어서 고치고, 다른 까닭으로 ver가 바뀌었거나 기준표·무시한 중복·상자 자리가 바뀌면 처음부터. 옛 점검과 같은지는 tests/t_checks134.js */
function ckTouch(id){if(CK&&CKv===ver){CKd.add(id);CKv=ver+1}else CK=null}
/* 묶는 열쇠: 중복(권호 없음), 권호, 상자, 제목·연도(입력 때 '같은 제목' 안내), 서가, 대장 철을 담은 상자(상자 위치를 정할 때만). v137: 부서는 통합한 이름으로(대장의 옛 부서 철과 새로 입력한 철이 중복으로 안 잡혔음) */
function ckKeys(it){const nt=normT(it.title),t=nt+'|'+(it.y2||it.y1||''),k=nt?t+'|'+normT(dNow58(it.dept)):null;return [it.vol?null:k,it.vol?k:null,it.box!=null&&it.box!==''?String(it.box):null,it.vol?null:t,it.shelf??'',isLed(it)&&hasPack(it)?String(it.pack):null]}
/* 제목·연도가 비었거나 이상한지. v137: 고치기 칸도 같은 규칙으로 물음 */
function ckMust(it){const f=[],tt=String(it.title||'').trim();
  if(!tt||/[?？]/.test(tt)||!it.y2&&!it.y1)f.push('need');
  if(!yOk(it.y1)||!yOk(it.y2)||(yNum(it.y1)&&yNum(it.y2)&&it.y1>it.y2)||!it.ok&&[it.y1,it.y2].some(y=>yNum(y)&&+y<YOLD))f.push('year'); /* v41: 1900년 이전은 확정 전까지 '연도 이상'으로(1998→1098·1898 오타가 하한 1000에 걸리지 않던 문제). 옛 문서는 확정하면 빠짐 */
  return f}
/* 그 철만 보고 정하는 표시 */
function ckOwn(it,taskRet){const f=ckMust(it);
  if(tyOff(tYear(it.title),it.y1,it.y2,1))f.push('tyear');
  if(!it.ret||it.ret==='모름')f.push('ret');
  if(pii20(it.title+' '+(it.note||'')))f.push('pii');
  const tr=it.task&&(taskRet(tNow58(it.task),it.dept)||taskRet(it.task,it.dept));/* v137: 견줄 보존기간들(부서를 통합하면 여럿) *//* v134: 통합한 단위과제는 기준표에서 못 찾아 다른 보존기간을 놓쳤음 */
  if(it.ret&&it.ret!=='모름'&&tr&&!tr.includes(it.ret))f.push('retdiff'); /* v41: 빈 보존기간은 '미정'에만(두 번 세던 문제) */
  if(it.box==null||it.box==='')f.push('nobox');
  if(!it.ok){f.push('unok');if(!isLed(it))f.push(it.rv==='back'?'rvback':'rvq')}
  if(okChanged(it))f.push('okchg');
  return f}
const ckIds=(m,k)=>{const v=m.get(k);return v===undefined?[]:typeof v==='string'?[v]:[...v]};
/* 묶음의 철을 자료에 들어온 순서로 */
function ckItems(i,k){return ckIds(CK.idx[i],k).sort((a,b)=>CK.rec.get(a).n-CK.rec.get(b).n).map(id=>I.get(id))}
/* v48 G-7: 묶는 열쇠는 제목·종료연도·부서라 시작연도가 다른 철(해마다 이어 만든 철)도 묶여 거짓 후보가 많았음 → 시작연도가 둘 이상이면 '약한 후보'(dupw)로 따로 두고 접음.
   확실한 묶음부터 보이게: 같은 서가 +2, 같은 서가에서 연이은 자리 +2, 입력 간격 10분 안 +1 */
function ckDup(k,g,rank){const gk=g.map(x=>x.id).sort().join(',');if(M.dupIgnore?.[gk])return null;const n=CK.rec.get(g[0].id).n;
  const y1s=new Set(g.map(x=>x.y1).filter(v=>v!=null&&v!==''));
  if(y1s.size>1)return {k,items:g,gk,weak:true,ys:[...y1s].sort(),n};
  const sh=new Set(g.map(x=>x.shelf)),ats=g.map(x=>+x.at||0);let adj=false;
  if(sh.size===1){const rk=rank(g[0].shelf),rs=g.map(x=>rk.get(x.id)).filter(v=>v!=null);adj=rs.length===g.length&&Math.max(...rs)-Math.min(...rs)===g.length-1}/* pos는 넣은 시각 값이라 같은 서가 안 순번으로 비교 */
  return {k,items:g,gk,sc:(sh.size===1?2:0)+(adj?2:0)+(Math.max(...ats)-Math.min(...ats)<=6e5?1:0),n,one:sh.size===1?g[0].shelf??'':null}}
function ckVolGap(g){const p=g.map(x=>parseVol(x.vol)).filter(Boolean);if(!p.length)return false;const n=p.reduce((a,v)=>Math.max(a,v.n),0),have=new Set(p.map(v=>v.k));
  return !Number.isSafeInteger(n)||n<1||have.size!==n||p.some(v=>v.n!==n||v.k<1||v.k>n)||p.length!==have.size}
function checks(){
  /* v137: 철은 그대로이고 상자 위치·부서 통합 규칙만 바뀌면(markMeta) 옛 결과를 돌려줬음 → 설정 판도 견줌 */
  if(CK&&CKv===ver&&!CKd.size&&CKm===metaEpoch53)return CK;CKm=metaEpoch53;
  const tasks=M.codes?.tasks||[],base=[tasks.map(t=>t.name+'\t'+t.ret+'\t'+(t.dept||'')).join('\n'),Object.keys(M.dupIgnore||{}).join('\n'),JSON.stringify([M.alias?.task,M.alias?.dept]),Object.entries(M.boxes||{}).map(([b,x])=>x&&x.loc?b+'\t'+x.loc:'').join('\n')].join('\f');
  const all=!CK||CKv!==ver||CK.base!==base||CKd.size>I.size/4;
  if(all)CK={base,rec:new Map(),idx:[0,1,2,3,4,5].map(()=>new Map()),dupR:new Map(),volR:new Set(),boxMix:new Map(),boxDev:new Map(),boxLoc:new Map(),flags:new Map()};
  const {rec,idx,dupR,volR,boxMix,boxDev,boxLoc,flags}=CK,ids=all?[...I.keys()]:[...CKd];CKd.clear();CKv=ver;
  /* v137: 이름만 보고 마지막 줄 값과 견줘, 부서마다 보존기간이 다른 단위과제에서 맞는 철이 나오고 틀린 철이 빠졌음 → 같은 부서(글자 그대로, 없으면 통합한 이름) → 부서 없는 줄 → 같은 이름의 값이 하나뿐일 때만. 통합한 부서의 줄이 여럿이면 그중 하나와 같으면 됨 */
  const byName=new Map();for(const t of tasks)if(t.name&&t.ret&&t.ret!=='모름'){const a=byName.get(t.name);a?a.push(t):byName.set(t.name,[t])}
  const memo=new Map(),taskRet=(n,dept)=>{const a=byName.get(n);if(!a)return null;const d=dNow58(dept),k=n+'\t'+d;let r=memo.get(k);
    if(r===undefined){r=[x=>x.dept&&x.dept===d,x=>x.dept&&dNow58(x.dept)===d,x=>!x.dept].reduce((L,f)=>L.length?L:a.filter(f),[]);if(!r.length&&a.every(x=>x.ret===a[0].ret))r=a;memo.set(k,r=r.length?r.map(x=>x.ret):null)}return r};
  const chg=idx.map(()=>new Set()),touch=new Set(ids);
  for(const id of ids){const it=I.get(id);if(!it)continue;const old=rec.get(id),on=!it.del,k=on?ckKeys(it):[null,null,null,null,null,null];
    for(let i=0;i<6;i++){const a=old?old.k[i]:null,b=k[i],m=idx[i];if(a!=null)chg[i].add(a);if(b!=null)chg[i].add(b);if(a===b)continue;
      if(a!=null){const v=m.get(a);if(v===id)m.delete(a);else{v.delete(id);if(v.size===1)m.set(a,[...v][0])}}
      if(b!=null){const v=m.get(b);if(v===undefined)m.set(b,id);else if(typeof v==='string')m.set(b,new Set([v,id]));else v.add(id)}}
    rec.set(id,{n:old?old.n:rec.size,k,own:on?ckOwn(it,taskRet):null})}
  /* 서가 안 순번이 바뀌면 그 서가에만 있는 중복 묶음의 점수도 바뀜 */
  if(!all)for(const [k,d] of dupR)if(d.one!=null&&chg[4].has(d.one))chg[0].add(k);
  const SR48=new Map(),rank=s=>{let m=SR48.get(s);if(!m)SR48.set(s,m=new Map(ckItems(4,s??'').sort((a,b)=>a.pos-b.pos).map((x,i)=>[x.id,i])));return m};
  const many=(i,k)=>{for(const id of ckIds(idx[i],k))touch.add(id)};/* 하나만 남은 묶음도: 남은 철의 표시를 지워야 함 */
  for(const k of chg[0]){const v=idx[0].get(k),d=v!==undefined&&typeof v!=='string'?ckDup(k,ckItems(0,k),rank):null;if(d)dupR.set(k,d);else dupR.delete(k);if(!all)many(0,k)}
  for(const k of chg[1]){if(ckVolGap(ckItems(1,k)))volR.add(k);else volR.delete(k);if(!all)many(1,k)}
  for(const b of chg[5])chg[2].add(b);
  for(const b of chg[2]){const g=ckItems(2,b);boxMix.delete(b);boxDev.delete(b);boxLoc.delete(b);if(!g.length)continue;
    const ys=new Set(g.map(x=>x.y2||x.y1||'')),rs=new Set(g.map(x=>x.ret==='모름'?'':x.ret||'')),ts=new Set(g.map(x=>tNow58(x.task)));/* v134: 통합한 단위과제와 빈칸·'모름'은 섞인 것이 아님 */
    if(ys.size>1||rs.size>1||ts.size>1)boxMix.set(b,{ys:[...ys],rs:[...rs],ts:[...ts]});
    {const lc=M.boxes?.[b]?.loc||bxMode(g.concat(ckItems(5,b)).sort((x,y)=>rec.get(x.id).n-rec.get(y.id).n))/* v137: 대장 철을 담은 상자도 [서가 이동]과 같게 대장 철까지 보고 위치를 정함 */;if(lc)boxLoc.set(b,lc)}
    const ds=new Set(g.map(x=>x.dev));if(ds.size>1)boxDev.set(b,[...ds]);if(!all)many(2,b)}
  for(const id of touch){const r=rec.get(id);if(!r)continue;if(!r.own){flags.delete(id);continue}const [d,v,b]=r.k,f=r.own.slice(),g=d!=null&&dupR.get(d);
    if(g)f.push(g.weak?'dupw':'dup');if(v!=null&&volR.has(v))f.push('volgap');
    if(b!=null){if(boxMix.has(b))f.push('boxmix');const lc=boxLoc.get(b);if(lc){const x=I.get(id);if(!isLed(x)&&x.shelf!==lc)f.push('boxloc')}}
    if(f.length)flags.set(id,f);else flags.delete(id)}
  const D=[...dupR.values()].sort((a,b)=>a.n-b.n);CK.dupGroups=D.filter(d=>!d.weak).sort((a,b)=>b.sc-a.sc);CK.dupWeak=D.filter(d=>d.weak);CK.dupAll=CK.dupGroups.concat(CK.dupWeak);
  return CK}
/* 권호 없는 철 가운데 제목·연도가 같은 첫 철 */
function sameTitle(nt,y){checks();return ckItems(3,nt+'|'+(y||''))[0]}
const FLAGS={/* v143: 셋째 값은 엑셀에 나가는 이름(화면 말만 쉽게 바꿈) */need:['제목·연도 빠짐','w','보완 필요'],year:['연도 이상','w'],tyear:['제목 연도와 다름','w'],ret:['보존기간 안 적음','w','보존기간 미정'],retdiff:['기준표와 다름','w'],dup:['중복 후보','w'],dupw:['약한 중복 후보','i'],volgap:['권호 빈틈','w'],boxmix:['상자 섞임','w'],boxloc:['상자 위치 다름','w'],nobox:['상자 없음','i'],unok:['미확정','i'],rvq:['검토 대기','i'],rvback:['되돌림','w'],okchg:['확정 뒤 바뀜','w'],pii:['개인정보 모양','w']};
/* v20 개인정보 모양(주민등록번호·휴대전화) 찾기: 목록대장은 기관 밖으로 나가므로 경고만 (NARA SF-135 등 이관 목록 지침).
   주민번호는 6+7자리(구분 기호 없어도), 휴대전화는 - . 공백 ) 구분 */
function pii20(s){s=String(s||'');return /(^|[^\d])\d\d(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\s*[-–.]?\s*[1-8]\d{6}(?!\d)/.test(' '+s)||/(^|[^\d])\(?01[016789]\)?[\s.\-]?\d{3,4}[\s.\-]?\d{4}(?!\d)/.test(' '+s)}
const flagX=f=>FLAGS[f][2]||FLAGS[f][0];
const flagHtml=(id,skip=[])=>{const f=(checks().flags.get(id)||[]).filter(x=>x!=='rvq'&&!skip.includes(x));return f.map(k=>`<span class="flag ${FLAGS[k][1]==='i'?'i':''}">${FLAGS[k][0]}</span>`).join('')};

