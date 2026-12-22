// v23 모드 잠금(PIN) 제거: 작업 설정에 PIN 칸이 없고, 현장↔관리 모드가 PIN 없이 오가며, 예전 잠금 값이 남아 있어도 묻지 않음
const goMode=async(pg)=>{if(await pg.evaluate(()=>document.documentElement.dataset.screen==='phone')){await pg.click('#menu44');await pg.waitForTimeout(400);await pg.click('#sheet44 [data-btn44=chipMode]');return}if(!(await pg.evaluate(()=>!!document.querySelector('#layerGo45')?.getClientRects().length))){await pg.click('#more16b');await pg.waitForTimeout(300)}await pg.click('#layerGo45')};/* v100: 태블릿·PC는 모드 바꾸기 단추가 [설정 ▾] 안 */
const run=require('./base.js');
run(process.argv[2],20,async({pg,toast})=>{
  const bad=m=>console.log('Error: '+m);
  const mode=()=>pg.evaluate(()=>localStorage.getItem('slr-mode'));
  const band=()=>pg.$eval('#layer45',e=>e.textContent).catch(()=>'');
  // 작업 설정 열기
  await pg.evaluate(()=>operationHome());await pg.waitForSelector('#modalBox [data-op=lock]',{timeout:5000});
  const lbl=await pg.$eval('#modalBox [data-op=lock]',e=>e.textContent);console.log('도구 이름',lbl.replace(/\s+/g,' '));
  if(/잠금/.test(lbl))bad('도구 이름에 잠금이 남음');
  await pg.click('#modalBox [data-op=lock]');await pg.waitForSelector('#logQ',{timeout:5000}).catch(()=>{});
  if(await pg.$('#pinQ'))bad('PIN 칸이 남음');if(await pg.$('#strictQ'))bad('입력 막기 칸이 남음');if(!(await pg.$('#logQ')))bad('작업 이력 저장 단추 없음');
  await pg.keyboard.press('Escape');await pg.waitForTimeout(300);
  // 예전 잠금 값을 심어 두어도 PIN을 묻지 않음
  await pg.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('Q:log'))||'Q:log[]';localStorage.setItem('Q:lock'+k.slice(5),JSON.stringify({salt:'s',hash:'h',strict:true}))});
  await goMode(pg);await pg.waitForTimeout(500);console.log('현장',await mode(),'|',await band());
  if(await mode()!=='field')bad('현장 모드로 안 바뀜');if((await band()).includes('잠금'))bad('띠에 잠금 표시');
  // 현장 모드에서도 입력 저장됨(예전 점검 전용 값 무시)
  await pg.evaluate(()=>document.querySelector('#tabs button[data-t=input]').click());await pg.waitForTimeout(300);
  const n0=await pg.evaluate(()=>[...__slr.I.values()].filter(x=>!x.del).length);
  await pg.fill('#fTitle','잠금 없는 입력');await pg.fill('#fY1','2012');await pg.press('#fTitle','Enter');await pg.waitForTimeout(500);
  const n1=await pg.evaluate(()=>[...__slr.I.values()].filter(x=>!x.del).length);if(n1!==n0+1)bad('현장 모드 입력이 막힘 '+n0+'→'+n1);
  await goMode(pg);await pg.waitForTimeout(500);
  if(await pg.$('#pin59'))bad('PIN을 물음');console.log('관리',await mode());if(await mode()!=='admin')bad('관리 모드로 못 돌아옴');
  const can=await pg.evaluate(()=>!!document.querySelector('#opOpen')?.getClientRects().length);if(!can&&!process.env.DEV)bad('관리 모드인데 작업 도구가 안 보임');
},process.env.DEV);
