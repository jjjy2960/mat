// v48: 관리자 납품 전 정리 — 납품 전 검사에서 막는 사유/알리는 사유 나눔, 문제 없는 철 모두 확정, 수량 맞는 서가 모두 승인, 알리는 사유(권호 빈틈)만 남으면 납품용 Excel 단추
require('./env.js');const base=require('./base.js');
const bad=[];const ok=(c,m)=>{if(!c){bad.push(m);console.log('Error: '+m)}};
const F=process.argv[2];
(async()=>{
 await base(F,30,async({pg,S})=>{
  const W=ms=>pg.waitForTimeout(ms);
  const dlg=()=>S(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();return d?{t:d.innerText,b:[...d.querySelectorAll('button')].map(b=>b.textContent.trim())}:null});
  const press=re=>S(r=>{const d=[...document.querySelectorAll('dialog[open]')].pop();const b=d&&[...d.querySelectorAll('button')].find(b=>new RegExp(r).test(b.textContent.trim()));if(b){b.click();return true}return false},re);
  const closeAll=async()=>{for(let i=0;i<4;i++){if(!await press('^(닫기|취소)'))break;await W(200)}};
  const final=async()=>{await closeAll();S(()=>opRun('final'));await W(900);return dlg()};
  // 1) 처음: 미확정 30·서가 미마감 30 → 막는 사유. 일괄 확정·승인 단추가 있어야 함
  let d=await final();console.log('  처음 단추',JSON.stringify(d?.b));
  ok(d&&/막는 사유/.test(d.t),'납품 전 검사에 막는 사유 묶음이 없음');
  ok(d&&d.b.some(b=>/문제 없는 철 \d+철 모두 확정/.test(b)),'문제 없는 철 모두 확정 단추 없음');
  ok(d&&!d.b.some(b=>/납품용 Excel/.test(b)),'막는 사유가 있는데 납품용 Excel 단추가 보임');
  // 2) 모두 확정 → 확인 → 미확정은 0(보완 필요·연도 이상 철 제외)
  if(await press('모두 확정')){await W(400);await press('^확정');await W(900)}
  const unok=await S(()=>{const ck=checks();return [...__slr.I.values()].filter(x=>!x.del&&!x.ok&&!(ck.flags.get(x.id)||[]).some(f=>f==='need'||f==='year')).length});
  ok(unok===0,'모두 확정 뒤에도 미확정 '+unok+'철');
  // 일괄 실행 취소로 되돌릴 수 있게 묶였는지
  const grp=await S(()=>(__slr.M.batches||[])[0]);ok(grp&&grp.name==='납품 전 일괄 확정'&&grp.rows.length>=26,'일괄 확정이 [일괄 실행 취소] 기록에 없음: '+JSON.stringify(grp&&{n:grp.name,r:grp.rows.length}));
  // 3) 서가마다 실물 수 = 등록 수로 적고 → 모두 승인
  await S(()=>{const t=Date.now();for(const g of hubData().list){const M=__slr.M,r=M.shelves[g.id]??=shNew(g.id,t,Object.keys(M.shelves).length);shSet(r,'expected',g.n,t);invalidate(g.id)}markMeta()});
  d=await final();console.log('  수량 적은 뒤 단추',JSON.stringify(d?.b));
  ok(d&&d.b.some(b=>/서가 \d+곳 모두 승인/.test(b)),'수량 맞는 서가 모두 승인 단추 없음');
  if(await press('모두 승인')){await W(400);await press('^승인');await W(900)}
  const notOk=await S(()=>hubData().list.filter(g=>g.state!=='승인').length);
  ok(notOk===0,'모두 승인 뒤에도 승인 안 된 서가 '+notOk+'곳');
  // 4) 보존기간을 채우고 권호 빈틈(1/3, 3/3)만 남기면: 알리는 사유뿐이라 납품용 Excel 단추가 보여야 함
  await S(()=>{const L=[...__slr.I.values()].filter(x=>!x.del);const t=Date.now();for(const x of L){if(!x.ret||x.ret==='모름')setF(x,'ret','10년',t);setOk(x,true,t+1);markItem(x.id)}
    const [a,b]=L;for(const [x,v] of [[a,'1/3'],[b,'3/3']]){setF(x,'title','권호시험48',t+2);setF(x,'y1',2001,t+2);setF(x,'y2',2001,t+2);setF(x,'dept','총무과',t+2);setF(x,'vol',v,t+2);setOk(x,true,t+3);markItem(x.id)}});
  await S(()=>{const t=Date.now()+10;for(const g of hubData().list){const M=__slr.M,r=M.shelves[g.id]??=shNew(g.id,t,Object.keys(M.shelves).length);shSet(r,'expected',g.n,t)}for(const g of hubData().list){const r=__slr.M.shelves[g.id];if(!r)continue;shSet(r,'sign',{state:'승인',by:'시험',t,sig:g.sig},t);shSet(r,'done',t,t)}markMeta()});
  d=await final();console.log('  권호만 남았을 때',JSON.stringify(d?.b),(d?.t||'').replace(/\s+/g,' ').slice(0,200));
  console.log('  서가 상태',JSON.stringify(await S(()=>hubData().list.slice(0,3).map(g=>[g.id,g.state,g.block,g.s.sign?.sig===g.sig,g.s.expected,g.n]))));
  const left=await S(()=>{const g={};for(const u of auditData().units)g[u[0]]=(g[u[0]]||0)+1;return g});console.log('  남은 사유',JSON.stringify(left));
  ok(Object.keys(left).length===1&&left['권호'],'시험 준비 실패: 권호 말고 남은 사유 '+JSON.stringify(left));
  ok(d&&/알리는 사유/.test(d.t),'권호 빈틈이 알리는 사유로 보이지 않음');
  ok(d&&d.b.some(b=>/납품용 Excel/.test(b)),'알리는 사유만 남았는데 납품용 Excel 단추가 없음');
  await closeAll();
 });
 console.log(bad.length?'결과: 실패 '+bad.length:'t_v48 모두 통과');
})();
