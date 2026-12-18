// v32 W1: 확인 창(#modal, dialog 맨 위 층)이 떠 있을 때 알림(toast)이 창 뒤에 가려지지 않는지
const run=require('./base.js');
run(process.argv[2],0,async({pg,tab})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};
 await tab('input');await pg.waitForTimeout(400);
 // 창을 띄운 채 알림을 낸다
 await pg.evaluate(()=>{window.__p32=modal('<h3>시험 창</h3><p>내용</p>',[{label:'닫기',v:1}]);setTimeout(()=>toast('창 위 알림 시험'),50)});
 await pg.waitForTimeout(400);
 const r=await pg.evaluate(()=>{const ts=[...document.querySelectorAll('.ts')].find(x=>x.textContent.includes('창 위 알림 시험'));if(!ts)return {found:false};ts.style.setProperty('pointer-events','auto','important');ts.parentElement.style.pointerEvents='auto';const b=ts.getBoundingClientRect();const x=b.left+b.width/2,y=b.top+b.height/2;const top=document.elementFromPoint(x,y);ts.style.pointerEvents='';ts.parentElement.style.pointerEvents='';return {found:true,visible:b.width>0&&b.height>0,onTop:!!top&&ts.contains(top),top:top?.id||top?.className||top?.tagName}});
 ok(r.found&&r.visible,'창이 떠 있어도 알림이 만들어짐');
 ok(r.onTop,'알림이 창 위에 보임 (맨 위 요소: '+r.top+')');await pg.screenshot({path:'out/toast32.png'});
 // 창을 닫은 뒤 알림 상자는 원래 자리, 맨 위 층 상자는 숨김
 await pg.evaluate(()=>document.querySelector('#modalBox [data-i="0"]').click());await pg.waitForTimeout(300);
 await pg.evaluate(()=>toast('창 닫은 뒤 알림'));await pg.waitForTimeout(200);
 const r2=await pg.evaluate(()=>{const ts=[...document.querySelectorAll('.ts')].find(x=>x.textContent.includes('창 닫은 뒤 알림'));return {inMain:!!ts&&!!ts.closest('#toast'),topOpen:!!document.querySelector('#toastTop:popover-open')}});
 ok(r2.inMain,'창을 닫은 뒤 알림은 원래 알림 자리(#toast)에');
 ok(!r2.topOpen,'창을 닫은 뒤 맨 위 층 알림 상자는 닫힘');
 // 되돌리기 알림(단추)이 창 위에서 눌리는지
 await pg.evaluate(()=>{window.__u32=0;modal('<h3>시험 창 2</h3>',[{label:'닫기',v:1}]);setTimeout(()=>toast('되돌릴 수 있음',null,{label:'되돌리기',fn:()=>{window.__u32=1}}),50)});
 await pg.waitForTimeout(400);
 const bt=await pg.evaluate(()=>{const b=[...document.querySelectorAll('.ts button')].find(x=>x.textContent==='되돌리기');if(!b)return null;const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
 if(bt){await pg.mouse.click(bt.x,bt.y);await pg.waitForTimeout(200)}
 ok(await pg.evaluate(()=>window.__u32===1),'창 위 알림의 [되돌리기] 단추가 눌림');
 console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과');if(bad)console.log('errs ["toast32"]');
});
