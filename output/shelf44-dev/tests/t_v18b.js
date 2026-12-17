// v18 복구 지점 창 하나: 시작 화면·바로가기(safety)·작업 도구(points)가 같은 창, 만들기→목록 늘어남, 되돌리기 단추, 옛 입구 없음
const run=require('./base.js');const bad=m=>console.log('  Error: '+m);
run(process.argv[2],20,async({pg,tab,errs})=>{
  const win=()=>pg.evaluate(()=>{const b=document.querySelector('#modal.on #modalBox')||document.querySelector('dialog[open] #modalBox');return b?{h:b.querySelector('h3')?.textContent||'',snaps:b.querySelectorAll('[data-snap]').length,now:!!b.querySelector('#snapNow23'),json:!!b.querySelector('[data-p54=backup]')}:null});
  const shut=async()=>{await pg.keyboard.press('Escape');await pg.waitForTimeout(400)};
  await tab('start');await pg.waitForTimeout(400);
  const old=await pg.evaluate(()=>({det:!!document.querySelector('details#stSnapD'),list:!!document.getElementById('stSnaps')}));if(old.det||old.list)bad('시작 화면에 옛 사본 목록이 남음');
  await pg.click('#stSnapD [data-p54=safety]');await pg.waitForTimeout(800);const a=await win();console.log('시작 화면',JSON.stringify(a));
  if(!a||a.h!=='복구 지점'||!a.now||!a.json)bad('시작 화면에서 복구 지점 창이 안 열림');
  await pg.click('#snapNow23');await pg.waitForTimeout(1500);const b=await win();console.log('만든 뒤',JSON.stringify(b));
  if(!b||b.snaps!==(a?.snaps||0)+1)bad('지금 복구 지점 만들기 뒤 목록이 하나 늘지 않음');
  await shut();
  await pg.evaluate(()=>opRun('points'));await pg.waitForTimeout(900);const c=await win();console.log('작업 도구',JSON.stringify(c));if(!c||c.h!=='복구 지점'||c.snaps!==b?.snaps)bad('작업 도구 [복구 지점]이 같은 창이 아님');
  await shut();
  await pg.evaluate(()=>{const x=document.createElement('button');x.dataset.p54='safety';document.body.append(x);x.click();x.remove()});await pg.waitForTimeout(900);const d=await win();console.log('바로가기',JSON.stringify(d));if(!d||d.h!=='복구 지점')bad('바로가기 [저장·복구]가 같은 창이 아님');
  await shut();
  const t=await pg.evaluate(()=>document.body.innerText);if(/공간·백업 진단/.test(t))bad('공간·백업 진단 입구가 남음');
  // 연속 입력 화면(fast27) → 집중 입력 하나로: 옛 설정이 켜져 있으면 집중 입력으로 옮김
  await pg.evaluate(()=>{const M=window.__slr.M;M.cur.p27={...(M.cur.p27||{}),fast:true}});await tab('input');await pg.waitForTimeout(600);
  const f=await pg.evaluate(()=>({focus:document.getElementById('t-input').classList.contains('focusWork'),fast:document.getElementById('t-input').classList.contains('fast27'),left:!!window.__slr.M.cur.p27?.fast,pin:document.getElementById('pin27')?.textContent||''}));console.log('옛 연속 입력',JSON.stringify(f));
  if(!f.focus||f.fast||f.left)bad('옛 연속 입력 설정이 집중 입력으로 안 옮겨짐');if(/연속 입력/.test(f.pin))bad('입력 설정 단추에 옛 이름이 남음');
  await pg.click('#pin27');await pg.waitForTimeout(500);if(await pg.$('#fast27'))bad('입력 설정 창에 연속 입력 화면 체크가 남음');await pg.keyboard.press('Escape');await pg.waitForTimeout(300);
  console.log('errs',JSON.stringify(errs));
});
