// v119 코드 리뷰: 배치도 그리기 버그 11가지(층 섞임, 되돌리기 뒤 고른 것, 통로, 옆방 문, 사라진 누름, Esc, 초안, 없는 서가). node t_v119b.js <html> [기기]
const run=require('./base.js');
run(process.argv[2],60,async({pg,tab,S,errs})=>{pg.setDefaultTimeout(5000);let bad=0;const w=t=>pg.waitForTimeout(t||130),ok=(n,c,v)=>{if(c)console.log('확인 '+n);else{bad++;console.log('Error: '+n+' '+JSON.stringify(v??'').slice(0,300))}};
 const Q='#room112[open] ',A=async a=>{await S(s=>{const b=document.querySelector(s);if(!b)throw Error('단추 없음 '+s);b.click()},Q+'[data-a="'+a+'"]');await w()},I=(k,v)=>pg.fill(Q+'[data-i="'+k+'"]',String(v)),msg=()=>pg.innerText(Q+'.msg112');
 const addShelf=k=>S(k=>{const x=JSON.parse(JSON.stringify([...__slr.I.values()][0]));x.id='A-'+String(500+__slr.I.size).padStart(4,'0');x.shelf=k;__slr.I.set(x.id,x);markItem(x.id);__slr.M.shelves[k]={id:k,t:Date.now(),order:0,done:0,tf:{}}},k);
 for(let r=2;r<=60;r++)await addShelf(String(Math.ceil(r/10)).padStart(2,'0')+'-'+String((r-1)%10+1).padStart(2,'0'));
 const open=async()=>{await S(()=>document.querySelector('#draw112').click());await w(300)},make=async(n,f,W,H)=>{if(!await pg.$(Q+'[data-a=make]'))await A('new');await I('nw',W);await I('nh',H);await I('nn',n);await I('nf',f);await A('make')};
 const dk=()=>S(()=>{const k=Object.keys(localStorage).find(k=>k.endsWith(':room112'));return k?JSON.parse(localStorage.getItem(k)).d:null});
 const rk=d=>d.objects.filter(o=>o.k==='서가'&&o.x<9000).map(o=>{const L=o.spec?.length||900,D=o.spec?.depth||600;return {t:o.t,x:o.x*500,y:o.y*500,w:o.w===3?L:D,h:o.w===3?D:L}});
 const ins=(p,x,y)=>{let c=false;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(a[1]!==b[1]&&y>=Math.min(a[1],b[1])&&y<Math.max(a[1],b[1])&&x<a[0])c=!c}return c};
 const inn=async n=>{const d=await dk(),r=d.rooms112.find(r=>r.n===n);return rk(d).filter(b=>ins(r.p,b.x+b.w/2,b.y+b.h/2)).length};
 const mid=s=>S(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},Q+s),floor=async t=>{await S(([q,t])=>[...document.querySelectorAll(q+'[data-floor]')].find(b=>b.dataset.floor===t).click(),[Q,t]);await w()};
 const pickRoom=async()=>{await pg.mouse.click(...await mid('[data-name] rect'));await w()},wall=async i=>{const p=await S(([q,i])=>{const r=[...document.querySelectorAll(q+'[data-dim]')].find(g=>g.dataset.dim.endsWith(':'+i)).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},[Q,i]);await pg.mouse.click(...p);await w()};
 const drag=async(a,b)=>{await pg.mouse.move(...a);await pg.mouse.down();for(let i=1;i<=6;i++)await pg.mouse.move(a[0]+(b[0]-a[0])*i/6,a[1]+(b[1]-a[1])*i/6);await pg.mouse.up();await w()};
 await S(()=>setLayer45('admin'));await tab('draw');await w(400);await open();
 // 1 층이 둘: 지하 방을 키워도 1층 서가는 1층에
 await make('가','지하 1층',10000,8000);await make('나','1층',10000,8000);await A('fill');await A('place');const n0=await inn('나');
 await floor('지하 1층');await pickRoom();await wall(1);await I('len',20000);await A('setlen');ok('다른 층 서가가 옮겨 가지 않음',n0>0&&await inn('나')===n0&&await inn('가')===0,[n0,await inn('나'),await inn('가')]);
 // 2 기둥을 방 밖(다른 층 자리)으로 끌면 제자리
 await A('undo');await pickRoom();await A('column');const c=await mid('[data-obj]');await drag(c,[c[0],c[1]+3000]);{const d=await dk(),o=d.objects.find(o=>o.k==='기둥'),r=d.rooms112.find(r=>r.n==='가');ok('기둥은 이 층의 방 안에 남음',ins(r.p,o.x*500+300,o.y*500+300)&&/방 밖/.test(await msg()),[o,await msg()])}
 // 4 되돌리면 고른 것도 그때로
 await pickRoom();for(const z of [500,700,900]){await pickRoom();await A('column');await I('ow',z);await pg.press(Q+'[data-i=ow]','Tab');await w()}
 const cols=async()=>(await dk()).objects.filter(o=>o.k==='기둥').map(o=>Math.round(o.w*500)),clk=async z=>{const i=(await dk()).objects.findIndex(o=>o.k==='기둥'&&Math.round(o.w*500)===z);await pg.mouse.click(...await mid('[data-obj="'+i+'"]'));await w()};
 await clk(500);await A('delobj');await clk(900);await A('undo');const sel=await pg.inputValue(Q+'[data-i=ow]').catch(()=>'');ok('되돌리면 지웠던 기둥이 골라짐',sel==='500',sel);
 await I('ow','');await pg.press(Q+'[data-i=ow]','Tab');await w();ok('기둥 크기 빈칸은 그대로 둠',(await cols()).includes(500)&&!(await cols()).includes(50),await cols());
 // 10 칸을 고치고 바로 단추
 await pickRoom();const k0=(await cols()).length;await I('rn','보존서고');await pg.click(Q+'[data-a=column]');await w(500);ok('이름을 고치고 바로 누른 단추가 들음',(await cols()).length===k0+1&&(await dk()).rooms112.some(r=>r.n==='보존서고'),await cols());
 // 11 이름 40자 방 복제
 await pickRoom();await I('rn','가'.repeat(40));await pg.press(Q+'[data-i=rn]','Tab');await w();const r0=(await dk()).rooms112.length;await A('copyroom');ok('이름 40자 방도 복제',(await dk()).rooms112.length===r0+1,await msg());
 // 9 Esc 여러 번
 await S(()=>{window.__ask61manual=true});for(let i=0;i<5;i++){await pg.keyboard.press('Escape');await w(200)}ok('Esc를 여러 번 눌러도 그리기 창이 열려 있음',await pg.locator('#room112').count()===1&&await S(()=>document.querySelector('#room112').open));
 await S(()=>{document.querySelector('dialog.ask61[open] [data-v="0"]')?.click();window.__ask61manual=false});await w();
 if(!await pg.$('#room112[open]')){console.log('Error: '+(bad)+'건 어긋남(창이 닫혀 멈춤)');return}
 await A('cancel');await w(300);ok('저장하지 않고 닫음',!await pg.locator('#room112').count()&&!await dk());
 // 5 나눠 채워도 통로, 8 옆방 문 앞
 await open();await make('가','1층',20000,12000);for(const n of [3,3]){await A('fill');await I('n',n);await pg.press(Q+'[data-i=n]','Tab');await w();await A('place')}
 const near=a=>{let m=1e9;for(let i=0;i<a.length;i++)for(let j=0;j<i;j++){const p=a[i],q=a[j],dx=Math.max(p.x-q.x-q.w,q.x-p.x-p.w),dy=Math.max(p.y-q.y-q.h,q.y-p.y-p.h);m=Math.min(m,Math.max(dx,dy))}return Math.round(m)};
 {const a=rk(await dk());ok('나눠 채워도 통로 900',a.length===6&&near(a)>=900,[a.length,near(a)])}
 for(let i=0;i<2;i++){await S(q=>document.querySelector(q+'[data-put]').click(),Q);await w()}{const a=rk(await dk());ok('하나씩 놓아도 통로 900',a.length===8&&near(a)>=900,[a.length,near(a)])}
 await A('done');await w(300);
 // 12 [서가·칸]에 없는 서가는 지울 수 있음
 await S(()=>{const d=__slr.M.draw44.d,o=JSON.parse(JSON.stringify(d.objects.find(o=>o.k==='서가'&&o.x<9000)));o.t='없는서가';delete o.cols42;delete o.links40;o.x=30;o.y=20;d.objects.push(o)});await tab('start');await tab('draw');await w(400);await open();
 {const i=await S(()=>{const e=[...document.querySelectorAll('#room112[open] [data-obj]')].find(g=>g.textContent==='없는서가');return e?.dataset.obj});if(i==null)ok('없는 서가 보임',false);else{await pg.mouse.click(...await mid('[data-obj="'+i+'"]'));await w();ok('등록에 없는 서가는 알리고 [지우기]',!!await pg.$(Q+'[data-a=delobj]')&&/없는 서가/.test(await pg.innerText(Q+'aside')),(await pg.innerText(Q+'aside')).slice(0,120))}}
 await A('cancel');await w(300);
 // 3 맞지 않는 초안: 알리고, 취소하면 남김
 await S(()=>{const s=__slr.M.draw44.d,k=[...Array(localStorage.length)].map((_,i)=>localStorage.key(i)).find(k=>{try{return JSON.parse(localStorage.getItem(k))?.rooms112}catch(e){return false}});window.__dk=k+':room112';localStorage.setItem(window.__dk,JSON.stringify({t:Date.now(),d:{rooms112:s.rooms112,objects:[{k:'모르는것',t:'x',x:1,y:1,w:1,h:1}]}}))});
 await open();const t=await S(()=>document.querySelector('#modal.on')?.innerText||'');ok('맞지 않는 초안을 알림',/이어 그릴 수 없습니다/.test(t),t);if(t)await S(()=>document.querySelector('#modal.on .acts button').click());else await A('cancel');await w(300);ok('취소하면 초안이 남음',await S(()=>!!localStorage.getItem(window.__dk)));
 ok('스크립트 오류 없음',!errs.length,errs);console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')},process.argv[3]);
