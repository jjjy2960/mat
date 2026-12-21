// v34 프로젝트 채팅 아이디어 2~4번: 저장 알림 자리, 세로 화면 서가 줄 하나, 입력 칸 한 덩어리, Enter 표시, 안내 줄 3철만
const run=require('./base.js');const D=process.env.DEV||'';
run(process.argv[2],0,async({pg,tab})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};
 await tab('input');await pg.waitForTimeout(400);
 const scr=await pg.evaluate(()=>({screen:document.documentElement.dataset.screen,pane:document.body.classList.contains('pane32')}));
 console.log('화면',JSON.stringify(scr));
 // 4) 칸 순서: 제목 → 연도 → 부서 → 보존기간, 그 사이에 덜 쓰는 도구 묶음(#more9)이 끼지 않음
 const pos=await pg.evaluate(()=>{const t=id=>document.getElementById(id).getBoundingClientRect().top;const m=document.getElementById('more9');
   return {title:t('fTitle'),y1:t('fY1'),dept:t('fDept'),ret:t('fRet'),qYear:t('qYear'),m9:m.getBoundingClientRect().top,m9vis:!!m.offsetParent,m9inSlot:m.parentElement.id==='quickSlot'}});
 ok(pos.title<pos.y1&&pos.y1<pos.dept&&pos.dept<pos.ret,'칸 순서 제목→연도→부서→보존기간');
 ok(pos.qYear>pos.title,'[다음 해]는 제목 아래') /* v83: v82(flow76)가 반복 단추를 입력 칸 묶음 뒤로 옮김 */;
 if(scr.screen==='phone'){ok(pos.m9inSlot&&!pos.m9vis,'휴대폰: 도구 묶음은 [도구] 단추 안에 접혀 있음');
   await pg.click('#inputTools13');await pg.waitForTimeout(150);
   const o=await pg.evaluate(()=>{const m=document.getElementById('more9'),b=document.getElementById('inputTools13').getBoundingClientRect(),r=m.getBoundingClientRect();return {vis:!!m.offsetParent,gap:Math.round(r.top-b.bottom)}});
   ok(o.vis&&o.gap>=0&&o.gap<120,'휴대폰: [도구]를 누르면 바로 아래에 열림('+o.gap+'px)');await pg.click('#inputTools13');}
 else ok(!pos.m9inSlot&&pos.m9vis&&pos.m9>pos.ret,'도구 묶음(여러 철 한 번에 등)은 보존기간 아래');
 // Enter 표시가 동작(저장)과 같음
 const eh=await pg.evaluate(()=>['fTitle','fY1','fY2','fVol','fDept','fTask','fRet'].map(i=>document.getElementById(i).getAttribute('enterkeyhint')));
 ok(eh.every(v=>v==='done'),'입력 칸 Enter 표시가 모두 done(누르면 저장) '+eh.join(','));
 // 2) 좁은 화면(한 칸씩 보기) 입력 화면: 알림은 하나만, 저장 단추 위에, 연도 칸을 가리지 않음
 if(scr.pane){
   await pg.evaluate(()=>{toast('첫 알림');toast('둘째 알림');toast('셋째 알림')});await pg.waitForTimeout(250);
   const t=await pg.evaluate(()=>{const ts=[...document.querySelectorAll('#toast .ts')];const last=ts[ts.length-1];const r=last?.getBoundingClientRect(),s=document.getElementById('fSave').getBoundingClientRect();
     const y=document.getElementById('fY1');y.scrollIntoView({block:'center'});const yr=y.getBoundingClientRect();const top=document.elementFromPoint(yr.left+yr.width/2,yr.top+yr.height/2);
     return {n:ts.length,text:last?.textContent||'',above:r?Math.round(s.top-r.bottom):null,yHit:top===y||y.contains(top)}});
   ok(t.n===1&&t.text.includes('셋째'),'알림은 마지막 하나만 ('+t.n+'개)');
   ok(t.above!==null&&t.above>=0&&t.above<40,'알림이 저장 단추 바로 위('+t.above+'px)');
   ok(t.yHit,'알림이 연도 칸을 가리지 않음');
   const row=await pg.evaluate(()=>({st:!!document.getElementById('status28')?.offsetParent,end:!!document.getElementById('shEnd34')?.offsetParent,done:!!document.getElementById('shDone')?.offsetParent}));
   ok(!row.st&&row.end&&row.done,'세로 화면: 서가 줄은 하나(위치 줄 숨김, [서가 완료]는 서가 줄에)');
 } else {
   await pg.evaluate(()=>{toast('첫 알림');toast('둘째 알림');toast('셋째 알림')});await pg.waitForTimeout(250);
   {const r=await pg.evaluate(()=>({n:document.querySelectorAll('#toast .ts').length,note:!!document.querySelector('#toast .note91'),undo:!!document.querySelector('#toast .ts.act')}));/* v91(M6): 태블릿 입력 화면은 되돌리기 알림이 떠 있으면 안내를 그 상자 안으로(상자 하나). PC는 지금처럼 두 개까지 */
   if(scr.screen==='tablet'&&r.undo)ok(r.n===1&&r.note,'태블릿: 되돌리기 알림 안에 안내가 붙어 상자 하나 '+JSON.stringify(r));else ok(r.n===2,'넓은 화면: 알림은 지금처럼 두 개까지 '+JSON.stringify(r))}
 }
 // 4) 처음 3철만 안내 줄: 3철 저장 뒤 새로 열어도 다시 나오지 않음
 const shown0=await pg.evaluate(()=>!document.body.classList.contains('experienced13'));
 for(const t of ['철2','철3']){await pg.fill('#fTitle',t);await pg.fill('#fY1','2011');await pg.press('#fTitle','Enter');await pg.waitForTimeout(250)}
 const hid=await pg.evaluate(()=>document.body.classList.contains('experienced13'));
 await pg.reload();await pg.waitForFunction(()=>document.documentElement.dataset.boot34==='1',null,{timeout:10000}).catch(()=>{});await pg.waitForTimeout(300);await tab('input');await pg.waitForTimeout(400);
 const after=await pg.evaluate(()=>({exp:document.body.classList.contains('experienced13'),hint:!!document.getElementById('numHint')?.offsetParent}));
 ok(shown0,'처음에는 안내 줄이 보임');ok(hid,'3철 저장 뒤 안내 줄 숨김');
 ok(after.exp&&!after.hint,'새로 열어도 이 조사에서는 안내 줄이 다시 나오지 않음');
 await pg.fill('#fTitle','철4');await pg.fill('#fY1','2012');await pg.press('#fTitle','Enter');await pg.waitForTimeout(300);
 ok(await pg.evaluate(()=>document.body.classList.contains('experienced13')),'다시 연 뒤 한 철 더 저장해도 안내 줄은 숨김 그대로');
 console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과');if(bad)console.log('errs ["v34"]');
},D||undefined);
