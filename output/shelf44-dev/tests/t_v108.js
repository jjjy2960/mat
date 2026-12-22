// v108 현장 모드 빠른 줄(태블릿·PC는 왼쪽 줄)에 [입력]이 대장 없는 조사·있는 조사 모두 하나씩 있고 눌리는지
const run=require('./base.js'),path=require('path');const DEV=process.env.DEV||undefined;
run(process.argv[2],3,async({pg,tab,S})=>{const bad=[],need=(c,m)=>{if(!c)bad.push(m)},w=t=>pg.waitForTimeout(t||400);
 const look=async n=>{await S(()=>setLayer45('field'));await tab('move');await w();
  const r=await S(()=>{const n=document.querySelector('#mobile44'),R=n.getBoundingClientRect();return {scr:document.documentElement.dataset.screen,over:n.scrollWidth>n.clientWidth+1,b:[...n.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {t:b.innerText.trim(),id:b.id,w:Math.round(r.width),h:Math.round(r.height),l:Math.round(r.left),cut:b.scrollWidth>b.clientWidth+1,hit:!!t&&b.contains(t)}})}});
  console.log(n,JSON.stringify(r));const e=r.b.filter(x=>x.t==='입력');need(e.length===1,n+' [입력] '+e.length+'개');need(!r.over&&r.b.every(x=>x.hit&&!x.cut&&x.h>=44&&x.w>=44),n+' 단추가 넘치거나 가려지거나 작음');
  if(r.scr!=='phone')need(e.every(x=>x.l<100),n+' [입력]이 왼쪽 줄에 없음');
  if(e.length){await pg.click('#'+e[0].id);await w();need(await S(()=>document.body.dataset.tab)==='input',n+' 입력 화면이 안 열림');need(await S(i=>document.getElementById(i).getAttribute('aria-current'),e[0].id)==='true',n+' 고른 표시 없음')}
  await pg.screenshot({path:__dirname+'/out/v108_'+r.scr+(n==='대장 있음'?'_led':'')+'.png',scale:'css'})};
 await look('대장 없음');
 await S(()=>setLayer45('admin'));await tab('check');await w();const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:6000}),pg.click('#ckLoad')]);await fc.setFiles(path.join(__dirname,'..','..','manual','ledger.xlsx'));for(let i=0;i<12;i++){await w(300);const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b)await b.click()}
 await look('대장 있음');
 // 큰 문제 1: [시작]의 저장 안내 겹침
 const seen=()=>S(()=>({band:[...document.querySelectorAll('#banner [data-a=save]')].filter(b=>b.getClientRects().length).length,card:[...document.querySelectorAll('#stTodo [data-k=save]')].filter(b=>b.getClientRects().length).length,scr:document.documentElement.dataset.screen}));
 await S(()=>{__slr.M.dirty=(__slr.M.dirtyAtExport||0)+603;__slr.M.lastExport=0;setLayer45('admin')});await tab('start');await S(()=>renderBanner());await w();let r=await seen();need(r.card===1&&r.band===0,'[시작] 저장 안내 겹침 '+JSON.stringify(r));
 await tab('check');await S(()=>renderBanner());await w();r=await seen();if(r.scr!=='pc')need(r.band===1,'다른 탭에서 저장 띠가 사라짐');
 // 오늘 할 일에 저장 카드가 없으면 [시작]에서도 띠가 나와야 함
 await S(()=>{for(const x of __slr.I.values()){x.at=1;x.chkAt=1}});await tab('start');await S(()=>{renderStart();renderBanner()});await w();r=await seen();if(r.scr!=='pc'&&!r.card)need(r.band===1,'저장 안내가 하나도 없음');
 // 큰 문제 2: 태블릿 [대장 점검] 첫 화면의 철 수(사용자 태블릿 크기와 1120폭)
 if(r.scr==='tablet')for(const [W,H] of [[1325,660],[1120,700]]){await pg.setViewportSize({width:W,height:H});await tab('check');await S(()=>{renderBanner();scrollTo(0,0)});await w(600);
  const q=await S(()=>{const V=[...document.querySelectorAll('#ckBody tr.ckr')].map(e=>e.getBoundingClientRect()),b=document.querySelector('#ckBody .ckbar').getBoundingClientRect();return {top:Math.round(V[0].top),n:V.filter(x=>x.bottom<=innerHeight).length,bar:Math.round(b.height),over:document.documentElement.scrollWidth>innerWidth+1}});console.log(W,JSON.stringify(q));need(q.top<=H*.55&&q.n>=3&&q.bar<80&&!q.over,W+'폭 첫 화면 '+JSON.stringify(q));await pg.screenshot({path:__dirname+'/out/v108_ck'+W+'.png',scale:'css'})}
 await tab('check');await w();if(r.scr!=='phone'){need(await S(()=>{const e=document.querySelector('.ckend #ckSum');return !!e&&e.getClientRects().length>0&&/있음/.test(e.innerText)}),'서가 합계 없음');await pg.click('#ckDue26');await w();need(await S(()=>document.body.dataset.tab)==='out','보존기간 경과 명단이 안 열림')}
 // 큰 문제 3: 같은 일은 같은 이름
 await S(()=>setLayer45('field'));await tab('check');await w();if(!await S(()=>!!document.querySelector('#ckSeq')))await pg.click('#ckSeqBtn');await w();const T=await S(()=>document.querySelector('#ckSeq').innerText+(document.querySelector('#ckSeq [data-sr="위치다름"]')?.innerText||''));need(/위치다름…/.test(T)&&/새로 고침/.test(T)&&!/다른 곳|갱신/.test(T),'한 철씩 점검 단추 이름 '+T.slice(0,80).replace(/\n/g,'|'));
 await pg.screenshot({path:__dirname+'/out/v108_seq_'+r.scr+'.png',scale:'css'});
 // 전체 화면에서 키보드를 내릴 때 검게 깜빡임(사용자 태블릿): 전체 화면일 때만 키보드가 화면 크기를 바꾸지 않고 덮음. 덮인 높이는 visualViewport를 흉내내서 봄
 if(r.scr==='tablet'&&await S(()=>!!document.querySelector('#full106'))){await pg.setViewportSize({width:1325,height:756});await S(()=>setLayer45('admin'));await tab('input');await w();
  const vp=()=>S(()=>document.querySelector('meta[name=viewport]').content);need(/resizes-content/.test(await vp()),'평소 키보드 방식 '+await vp());
  await pg.tap('#full106');await w(700);if(await S(()=>!!document.fullscreenElement)){need(/resizes-visual/.test(await vp()),'전체 화면 키보드 방식 '+await vp());
   await S(()=>{const d=Object.getOwnPropertyDescriptor(VisualViewport.prototype,'height');window.__k=0;Object.defineProperty(visualViewport,'height',{configurable:true,get(){return d.get.call(this)-window.__k}})});
   const kb=async n=>{await S(n=>{window.__k=n;visualViewport.dispatchEvent(new Event('resize'))},n);await w(500)};
   await pg.tap('#fTitle');await kb(360);let k=await S(()=>{const H=innerHeight-360,f=document.querySelector('#fTitle').getBoundingClientRect(),b=document.querySelector('#kb91');return {H,b:b.hidden?null:Math.round(b.getBoundingClientRect().bottom),f:Math.round(f.bottom),ft:Math.round(f.top),bt:Math.round(b.getBoundingClientRect().top)}});need(k.b!==null&&Math.abs(k.b-k.H)<3&&k.f<=k.bt&&k.ft>=0,'덮는 키보드 위 막대·제목 칸 '+JSON.stringify(k));
   await S(()=>document.activeElement.blur());await kb(0);need(await S(()=>document.querySelector('#kb91').hidden&&!document.documentElement.classList.contains('kb14')),'키보드를 내린 뒤 원래대로 안 돌아옴');
   // 창 안 칸
   await S(()=>{modal('<h3>시험 창</h3>'+'<p>줄</p>'.repeat(30)+'<input id="t108">',[{label:'닫기',v:1}])});await w();await pg.tap('#t108');await kb(360);k=await S(()=>{const H=innerHeight-360,q=e=>Math.round(document.querySelector(e).getBoundingClientRect().bottom);return {H,칸:q('#t108'),단추:q('#modalBox .acts')}});need(k.칸<=k.H&&k.단추<=k.H+1,'창이 키보드에 가림 '+JSON.stringify(k));
   await S(()=>document.activeElement.blur());await kb(0);await pg.click('#modalBox .acts button');await w();
   await S(()=>document.exitFullscreen());await w(600);need(/resizes-content/.test(await vp()),'전체 화면을 끈 뒤 '+await vp())}else console.log('전체 화면이 안 켜져 건너뜀')}
 console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v108');
},DEV);
