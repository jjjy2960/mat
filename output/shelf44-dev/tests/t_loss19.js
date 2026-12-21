const __ENV=require('./env.js');// v19 입력 누락 시험: 저장 직후 바로 새로고침(120ms 저장 지연 안)에도 철이 남는지 — 한 철씩·여러 철 한 번에·고치기·지우기·적던 칸
// + 목록대장 엑셀: 화면의 살아 있는 철이 빠짐없이·겹침 없이 들어갔는지(제목·연도 대조, 지운 철은 없어야)
const run=require('./base.js'),{execFileSync}=require('child_process');
run(process.argv[2],40,async({pg,tab,modal,dl,card,errs})=>{
  const bad=m=>console.log('Error: '+m),wait=ms=>pg.waitForTimeout(ms);
  const live=()=>pg.evaluate(()=>[...window.__slr.I.values()].filter(x=>!x.del&&x.dev!=='LEDGER').map(x=>({id:x.id,title:x.title,y1:x.y1,y2:x.y2,shelf:x.shelf})));
  const reload=async()=>{await pg.reload();await wait(1500)};
  // A. 한 철씩 5개 빠르게 → 기다리지 않고 새로고침
  await tab('input');await pg.fill('#inShelf','09-01');await pg.press('#inShelf','Enter');await wait(100);
  const A=['누락A1','누락A2','누락A3','누락A4','누락A5'];
  for(const t of A){await pg.fill('#fTitle',t);await pg.fill('#fY1','2019');await pg.press('#fTitle','Enter');await wait(30)}
  if(!process.env.NOWAIT){const L=await live();const n=A.filter(t=>L.some(x=>x.title===t)).length;console.log('A 새로고침 전 저장된 수',n);if(n<A.length){console.log('modal?',!!await pg.$('#modal.on'),await pg.evaluate(()=>document.querySelector('#modalBox')?.innerText?.slice(0,150)))}}
  await pg.reload();await wait(1500);
  {const L=await live();const miss=A.filter(t=>!L.some(x=>x.title===t));console.log('A 한 철씩 직후 새로고침: 빠짐',miss.length);if(miss.length)bad('저장 직후 새로고침에 빠진 철 '+miss.join(','))}
  // B. 고치기·지우기 직후 새로고침
  const [e1,e2]=(await live()).filter(x=>x.title.startsWith('누락A'));
  await pg.evaluate(([a,b])=>{const I=window.__slr.I;startGroup('고침');setF(I.get(a),'title','고친제목B');markItem(a);endGroup();startGroup('지움');setF(I.get(b),'del',true);markItem(b);endGroup()},[e1.id,e2.id]);
  /* v65: 같은 1ms 안에 새로고침하면, 부하가 클 때 브라우저가 새 화면에 이전 화면의 마지막 비상 기록(localStorage)을 늦게 건네는 일이 있어
     (앱이 아니라 브라우저 프로세스 사이 전달 순서 문제, 사람이 할 수 없는 간격) 전체 시험에서만 가끔 실패했음 → 사람이 할 수 있는 최소 간격 0.1초 */
  await wait(100);
  await pg.reload();await wait(1500);
  {const L=await live();const t1=L.find(x=>x.id===e1.id)?.title,gone=!L.some(x=>x.id===e2.id);console.log('B 고침',t1,'지움',gone);if(t1!=='고친제목B')bad('고친 제목이 새로고침에 사라짐');if(!gone)bad('지운 철이 새로고침 뒤 되살아남')}
  // C. 적다가 저장 안 하고 새로고침 → 적던 제목 되살림
  /* v88: 시험용 headless 브라우저는 부하가 크면 새로고침 사이에 localStorage 쓰기를 잃음(값 하나만 쓰는 빈 페이지로도 재현, 2.7초 기다려도 같음 — 앱과 무관).
     그래서 새로고침 뒤 저장소에 초안이 남아 있는지 먼저 보고: 남았는데 못 되살리면 실패, 브라우저가 잃었으면 최대 3번 다시 함 */
  const hasDraft=()=>pg.evaluate(()=>Object.keys(localStorage).some(k=>/:drafts$/.test(k)&&/적던제목C/.test(localStorage.getItem(k)||'')));
  let v='',kept=false;
  for(let att=1;att<=3;att++){
   await tab('input');await pg.fill('#fTitle','적던제목C');await wait(700);
   console.log('C 새로고침 전 초안',await hasDraft());
   await pg.reload();await wait(1500);
   kept=await hasDraft().catch(()=>false);
   await tab('input');await wait(400);
   for(let k=0;k<20&&(await pg.inputValue('#fTitle').catch(()=>''))!=='적던제목C'&&!(await pg.$('#modal.on'));k++){await wait(250);if(k===8)await tab('input')}
   v=await pg.inputValue('#fTitle').catch(()=>'');if(v!=='적던제목C'){const m=await pg.$('#modal.on');if(m){const tx=await pg.innerText('#modalBox');console.log('C 창:',tx.replace(/\s+/g,' ').slice(0,120));await modal('first');await wait(300);v=await pg.inputValue('#fTitle').catch(()=>'')}}
   if(v==='적던제목C'||kept)break;
   console.log('C 브라우저가 새로고침 사이 저장소 쓰기를 잃음(앱 무관) · 다시',att)
  }
  console.log('C 적던 칸',JSON.stringify(v),'새로고침 뒤 초안',kept);if(v!=='적던제목C')bad(kept?'저장 안 한 적던 제목을 되살리지 못함':'브라우저가 3번 모두 초안 저장을 잃어 되살리기를 확인하지 못함');await pg.fill('#fTitle','');
  // D. 여러 철 한 번에 등록 직후 새로고침
  {const n0=(await live()).length;await tab('input');
   await pg.fill('#inShelf','09-02');await pg.press('#inShelf','Enter');await wait(150);
   if(await pg.evaluate(()=>{const b=document.querySelector('#inputTools13');return !!b&&b.offsetParent!==null&&b.getAttribute('aria-expanded')!=='true'}))await pg.click('#inputTools13');
   await pg.fill('#fTitle','묶음D');await pg.fill('#fY1','2010');await pg.fill('#fRet','5년');await pg.dispatchEvent('#fRet','input');await wait(100);
   await pg.evaluate(()=>document.querySelector('#batch9').click());await wait(300);
   if(!await pg.$('#b9b')){console.log('토스트',await pg.evaluate(()=>document.querySelector('#toast')?.innerText));return bad('여러 철 창이 안 열림')}
   await pg.fill('#b9b','2013');await pg.fill('#b9n','1');await wait(150);console.log('D 미리보기',(await pg.textContent('#b9p')).slice(0,60));
   await pg.click('#modalBox .acts button:has-text("등록")');await wait(40);await pg.reload();await wait(1500);
   const n1=(await live()).length;console.log('D 여러 철',n0,'→',n1);if(n1<n0+4)bad('여러 철 한 번에 등록 직후 새로고침에 빠짐 '+(n1-n0)+'/4')}
  // E. 목록대장 엑셀 대조
  const L=await live();await tab('out');
  const p=await dl(async()=>{await card('outForm');await pg.click('#outForm');await wait(700);await modal('last');await modal('last')});
  if(!p)return bad('목록대장 엑셀이 내려받아지지 않음');
  const r=JSON.parse(String(__ENV.pyRun([require('path').join(__dirname,'chk_loss19.py'),p,JSON.stringify(L)]).stdout));
  console.log('E 목록대장',JSON.stringify(r));
  if(r.missing.length)bad('목록대장에 빠진 철 '+r.missing.length+': '+r.missing.slice(0,5).join(','));
  if(r.extra)bad('목록대장 줄 수가 살아 있는 철보다 많음 '+r.extra);
  if(r.deleted)bad('지운 철이 목록대장에 나옴');
  if(errs.length)bad('오류 '+errs.join(' | '));
  console.log('끝');
},process.env.DEV);
