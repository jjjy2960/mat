/* ---------------- 검사 ---------------- */
let CK=null, CKv=-1;
function checks(){
  if(CK&&CKv===ver)return CK;
  const L=live(), flags=new Map(), add=(id,f)=>{let a=flags.get(id);if(!a)flags.set(id,a=[]);if(!a.includes(f))a.push(f)};
  const taskRet=new Map();for(const t of M.codes.tasks)if(t.name&&t.ret)taskRet.set(t.name,t.ret);
  const dupG=new Map(), volG=new Map(), volI=new Map(), boxG=new Map();
  for(const it of L){
    {const tt=String(it.title||'').trim();if(!tt||/[?？]/.test(tt)||!it.y2&&!it.y1)add(it.id,'need')}
    if(!yOk(it.y1)||!yOk(it.y2)||(yNum(it.y1)&&yNum(it.y2)&&it.y1>it.y2)||!it.ok&&[it.y1,it.y2].some(y=>yNum(y)&&+y<YOLD))add(it.id,'year'); /* v41: 1900년 이전은 확정 전까지 '연도 이상'으로(1998→1098·1898 오타가 하한 1000에 걸리지 않던 문제). 옛 문서는 확정하면 빠짐 */
    if(tyOff(tYear(it.title),it.y1,it.y2,1))add(it.id,'tyear');
    if(!it.ret||it.ret==='모름')add(it.id,'ret');
    if(pii20(it.title+' '+(it.note||'')))add(it.id,'pii');
    if(it.ret&&it.ret!=='모름'&&it.task&&taskRet.has(it.task)&&taskRet.get(it.task)!==it.ret)add(it.id,'retdiff'); /* v41: 빈 보존기간은 '미정'에만(두 번 세던 문제) */
    if(it.box==null||it.box==='')add(it.id,'nobox');
    if(!it.ok){add(it.id,'unok');if(!isLed(it))add(it.id,it.rv==='back'?'rvback':'rvq')}
    if(okChanged(it))add(it.id,'okchg');
    const nt=normT(it.title);
    if(nt){const k=nt+'|'+(it.y2||it.y1||'')+'|'+normT(it.dept);
      if(!it.vol){let g=dupG.get(k);if(!g)dupG.set(k,it);else if(Array.isArray(g))g.push(it);else dupG.set(k,[g,it])}
      else{let g=volI.get(k);if(!g)volI.set(k,g=[]);g.push(it)}
      const pv=parseVol(it.vol);if(pv){let g=volG.get(k);if(!g)volG.set(k,g=[]);g.push(pv)}}
    if(it.box!=null&&it.box!==''){let g=boxG.get(String(it.box));if(!g)boxG.set(String(it.box),g=[]);g.push(it)}
  }
  const dupGroups=[];
  for(const [k,g] of dupG){if(!Array.isArray(g)||g.length<2)continue;const gk=g.map(x=>x.id).sort().join(',');if(M.dupIgnore[gk])continue;dupGroups.push({k,items:g,gk});g.forEach(x=>add(x.id,'dup'))}
  for(const [k,g] of volG){const n=g.reduce((a,v)=>Math.max(a,v.n),0);const have=new Set(g.map(v=>v.k));let gap=false;gap=!Number.isSafeInteger(n)||n<1||have.size!==n||g.some(v=>v.n!==n||v.k<1||v.k>n)||g.length!==have.size;
    if(gap)for(const it of volI.get(k)||[])add(it.id,'volgap')}
  const boxMix=new Map(), boxDev=new Map();
  for(const [b,g] of boxG){const ys=new Set(g.map(x=>x.y2||x.y1||'')),rs=new Set(g.map(x=>x.ret||'')),ts=new Set(g.map(x=>x.task||''));
    if(ys.size>1||rs.size>1||ts.size>1){boxMix.set(b,{ys:[...ys],rs:[...rs],ts:[...ts]});g.forEach(x=>add(x.id,'boxmix'))}
    {const lc=(M.boxes[b]&&M.boxes[b].loc)||bxMode(g);if(lc)for(const x of g)if(!isLed(x)&&x.shelf!==lc)add(x.id,'boxloc')}
    const ds=new Set(g.map(x=>x.ft.box?devOfBox(x):x.dev));if(ds.size>1)boxDev.set(b,[...ds])}
  CK={flags,dupGroups,boxMix,boxDev,boxG};CKv=ver;return CK}
function devOfBox(x){return x.dev}
const FLAGS={need:['보완 필요','w'],year:['연도 이상','w'],tyear:['제목 연도와 다름','w'],ret:['보존기간 미정','w'],retdiff:['기준표와 다름','w'],dup:['중복 후보','w'],volgap:['권호 빈틈','w'],boxmix:['상자 섞임','w'],boxloc:['상자 위치 다름','w'],nobox:['상자 없음','i'],unok:['미확정','i'],rvq:['검토 대기','i'],rvback:['되돌림','w'],okchg:['확정 뒤 바뀜','w'],pii:['개인정보 모양','w']};
/* v20 개인정보 모양(주민등록번호·휴대전화) 찾기: 목록대장은 기관 밖으로 나가므로 경고만 (NARA SF-135 등 이관 목록 지침).
   주민번호는 6+7자리(구분 기호 없어도), 휴대전화는 - . 공백 ) 구분 */
function pii20(s){s=String(s||'');return /(^|[^\d])\d\d(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\s*[-–.]?\s*[1-8]\d{6}(?!\d)/.test(' '+s)||/(^|[^\d])\(?01[016789]\)?[\s.\-]?\d{3,4}[\s.\-]?\d{4}(?!\d)/.test(' '+s)}
const flagHtml=(id,skip=[])=>{const f=(checks().flags.get(id)||[]).filter(x=>x!=='rvq'&&!skip.includes(x));return f.map(k=>`<span class="flag ${FLAGS[k][1]==='i'?'i':''}">${FLAGS[k][0]}</span>`).join('')};

