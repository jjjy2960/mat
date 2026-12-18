// v34 6번: [찾기](Ctrl+K)에서 화면·작업 도구도 찾기, 초성 찾기, 비었을 때 최근 쓴 기능 5개
const run=require('./base.js');
run(process.argv[2],0,async({pg,tab})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};
 const open=async()=>{await pg.keyboard.press('Control+k');await pg.waitForSelector('#gsQ',{timeout:3000})};
 const list=()=>pg.evaluate(()=>[...document.querySelectorAll('#gsR .gsi')].map(b=>b.innerText.replace(/\s+/g,' ').trim()));
 const close=async()=>{await pg.keyboard.press('Escape');await pg.waitForTimeout(200)};
 await tab('input');await pg.waitForTimeout(300);
 await open();ok((await list()).length===0,'처음에는 최근 쓴 기능이 없음');
 await pg.fill('#gsQ','목록');await pg.waitForTimeout(150);let L=await list();
 ok(L[0]&&L[0].includes('목록 정리')&&L[0].startsWith('화면'),'"목록" → 첫 줄이 [목록 정리] 화면 ('+L[0]+')');
 await pg.keyboard.press('Enter');await pg.waitForTimeout(300);
 ok(await pg.evaluate(()=>document.body.dataset.tab||document.querySelector('#tabs [aria-selected=true]')?.dataset.t)==='tidy','Enter로 목록 정리 화면으로 감');
 await open();await pg.fill('#gsQ','ㅎㅊㄱ');await pg.waitForTimeout(150);L=await list();
 ok(L.some(x=>x.includes('작업 파일 병합')),'초성 ㅎㅊㄱ → 작업 파일 병합(합치기) '+L.slice(0,3).join(' / '));
 await pg.fill('#gsQ','철1');await pg.waitForTimeout(150);L=await list();ok(L.some(x=>x.includes('A-0001')),'철 찾기는 그대로 (철1 → A-0001)');
 await pg.fill('#gsQ','');await pg.waitForTimeout(150);L=await list();ok(L[0]&&L[0].includes('목록 정리'),'비우면 최근 쓴 기능: '+L.join(' / '));
 await close();
 // 작업 도구 창 검색도 초성
 await pg.click('#opOpen');await pg.waitForSelector('#find28');await pg.fill('#find28','ㅂㅇ');await pg.waitForTimeout(150);
 const t=await pg.evaluate(()=>[...document.querySelectorAll('.tools28 button[data-op]')].map(b=>b.textContent.trim()));
 ok(t.some(x=>x.includes('백업')),'작업 도구 검색 초성 ㅂㅇ → 백업 ('+t.length+'개)');
 // 작업 도구에서 실행한 것도 최근에 들어감
 await pg.click('.tools28 button[data-op="health"]').catch(async()=>{await pg.fill('#find28','상태');await pg.click('.tools28 button[data-op="health"]')});await pg.waitForTimeout(500);
 for(let i=0;i<3&&await pg.$('#modal.on');i++){await pg.keyboard.press('Escape');await pg.waitForTimeout(250)}
 await open();L=await list();ok(L[0]&&L[0].includes('상태 진단'),'작업 도구에서 쓴 것이 최근 첫 줄: '+L[0]);await close();
 console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과');if(bad)console.log('errs ["pal34"]');
});
