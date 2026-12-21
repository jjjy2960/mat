// v95 색 역할 변수 한곳 정리(B1-1): (1) 주 역할 변수는 뿌리에서 테마마다 한 번만 정의 (2) 인쇄할 때도 화면 낮과 같은 값 (3) 밤·고대비로 쓰다가 인쇄해도 종이 글자가 밝은색이 아님
const run=require('./base.js');
const ROLES=['--brand','--ink','--mut','--bg','--line','--warn','--ok','--focus','--accent','--s28'];
run(process.argv[2],8,async({pg,S,tab})=>{let bad=0;const E=m=>{console.log('Error: '+m);bad++};
 const defs=await S(R=>{const n={};const walk=rules=>{for(const r of rules){if(r.cssRules&&!r.selectorText)walk(r.cssRules);else if(r.style){const sel=r.selectorText||'';if(!/^\s*(html|:root)[^\s>+~]*\s*(,\s*(html|:root)[^\s>+~]*\s*)*$/.test(sel))continue;for(const k of R)if(r.style.getPropertyValue(k))n[k]=(n[k]||0)+1}}};for(const s of document.styleSheets){try{walk(s.cssRules)}catch(e){}}return n},ROLES);
 console.log('뿌리 정의 수',JSON.stringify(defs));for(const k of ROLES)if((defs[k]||0)>4)E(k+' 를 뿌리에서 '+defs[k]+'번 정의(한곳 tokens.css에서 테마별 1번 + 인쇄 1번이어야)');
 await S(()=>skin28('day'));const scr=await S(R=>{const s=getComputedStyle(document.documentElement);return R.map(k=>s.getPropertyValue(k).trim().toLowerCase())},ROLES);
 for(const sk of ['day','night','high']){await S(s=>skin28(s),sk);await pg.emulateMedia({media:'print'});
  const pr=await S(R=>{const s=getComputedStyle(document.documentElement);return R.map(k=>s.getPropertyValue(k).trim().toLowerCase())},ROLES);
  ROLES.forEach((k,i)=>{if(pr[i]!==scr[i])E(sk+' 인쇄의 '+k+' '+pr[i]+' ≠ 화면 낮 '+scr[i])});
  await pg.emulateMedia({media:'screen'})}
 await tab('labels');await pg.waitForTimeout(400);await S(()=>{window.print=()=>{};skin28('night');doPrint(lblPages(lblIds().slice(0,4),true))});await pg.waitForTimeout(200);await pg.emulateMedia({media:'print'});
 const lum=await S(()=>{const c=getComputedStyle(document.querySelector('#print .pg')).color.match(/\d+/g).map(Number);return (c[0]*299+c[1]*587+c[2]*114)/1000});
 console.log('밤 인쇄 .pg 글자 밝기',lum);if(lum>128)E('밤으로 쓰다 인쇄하면 종이 글자가 밝은색('+lum+')');
 console.log(bad?'결과: 실패 '+bad:'결과: 모두 통과')});
