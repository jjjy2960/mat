const __ENV=require('./env.js');// 12-15g 작업 도구: 5묶음(저장·백업, 여러 기기 합치기, 검사, 현장 작업 관리, 설정), 고급 접힘, 찾기, 설정 묶음 단추, 29개+2개 빠짐없음
const {chromium,devices}=require('playwright');
(async()=>{const F=process.argv[2];const br=await chromium.launch();const bad=m=>console.log('  Error: '+m);
 for(const dev of ['PC','iPhone 13']){
  const ctx=await br.newContext(dev==='PC'?{viewport:{width:1440,height:900}}:devices[dev]);const pg=(await ctx.addInitScript({path:__dirname+'/ask61auto.js'}),await ctx.newPage());const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>localStorage.setItem('slr-mode','admin'));
  await pg.goto(__ENV.fileUrl(F));await pg.waitForTimeout(700);await pg.fill('#nsName','도구시험');await pg.fill('#nsWho','김');await pg.fill('#nsCode',(await pg.inputValue('#nsCode'))||'A');await pg.click('#nsGo');await pg.waitForTimeout(800);
  await pg.evaluate(()=>operationHome());await pg.waitForTimeout(400);
  const r=await pg.evaluate(()=>({nav:[...document.querySelectorAll('#toolNav28 button')].map(b=>b.textContent.trim()),
   hot:[...document.querySelectorAll('#hot31 button')].map(b=>b.dataset.op),
   secs:[...document.querySelectorAll('.tools28 section')].map(s=>s.querySelector('h4').textContent.trim()+':'+[...s.querySelectorAll(':scope>button')].length+'+'+[...s.querySelectorAll('details button')].length+(s.querySelector('details')?.open?'(열림)':'')),
   all:new Set([...document.querySelectorAll('#modalBox [data-op]')].map(b=>b.dataset.op)).size,
   h:Math.round(document.querySelector('#modalBox').getBoundingClientRect().height)}));
  console.log(dev,JSON.stringify(r));
  if(r.nav.join(',')!=='전체,저장·백업,여러 기기 합치기,검사,현장 작업 관리,설정')bad('묶음 이름·순서');
  if(r.all!==25)bad("도구 수 "+r.all+" (25여야 함: v64에서 납품 전 검사를 상태 진단 창 안으로 합쳐 빼고 작업 파일 회수 현황을 더함, v62에서 프로젝트 전환(시작 화면과 겹침)·일괄 실행 취소·병합 회차([이력 조회·복원] 안 단추와 겹침)를 목록에서 뺌, v44에서 ZIP 시험 복원(저장·백업 창과 겹침)·분할 Excel(내보내기 모음과 겹침)을 뺌, v30에서 기기별 참여 파일을 더함, v27에서 내보내기 모음·표본 검수·결과보고서를 [출력] 탭으로만, v19에서 내보내기 모음을 더함, v16에서 화면 설정·작업자 설정, v18에서 공간·백업 진단(복구 지점 창으로 합침)을 뺌)");
  if(r.secs.some(x=>x.includes('(열림)')))bad('고급이 처음부터 열림');
  await pg.fill('#find28','분할');await pg.waitForTimeout(200);
  const f=await pg.evaluate(()=>({btn:[...document.querySelectorAll('.tools28 button')].filter(b=>b.getClientRects().length).map(b=>b.dataset.op),open:[...document.querySelectorAll('.tools28 details')].filter(d=>d.open&&!d.hidden).length}));
  console.log('  찾기 "분할"',JSON.stringify(f));if(f.btn.includes('excel')||!f.btn.includes('stream')||!f.open)bad('찾기로 고급 도구가 안 보임');
  await pg.fill('#find28','');await pg.click('#toolNav28 button:has-text("설정")');await pg.waitForTimeout(200);
  const gone=await pg.evaluate(()=>!!document.querySelector('.tools28 button[data-op=prefs],.tools28 button[data-op=dev]'));if(gone)bad('화면 설정·작업자 설정이 작업 도구에 남아 있음(머리줄 설정으로 옮김)');
  await pg.click('.tools28 button[data-op=lock]');await pg.waitForTimeout(600);
  const pref=await pg.evaluate(()=>[...document.querySelectorAll('dialog[open],#modal.on #modalBox,.drawer.on,[role=dialog]')].map(e=>e.textContent).join(' ').replace(/\s+/g,' ').slice(0,80));console.log('  모드 잠금 열림',JSON.stringify(pref));if(!/작업 설정|작업 이력/.test(pref)||/PIN/.test(pref))bad('설정 묶음의 작업 설정이 안 열림');
  await pg.keyboard.press('Escape');await pg.waitForTimeout(300);
  await pg.evaluate(()=>operationHome());await pg.waitForTimeout(300);await pg.click('#hot31 button[data-op=health]');await pg.waitForTimeout(900);
  const hl=await pg.evaluate(()=>document.querySelector('#modal.on #modalBox h3')?.textContent||'');console.log('  상태 진단',JSON.stringify(hl));if(!hl)bad('주요 작업 상태 진단이 안 열림');
  if(dev==='PC')await pg.screenshot({path:'out/tools_pc.png'});
  console.log('  errs',JSON.stringify(errs));await ctx.close()}
 await br.close()})();
