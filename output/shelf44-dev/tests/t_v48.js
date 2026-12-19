// v48: 관리자 납품 전 정리 — 납품 전 검사에서 막는 사유/알리는 사유 나눔, 문제 없는 철 모두 확정, 수량 맞는 서가 모두 승인, 알리는 사유(권호 빈틈)만 남으면 납품용 엑셀 단추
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
  ok(d&&!d.b.some(b=>/납품용 엑셀/.test(b)),'막는 사유가 있는데 납품용 엑셀 단추가 보임');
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
  // 4) 보존기간을 채우고 권호 빈틈(1/3, 3/3)만 남기면: 알리는 사유뿐이라 납품용 엑셀 단추가 보여야 함
  await S(()=>{const L=[...__slr.I.values()].filter(x=>!x.del);const t=Date.now();for(const x of L){if(!x.ret||x.ret==='모름')setF(x,'ret','10년',t);setOk(x,true,t+1);markItem(x.id)}
    const [a,b]=L;for(const [x,v] of [[a,'1/3'],[b,'3/3']]){setF(x,'title','권호시험48',t+2);setF(x,'y1',2001,t+2);setF(x,'y2',2001,t+2);setF(x,'dept','총무과',t+2);setF(x,'vol',v,t+2);setOk(x,true,t+3);markItem(x.id)}});
  await S(()=>{const t=Date.now()+10;for(const g of hubData().list){const M=__slr.M,r=M.shelves[g.id]??=shNew(g.id,t,Object.keys(M.shelves).length);shSet(r,'expected',g.n,t)}for(const g of hubData().list){const r=__slr.M.shelves[g.id];if(!r)continue;shSet(r,'sign',{state:'승인',by:'시험',t,sig:g.sig},t);shSet(r,'done',t,t)}markMeta()});
  d=await final();console.log('  권호만 남았을 때',JSON.stringify(d?.b),(d?.t||'').replace(/\s+/g,' ').slice(0,200));
  console.log('  서가 상태',JSON.stringify(await S(()=>hubData().list.slice(0,3).map(g=>[g.id,g.state,g.block,g.s.sign?.sig===g.sig,g.s.expected,g.n]))));
  const left=await S(()=>{const g={};for(const u of auditData().units)g[u[0]]=(g[u[0]]||0)+1;return g});console.log('  남은 사유',JSON.stringify(left));
  ok(Object.keys(left).length===1&&left['권호'],'시험 준비 실패: 권호 말고 남은 사유 '+JSON.stringify(left));
  ok(d&&/알리는 사유/.test(d.t),'권호 빈틈이 알리는 사유로 보이지 않음');
  ok(d&&d.b.some(b=>/납품용 엑셀/.test(b)),'알리는 사유만 남았는데 납품용 엑셀 단추가 없음');
  await closeAll();
 });

 // 5) 서가 검토 창(G-15): 서가 번호를 안 바꾸고 계속 넣은 철을 넣은 순서로 한 번에 고르기
 await base(F,10,async({pg,tab})=>{
  const w=(ms=500)=>pg.waitForTimeout(ms);
  await tab('input');await pg.fill('#inShelf','02-02');await pg.press('#inShelf','Enter');await w();
  for(let i=1;i<=6;i++){await pg.fill('#fTitle','고르기48 '+i);await pg.fill('#fY1','2015');await pg.press('#fTitle','Enter');await w(450)}
  await pg.evaluate(()=>document.querySelector('#rev9').click());await w(700);
  const checked=()=>pg.evaluate(()=>[...document.querySelectorAll('tr[data-rv9]')].filter(tr=>tr.querySelector('.mvc30')?.checked).map(tr=>(tr.textContent.match(/고르기48 \d/)||[''])[0]).sort());
  const has=await pg.evaluate(()=>!!document.querySelector('#mvLast30')&&!!document.querySelector('#mvFrom30'));
  ok(has,'서가 검토 창에 최근 N철·고른 철 뒤로 모두 고르기 단추가 없음');
  if(has){
   await pg.fill('#mvN30','2');await pg.click('#mvLast30');await w(200);
   let c=await checked();console.log('  최근 2철',JSON.stringify(c));ok(JSON.stringify(c)==='["고르기48 5","고르기48 6"]','최근 2철이 마지막에 넣은 두 철이 아님: '+JSON.stringify(c));
   await pg.evaluate(()=>{document.querySelectorAll('.mvc30').forEach(c=>c.checked=false);const tr=[...document.querySelectorAll('tr[data-rv9]')].find(tr=>/고르기48 4/.test(tr.textContent));const c=tr.querySelector('.mvc30');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))});await w(200);
   await pg.click('#mvFrom30');await w(200);
   c=await checked();console.log('  4번 뒤로',JSON.stringify(c));ok(JSON.stringify(c)==='["고르기48 4","고르기48 5","고르기48 6"]','고른 철 뒤로 모두가 틀림: '+JSON.stringify(c));
   ok(/고른 3철 옮기기/.test(await pg.evaluate(()=>document.querySelector('#mvGo30').textContent)),'옮기기 단추에 고른 수가 안 바뀜');
  }
 });

 // 6) 목록 정리: 제목 찾아 바꾸기(고른 철 / 조사 전체), 미리보기 수, 일괄 실행 취소 기록
 await base(F,30,async({pg,tab,S})=>{
  const w=(ms=400)=>pg.waitForTimeout(ms);
  await tab('tidy');await w(600);
  const n0=await S(()=>[...__slr.I.values()].filter(x=>!x.del&&/기록물철/.test(x.title)).length);
  // 고른 철 2개만
  await S(()=>{const cs=[...document.querySelectorAll('#tdWrap [data-c]')].filter(c=>/기록물철/.test(c.closest('tr').textContent)).slice(0,2);cs.forEach(c=>{c.checked=true;c.dispatchEvent(new Event('change'))})});await w();
  const has=await S(()=>!!document.querySelector('#bkRep')&&document.querySelector('#bkRep').offsetParent!==null);
  ok(has,'목록 정리 고른 철 줄에 제목 찾아 바꾸기 단추가 없음');
  if(has){
   await S(()=>document.querySelector('#bkRep').click());await w();
   await pg.fill('#rpA','기록물철');await pg.fill('#rpB','기록물 철');await w(200);
   const pv=await S(()=>document.querySelector('#rpPrev').innerText);console.log('  미리보기(고른 철)',pv.split('\n')[0]);
   ok(/^2철이 바뀝니다/.test(pv),'고른 철 2개인데 미리보기가 다름: '+pv.slice(0,40));
   await S(()=>document.querySelector('input[name=rpS][value=all]').click());await w(200);
   const pv2=await S(()=>document.querySelector('#rpPrev').innerText);console.log('  미리보기(전체)',pv2.split('\n')[0]);
   ok(new RegExp('^'+n0+'철이 바뀝니다').test(pv2),'조사 전체 미리보기가 '+n0+'철이 아님: '+pv2.slice(0,40));
   const press=re=>S(r=>{const d=[...document.querySelectorAll('dialog[open]')].pop();const b=d&&[...d.querySelectorAll('button')].find(b=>new RegExp(r).test(b.textContent.trim()));if(b){b.click();return true}return false},re);
   await press('^바꾸기');await w(500);await press('^바꾸기');await w(900);
   const r=await S(()=>({left:[...__slr.I.values()].filter(x=>!x.del&&/기록물철/.test(x.title)).length,nu:[...__slr.I.values()].filter(x=>!x.del&&/기록물 철/.test(x.title)).length,b:(__slr.M.batches||[])[0]?.name}));
   console.log('  결과',JSON.stringify(r));
   ok(r.left===0&&r.nu===n0,'제목이 다 바뀌지 않음: '+JSON.stringify(r));
   ok(/^제목 찾아 바꾸기/.test(r.b||''),'일괄 실행 취소 기록에 없음');
   const cc=await S(()=>{const s=document.querySelector('#bkField'),cs=getComputedStyle(s);return cs.color===cs.backgroundColor});
   ok(!cc,'일괄 작업 줄 칸 고르기 글자색과 바탕색이 같아 안 보임');
  }
 });
 // 7) 중복 후보 기준(G-7): 시작연도가 다른 묶음은 약한 후보로 접고, 같은 서가·연이은 자리 묶음이 먼저
 await base(F,30,async({pg,tab,S})=>{
  const w=(ms=400)=>pg.waitForTimeout(ms);
  const r=await S(()=>{const L=[...__slr.I.values()].filter(x=>!x.del&&x.dev!=='LEDGER').sort((a,b)=>a.shelf<b.shelf?-1:a.shelf>b.shelf?1:a.pos-b.pos);
   const [P,Q,R,S2,T,U]=L;const t=Date.now();setF(Q,'shelf',P.shelf,t);setF(Q,'pos',P.pos+1,t);/* 시험 자료는 철마다 서가가 달라 둘을 한 서가 연이은 자리로 */
   const put=(x,ti,y1,y2)=>{setF(x,'vol','',t);setF(x,'title',ti,t);setF(x,'dept','총무과',t);setF(x,'y1',y1,t);setF(x,'y2',y2,t);markItem(x.id)};
   put(R,'중복48 을','2010','2012');put(S2,'중복48 을','2010','2012');put(P,'중복48 갑','2010','2012');put(Q,'중복48 갑','2010','2012');put(T,'중복48 병','2010','2012');put(U,'중복48 병','2011','2012');
   invalidate&&invalidate();const ck=checks();return {g:ck.dupGroups.map(g=>g.items[0].title),wk:ck.dupWeak.map(g=>g.items[0].title),tu:[T.id,U.id]}});
  console.log('  묶음',JSON.stringify(r));
  ok(r.g[0]==='중복48 갑'&&r.g.includes('중복48 을'),'같은 서가 연이은 묶음이 맨 위가 아님: '+JSON.stringify(r.g));
  ok(!r.g.includes('중복48 병')&&r.wk.includes('중복48 병'),'시작연도가 다른 묶음이 약한 후보로 안 감');
  await tab('tidy');await w(600);await S(()=>document.querySelector('#tdFilters [data-f=dup]')?.click());await w(600);
  const v1=await S(tu=>({btn:document.querySelector('#dupW48')?.textContent||'',hasT:tu.some(id=>!!document.querySelector(`#tdWrap tr[data-id="${id}"]`))}),r.tu);
  console.log('  접힘',JSON.stringify(v1));ok(/약한 후보 \d+묶음 보기/.test(v1.btn)&&!v1.hasT,'약한 후보가 처음부터 보이거나 펼치기 단추가 없음');
  await S(()=>document.querySelector('#dupW48')?.click());await w(500);
  const v2=await S(tu=>({hasT:tu.every(id=>!!document.querySelector(`#tdWrap tr[data-id="${id}"]`)),lab:/약한 후보 · 시작연도 2010·2011/.test(document.querySelector('#tdWrap').innerText)}),r.tu);
  console.log('  펼침',JSON.stringify(v2));ok(v2.hasT&&v2.lab,'펼친 뒤 약한 후보 묶음이 안 보임');
 });
 // 8) 화면 낱말: 같은 뜻 다른 말(갱신·배정자·Excel), 어려운 행정 말(미입력·조회·초기화·이격) 정리
 await base(F,10,async({pg,tab,S})=>{const hit=new Set();
  for(const t of ['start','hub','move','draw','out']){await tab(t);await pg.waitForTimeout(600);
   const txt=await S(()=>[...document.querySelectorAll('button,label,th,h2,h3,h4,option,[placeholder],[title]')].filter(e=>e.offsetParent!==null||e.tagName==='OPTION').map(e=>(e.innerText||'')+' '+(e.placeholder||'')+' '+(e.title||'')).join('\n'));
   for(const w of ['갱신','미입력','Excel','조회','초기화','이격','배정자','MF 사례'])if(txt.includes(w))hit.add(t+':'+w)}
  console.log('  남은 낱말',JSON.stringify([...hit]));ok(!hit.size,'바꾸기로 한 낱말이 화면에 남음: '+[...hit].join(', '));
 });
 console.log(bad.length?'결과: 실패 '+bad.length:'t_v48 모두 통과');
})();
