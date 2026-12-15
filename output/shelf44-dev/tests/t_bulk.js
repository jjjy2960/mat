// 12-15i 양식·서가: ± 단추는 "칸 수 고치기"를 켰을 때만, 여러 서가 칸 수 한꺼번에 바꾸기, 철 있는 칸은 안 뺌
const run=require('./base.js');
run(process.argv[2],+process.env.N||300,async({pg,tab,toast})=>{
  const bad=m=>console.log('Error: '+m);
  await tab('codes');await pg.waitForTimeout(400);
  const info=()=>pg.evaluate(()=>{const h=document.querySelector('#shNow');const vis=e=>e.getClientRects().length>0;
    const racks=[...h.querySelectorAll('table.rk tr')].map(tr=>[tr.querySelector('.rkchk47')?.value,tr.querySelectorAll('.cells button').length]);
    return {btn:[...h.querySelectorAll('button')].filter(vis).length,steppers:[...h.querySelectorAll('.rkctl')].filter(vis).length,chk:[...h.querySelectorAll('.rkchk47')].filter(vis).length,racks,
      bar:document.querySelector('#bulk47')?.textContent.replace(/\s+/g,' ').trim().slice(0,60),count:document.querySelector('#shCount')?.textContent}});
  const a=await info();console.log('처음',JSON.stringify({btn:a.btn,steppers:a.steppers,chk:a.chk,racks:a.racks.length,bar:a.bar,count:a.count}));
  if(a.steppers||a.chk)bad('처음부터 ± 단추나 고르기 칸이 보임');if(!a.bar.includes('칸 수 고치기'))bad('칸 수 고치기 단추 없음');
  await pg.click('#edit47');await pg.waitForTimeout(300);const b=await info();console.log('고치기 켬',JSON.stringify({btn:b.btn,steppers:b.steppers,chk:b.chk,bar:b.bar}));
  if(b.steppers!==a.racks.length||b.chk!==a.racks.length)bad('고치기 켰는데 ± 단추·고르기 칸 수가 서가 수와 다름');
  const orphan=()=>pg.evaluate(()=>{const ids=new Set([...document.querySelectorAll('#shNow .cells button')].map(c=>c.dataset.go));return [...window.__slr.I.values()].filter(x=>!x.del&&x.shelf&&!ids.has(x.shelf)).length});
  const o0=await orphan();
  const pick=a.racks.slice(0,3).map(x=>x[0]);
  for(const r of pick)await pg.check('.rkchk47[value="'+r+'"]');
  console.log('고른 서가',pick,'표시',await pg.textContent('#n47'));if(await pg.textContent('#n47')!=='3')bad('고른 수 표시');
  await pg.fill('#to47','9');await pg.click('#go47');await pg.waitForTimeout(500);
  const c=await info();const got=c.racks.filter(([k])=>pick.includes(k)).map(x=>x[1]);console.log('9칸으로 바꾼 뒤',JSON.stringify(got),'알림',await toast());
  if(got.some(n=>n!==9))bad('한꺼번에 바꾸기 결과가 9칸이 아님');
  if(!(await pg.evaluate(()=>document.querySelector('#shNow').classList.contains('edit47'))))bad('바꾼 뒤 고치기 모드가 꺼짐');
  // 줄이기: 철 있는 칸 앞에서 멈춤
  const r0=pick[0],r1=pick[1];
  await pg.check('.rkchk47[value="'+r0+'"]');await pg.fill('#to47','1');await pg.click('#go47');await pg.waitForTimeout(500);
  let d=await info();console.log('서가',r0,'1칸으로: 9 →',d.racks.find(([k])=>k===r0)[1],await toast());if(d.racks.find(([k])=>k===r0)[1]!==1)bad('빈 칸이 1칸까지 안 줄어듦');
  const last=await pg.evaluate(r=>{const tr=[...document.querySelectorAll('#shNow table.rk tr')].find(t=>t.querySelector('.rkchk47')?.value===r);const c=[...tr.querySelectorAll('.cells button')];return c[c.length-1].dataset.go},r1);
  await tab('input');await pg.fill('#inShelf',last);await pg.press('#inShelf','Enter');await pg.waitForTimeout(100);await pg.fill('#fTitle','끝 칸 철');await pg.fill('#fY1','2011');await pg.press('#fTitle','Enter');await pg.waitForTimeout(300);
  await tab('codes');await pg.waitForTimeout(300);if(!(await pg.evaluate(()=>document.querySelector('#shNow').classList.contains('edit47'))))await pg.click('#edit47');
  await pg.check('.rkchk47[value="'+r1+'"]');await pg.fill('#to47','1');await pg.click('#go47');await pg.waitForTimeout(500);
  d=await info();const t=await toast();console.log('서가',r1,'끝 칸',last,'에 철 넣고 1칸으로: 9 →',d.racks.find(([k])=>k===r1)[1],'알림',t);
  const st=await pg.evaluate(()=>document.querySelector('#result49')?.textContent||'');console.log('  상태',st);if(!st.includes(last))bad('철 있는 끝 칸을 남겼다는 알림 없음');if(d.racks.find(([k])=>k===r1)[1]!==9)bad('철 있는 끝 칸이 빠짐');
  const o1=await orphan();console.log('서가 없는 철',o0,'→',o1);if(o1>o0)bad('철이 있는 칸이 지워짐');
  await pg.click('#edit47');await pg.waitForTimeout(200);const e=await info();if(e.steppers)bad('고치기 끝을 눌러도 ± 단추가 보임');
});
