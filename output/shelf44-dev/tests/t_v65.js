// v65: 서가·칸 — 처음 만드는 서가가 합칠 때 다른 기기의 완료·실물 수를 지우던 문제, 앞·뒤 두 면 서가 배정(01~03), 붙여넣기 정리(전각·CR·탭),
//      전각 숫자 범위, 읽기 전용 막이 / 출력 — 담을 철·줄 순서·안내 글을 목록대장·이관목록 공통 칸으로
const __ENV=require('./env.js');const run=require('./base.js');
const bad=[];const ok=(c,m)=>{console.log(c?'ok '+m:'Error: '+m);if(!c)bad.push(m)};
run(process.argv[2],14,async({pg,tab})=>{
 const w=(n=400)=>pg.waitForTimeout(n);const S=(f,a)=>pg.evaluate(f,a);
 await S(()=>setLayer45('admin'));
 // 1) 이 기기에서 처음 만든 서가(빈 값)와 다른 기기의 같은 서가(완료·실물 42철)를 합치면 다른 기기 값이 남아야 함
 const m1=await S(()=>{const c=shNew('Z9-01',2000,0);const s={id:'Z9-01',t:1000,order:0,done:1,expected:42,sign:'박',tf:{parts49:0,exception:0,expected:1000,sign:1000,done:1000,by:0,asg:0,del:900,order:900}};
  const n=shMerge(c,s)||c;return {done:n.done,exp:n.expected,sign:n.sign}});
 ok(m1.done===1&&m1.exp===42&&m1.sign==='박','처음 만든 서가와 합칠 때 다른 기기의 완료·실물 수·승인 유지 → '+JSON.stringify(m1));
 // 지웠다 다시 만든 서가는 옛 값이 되살아나지 않아야 함(기존 동작 유지)
 const m2=await S(()=>{const c=shNew('Z9-02',2000,0,{del:1});const s={id:'Z9-02',t:1000,done:1,expected:42,tf:{expected:1000,done:1000,del:1000,order:1000}};const n=shMerge(c,s)||c;return {done:n.done,exp:n.expected??null}});
 ok(m2.done===0&&m2.exp===null,'지웠다 다시 만든 서가는 옛 값이 되살아나지 않음 → '+JSON.stringify(m2));
 // 2) 앞·뒤 두 면 서가 배정: 01~02 → 01A·01B·02A·02B
 await S(()=>{const R=rkState();R.rows=[{a:'91',b:'92',face:2,n:2}];R.fmt={pa:2,sep:'-',pc:2,faces:'A,B'};const g=rkGen();addShelves(g.out,g.parts)});
 const sel=await S(()=>{const G=rackSel('91~92');return G?G.map(g=>g[0]):null});
 ok(sel&&['91A','91B','92A','92B'].every(k=>sel.includes(k)),'두 면 서가 91~92 배정 → '+JSON.stringify(sel));
 const one=await S(()=>{const G=rackSel('91');return G?G.map(g=>g[0]):null});ok(one&&one.length===2,'두 면 서가 91 하나 → '+JSON.stringify(one));
 // 3) 전각 숫자 범위·칸 수
 const fw=await S(()=>{const R=rkState();const keep=R.rows;R.rows=[{a:'８１',b:'８２',face:1,n:'３'}];const n=rkGen().out.length;R.rows=keep;return n});
 ok(fw===6,'전각 숫자 81~82 × 3칸 → '+fw+'칸');
 // 4) 붙여넣기: 전각 하이픈·CR 줄바꿈·폭 없는 공백·엑셀 두 열
 await tab('shelf');await w(400);
 await S(()=>{document.querySelector('#shPaste').value='Q8－01\rQ8-02\u200b\nQ8-03\t메모\n';document.querySelector('#shPasteGo').click()});await w(400);
 const pz=await S(()=>['Q8-01','Q8-02','Q8-03'].map(k=>!!__slr.M.shelves[k]&&!__slr.M.shelves[k].del));
 ok(pz.every(Boolean),'붙여넣기 정리(전각 하이픈·CR·폭 없는 공백·탭) → '+JSON.stringify(pz));
 // 6) 출력: 이관목록 카드에서도 담을 철·줄 순서·안내 글이 보임
 await tab('out');await S(()=>{const b=document.querySelector('[data-k48="tf"]');b&&b.click()});await w(400);
 const vis=await S(()=>{const v=e=>!!e&&!!(e.offsetWidth||e.offsetHeight||e.getClientRects().length);return {scope:[...document.querySelectorAll('input[name=outScope]')].filter(v).length>=2,sort:v(document.getElementById('outSort')),msg:v(document.getElementById('outMsg'))}});
 ok(vis.scope&&vis.sort&&vis.msg,'이관목록 카드에서 담을 철·줄 순서·안내 글이 보임 → '+JSON.stringify(vis));
 // 5) 읽기 전용이면 서가를 바꾸지 않음
 /* 앱의 READONLY는 시험 쪽에서 바꿀 수 없어(모듈 안 이름), 실제로 읽기 전용이 되는 '경량 조회'로 다시 엶 */
 await w(1500);await S(()=>sessionStorage.setItem('lite29','1'));await pg.reload();await w(2500);
 const ro=await S(()=>{const b=document.querySelector('#shPasteGo'),t=document.querySelector('#shPaste');if(!b||!t)return 'no-ui';t.value='Q8-09';b.click();return !(__slr.M&&__slr.M.shelves['Q8-09'])});
 console.log('경량 조회 표시',await S(()=>document.querySelector('#saveSt')?.textContent));
 ok(ro===true,'읽기 전용일 때 붙여넣기로 서가가 생기지 않음');
 if(bad.length)throw Error(bad.length+'건 실패');
});
