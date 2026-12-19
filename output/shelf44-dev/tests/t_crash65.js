const __ENV=require('./env.js');// v65 보호 확인 시험(재발 막기 시험 아님 — v64에서도 통과): 고친 직후, 디스크 저장이 끝나기 전에 앱이 강제로 꺼지는 경우(창 닫힘 처리 pagehide가 불리지 않음)
// — 안드로이드가 백그라운드 앱을 죽이거나 탭이 멈춰 꺼질 때. 비상 기록이 '고친 순간' 써져 있어야 다시 열 때 되살아남.
const run=require('./base.js');
run(process.argv[2],40,async({pg,tab,errs})=>{
  const bad=m=>console.log('Error: '+m),wait=ms=>pg.waitForTimeout(ms);
  await tab('input');await pg.fill('#inShelf','09-01');await pg.press('#inShelf','Enter');await wait(150);
  await pg.fill('#fTitle','꺼짐시험');await pg.fill('#fY1','2019');await pg.press('#fTitle','Enter');await wait(1500);
  const id=await pg.evaluate(()=>[...__slr.I.values()].find(x=>x.title==='꺼짐시험')?.id);
  if(!id){bad('준비: 철이 만들어지지 않음');return}
  // 디스크(IndexedDB) 쓰기를 붙잡아 둠: 다른 연결에서 쓰기 거래를 계속 열어 두면 앱의 저장 거래가 기다림
  await pg.evaluate(()=>new Promise(res=>{const r=indexedDB.open('shelf-register');r.onsuccess=()=>{const db=r.result;const tx=db.transaction(['kv','items'],'readwrite');const st=tx.objectStore('kv');
    const spin=()=>{st.get('~hold').onsuccess=spin};spin();res(true)}}));
  await pg.evaluate(i=>{startGroup('고침');setF(__slr.I.get(i),'title','꺼진뒤살아남');markItem(i);endGroup()},id);
  await wait(300);
  const st=await pg.evaluate(()=>({lsp:(localStorage.getItem('slr-pend')||'').includes('꺼진뒤살아남')}));
  console.log('꺼지기 전 비상 기록에 고친 제목',st.lsp);
  const ctx=pg.context();const cdp=await ctx.newCDPSession(pg);
  cdp.send('Page.crash').catch(()=>{});
  await new Promise(r=>setTimeout(r,1500));
  const p2=await ctx.newPage();await p2.goto(__ENV.fileUrl(process.argv[2]));await p2.waitForTimeout(2500);
  const t=await p2.evaluate(i=>__slr.I.get(i)?.title,id);
  console.log('다시 연 뒤 제목',t);
  if(t!=='꺼진뒤살아남')bad('저장 도중 앱이 꺼지자 고친 제목이 사라짐 ('+t+')');
  await p2.close();console.log('끝');
});
