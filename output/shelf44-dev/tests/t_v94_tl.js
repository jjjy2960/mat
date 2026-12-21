// v94 A2: 태블릿 [목록 정리] 고르기 칸(줄·맨 위 전부 선택)이 44px 이상이고 칸 가장자리를 눌러도 바뀜
const run=require('./base.js');
run(process.argv[2],8,async({pg,tab,S})=>{let bad=0;const E=m=>{console.log('Error: '+m);bad++};
 await tab('tidy');await pg.waitForTimeout(600);
 const box=async sel=>{const e=await pg.$(sel);return e&&await e.boundingBox()};
 const td=await box('#tdWrap tbody tr[data-id] td.ck32'),th=await box('#tdWrap thead th:has(#tdAll)');
 console.log('칸',JSON.stringify(td),JSON.stringify(th));
 if(!td||td.height<44||td.width<44)E('A2 줄 고르기 칸이 44px 미만');if(!th||th.height<44||th.width<44)E('A2 전부 선택 칸이 44px 미만');
 if(td){const c0=await S(()=>document.querySelector('#tdWrap tbody tr[data-id] td.ck32 input').checked);await pg.touchscreen.tap(td.x+4,td.y+td.height-4);await pg.waitForTimeout(200);const c1=await S(()=>document.querySelector('#tdWrap tbody tr[data-id] td.ck32 input').checked);console.log('줄 가장자리',c0,c1);if(c0===c1)E('A2 줄 고르기 칸 가장자리를 눌러도 안 바뀜')}
 if(th){await pg.waitForTimeout(500);const thb=await box('#tdWrap thead th:has(#tdAll)');/* 줄을 고르면 위에 일괄 작업 줄이 생겨 표가 밀림 → 누르기 직전에 다시 잼 */const a0=await S(()=>document.querySelector('#tdAll').checked);await pg.touchscreen.tap(thb.x+4,thb.y+thb.height/2);await pg.waitForTimeout(200);const a1=await S(()=>document.querySelector('#tdAll').checked);console.log('전부 가장자리',a0,a1);if(a0===a1)E('A2 전부 선택 칸 가장자리를 눌러도 안 바뀜')}
 if(th){await pg.waitForTimeout(500);const th2=await box('#tdWrap thead th:has(#tdAll)');await pg.touchscreen.tap(th2.x+4,th2.y+th2.height/2);await pg.waitForTimeout(200);const r=await S(()=>({all:document.querySelector('#tdAll').checked,n:document.querySelectorAll('#tdWrap [data-c]:checked').length}));console.log('두 번째 누름',JSON.stringify(r));if(r.all||r.n)E('A2 [전부 선택]을 다시 눌러도 전부 풀리지 않음(맨 위 '+r.all+', 골라진 줄 '+r.n+')')}
 console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과')},'Galaxy Tab S7+ landscape');
