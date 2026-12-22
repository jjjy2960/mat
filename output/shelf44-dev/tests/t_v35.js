const __ENV=require('./env.js');// v35 첫 서가 조사 문서 A1~A8: 조사 만들기(빈 칸·기호 칩·기기 대수), 모드 고른 뒤 안내, 서가 번호 모양,
// 목록 끝 [다음 칸]·[다음 서가], 끝낸 서가 늦은 철 알림, 남은 라벨 알림, 시작 화면 준비 두 줄, 같은 이름 다른 조사 합치기 안내
// 사용: node t_v35.js /abs/Shelf44.html   (DEV=기기 이름)
const {chromium,devices:d0}=require('playwright');const fs=require('fs');
const file=process.argv[2];const OUT=__dirname+'/out/v35/';fs.mkdirSync(OUT,{recursive:true});
const S7UA='Mozilla/5.0 (Linux; Android 13; SM-T976B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const DV={'Galaxy Tab S7+':{userAgent:S7UA,viewport:{width:700,height:1030},deviceScaleFactor:2.5,isMobile:true,hasTouch:true},
 'Galaxy Tab S7+ landscape':{userAgent:S7UA,viewport:{width:1120,height:610},deviceScaleFactor:2.5,isMobile:true,hasTouch:true}};
const dv=process.env.DEV?(DV[process.env.DEV]||d0[process.env.DEV]):{viewport:{width:1440,height:900}};
const errs=[];let bad=0;const ok=(c,m)=>{console.log((c?'통과 ':'실패 → 오류 ')+m);if(!c)bad++};
const tab=(pg,t)=>pg.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);
const toastT=pg=>pg.evaluate(()=>[...document.querySelectorAll('#toast .ts,#toastTop .ts')].map(x=>x.innerText.replace(/\s+/g,' ')).join(' || '));
const toastB=pg=>pg.evaluate(()=>[...document.querySelectorAll('#toast .ts button,#toastTop .ts button')].map(b=>b.textContent));
async function page(br,mode){const ctx=await br.newContext({...dv,acceptDownloads:true});
  if(mode)await ctx.addInitScript(a=>{try{localStorage.setItem('slr-mode',a)}catch(e){}},mode);
  await ctx.addInitScript({path:__dirname+'/ask61auto.js'});const pg=await ctx.newPage();
  pg.on('dialog',d=>d.accept());pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await pg.goto(__ENV.fileUrl(file));await pg.waitForTimeout(700);return pg}
const put=async(pg,sh,t)=>{await tab(pg,'input');await pg.fill('#inShelf',sh);await pg.press('#inShelf','Enter');await pg.waitForTimeout(150);
  await pg.fill('#fTitle',t);await pg.fill('#fY1','2010');await pg.press('#fTitle','Enter');await pg.waitForTimeout(250)};
const cur=pg=>pg.evaluate(()=>__slr.M.cur.shelf);
(async()=>{const br=await chromium.launch();
 try{
  // ── A1·A8 조사 만들기
  const pg=await page(br,null);
  ok(await pg.inputValue('#nsCode')==='','라벨 기호 칸은 비어 있음(미리 A를 넣지 않음)');
  ok((await pg.$$('#startNew [data-c35]')).length===4,'기호 고르기 칩 A·B·C·D');
  ok(!!await pg.$('#nsJoin35'),'위쪽에 [받은 참여 파일로 시작]');
  await pg.click('#nsGo');await pg.waitForTimeout(150);
  const inv=await pg.evaluate(()=>['nsName','nsWho','nsCode'].map(i=>document.getElementById(i).getAttribute('aria-invalid')));
  ok(inv.every(v=>v==='true'),'빈 칸 셋을 한 번에 빨갛게 '+JSON.stringify(inv));
  ok(await pg.evaluate(()=>document.activeElement?.id)==='nsName','첫 빈 칸(조사 이름)으로 커서');
  /* v104: 단추를 덮던 알림 대신 빈 칸마다 바로 아래 안내 */{const n=await pg.evaluate(()=>[...document.querySelectorAll('.bad76')].filter(e=>e.getClientRects().length).map(e=>e.textContent));ok(n.length===3&&/조사 이름/.test(n[0])&&/입력자/.test(n[1])&&/영문/.test(n[2]),'빈 칸마다 바로 아래 안내: '+n.join(' / '))}
  await pg.fill('#nsName','첫서가');await pg.fill('#nsWho','김');
  ok(await pg.evaluate(()=>document.getElementById('nsName').getAttribute('aria-invalid'))===null,'채운 칸은 빨간 표시가 사라짐');
  await pg.click('#startNew [data-c35="B"]');
  ok(await pg.inputValue('#nsCode')==='B'&&await pg.getAttribute('#startNew [data-c35="B"]','aria-pressed')==='true','칩 B를 누르면 기호 B');
  await pg.check('input[name=nsDevs][value=n]');ok((await pg.innerText('#nsDevsHint')).includes('참여 파일'),'여러 대를 고르면 참여 파일 안내');
  await pg.click('#nsGo');await pg.waitForSelector('#modal.on',{timeout:3000});
  const mt=await pg.innerText('#modalBox');ok(mt.includes('무엇을 하나요'),'모드 고르는 창');
  ok(!(await toastT(pg)).includes('조사를 만들었습니다'),'모드를 고르기 전에는 만든 직후 알림을 띄우지 않음');
  await pg.click('#modalBox .acts button:has-text("현장 모드")');await pg.waitForTimeout(400);
  const t1=await toastT(pg);ok(t1.includes('현장 모드')&&t1.includes('서가 번호를 적고')&&!t1.includes('[서가·칸]')&&!t1.includes('[양식'),'현장 모드 알림은 보이는 길만: '+t1.slice(0,90));
  await pg.waitForSelector('#modal.on',{timeout:3000}).catch(()=>{});
  ok((await pg.innerText('#modalBox').catch(()=>'')).includes('기기별 참여 파일'),'여러 대 → 참여 파일 만들기 창으로 이어짐');
  await pg.click('#modalBox .acts button:first-child');await pg.waitForTimeout(200);
  ok(await pg.evaluate(()=>__slr.M.dev.code)==='B','조사 기호 B로 저장');
  // A7 빈 서가 판(현장 모드)
  const empty=await pg.evaluate(()=>{const h=document.getElementById('uxMapInner');return h?h.textContent:''});
  if(empty)ok(!empty.includes('[서가·칸] 탭에서 서가를 먼저'),'현장 모드 빈 서가 판은 숨은 탭을 가리키지 않음: '+empty.slice(0,60));
  // ── A2 서가 번호 모양
  await tab(pg,'input');await pg.fill('#inShelf','1-1');await pg.press('#inShelf','Enter');await pg.waitForTimeout(200);
  ok(await cur(pg)==='01-01','1-1 → 01-01 ('+await cur(pg)+')');ok((await toastT(pg)).includes('번호 모양'),'맞췄다는 알림과 [적은 대로 쓰기]');
  ok((await toastB(pg)).includes('적은 대로 쓰기'),'[적은 대로 쓰기] 단추');
  await put(pg,'01-01','가철');
  await pg.fill('#inShelf','1 2');await pg.press('#inShelf','Enter');await pg.waitForTimeout(200);ok(await cur(pg)==='01-02','1 2 → 01-02 ('+await cur(pg)+')');
  await put(pg,'01-02','나철');
  // ── A3 목록 끝에서 다음 칸·다음 서가
  await pg.click('#shNextB');await pg.waitForTimeout(250);
  const b3=await toastB(pg);ok(b3.includes('다음 칸 01-03')&&b3.includes('다음 서가 02-01'),'마지막 서가 › → '+JSON.stringify(b3));
  await pg.click('#toast .ts button:has-text("다음 서가 02-01"), #toastTop .ts button:has-text("다음 서가 02-01")');await pg.waitForTimeout(300);
  ok(await cur(pg)==='02-01','[다음 서가] → 02-01 ('+await cur(pg)+')');
  await put(pg,'02-01','다철');
  // [서가 완료] 뒤 남은 서가가 없으면 새 번호 두 단추
  await pg.click('#shDone');await pg.waitForSelector('#cnt21',{timeout:3000});await pg.fill('#cnt21','1');await pg.click('#modalBox .acts button.p');await pg.waitForTimeout(400);
  const b3b=await toastB(pg);ok(b3b.includes('다음 01-01')&&b3b.some(x=>x.includes('다음 칸 02-02')),'서가 완료 뒤 뒤쪽에 남은 서가 없음 → 앞쪽 안 끝낸 서가와 새 번호 둘 다 '+JSON.stringify(b3b));
  // ── A4 끝낸 서가에 늦은 철
  await put(pg,'02-01','늦게 찾은 철');
  const t4=await toastT(pg),b4=await toastB(pg);
  ok(t4.includes('완료한 서가')&&t4.includes('센 실물 1철')&&t4.includes('입력 2철'),'끝낸 서가 알림: '+t4.slice(0,100));
  ok(b4.includes('되돌리기')&&b4.includes('실물 수 고치기'),'단추 [되돌리기]·[실물 수 고치기] '+JSON.stringify(b4));
  await pg.click('#toast .ts button:has-text("실물 수 고치기"), #toastTop .ts button:has-text("실물 수 고치기")');
  const fx=await pg.waitForSelector('#cnt21',{timeout:3000}).then(()=>true,()=>false);ok(fx,'[실물 수 고치기] → 실물 수 창');
  if(fx){await pg.fill('#cnt21','2');await pg.click('#modalBox .acts button.p');await pg.waitForTimeout(300)}
  ok(await pg.evaluate(()=>__slr.M.shelves['02-01']?.expected)===2,'실물 수 2로 고침');
  // ── A6 남은 라벨
  await pg.evaluate(()=>{const M=__slr.M,n=+String(M.cur.next).split('-')[1];M.labels['B']={to:n+20,log:[]};__slr.t16.markMeta()});
  await put(pg,'02-02','라벨철');
  ok((await toastT(pg)).includes('라벨이 20장 남았습니다'),'남은 라벨 20장 알림: '+(await toastT(pg)).slice(0,80));
  // ── A5 시작 화면 준비 두 줄
  await tab(pg,'start');await pg.waitForTimeout(300);
  const p5=await pg.evaluate(()=>document.querySelector('#t-start .prep35')?.innerText||'');
  ok(p5.includes('까지 출력')&&p5.includes('남은 20장')&&p5.includes('겹침 없음'),'준비 두 줄: '+p5.replace(/\s+/g,' '));
  await pg.screenshot({path:OUT+'start-'+(process.env.DEV||'pc').replace(/\W+/g,'_')+'.png'});
  // ── A1 합치기: 같은 이름, 다른 조사, 같은 기호
  const w=await pg.evaluate(()=>__slr.workText());const wp=OUT+'other.json';fs.writeFileSync(wp,w);
  const p2=await page(br,'admin');await p2.fill('#nsName','첫서가');await p2.fill('#nsWho','이');await p2.fill('#nsCode','B');await p2.click('#nsGo');await p2.waitForTimeout(500);
  await tab(p2,'start');await p2.waitForTimeout(200);
  const [fc]=await Promise.all([p2.waitForEvent('filechooser',{timeout:6000}),p2.click('#stImport')]);await fc.setFiles(wp);
  await p2.waitForSelector('#modal.on',{timeout:4000});const m1=await p2.innerText('#modalBox');
  ok(m1.includes('기기마다 따로 만든 조사로 보입니다')&&m1.includes('라벨 기호 B'),'같은 이름 다른 조사 → 원인 안내: '+m1.replace(/\s+/g,' ').slice(0,140));
  await p2.click('#modalBox .acts button:first-child');await p2.waitForTimeout(300);
  // ── A8 문구
  ok(!fs.readFileSync(file,'utf8').includes('작업 JSON 다운로드를 요청했습니다'),'"작업 JSON" 낱말 없음');
 }catch(e){console.log('SCRIPT ERROR',e.message.split('\n')[0])}
 console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과');console.log('errs',JSON.stringify(errs.slice(0,6)));await br.close()})();
