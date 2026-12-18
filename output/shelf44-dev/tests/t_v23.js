// v23 (12-15R28): 첫 현장 시뮬레이션에서 고친 것 + 대장 철을 경과·분류·일일 누계에 넣기
const run=require('./base.js');
run(process.argv[2],6,async({pg,tab,errs})=>{
  const bad=m=>console.log('Error: '+m),W=ms=>pg.waitForTimeout(ms),S=(f,a)=>pg.evaluate(f,a);
  // 1 입력칸 바로 아래 오류 문구 · 고치면 사라짐
  await tab('input');await pg.fill('#fTitle','연도 오류 시험');await pg.fill('#fY1','2105');await pg.press('#fTitle','Enter');await W(400);
  const e1=await S(()=>document.getElementById('ie23fY1')?.textContent||'');console.log('inline',e1);
  if(!/시작연도/.test(e1))bad('연도 오류가 입력칸 아래에 없음');
  await pg.fill('#fY1','2015');await W(150);if(await S(()=>!!document.getElementById('ie23fY1')))bad('고친 뒤에도 오류 문구가 남음');
  await pg.press('#fTitle','Enter');await W(400);
  // 2 단계 안내: 서가가 있으면 양식 확인을 끝난 것으로
  await tab('start');const st=await S(()=>document.querySelector('#goNext')?.textContent||'');console.log('next',st);
  if(/양식 확인/.test(st))bad('철·서가가 있는데도 다음 단계가 양식 확인');
  // 3 병합: 상대가 만들었다 지운 철은 삭제 전환·신규로 세지 않음
  const H=require('fs').readFileSync(process.argv[2],'utf8');
  if(!/b\.del&&a&&!a\.del/.test(H)||!/gone23/.test(H))bad('병합 미리보기 삭제 전환 조건이 예전 그대로');
  if(/\['shelves','map','au'/.test(H)||!/함께 바뀌는 설정/.test(H))bad('병합 미리보기에 내부 이름(shelves 등)이 보임');
  // 4 대장 조사: 대장 철(없음 제외)이 경과·분류·일일 누계에 들어감
  const led=await S(()=>{const M=__slr.M,I=__slr.I;M.kind='ledger';const t=Date.now();
    const mk=(id,chk,ret,y)=>{const x={id,dev:'LEDGER',title:'대장 '+id,y1:y,y2:y,ret,dept:'총무과',shelf:'01-01',at:t-864e5*30,chk,cAt:chk?t:0,cBy:chk?'박':'',log:[]};I.set(id,x);markItem(id);return x};
    mk('L-1','있음','5','2001');mk('L-2','없음','5','2001');mk('L-3','','5','2001');mk('L-4','위치다름','영구','2001');
    const ids=a=>a.map(x=>(x.x||x).id);const ex=ids(exRows0(2030,'past').R),so=ids(soRows0({scope:'all',keys:[]}));
    const day=new Date(t).toISOString().slice(0,10),rp=rpData(new Date(t-new Date(t).getTimezoneOffset()*6e4).toISOString().slice(0,10));
    return {ex,so,cum:rp.cum,keys:Object.keys(rp).join()}});
  console.log('led',JSON.stringify(led).slice(0,400));
  if(!led.ex.includes('L-1')||!led.ex.includes('L-3'))bad('보존기간 경과에 대장 철이 빠짐');
  if(led.ex.includes('L-2'))bad('없음 판정 대장 철이 경과 목록에 들어감');
  if(!led.so.includes('L-4')||led.so.includes('L-2'))bad('분류 목록 대장 철 포함 규칙이 틀림');
  // 5 조사 없는 첫 화면: 작업 도구·저장 상태 숨김
  await S(()=>{localStorage.clear();indexedDB.databases&&0});
  const nos=await S(()=>{document.body.classList.add('nos45');const a=getComputedStyle(document.getElementById('opOpen')).display,b=getComputedStyle(document.getElementById('saveSt')).display;document.body.classList.remove('nos45');return a+'/'+b});
  if(nos!=='none/none')bad('조사 없을 때 작업 도구·저장 상태가 보임: '+nos);
  console.log('errs',JSON.stringify(errs));if(errs.length)bad('스크립트 오류 '+errs[0]);
  console.log('v23 done');
});
