// v32 목록 정리 표 밀도: 터치 기기에서 체크박스가 48px로 늘어 한 줄 83px(가로 태블릿 4줄)였던 문제, 첫 칸 전체 누름
const run=require('./base.js');
run(process.argv[2],60,async({pg,tab})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};
 await tab('tidy');await pg.waitForTimeout(600);
 const r=await pg.evaluate(()=>{const tr=document.querySelectorAll('#tdWrap tbody tr[data-id]')[1];const c=tr.querySelector('input[type=checkbox]').getBoundingClientRect();const hs=[...document.querySelectorAll('#tdWrap tbody tr[data-id]')].map(x=>x.getBoundingClientRect().height).sort((a,b)=>a-b);return {h:Math.round(hs[hs.length>>1]),ck:Math.round(c.height),touch:matchMedia('(pointer:coarse)').matches}});
 ok(r.h<=66,'줄 높이 중앙값 66px 이하: '+r.h);ok(r.touch?(r.ck>=20&&r.ck<=26):r.ck<=26,'체크박스 크기(터치 기기 20~26px): '+r.ck);
 await pg.evaluate(()=>{document.querySelectorAll('.ts').forEach(x=>x.remove());document.querySelector('#tdWrap tbody tr[data-id]:nth-child(2)').scrollIntoView({block:'center'})});await pg.waitForTimeout(200);
 const td=await pg.$('#tdWrap tbody tr[data-id]:nth-child(2) td.ck32');const b=await td.boundingBox();
 await pg.mouse.click(b.x+b.width/2,b.y+b.height-6);await pg.waitForTimeout(200);
 ok(await pg.evaluate(()=>document.querySelector('#tdWrap tbody tr[data-id]:nth-child(2) input[type=checkbox]').checked),'체크박스 칸 빈 곳을 눌러도 골라짐');
 ok(!(await pg.evaluate(()=>document.querySelector('#drawer.on'))),'고치기 칸은 열리지 않음');
 console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과');if(bad)console.log('errs ["density32"]');
},process.env.DEV);
