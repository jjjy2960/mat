// 12-15R2 부서 통합: 규칙 만들기, 목록 철 일괄 변경, 입력 자동 변환과 '이 철만 그대로', 되돌리기, 대장 철 묶어 보기
const run=require('./base.js');
run(process.argv[2],+process.env.N||60,async({pg,tab,modal,toast,dl,card})=>{
  const bad=m=>console.log('Error: '+m);
  const depts=()=>pg.evaluate(()=>{const c={};for(const x of window.__slr.I.values())if(!x.del&&x.dev!=='LEDGER'){const d=x.dept||'';c[d]=(c[d]||0)+1}return c});
  const alias=async()=>JSON.parse(await pg.evaluate(()=>window.__slr.workText())).alias?.dept||{};
  const open=async()=>{if(await pg.$eval('#opOpen',e=>!!e.getClientRects().length).catch(()=>false))await pg.click('#opOpen');else await pg.evaluate(()=>operationHome());await pg.waitForTimeout(400);await pg.click('#modalBox [data-op=dmerge]');await pg.waitForTimeout(500)};
  const c0=await depts();const names=Object.entries(c0).filter(([k])=>k).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  console.log('처음 부서',JSON.stringify(c0));if(names.length<3){bad('시험 자료에 부서가 3개 이상 없음');return}
  const [X,Y,Z]=names,T='통합지원과',want=c0[X]+c0[Y];
  await open();
  if(!(await pg.$('#to58')))return bad('부서 통합 창이 안 열림');
  const okDis=()=>pg.$eval('#modalBox .acts [data-i="1"]',b=>b.disabled);
  if(!(await okDis()))bad('아무것도 안 골랐는데 통합 단추가 켜짐');
  await pg.fill('#to58',T);await pg.check(`#list58 input[value="${X}"]`);await pg.check(`#list58 input[value="${Y}"]`);await pg.waitForTimeout(200);
  const sum=await pg.textContent('#sum58');console.log('요약',sum);if(!sum.includes('목록 '+want+'철'))bad('요약의 철 수가 다름 (기대 '+want+')');if(await okDis())bad('조건을 채웠는데 통합 단추가 꺼짐');
  const box=await pg.$eval('#modalBox',e=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),innerWidth,innerHeight]});console.log('창 크기',box);
  const small=await pg.$$eval('#list58 .row58',rs=>rs.filter(r=>r.getBoundingClientRect().height<44).length);if(small)bad('44px보다 낮은 선택 줄 '+small);
  if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT});
  await pg.click('#modalBox .acts [data-i="1"]');await pg.waitForTimeout(600);
  const t1=await toast();console.log('알림',t1);if(!t1.includes(T))bad('통합 알림 없음');
  const c1=await depts();console.log('통합 뒤',JSON.stringify(c1));
  if(c1[X]||c1[Y])bad('옛 부서명이 남음');if(c1[T]!==want)bad('새 부서 철 수 '+c1[T]+' (기대 '+want+')');
  const a1=await alias();if(a1[X]?.to!==T||a1[X]?.m!==1||a1[Y]?.to!==T)bad('통합 규칙이 저장 안 됨 '+JSON.stringify(a1));
  const log=await pg.evaluate(X=>{const it=[...window.__slr.I.values()].find(x=>x.dept==='통합지원과'&&(x.log||[]).some(h=>h.f==='dept'));return it?JSON.stringify(it.log.filter(h=>h.f==='dept').slice(-1)):''},X);
  console.log('철 이력',log);if(!log)bad('원래 부서명이 철 이력에 안 남음');
  // 입력: 옛 부서명 → 새 부서명, '이 철만 그대로'
  await tab('input');await pg.waitForTimeout(300);
  await pg.fill('#fDept',X);await pg.press('#fDept','Tab');await pg.waitForTimeout(300);
  const v1=await pg.inputValue('#fDept'),h1=await pg.textContent('#nmHint').catch(()=>'');console.log('입력 자동 변환',v1,'|',h1.trim().slice(0,80));
  if(v1!==T)bad('입력에서 옛 부서명이 바뀌지 않음');if(!h1.includes('부서 통합'))bad('부서 통합 안내 없음');
  const kb=await pg.$('#nmHint [data-keep58]');if(!kb)bad('이 철만 그대로 단추 없음');else{await kb.dispatchEvent('mousedown');await pg.waitForTimeout(300)}
  console.log('그대로 누른 뒤',await pg.inputValue('#fDept'));if(await pg.inputValue('#fDept')!==X)bad('그대로 단추 뒤 값이 옛 이름이 아님');
  const save=async t=>{await pg.fill('#fTitle',t);await pg.fill('#fY1','2019');await pg.fill('#fY2','2019');await pg.press('#fTitle','Enter');await pg.waitForTimeout(400);await modal('last');
    return pg.evaluate(t=>[...window.__slr.I.values()].find(x=>x.title===t)?.dept,t)};
  const d1=await save('옛 부서 그대로 시험');console.log('저장된 부서',d1);if(d1!==X)bad('그대로 고른 철이 저장 때 새 이름으로 바뀜');
  await pg.fill('#fDept',X);await pg.press('#fDept','Tab');await pg.waitForTimeout(300);
  const d2=await save('다음 철 자동 변환 시험');console.log('다음 철 부서',d2);if(d2!==T)bad('다음 철에서 자동 변환이 다시 안 됨');
  // 되돌리기: Z를 통합하고 곧바로 알림의 되돌리기
  const cz=(await depts())[Z];
  await open();await pg.fill('#to58',T);await pg.check(`#list58 input[value="${Z}"]`);await pg.click('#modalBox .acts [data-i="1"]');await pg.waitForTimeout(500);
  const u=await pg.$('#toast button:has-text("되돌리기")');if(!u)bad('되돌리기 단추 없음');else{await u.click();await pg.waitForTimeout(500)}
  const c3=await depts(),a3=await alias();console.log('되돌린 뒤',Z,c3[Z],'규칙',JSON.stringify(a3[Z]||null));
  if(c3[Z]!==cz)bad('되돌리기 뒤 철 수 '+c3[Z]+' (기대 '+cz+')');if(a3[Z]&&a3[Z].to!==Z)bad('되돌리기 뒤 규칙이 남음');/* v38: 되돌리면 다른 기기에도 지워졌다고 알리는 '그대로 둠'(to=자기 이름) 표시가 남는 것이 맞음 */if(a3[X]?.to!==T)bad('되돌리기가 앞선 통합까지 지움');
  // 대장 철: 원본 유지, 정렬에서 새 부서로 묶음
  await tab('out');globalThis.DLN='dm';let f=await dl(async()=>{await card('outLedger');await pg.click('#outLedger');await pg.waitForTimeout(400);await modal('last')});
  require('fs').copyFileSync(f,f+'.xlsx');f=f+'.xlsx';
  await tab('check');await pg.waitForTimeout(300);
  const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),pg.click('#ckLoad')]);await fc.setFiles(f);
  for(let i=0;i<20;i++){await pg.waitForTimeout(300);if(await pg.$('#modal.on')){const b=await pg.$$('#modalBox .acts button');await b[b.length-1].click()}}
  await pg.click('#ckBody [data-cv="sort"]');await pg.waitForTimeout(400);await pg.selectOption('#s44k1','dept');await pg.waitForTimeout(400);
  const gh=()=>pg.$$eval('.g44h .g44n',e=>e.map(x=>x.textContent));const g0=await gh();console.log('대장 부서 묶음',g0.join(' | '));
  const L=await pg.evaluate(()=>{const c={};for(const x of window.__slr.I.values())if(x.dev==='LEDGER'){c[x.dept]=(c[x.dept]||0)+1}return c});
  const [P,Q]=Object.keys(L).filter(k=>k&&k!==T&&k!==X&&k!==Y);if(!Q){bad('대장에 묶을 부서가 둘 이상 없음');return}
  await pg.click('#dm58c');await pg.waitForTimeout(500);await pg.fill('#to58',P);await pg.check(`#list58 input[value="${Q}"]`);await pg.waitForTimeout(150);
  const s2=await pg.textContent('#sum58');console.log('대장 요약',s2);if(!s2.includes('대장 '+L[Q]+'철'))bad('대장 철 수 요약이 다름');
  await pg.click('#modalBox .acts [data-i="1"]');await pg.waitForTimeout(700);
  const g1=await gh();console.log('통합 뒤 묶음',g1.join(' | '));if(g1.includes(Q))bad('대장 정렬에 옛 부서 묶음이 남음');if(g1.length!==g0.length-1)bad('묶음 수가 하나 줄지 않음');
  const orig=await pg.evaluate(Q=>[...window.__slr.I.values()].filter(x=>x.dev==='LEDGER'&&x.dept===Q).length,Q);if(orig!==L[Q])bad('대장 원본 부서가 바뀜');
  await pg.click('.g44h:has-text("'+P+'")');await pg.waitForTimeout(300);const arrow=await pg.$$eval('.t44 td small',e=>e.map(x=>x.textContent).filter(t=>t.includes('→')).length);
  console.log('→ 표시 칸',arrow);if(arrow!==L[Q])bad('대장 표에 새 부서 표시가 '+arrow+'칸 (기대 '+L[Q]+')');
},process.env.DEV);
