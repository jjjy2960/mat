// v104 전문가 평가 1~4·7·8·9·12: 라벨 단계 거짓 ✓, 저장 문구, 키보드 막대, 새 조사 알림, '병합' 문구, 서가 번호 예시, 옛 모양 칸, 빈 기관명
const __ENV=require('./env.js');const run=require('./base.js');const F=process.argv[2],DEV=process.env.DEV||'';const {chromium}=require('playwright');
const bad=[],need=(c,m)=>{if(!c)bad.push(m)};
run(F,60,async({pg,tab,S})=>{const w=t=>pg.waitForTimeout(t||350);const tablet=/Tab/.test(DEV);
 // 1 라벨을 안 뽑았으면 ✓가 아님, 다음 단계는 라벨로 되돌아가지 않음, 뽑으면 ✓
 await tab('start');await w();const st=()=>S(()=>{const b=document.querySelector('#t-start .steps [data-go=labels]');return {ok:b.closest('li').classList.contains('ok'),t:b.innerText.replace(/\s+/g,' '),next:document.querySelector('#goNext').dataset.go}});
 const a=await st();need(!a.ok&&/출력 기록 없음/.test(a.t),'라벨을 안 뽑았는데 단계 표시: '+JSON.stringify(a));need(a.next!=='labels','입력을 시작했는데 다음 단계가 라벨로 돌아감');
 await S(()=>{const M=__slr.M;M.labels={...(M.labels||{}),A:{...(M.labels?.A||{}),to:100}};renderStart()});const b=await st();need(b.ok&&!/기록 없음/.test(b.t),'라벨을 뽑은 뒤 ✓가 아님: '+JSON.stringify(b));
 // 2 이 기기에는 저장됐다고 말함. 저장 오류가 나면 그렇게 말하지 않음
 const todo=await S(()=>document.querySelector('#stTodo')?.innerText||document.querySelector('#t-start').innerText.slice(0,400)),hd=await S(()=>document.querySelector('#saveSt .sv76state').innerText);
 need(/이 기기에 저장/.test(todo),'오늘 할 일에 기기 저장 안내 없음');need(/기기에 저장됨/.test(hd),'머리줄에 기기 저장 안내 없음: '+hd);
 if(!/iPhone/.test(DEV)){const o=await S(()=>{const h=document.querySelector('#hd');return h.scrollWidth-h.clientWidth});need(o<=1,'머리줄이 넘침 '+o)}
 // 9 서가 지도 찾기 칸·보고서 날짜 칸이 옛 브라우저 모양이 아님
 await pg.waitForSelector('.mapq44 input[type=search]',{state:'attached',timeout:4000}).catch(()=>{});
 need(await S(()=>{const e=document.querySelector('.mapq44 input[type=search]');return e&&getComputedStyle(e).borderTopStyle==='solid'}),'서가 찾기 칸 테두리가 옛 모양');
 need(await S(()=>getComputedStyle(document.querySelector('#rpDate')).borderTopStyle==='solid'),'보고서 날짜 칸 테두리가 옛 모양');
 // 12 기관명이 비면 앞 점이 없음
 await S(()=>{__slr.M.org='';renderStart()});need(!/^\s*·/m.test(await S(()=>document.querySelector('#startHome h2~p').innerText)),'기관명을 비우면 앞에 점이 남음');
 // 8 숫자 서가만 있으면 예시도 숫자
 await tab('input');await w();need(await S(()=>document.querySelector('#inShelf').placeholder)==='예: 01-01','숫자 서가 조사의 예시가 숫자가 아님');
 // 7 도구 이름·검색: 합치기로 보이고, 예전 말 '병합'으로도 찾아짐
 await S(()=>document.querySelector('#opOpen').click());await w(500);const T=await S(()=>[...document.querySelectorAll('dialog[open] button')].map(b=>b.textContent.trim()).filter(t=>/병합/.test(t)));need(!T.length,"도구 창 단추에 '병합': "+T);
 need(await S(()=>[...document.querySelectorAll('dialog[open]')].every(d=>!/병합/.test(d.innerText))),"도구 창 설명에 '병합'이 남음");
 const fnd=await S(async()=>{const i=document.querySelector('dialog[open] input');i.value='병합';i.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,400));return [...document.querySelectorAll('dialog[open] button')].filter(b=>b.getClientRects().length).map(b=>b.textContent.trim()).filter(t=>/합치/.test(t))});
 need(fnd.some(t=>/작업 파일 합치기/.test(t)),"'병합'으로 찾으면 [작업 파일 합치기]가 안 나옴: "+fnd);await pg.keyboard.press('Escape');await w(300);await S(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
 // 3 태블릿 키보드 막대: 저장 하나, 보존기간 여덟, 서가 번호 보임, 눌러서 저장됨
 if(tablet){const v=pg.viewportSize();for(const rot of [0,1]){const V=rot?{width:v.height,height:v.width}:v,at=rot?'세로: ':'가로: ';await pg.setViewportSize(V);await w(500);await pg.tap('#fTitle');await pg.setViewportSize({width:V.width,height:rot?620:305});await w(700);
   const k=await S(()=>{const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||r.bottom<=0||r.top>=innerHeight||r.right>innerWidth+1)return false;const h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!h&&(e.contains(h)||h.contains(e))};
     return {bar:!document.querySelector('#kb91').hidden,save:[...document.querySelectorAll('button')].filter(b=>/저장하고 다음 철/.test(b.textContent)&&vis(b)).length,ret:[...document.querySelectorAll('.kbr91')].map(b=>b.textContent.trim()).join(','),shelf:[...document.querySelectorAll('#kbShelf104')].some(e=>vis(e)&&/01-01/.test(e.textContent)),num:vis(document.querySelector('#fId'))}});
   if(await S(()=>document.documentElement.dataset.screen)!=='tablet'){need(k.save===1,at+'(휴대폰 배치) 저장 단추 '+k.save+'개');await S(()=>document.activeElement.blur());await pg.setViewportSize(V);await w(500);continue}/* 세우면 휴대폰 배치라 막대가 없음 */
   if(!k.bar){bad.push(at+'막대가 안 뜸');continue}
   need(k.save===1,at+'저장 단추 '+k.save+'개');need(/영구$|영구,모름/.test(k.ret)&&/모름/.test(k.ret),at+'막대에 영구·모름 없음: '+k.ret);need(k.shelf,at+'서가 번호가 안 보임');need(k.num,at+'임시번호가 안 보임');
   const n=await S(()=>__slr.I.size);await pg.fill('#fTitle','막대 시험 '+rot);await S(()=>{const b=[...document.querySelectorAll('.kbr91')].find(b=>b.textContent.trim()==='영구');b?.click()});await w(150);const rv=await S(()=>document.querySelector('#fRet').value);need(rv==='영구',at+'막대 [영구]가 안 들어감: '+rv);
   await S(()=>document.querySelector('#kb91 .kbs91').click());await w(500);need(await S(()=>__slr.I.size)===n+1,at+'막대 저장이 안 됨');
   await pg.screenshot({path:require('path').join(__dirname,'out','v104_kb'+rot+'.png')});await S(()=>document.activeElement.blur());await pg.setViewportSize(V);await w(600);
   need(await S(()=>!!document.querySelector('#fSave').getClientRects().length&&!document.querySelector('#kbShelf104')?.getClientRects().length),at+'키보드를 내린 뒤 저장 단추가 돌아오지 않음')}}
 // 4·8 새 조사: 빈칸으로 누르면 알림이 만들기 단추를 덮지 않고 칸 옆 안내가 보임. 서가가 없으면 예시는 A-01
 const br=await chromium.launch(),V=pg.viewportSize(),c=await br.newContext({viewport:V,userAgent:await S(()=>navigator.userAgent),isMobile:!!DEV,hasTouch:!!DEV}),p=await c.newPage();await p.goto(__ENV.fileUrl(F));await p.waitForTimeout(700);await p.click('#nsGo');await p.waitForTimeout(400);
 const q=await p.evaluate(()=>{const t=[...document.querySelectorAll('#toast .ts,#toastTop .ts')].filter(e=>e.getClientRects().length).map(e=>e.innerText),e=document.querySelector('#nsName');return {t,inline:[...document.querySelectorAll('.bad76')].filter(x=>x.getClientRects().length).length,f:document.activeElement.id}});
 need(!q.t.length,'알림이 뜸: '+q.t);need(q.inline===3,'칸 옆 안내 '+q.inline+'개');need(q.f==='nsName','초점 '+q.f);
 await p.fill('#nsName','a');await p.fill('#nsWho','b');await p.fill('#nsCode','L');await p.click('#nsGo');await p.waitForTimeout(300);need(await p.evaluate(()=>!__slr.M&&[...document.querySelectorAll('.bad76')].some(x=>x.getClientRects().length&&/L/.test(x.textContent))),'기호 L을 막지 않거나 안내 없음');
 await p.fill('#nsCode','A');await p.click('#nsGo');await p.waitForTimeout(800);need(await p.evaluate(()=>document.querySelector('#inShelf').placeholder)==='예: A-01','서가가 없을 때 예시가 A-01이 아님');await br.close();
 console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v104');
},DEV||undefined);
