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
 // 다시 세로
 await pg.setViewportSize({width:s.vh,height:s.vw});await w(600);s=await st();ok(s.pane32&&s.pane==='write'&&s.list.d==='none','다시 세로: 전환 방식으로 돌아옴');
 console.log(bad?'실패 '+bad:'통과');if(bad)throw new Error('tablet '+bad);
},process.env.DEV||'Galaxy Tab S4');
