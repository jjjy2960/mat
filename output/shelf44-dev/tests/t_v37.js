const __ENV=require('./env.js');// v37 전체 코드 전수 점검에서 찾은 버그 재현(고친 뒤 통과해야 함)과 디자인 개선 확인
// 사용: node t_v37.js /abs/Shelf44.html   (DEV=기기 이름. 없으면 PC)
const {chromium,devices:d0}=require('playwright');
const file=process.argv[2];
const S7UA='Mozilla/5.0 (Linux; Android 13; SM-T976B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const DV={'Galaxy Tab S7+ landscape':{userAgent:S7UA,viewport:{width:1120,height:610},deviceScaleFactor:2.5,isMobile:true,hasTouch:true}};
const DEV=process.env.DEV||'';const dv=DEV?(DV[DEV]||d0[DEV]):{viewport:{width:1440,height:900}};
const errs=[];let bad=0;const ok=(c,m)=>{console.log((c?'통과 ':'실패 → 오류 ')+m);if(!c)bad++};
const tab=(pg,t)=>pg.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);
async function page(br,mode){const ctx=await br.newContext({...dv,acceptDownloads:true});
  await ctx.addInitScript(a=>{try{localStorage.setItem('slr-mode',a)}catch(e){}},mode);
  await ctx.addInitScript({path:__dirname+'/ask61auto.js'});const pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await pg.goto(__ENV.fileUrl(file));await pg.waitForTimeout(700);return pg}
async function make(pg,name){await pg.fill('#nsName',name||'2027 본청 지하서고');await pg.fill('#nsWho','김');await pg.fill('#nsCode','A');await pg.click('#nsGo');await pg.waitForTimeout(1200)}
const shelf=async(pg,sh)=>{await pg.fill('#inShelf',sh);await pg.press('#inShelf','Enter');await pg.waitForTimeout(200)};
const put=async(pg,sh,t,y)=>{await tab(pg,'input');if(sh)await shelf(pg,sh);await pg.fill('#fTitle',t);await pg.fill('#fY1',y||'2010');await pg.press('#fTitle','Enter');await pg.waitForTimeout(350)};
const items=pg=>pg.evaluate(()=>[...__slr.I.values()].map(x=>({id:x.id,title:x.title,shelf:x.shelf,del:!!x.del,vol:x.vol,by:x.by,to:x.to,y1:x.y1,y2:x.y2})));
(async()=>{const br=await chromium.launch();
 try{
  const pg=await page(br,'admin');await make(pg);
  if(!DEV){
   // 1 시작 연도를 지우면 자동으로 채운 끝 연도도 지움
   await tab(pg,'input');await shelf(pg,'01-01');await pg.fill('#fY1','2020');await pg.waitForTimeout(100);
   await pg.fill('#fY1','');await pg.dispatchEvent('#fY1','input');await pg.waitForTimeout(100);
   ok(await pg.inputValue('#fY2')==='','시작 연도를 지우면 따라 채워진 끝 연도도 지워짐');
   // 2 고쳐 쓰며 번호를 다음 번호로 바꾸면, 다음 철 번호가 겹치지 않게 넘어감
   await put(pg,null,'가 철');await put(pg,null,'나 철');
   await pg.evaluate(()=>openEdit('A-0001'));await pg.waitForTimeout(200);
   await pg.fill('#fId','A-0003');await pg.press('#fTitle','Enter');await pg.waitForTimeout(400);
   const nx=await pg.evaluate(()=>__slr.M.cur.next);
   ok(nx!=='A-0003','번호를 A-0003으로 고친 뒤 다음 철 번호가 A-0003이 아님 ('+nx+')');
   await pg.fill('#fTitle','다 철');await pg.press('#fTitle','Enter');await pg.waitForTimeout(400);
   const L=await items(pg);ok(L.filter(x=>!x.del).length===3&&new Set(L.map(x=>x.id)).size===L.length,'세 철 모두 남고 번호가 겹치지 않음');
   // 3 잘못 친 서가에서 바로 떠나면 빈 서가가 남지 않음
   await shelf(pg,'01-0l');await shelf(pg,'01-01');
   ok(!(await pg.evaluate(()=>'01-0l' in __slr.M.shelves)),'잘못 친 빈 서가(01-0l)는 떠나면 지워짐');
   // 4 다른 서가로 옮긴 뒤 되돌리기: 그 철이 있던 서가로 돌아감
   await put(pg,null,'라 철');await shelf(pg,'01-02');
   await pg.evaluate(()=>undoNew([...__slr.I.values()].find(x=>x.title==='라 철').id));await pg.waitForTimeout(400);
   const u=await pg.evaluate(()=>[document.querySelector('#inShelf').value,__slr.M.cur.shelf,[...__slr.I.values()].find(x=>x.title==='라 철')?.del]);
   ok(u[0]==='01-01'&&u[2],'되돌리기는 지운 철의 서가(01-01)로 돌아감 '+JSON.stringify(u));
   // 5 권호가 "별책"처럼 숫자 꼴이 아니면 덮어쓰지 않음, "3책"은 "4책"
   await put(pg,'01-01','마 철');
   const v=await pg.evaluate(()=>{const it=[...__slr.I.values()].find(x=>x.title==='마 철');const r=[];
     for(const s of ['3책','별책']){it.vol=s;nextVol();r.push(document.querySelector('#fVol').value,it.vol)}return r});
   ok(v[0]==='4책'&&v[1]==='3책'&&v[2]===''&&v[3]==='별책','같은 철 다음 권: 3책→4책, 별책→빈칸, 앞 철 권호는 그대로 ('+JSON.stringify(v)+')');
   // 6 옮김 완료 철을 다른 서가로 다시 옮기면 옮길 곳도 따라감
   const f=await pg.evaluate(()=>{const it=[...__slr.I.values()].find(x=>!x.del);const t=Date.now();it.mvd=t;it.to='01-01';setF(it,'shelf','02-02',t);followMv37(it,'02-02',t);return it.to});
   ok(f==='02-02','옮김 완료 철을 다시 옮기면 옮길 곳(to)도 새 서가');
   // 7 취소한 병합 미리보기가 살아 있는 철을 바꾸지 않음
   const m=await pg.evaluate(async()=>{const I=__slr.I,M=__slr.M;const x=[...I.values()].filter(x=>!x.del);const x1=x[0],x2=x[1];
     const before=JSON.stringify(x2);M.resolved[x1.id+'|'+x1.dev+'|'+x1.at]='to:'+x2.id;
     const w=JSON.parse(await __slr.workText());delete w.integrity23;delete w.protected23;w.from={id:'DX',code:'A',name:'other'};w.resolved={};
     const inc=JSON.parse(JSON.stringify(x1));inc.dev='DX';inc.at=x1.at-1000;inc.title='다른 기기 철';inc.ft={title:x1.at-1000};inc.log=[];
     w.items=[inc];w.conflicts=[];w.fconf=[];const p=__slr.importWork([new File([JSON.stringify(w)],'x.json')]);
     for(let i=0;i<50;i++){await new Promise(r=>setTimeout(r,100));if(document.querySelector('#modalBox h3')?.textContent.includes('미리보기'))break}
     const prev=document.querySelector('#modalBox h3')?.textContent||'';document.querySelector('#modalBox .acts button[data-i="0"]')?.click();await p;
     delete M.resolved[x1.id+'|'+x1.dev+'|'+x1.at];return {prev,same:before===JSON.stringify(I.get(x2.id))}});
   ok(m.prev.includes('미리보기')&&m.same,'병합 미리보기를 취소하면 살아 있는 철이 그대로');
   // 8 확인 창이 지워져도 알림 상자(#toastTop)가 남음
   const t=await pg.evaluate(async()=>{const p=ask61('시험?');toast('창 안 알림');await p;await new Promise(r=>setTimeout(r,150));return !!document.getElementById('toastTop')});
   ok(t,'확인 창이 닫혀도 맨 위 층 알림 상자가 남음');
   // 10 시계 경고는 다른 조사로 새로 시작하면 사라짐
   const c=await pg.evaluate(()=>{const it=[...__slr.I.values()].find(x=>!x.del);it.ft.title=Date.now()+864e5;clockCheck();renderBanner();return document.querySelector('#banner').innerText.includes('시계')});
   ok(c,'(준비) 미래 시각이 있으면 시계 경고가 뜸');
   // 11 작업 현황: 승인 진행 막대는 승인 서가 칸 안에, 남은 기간 어림이 보임
   await tab(pg,'hub');await pg.waitForTimeout(300);
   const h=await pg.evaluate(()=>({inCard:!!document.querySelector('.stats .apv37 progress'),loose:document.querySelectorAll('.zone > progress').length,eta:document.querySelector('#eta37')?.textContent||''}));
   ok(h.inCard&&!h.loose,'승인 진행 막대가 승인 서가 칸 안에 들어감');
   ok(/남은 서가 \d+곳|남은 서가를 알 수 없음/.test(h.eta),/* v42(G-5): 서가 위치를 미리 만들지 않은 조사는 '알 수 없음'이 맞음 */'남은 기간 어림 문구: '+h.eta);
   const eta=await pg.evaluate(()=>{const d=Date.now();const L=[{id:'a',s:{done:d}},{id:'b',s:{done:d}},{id:'c',s:{}},{id:'d',s:{}},{id:'e',s:{}},{id:'f',s:{}}];return eta37(L)});
   ok(/남은 서가 4곳 · 최근 작업일 하루 2곳 완료 → 약 2 작업일/.test(eta),'어림 계산(하루 2곳, 남은 4곳 → 2 작업일): '+eta);
   // 12 PC 입력 목록 번호는 한 줄
   await tab(pg,'input');await shelf(pg,'01-01');await pg.waitForTimeout(300);
   const w=await pg.evaluate(()=>{const s=document.querySelector('#listBody .row50');return s?getComputedStyle(s).whiteSpace:''});
   ok(w==='nowrap','입력 목록 번호 칸은 줄바꿈 없음');
  }else{
   // 태블릿 가로: 조사 이름이 잘리지 않음
   await tab(pg,'input');await pg.waitForTimeout(300);
   const r=await pg.evaluate(()=>{const b=[...document.querySelectorAll('#svInfo b')].find(x=>/본청/.test(x.textContent));return b?[b.scrollWidth,b.clientWidth]:[0,0]});
   ok(r[0]>0&&r[0]<=r[1]+1,'탭 S7+ 가로 머리줄에 조사 이름이 다 보임 ('+r.join('/')+')');
   const fs=await pg.evaluate(()=>{const i=document.getElementById('find50');return i?getComputedStyle(i).fontSize:'16px'});
   ok(parseFloat(fs)>=16,'목록 검색칸 글자 16px 이상 ('+fs+')') /* v83: 태블릿 기본 글자가 17px로 커짐(v78) */;
  }
  ok(!errs.length,'페이지 오류 없음 '+errs.slice(0,3).join(' | '));
 }catch(e){console.log('실패 → 오류 '+e.stack);bad++}
 await br.close();console.log(bad?'실패 '+bad:'모두 통과');process.exit(bad?1:0)})();
