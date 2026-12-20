// v75: 서가가 여러 곳(남은 서가 N 표시)일 때 태블릿 가로 위 서가 줄이 두 줄로 넘어가지 않는지
const run=require('./base.js');
run(process.argv[2],1,async({pg})=>{await pg.evaluate(()=>setLayer45('field'));await pg.waitForTimeout(500);
 await pg.evaluate(()=>{const M=__slr.M;for(let i=2;i<=25;i++){const id='03-'+String(i).padStart(2,'0');M.shelves[id]={id,t:Date.now(),order:i,done:0,tf:{}}}});
 await pg.evaluate(()=>document.querySelector('#tabs button[data-t=input]').click());await pg.waitForTimeout(300);
 await pg.fill('#inShelf','03-02');await pg.press('#inShelf','Enter');await pg.waitForTimeout(600);
 const r=await pg.evaluate(()=>{const ib=document.querySelector('#t-input .ibar'),d=document.querySelector('#shDone'),p=document.querySelector('#pin27');return {h:Math.round(ib.getBoundingClientRect().height),same:Math.abs(d.getBoundingClientRect().top-p.getBoundingClientRect().top)<8,left:document.querySelector('#left36').textContent,lab:document.querySelector('label[for=inShelf]').textContent}});
 if(!/남은 서가/.test(r.left))console.log('Error: 남은 서가 표시가 없음 '+r.left);
 if(r.h>=70||!r.same)console.log('Error: 위 서가 줄이 두 줄로 넘어감 높이 '+r.h);
 if(r.lab!=='서가')console.log('Error: 서가 칸 이름표가 사라짐');
 console.log('t_v75b 높이 '+r.h)},'Galaxy Tab S7+ landscape');
