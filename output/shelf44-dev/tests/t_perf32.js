// v32 목록 정리 저장 속도: 기준표 단위과제 5천 건일 때 철 하나 저장이 약 2초(nmAll이 저장마다 이름 3000×3000 비교) → 0.5초 안
const run=require('./base.js');
run(process.argv[2],1500,async({pg,tab})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};
 await pg.evaluate(()=>{const ts=[];for(let i=0;i<5000;i++)ts.push({name:'단위과제 '+i,dept:'부서'+(i%40),ret:['1','3','5','10','30','준영구','영구'][i%7],code:'C'+i});__slr.M.codes.tasks=ts});
 await tab('tidy');await pg.waitForTimeout(800);const times=[];
 for(let k=0;k<3;k++){await pg.evaluate(()=>document.querySelector('#tdWrap tbody tr[data-id] td:nth-child(4)').click());await pg.waitForTimeout(300);await pg.fill('#dNote','메모'+k);
  times.push(await pg.evaluate(()=>{const t=performance.now();document.querySelector('#dSave').click();return Math.round(performance.now()-t)}));
  await pg.evaluate(()=>{if(document.querySelector('#drawer.on'))document.querySelector('#dwX').click()});await pg.waitForTimeout(300)}
 const after=times.slice(1);ok(Math.max(...after)<500,'두 번째부터 저장 0.5초 안: '+times.join(',')+'ms');
 console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과');if(bad)console.log('errs ["perf32"]');
});
