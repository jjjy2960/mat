// 입력 저장 CPU 프로파일 (N철): 함수별 자체 시간 상위
const run=require('./base.js'),seed=require('./seed.js');const N=+process.env.N||50000;
run(process.argv[2],1,async({pg,tab,modal})=>{
  let done=null;const sp=seed(pg,N,{cols:Math.ceil(N/30)}).then(v=>done=v);
  for(let i=0;i<2400&&!done;i++){await pg.waitForTimeout(250);const m=await pg.$('#modal.on #modalBox .acts button:last-child');if(m)await m.click()}await sp;await pg.waitForTimeout(1500);
  await tab(process.env.TAB||'input');await pg.waitForTimeout(500);
  if(!process.env.TAB){await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(300)}
  const cdp=await pg.context().newCDPSession(pg);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:200});await cdp.send('Profiler.start');
  if(!process.env.TAB){for(let i=0;i<4;i++){await pg.fill('#fTitle','프로파일 '+i);await pg.fill('#fY1','2011');await pg.click('#fSave');await pg.waitForTimeout(700)}}
  else {for(let i=0;i<3;i++){await tab('hub');await pg.waitForTimeout(300);await tab(process.env.TAB);await pg.waitForTimeout(900)}}
  const {profile}=await cdp.send('Profiler.stop');
  const self=new Map(),byId=new Map(profile.nodes.map(n=>[n.id,n]));const dt=profile.timeDeltas;const cnt=new Map();
  profile.samples.forEach((id,i)=>cnt.set(id,(cnt.get(id)||0)+(dt[i]||0)));
  for(const [id,t] of cnt){const n=byId.get(id);const k=(n.callFrame.functionName||'(anon)')+':'+(n.callFrame.lineNumber+1);self.set(k,(self.get(k)||0)+t)}
  // 포함 시간(inclusive): 부모로 올리기
  const parent=new Map();for(const n of profile.nodes)for(const c of n.children||[])parent.set(c,n.id);
  const incl=new Map();for(const [id,t] of cnt){let cur=id;const seen=new Set();while(cur!=null){const n=byId.get(cur);const k=(n.callFrame.functionName||'(anon)')+':'+(n.callFrame.lineNumber+1);if(!seen.has(k)){incl.set(k,(incl.get(k)||0)+t);seen.add(k)}cur=parent.get(cur)}}
  const top=m=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,t])=>(t/1000).toFixed(0).padStart(6)+'ms '+k).join('\n');
  console.log('SELF\n'+top(self));console.log('INCL\n'+top(incl));
},process.env.DEV);
