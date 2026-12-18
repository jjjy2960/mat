// v19 서고 도면을 작업 파일에 담기: 저장 → workFile에 draw44 → 다른 기기에서 더 늦은 도면을 합치면 바뀜, 더 이른 것은 무시 → 다시 열면 그 도면
// + 예전 판처럼 이 기기(localStorage)에만 있던 도면은 열 때 작업 파일로 옮김
const run=require('./base.js');
run(process.argv[2],60,async({pg,tab,errs})=>{
  const bad=m=>console.log('Error: '+m);
  await tab('draw');await pg.waitForTimeout(500);
  if(!await pg.$('#drawSave38'))return bad('도면 저장 단추 없음');
  await pg.evaluate(()=>{const e=document.querySelector('#title38');e.value='v19 도면 시험';e.dispatchEvent(new Event('change'))});await pg.waitForTimeout(100);
  await pg.evaluate(()=>document.querySelector('#drawSave38').click());await pg.waitForTimeout(200);
  const msg=await pg.textContent('#msg38').catch(()=>'');console.log('저장 알림:',msg);
  const w=await pg.evaluate(()=>workFile([]));
  if(!w.draw44||!w.draw44.d||w.draw44.d.title!=='v19 도면 시험')return bad('작업 파일에 도면이 없음: '+JSON.stringify(w.draw44&&w.draw44.d&&w.draw44.d.title));
  console.log('작업 파일 도면 물체 수',w.draw44.d.objects.length);
  // 더 이른 도면은 무시
  const r1=await pg.evaluate(w=>{const x=JSON.parse(JSON.stringify(w));x.draw44.t-=1e6;x.draw44.d.title='옛 도면';mergeMeta(x);return workFile([]).draw44.d.title},w);
  if(r1!=='v19 도면 시험')bad('더 이른 도면이 덮어씀: '+r1);
  // 더 늦은 도면은 반영, 다시 열면 보임
  const r2=await pg.evaluate(w=>{const x=JSON.parse(JSON.stringify(w));x.draw44.t+=1e6;x.draw44.d.title='다른 기기 도면';mergeMeta(x);return workFile([]).draw44.d.title},w);
  if(r2!=='다른 기기 도면')bad('더 늦은 도면이 반영되지 않음: '+r2);
  await pg.evaluate(()=>{document.querySelector('#studio38')?.remove()});await tab('start');await tab('draw');await pg.waitForTimeout(500);
  const t2=await pg.evaluate(()=>document.querySelector('#title38')?.value);console.log('다시 연 도면 제목',t2);if(t2!=='다른 기기 도면')bad('다시 연 도면이 작업 파일 도면이 아님');
  // 예전 판 이전: draw44 없애고 localStorage에만 두고 열기 → 옮겨짐
  const r3=await pg.evaluate(async w=>{const key=Object.keys(localStorage).find(k=>k.endsWith(':drawing43'));if(!key)return 'no-key';
    const d=JSON.parse(JSON.stringify(w.draw44.d));d.title='예전 기기 도면';localStorage.setItem(key,JSON.stringify(d));
    window.__slr.dropDraw19();document.querySelector('#studio38')?.remove();return key},w);
  if(r3==='no-key')return bad('기기 저장 키 없음');
  await tab('start');await tab('draw');await pg.waitForTimeout(500);
  const r4=await pg.evaluate(()=>workFile([]).draw44?.d?.title);console.log('옮긴 도면',r4);if(r4!=='예전 기기 도면')bad('기기 도면이 작업 파일로 옮겨지지 않음');
  if(errs.length)bad('오류 '+errs.join(' | '));
  console.log('끝');
},'Galaxy Tab S7+ landscape');
