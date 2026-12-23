/* v112 배치도 그리기: 방 모양·벽 길이·문·기둥·서가 채우기·방 여러 개·층·저장·옛 도면.
   사용: node t_v112.js <html> [기기]. SHOT=폴더 를 주면 화면을 찍음 */
const run=require('./base.js');const dev=process.argv[3]||process.env.DEV,SHOT=process.env.SHOT;
run(process.argv[2],60,async({pg,tab,S,errs})=>{
 let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'통과':'Error: 실패',m)},W=n=>pg.waitForTimeout(n||150);
 const shot=async n=>{if(SHOT)await pg.screenshot({path:SHOT+'/'+n+'.png'})};
 const A=async a=>{await pg.click('#room112 [data-a="'+a+'"]');await W()},I=(k,v)=>pg.fill('#room112 [data-i="'+k+'"]',String(v));
 const doc=()=>S(()=>JSON.parse(JSON.stringify(__slr.M.draw44?.d||null)));
 const mid=async(sel,n=0)=>pg.evaluate(([s,n])=>{const e=document.querySelectorAll(s)[n];if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]},[sel,n]);
 const drag=async(a,b)=>{await pg.mouse.move(a[0],a[1]);await pg.mouse.down();for(let i=1;i<=8;i++)await pg.mouse.move(a[0]+(b[0]-a[0])*i/8,a[1]+(b[1]-a[1])*i/8);await pg.mouse.up();await W()};
 const bb=p=>{const X=p.map(q=>q[0]),Y=p.map(q=>q[1]);return [Math.min(...X),Math.min(...Y),Math.max(...X)-Math.min(...X),Math.max(...Y)-Math.min(...Y)]};
 const items=await S(()=>JSON.stringify([...__slr.I.values()].map(x=>[x.id,x.shelf,x.title])));
 await tab('draw');await W(500);
 if(!(await pg.$('#draw112'))){ok(false,'[배치도 그리기] 단추가 없음');return}
 await shot('0도면');await pg.click('#draw112');await W(300);ok(await pg.isVisible('#room112'),'그리기 화면이 열림');
 /* 1. ㄱ자 방 */
 await pg.click('#room112 [data-shape=L]');await I('nw',16000);await I('nh',12000);await I('nn','문서고A');await shot('1모양');await A('make');
 ok(await pg.locator('#room112 [data-dim]').count()===6,'ㄱ자 방의 벽 숫자 6개');
 ok(/아직 놓지 않은 서가 [1-9]/.test(await pg.innerText('#room112 aside')),'등록 서가가 놓지 않은 목록에 있음');await shot('2ㄱ자');
 /* 2. 벽 길이: 숫자를 누르고 입력 */
 const dims=()=>pg.$$eval('#room112 [data-dim] text',a=>a.map(t=>t.textContent));
 {const c=await mid('#room112 [data-dim] rect',0);await pg.mouse.click(c[0],c[1]);await W();ok(await pg.isVisible('#room112 [data-i=len]'),'숫자를 누르면 길이 칸이 열림');
  ok(await S(()=>document.activeElement?.dataset?.i==='len'),'길이 칸에 바로 입력 가능');await I('len',9000);await pg.press('#room112 [data-i=len]','Enter');await W();ok((await dims()).includes('9 m'),'벽 길이가 9 m로 바뀜 '+(await dims()).join('/'))}
 /* 3. 문 */
 await A('door');ok(await pg.locator('#room112 [data-door]').count()===1,'문이 달림');
 {const a=await mid('#room112 [data-door]');await drag(a,[a[0]+60,a[1]+25]);ok(await pg.locator('#room112 [data-door]').count()===1,'문을 끌어도 벽에 붙어 있음')}
 await A('up');await A('column');ok(/기둥/.test(await pg.innerText('#room112 aside h3')),'기둥을 놓음');await shot('3문기둥');
 /* 4. 채우기 */
 const pick=async n=>{const c=await mid('#room112 [data-name] rect',n||0);await pg.mouse.click(c[0],c[1]);await W()};
 await pick();await A('fill');const say=await pg.innerText('#room112 .note112');ok(/[1-9]\d*개가 들어갑니다/.test(say.replace(/\n/g,'')),'채우기 미리보기: '+say.replace(/\n/g,' '));await shot('4채우기');
 await A('place');await shot('5채움');
 /* 5. 방 추가(다른 층)·복제·안으로 들이기 */
 await A('new');await pg.click('#room112 [data-shape=rect]');await I('nw',6000);await I('nh',5000);await I('nn','지하서고');await I('nf','지하 1층');await A('make');
 ok(await pg.locator('#room112 [data-floor]').count()===2,'층 단추 2개');
 await A('copyroom');ok(await pg.locator('#room112 [data-name]').count()===2,'같은 층에 방이 2개');await shot('6복제');
 /* 6. 방을 끌어 옆 방에 붙이기 */
 {const h=(await mid('#room112 [data-name] rect',1));const e=await pg.evaluate(()=>{const P=[...document.querySelectorAll('#room112 [data-floorhit]')].map(x=>x.getBoundingClientRect());return [P[0].right,P[1].left]});await drag(h,[h[0]-(e[1]-e[0])+4,h[1]+3]);
  const e2=await pg.evaluate(()=>{const P=[...document.querySelectorAll('#room112 [data-floorhit]')].map(x=>x.getBoundingClientRect());return [P[0].right-P[1].left,P[0].top-P[1].top]});ok(Math.abs(e2[0])<8&&Math.abs(e2[1])<2,'방이 옆 방에 붙음 '+e2.map(v=>v.toFixed(1)))}
 {const c=await mid('#room112 [data-dim] rect',2);await pg.mouse.click(c[0],c[1]);await W();await A('dent');const n=await pg.locator('#room112 [data-dim]').count();ok(await pg.locator('#room112 [data-wall]').count()===12,'벽을 안으로 들임(벽 8+4)');await shot('7붙이고들임')}
 /* 7. 되돌리기·다시 */
 await A('undo');ok(await pg.locator('#room112 [data-wall]').count()===8,'되돌리기');await A('redo');ok(await pg.locator('#room112 [data-wall]').count()===12,'다시');
 await A('done');await W(500);ok(!(await pg.$('#room112')),'완료하면 닫힘');
 const d=await doc();ok(d?.rooms112?.length===3,'방 3개 저장');const rk=d.objects.filter(o=>o.k==='서가'),on=rk.filter(o=>o.x<9000);ok(on.length>0,'놓은 서가 '+on.length+' / '+rk.length);
 {const b=d.rooms112.map(r=>bb(r.p)),A=d.rooms112[0];ok(b.some(v=>v[2]===6000),'방 크기 '+JSON.stringify(b));ok(b[1][1]!==b[0][1],'층끼리 겹치지 않게 떨어져 있음')}
 ok(await S(()=>JSON.stringify([...__slr.I.values()].map(x=>[x.id,x.shelf,x.title])))===items,'철 기록은 그대로');
 /* 8. 도면 화면: 방 고르기·입체 */
 ok(await pg.isVisible('#area112'),'볼 방 고르기가 보임');ok(await pg.locator('#area112 option').count()===6,'전체+층 2+방 3');await shot('8도면');
 await pg.selectOption('#area112',{index:5});await W();await shot('9방하나');ok(!/공간 밖/.test(await pg.innerText('#msg38')),'공간 밖 서가 없음: '+(await pg.innerText('#msg38')));
 {await S(()=>{HTMLIFrameElement.prototype.focus=function(){};const o=Element.prototype.append;window.__pr='';Element.prototype.append=function(...a){for(const x of a)if(x?.tagName==='IFRAME'){setTimeout(()=>{window.__pr=x.srcdoc;x.remove()},0);return}return o.apply(this,a)}});
  await S(()=>document.querySelector('#print38').click());await W(300);const b=await pg.$('#modal.on button:has-text("방마다 한 장")');ok(!!b,'인쇄: 방마다 한 장 고르기');if(b)await b.click();await W(400);const n=await S(()=>(window.__pr.match(/<svg /g)||[]).length);ok(n===3,'방마다 한 장 = '+n+'장');ok(await S(()=>/지하서고 2/.test(window.__pr)&&/범례/.test(window.__pr)),'인쇄본에는 방 이름과 표제란');ok(await S(()=>document.querySelector('#area112').value.startsWith('r:')),'인쇄 뒤 보던 방 그대로')}
 await S(()=>document.querySelector('#iso38').click());await W();await shot('10입체');
 /* 9. 다시 열어도 그대로, 방을 지우면 서가가 목록으로 */
 await S(()=>document.querySelector('#flat38').click());await pg.click('#draw112');await W(300);
 await pg.evaluate(()=>{const b=[...document.querySelectorAll('#room112 [data-floor]')].find(x=>!x.textContent.includes('지하'));b.click()});await W();const w0=+(await pg.innerText('#room112 .wait112 h3')).match(/\d+/)[0];
 await pick();await A('delroom');const w1=+(await pg.innerText('#room112 .wait112 h3')).match(/\d+/)[0];ok(w1===w0+on.length,'방을 지우면 서가가 목록으로 '+w0+'→'+w1);
 await A('cancel');await W(200);{const m=await pg.$('#room112');if(m){const y=await pg.$('dialog[open] button:has-text("저장하지 않고 닫기")');if(y)await y.click();await W(200)}}
 ok(!(await pg.$('#room112'))&&(await doc()).rooms112.length===3,'취소하면 저장된 도면 그대로');
 /* 9-1. 그린 뒤 등록한 서가는 목록에 저절로 나오고, 벽 옆에서 돌려도 저장됨 */
 await tab('input');await pg.fill('#inShelf','Z1-01');await pg.press('#inShelf','Enter');await W(250);await pg.fill('#fTitle','새 서가 철');await pg.fill('#fY1','2012');await pg.press('#fTitle','Enter');await W(300);await tab('draw');await W(400);
 await S(()=>document.querySelector('#draw112').click());await W(300);ok(await pg.locator('#room112 [data-put]').evaluateAll(a=>a.some(b=>b.textContent==='Z1')),'새로 등록한 서가 Z1이 목록에 있음');
 await pg.evaluate(()=>{const b=[...document.querySelectorAll('#room112 [data-floor]')].find(x=>x.textContent.includes('지하'));b.click()});await W();await pick();await S(()=>{[...document.querySelectorAll('#room112 [data-put]')].find(b=>b.textContent==='Z1')?.click()});await W();for(let i=0;i<3;i++){await S(()=>document.querySelector('#room112 [data-a=turn]')?.click());await W(60)}await A('done');await W(300);ok(/저장했습니다/.test(await pg.innerText('#msg38'))&&(await doc()).objects.some(o=>o.t==='Z1'&&o.x<9000),'새 서가를 놓고 돌려도 저장됨: '+(await pg.innerText('#msg38')).slice(0,40));
 /* 10. 옛 도면(네모 방 하나, 방 목록 없음)도 열림 */
 await S(()=>{const M=__slr.M,d=JSON.parse(JSON.stringify(M.draw44.d));delete d.rooms112;d.room44={w:20000,h:15000};d.objects.filter(o=>o.k==='서가').forEach((o,i)=>{o.x=1+i%6*4;o.y=1+Math.floor(i/6)*32});M.draw44={d,t:Date.now()+1e6,by:'x'};Object.keys(localStorage).filter(k=>k.endsWith(':drawing43')||k.endsWith(':drawing43:t')).forEach(k=>localStorage.removeItem(k));document.querySelector('#studio38').remove()});
 await tab('input');await W();await tab('draw');await W(400);ok(!/읽지 못해/.test(await pg.innerText('#msg38'))&&!(await pg.isVisible('#area112')),'옛 도면이 그대로 열림');
 await pg.click('#draw112');await W(300);ok(await pg.isVisible('#room112 [data-a=wrap]'),'옛 배치를 둘러싸는 방 만들기 제안');await A('wrap');await shot('11옛도면');ok(await pg.locator('#room112 [data-floorhit]').count()===1&&/서가 [1-9]/.test(await pg.innerText('#room112 aside')),'방 안에 서가가 남아 있음');
 await pg.setViewportSize(pg.viewportSize());
 ok(!errs.length,'화면 오류 없음 '+errs.join('|'));console.log(bad?'Error: 실패 '+bad+'건':'v112 모두 통과')
},dev);
