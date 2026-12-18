// v34 8번: [서가 완료] 뒤 [다음 서가]는 끝낸 서가·다른 사람 배정 서가를 건너뛰고 내 배정 서가를 먼저
const run=require('./base.js');
run(process.argv[2],0,async({pg,tab,toast})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};
 await tab('input');
 const put=async(sh,t)=>{await pg.fill('#inShelf',sh);await pg.press('#inShelf','Enter');await pg.waitForTimeout(150);
   for(let i=0;i<3&&await pg.$('#modal.on');i++){await pg.click('#modalBox .acts button:last-child');await pg.waitForTimeout(150)}
   await pg.fill('#fTitle',t);await pg.fill('#fY1','2010');await pg.press('#fTitle','Enter');await pg.waitForTimeout(200)};
 for(const sh of ['01-02','01-03','01-04','01-05'])await put(sh,'철 '+sh);
 const me=await pg.evaluate(()=>{const M=__slr.M;M.shelves['01-02'].done=Date.now();M.shelves['01-03'].asg='박';M.shelves['01-05'].asg=M.dev.name;__slr.t16.markMeta();return M.dev.name});
 // 01-01 끝내기 → 01-02(끝남)·01-03(다른 사람)·01-04(배정 없음)·01-05(내 배정) 중 01-05
 await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(200);
 const done=async()=>{await pg.click('#shDone');await pg.waitForSelector('#cnt21',{timeout:3000});await pg.fill('#cnt21','1');await pg.click('#modalBox .acts button.p');await pg.waitForTimeout(300);
   return pg.evaluate(()=>[...document.querySelectorAll('#toast .ts button')].map(b=>b.textContent).join('|'))};
 let b=await done();ok(b.includes('다음 01-05'),'내 배정 서가(01-05)를 먼저 ['+b+'] 나='+me);
 // 01-05도 끝내면 → 배정 없는 01-04
 await pg.fill('#inShelf','01-05');await pg.press('#inShelf','Enter');await pg.waitForTimeout(200);
 b=await done();ok(b.includes('다음 01-04'),'01-05 끝 → 뒤에 남은 서가가 없으면 앞쪽 남은 서가 01-04 ['+b+']');
 ok(!b.includes('01-03')&&!b.includes('01-02'),'끝낸 서가·다른 사람 배정 서가는 건너뜀');
 console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과');if(bad)console.log('errs ["next34"]');
});
