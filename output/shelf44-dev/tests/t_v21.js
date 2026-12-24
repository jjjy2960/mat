// v21: 서가 글자 범위 만들기·서가 완료 때 실물 철 수·일일 보고 작업량
const run=require('./base.js');
run(process.argv[2],20,async({pg,tab,modal,toast,errs})=>{
  const bad=m=>console.log('Error: '+m);
  // 1 글자 범위
  const g=await pg.evaluate(()=>{const R=rkState(),keep=JSON.stringify(R.rows);const res={};
    for(const [k,rows] of Object.entries({let:[{a:'A',b:'C',face:1,n:2}],pre:[{a:'B01',b:'B03',face:1,n:1}],num:[{a:'01',b:'02',face:2,n:1}],badr:[{a:'A',b:'B07',face:1,n:2}]})){R.rows=rows;res[k]=rkGen().out}
    R.rows=JSON.parse(keep);return res});
  console.log(JSON.stringify(g));
  if(g.let.join()!=='A-01,A-02,B-01,B-02,C-01,C-02')bad('글자 범위 '+g.let);
  if(g.pre.join()!=='B01-01,B02-01,B03-01')bad('앞 글자 범위 '+g.pre);
  if(g.num.join()!=='01A-01,01B-01,02A-01,02B-01')bad('숫자 범위(기존) '+g.num);
  if(g.badr.length)bad('잘못된 범위인데 만듦 '+g.badr);
  // 2 서가 완료 때 실물 철 수
  await tab('input');
  const sh=await pg.evaluate(()=>{const M=__slr.M;const s=M.cur.shelf;const n=hubData().list.find(g=>g.id===s).n;if(M.shelves[s].done){M.shelves[s].done=0}return {s,n}});
  await pg.click('#shDone');await pg.waitForSelector('#cnt21');
  // v33 보지 않고 세기: 처음 창에 입력한 철 수가 없어야 함 → 다르면 [다시 세기] → 다시 적고 [이대로 끝내기]
  {const t1=await pg.innerText('#modalBox');if(t1.includes('입력한 철 수(')||t1.includes(' '+sh.n+'철'))bad('처음 창에 입력한 철 수가 보임: '+t1.slice(0,120))}
  await pg.fill('#cnt21',String(sh.n+2));await pg.click('#modalBox .acts button.p');await pg.waitForTimeout(300);
  {const t2=await pg.innerText('#modalBox');if(!/수가 다릅니다/.test(t2))bad('차이 창 없음: '+t2.slice(0,120))}
  await pg.click('#modalBox .acts button:has-text("다시 세기")');await pg.waitForSelector('#cnt21');await pg.waitForTimeout(150);
  {const t3=await pg.innerText('#modalBox');if(!/다시 세어/.test(t3)||await pg.inputValue('#cnt21')!=='')bad('다시 세기 창이 비어 있지 않음')}
  await pg.fill('#cnt21',String(sh.n+2));await pg.click('#modalBox .acts button.p');await pg.waitForTimeout(300);
  await pg.click('#modalBox .acts button:has-text("이대로 끝내기")');await pg.waitForTimeout(400);
  const st=await pg.evaluate(s=>{const M=__slr.M;return ({e:M.shelves[s].expected,d:!!M.shelves[s].done,t:document.querySelector('#toast')?.textContent||''})},sh.s);
  console.log(JSON.stringify(st));
  if(st.e!==sh.n+2||!st.d)bad('실물 철 수 저장 안 됨');if(!/2철 덜 입력/.test(st.t))bad('차이 알림 없음: '+st.t);
  // 풀고 다시 끝낼 때 건너뛰기
  await pg.click('#shDone');await pg.waitForTimeout(200);await pg.click('#shDone');await pg.waitForSelector('#cnt21');
  await pg.click('#modalBox .acts button:has-text("세지 않고 끝내기")');await pg.waitForTimeout(300);
  if(!(await pg.evaluate(s=>!!__slr.M.shelves[s].done,sh.s)))bad('건너뛰기 뒤 끝나지 않음');
  // 3 작업량
  const r=await pg.evaluate(s=>{const L=[...__slr.I.values()].filter(x=>!x.del).slice(0,12),t0=new Date().setHours(9,0,0,0);
    L.forEach((x,i)=>{x.at=t0+i*3*60000+(i>=6?3600000:0);x.by='시험자'});
    const d=rpData(new Date(t0).toLocaleDateString('sv'));const g=d.who.find(w=>w.who==='시험자');return {act:g.act,rate:g.rate,iss:d.iss.find(x=>/실물 철 수와 다른 서가/.test(x[0]))||d.iss.at(-1)}/* v42: 이상 항목에 '건너뛴 임시번호'가 늘어 마지막 줄이 아니게 됨 → 이름으로 찾음 */},sh.s);
  console.log(JSON.stringify(r));
  if(r.act!==30||r.rate!==24)bad('작업량 계산 '+JSON.stringify(r)); // 3분 간격 10번=30분(1시간 빈틈 뺌), 12철/0.5시간
  if(!/실물 철 수와 다른 서가/.test(r.iss[0])||!String(r.iss[1]).startsWith('1'))bad('일일 보고 서가 차이 '+r.iss);
  await tab('out');await pg.waitForTimeout(300);
  await tab('input');await pg.waitForTimeout(200);
  // 수가 맞으면 바로 끝나고 '맞습니다' 알림
  await pg.click('#shDone');await pg.waitForTimeout(200);await pg.click('#shDone');await pg.waitForSelector('#cnt21');
  await pg.fill('#cnt21',String(sh.n));await pg.click('#modalBox .acts button.p');await pg.waitForTimeout(400);
  {const t4=await pg.evaluate(()=>document.querySelector('#toast')?.textContent||'');if(!/맞습니다/.test(t4)||await pg.$('#modal.on'))bad('수가 맞을 때 알림 없음/창 남음: '+t4)}
  if(errs.length)bad('오류 '+errs.join(' | '));console.log('끝');
});
