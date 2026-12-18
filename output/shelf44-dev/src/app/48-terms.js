const TermsP=(()=>{
 const org=()=>String(M.org||'').normalize('NFKC').trim();
 const scope=()=>{try{return org()&&localStorage.getItem('scope54:'+uxKey())==='org'?'org':'local'}catch{return 'local'}};
 const key=()=>scope()==='org'?'vocab54:org:'+org():'vocab52:'+uxKey();
 const hash=r=>JSON.stringify([r.field,...[r.a,r.b].sort()]);
 function history(){try{const a=JSON.parse(localStorage.getItem('review54:'+key())||'[]');return Array.isArray(a)?a:[]}catch{return []}}
 function record(rows,action){
  const added=rows.map(r=>({pair:hash(r),action,t:now(),by:M.dev.name,scope:r.scope,a:r.a,b:r.b}));
  localStorage.setItem('review54:'+key(),JSON.stringify(added.concat(history()).slice(0,1500)))
 }
 function skipped(){const seen=new Map();for(const r of history())if(!seen.has(r.pair))seen.set(r.pair,r.action);return seen}
 function commit(d,draft,rows){
  if(key()!==d.key)throw Error('사전 범위가 달라졌습니다');
  const old=localStorage.getItem(d.key);
  if((old??seed52)!==d.text)throw Error('다른 창에서 사전을 수정했습니다. 다시 여세요.');
  localStorage.setItem(d.key,draft.text);
  try{record(rows,'승인')}catch(e){if(old===null)localStorage.removeItem(d.key);else localStorage.setItem(d.key,old);throw e}
  active52={key:d.key,...draft}
 }
 function manage(refresh){
  let page=0;
  async function draw(){
   const d=dict52(),a=history(),shared=scope()==='org',admin=AccessQ.admin()&&uiMode()==='admin'&&!READONLY&&!LOCK_LOST;
   const result=modal('<h3>기관 사전 · 검토 이력</h3><p>'+esc(org()||'기관명 없음')+' · '+(shared?'기관 공용':'이 조사·기기')+' · '+d.count+'개 규칙</p><p class="sm">같은 브라우저에서 기관명이 같은 조사끼리 공용 사전을 씁니다. 범위를 바꿔도 원래 사전은 유지됩니다. 이력은 최근 1,500건까지 이 기기에 보관합니다.</p><div class="row"><button id="switch54" class="btn" '+(!admin||!org()?'disabled':'')+'>'+(shared?'조사 사전으로 전환':'기관 사전으로 전환')+'</button><button id="log54" class="btn s">이력 JSON</button></div><p class="sm">거절은 추천에서 제외합니다. 다시 검토하면 후보로 돌아옵니다. 승인한 규칙은 사전 편집에서 변경하세요.</p>'+ (a.slice(page*12,page*12+12).map((r,i)=>'<p class="line54"><b>'+esc(r.action)+' · '+esc(r.scope)+'</b> '+esc(r.a)+' / '+esc(r.b)+'<br><small>'+esc(fmtT(r.t))+' · '+esc(r.by)+'</small> '+(admin&&r.action==='거절'&&a.find(x=>x.pair===r.pair)===r?'<button class="btn s" data-again54="'+i+'">다시 검토</button>':'')+'</p>').join('')||'<p>검토 이력이 없습니다.</p>'),[{label:'닫기',v:null},...(page?[{label:'이전',v:-1}]:[]),...((page+1)*12<a.length?[{label:'다음',v:1}]:[])]);
   const close=()=>$('#modalBox .acts button').click();
   $('#log54').onclick=()=>download(new Blob([JSON.stringify({org:org(),scope:scope(),history:a})],{type:'application/json'}),'검토이력_'+stamp()+'.json');
   $('#switch54').onclick=()=>{try{
    const dest='vocab54:org:'+org();if(!shared&&localStorage.getItem(dest)===null)localStorage.setItem(dest,d.text);
    localStorage.setItem('scope54:'+uxKey(),shared?'local':'org');active52=null;close();refresh();toast(shared?'조사 사전으로 전환했습니다':'기관 사전으로 전환했습니다')
   }catch{toast('사전 범위를 저장할 수 없습니다','w')}};
   for(const b of $$('#modalBox [data-again54]'))b.onclick=()=>{try{const r=a[page*12+Number(b.dataset.again54)];record([{...r,field:JSON.parse(r.pair)[0]}],'재검토');close();refresh();toast('추천에서 다시 검토할 수 있습니다')}catch{toast('이력 저장 실패','w')}};
   const step=await result;if(step){page+=step;draw()}
  }return draw()
 }
 // 행정 문서용 제한적 규칙 분석. 원문에 저장하지 않는다.
 function analyze(raw){
  let w=clean52(raw);const tokens=[];
  const part=w.match(/(으로부터|에서는|으로서|으로|에서|에게|까지|부터|관련한|관련된|에관한|에대한|을|를|의|에)$/);
  if(part&&w.length-part[0].length>=3){tokens.unshift(part[0]);w=w.slice(0,-part[0].length)}
  const ending=w.match(/(하였습니다|했습니다|합니다|하였다|하는|하기|하다|하여|되는|되다|됨|함)$/);
  if(ending&&w.length-ending[0].length>=2){tokens.unshift(ending[0]);w=w.slice(0,-ending[0].length)}
  const base=w;
  for(let i=0;i<3;i++){
   const tail=w.match(/(신청서|기록부|보고서|명세서|처리대장|계획서|내역서|지급|정비|명단|관리|검사|점검|구입|구매|신청|운영|처리|집행|사업|결과|현황|계획|대장|내역|목록)$/);
   if(!tail||w.length-tail[0].length<2)break;tokens.unshift(tail[0]);w=w.slice(0,-tail[0].length)
  }
  return {base,parts:[w,...tokens]}
 }
 function edit(a,b){let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next.push(Math.min(prev[j]+1,next[j-1]+1,prev[j-1]+Number(a[i-1]!==b[j-1])));prev=next}return prev[b.length]}
 function rank(a,b){
  const x=analyze(a),y=analyze(b);
  const grams=v=>new Set([...v].slice(1).map((_,i)=>v.slice(i,i+2)));
  const l=grams(x.base),r=grams(y.base);let n=0;for(const v of l)if(r.has(v))n++;
  const score=Math.round(100*(.55*2*n/Math.max(1,l.size+r.size)+.45*(1-edit(x.base,y.base)/Math.max(1,x.base.length,y.base.length))));
  return {score,why:'형태 유사도 '+score+'점 · '+x.parts.join(' · ')+' / '+y.parts.join(' · ')}
 }
 function feedback(){
  const weights=new Map(),seen=new Set();
  function features(field,a,b){
   const keys=new Set();
   for(const word of [a,b]){
    const v=clean52(word);if(v.length<3)continue;
    keys.add(field+'^'+v.slice(0,2));keys.add(field+'$'+v.slice(-2))
   }
   return keys
  }
  for(const h of history()){
   if(seen.has(h.pair))continue;seen.add(h.pair);
   if(!['승인','거절'].includes(h.action))continue;
   let f;try{f=JSON.parse(h.pair)[0]}catch{continue}
   for(const k of features(f,h.a,h.b))weights.set(k,(weights.get(k)||0)+(h.action==='승인'?1:-1))
  }
  return (f,a,b)=>Math.max(-10,Math.min(10,[...features(f,a,b)].reduce((s,k)=>s+(weights.get(k)||0),0)*2))
 }
 return {feedback,key,scope,manage,record,commit,skipped,hash,rank,analyze}
})();
