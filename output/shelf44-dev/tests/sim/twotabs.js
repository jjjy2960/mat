// 사고 3: 같은 조사를 창 두 개로 엶. 사용: DEV=".." node twotabs.js <html>
const run=require('../base.js');
run(process.argv[2],1,async({pg,tab,errs})=>{const w=n=>pg.waitForTimeout(n);let bad=0;const ok=(c,m)=>{if(c)console.log('ok  '+m);else{bad++;console.log('Error: '+m)}};
 const save=async(p,t)=>{await p.evaluate(()=>document.querySelector('#tabs button[data-t=input]').click());await p.waitForTimeout(120);await p.fill('#fTitle',t,{timeout:3000}).catch(()=>{});await p.fill('#fY1','2013',{timeout:3000}).catch(()=>{});await p.press('#fTitle','Enter',{timeout:3000}).catch(()=>{});await p.waitForTimeout(400)};
 const titles=p=>p.evaluate(()=>window.__slr&&__slr.I?[...__slr.I.values()].filter(x=>!x.del).map(x=>x.title).sort().join(','):'(안 열림)');
 const dup=p=>p.evaluate(()=>{const o=document.querySelector('#dupTab');return o&&o.style.display!=='none'?o.innerText.replace(/\s+/g,' ').slice(0,80):''});
 await save(pg,'창1-가');await pg.evaluate(()=>__slr.flush());
 const p2=await pg.context().newPage();const e2=[];p2.on('pageerror',e=>e2.push(e.message));p2.on('dialog',d=>d.accept().catch(()=>{}));await p2.goto(pg.url());await p2.waitForTimeout(2500);
 const d2=await dup(p2);ok(!!d2,'둘째 창에 "이미 열려 있음" 알림 → '+d2);
 await save(p2,'창2-몰래');await p2.waitForTimeout(500);await save(pg,'창1-나');await pg.evaluate(()=>__slr.flush());await w(400);
 // 둘째 창에서 [여기서 쓰기]
 const st=await p2.$('#dupSteal');if(st){await st.click();await p2.waitForTimeout(2500);const d1=await dup(pg);ok(/멈췄/.test(d1),'가져가면 첫째 창이 멈췄다고 알림 → '+d1);
  await save(pg,'멈춘창에서입력');await w(500);await save(p2,'창2-가져간뒤');await p2.evaluate(()=>__slr.flush());await p2.waitForTimeout(500)}else console.log('    (가져오기 단추 없음)');
 await p2.reload();await p2.waitForTimeout(2500);const t2=await titles(p2);console.log('    둘째 창 새로 고침 뒤: '+t2);
 ok(/창1-가/.test(t2)&&/창1-나/.test(t2),'첫째 창에서 저장한 철이 그대로 있음');ok(!st||/창2-가져간뒤/.test(t2),'가져간 뒤 둘째 창에서 저장한 철이 있음');
 ok(!/멈춘창에서입력/.test(t2),'멈춘 창에서 넣은 철은 저장되지 않음(알림대로)');
 ok(errs.length===0&&e2.length===0,'화면 오류 없음 → '+errs.concat(e2).slice(0,2).join(' | '));
 console.log(bad?'Error: '+bad+'건 실패':'twotabs 모두 통과');
},process.env.DEV||undefined);
