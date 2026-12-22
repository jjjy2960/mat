// 12-15R11 태블릿: 세로는 철 입력/등록 목록/서가·설정 전환과 아래 고정 저장, 가로는 두 칸 + 번호·저장 줄 고정, 돌리면 바뀜
const run=require('./base.js');
run(process.argv[2],30,async({pg,tab})=>{let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'NG ')+m);if(!c)bad++};const w=t=>pg.waitForTimeout(t||300);
 const st=()=>pg.evaluate(()=>{const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect(),cs=getComputedStyle(e);return {t:b.top,b:b.bottom,h:b.height,w:b.width,d:cs.display,p:cs.position}};
   return {pane32:document.body.classList.contains('pane32'),pane:document.querySelector('#t-input').dataset.pane,sw:r('#switch50'),list:r('#t-input .list'),form:r('#form'),save:r('#fSave'),num:r('#form .numrow'),title:r('#fTitle'),vh:innerHeight,vw:innerWidth}});
 await pg.evaluate(()=>setLayer45('field'));await w();await tab('input');await pg.fill('#inShelf','07-01');await pg.press('#inShelf','Enter');await w();
 // 세로
 let s=await st();console.log(JSON.stringify(s));
 ok(s.pane32&&s.sw.d!=='none'&&s.list.d==='none','세로: 전환 줄 보이고 목록은 숨김');
 ok(s.form.w>s.vw*0.85,'세로: 입력 칸이 화면 폭을 씀 ('+Math.round(s.form.w)+'/'+s.vw+')');
 ok(s.save.p==='fixed'&&s.save.b<=s.vh&&s.save.t>s.vh*0.8,'세로: 저장 단추가 아래에 고정');
 await pg.fill('#fTitle','2015 회의록');await pg.fill('#fRet','10');await pg.press('#fTitle','Enter');await w();
 ok((await pg.evaluate(()=>[...window.__slr.I.values()].filter(x=>x.title==='2015 회의록').length))===1,'세로: Enter로 저장');
 await pg.click('#fSave').catch(()=>{});await w();
 await pg.click('#switch50 [data-pane50=list]');await w();s=await st();ok(s.pane==='list'&&s.list.d!=='none'&&s.form.d==='none','세로: 등록 목록으로 전환');
 await pg.click('#switch50 [data-pane50=write]');await w();
 // 가로로 돌림
 await pg.setViewportSize({width:s.vh,height:s.vw});await w(600);s=await st();console.log(JSON.stringify(s));
 ok(!s.pane32&&s.sw.d==='none'&&s.list.d!=='none'&&s.pane==='write','가로: 두 칸(입력+목록), 전환 줄 없음');
 ok(s.form.d!=='none'&&s.list.t<s.form.b&&s.list.w>200,'가로: 목록이 입력 옆');
 await pg.evaluate(()=>document.querySelector('#fRet').scrollIntoView({block:'end'}));await w();s=await st();
 ok(s.num.t>=0&&s.num.b<s.vh*0.45&&s.save.t>=0,'가로: 아래로 내려도 번호·저장 줄이 위에 보임');
 await pg.evaluate(()=>scrollTo(0,document.body.scrollHeight));await pg.focus('#fTitle');await pg.evaluate(()=>document.querySelector('#fTitle').scrollIntoView({block:'start'}));await w();s=await st();
 ok(s.title.t>=s.num.b-2,'가로: 제목 칸이 번호 줄에 가려지지 않음 ('+Math.round(s.title.t)+' ≥ '+Math.round(s.num.b)+')');
 // 12-15R12 겹치는 줄과 터치 크기 (가로)
 const vis=sel=>pg.evaluate(sel=>{const e=document.querySelector(sel);return !!e&&!e.hidden&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>0},sel);
 ok(!(await vis('#bar32'))&&!(await vis('#hd #gsBtn')),'현장 모드: 즐겨찾기 줄·머리줄 찾기 숨김(메뉴줄에 있음)');
 await pg.evaluate(()=>scrollTo(0,0));await w();
 // v12: 모드 띠는 머리줄 안, 집중 입력 단추 줄은 입력 칸과 겹치지 않음(가로 레일이면 오른쪽 칸 위)
 const row=await pg.evaluate(()=>{const ly=document.querySelector('#layer45'),u=document.querySelector('#uxBar').getBoundingClientRect(),f=document.querySelector('#form').getBoundingClientRect();
  const ov=!(u.right<=f.left+1||u.left>=f.right-1||u.bottom<=f.top+1||u.top>=f.bottom-1);return {inHd:!!ly.closest('#hd'),ov,rail:document.documentElement.classList.contains('rail15'),u:[u.left,u.top].map(Math.round),f:[f.left,f.right,f.top].map(Math.round)}});
 ok(row.inHd&&!row.ov,'가로 입력: 모드 칩은 머리줄 안, 집중 입력 단추 줄은 입력 칸과 겹치지 않음 '+JSON.stringify(row));
 const sv=await pg.evaluate(()=>document.querySelector('#saveSt button').getBoundingClientRect().height);ok(sv>=44,'작업 파일 저장 단추 높이 '+sv);
 await tab('move');await w(400);ok(!(await vis('#home92')),'이동 탭: 두 칸 전환 없음');
 await tab('start');await w(400);ok(await vis('#home92')&&!(await vis('#quick54')),'시작 탭: 두 칸 전환 있음, 빠른 작업 줄 없음(v107)');
 await pg.evaluate(()=>setLayer45('admin'));await w();await tab('tidy');await w(500);
 const favs=await pg.$$eval('#bar32 [data-fav32]',a=>a.map(x=>x.dataset.fav32));ok(!favs.some(k=>['input','move','find','check','hub'].includes(k)),'관리 모드: 위 탭과 겹치는 즐겨찾기 없음 '+favs);
 const dens=await pg.evaluate(()=>[...document.querySelectorAll('#t-tidy .dens button')].filter(b=>b.offsetParent).map(b=>b.getBoundingClientRect().height));ok(dens.length&&dens.every(h=>h>=44),'줄 높이 단추 44px 이상 '+dens);
 await pg.evaluate(()=>setLayer45('field'));await tab('input');await w(400);
 // 다시 세로
 await pg.setViewportSize({width:s.vh,height:s.vw});await w(600);s=await st();ok(s.pane32&&s.pane==='write'&&s.list.d==='none','다시 세로: 전환 방식으로 돌아옴');
 console.log(bad?'실패 '+bad:'통과');if(bad)throw new Error('tablet '+bad);
},process.env.DEV||'Galaxy Tab S4');
