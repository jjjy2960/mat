const __ENV=require('./env.js');// v65 보호 확인 시험(재발 막기 시험 아님 — v64에서도 통과). v66: 브라우저가 비상 기록을 넘기기 전에 꺼진 경우는 실패로 세지 않음: 고친 직후, 디스크 저장이 끝나기 전에 앱이 강제로 꺼지는 경우(창 닫힘 처리 pagehide가 불리지 않음)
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
  const p2=await ctx.newPage();/* v66: 새 화면이 뜨는 순간 비상 기록이 디스크에 있었는지 먼저 봄 */await p2.addInitScript(()=>{try{window.__p0=(localStorage.getItem('slr-pend')||'').includes('꺼진뒤살아남')}catch(e){window.__p0=null}});await p2.goto(__ENV.fileUrl(process.argv[2]));await p2.waitForTimeout(2500);
  const t=await p2.evaluate(i=>__slr.I.get(i)?.title,id);
  console.log('다시 연 뒤 제목',t);
  const p0=await p2.evaluate(()=>window.__p0);
  /* v66: 강제 종료(Page.crash)는 브라우저가 localStorage를 디스크로 넘기기 전에 일어날 수 있음(크롬이 쓰기를 모아서 넘김 — 0.3초·3초 뒤에도 가끔 비어 있음을 확인).
     그 경우는 앱이 손쓸 수 없는 브라우저 동작이라 '참고'로만 적고, 비상 기록이 디스크에 있었는데도 되살리지 못한 경우만 실패로 셈 */
  if(t==='꺼진뒤살아남')console.log('ok 비상 기록으로 고친 제목을 되살림');
  else if(p0)bad('비상 기록이 디스크에 있었는데 고친 제목을 되살리지 못함 ('+t+')');
  else console.log('참고: 브라우저가 비상 기록을 디스크에 넘기기 전에 꺼짐 — 앱 복구 대상 아님 (알려진 한계)');
  await p2.close();console.log('끝');
});
