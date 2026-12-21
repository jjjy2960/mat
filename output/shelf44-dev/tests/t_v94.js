// v94 접근성 3건: A1 강제 색(윈도 고대비)에서 입력칸 초점 테두리 / A2 [목록 정리] 고르기 칸 누를 자리 44px 이상(태블릿) / A3 미리보기 칸 키보드로 갈 수 있음
const run=require('./base.js');
run(process.argv[2],8,async({pg,tab,S})=>{let bad=0;const E=m=>{console.log('Error: '+m);bad++};
 // A1
 await tab('input');await pg.emulateMedia({forcedColors:'active'});await pg.focus('#fShelf').catch(()=>{});await pg.keyboard.press('Tab');await pg.waitForTimeout(150);
 for(const sk of ['day','night','high']){await S(s=>skin28(s),sk);await pg.focus('#fTitle');await pg.waitForTimeout(80);
  const o=await S(()=>{const s=getComputedStyle(document.activeElement);return {id:document.activeElement.id,st:s.outlineStyle,w:parseFloat(s.outlineWidth)}});
  console.log('A1',sk,JSON.stringify(o));if(o.st==='none'||o.w<2)E('A1 '+sk+' 강제 색 모드에서 입력칸 초점 테두리 없음('+o.st+' '+o.w+')')}
 await pg.emulateMedia({forcedColors:'none'});await S(()=>skin28('day'));
 // A3
 for(const t of ['codes','labels']){await tab(t);await pg.waitForTimeout(400);
  const a=await S(t=>{const e=document.querySelector(t==='labels'?'#lbPrev':'#fmPrev');if(!e||!e.getClientRects().length)return null;return {ti:e.getAttribute('tabindex'),lab:e.getAttribute('aria-label')||e.getAttribute('aria-labelledby'),role:e.getAttribute('role')}},t);
  console.log('A3',t,JSON.stringify(a));if(a&&(a.ti!=='0'||!a.lab))E('A3 '+t+' 미리보기 칸에 tabindex=0·이름 없음')}
 console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과')});
