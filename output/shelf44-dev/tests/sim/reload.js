// 사고 1: 저장 직후 새로 고침(reload)·창 강제 닫기(kill). 사용: MODE=reload|kill T=24 DEV=".." node reload.js <html>
const run=require('../base.js');const MODE=process.env.MODE||'reload';const T=+(process.env.T||24);
run(process.argv[2],1,async(h)=>{let pg=h.pg;const ctx=pg.context();const url=pg.url();const w=n=>pg.waitForTimeout(n);const D=[0,5,20,45,90,250,600];const lost={},tot={};let fails=0;const pe=[];
 const hook=p=>{p.on('pageerror',e=>pe.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}))};
 const ready=async()=>{for(let i=0;i<40;i++){await w(150);if(await pg.evaluate(()=>!!(window.__slr&&__slr.M&&document.querySelector('#fTitle'))).catch(()=>false))return true}return false};
 const closeAll=async()=>{for(let i=0;i<4;i++){if(await pg.$('dialog.r13dlg[open]')){await pg.click('dialog.r13dlg button[value=take]').catch(()=>{});await w(250);continue}if(await pg.$('#modal.on')){await pg.evaluate(()=>{const b=document.querySelectorAll('#modalBox .acts button');b.length&&b[b.length-1].click()});await w(250);continue}break}};
 for(let i=0;i<T;i++){const d=D[i%D.length];const title='사고'+MODE+i;
  await pg.evaluate(()=>document.querySelector('#tabs button[data-t=input]').click());await w(150);await closeAll();
  await pg.fill('#fTitle',title);await pg.fill('#fY1','2011');await pg.press('#fTitle','Enter');
  const mem=await pg.evaluate(t=>[...__slr.I.values()].some(x=>!x.del&&x.title===t),title);if(!mem){console.log(' (저장 자체가 안 됨 '+title+')');await closeAll();continue}
  if(d)await w(d);
  if(MODE==='reload'){await pg.reload()}else{await pg.close({runBeforeUnload:false});pg=await ctx.newPage();hook(pg);await pg.goto(url)}
  if(!(await ready())){fails++;console.log('Error: 다시 열리지 않음 ('+i+')');break}
  await closeAll();const has=await pg.evaluate(t=>[...__slr.I.values()].some(x=>!x.del&&x.title===t),title);
  tot[d]=(tot[d]||0)+1;if(!has){lost[d]=(lost[d]||0)+1}
  const dup=await pg.evaluate(()=>{const s=new Set(),a=[];for(const x of __slr.I.values()){if(s.has(x.id))a.push(x.id);s.add(x.id)}return a.length});if(dup){fails++;console.log('Error: 임시번호 겹침')}}
 const n=await pg.evaluate(()=>[...__slr.I.values()].filter(x=>!x.del).length);const L=Object.keys(tot).map(d=>d+'ms '+(lost[d]||0)+'/'+tot[d]).join(' · ');const nl=Object.values(lost).reduce((a,b)=>a+b,0);
 console.log((fails||pe.length?'Error: ':'')+(nl?'잃음 '+nl+'건':'ok  잃은 철 없음')+' · '+MODE+' · 기다린 시간별 잃음/시도: '+L+' · 남은 철 '+n+(pe.length?' · 화면 오류 '+pe.slice(0,3).join(' | '):''));
},process.env.DEV||undefined);
