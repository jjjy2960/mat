/* v113: 전문가 피드백 1~7·19번과 [모두 있음] 상자 물어보기.
   사용: node t_v113.js <html> [기기]. 고치기 전 판(v112)에서는 실패해야 함 */
const __ENV=require('./env.js');const run=require('./base.js');globalThis.DLN='v113';const F=process.argv[2];
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'통과':'Error: 실패',m)};
const kit=({pg})=>{const S=pg.evaluate.bind(pg),W=n=>pg.waitForTimeout(n||200);
 const box=()=>S(()=>document.querySelector('#modal.on')?document.querySelector('#modalBox').innerText.replace(/\s+/g,' '):'');
 const press=re=>S(re=>{const m=document.querySelector('#modal.on');if(!m)return '';const b=[...m.querySelectorAll('.acts button')].find(b=>new RegExp(re).test(b.textContent));if(b)b.click();return b?b.textContent:''},re);
 const flush=async()=>{for(let i=0;i<14;i++){await W(130);await S(()=>{const m=document.querySelector('#modal.on');if(!m)return;m.querySelectorAll('input[type=checkbox]').forEach(c=>{if(!c.checked)c.click()});const B=[...m.querySelectorAll('.acts button')];(B.find(b=>/합치기|반영|계속|확인|닫기/.test(b.textContent))||B.pop())?.click()})}};
 const imp=async w=>{await S(w=>{__slr.importWork([new File([w],'태블릿.json',{type:'application/json'})]);return 1},JSON.stringify(w));await flush()};
 return {S,W,box,press,flush,imp}};
const one=(name,N,body)=>run(F,N,async c=>{try{await body({...c,...kit(c)})}catch(e){ok(false,name+' '+e.message.split('\n')[0])}ok(!c.errs.filter(e=>!/ERR_FILE/.test(e)).length,name+': 화면 오류 없음')},process.argv[3]);
(async()=>{
 /* 1. 합치기: 못 본 고침은 충돌, 본 고침은 충돌 아님 */
 await one('합치기',12,async({S,W,imp,tab})=>{
  const base=await S(async()=>{const w=JSON.parse(await __slr.workText());delete w.integrity23;delete w.protected23;w.from={id:'TAB1',name:'태블릿1',code:'T'};w.sync={};return w});
  const [a,b,c]=[3,4,5].map(i=>base.items[i].id);
  const file=(E=[],from)=>{const w=JSON.parse(JSON.stringify(base));w.at=Date.now();if(from)w.from=from;let t=Date.now()-30;for(const [id,f,b,v] of E){const x=w.items.find(i=>i.id===id);t++;x.log=[...(x.log||[]),{uid:'u'+t+id,t,f,b,v,by:'태블릿1'}];x[f]=v;x.ft={...x.ft,[f]:t};x.revision={n:9,id:'rr'+t,by:'TAB1'}}return w};
  const set=(id,f,v)=>S(([id,f,v])=>{const x=__slr.I.get(id);setF(x,f,v,Date.now());markItem(id)},[id,f,v]),con=id=>S(id=>(__slr.M.fconf||[]).filter(c=>c.id===id).length,id),val=(id,f)=>S(([id,f])=>__slr.I.get(id)[f],[id,f]);
  const T=base.items.find(i=>i.id===a).title;
  await imp(file());for(const id of [a,b])await set(id,'title','관리자 제목');await W(200);await imp(file());await W(100);
  await imp(file([[a,'title',T,'태블릿 제목'],[b,'title',T,'관리자 제목'],[b,'title','관리자 제목','태블릿 새 제목']]));
  ok(await con(a)===1,'태블릿이 못 본 관리자 고침 → 충돌로 남음 ('+await con(a)+')');
  ok(await con(b)===0&&await val(b,'title')==='태블릿 새 제목','태블릿이 보고 고친 값 → 충돌 없이 반영 ('+await con(b)+')');
  const f=file([[a,'title',T,'태블릿 제목']]);f.at=Date.now();await imp(f);ok(await con(a)<=1,'같은 고침을 다시 합쳐도 충돌이 늘지 않음 ('+await con(a)+')');
  /* 태블릿이 자기 값을 이어서 고침: 충돌 아님 */
  await imp(file([[c,'note','','가']]));await W(60);await imp(file([[c,'note','','가'],[c,'note','가','나']]));ok(await con(c)===0&&await val(c,'note')==='나','한 기기가 이어서 고친 값 → 충돌 없음');
  /* 점검 결과처럼 여러 칸이 한 묶음인 값도 */
  {const g=base.items[6].id,G=(c,t)=>({chk:c,real:null,cAt:t,cBy:c?'김':null});await S(id=>{const x=__slr.I.get(id);setF(x,'chk','없음',Date.now());markItem(id)},g);await W(100);await imp(file());const w=file(),x=w.items.find(i=>i.id===g),t=Date.now()-5;x.log=[...(x.log||[]),{uid:'g1',t,f:'chk',b:null,v:'있음',by:'태블릿1',bundle:G(null,null)}];x.chk='있음';x.ft={...x.ft,chk:t};x.revision={n:9,id:'g1',by:'TAB1'};await imp(w);ok(await con(g)===1,'점검 결과도 못 본 고침이면 충돌 ('+await con(g)+')')}
  /* 4. 빠른 시계 */
  const D={id:'TAB3',name:'태블릿3',code:'V'},fast=file([],D);fast.at=Date.now()+3*864e5;await imp(fast);await W(100);
  const s=await S(()=>__slr.M.sync.TAB3);ok(s&&s.r<=Date.now()+1000,'빠른 시계: 기억한 기준 시각이 지금보다 앞서지 않음');
  const go=async files=>S(async files=>{const L=files.map((w,i)=>['f'+i+'.json',{kind:'file',name:'f'+i+'.json',async getFile(){return new File([w],this.name)},async queryPermission(){return 'granted'}}]);const d={kind:'directory',name:'공유',async *entries(){yield* L},async resolve(){return ['x']},async queryPermission(){return 'granted'},async requestPermission(){return 'granted'}};window.showDirectoryPicker=async()=>d;__slr.dirMerge(true);await new Promise(r=>setTimeout(r,900));const m=document.querySelector('#modal.on');return m?m.innerText.replace(/\s+/g,' ').slice(0,260):''},files.map(w=>JSON.stringify(w)));
  await W(2200);const now=file([],D);now.sid=await S(()=>__slr.M.sid);fast.sid=now.sid;const t1=await go([fast,now]);ok(!/새로 합칠 파일이 없습니다/.test(t1),'시계를 고친 뒤 만든 파일을 건너뛰지 않음: '+t1.slice(0,110));
  for(let i=0;i<14;i++){await W(130);await S(()=>{const m=document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop().click()})}
  const t2=await go([fast,now]);ok(/새로 합칠 파일이 없습니다/.test(t2),'한 번 합친 뒤에는 다시 합치지 않음: '+t2.slice(0,110));
 });
 /* 2·3·19 배치도 */
 await one('배치도',1,async({pg,S,W,box,press,tab})=>{const A=async a=>{await S(a=>document.querySelector('#room112 [data-a="'+a+'"]').click(),a);await W()},cnt=()=>pg.locator('#room112 [data-obj]').count(),open=async()=>{await S(()=>document.querySelector('#draw112').click());await W(400)};
  for(let r=2;r<14;r++)await S(k=>{const x=JSON.parse(JSON.stringify([...__slr.I.values()][0]));x.id='A-'+String(500+__slr.I.size).padStart(4,'0');x.shelf=k;__slr.I.set(x.id,x);markItem(x.id);__slr.M.shelves[k]={id:k,t:Date.now(),order:0,done:0,tf:{}}},String(r).padStart(2,'0')+'-01');
  await tab('draw');await W(500);await open();await pg.fill('#room112 [data-i=nn]','가');await A('make');
  const mid=n=>S(n=>{const g=[...document.querySelectorAll('#room112 [data-name]')].find(e=>e.textContent.includes(n)).getBoundingClientRect();return [g.x+g.width/2,g.y+g.height/2]},n);
  const cdp=await pg.context().newCDPSession(pg),tt=(type,p)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p.map(([x,y],i)=>({x,y,id:i}))});
  await A('fill');{const [x,y]=await S(()=>{const b=document.querySelector('#room112 [data-floorhit]').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]});
   await tt('touchStart',[[x-30,y]]);await tt('touchMove',[[x-44,y-14]]);await tt('touchStart',[[x-44,y-14],[x+40,y]]);for(let i=1;i<6;i++)await tt('touchMove',[[x-44-i*8,y-14],[x+40+i*8,y]]);await tt('touchEnd',[]);await W(300)}
  const say=+(await pg.innerText('#room112 .note112 b')).match(/\d+/)[0];await A('place');ok(say>0&&await cnt()===say,'확대 뒤 안내 '+say+'개 = 놓인 서가 '+await cnt()+'개');
  await A('new');await pg.fill('#room112 [data-i=nn]','나');await A('make');await A('fit');const n0=await cnt();
  let b=await mid('나');await pg.mouse.click(...b);await W();b=await mid('나');const a=await mid('가');await pg.mouse.move(...b);await pg.mouse.down();for(let i=1;i<=8;i++)await pg.mouse.move(b[0]+(a[0]+30-b[0])*i/8,b[1]+(a[1]+10-b[1])*i/8);await pg.mouse.up();await W();
  ok(!/서로 겹칩니다/.test(await pg.innerText('#room112')),'방을 겹쳐 놓으면 제자리로: '+(await pg.innerText('#room112 .msg112')).slice(0,40));
  if(!/제자리/.test(await pg.innerText('#room112 .msg112'))){/* v112: 겹친 채로 둠 */}await S(()=>1);const d=await pg.$('#room112 [data-a=delroom]');if(!d){const m=await mid('나');await pg.mouse.click(...m);await W()}
  await A('delroom');ok(await cnt()===n0,'빈 방을 지워도 다른 방 서가 그대로 '+n0+'→'+await cnt());await A('undo');ok(await pg.locator('#room112 [data-name]').count()===2,'되돌리기로 방 2개');
  const risk=()=>S(()=>{const e=new Event('beforeunload',{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented});ok(await risk(),'저장하지 않은 배치도가 있으면 닫기 전에 물음');
  await W(1200);await pg.reload();await W(1300);await tab('draw');await W(600);await open();const q=await box();ok(/그리던 배치도가 있습니다/.test(q),'새로 고침 뒤 이어 그리기 물음: '+q.slice(0,60));await press('이어');await W(400);
  ok(await pg.locator('#room112 [data-name]').count()===2&&await cnt()===n0,'방 2개와 서가가 그대로');if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT+'/resume.png'});
  if(await pg.$('#room112 [data-a=make]')){await pg.fill('#room112 [data-i=nn]','가');await A('make')}
  await A('done');await W(600);ok(await S(()=>__slr.M.draw44?.d?.rooms112?.length)===2,'이어 그린 뒤 저장');await open();ok(!(await box()),'저장한 뒤에는 묻지 않음');ok(!await risk(),'고친 것이 없으면 닫을 때 묻지 않음');
  await A('new');await pg.fill('#room112 [data-i=nn]','다');await A('make');await A('cancel');await W(400);await open();ok(!(await box())&&await pg.locator('#room112 [data-name]').count()===2,'버리고 닫으면 초안도 지워짐');
 });
 /* 5·8 대장 점검 */
 await one('점검',1,async({pg,S,W,box,press,tab})=>{await tab('check');await W(300);const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:5000}),S(()=>document.querySelector('#ckLoad').click())]);await fc.setFiles(__dirname+'/fx86/led86.xlsx');
  for(let i=0;i<14;i++){await W(200);await S(()=>{const m=document.querySelector('#modal.on');if(m)[...m.querySelectorAll('.acts button')].pop().click()})}
  const [s1,s2]=await S(()=>{const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER'),s=L[0].shelf;L.slice(0,8).forEach(x=>{x.shelf=s;x.chk='';markItem(x.id)});return [s,L.find(x=>x.shelf!==s).shelf]});
  await S(()=>setLayer45('field'));await W(300);await tab('input');await W(200);await pg.fill('#inShelf',s2);await pg.press('#inShelf','Enter');await W(300);await S(s=>ckOpen(s),s1);await W(300);
  await S(()=>document.querySelector('#input44').click());await W(500);ok(await pg.inputValue('#inShelf')===s1&&await S(()=>document.querySelector('section.tab.on').id)==='t-input','점검하던 서가 '+s1+'로 입력이 열림: '+await pg.inputValue('#inShelf'));
  await S(()=>setLayer45('admin'));await W(200);
  const all=async(n,pick)=>{await S(([s,n])=>{for(const x of __slr.I.values())if(x.dev==='LEDGER'&&x.shelf===s){x.chk='';x.pack=null}__slr.M.cur.boxOn=true;__slr.M.cur.box=n;ckOpen(s)},[s1,n]);await W(300);await S(()=>document.querySelector('#ckAllOk').click());await W(250);const t=await box();if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT+'/allok.png'});const p=await press(pick);if(!p)await press('모두 있음');await W(300);return [t,await S(([s,n])=>{const L=[...__slr.I.values()].filter(x=>x.dev==='LEDGER'&&x.shelf===s);return [L.filter(x=>x.chk==='있음').length,L.filter(x=>String(x.pack)===String(n)).length,L.length,__slr.M.cur.boxOn]},[s1,n])]};
  {const [t,r]=await all(7,'있음으로만');ok(/상자 7에 넣을까요/.test(t),'상자에 넣을지 물음');ok(r[0]===r[2]&&r[1]===0&&r[3],'있음으로만: 상자에 안 들어가고 상자 담기는 켜진 채 '+r)}
  {const [,r]=await all(8,'에 넣기');ok(r[0]===r[2]&&r[1]===r[2],'있음 + 상자에 넣기 '+r)}
 });
 /* 6·7 목록 정리·평가 의견 */
 await one('정리',14,async({pg,S,W,box,press,tab})=>{
  const ids=await S(()=>{const a=[...__slr.I.values()].filter(x=>!x.del),t=Date.now();a.forEach(x=>{setF(x,'y1','2000',t);setF(x,'y2','2000',t);setF(x,'ret','5',t);markItem(x.id)});setF(a[0],'evD','보류',t);return a.map(x=>x.id)});
  await tab('out');await W();await S(()=>document.querySelector('[data-k48=due]').click());await W(300);await pg.selectOption('#exWhat','past');await W(300);
  const ev=async pick=>{await S(()=>document.querySelector('#evAll49').click());await W();await S(()=>[...document.querySelectorAll('[data-evset49]')].find(b=>/폐기/.test(b.textContent)).click());await W(300);const t=await box();if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT+'/ev.png'});await press(pick);await W(400);return t};
  const t=await ev('비어 있는');ok(/이미 의견이 적힌 철이 1철/.test(t),'덮기 전에 물음: '+t.slice(0,50));const r=await S(ids=>ids.map(i=>__slr.I.get(i).evD),ids);ok(r[0]==='보류'&&r.slice(1).every(v=>v==='폐기'),'적힌 의견은 그대로, 빈 철만 적힘 '+r.slice(0,3));
  await tab('tidy');await W(300);const all=async()=>{await pg.fill('#tdSearch','');await W(400);await S(()=>{const c=document.querySelector('#tdAll');c.checked=true;c.dispatchEvent(new Event('change'))});await W();await pg.fill('#tdSearch',ids[1]);await W(450);return pg.locator('#tdWrap tbody tr').count()};
  let v=await all();await S(()=>document.querySelector('#bkOk').click());await W(500);ok(await S(()=>[...__slr.I.values()].filter(x=>x.ok).length)<=v,'확정: 보이는 '+v+'철까지만');
  v=await all();await S(()=>document.querySelector('#bkDel').click());await W(400);const q=await box();await press('지우기');await W(400);const n=await S(()=>[...__slr.I.values()].filter(x=>x.del).length);ok(n===v,'지우기: 보이는 '+v+'철만 지움 → '+n+' ('+q.slice(0,20)+')');
 });
 console.log(bad?'결과: Error: '+bad+'건 실패':'결과: 모두 통과');
})();
