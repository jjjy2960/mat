const __ENV=require('./env.js');// v34 5번: 색을 고른 적 없는 기기는 기기 설정(다크·대비 높임)을 따르고, 고른 적이 있으면 그대로. 윈도 고대비는 덧씌우지 않음
const {chromium}=require('playwright');const F=process.argv[2];
(async()=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};const errs=[];const br=await chromium.launch();
 async function skin(opts,init){const ctx=await br.newContext({viewport:{width:1200,height:800},...opts});if(init)await ctx.addInitScript(init);const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(__ENV.fileUrl(F));await pg.waitForTimeout(600);const r=await pg.evaluate(()=>({s:document.documentElement.dataset.skin,stored:localStorage.getItem('slr-skin28'),label:document.getElementById('skin28').textContent}));return {pg,ctx,r}}
 let x=await skin({colorScheme:'light'});ok(x.r.s==='day'&&!x.r.stored,'밝은 기기, 고른 적 없음 → 기본, 저장 안 함');await x.ctx.close();
 x=await skin({colorScheme:'dark'});ok(x.r.s==='night'&&!x.r.stored&&x.r.label.includes('기기 설정'),'다크 기기 → 다크(기기 설정 표시) '+x.r.label);
 // 기기 설정이 바뀌면 따라감
 await x.pg.emulateMedia({colorScheme:'light'});await x.pg.waitForTimeout(200);ok(await x.pg.evaluate(()=>document.documentElement.dataset.skin)==='day','기기를 밝게 바꾸면 따라서 기본');
 // 단추로 한 번 고르면 저장, 그 뒤로는 기기 설정을 따르지 않음
 await x.pg.evaluate(()=>document.getElementById('skin28').click());const after=await x.pg.evaluate(()=>({s:document.documentElement.dataset.skin,stored:localStorage.getItem('slr-skin28')}));
 ok(after.s==='night'&&after.stored==='night','단추로 고르면 저장');await x.pg.emulateMedia({colorScheme:'light'});await x.pg.waitForTimeout(200);
 ok(await x.pg.evaluate(()=>document.documentElement.dataset.skin)==='night','고른 뒤에는 기기 설정이 바뀌어도 그대로');await x.ctx.close();
 x=await skin({colorScheme:'dark'},()=>localStorage.setItem('slr-skin28','day'));ok(x.r.s==='day','이미 기본을 고른 기기는 기기가 다크여도 기본(업데이트로 안 바뀜)');await x.ctx.close();
 x=await skin({contrast:'more'});ok(x.r.s==='high','대비 높임 기기 → 고대비');await x.ctx.close();
 x=await skin({forcedColors:'active',colorScheme:'dark'});ok(x.r.s==='day','윈도 고대비(forced-colors) → 우리 테마를 덧씌우지 않음(기본)');await x.ctx.close();
 await br.close();console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과');console.log('errs',JSON.stringify(errs.slice(0,4)));if(bad)console.log('errs ["skin34"]');
})();
