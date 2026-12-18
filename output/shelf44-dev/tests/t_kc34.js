// v34 10번 확인: [목록 정리] 표 키보드 이동(이미 있던 기능)이 계속 되는지 — ↓↑ 줄 이동, Home/End, Enter로 고치기 칸
const run=require('./base.js');
run(process.argv[2],0,async({pg,tab})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};
 await tab('input');for(const t of ['둘째 철','셋째 철','넷째 철']){await pg.fill('#fTitle',t);await pg.fill('#fY1','2011');await pg.press('#fTitle','Enter');await pg.waitForTimeout(200)}
 await tab('tidy');await pg.waitForTimeout(500);await pg.evaluate(()=>document.activeElement?.blur());
 const cur=()=>pg.evaluate(()=>{const R=[...document.querySelectorAll('#tdWrap tbody tr[data-id]')];return {i:R.findIndex(r=>r.classList.contains('kc')),n:R.length}});
 await pg.keyboard.press('ArrowDown');let c=await cur();ok(c.i===0&&c.n>=4,'↓ 첫 줄 고름 ('+c.i+'/'+c.n+')');
 await pg.keyboard.press('ArrowDown');c=await cur();ok(c.i===1,'↓ 다음 줄');
 await pg.keyboard.press('End');c=await cur();ok(c.i===c.n-1,'End 끝 줄');
 await pg.keyboard.press('Home');c=await cur();ok(c.i===0,'Home 첫 줄');
 await pg.keyboard.press('Enter');await pg.waitForTimeout(300);ok(await pg.evaluate(()=>document.getElementById('drawer')?.classList.contains('on')),'Enter로 고치기 칸 열림');
 console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과');if(bad)console.log('errs ["kc34"]');
});
