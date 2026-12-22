// 12-15R8 겹치는 단추 정리: 휴대폰·태블릿 입력 화면에서 빠른 작업 줄 숨김(같은 상태로 다시 불려도 유지),
// 목록 조사에는 한 손 모드 없음, 3D 도면 바로가기 없음, 현장 모드 즐겨찾기에 위 메뉴줄과 같은 단추 없음, 휴대폰 모드 띠 한 줄
const run=require('./base.js');
run(process.argv[2],40,async({pg,tab})=>{
 /* v107: 빠른 작업 줄과 머리줄 [바로가기]를 없앰 → 어느 화면에도 없는지 봄 */const dev=process.env.DEV||'pc';let bad=0;const ok=(c,m)=>{console.log((c?'ok ':'BAD ')+m);if(!c)bad++};
 const q=()=>pg.evaluate(()=>{const h=document.querySelector('#bar32');const vis=e=>e&&e.getClientRects().length>0;
  return {qVis:vis(h),quick:!!document.querySelector('#quick54,.tools13'),qBtns:[...document.querySelectorAll('#main44 [data-p54]')].filter(vis).map(b=>b.dataset.p54),fav:[...document.querySelectorAll('[data-fav32]')].filter(vis).map(b=>b.dataset.fav32),
   nav:vis(document.querySelector('#mobile44')),band:(()=>{const b=document.querySelector('#layer45');return b&&vis(b)?Math.round(b.getBoundingClientRect().height):0})(),screen:document.documentElement.dataset.screen}});
 await tab('hub');await pg.waitForTimeout(300);let a=await q();console.log(dev,'admin hub',JSON.stringify(a));
 ok(!a.qBtns.includes('handQ'),'목록 조사에 한 손 모드 없음');ok(!a.qBtns.includes('draw'),'3D 도면 바로가기 없음');
 if(dev==='pc')ok(!a.qBtns.includes('input')&&!a.qBtns.includes('hub'),'PC 관리 모드: 왼쪽 탭과 같은 단추 없음');
 await pg.evaluate(()=>setLayer45('field'));await pg.waitForTimeout(500);
 for(const t of ['input','hub','input']){await tab(t);await pg.waitForTimeout(300);a=await q();console.log(dev,'field',t,JSON.stringify(a));
  ok(!a.quick,'빠른 작업 줄·[바로가기] 없음('+t+')');
  if(a.nav)ok(!a.fav.some(k=>['input','move','find','check'].includes(k)),'위 메뉴줄과 같은 즐겨찾기 없음');
  if(a.screen==='phone')ok(!a.band&&await pg.evaluate(()=>document.querySelector('#menu44').innerText.trim())==='현장 메뉴','휴대폰: 모드 띠 대신 [현장 메뉴](v109)');}
 // 같은 상태로 다시 그려도 숨김 유지(R8 첫 시도에서 빈 줄로 다시 나타난 문제)
 await pg.evaluate(()=>{window.dispatchEvent(new Event('resize'))});await pg.waitForTimeout(400);a=await q();
 ok(!a.quick,'다시 그려도 빠른 작업 줄 없음');
 console.log(bad?'실패 '+bad:'통과');if(bad)throw new Error('ux8 '+bad);
},process.env.DEV);
