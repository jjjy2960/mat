// 12-15R5 앱 안 확인 창(ask61): 브라우저 confirm() 대신. 다른 창 위에 뜨는지, Esc·Enter·초점, 실제 흐름(철 이력 복원)
const run=require('./base.js');
run(process.argv[2],5,async({pg,S})=>{
  const bad=m=>console.log('Error: '+m);
  await S(()=>{window.__ask61manual=true});
  const top=()=>S(()=>{const d=document.querySelector('dialog.ask61');if(!d)return null;const r=d.getBoundingClientRect();const e=document.elementFromPoint(r.x+r.width/2,r.y+20);
    return {top:d.contains(e),focus:document.activeElement?.dataset?.v,w:r.width,vw:innerWidth,btn:[...d.querySelectorAll('button')].map(b=>Math.round(b.getBoundingClientRect().height)),red:getComputedStyle(d.querySelector('[data-v="1"]')).backgroundColor,txt:d.innerText.replace(/\s+/g,' ')}});
  // 1) 도면 같은 <dialog> 위에서
  await S(()=>{const d=document.createElement('dialog');d.id='base61';d.innerHTML='<p>아래 창</p>';document.body.append(d);d.showModal();window.__r61=[];ask61('지울까요?\n되돌릴 수 없습니다',{ok:'지우기',danger:1}).then(v=>__r61.push(v))});
  await pg.waitForTimeout(150);let t=await top();console.log('danger',JSON.stringify(t));
  if(!t||!t.top)bad('확인 창이 맨 위에 보이지 않음');if(t&&t.focus!=='0')bad('위험 작업인데 처음 초점이 실행 단추');if(t&&!/rgb\(180, 35, 24\)/.test(t.red))bad('위험 단추 색');
  if(t&&!/지울까요\? 되돌릴 수 없습니다 취소 (Esc )?지우기/.test(t.txt))bad('문구·단추 이름: '+t.txt);
  await pg.keyboard.press('Enter');await pg.waitForTimeout(150);
  let r=await S(()=>[__r61.slice(),!!document.querySelector('dialog.ask61'),document.querySelector('#base61').open]);console.log('enter on danger',JSON.stringify(r));
  if(r[0][0]!==false||r[1]||!r[2])bad('위험 창에서 Enter가 취소가 아님 또는 아래 창이 닫힘');
  await S(()=>{ask61('계속할까요?',{ok:'계속'}).then(v=>__r61.push(v))});await pg.waitForTimeout(150);
  t=await top();if(t.focus!=='1')bad('일반 확인 창 첫 초점');
  await pg.keyboard.press('Enter');await pg.waitForTimeout(150);
  await S(()=>{ask61('또?',{ok:'계속'}).then(v=>__r61.push(v))});await pg.waitForTimeout(150);
  await pg.keyboard.press('Escape');await pg.waitForTimeout(150);
  r=await S(()=>[__r61.slice(),document.querySelector('#base61').open]);console.log('enter/esc',JSON.stringify(r));
  if(JSON.stringify(r[0])!=='[false,true,false]')bad('Enter·Esc 결과');if(!r[1])bad('Esc가 아래 창까지 닫음');
  await S(()=>document.querySelector('#base61').close());
  // 2) 실제 흐름: 철 이력(#modal) 위에서 복원 확인 → Esc는 확인 창만 닫음 → 다시 눌러 복원
  const id=await S(()=>[...window.__slr.I.keys()][0]);
  await S(id=>{const it=window.__slr.I.get(id);startGroup('시험');setF(it,'note','바뀜');endGroup()},id).catch(e=>bad('준비 실패 '+e.message));
  await pg.evaluate(()=>document.querySelector('#tabs button[data-t=hub]').click());await pg.waitForTimeout(300);await pg.fill('#hId',id);await pg.click('#hLog');await pg.waitForTimeout(400);
  await pg.click('#modalBox [data-restore="0"]');await pg.waitForTimeout(200);
  t=await top();console.log('restore ask',t&&t.txt);if(!t||!t.top)bad('철 이력 위에 확인 창이 안 보임');if(t&&/&lt;|&amp;/.test(t.txt))bad('문구에 HTML 기호가 보임');
  await pg.keyboard.press('Escape');await pg.waitForTimeout(200);
  r=await S(id=>[!!document.querySelector('dialog.ask61'),document.querySelector('#modal').classList.contains('on'),window.__slr.I.get(id).note],id);console.log('after esc',JSON.stringify(r));
  if(r[0]||!r[1]||r[2]!=='바뀜')bad('Esc 뒤 상태');
  await pg.click('#modalBox [data-restore="0"]');await pg.waitForTimeout(200);
  await pg.click('dialog.ask61 [data-v="1"]');await pg.waitForTimeout(500);
  r=await S(id=>window.__slr.I.get(id).note||'',id);console.log('after ok note=',JSON.stringify(r));if(r==='바뀜')bad('복원되지 않음');
  // 3) 화면 폭
  await S(()=>{ask61('긴 문구 '.repeat(40),{ok:'계속'})});await pg.waitForTimeout(150);t=await top();
  if(t.w>t.vw)bad('확인 창이 화면보다 넓음');if(Math.min(...t.btn)<44)bad('단추 높이 44px 미만 '+t.btn);
  await pg.keyboard.press('Escape');
},process.env.DEV);
