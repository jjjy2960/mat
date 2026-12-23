// v122: 배치도에 적은 번호로 서가 등록(미리 보기·단 나누기·취소), 벽·옆 서가에 붙기, 칸 미리 보기, 칸 수 직접 적기. node t_v122.js <html> [기기]
process.env.PLAN121='1';const run=require('./base.js'),SHOT=process.env.SHOT;
run(process.argv[2],1,async({pg,tab,S,errs})=>{pg.setDefaultTimeout(4000);const w=t=>pg.waitForTimeout(t||120);let bad=0;const ok=(n,c,v)=>{if(c)console.log('확인 '+n);else{bad++;console.log('Error: '+n+' '+JSON.stringify(v??''))}};
 const D='#edit121 ',A=async a=>{await pg.click(D+'[data-a="'+a+'"]');await w(60)},tool=async t=>{await pg.click(D+'[data-tool="'+t+'"]');await w(40)},shot=async n=>{if(SHOT)await pg.screenshot({path:SHOT+n+'.png'})};
 const items=()=>S(()=>__slr.M.plan121?.d.items||[]),shelves=()=>S(()=>Object.values(__slr.M.shelves).filter(s=>!s.del).map(s=>s.id));
 const scr=(x,y)=>pg.evaluate(([x,y])=>{const v=document.querySelector('#edit121 .stage121>svg'),b=v.getBoundingClientRect(),m=/translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\)/.exec(v.querySelector('g[transform]').getAttribute('transform'));return [b.x+ +m[1]+x*10*m[3],b.y+ +m[2]+y*10*m[3]]},[x,y]);
 const cdp=await pg.context().newCDPSession(pg),TOUCH=await S(()=>navigator.maxTouchPoints>0),T=(type,p)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p[0],y:p[1]}]:[]});
 const down=async(a,b)=>{if(TOUCH){await T('touchStart',a);for(let i=1;i<=6;i++)await T('touchMove',[a[0]+(b[0]-a[0])*i/6,a[1]+(b[1]-a[1])*i/6])}else{await pg.mouse.move(...a);await pg.mouse.down();await pg.mouse.move((a[0]+b[0])/2,(a[1]+b[1])/2);await pg.mouse.move(...b)}await w(60)},up=async()=>{TOUCH?await T('touchEnd'):await pg.mouse.up();await w(60)};
 const drag=async(x0,y0,x1,y1)=>{await down(await scr(x0,y0),await scr(x1,y1));await up()},tap=async(x,y)=>{const a=await scr(x,y);TOUCH?await pg.touchscreen.tap(...a):await pg.mouse.click(...a);await w(60)};
 const num=async(k,n)=>{const I=D+'[data-n='+k+']';if(!await pg.$(I))return false;await pg.fill(I,String(n));await pg.press(I,'Enter');await w(80);return true};
 if(!await S(()=>!!__slr.Plan121?._.fresh)){ok('배치도에서 서가 등록이 있음',false);console.log('Error: 1건 어긋남');return}
 await S(()=>setLayer45('admin'));const s0=await shelves();await tab('draw');await w(200);await pg.click('#plan121 [data-go121=edit]');await w(300);
 // 1) 벽 가까이에서 끝내도 벽에 붙음, 그리는 동안 칸이 보임
 await tool('room');await drag(2,2,38,28);await tool('rack');const s=await S(()=>+/scale\(([-\d.]+)\)/.exec(document.querySelector('#edit121 g[transform]').getAttribute('transform'))[1]*10),off=6/s;
 await down(await scr(2+off,6),await scr(20,28-off));ok('끄는 동안 칸이 미리 보임',await pg.locator(D+'[data-cell]').count()>5&&/칸/.test(await pg.innerText(D+'.msg121')),await pg.innerText(D+'.msg121'));ok('붙는 자리에 파란 줄',await pg.locator(D+'.stage121>svg>path[stroke="#0b57d0"]').count()>=1);await shot('0');await up();
 let r=(await items())[1];ok('왼쪽 벽과 아래 벽에 정확히 붙음',r&&r.x===2&&r.y+r.h===28,r);
 // 2) 칸 수를 숫자로 적음
 ok('칸 수 직접 적기',await num('n',5)&&await num('m',4)&&(r=(await items())[1]).n===5&&r.m===4,r);await num('n',999);ok('너무 큰 수는 60까지',(await items())[1].n===60);await A('undo');await num('n',0);ok('0은 무시',(await items())[1].n===5);
 // 3) 번호 → 등록 안 된 번호 → 미리 보기 → 등록
 await tap(3,7);await pg.fill(D+'[data-no]','A1-1~A1-6');await A('fill');
 await tool('rack');await drag(24,2,34,4);await num('n',3);await tap(24.6,3);await pg.fill(D+'[data-no]','F1');await A('fill');
 await tool('store');await drag(24,10,34,12);await num('n',1);await pg.fill(D+'[data-no]','창고');await A('one');await tool('pick');await A('fit');await tap(-.8,15);
 const side=await pg.innerText(D+'aside');ok('등록 안 된 번호를 알려 줌',/등록 안 된 번호 23개/.test(side),side.slice(0,120));await shot('1');
 await A('reg');await w(150);const dlg=await pg.innerText('#modalBox');ok('미리 보기: 20서가 6단과 단 번호 없는 3개',/138칸/.test(dlg)&&/F1, F2, F3에는 단 번호가 없습니다/.test(dlg)&&/뺀 글자: 창고/.test(dlg),dlg);
 await pg.fill('#regN121','4');await w(60);ok('단 수를 바꾸면 미리 보기도 바뀜',/132칸/.test(await pg.innerText('#regSay121')),await pg.innerText('#regSay121'));await shot('2');
 await pg.click('#modalBox .acts button:has-text("취소")');await w(150);ok('취소하면 그대로',(await shelves()).length===s0.length);
 await A('reg');await w(150);await pg.fill('#regN121','4');await pg.click('#modalBox .acts button.p');await w(250);let L=await shelves();ok('132칸 등록',L.length===s0.length+132&&['A1-1','D5-6','F3-4'].every(k=>L.includes(k))&&!L.includes('창고')&&!L.includes('F1'),L.length);
 ok('서가와 단으로 나뉘어 묶임',await S(()=>{const g=new Map(rackGroups());return g.get('A1')?.length===6&&g.get('F2')?.length===4&&__slr.M.shelves['D5-6'].parts49.join('|')==='D5|-|6'}));
 ok('다시 등록할 것은 없음',!await pg.$(D+'[data-a=reg]'),await pg.innerText(D+'aside'));
 // 4) 취소: 철이 들어간 서가는 남김
 await S(()=>{const M=__slr.M;const x=[...__slr.I.values()][0];x.shelf='A1-1'});await A('unreg');L=await shelves();ok('등록 취소, 철이 있는 서가는 남음',L.length===s0.length+1&&L.includes('A1-1'),L.length);
 // 5) 보기 화면에서 등록, 되돌리기, 칸 하나만
 await A('close');await w(250);ok('보기에도 등록 안내',await pg.isVisible('#plan121 .todo121'));await shot('3');
 await pg.click('#plan121 [data-cell="1:1/0"]');await w(200);ok('등록 안 된 칸을 누르면 그 칸만 등록',/6칸/.test(await pg.innerText('#regSay121')),await pg.innerText('#modalBox'));await pg.click('#modalBox .acts button.p');await w(250);L=await shelves();ok('A2만 등록',L.filter(k=>k.startsWith('A2-')).length===6&&!L.includes('A3-1'));
 await pg.click('#plan121 [data-go121=reg]');await w(150);await pg.click('#modalBox .acts button.p');await w(250);ok('나머지 모두 등록, 안내 사라짐',!await pg.$('#plan121 .todo121')&&(await shelves()).includes('F3-6'));
 await pg.click('#plan121 [data-cell="2:0/0"]');await w(200);ok('등록한 서가를 바로 누를 수 있음',await pg.locator('#modalBox [data-id]').count()===6);await pg.click('#modalBox [data-id="F1-3"]');await w(300);ok('F1-3 입력으로',await S(()=>document.body.dataset.tab==='input'&&__slr.M.cur.shelf==='F1-3'));
 // 6-0) 번호를 적고 다른 칸을 누른 뒤 바로 이름을 적어도 글자가 끊기지 않음 (v121은 가끔 앞 글자만 저장됨)
 await S(()=>go('draw'));await w(150);await pg.click('#plan121 [data-go121=edit]');await w(200);let cut=0;
 for(let i=0;i<8;i++){await tap(24.6,3);await pg.locator(D+'[data-no]').click();await pg.keyboard.press('Control+a');await pg.keyboard.type('F'+(1+i));await tap(33,3);await pg.locator(D+'[data-f=t]').click();await pg.keyboard.press('Control+a');for(const c of ['안','쪽','벽'+i]){await pg.keyboard.insertText(c);await w(9)}await pg.keyboard.press('Enter');await w(80);if((await items())[2].t!=='안쪽벽'+i)cut++}
 ok('이름을 빨리 적어도 끊기지 않음',cut===0,cut+'번 끊김');await A('close');await w(200);
 // 6) 번호 모양과 못 쓰는 번호
 const F=await S(()=>{const f=__slr.Plan121._.fresh,mk=t=>({k:'rack',x:0,y:0,w:4,h:2,s:0,n:1,m:1,ax:'h',gaps:[],rule:null,lab:{'0/0':t},t:''}),R={all:new Map([['B1-1',['B1',1]]]),G:new Map([['B1',['B1-1']]])},one=t=>{const v=f([mk(t)],R);return [[...v.ids.keys()].join(),v.bare.join(),v.bad.join()]};return [one('47-01~47-03'),one('B1-1~B1-3'),one('B1'),one('C1'),one('01-05'),one('복도'),one('A1-6~A1-1'),one('A1~<b>'),f([{...mk('Z1'),s:2}],R).n]});
 ok('번호 풀기',JSON.stringify(F)===JSON.stringify([['47-01,47-02,47-03','',''],['B1-2,B1-3','',''],['','',''],['','C1',''],['01-05','',''],['','','복도'],['','','A1-6~A1-1'],['','','A1~<b>'],0]),F);
 // 7) 글자판이 벽 밖으로 나가지 않음, 방별 보기, 찾은 번호
 const G=await S(()=>{const p=__slr.Plan121._,ro=(x,y,w,h,t)=>({k:'room',x,y,w,h,t}),o={k:'rack',x:2,y:2,w:10,h:6,s:0,n:3,m:2,ax:'h',gaps:[],rule:{t:'A1',c:0,l:0,dc:1,dl:1},lab:{},t:''};return [p.ends(o,[ro(2,2,30,20,'')])[0].x,p.ends(o,[ro(-5,2,30,20,'')])[0].x,p.ends(o,[])[0].x,p.zones([ro(0,0,10,10,'가'),ro(5,5,10,10,''),ro(15,0,10,15,''),ro(17,2,3,3,'창고')]).map(z=>z.t)]});
 ok('글자판은 방 안쪽에',G[0]===12&&G[1]<2&&G[2]<2,G);ok('겹친 방은 한 묶음, 맞댄 방은 따로',JSON.stringify(G[3])==='["가","창고"]',G[3]);
 await S(()=>{__slr.M.plan121.d.items.push({k:'room',x:38,y:2,w:20,h:26,t:'작은 서고'});markMeta();go('draw')});await w(250);ok('방 고르기 단추',await pg.locator('#plan121 [data-zone]').count()===3);const vb=()=>pg.getAttribute('#plan121 .view121 svg','viewBox');const all=await vb();await pg.click('#plan121 [data-zone="1"]');await w(150);ok('옆 방의 서가는 안 보임',await pg.locator('#plan121 [data-cell]').count()===0);ok('그 방만 크게',await vb()!==all&&/^365/.test(await vb()),await vb());await shot('4');
 const over=await pg.evaluate(()=>{const l=document.querySelector('#plan121 .legend121').getBoundingClientRect();return [l.bottom,innerHeight]});ok('상태 설명이 화면 안에',over[0]<=over[1],over);
 ok('스크립트 오류 없음',!errs.length,errs.slice(0,3));console.log(bad?'Error: '+bad+'건 어긋남':'모두 확인')},process.argv[3]);
