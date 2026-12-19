const __ENV=require('./env.js');// v36 2차 피드백(연령대·비슷한 프로그램): B1 글자 키운 태블릿(휴대폰 틀) 위 띠 줄이기, B2 글자 크기 3단계(고대비와 나눔),
// B3 알림 시간(글자 수·손가락 대면 멈춤), B4 쉬운 말 먼저인 칸 이름, C1 남은 서가 수, C2 다른 기기 합친 때, C3 표본 검수 "그날 입력분"·3%
// 사용: node t_v36.js /abs/Shelf44.html   (DEV=기기 이름. 없으면 PC)
const {chromium,devices:d0}=require('playwright');const fs=require('fs');
const file=process.argv[2];const OUT=__dirname+'/out/v36/';fs.mkdirSync(OUT,{recursive:true});
const S7UA='Mozilla/5.0 (Linux; Android 13; SM-T976B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const DV={'Galaxy Tab S7+':{userAgent:S7UA,viewport:{width:700,height:1030},deviceScaleFactor:2.5,isMobile:true,hasTouch:true},
 'Galaxy Tab S7+ landscape':{userAgent:S7UA,viewport:{width:1120,height:610},deviceScaleFactor:2.5,isMobile:true,hasTouch:true},
 'Galaxy Tab S7+ landscape 130%':{userAgent:S7UA,viewport:{width:862,height:469},deviceScaleFactor:2,isMobile:true,hasTouch:true},
 'Galaxy Tab S7+ portrait 150%':{userAgent:S7UA,viewport:{width:467,height:687},deviceScaleFactor:2,isMobile:true,hasTouch:true}};
const DEV=process.env.DEV||'';const dv=DEV?(DV[DEV]||d0[DEV]):{viewport:{width:1440,height:900}};
const errs=[];let bad=0;const ok=(c,m)=>{console.log((c?'통과 ':'실패 → 오류 ')+m);if(!c)bad++};
const tab=(pg,t)=>pg.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);
const toastT=pg=>pg.evaluate(()=>[...document.querySelectorAll('#toast .ts,#toastTop .ts')].map(x=>x.innerText.replace(/\s+/g,' ')).join(' || '));
async function page(br,mode,init){const ctx=await br.newContext({...dv,acceptDownloads:true});
  await ctx.addInitScript(([a,b])=>{try{if(a)localStorage.setItem('slr-mode',a);for(const [k,v] of Object.entries(b||{}))localStorage.setItem(k,v)}catch(e){}},[mode,init]);
  await ctx.addInitScript({path:__dirname+'/ask61auto.js'});const pg=await ctx.newPage();
  pg.on('dialog',d=>d.accept());pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await pg.goto(__ENV.fileUrl(file));await pg.waitForTimeout(700);return pg}
async function make(pg){await pg.fill('#nsName','v36');await pg.fill('#nsWho','김');await pg.fill('#nsCode','A');await pg.click('#nsGo');await pg.waitForTimeout(1500)}
const put=async(pg,sh,t)=>{await tab(pg,'input');await pg.fill('#inShelf',sh);await pg.press('#inShelf','Enter');await pg.waitForTimeout(150);
  await pg.fill('#fTitle',t);await pg.fill('#fY1','2010');await pg.press('#fTitle','Enter');await pg.waitForTimeout(300)};
(async()=>{const br=await chromium.launch();
 try{
  const scr=DEV.includes('%')?'phone':null;
  if(scr){
   // ── B1 글자를 키운 태블릿: 휴대폰 틀이어도 입력 칸이 보이고, 위 띠가 첫 화면을 차지하지 않음
   const pg=await page(br,'field');await make(pg);
   ok(await pg.evaluate(()=>document.documentElement.dataset.screen)==='phone','글자 키운 태블릿은 휴대폰 틀 (판단 4: 틀은 그대로)');
   await put(pg,'01-01','가 철');await put(pg,'01-01','나 철');
   ok(await pg.evaluate(()=>{const e=document.getElementById('bar32');return !e||!e.offsetHeight}),'현장 모드 휴대폰 틀에서 맞춤·마감 점검 줄 숨김');
   const r=await pg.evaluate(()=>{const b=document.getElementById('fTitle').getBoundingClientRect();return {top:Math.round(b.top),bot:Math.round(b.bottom),vh:innerHeight,focus:document.activeElement?.id}});
   ok(r.focus==='fTitle'&&r.top>=0&&r.bot<=r.vh,'저장 뒤 제목 칸이 화면 안에 보임 '+JSON.stringify(r));
   await pg.evaluate(()=>window.scrollTo(0,0));await pg.waitForTimeout(200);
   const t0=await pg.evaluate(()=>Math.round(document.getElementById('fTitle').getBoundingClientRect().top));
   ok(t0<(DEV.includes('130')?469:687),'맨 위로 올려도 제목 칸이 첫 화면 안에서 시작 (위치 '+t0+'px, v35는 '+(DEV.includes('130')?552:604)+'px)');
   if(DEV.includes('130')){ok(await pg.evaluate(()=>[...document.querySelectorAll('#layer45 button')].every(b=>!b.offsetHeight)),'높이가 낮으면 모드 줄은 글자만 (바꾸기는 메뉴)');
    const sb=await pg.evaluate(()=>{const b=document.getElementById('inputTools13');return b?b.getBoundingClientRect().height:0});ok(sb>0&&sb<60,'[도구] 단추 글자가 세로로 갈라지지 않음 (높이 '+Math.round(sb)+')')}
   await pg.screenshot({path:OUT+DEV.replace(/[^\w%]+/g,'_')+'.png'});
  }else{
   // ── B2 글자 크기 3단계 (이 기기), 고대비와 나눔
   const pg=await page(br,DEV?'field':'admin');await make(pg);
   ok(!!await pg.$('#fs36'),'글자 크기 단추가 있음');
   const lbl=()=>pg.evaluate(()=>{const e=document.querySelector('#form .lbl');return e?Math.round(parseFloat(getComputedStyle(e).fontSize)):0});
   await tab(pg,'input');await pg.waitForTimeout(200);const s0=await lbl();
   await pg.evaluate(()=>document.getElementById('fs36').click());await pg.waitForTimeout(200);
   const c1=await pg.evaluate(()=>[document.documentElement.classList.contains('fsL'),localStorage.getItem('slr-fs36'),document.getElementById('fs36').textContent]);
   const s1=await lbl();ok(c1[0]&&c1[1]==='l'&&c1[2].includes('크게')&&s1>s0,'한 번 누르면 "크게" · 칸 이름 '+s0+'→'+s1+'px '+JSON.stringify(c1));
   await pg.evaluate(()=>document.getElementById('fs36').click());await pg.waitForTimeout(200);
   const s2=await lbl(),ti=await pg.evaluate(()=>parseFloat(getComputedStyle(document.getElementById('fTitle')).fontSize));
   ok(await pg.evaluate(()=>document.documentElement.classList.contains('fsXL'))&&s2>s1&&ti>=22,'두 번 누르면 "아주 크게" · 칸 이름 '+s2+'px · 입력 글자 '+ti+'px');
   ok(!await pg.evaluate(()=>document.documentElement.classList.contains('hc')),'글자를 키워도 고대비는 켜지지 않음 (나눔)');
   await pg.evaluate(()=>document.getElementById('fs36').click());await pg.waitForTimeout(150);
   ok(await pg.evaluate(()=>!document.documentElement.className.match(/fsX?L/)&&localStorage.getItem('slr-fs36')==='m'),'세 번째에 "보통"으로 돌아옴');
   // ── B4 쉬운 말 먼저
   const lt=await pg.evaluate(()=>{const l=[...document.querySelectorAll('#form .lbl,#form label,#form span')].find(e=>e.offsetParent&&/단위과제카드명/.test(e.textContent)&&e.textContent.length<40);return l?l.textContent:''});
   ok(/^기록물철 제목 \(단위과제카드명\)/.test(lt.trim()),'제목 칸 이름은 쉬운 말 먼저: '+lt.trim().slice(0,30));
   // ── B3 알림 시간: 글자 수에 맞춰 늘고, 손가락을 대면 멈춤
   const life=await pg.evaluate(async()=>{const box=document.querySelector('#toast')||document.body;const t0=performance.now();
     window.__slr?.toast?.('가'.repeat(40));return typeof window.__slr?.toast});
   if(life==='function'){await pg.waitForTimeout(5600);ok((await toastT(pg)).includes('가'.repeat(40)),'40자 알림은 5.6초 뒤에도 남아 있음 (예전 2.6초)')}
   else{await put(pg,'01-01','가 철');await pg.evaluate(()=>{const d=document.querySelector('#toast .ts,#toastTop .ts');d&&d.dispatchEvent(new PointerEvent('pointerenter',{bubbles:true}))});
    await pg.waitForTimeout(9000);ok((await toastT(pg)).length>0,'손가락(포인터)을 대고 있으면 9초 뒤에도 알림이 남아 있음')}
   // ── C1 남은 서가 수
   await put(pg,'01-01','다 철');await put(pg,'01-02','라 철');
   const b1=await pg.evaluate(()=>document.getElementById('left36')?.textContent||'');ok(b1==='남은 서가 2','서가 줄에 "남은 서가 2": '+b1);
   await pg.evaluate(()=>{__slr.M.shelves['01-01'].done=Date.now();__slr.t16.markMeta()});await pg.fill('#inShelf','01-01');await pg.press('#inShelf','Enter');await pg.waitForTimeout(250);
   ok(await pg.evaluate(()=>document.getElementById('left36')?.textContent)==='남은 서가 1','서가 하나를 끝내면 "남은 서가 1"');
   await pg.evaluate(()=>{__slr.M.shelves['01-02'].asg=__slr.M.dev.name;__slr.t16.markMeta()});await pg.fill('#inShelf','01-02');await pg.press('#inShelf','Enter');await pg.waitForTimeout(250);
   ok(await pg.evaluate(()=>document.getElementById('left36')?.textContent)==='내 서가 1 남음','내 배정 서가가 있으면 "내 서가 1 남음"');
   // ── C2 다른 기기 합친 때
   await pg.evaluate(()=>{__slr.M.devs=__slr.M.devs||{};__slr.M.devs['DX36']={code:'B',name:'박',t:Date.now()}});await tab(pg,'start');await pg.waitForTimeout(300);
   const st=await pg.evaluate(()=>document.querySelector('#t-start .prep35')?.innerText||'');
   ok(st.includes('박 자료 아직 안 합침'),'시작 화면 준비 줄에 다른 기기 자료를 아직 안 합친 것: '+st.replace(/\s+/g,' ').slice(0,120));
   if(!DEV){
    // ── C3 표본 검수: 그날 입력분·3%
    await tab(pg,'out');await pg.waitForTimeout(300);await pg.evaluate(()=>document.querySelector('[data-k48=au]')?.click());await pg.waitForTimeout(300);
    ok(!!await pg.$('#auDay')&&!!await pg.$('#auToday')&&!!await pg.$('[data-aupct="3"]'),'표본 검수에 날짜·[오늘]·[3%]');
    await pg.evaluate(()=>{const x=[...__slr.I.values()].find(x=>x.title==='가 철');x.at=Date.now()-3*864e5});
    await pg.evaluate(()=>document.getElementById('auToday').click());await pg.waitForTimeout(150);
    const pm=await pg.evaluate(()=>document.getElementById('auPopMsg').textContent);ok(/^대상(\(로트\))? 2철$/.test(pm),/* v43: 문구가 '대상(로트) 2철'로 바뀜 */'[오늘]을 누르면 오늘 입력한 철만 대상 (3철 중 사흘 전 1철 뺌): '+pm);
    await pg.evaluate(()=>document.querySelector('[data-aupct="3"]').click());ok(await pg.inputValue('#auN')==='1','[3%]는 대상 2철의 3%를 올림해 1철');
    await pg.evaluate(()=>document.getElementById('auGo').click());await pg.waitForTimeout(250);
    const au=await pg.evaluate(()=>({day:__slr.M.au?.scope?.day,n:__slr.M.au?.ids?.length,txt:document.getElementById('auBody').innerText}));
    const today=await pg.evaluate(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')});
    ok(au.day===today&&au.n===1&&au.txt.includes(today+' 입력분'),'뽑은 표본에 날짜가 남고 화면에 "그날 입력분" '+JSON.stringify({day:au.day,n:au.n}));
    // 옛 판과 주고받기: 표본은 철 번호로 저장되므로 날짜 칸을 몰라도 같은 표본 — 작업 파일에 ids 그대로
    const w=JSON.parse(await pg.evaluate(()=>__slr.workText()));ok(Array.isArray(w.au?.ids)&&w.au.ids.length===1&&w.au.scope.day===today,'작업 파일에 표본 철 번호와 날짜가 함께 감');
   }
   // ── JSON 낱말: 현장에서 보이는 단추·알림에 "JSON"이 없음
   const js=await pg.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/JSON/.test(b.textContent)).map(b=>b.textContent.trim()));
   ok(!js.length,'보이는 단추에 "JSON" 낱말 없음 '+JSON.stringify(js));
  }
  // ── B2 옮기기: 예전 "큰 글자·고대비"를 켠 기기는 "크게"로 옮겨 화면 그대로
  {const pg=await page(br,'admin',{'slr-hc':'1'});const m=await pg.evaluate(()=>[localStorage.getItem('slr-fs36'),document.documentElement.classList.contains('fsL')]);
   ok(m[0]==='l'&&m[1],'예전 큰 글자·고대비 기기는 글자 "크게"로 옮김 '+JSON.stringify(m))}
 }catch(e){ok(false,'스크립트 오류 '+e.message.split('\n')[0])}
 ok(!errs.length,'페이지 오류 없음 '+errs.slice(0,2).join(' | '));
 await br.close();console.log(bad?'실패 '+bad:'모두 통과');process.exit(bad?1:0)})();
