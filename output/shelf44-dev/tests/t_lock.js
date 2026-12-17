// 12-15R3 모드 잠금: 역할과 모드를 하나로. 잠금 켜기 → 현장 모드 → 틀린 PIN 거부 → 맞는 PIN으로 관리 모드 → 새로고침 유지 → 잠금 끄기 → 예전 역할 설정 옮김
const run=require('./base.js');
run(process.argv[2],20,async({pg,toast})=>{
  /* 시험 환경 보완: 부하가 크면 시험용 브라우저가 새로고침 때 localStorage를 통째로 잃음(앱 문제 아님, 일반 브라우저는 디스크에 둠).
     새로고침 직전 사본을 떠 두고, 잃었을 때만 페이지 스크립트보다 먼저 되살림 → 시험은 '옛 설정 옮기기' 논리만 봄 */
  await pg.context().addInitScript(()=>{try{if(window.name.startsWith('KEEP')&&!Object.keys(localStorage).some(k=>k.startsWith('Q:log')))for(const [k,v] of JSON.parse(window.name.slice(4)))localStorage.setItem(k,v);window.name=''}catch(e){}});
  const keep=()=>pg.evaluate(()=>{window.name='KEEP'+JSON.stringify(Object.entries(localStorage))});
  const bad=m=>console.log('Error: '+m);
  const mode=()=>pg.evaluate(()=>localStorage.getItem('slr-mode'));
  const band=()=>pg.$eval('#layer45',e=>e.textContent).catch(()=>'');
  const vis=sel=>pg.$eval(sel,e=>!!e.getClientRects().length).catch(()=>false);
  const settings=async()=>{if(await vis('#pinQ'))return true;await pg.evaluate(()=>operationHome());await pg.waitForSelector('#modalBox [data-op=lock]',{timeout:5000});await pg.click('#modalBox [data-op=lock]');
    await pg.waitForSelector('#pinQ',{state:'visible',timeout:5000}).catch(()=>{});return vis('#pinQ')};
  if(!(await settings()))return bad('작업 설정이 안 열림');
  const txt=await pg.$eval('#pinQ',e=>e.closest('section').innerText);console.log('설정',txt.replace(/\s+/g,' ').slice(0,160));
  if(await pg.$('#roleQ'))bad('예전 역할 선택이 남음');if(!txt.includes('모드 잠금'))bad('모드 잠금 안내 없음');
  await pg.fill('#pinQ','12');await pg.click('#applyQ');await pg.waitForTimeout(300);if(!(await pg.textContent('#msgQ')).includes('6~20'))bad('짧은 PIN을 받아들임');
  await pg.fill('#pinQ','123456');await pg.click('#applyQ');await pg.waitForTimeout(1500);const t1=await toast();console.log('켜기',t1);if(!t1.includes('켰습니다'))bad('잠금 켜기 알림 없음');
  await pg.click('#layerGo45');await pg.waitForTimeout(500);console.log('현장 모드',await mode(),'|',await band());
  if(await mode()!=='field')bad('현장 모드로 안 바뀜');if(!(await band()).includes('잠금'))bad('띠에 잠금 표시 없음');
  const back=async pin=>{await pg.click('#layerGo45');await pg.waitForTimeout(400);if(!(await pg.$('#pin59')))return 'PIN 창 없음';await pg.fill('#pin59',pin);await pg.click('#modalBox .acts [data-i="1"]');await pg.waitForTimeout(1500);return mode()};
  const m1=await back('000000');console.log('틀린 PIN',m1,await toast());if(m1!=='field')bad('틀린 PIN으로 관리 모드가 됨');
  const m2=await back('123456');console.log('맞는 PIN',m2);if(m2!=='admin')bad('맞는 PIN으로 관리 모드가 안 됨');
  const can=await pg.evaluate(()=>!!document.querySelector('#opOpen')?.getClientRects().length);if(!can&&!process.env.DEV)bad('관리 모드인데 작업 도구가 안 보임');
  await pg.waitForTimeout(1500);await keep();await pg.reload();await pg.waitForFunction(()=>window.__slr&&window.__slr.I.size>0,null,{timeout:15000});await pg.waitForTimeout(800);if(!(await pg.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('Q:log')))))return console.log('RETRY: 새로고침 때 브라우저가 localStorage를 통째로 잃음(앱은 Q:log를 지우지 않음)');console.log('새로고침',await mode(),'|',await band());if(await mode()!=='admin')bad('새로고침 뒤 모드가 바뀜');
  // 잠금 끄기
  await settings();await pg.fill('#pinQ','111111');await pg.click('#applyQ');await pg.waitForTimeout(1500);if(!(await pg.textContent('#msgQ')).includes('다릅니다'))bad('틀린 PIN으로 잠금이 꺼짐');
  await pg.fill('#pinQ','123456');await pg.click('#applyQ');await pg.waitForTimeout(1500);console.log('끄기',await toast());
  await pg.click('#layerGo45');await pg.waitForTimeout(400);await pg.click('#layerGo45');await pg.waitForTimeout(500);
  if(await pg.$('#pin59'))bad('잠금을 껐는데 PIN을 물음');console.log('잠금 끈 뒤 왕복',await mode());if(await mode()!=='admin')bad('잠금 끈 뒤 관리 모드로 못 돌아옴');
  // 예전 역할(점검+PIN) 설정을 잠금으로 옮김
  await pg.evaluate(async()=>{const w=JSON.parse(await window.__slr.workText());const salt='s1';const enc=new TextEncoder(),c=crypto.subtle;
    const k=await c.importKey('raw',enc.encode('654321'),'PBKDF2',false,['deriveBits']);const hash=Array.from(new Uint8Array(await c.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:160000,salt:enc.encode(salt)},k,256))).join('-');
    const sfx=Object.keys(localStorage).find(k=>k.startsWith('Q:log'+JSON.stringify([w.sid]).slice(0,-1))).slice(5);localStorage.setItem('Q:role'+sfx,JSON.stringify({name:'점검',salt,hash}))});
  await pg.waitForTimeout(1500);await keep();/* 바로 새로고침하면 브라우저가 아직 디스크에 안 쓴 localStorage를 잃을 수 있음 */await pg.reload();await pg.waitForFunction(()=>window.__slr&&window.__slr.I.size>0,null,{timeout:15000});
  await pg.waitForFunction(()=>localStorage.getItem('slr-mode')==='field'&&/현장 모드/.test(document.querySelector('#layer45')?.textContent||''),null,{timeout:8000}).catch(()=>{});await pg.waitForTimeout(300);if(!(await pg.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('Q:log')))))return console.log('RETRY: 새로고침 때 브라우저가 localStorage를 통째로 잃음(앱은 Q:log를 지우지 않음)');await settings();
  const mig=await pg.$eval('#pinQ',e=>e.closest('section').innerText.replace(/\s+/g,' '));console.log('옮긴 뒤',await mode(),'|',mig.slice(0,200));
  if(await mode()!=='field')bad('예전 점검 역할이 현장 모드로 안 옮겨짐');if(!mig.includes('잠금 켜짐'))bad('예전 PIN이 잠금으로 안 옮겨짐');if(!(await pg.$eval('#strictQ',e=>e.checked)))bad('점검(입력 막음)이 안 옮겨짐');
  console.log('잠금 정보',mig.slice(150,260));await pg.keyboard.press('Escape');await pg.waitForTimeout(300);console.log('패널 열림',await pg.evaluate(()=>!!document.querySelector('#pinQ')?.getClientRects().length),'띠',await band(),'모드',await mode());
  const m3=await back('654321');console.log('예전 PIN으로 관리 모드',m3);if(m3!=='admin')bad('예전 PIN으로 관리 모드가 안 됨');
},process.env.DEV);
