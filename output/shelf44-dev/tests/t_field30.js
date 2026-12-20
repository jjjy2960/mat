const __ENV=require('./env.js');// v30 현장 변수 장치: 기기별 참여 파일, 서가 검토 창에서 철 한꺼번에 옮기기, 하루 첫 실행 입력자 확인, 저장 권유
const run=require('./base.js');
run(process.argv[2],0,async({pg,tab,modal,errs})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};const w=(n=450)=>pg.waitForTimeout(n);
 const toast=()=>pg.evaluate(()=>(document.querySelector('#toast')?.innerText||'').replace(/\s+/g,' '));
 const mt=()=>pg.evaluate(()=>document.querySelector('#modal.on')?document.querySelector('#modalBox').innerText.replace(/\s+/g,' '):'');
 await pg.evaluate(()=>{for(const s of ['01-01','01-02','01-03'])if(!__slr.M.shelves[s])__slr.M.shelves[s]={id:s,t:Date.now(),order:0,done:0,tf:{}}});

 // 1 기기별 참여 파일
 const files=[];const onDl=async d=>{const p=__dirname+'/out/dl/join30_'+files.length+'.json';await d.saveAs(p);files.push({p,name:d.suggestedFilename()})};pg.on('download',onDl);
 await pg.evaluate(()=>opRun('joinfiles'));await w(600);ok(/기기별 참여 파일 만들기/.test(await mt()),'창이 열림');
 const codes=await pg.evaluate(()=>[...document.querySelectorAll('#modalBox .jc30')].map(e=>e.value));ok(codes[0]&&codes[1]&&codes[0]!==codes[1]&&!codes.includes(await pg.evaluate(()=>__slr.M.dev.code)),'기호가 미리 채워지고 서로·이 기기와 다름 ('+codes.join(',')+')');
 await pg.evaluate(()=>{const b=document.querySelector('#modalBox .acts [data-i="1"]');b.click()});await w(300);ok(/한 명 이상/.test(await pg.evaluate(()=>document.querySelector('#jm30')?.textContent||'')),'이름 없이 누르면 안내');
 const W=await pg.$$('#modalBox .jw30');await W[0].fill('김현장');await W[1].fill('이현장');
 await pg.evaluate(()=>{document.querySelector('#modalBox .acts [data-i="1"]').click()});for(let i=0;i<40&&files.length<2;i++)await w(250);await w(600);pg.off('download',onDl);
 ok(files.length===2&&files.every(f=>/^참여_/.test(f.name)),'참여 파일 2개 ('+files.map(f=>f.name).join(' | ')+')');ok(!await mt(),'만든 뒤 창 닫힘');
 await pg.evaluate(()=>opRun('joinfiles'));await w(600);const codes2=await pg.evaluate(()=>[...document.querySelectorAll('#modalBox .jc30')].map(e=>e.value));ok(!codes2.includes(codes[0])&&!codes2.includes(codes[1]),'나눠 준 기호는 다음에 다시 안 줌 ('+codes2.join(',')+')');await modal('first');await w();
 if(files.length===2){const br=pg.context().browser();const got=[];
  for(const f of files){const ctx=await br.newContext();const p2=await ctx.newPage();const e2=[];p2.on('pageerror',e=>e2.push(e.message));await p2.goto(__ENV.fileUrl(process.argv[2]));await p2.waitForTimeout(900);
   const [fc]=await Promise.all([p2.waitForEvent('filechooser'),p2.click('#nsJoin35') /* v83: #nsImport는 숨겨지고 [받은 파일로 참여하기]로 바뀜 */]);await fc.setFiles(f.p);await p2.waitForTimeout(1400);
   const pre={who:await p2.inputValue('#adWho').catch(()=>'?'),code:await p2.inputValue('#adCode').catch(()=>'?'),msg:await p2.evaluate(()=>document.querySelector('#modalBox')?.innerText||'')};
   await p2.evaluate(()=>{const b=[...document.querySelectorAll('#modalBox .acts button')];b[b.length-1].click()});await p2.waitForTimeout(1200);
   for(let i=0;i<3;i++){const has=await p2.evaluate(()=>!!document.querySelector('#modal.on'));if(!has)break;await p2.evaluate(()=>{const b=[...document.querySelectorAll('#modalBox .acts button')];b[b.length-1].click()});await p2.waitForTimeout(700)}
   const dev=await p2.evaluate(()=>window.__slr&&__slr.M?{name:__slr.M.dev.name,code:__slr.M.dev.code,next:__slr.M.cur.next}:null);got.push({pre,dev,e2});await ctx.close()}
  ok(got[0].pre.who==='김현장'&&got[0].pre.code===codes[0]&&/정해 준/.test(got[0].pre.msg),'태블릿 1: 이름·기호가 채워져 있고 안내가 보임 ('+got[0].pre.who+','+got[0].pre.code+')');
  ok(got[0].dev&&got[0].dev.name==='김현장'&&got[0].dev.code===codes[0]&&got[1].dev&&got[1].dev.name==='이현장'&&got[1].dev.code===codes[1],'두 태블릿이 서로 다른 기호로 참여 ('+JSON.stringify(got.map(g=>g.dev))+')');
  ok(got.every(g=>!g.e2.length),'태블릿 오류 없음')}

 // 2 서가 검토 창에서 철 옮기기
 await tab('input');await pg.fill('#inShelf','01-02');await pg.press('#inShelf','Enter');await w();
 for(const t of ['잘못 넣은 철 1','잘못 넣은 철 2','제자리 철']){await pg.fill('#fTitle',t);await pg.fill('#fY1','2015');await pg.press('#fTitle','Enter');await w(500)}
 await pg.evaluate(()=>document.querySelector('#rev9').click());await w(600);
 ok(await pg.evaluate(()=>!!document.querySelector('#mvBar30')&&document.querySelectorAll('.mvc30').length===3&&document.querySelector('#mvGo30').disabled),'검토 창에 고르기 칸과 옮기기 줄(아직 못 누름)');
 await pg.evaluate(()=>{[...document.querySelectorAll('tr[data-rv9]')].filter(tr=>/잘못 넣은/.test(tr.textContent)).forEach(tr=>{const c=tr.querySelector('.mvc30');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))})});await w(200);
 ok(/고른 2철 옮기기/.test(await pg.evaluate(()=>document.querySelector('#mvGo30').textContent)),'고른 수가 단추에 보임');ok(await pg.evaluate(()=>!!document.querySelector('#modal.on')),'고르기 칸을 눌러도 창이 안 닫힘');
 await pg.fill('#mvTo30','1-3');await pg.click('#mvGo30');await w(1200);
 const sh=await pg.evaluate(()=>[...__slr.I.values()].filter(x=>!x.del).map(x=>x.title+'@'+x.shelf).sort().join(' | '));
 ok(/잘못 넣은 철 1@01-03/.test(sh)&&/잘못 넣은 철 2@01-03/.test(sh)&&/제자리 철@01-02/.test(sh),'고른 2철만 01-03으로(1-3도 목록 번호로 맞춤): '+sh);ok(/2철을 서가 01-03/.test(await toast()),'옮긴 뒤 알림');
 ok(await pg.evaluate(()=>!Object.keys(__slr.M.shelves).includes('1-3')),'오타 서가가 새로 생기지 않음');

 // 3 하루 첫 실행 입력자 확인
 await pg.evaluate(()=>{localStorage.removeItem('slr-who30');setLayer45('field')});await w(600);await pg.evaluate(()=>{document.querySelector('#toast').innerHTML='';whoCheck30()});await w(300);
 ok(/오늘 입력자/.test(await toast())&&/이름 바꾸기/.test(await toast()),'현장 모드 첫 실행: 입력자 확인 알림');
 await pg.evaluate(()=>{document.querySelector('#toast').innerHTML='';whoCheck30()});await w(300);ok(!/오늘 입력자/.test(await toast()),'같은 날 두 번째는 안 뜸');
 await pg.evaluate(()=>{localStorage.removeItem('slr-who30');whoCheck30()});await w(300);await pg.evaluate(()=>[...document.querySelectorAll('#toast button')].find(b=>/이름 바꾸기/.test(b.textContent)).click());await w(900);
 ok(await pg.evaluate(()=>document.body.dataset.tab==='start'&&document.activeElement&&document.activeElement.id==='stWho'),'[이름 바꾸기] → 시작 탭 이름 칸');

 // 4 저장 권유
 await pg.evaluate(()=>{document.querySelector('#toast').innerHTML='';__slr.M.dirty=(__slr.M.dirtyAtExport||0)+205;showSave()});await w(1700);ok(/쌓였습니다/.test(await toast()),'안 남긴 변경 200건: 저장 권유');
 await pg.evaluate(()=>{document.querySelector('#toast').innerHTML='';sv60()});await w(1700);ok(!/쌓였습니다/.test(await toast()),'같은 구간에서는 다시 안 뜸');
 await pg.evaluate(()=>{__slr.M.dirty=(__slr.M.dirtyAtExport||0)+410;showSave()});await w(1700);ok(/쌓였습니다/.test(await toast()),'400건에서 한 번 더');
 console.log('errs',JSON.stringify(errs));if(errs.length)bad++;console.log(bad?'실패 '+bad:'통과');if(bad)throw new Error('field30 '+bad)},process.env.DEV||'Desktop Chrome');
