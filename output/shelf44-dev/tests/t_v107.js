// v107 겹치는 지름길 정리: 옛 단추가 없고, 없앤 단추마다 새 길이 실제로 열리는지
const run=require('./base.js'),path=require('path');const DEV=process.env.DEV||undefined;
run(process.argv[2],20,async({pg,tab,S})=>{const bad=[],need=(c,m)=>{if(!c)bad.push(m)},w=t=>pg.waitForTimeout(t||400);
 const see=q=>S(q=>[...document.querySelectorAll(q)].some(e=>e.getClientRects().length),q),scr=await S(()=>document.documentElement.dataset.screen);
 for(const m of ['admin','field'])for(const t of ['start','hub','input','check','move','out']){if(m==='field'&&t==='out')continue;await S(m=>setLayer45(m),m);await tab(t);await w(200);
  const r=await S(()=>[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length&&(b.matches('#quick54 *,.tools13,[data-p54=extras]')||/^(바로가기|점검 계속)$/.test(b.innerText.trim()))).map(b=>b.innerText.trim()));need(!r.length,m+'/'+t+' 옛 지름길 '+r)}
 // 2 작업 현황으로 가고 돌아오기
 for(const m of ['admin','field']){await S(m=>setLayer45(m),m);await tab('start');await w();need(await see('#home92 [data-go92=hub]'),m+' [작업 현황] 전환이 안 보임');
  if(await see('#home92 [data-go92=hub]')){await pg.click('#home92 [data-go92=hub]');await w();need(await S(()=>document.body.dataset.tab)==='hub',m+' 작업 현황 안 열림');await pg.click('#home92 [data-go92=start]');await w();need(await S(()=>document.body.dataset.tab)==='start',m+' 시작으로 안 돌아옴')}}
 await S(()=>setLayer45('admin'));await tab('start');await w();
 // 9 즐겨찾기 처음 값, 직접 고른 값은 그대로
 let f=await S(()=>[...document.querySelectorAll('#bar32 [data-fav32]')].map(b=>b.dataset.fav32));need(f.join()==='zip','즐겨찾기 처음 값 '+f);
 await S(()=>set32({fav:['find','map']}));f=await S(()=>[...document.querySelectorAll('#bar32 [data-fav32]')].map(b=>b.dataset.fav32));need(f.includes('map')&&(scr==='tablet'||f.includes('find')),'직접 고른 즐겨찾기 '+f);
 // 3·4 대장 점검 안의 [대장 정렬]·[한 손 모드]
 await tab('check');await w();const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:6000}),pg.click('#ckLoad')]);await fc.setFiles(path.join(__dirname,'..','..','manual','ledger.xlsx'));for(let i=0;i<12;i++){await w(300);const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b)await b.click()}
 await tab('check');await w();need(await see('#ckBody [data-cv=sort]'),'[대장 정렬] 입구 없음');await pg.click('#ckBody [data-cv=sort]');await w();need(await S(()=>document.querySelector('#ckBody [data-cv=sort]')?.getAttribute('aria-pressed'))==='true','대장 정렬 안 열림');await pg.click('#ckBody [data-cv=chk]');await w();
 if(!await see('#ckSeq')){await pg.click('#ckSeqBtn');await w()}
 if(scr==='pc')need(!await see('[data-p54=handQ]'),'PC에 한 손 모드가 보임');
 else{need(await see('#ckSeq [data-p54=handQ]'),'[한 손 모드] 입구 없음');
  if(await see('#ckSeq [data-p54=handQ]')){await pg.tap('#ckSeq [data-p54=handQ]');await w();need(await S(()=>document.body.classList.contains('handQ'))&&!await see('[data-p54=handQ]'),'한 손 모드 안 켜짐');
   await pg.screenshot({path:__dirname+'/out/v107_hand_'+scr+'.png',scale:'css'});await w(400);await pg.tap('#ckSeq [data-sr="있음"]');await w();need(await S(()=>[...__slr.I.values()].filter(x=>x.chk==='있음').length)===1,'한 손 모드에서 점검 기록 안 됨');
   await pg.tap('[data-p54=exitHandQ]');await w();need(!await S(()=>document.body.classList.contains('handQ')),'한 손 모드 안 닫힘')}}
 await pg.screenshot({path:__dirname+'/out/v107_seq_'+scr+'.png',scale:'css'});
 // 한 철씩 점검의 단추를 다른 것이 가리지 않음(왼쪽 끝까지), 닫은 뒤 닫기 단추가 남지 않음
 for(const m of ['admin','field']){await S(m=>setLayer45(m),m);await tab('check');await w();if(!await see('#ckSeq'))await pg.click('#ckSeqBtn');await S(()=>{document.querySelector('#toast').innerHTML='';document.querySelector('#ckSeq .sqbtns').scrollIntoView({block:'center'})});await w(300);
  const c=await S(()=>[...document.querySelectorAll('#ckSeq .sqbtns button')].flatMap(b=>{const r=b.getBoundingClientRect();return [r.left+6,r.right-6].filter(x=>{const t=document.elementFromPoint(x,r.top+r.height/2);return !t||!b.contains(t)}).map(()=>b.innerText.trim().slice(0,6))}));need(!c.length,m+' 가려진 점검 단추 '+c);need(!await see('[data-p54=exitHandQ]'),m+' [한 손 모드 닫기]가 남음')}
 await S(()=>setLayer45('admin'));
 // 5·6·7 작업 도구와 출력
 if(scr!=='phone'){await tab('start');await w();await pg.click('#opOpen');await w(600);const T=await S(()=>[...document.querySelectorAll('dialog[open] button')].map(b=>b.innerText).join('|'));need(/이력 조회·복원/.test(T)&&/복구 지점/.test(T)&&/작업 기록·평가/.test(T),'작업 도구에 이력·복구·작업 기록');await pg.keyboard.press('Escape');await w();
  await tab('out');await w();need(await S(()=>{const b=document.querySelector('[data-k48=rep]');b?.click();return !!b}),'출력의 결과보고서')}
 console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v107');
},DEV);
