// v70: 입력 탭 전체 기능 점검에서 재현한 것들 (다음 권·번호 겹침 창·보존기간·번호 바꿈·지우기 뒤 표시·단위과제 Enter·
//      비우기·서가 완료 풀기·Tab 순서·비고 칩·수정 취소·권호 형식·숫자만 친 번호·다시 열기·묶음 제목·제목 속 번호·서가 치던 중 저장)
const run=require('./base.js');
run(process.argv[2],1,async({pg,tab,modal,toast})=>{const w=n=>pg.waitForTimeout(n);const S=pg.evaluate.bind(pg);
 let bad=0;const ok=(c,m)=>{if(c)console.log('ok  '+m);else{bad++;console.log('Error: '+m)}};
 const it=id=>S(id=>{const x=__slr.I.get(id);return x?{id:x.id,title:x.title,vol:x.vol,ret:x.ret,del:!!x.del,shelf:x.shelf}:null},id);
 const byT=t=>S(t=>{const a=[...__slr.I.values()].filter(x=>!x.del&&x.title===t).pop();return a?a.id:null},t);
 const save=async(t,extra={})=>{await pg.fill('#fTitle',t);for(const k in extra)await pg.fill('#f'+k,extra[k]);await pg.press('#fTitle','Enter');await w(350);if(await pg.$('#modal.on'))await modal('last');return byT(t)};
 const clean=async()=>{for(let i=0;i<3&&await pg.$('#modal.on');i++)await modal('first');
  if(await S(()=>{const e=document.querySelector('#eCancel');return !!(e&&e.offsetParent)})){await S(()=>document.querySelector('#eCancel').click());await w(250);if(await pg.$('#modal.on'))await modal('고친 것 버리기');await w(200)}
  await S(()=>document.querySelector('#qClear').click());await w(250);if(await pg.$('#modal.on'))await modal('last');await w(150);await S(()=>{const t=document.querySelector('#toast');if(t)t.innerText=''})};
 await tab('input');await w(300);
 // 다음 권: 저장 전에는 앞 철 그대로
 let x=await save('권호철A',{Y1:'2011'});await pg.click('#qVol');await w(250);
 ok((await it(x)).vol===''&&await pg.inputValue('#fVol')==='2/2','[다음 권] 직후 앞 철 권호는 그대로, 입력칸은 2/2 → '+JSON.stringify((await it(x)).vol));
 await pg.click('#qYear');await w(250);ok(!(await it(x)).vol,'[다음 권] 뒤 저장 않고 [다음 해] → 앞 철 권호 안 바뀜 → '+(await it(x)).vol);await clean();
 x=await save('권호철C',{Y1:'2011'});await pg.click('#qVol');await w(250);await pg.press('#fTitle','Enter');await w(400);
 const y=await S(()=>[...__slr.I.values()].filter(i=>!i.del&&i.title==='권호철C').map(i=>i.id+':'+i.vol).sort().join(','));ok(/:1\/2,.*:2\/2/.test(y),'[다음 권] 저장 → 1/2, 2/2 → '+y);
 await pg.keyboard.press('Control+z');await w(400);if(await pg.$('#modal.on'))await modal('last');const mid=(await it(x)).vol;await pg.press('#fTitle','Enter');await w(400);
 const y2=await S(()=>[...__slr.I.values()].filter(i=>!i.del&&i.title==='권호철C').map(i=>i.vol).sort().join(','));ok(mid===''&&y2==='1/2,2/2','되돌린 뒤 다시 저장해도 1/2, 2/2 → 중간 '+JSON.stringify(mid)+' 끝 '+y2);await clean();
 // 번호 겹침 창의 Enter
 x=await save('겹침대상',{Y1:'2012'});await pg.fill('#fId',x);await pg.fill('#fTitle','새로 적던 철');await pg.press('#fTitle','Enter');await w(500);await pg.keyboard.press('Enter');await w(500);await pg.keyboard.type('zz');await pg.keyboard.press('Enter');await w(400);
 for(let i=0;i<3&&await pg.$('#modal.on');i++)await modal('first');ok((await it(x)).title==='겹침대상','번호 겹침 창에서 Enter를 쳐도 있던 철 제목이 안 바뀜 → '+(await it(x)).title);await clean();
 // 보존기간
 await pg.fill('#fTitle','보존개월');await pg.fill('#fRet','3개월');await pg.press('#fTitle','Enter');await w(400);if(await pg.$('#modal.on'))await modal('last');
 const r3=await S(()=>[...__slr.I.values()].find(i=>i.title==='보존개월')?.ret);ok(r3!=='3',"보존기간 '3개월'이 3년으로 저장되지 않음 → "+JSON.stringify(r3));await clean();
 // 번호 바꾼 뒤 [다음 해]
 x=await save('번호바꿈 2013',{Y1:'2013'});await pg.keyboard.press('F2');await w(300);const nid=await S(()=>{const a=parseId(document.querySelector('#fId').value);return a.code+'-'+String(a.n+500).padStart(4,'0')});await pg.fill('#fId',nid);await pg.click('#fSave');await w(400);await pg.click('#qYear');await w(300);
 ok(/2014/.test(await pg.inputValue('#fTitle')),'방금 저장한 철의 번호를 고친 뒤에도 [다음 해]가 됨 → '+await pg.inputValue('#fTitle')+' / '+await toast());await clean();
 // 지운 뒤 오늘 건수
 x=await save('지울철');const c0=await pg.innerText('#todayCnt');await S(id=>document.querySelector('#listBody tr[data-id="'+id+'"]').click(),x);await w(300);await pg.click('#eDel');await w(300);await modal('last');await w(300);
 ok((await it(x)).del&&await pg.innerText('#todayCnt')!==c0,'지운 뒤 오늘 건수가 바뀜 → '+c0+' → '+await pg.innerText('#todayCnt'));await clean();
 // 단위과제 Enter 알림
 await save('과제철',{Task:'인사관리'});await pg.fill('#fTask','');await pg.click('#fTask');await pg.keyboard.type('인사');await w(400);await pg.keyboard.press('Enter');await w(300);
 const tt=await toast();ok(await pg.inputValue('#fTask')!=='인사관리'||/적은 대로/.test(tt),'단위과제가 목록 첫 줄로 바뀌면 알리고 [적은 대로]를 줌 → '+tt.slice(0,60));await clean();
 // 비우기는 친 것이 없으면 묻지 않음
 await save('비우기철');await pg.click('#qClear');await w(300);const asks=!!(await pg.$('#modal.on'));if(asks)await modal('last');ok(!asks,'저장 직후 [입력칸 비우기]는 묻지 않음');await clean();
 // 서가 완료 풀기 알림
 await pg.click('#shDone');await w(400);for(let i=0;i<3&&await pg.$('#modal.on');i++){await modal('last');await w(300)}await S(()=>{const t=document.querySelector('#toast');if(t)t.innerText=''});await pg.click('#shDone');await w(400);
 ok(/풀었습니다/.test(await toast()),'[서가 완료] 풀기를 알림 → '+(await toast()).slice(0,40));
 // Tab 순서
 await pg.click('#fTitle');const seq=[];for(let i=0;i<6;i++){await pg.keyboard.press('Tab');seq.push(await S(()=>document.activeElement.id||'?'))}
 ok(seq.join(',')==='fY1,fY2,fVol,fDept,fTask,fRet','Tab이 입력칸에서 입력칸으로 → '+seq.join(','));await pg.keyboard.press('Tab');ok(await S(()=>document.activeElement&&document.activeElement!==document.body),'마지막 칸에서 Tab을 눌러도 초점이 사라지지 않음');
 // 비고 칩
 await S(()=>{const d=document.querySelector('#moreBox');if(d)d.open=true});await w(200);const c=await pg.$('#noteChips button');await c.click();await c.click();ok(await pg.inputValue('#fNote')==='','비고 칩을 두 번 누르면 빠짐 → '+JSON.stringify(await pg.inputValue('#fNote')));await clean();
 // 수정 취소는 바뀐 값이 있으면 물음
 x=await save('취소철');await S(id=>document.querySelector('#listBody tr[data-id="'+id+'"]').click(),x);await w(300);await pg.fill('#fTitle','취소철 바꿈');await pg.click('#eCancel');await w(300);const asked=!!(await pg.$('#modal.on'));if(asked)await modal('고친 것 버리기');ok(asked,'[수정 취소]가 바뀐 값이 있으면 물음');await clean();
 // 권호 형식, 숫자만 친 번호
 x=await save('권호형식',{Vol:'1 2'});ok((await it(x)).vol==='1/2',"권호 '1 2' → 1/2 → "+(await it(x)).vol);await clean();
 await pg.fill('#fId','4242');await pg.fill('#fTitle','숫자번호');await pg.press('#fTitle','Enter');await w(400);ok(await byT('숫자번호')==='A-4242','임시번호를 숫자만 쳐도 이 기기 기호로 저장 → '+await byT('숫자번호'));await clean();
 // 제목 속 번호
 await save('연도기준',{Y1:'2015',Y2:'2015'});await pg.click('#fTitle');await pg.keyboard.type('2000-3호 관련철');await w(300);ok(await pg.inputValue('#fY1')==='2015',"제목 '2000-3호 …'가 이어받은 연도를 덮지 않음 → "+await pg.inputValue('#fY1'));await clean();
 // 묶음 제목 범위
 await w(500);
 await pg.fill('#fTitle','2014~2015 회의록');await pg.fill('#fY1','2014');await pg.fill('#fRet','5');await S(()=>{const d=document.querySelector('#more9');if(d&&d.tagName==='DETAILS')d.open=true;document.querySelector('#batch9').click()});await w(700);
 const bt=(await pg.$('#modal.on'))?await S(()=>document.querySelector('#modalBox').innerText.replace(/\s+/g,' ')):'창 안 뜸: '+await toast();ok(/2014~2015 회의록/.test(bt)&&!/2014~2014/.test(bt),'[여러 철 한 번에] 네 자리 범위 제목 유지 → '+bt.slice(-120));await modal('first');await clean();
 // 서가 번호를 치던 중 저장
 await pg.fill('#fTitle','서가미확정');await pg.click('#inShelf');await pg.fill('#inShelf','01-02');await pg.keyboard.press('Control+Enter');await w(600);
 ok(!(await byT('서가미확정')),'서가 번호를 치던 중 Ctrl+Enter는 저장하지 않고 알림 → '+(await toast()).slice(0,40));await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await w(300);for(let i=0;i<3&&await pg.$('#modal.on');i++)await modal('first');await clean();
 // 다시 열어도 이어받기
 x=await save('다시열기철 2014',{Y1:'2014',Dept:'총무과',Ret:'5'});await w(2500);await pg.reload();await w(2000);await tab('input');await w(600);
 ok(await pg.inputValue('#fDept')==='총무과'&&await pg.inputValue('#fY1')==='2014','다시 연 뒤에도 앞 철 값 이어받음 → '+await pg.inputValue('#fDept')+' '+await pg.inputValue('#fY1'));
 await pg.click('#qYear');await w(300);ok(/2015/.test(await pg.inputValue('#fTitle')),'다시 연 뒤 [다음 해]가 됨 → '+await pg.inputValue('#fTitle'));
 console.log(bad?'Error: '+bad+'건 실패':'t_v70 모두 통과');
});
