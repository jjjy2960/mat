// v121 모눈 배치도: 실제 서고(방 2개+작은 방, 이동식서가 A~N 5련 6단, 캐비닛, 45~47번)를 화면에서 그대로 그려 봄. node t_v121.js <html> [기기]
process.env.PLAN121='1';const run=require('./base.js'),SHOT=process.env.SHOT;
run(process.argv[2],1,async({pg,tab,S,errs,modal})=>{pg.setDefaultTimeout(4000);const w=t=>pg.waitForTimeout(t||120);let bad=0;const ok=(n,c,v)=>{if(c)console.log('확인 '+n);else{bad++;console.log('Error: '+n+' '+JSON.stringify(v??''))}};
 const D='#edit121 ',A=async(a,k)=>{await pg.click(D+'[data-a="'+a+'"]'+(k?'[data-k="'+k+'"]':''));await w(60)},tool=async t=>{await pg.click(D+'[data-tool="'+t+'"]');await w(40)},shot=async n=>{if(SHOT)await pg.screenshot({path:SHOT+n+'.png'})};
 const items=()=>S(()=>__slr.M.plan121?.d.items||[]),msg=()=>pg.innerText(D+'.msg121');
 const scr=(x,y)=>pg.evaluate(([x,y])=>{const v=document.querySelector('#edit121 .stage121>svg'),b=v.getBoundingClientRect(),m=/translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)/.exec(v.querySelector('g[transform]').getAttribute('transform'));return [b.x+ +m[1]+x*10*m[3],b.y+ +m[2]+y*10*m[3]]},[x,y]);
 const cdp=await pg.context().newCDPSession(pg),TOUCH=await S(()=>navigator.maxTouchPoints>0);
 const drag=async(x0,y0,x1,y1)=>{const a=await scr(x0,y0),b=await scr(x1,y1);if(TOUCH){const t=(type,p)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p[0],y:p[1]}]:[]});await t('touchStart',a);for(let i=1;i<=6;i++)await t('touchMove',[a[0]+(b[0]-a[0])*i/6,a[1]+(b[1]-a[1])*i/6]);await t('touchEnd')}else{await pg.mouse.move(...a);await pg.mouse.down();await pg.mouse.move((a[0]+b[0])/2,(a[1]+b[1])/2);await pg.mouse.move(...b);await pg.mouse.up()}await w(60)};
 const tap=async(x,y)=>{const a=await scr(x,y);TOUCH?await pg.touchscreen.tap(...a):await pg.mouse.click(...a);await w(60)};
 const set=async(k,n)=>{for(let i=0;i<40;i++){const v=+await pg.evaluate(k=>document.querySelector('#edit121 [data-k="'+k+'"]').parentElement.querySelector('input,output').value,k);if(v===n)return;await A(v<n?'more':'less',k)}};
 const no=async(t,a='fill')=>{await pg.fill(D+'[data-no]',t);await A(a)};
 if(!await S(()=>!!__slr.Plan121)){ok('모눈 배치도가 있음',false);console.log('Error: '+(bad)+'건 어긋남');return}
 if(await S(()=>document.documentElement.dataset.screen)==='phone'){await S(()=>{__slr.M.plan121={t:5,by:'',d:{v:1,items:[{k:'rack',x:2,y:2,w:8,h:2,s:0,n:1,m:1,ax:'h',gaps:[],rule:null,lab:{'0/0':'01-01'},t:''}]}};markMeta();setLayer45('admin')});await tab('draw');await w(500);ok('휴대폰에는 모눈 배치도가 없음',!await pg.$('#plan121')&&await pg.isVisible('#studio38'));ok('자료는 작업 파일에 그대로',await S(()=>JSON.parse(JSON.stringify(workFile())).plan121.d.items.length)===1);
  await pg.setViewportSize({width:1180,height:760});await w(700);ok('넓은 화면이 되면 다시 보임',await pg.isVisible('#plan121 .view121'));await pg.setViewportSize({width:390,height:760});await w(700);ok('다시 좁아지면 예전 도면',!await pg.$('#plan121')&&await pg.isVisible('#studio38'));ok('스크립트 오류 없음',!errs.length,errs);console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인');return}
 // 1) 번호 규칙
 const st=await S(()=>{const s=__slr.Plan121._.step;return [s('A1-1~A1-6',4,0,5),s('A1-1~A1-6',0,13,5),s('45-01~45-08',2,0,3),s('01',1,1,5),s('01-01',1,1,5),s('A',2,0,5),s('Z1',0,1,5),s('9',1,0,5),s('09',1,0,5),s('서가1',1,1,3),s('가1',0,2,3),s('창고',1,0,3),s('A1',-1,0,5),__slr.Plan121._.norm('A1-1 ~ 6'),__slr.Plan121._.norm('47-01~08')]});
 ok('번호 이어 가기',JSON.stringify(st)===JSON.stringify(['A5-1~A5-6','N1-1~N1-6','47-01~47-08','07','02-02','C','','10','10','서가5','다1','','','A1-1~A1-6','47-01~47-08']),st);
 // 2) 처음 화면
 await S(()=>setLayer45('admin'));await S(()=>{const L=[];for(const f of 'ABCDEFGHIJKLMN')for(let b=1;b<=5;b++)for(let d=1;d<=6;d++)L.push(f+b+'-'+d);for(const n of [45,46,47])for(let d=1;d<=8;d++)L.push(n+'-0'+d);addShelves(L);markMeta()});
 await tab('draw');await w(300);ok('[서가 도면]이 배치도로 시작',await pg.isVisible('#plan121 .none121')&&!await pg.isVisible('#draw44'));await shot('0');
 await pg.click('#plan121 [data-go121=edit]');await w(200);ok('빈 모눈',await pg.isVisible(D+'[data-a=auto]')&&await pg.isVisible(D+'[data-a=start]'));
 // 3) 방 둘, 작은 방 (첫 화면 크기에서 그리고 [전체 보기])
 for(let i=0;i<4;i++)await A('out');
 const room=async(...b)=>{await tool('room');await drag(...b)};const zs=await scr(0,0);ok('축소해도 모눈이 있음',Number.isFinite(zs[0]));
 await room(2,2,27,20);await A('fit');await tool('pick');await tap(10,10);await drag(14.5,20,14.5,32);let I=await items();ok('방을 그리고 아래 손잡이로 늘림',I.length===1&&I[0].x===2&&I[0].y===2&&I[0].w===25&&I[0].h===30,I);
 await A('fit');for(let i=0;i<3;i++)await A('out');await drag(-20,40,-20,16);await tap(-12,34);await room(2,32,40,70);await A('fit');await room(30,63,40,70);I=await items();ok('아래 방과 작은 방',I.length===3&&I[1].w===38&&I[1].h===38&&I[2].x===30&&I[2].y===63,I.slice(1));
 // 4) 이동식서가 A~N: 끌고 → 5칸 14줄 → 첫 줄 뒤 통로 → 오른쪽 끝 칸에 번호
 await tool('rack');await drag(2,37,20,70);await set('n',5);await set('m',14);
 await tap(19,38);const one=await pg.inputValue(D+'[data-no]');await A('aisle');await no('A1-1~A1-6');await A('fit');I=await items();let r=I[3];
 ok('A~N 한 묶음',r.n===5&&r.m===14&&JSON.stringify(r.gaps)==='[1]'&&r.rule.c===-1&&one==='',r);
 const L=await S(()=>{const o=__slr.M.plan121.d.items[3],f=__slr.Plan121._.label;return [f(o,0,0),f(o,4,0),f(o,0,13),f(o,4,13),f(o,2,1)]});ok('A5-1~A5-6 … N1-1~N1-6',JSON.stringify(L)===JSON.stringify(['A5-1~A5-6','A1-1~A1-6','N5-1~N5-6','N1-1~N1-6','B3-1~B3-6']),L);
 ok('네모가 아래 벽에 붙어 있음',r.y+r.h===70&&r.x===2,[r.y,r.h]);
 // 5) 캐비닛과 보관장소: 끌기만 해도 칸이 나뉨
 const store=async(b,n,t)=>{await tool('store');await drag(...b);await set('n',n);if(t){await pg.fill(D+'[data-f=t]',t);await pg.press(D+'[data-f=t]','Enter');await w(60)}};
 await store([2,2,27,4],6,'벽면 캐비닛');await store([25,4,27,32],7,'벽면 캐비닛');await store([2,30,20,32],5);await store([2,32,20,34],7);await store([37,37,40,50],4);
 await tool('rack');await drag(28,61,40,63);await set('n',3);await tap(39,62);await no('45-01~45-08');await tool('rack');await drag(28,63,30,70);await set('n',3);
 await tool('rack');await drag(35,53,40,58);await set('n',1);await set('m',1);await pg.click(D+'[data-s="3"]');await w(60);
 I=await items();ok('세로 띠는 칸이 아래로 나뉨',I[5].ax==='v'&&I[5].n===7&&I[5].t==='벽면 캐비닛',I[5]);
 const C=await S(()=>{const p=__slr.Plan121._,G=new Map();const R=(()=>{const all=new Map(),g=new Map();for(const [k,a] of rackGroups()){g.set(k,a.map(v=>v.s.id));for(const v of a)all.set(v.s.id,[k,+v.cl])}return {G:g,all}})();const c=p.census(__slr.M.plan121.d.items,R);return [c.seen.size,c.left,c.twice.length]});
 ok('444칸이 모두 이어지고 남은 것은 다른 서가 1개',C[0]===444&&JSON.stringify(C[1])==='["01-01"]'&&C[2]===0,C);
 // 6) 문 셋: 벽을 누름
 for(const x of [22.5,29.5,37]){await tool('door');await tap(x,32)}I=await items();const ds=I.filter(o=>o.k==='door');ok('문 3개가 벽에 달림',ds.length===3&&ds.every(d=>d.y===32&&d.v===0),ds);
 await tool('door');await tap(10,50);ok('벽이 아닌 곳은 안내만',(await items()).filter(o=>o.k==='door').length===3&&/벽/.test(await msg()),await msg());await tool('pick');
 // 7) 되돌리기·고치기
 const before=JSON.stringify(await items());await tap(10,39);await A('copy');const cp=(await items()).at(-1);ok('복사하면 번호가 이어짐(N 다음은 없으니 그대로)',cp.k==='rack'&&cp.m===14,cp);await A('undo');ok('되돌리기',JSON.stringify(await items())===before);await A('redo');await A('undo');
 await tap(-1.5,45);await tap(3,31);const nn=(await items()).findIndex(o=>o.k==='rack'&&o.y===30);await no('48-01~48-08');ok('등록 안 된 번호도 적힘',await S(i=>__slr.Plan121._.label(__slr.M.plan121.d.items[i],4,0),nn)==='52-01~52-08');await A('undo');
 await shot('1');
 // 8) 방을 옮기면 안의 것도 함께
 const sum=async()=>{const I=await items();return I.map(o=>o.x+','+o.y).join(' ')};const s0=await sum();await tap(-1.5,45);await tap(14,17);await drag(14,17,17,17);const s1=await sum();I=await items();ok('위쪽 방을 끌면 캐비닛도 함께',I[0].x===5&&I[4].x===5&&I[3].x===2,[I[0].x,I[4].x,I[3].x]);await A('undo');ok('방 옮기기 되돌리기',await sum()===s0,[s0,s1]);
 await A('close');await w(300);
 // 9) 보기: 칸을 누르면 단을 고르고 그 서가로
 ok('보기에 그림',await pg.locator('#plan121 [data-cell]').count()>=70+18&&await pg.isVisible('#plan121 .legend121'));await shot('2');
 await pg.fill('#find121','A3-2');await w(150);ok('번호 찾기',await pg.locator('#plan121 [stroke="#0b57d0"]').count()===1);await pg.fill('#find121','');
 await pg.click('#plan121 [data-cell="3:0/1"]');await w(200);ok('단 6개가 나옴',await pg.locator('#modalBox [data-id]').count()===6);await shot('3');await pg.click('#modalBox [data-id="B5-4"]');await w(400);ok('B5-4로 감',await S(()=>__slr.M.cur.shelf)==='B5-4'&&await S(()=>document.body.dataset.tab)==='input',await S(()=>[document.body.dataset.tab,__slr.M.cur.shelf]));
 // 10) 작업 파일 왕복, 합치기, 나쁜 자료, 읽기 전용
 const R=await S(()=>{const M=__slr.M,a=JSON.parse(JSON.stringify(workFile())),n=a.plan121.d.items.length,keep=M.plan121;const w={sid:M.sid,plan121:{t:keep.t+10,d:{v:1,items:[{k:'text',x:1,y:1,t:'나중'}]}}};__slr.Plan121.merge({sid:M.sid,plan121:{t:keep.t+99,d:{v:1,items:[{k:'rack',x:0,y:0,w:4,h:2,n:999,m:1}]}}});const bad=M.plan121===keep;__slr.Plan121.merge({...w,sid:'x'});const other=M.plan121===keep;__slr.Plan121.merge({...w,plan121:{...w.plan121,t:keep.t-1}});const old=M.plan121===keep;__slr.Plan121.merge(w);const ne=M.plan121.d.items.length===1;M.plan121=keep;return {n,bad,other,old,ne}});
 ok('작업 파일에 담기고 더 늦은 것만 받음',R.n===I.length&&R.bad&&R.other&&R.old&&R.ne,R);
 await S(()=>go('draw'));await w(200);await pg.click('#plan121 [data-pane=rack]');await w(600);ok('정면도·3D로 바꿈',await pg.isVisible('#studio38')&&!await pg.locator('#plan121 .view121').count());await shot('4');await pg.click('#plan121 [data-pane=plan]');await w(200);ok('배치도로 돌아옴',await pg.isVisible('#plan121 .view121')&&!await pg.isVisible('#draw44'));
 // 11) 저절로 그리기: 같은 서고를 한 번에
 await S(()=>{delete __slr.M.plan121;markMeta();renderDraw44()});await w(150);await pg.click('#plan121 [data-go121=auto]');await w(300);I=await items();
 const T=await S(()=>{const p=__slr.Plan121._;return __slr.M.plan121.d.items.filter(o=>o.k==='rack').map(o=>[o.n,o.m,p.label(o,0,0),p.label(o,o.n-1,o.m-1)])});ok('저절로: A~N 한 묶음, 45~47 한 줄',JSON.stringify(T)===JSON.stringify([[5,14,'A1-1~A1-6','N5-1~N5-6'],[1,1,'01-01','01-01'],[3,1,'45-01~45-08','47-01~47-08']]),T);await shot('5');
 // 12) 못 이어 가는 번호, 빈 번호
 await tap(...await S(()=>{const o=__slr.M.plan121.d.items.find(o=>o.n===3);return [o.x+.5,o.y+1]}));await no('');ok('빈 번호는 안내',/번호를 먼저/.test(await msg()),await msg());await no('창고');ok('이어 갈 수 없는 번호는 이 칸에만',/규칙을 찾지 못해/.test(await msg()),await msg());
 // 13) 적고 바로 다른 곳을 눌러도 잃지 않음, 모눈에 눌림 표시가 붙지 않음
 const at=await S(()=>{const o=__slr.M.plan121.d.items.find(o=>o.n===3);return [o.x,o.y,o.w]}),strip=async()=>(await items()).find(o=>o.n===3);
 const real=async sel=>{const b=await pg.locator(D+sel).boundingBox();TOUCH?await pg.touchscreen.tap(b.x+b.width/2,b.y+b.height/2):await pg.mouse.click(b.x+b.width/2,b.y+b.height/2);await w(80)};
 await tap(at[0]+.5,at[1]+1);await pg.locator(D+'[data-no]').click();await pg.keyboard.press('Control+a');await pg.keyboard.type('창고1');await tap(at[0]+at[2]-.5,at[1]+1);ok('번호를 적고 다른 칸을 눌러도 남음',(await strip()).lab['0/0']==='창고1',(await strip()).lab);
 const cnt=(await items()).length;await pg.locator(D+'[data-f=t]').scrollIntoViewIfNeeded();await pg.locator(D+'[data-f=t]').click();await pg.keyboard.type('안쪽');await pg.locator(D+'[data-a=copy]').scrollIntoViewIfNeeded();await real('[data-a=copy]');
 ok('이름을 적고 바로 [복사]를 눌러도 됨',(await items()).length===cnt+1&&(await strip()).t==='안쪽',[(await items()).length,cnt,(await strip()).t]);
 ok('모눈에 눌림 표시 없음',!await pg.locator(D+'.stage121>svg[aria-pressed]').count());
 const P=await S(()=>{const p=__slr.Plan121._,mk=L=>{const G=new Map();for(const k of L)G.set(k,[k+'-1',k+'-2',k+'-3']);return p.auto({G}).filter(o=>o.k==='rack').map(o=>[o.n,o.m,p.label(o,0,0),p.label(o,o.n-1,o.m-1),Object.keys(o.lab).length])};return [mk(['A-01','A-02','B-01','B-02']),mk(['01-1','01-2','02-1','02-2']),mk(['145','146']),mk(['창고','복도']),mk(['A1','A2','A4','B1','B2','B4'])]});
 ok('여러 번호 모양도 자동으로',JSON.stringify(P)===JSON.stringify([[[2,2,'A-01-1~A-01-3','B-02-1~B-02-3',0]],[[2,2,'01-1-1~01-1-3','02-2-1~02-2-3',0]],[[2,1,'145-1~145-3','146-1~146-3',0]],[[2,1,'창고-1~창고-3','복도-1~복도-3',1]],[[3,2,'A1-1~A1-3','B4-1~B4-3',2]]]),P);
 await A('close');ok('스크립트 오류 없음',!errs.length,errs);console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')},process.argv[3]);
