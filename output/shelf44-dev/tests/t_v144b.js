// v144: 창을 단추로 닫은 뒤 바로 칠 수 있음, 고치기 Tab, 설정·찾기 Esc, 다르게 적은 값 알림
const run=require('./base.js');
run(process.argv[2],3,async({pg,S,tab,errs})=>{let bad=0;const w=(t=250)=>pg.waitForTimeout(t),T=(n,a,b=true)=>{const ok=JSON.stringify(a)===JSON.stringify(b);if(!ok)bad++;console.log((ok?'ok ':'Error: ')+n+(ok?'':' '+JSON.stringify(a)))},ty=k=>pg.keyboard.press(k);
 pg.setDefaultTimeout(6000);const pc=await S(()=>document.documentElement.dataset.screen==='pc');
 const close=()=>pg.locator('#modalBox .acts button').last().click();
 await tab('input');await w();
 // 1) 창을 닫은 뒤 커서
 for(const [id,v,want] of [['#fTitle','','Z'],['#fTitle','가나','가나Z'],['#fY1','','Z']]){await pg.fill(id,v);await pg.focus(id);await ty('End');await S(()=>void modal('<h3>x</h3>',[{label:'닫기',v:null}]));await w();await close();await w();await pg.keyboard.type('Z');T('창을 단추로 닫고 바로 침 '+id+' '+v,await pg.inputValue(id),want);await pg.fill(id,'')}
 // 2) 고치는 화면
 const id=await S(()=>{const x=[...__slr.I.values()].find(x=>x.dev!=='LEDGER'&&!x.del);gsGo(x);return x.id});await w(600);
 T('고치기로 열림',await S(()=>document.querySelector('#fId').value),id);
 await S(()=>{document.querySelector('#moreBox').open=true;document.querySelector('#fRet').focus()});const seen=[];for(let i=0;i<45;i++){await ty('Tab');seen.push(await S(()=>{const a=document.activeElement;return a.closest('#condChips')?'상태':a.id}))}
 T('Tab으로 상태에 감',seen.includes('상태'));T('Tab으로 [이 철 지우기]에 감',seen.includes('eDel'));
 await S(()=>{document.querySelector('#fTitle').focus()});await ty('Control+k');await w(400);await ty('Escape');await w(300);T('찾기 창만 닫힘',await S(()=>[document.querySelector('#modal').classList.contains('on'),getComputedStyle(document.querySelector('#eDel')).display!=='none'&&document.querySelector('#eDel').offsetParent!==null]),[false,true]);
 await ty('Escape');await w(300);
 // 3) 스페이스로 고른 뒤 초점
 await S(()=>document.querySelector('#retChips [data-v]:nth-child(3)').focus());await ty('Space');await w();T('고른 단추에 초점',await S(()=>[document.activeElement.closest('#retChips')?.id,document.activeElement.getAttribute('aria-pressed')]),['retChips','true']);await S(()=>document.querySelector('#fRet').value='');
 // 4) 설정 메뉴
 if(await S(()=>!!document.querySelector('#more16b')?.offsetParent)){await pg.click('#more16b');await w();await ty('Escape');await w();T('설정이 Esc로 닫힘',await S(()=>document.querySelector('#more16p').hidden))}
 // 5) 임시번호를 다 치면 그 철
 await S(()=>{const M=__slr.M;M.cur.shelf&&0});await ty('Control+k');await w(400);await pg.keyboard.type(id);await w(300);T('임시번호를 다 치면 그 철이 골라짐',await S(()=>document.querySelector('.gsi.on .idt')?.textContent),id);await ty('Escape');await w();
 // 6) 두 사람이 다르게 적음
 await S(id=>{__slr.M.fconf=[{id,f:'title',mine:'다른 제목',theirs:'제목',who:'이이번',t:Date.now()}]},id);
 T('시작에 알림',await S(()=>todoCards().C.some(c=>c.k==='fconf')));T('내보내기 전 확인에 알림',/두 사람이 다르게 적음 1건/.test(await S(()=>pre20())));await S(id=>{__slr.M.fconf[0].mine=__slr.I.get(id).title},id);T('값이 같아지면 알림이 사라짐',await S(()=>[todoCards().C.some(c=>c.k==='fconf'),__slr.M.fconf.length]),[false,0]);await S(()=>{__slr.M.fconf=[]});
 console.log('화면',pc?'PC':'태블릿·휴대폰','| 틀린 것',bad);console.log('errs',JSON.stringify(errs))},process.env.DEV);
