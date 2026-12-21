// v43: 3D 도면 — 태블릿 보기 모드에서 작업 현황(서가 목록·찾기·범례)이 보이고, 서가를 고르면 정면도, 관리번호로 찾으면 칸 강조, 마감 색, 도면이 잘리지 않음
require('./env.js');process.env.VIEW28='1';const base=require('./base.js');
const bad=[];const ok=(c,m)=>{if(!c)bad.push(m)};
base(process.argv[2],200,async({pg,tab,S})=>{
 const W=ms=>pg.waitForTimeout(ms);
 await tab('draw');await W(1200);
 const a=await S(()=>{const m=document.querySelector('.map54'),v=document.querySelector('#view38'),p=v?.parentElement,r=x=>x.getBoundingClientRect();
  return {vis:!!m&&m.offsetParent!==null&&r(m).width>0,chips:document.querySelectorAll('.chip54').length,legend:document.querySelector('.legend54')?.innerText.replace(/\s+/g,''),fit:v&&p?r(v).bottom<=r(p).bottom+1:false}});
 ok(a.vis,'태블릿 보기 모드에서 작업 현황 상자가 안 보임');
 ok(a.chips>1,'서가 칩 없음: '+a.chips);
 ok(/완료/.test(a.legend||'')&&/조사\s?중/.test(a.legend||''),/* v91: 상태 이름 통일(마감→완료, 입력 중→조사 중) */'범례에 완료·조사 중 없음: '+a.legend);
 ok(a.fit,'도면이 작업 영역 밖으로 밀려 잘림');
 // 서가 칩 → 그 서가 정면도
 await pg.click('.chip54:nth-child(2)');await W(500);
 const b=await S(()=>({on:document.querySelector('.chip54.on54')?.dataset.i,second:document.querySelector('.chip54:nth-child(2)')?.dataset.i,front:document.querySelector('#front39')?.getAttribute('aria-pressed')||document.querySelector('#front39')?.className,title:document.querySelector('#view38 svg')?.textContent.includes('정면')}));
 ok(b.on&&b.on===b.second,'칩을 눌러도 서가가 바뀌지 않음: '+JSON.stringify(b));
 ok(b.title,'칩을 누른 뒤 정면도가 아님: '+JSON.stringify(b));
 // 관리번호로 찾기 → 칸 강조와 칸 선택
 const want=await S(()=>{const a=[...__slr.I.values()].find(x=>!x.del&&x.shelf);return {id:a.id,shelf:a.shelf}});
 await pg.fill('.loc54',want.id);await pg.press('.loc54','Enter');await W(700);
 const c=await S(()=>({hi:document.querySelectorAll('#view38 .hi54').length,cell:document.querySelector('.cell54')?.value,msg:document.querySelector('.locmsg54')?.textContent}));
 ok(c.hi===1&&c.cell===want.shelf,'관리번호 찾기: '+JSON.stringify(c)+' 기대 '+want.shelf);
 // 서가의 칸을 모두 마감하면 칩이 '마감'
 await S(()=>{const M=__slr.M;const sel=document.querySelector('.chip54.on54');const ids=[...document.querySelectorAll('.cell54 option')].map(o=>o.value);for(const k of ids){M.shelves[k]=M.shelves[k]||{id:k,t:k,done:0,tf:{}};M.shelves[k].done=1}});
 await pg.click('.chip54.on54');await W(500);
 const d=await S(()=>document.querySelector('.chip54.on54')?.className);
 ok(/st-done/.test(d||''),'모든 칸 마감인데 칩이 마감 아님: '+d);
 if(bad.length)for(const x of bad)console.log('Error: '+x);else console.log('t_v43d 모두 통과');
},'Galaxy Tab S7+ landscape');
