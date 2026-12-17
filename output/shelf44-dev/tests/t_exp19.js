// v19 내보내기 모음: 출력 탭·작업 도구에서 열림, 묶음·철 수·못 쓰는 이유, 각 단추가 실제 파일을 내려받음, 최근 내보낸 파일 기록
const run=require('./base.js'),fs=require('fs');
run(process.argv[2],30,async({pg,tab,modal,dl,errs})=>{
  const bad=m=>console.log('Error: '+m),wait=ms=>pg.waitForTimeout(ms);
  const open=async()=>{await tab('out');await wait(200);await pg.click('#exp19Open');await wait(300)};
  await open();
  const info=await pg.evaluate(()=>({h:document.querySelector('#modalBox h3')?.textContent,groups:[...document.querySelectorAll('#modalBox .exp19 th')].map(t=>t.textContent),
    rows:[...document.querySelectorAll('#modalBox [data-k19]')].map(r=>r.dataset.k19+':'+r.children[1].textContent+':'+(r.querySelector('button[disabled]')?'off':'on'))}));
  console.log(JSON.stringify(info));
  if(info.h!=='내보내기 모음')return bad('창이 안 열림');
  if(info.groups.length!==5)bad('묶음 수 '+info.groups.length);
  if(!info.rows.some(r=>r.startsWith('led:')&&r.endsWith(':off')))bad('대장 없을 때 점검 결과가 꺼지지 않음');
  if(!info.rows.some(r=>r==='form:30철:on'))bad('목록대장 철 수가 30철이 아님');
  const tries=[['form','xl','xlsx'],['form','csv','csv'],['work','xl','xlsx'],['report','xl','xlsx']];
  for(const [k,b,ext] of tries){
    if(!await pg.$('#modal.on'))await open();
    globalThis.DLN='exp19'+k+b;
    const p=await dl(async()=>{await pg.click(`#modalBox [data-k19=${k}] [data-x19=${b}]`);for(let i=0;i<4;i++){await wait(500);if(await pg.$('#modal.on')&&!(await pg.$('#modalBox .exp19')))await modal('last')}});
    const sz=p?fs.statSync(p).size:0;console.log(k,b,p?'받음 '+sz+'B':'없음');if(!p||sz<200)bad(k+' '+b+' 내려받기 실패');
    await pg.keyboard.press('Escape');await wait(200);
  }
  await open();const log=await pg.evaluate(()=>document.querySelector('#modalBox details summary')?.textContent||'');console.log('기록',log);if(!/최근 내보낸 파일 [4-9]/.test(log))bad('최근 내보낸 파일 기록이 없음');
  await pg.keyboard.press('Escape');await wait(200);
  await pg.evaluate(()=>operationHome());await wait(300);await pg.fill('#find28','내보내기');await wait(150);
  const vis=await pg.evaluate(()=>{const b=document.querySelector('#modalBox [data-op=exports]');return !!b&&b.offsetParent!==null});if(!vis)bad('작업 도구 검색에 내보내기 모음이 안 나옴');
  await pg.click('#modalBox [data-op=exports]');await wait(400);if(!await pg.$('#modalBox .exp19'))bad('작업 도구에서 내보내기 모음이 안 열림');
  if(errs.length)bad('오류 '+errs.join(' | '));console.log('끝');
},process.env.DEV);
