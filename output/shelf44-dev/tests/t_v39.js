const __ENV=require('./env.js');// v39 심층 리뷰(105건)에서 고친 것 중 여러 파일에 걸친 것: 창 Enter 확인(D-5), 부서 코드 바꿔 넣기 되돌리기(L-7), 양식 되돌리기(L-8),
// 빈 서가 안내(L-9), 현장 모드 가져오기 막음(J-1), 변경분 ZIP 합치기(J-2), 보관본 지우기 확인, 다른 철로 건너뛰기 확인(jump28), 서가 번호 고침(K-4)
// 사용: node t_v39.js ../../Shelf44.html
const {chromium}=require('playwright');
const APP=__ENV.fileUrl(process.argv[2]);
const run=async function(body,opt={}){const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
 await ctx.addInitScript(()=>{try{localStorage.setItem('slr-mode','admin')}catch(e){}});
 if(opt.noResume)await ctx.addInitScript(()=>{try{localStorage.setItem('slr-ux21',JSON.stringify({resume:false}))}catch(e){}});
 await ctx.addInitScript({path:__dirname+'/ask61auto.js'});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('C:'+m.text().slice(0,200))});
 await pg.goto(APP);await pg.waitForTimeout(700);
 await pg.fill('#nsName','시험');await pg.fill('#nsWho','김');await pg.fill('#nsCode','A');await pg.click('#nsGo');await pg.waitForTimeout(1200);
 for(let i=0;i<5;i++){const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(!b)break;await b.click();await pg.waitForTimeout(200)}
 const tab=t=>pg.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);
 const put=async(sh,t,y)=>{await tab('input');if(sh){await pg.fill('#inShelf',sh);await pg.press('#inShelf','Enter');await pg.waitForTimeout(150)}await pg.fill('#fTitle',t);await pg.fill('#fY1',y||'2010');await pg.press('#fTitle','Enter');await pg.waitForTimeout(300)};
 const toast=()=>pg.evaluate(()=>[...document.querySelectorAll('#toast .ts,#toastTop .ts')].map(x=>x.innerText.replace(/\s+/g,' ')).join(' || '));
 try{await body({pg,ctx,tab,put,errs,toast})}catch(e){console.log('SCRIPT ERROR',e.message.split('\n').slice(0,3).join(' | '))}
 if(errs.length)console.log('Error: 페이지 오류 '+JSON.stringify(errs.slice(0,8)));await br.close()}

let nb=0;const bad=m=>{nb++;console.log('실패 → 오류 '+m)},ok=m=>console.log('통과 '+m);
(async()=>{
// D-5, L-7, L-8, L-9, K-4, J-1
await run(async({pg,tab,put,toast})=>{
 await put('01-01','철1','2010');
 // K-4
 console.log('K4dbg',await pg.evaluate(()=>JSON.stringify({f:shelfFmt35('9-9'),sh:Object.entries(__slr.M.shelves).map(([k,v])=>[k,!!v.del,Array.isArray(v.parts49)]),rk:!!__slr.M.rk})));const r4=await pg.evaluate(()=>shelfFix32('9-9'));console.log('K-4',r4);r4==='09-09'?ok('K-4 shelfFix32 9-9→09-09'):bad('K-4 '+r4);
 // D-5
 await pg.evaluate(()=>{window.__ask61manual=true;window.__d5=modal('<h3>시험</h3><label class="fld"><span>사유</span><input id="zz5"></label>',[{label:'취소',v:null},{label:'지우기',v:1,cls:'w'}]).then(v=>window.__d5v=v)});
 await pg.waitForTimeout(200);await pg.fill('#zz5','적은 사유');await pg.press('#zz5','Enter');await pg.waitForTimeout(300);
 const d5=await pg.evaluate(()=>({open:document.querySelector('#modal.on')!=null,ask:[...document.querySelectorAll('dialog.ask61')].map(d=>d.innerText.replace(/\s+/g,' '))}));
 console.log('D-5 typed+Enter',JSON.stringify(d5));(d5.open&&d5.ask.length&&/버리고 닫/.test(d5.ask[0]))?ok('D-5 asks before discarding'):bad('D-5 typed text dropped silently');
 await pg.evaluate(()=>document.querySelector('dialog.ask61 [data-v="0"]')?.click());await pg.waitForTimeout(200);
 const still=await pg.evaluate(()=>document.querySelector('#modal.on')!=null&&document.querySelector('#zz5').value);console.log('after keep',still);
 await pg.evaluate(()=>document.querySelector('#modalBox .acts button[data-i="0"]').click());await pg.waitForTimeout(200);
 // plain confirm (no typing): Enter in select-less modal → run button for p-default
 await pg.evaluate(()=>{window.__d5b=modal('<h3>보통</h3><input id="zz6">',[{label:'취소',v:null},{label:'저장',v:1,cls:'p'}]).then(v=>window.__d5bv=v)});await pg.waitForTimeout(200);
 await pg.fill('#zz6','x');await pg.press('#zz6','Enter');await pg.waitForTimeout(200);const pv=await pg.evaluate(()=>window.__d5bv);pv===1?ok('D-5 plain confirm Enter still runs'):bad('plain confirm changed '+pv);
 await pg.evaluate(()=>{window.__d5c=modal('<h3>위험 빈칸</h3><input id="zz7">',[{label:'취소',v:null},{label:'지우기',v:1,cls:'w'}]).then(v=>window.__d5cv=v)});await pg.waitForTimeout(200);
 await pg.press('#zz7','Enter');await pg.waitForTimeout(200);const cv=await pg.evaluate(()=>({v:window.__d5cv,open:!!document.querySelector('#modal.on')}));console.log('empty w Enter',JSON.stringify(cv));(cv.v===null&&!cv.open)?ok('D-5 empty field Enter = cancel as before'):bad('empty field changed');
 await pg.evaluate(()=>{window.__ask61manual=false});
 // L-7
 const r7=await pg.evaluate(async()=>{const s=document.querySelector('#cdPaste'),r=document.querySelector('#cdReplace');s.value='부서\t단위과제\n총무과\t문서관리\n총무과\t인사';document.querySelector('#cdPasteGo').click();
  const before=__slr.M.codes.tasks.length;r.checked=true;s.value='총무과';document.querySelector('#cdPasteGo').click();await new Promise(r=>setTimeout(r,200));
  const after=__slr.M.codes.tasks.length,chk=r.checked,ts=[...document.querySelectorAll('.ts')].map(x=>x.innerText.replace(/\s+/g,' ')).join('||');
  const b=[...document.querySelectorAll('.ts button')].find(b=>b.textContent==='되돌리기');b&&b.click();await new Promise(r=>setTimeout(r,100));return {before,after,chk,ts,undone:__slr.M.codes.tasks.length,msg:document.querySelector('#cdMsg').textContent}});
 console.log('L-7',JSON.stringify(r7));(r7.before===2&&r7.after===0&&!r7.chk&&r7.undone===2)?ok('L-7 replace → unchecked + undo restores'):bad('L-7');
 // L-8
 const r8=await pg.evaluate(async()=>{const M=__slr.M;M.tpl=JSON.parse(JSON.stringify(tpl()));if(!M.tpl.length)return 'no tpl';M.tpl[0].name='내가 바꾼 열';document.querySelector('#tplReset').click();await new Promise(r=>setTimeout(r,100));
  const a=M.tpl[0].name;const b=[...document.querySelectorAll('.ts button')].find(b=>b.textContent==='되돌리기');b&&b.click();await new Promise(r=>setTimeout(r,100));return {a,b:__slr.M.tpl[0].name,btn:!!b}});
 console.log('L-8',JSON.stringify(r8));(r8.b==='내가 바꾼 열'&&r8.a!=='내가 바꾼 열')?ok('L-8 undo'):bad('L-8');
 // L-9
 await tab('input');const r9=await pg.evaluate(()=>{const M=__slr.M,keep=M.cur.shelf;M.cur.shelf='';renderList();const t=document.querySelector('#listBody').innerText;M.cur.shelf=keep;renderList();return t.replace(/\s+/g,' ')});
 console.log('L-9',r9);/먼저 서가 번호/.test(r9)?ok('L-9 empty text'):bad('L-9');
 // J-1
 await pg.evaluate(()=>{setLayer45('field')});await pg.waitForTimeout(300);await tab('start');await pg.waitForTimeout(300);
 let fc=false;pg.once('filechooser',()=>{fc=true});
 const vis=await pg.evaluate(()=>!!document.querySelector('#stImport')?.getClientRects().length);await pg.evaluate(()=>document.querySelector('#stImport').click());await pg.waitForTimeout(300);
 const t1=await toast();console.log('J-1 vis',vis,'toast',t1,'chooser',fc);(!fc&&/관리 모드로/.test(t1))?ok('J-1 blocked before picker with [관리 모드로]'):bad('J-1');
 const [ch]=await Promise.all([pg.waitForEvent('filechooser',{timeout:3000}).catch(()=>null),pg.evaluate(()=>[...document.querySelectorAll('.ts button')].find(b=>b.textContent==='관리 모드로')?.click())]);
 const md=await pg.evaluate(()=>localStorage.getItem('slr-mode'));console.log('mode',md,'chooser after',!!ch);(md==='admin'&&ch)?ok('J-1 retry opens picker'):bad('J-1 retry');
 const wq=await pg.evaluate(()=>{const b=document.createElement('button');b.dataset.p54='workQ';document.body.append(b);b.click();b.remove();return new Promise(r=>setTimeout(()=>r(document.querySelector('#workQ')?.innerText.slice(0,40)),300))});console.log('panel',wq);
});
// J-2 delta ZIP, jump28 (resume off), archDelete
await run(async({pg,tab,put,toast})=>{
 await put('01-01','회의록','2010');
 // J-2
 const p1=pg.waitForEvent('download');await pg.evaluate(()=>{opRun('base')});await pg.waitForTimeout(800);
 await pg.evaluate(()=>{const b=[...document.querySelectorAll('#modal.on #modalBox .acts button')].at(-1);b&&b.click()});await p1;await pg.waitForTimeout(800);
 await put('','예산서','2011');await pg.waitForTimeout(500);
 await pg.evaluate(()=>{const b=document.createElement('button');b.dataset.p54='workQ';document.body.append(b);b.click();b.remove()});await pg.waitForTimeout(400);
 const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('#splitQ')]);const p=require('path').join(require('os').tmpdir(),'t_v39_delta.zip');await dl.saveAs(p);await pg.waitForTimeout(400);
 await pg.evaluate(()=>document.querySelector('#workQ')?.close());
 const buf=require('fs').readFileSync(p).toString('base64');
 await pg.evaluate(b64=>{const u=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));window.__imp=__slr.importWork([new File([u],'변경분.zip')])},buf);
 const seen=[];for(let i=0;i<12;i++){await pg.waitForTimeout(500);const t=await pg.evaluate(()=>document.querySelector('#modal.on #modalBox')?.innerText.replace(/\s+/g,' ').slice(0,300));if(t){seen.push(t);if(/합치기 결과/.test(t))break;await pg.evaluate(()=>{const bs=[...document.querySelectorAll('#modal.on #modalBox .acts button')];(bs.find(b=>/합치|반영|계속/.test(b.textContent))||bs.at(-1)).click()})}}
 console.log('J-2 modals',JSON.stringify(seen));const last=seen.at(-1)||'';(/delta-00001-of-1\.json/.test(last)&&!/구성 오류/.test(last))?ok('J-2 delta zip read and merged'):bad('J-2');
 await pg.evaluate(()=>{const b=[...document.querySelectorAll('#modal.on #modalBox .acts button')].at(-1);b&&b.click()});await pg.waitForTimeout(300);
 // J-2b: a delta ZIP with one part missing in manifest → clear error
 // jump28 resume-off handled in v5c
 // archDelete
 await tab('start');await pg.waitForTimeout(300);await pg.evaluate(()=>document.querySelector('#stArchGo').click());await pg.waitForTimeout(300);
 await pg.evaluate(()=>{const b=[...document.querySelectorAll('#modal.on #modalBox .acts button')].at(-1);b&&b.click()});await pg.waitForTimeout(1500);
 const has=await pg.evaluate(()=>!!document.querySelector('[data-adel]'));console.log('archive listed',has);
 await pg.evaluate(()=>document.querySelector('[data-adel]').click());await pg.waitForTimeout(400);
 const dis0=await pg.evaluate(()=>document.querySelector('#modalBox .acts button[data-i="1"]').disabled);
 await pg.press('#archT','Enter');await pg.waitForTimeout(200);const t0=await toast();const open0=await pg.evaluate(()=>!!document.querySelector('#modal.on'));
 await pg.fill('#archT','지우기');const dis1=await pg.evaluate(()=>document.querySelector('#modalBox .acts button[data-i="1"]').disabled);
 await pg.press('#archT','Enter');await pg.waitForTimeout(800);const gone=await pg.evaluate(()=>!document.querySelector('[data-adel]'));const t1=await toast();
 console.log('arch',JSON.stringify({dis0,open0,t0,dis1,gone,t1}));(dis0&&open0&&/지우기/.test(t0)&&!dis1&&gone&&/지웠습니다/.test(t1))?ok('archDelete gate + Enter'):bad('archDelete');
});
await run(async({pg,tab,put})=>{
 await put('01-01','철1','2010');const id=await pg.evaluate(()=>[...__slr.I.values()].find(x=>x.title==='철1').id);
 await tab('input');await pg.fill('#inShelf','01-02');await pg.press('#inShelf','Enter');await pg.waitForTimeout(200);await pg.fill('#fTitle','반쯤 적은 철');await pg.waitForTimeout(200);
 const jump=()=>pg.evaluate(id=>{window.__ask61manual=true;window.__ask61log=[];const b=document.createElement('button');b.dataset.jump=JSON.stringify(['',id,'01-01']);document.querySelector('#modalBox').append(b);b.click();b.remove()},id);
 await jump();await pg.waitForTimeout(400);
 const a=await pg.evaluate(()=>({log:window.__ask61log,n:document.querySelectorAll('dialog.ask61').length}));console.log('ask',JSON.stringify(a));
 await pg.evaluate(()=>document.querySelector('dialog.ask61 [data-v="0"]')?.click());await pg.waitForTimeout(300);
 const kept=await pg.inputValue('#fTitle');console.log('after cancel title',kept);
 (a.log.length===1&&/버리고/.test(a.log[0])&&kept==='반쯤 적은 철')?ok('jump28 asks once (resume off), cancel keeps draft'):bad('jump28');
 await jump();await pg.waitForTimeout(300);await pg.evaluate(()=>document.querySelector('dialog.ask61 [data-v="1"]')?.click());await pg.waitForTimeout(400);
 const t=await pg.inputValue('#fTitle');console.log('after accept title',t);t==='철1'?ok('jump28 opens after [버리고 열기]'):bad('jump28 open');
},{noResume:true});
if(nb)console.log('Error: '+nb+'건 실패');process.exit(nb?1:0)})();
