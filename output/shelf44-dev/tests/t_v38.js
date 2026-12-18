const __ENV=require('./env.js');// v38 심층 리뷰(42건)에서 고친 것 중 화면 밖에서 확인할 수 있는 것
// 사용: node t_v38.js ../../Shelf44.html
const {chromium}=require('playwright');
const file=process.argv[2];const errs=[];let bad=0;const ok=(c,m)=>{console.log((c?'통과 ':'실패 → 오류 ')+m);if(!c)bad++};
const tab=(pg,t)=>pg.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);
(async()=>{const br=await chromium.launch();
 try{
  const ctx=await br.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
  await ctx.addInitScript(()=>{try{localStorage.setItem('slr-mode','admin')}catch(e){}});
  await ctx.addInitScript({path:__dirname+'/ask61auto.js'});const pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(__ENV.fileUrl(file));await pg.waitForTimeout(700);
  // g5-1 조사를 열기 전 [기기 점검]이 멈추지 않음
  await pg.evaluate(()=>{const b=document.querySelector('.diag13,.diag16');if(b)b.click()});await pg.waitForTimeout(400);
  const dg=await pg.evaluate(()=>document.querySelector('#modal.on #modalBox')?.innerText||'');
  ok(/기기 점검/.test(dg)&&/조사 없음/.test(dg),'조사 없이 기기 점검 창이 열림');
  await pg.evaluate(()=>document.querySelector('#modal.on #modalBox .acts button')?.click());await pg.waitForTimeout(200);
  await pg.fill('#nsName','2027 본청 지하서고');await pg.fill('#nsWho','김');await pg.fill('#nsCode','A');await pg.click('#nsGo');await pg.waitForTimeout(1200);
  // g1-5 바뀐 것 수: 새 서가에 2철 → 철 2 + 설정 1 이하
  await tab(pg,'input');await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(200);
  for(const t of ['가 철','나 철']){await pg.fill('#fTitle',t);await pg.fill('#fY1','2010');await pg.press('#fTitle','Enter');await pg.waitForTimeout(350)}
  const d=await pg.evaluate(()=>__slr.M.dirty);ok(d>=2&&d<=3,'두 철을 넣은 뒤 바뀐 것 수가 2~3 ('+d+', 고치기 전 6)');
  // g5-3 '2015-16' 제목을 여러 해로: 두 해를 함께 옮김
  await pg.fill('#fTitle','2015-16 학교운영위원회 회의록');await pg.fill('#fY1','2015');
  await pg.fill('#fRet','10년');await pg.dispatchEvent('#fRet','change');
  await pg.evaluate(()=>document.querySelector('#batch9')?.click());await pg.waitForTimeout(400);
  await pg.fill('#b9b','2017');await pg.dispatchEvent('#b9b','input');await pg.waitForTimeout(300);
  const pv=await pg.evaluate(()=>document.querySelector('#b9p')?.innerText||'');
  ok(/2016-17/.test(pv)&&/2017-18/.test(pv)&&!/2016-16|2017-16/.test(pv),'여러 철 한 번에: 2015-16 → 2016-17, 2017-18');
  await pg.evaluate(()=>document.querySelector('#modal.on #modalBox .acts button')?.click());await pg.waitForTimeout(200);
  // g3-4 부서 통합 규칙 고리: 합친 뒤 고리가 남지 않고 이름 찾기가 끝남
  const cy=await pg.evaluate(()=>{const M=__slr.M;M.alias={dept:{'총무과':{to:'총무팀',t:1}},task:{}};nmMerge({alias:{dept:{'총무팀':{to:'총무과',t:2}}}});
    const A=M.alias.dept;const loop=A['총무과'].to==='총무팀'&&A['총무팀'].to==='총무과';return {loop,r:nmResolve('dept','총무과'),r2:nmResolve('dept','총무팀')}});
  ok(!cy.loop&&cy.r===cy.r2,'반대 방향 통합 규칙을 합쳐도 고리 없음 ('+cy.r+')');
  // g1-2 지움과 고침: 옛 사본이 지운 철을 되살리지 않음 / 지운 뒤 고친 사본은 보류
  const cb=await pg.evaluate(()=>{const base={id:'A-0999',shelf:'01-01',title:'x',y1:'2010'};
    const a={...base,del:true,ft:{title:100,del:200}},b={...base,del:false,ft:{title:100}};combine(a,b,false);
    const c={...base,del:true,ft:{title:100,del:200}},e={...base,title:'고침',del:false,ft:{title:300}};combine(c,e,false);
    return {aDel:a.del,aHold:!!a.hold,cHold:!!c.hold}});
  ok(cb.aDel&&!cb.aHold,'옛 사본을 합쳐도 지운 철이 지운 채로 남음');
  ok(cb.cHold,'지운 뒤 다른 기기에서 고친 철은 보류(확인 필요)로 남음');
  // lint-1 모두 지우기 결과가 true/false
  const w=await pg.evaluate(async()=>await wipeAll());ok(w===true,'모두 지우기가 성공을 true로 알림');
 }catch(e){console.log('SCRIPT ERROR',e.message.split('\n')[0]);bad++}
 console.log('errs',JSON.stringify(errs.slice(0,6)));console.log(bad?'실패 '+bad:'모두 통과');await br.close();process.exit(bad?1:0)})();
