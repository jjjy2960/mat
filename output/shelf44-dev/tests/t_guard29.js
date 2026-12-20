const __ENV=require('./env.js');// v29 현장 변수 안전장치: 서가 번호 오타 맞춤, 목록에 없는 서가 알림, 같은 철 두 번 입력 알림, 시계 경고(받은 파일 시각), 병합 미리보기 안내(같은 서가 두 사람)
const run=require('./base.js');
run(process.argv[2],0,async({pg,tab,modal,dl,errs})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};const w=(n=450)=>pg.waitForTimeout(n);
 const toast=()=>pg.evaluate(()=>(document.querySelector('#toast')?.innerText||'').replace(/\s+/g,' '));
 const mt=()=>pg.evaluate(()=>document.querySelector('#modal.on')?document.querySelector('#modalBox').innerText.replace(/\s+/g,' '):'');
 await pg.evaluate(()=>{for(const s of ['01-01','01-02','02-01'])if(!__slr.M.shelves[s])__slr.M.shelves[s]={}});
 ok(await pg.evaluate(()=>shelfNear29('01-1')==='01-01'&&shelfNear29('1-1')==='01-01'&&shelfNear29('0101')==='01-01'&&shelfNear29('09-09')===''&&shelfNear29('01-01')===''),'shelfNear29: 0·줄표만 다르면 목록 번호, 없는 번호는 그대로');
 await tab('input');const sh=async s=>{await pg.fill('#inShelf',s);await pg.press('#inShelf','Enter');await w()};
 await sh('1-2');ok(await pg.evaluate(()=>__slr.M.cur.shelf)==='01-02'&&/1-2 → 01-02/.test(await toast()),'1-2 → 01-02로 맞추고 알림');
 await sh('09-09');ok(await pg.evaluate(()=>__slr.M.cur.shelf)==='09-09'&&/목록에 없는 번호/.test(await toast()),'없는 번호는 그대로 두고 알림');
 await sh('01-01');const it=async(t,y)=>{await pg.fill('#fTitle',t);await pg.fill('#fY1',y);await pg.press('#fTitle','Enter');await w(500)};
 await it('같은 철','2015');ok(!/이미 있습니다/.test(await toast()),'첫 저장은 보통 알림');await it('같은 철','2015');ok(/이미 있습니다/.test(await toast()),'같은 서가·제목·연도 두 번째는 알림');
 await it('같은 철','2016');ok(!/이미 있습니다/.test(await toast()),'연도가 다르면 알리지 않음');
 // 시계: 받은 파일 시각이 지금보다 뒤
 ok(await pg.evaluate(()=>{const b=__slr.M.seenT;__slr.M.seenT=Date.now()+3*864e5;clockCheck();const m=clockMsg();__slr.M.seenT=b;clockCheck();return /이 기기 시계를 확인/.test(m)}),'시계 경고 문구(기기 공통)');
 // 병합 미리보기: 같은 서가 두 사람
 const wf=await dl(()=>pg.click('#saveSt'));for(let i=0;i<2;i++){if(await mt()){await modal('last');await w()}}ok(!!wf,'작업 파일 저장');
 if(wf){const ctx=await pg.context().browser().newContext({acceptDownloads:true});const p2=await ctx.newPage();const e2=[];p2.on('pageerror',e=>e2.push(e.message));await p2.goto(__ENV.fileUrl(process.argv[2]));await p2.waitForTimeout(900);
  const [fc]=await Promise.all([p2.waitForEvent('filechooser'),p2.click('#nsJoin35') /* v83: #nsImport는 숨겨지고 [받은 파일로 참여하기]로 바뀜 */]);await fc.setFiles(wf);await p2.waitForTimeout(1300);
  const lastBtn=async()=>p2.evaluate(()=>{const b=[...document.querySelectorAll('#modalBox .acts button')].filter(x=>!x.disabled);b.length&&b[b.length-1].click()});
  for(let i=0;i<5;i++){const m=await p2.evaluate(()=>document.querySelector('#modal.on')?document.querySelector('#modalBox').innerText:'');if(!m)break;if(await p2.$('#adWho')){await p2.fill('#adWho','둘째사람');await p2.fill('#adCode','B')}else{const ins=await p2.$$('#modalBox input:not([type=checkbox]):not([type=radio])');if(ins[0]&&/이름/.test(m)){await ins[0].fill('둘째사람');if(ins[1])await ins[1].fill('B')}}await lastBtn();await p2.waitForTimeout(900)}
  await p2.evaluate(()=>go('input'));await p2.waitForTimeout(300);await p2.fill('#inShelf','01-01');await p2.press('#inShelf','Enter');await p2.waitForTimeout(400);await p2.fill('#fTitle','둘째 사람 철');await p2.fill('#fY1','2014');await p2.press('#fTitle','Enter');await p2.waitForTimeout(500);
  const [d2]=await Promise.all([p2.waitForEvent('download',{timeout:8000}).catch(()=>null),p2.click('#saveSt')]);let f2=null;if(d2){f2=wf.replace(/[^/]+$/,'guard29_b.json');await d2.saveAs(f2)}ok(!!f2,'둘째 기기 작업 파일');ok(!e2.length,'둘째 기기 오류 없음 '+e2.join('|'));await ctx.close();
  if(f2){await tab('start');const [fc2]=await Promise.all([pg.waitForEvent('filechooser'),pg.click('#stImport')]);await fc2.setFiles(f2);await w(1600);const m=await mt();ok(/같은 서가를 두 사람이 입력/.test(m)&&/01-01/.test(m),'미리보기에 같은 서가 두 사람 안내 ('+m.slice(0,90)+')');
   for(let i=0;i<4;i++){if(!await mt())break;await pg.evaluate(()=>{const b=[...document.querySelectorAll('#modalBox .acts button')].filter(x=>!x.disabled);b[b.length-1].click()});await w(1200)}
   ok(await pg.evaluate(()=>[...__slr.I.values()].some(x=>x.title==='둘째 사람 철'&&!x.del)),'합쳐짐')}}
 console.log('errs',JSON.stringify(errs));if(errs.length)bad++;console.log(bad?'실패 '+bad:'통과');if(bad)throw new Error('guard29 '+bad)},process.env.DEV||'Desktop Chrome');
