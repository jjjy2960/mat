// v99 구조 분석 2차: 현장 [메뉴] 즐겨찾기에 레일 단추(입력·서가 이동·철 찾기) 겹치지 않음 · [위치] 단추에 서가 번호 겹치지 않음 · 저장 알림 둘째 줄이 한 줄로 잘리지 않음
const run=require('./base.js');const F=process.argv[2];
run(F,1,async({pg,tab,S})=>{
  const bad=[];await S(()=>setLayer45('field'));await pg.waitForTimeout(300);await tab('input');
  await pg.fill('#fTitle','철 하나');await pg.press('#fTitle','Enter');await pg.waitForTimeout(200);
  const r=await S(()=>({t:document.querySelector('#route27').textContent,s:curShelf()}));
  if(r.s&&r.t.includes(r.s))bad.push('[위치] 단추에 서가 번호가 또 나옴: '+r.t);
  await S(()=>toast('현장 모드: 점검·입력에 필요한 것만 보입니다. 되돌릴 수 없는 관리 기능은 숨겼습니다'));await pg.waitForTimeout(200);
  const n=await S(()=>{const e=document.querySelector('.ts .note91');if(!e)return null;const sp=e.parentElement,c=getComputedStyle(e);return {ws:c.whiteSpace,cut:e.scrollWidth>e.clientWidth+1||sp.scrollHeight>sp.clientHeight+1}});
  if(!n)bad.push('둘째 줄 안내가 없음');else if(n.ws==='nowrap'||n.cut)bad.push('저장 알림 둘째 줄이 잘림 ('+n.ws+')');
  await S(()=>document.querySelector('#menu44').click());await pg.waitForTimeout(400);
  const fav=await S(()=>[...document.querySelectorAll('#sheet44 [data-favorite44]')].map(b=>b.textContent.trim()));
  const dup=fav.filter(x=>['입력','서가 이동','철 찾기'].includes(x));if(dup.length)bad.push('현장 메뉴 즐겨찾기에 왼쪽 레일과 같은 단추: '+dup.join(','));
  await pg.screenshot({path:require('path').join(__dirname,'out','v99_menu.png')});
  console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v99');
},'Galaxy Tab S7+ landscape');
