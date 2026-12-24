// v96 UX 심리학: 현장 층에서는 속도 숫자(철당 N초·시간당 N철)를 보이지 않음(경계 감소·속도-정확도 맞바꿈), 시작 화면 [고대비] 이름 겹침 정리
const run=require('./base.js');const F=process.argv[2];
run(F,1,async({pg,tab,S})=>{
  const bad=[];
  await S(()=>setLayer45('field'));await pg.waitForTimeout(300);await tab('input');
  /* 입력 시각을 앞당겨 '시간당'이 나올 조건(10철 이상·0.2시간 넘음)을 만듦 */
  for(let i=2;i<=12;i++){await pg.fill('#fTitle','철'+i);await pg.fill('#fY1','2011');await pg.press('#fTitle','Enter');await pg.waitForTimeout(60)}
  await S(()=>{let k=0;const t0=Math.max(new Date().setHours(0,0,0,0),Date.now()-3600e3)/* v127: 자정 직후에 돌면 어제 입력이 되어 실패했음 */;for(const it of __slr.I.values()){it.at=t0+(k++)*300e3}renderTodayCnt()});
  const tc=await S(()=>document.querySelector('#todayCnt')?.innerText||'');if(/시간당/.test(tc))bad.push('현장 오늘 칸에 시간당: '+tc);
  await pg.fill('#inShelf','01-02');await pg.press('#inShelf','Enter');await pg.waitForTimeout(500);
  const ts=await S(()=>[...document.querySelectorAll('#toast,.toast,[id^=toast]')].map(e=>e.innerText).join(' | '));
  if(!/01-01 마침/.test(ts))bad.push('서가 마침 알림이 안 나옴: '+ts);if(/철당|시간당/.test(ts))bad.push('현장 서가 마침 알림에 속도: '+ts);
  await S(()=>{setTimeout(()=>e9Review('01-01'))});await pg.waitForTimeout(300);
  const rv=await S(()=>document.querySelector('#modalBox')?.innerText||'');if(/철당|시간당/.test(rv))bad.push('현장 검토 표에 속도');
  await pg.keyboard.press('Escape');await pg.waitForTimeout(200);
  /* 관리 층에서는 그대로 보임 */
  await S(()=>setLayer45('admin'));await S(()=>renderTodayCnt());
  const tc2=await S(()=>document.querySelector('#todayCnt')?.innerText||'');if(!/시간당/.test(tc2))bad.push('관리 층 오늘 칸에 시간당이 사라짐: '+tc2);
  await tab('start');await pg.waitForTimeout(300);
  const hc=await S(()=>document.querySelector('#stHc')?.closest('label')?.textContent||'');
  if(/고대비/.test(hc.split('(')[0]))bad.push('시작 화면 #stHc 이름이 [고대비] 테마와 겹침: '+hc.slice(0,40));
  console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v96');
},'Galaxy Tab S7+ landscape');
