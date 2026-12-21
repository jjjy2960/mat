// v87: PC 현장 모드에서도 [입력]이 왼쪽 세로줄에 있어야 함(전에는 위쪽 띠라 왼쪽 줄에서 사라짐). 관리 모드 왼쪽 탭 줄은 그대로.
const run=require('./base.js');
run(process.argv[2],3,async({pg,S})=>{
  await S(()=>setLayer45('field'));await pg.waitForTimeout(700);
  const r=await S(()=>{const b=document.getElementById('task44');const q=b&&b.getBoundingClientRect();const m=document.getElementById('mobile44').getBoundingClientRect();return {vis:!!q&&q.width>0,left:q&&Math.round(q.left),top:q&&Math.round(q.top),txt:b&&b.innerText.trim(),barW:Math.round(m.width),barH:Math.round(m.height),ih:innerHeight,sw:document.documentElement.scrollWidth,iw:innerWidth}});
  console.log('현장 모드 [입력]',JSON.stringify(r));
  if(!r.vis||r.left>100||r.barW>120||r.barH<r.ih*0.8)throw new Error('v87 현장 모드에서 [입력]이 왼쪽 세로줄에 없음 '+JSON.stringify(r));
  if(r.sw>r.iw+1)throw new Error('v87 현장 모드 가로 넘침 '+r.sw);
  await pg.click('#task44');await pg.waitForTimeout(400);const t=await S(()=>document.body.dataset.tab);console.log('누른 뒤 탭',t);if(t!=='input')throw new Error('v87 [입력]을 눌러도 입력 화면이 아님 '+t);
  await S(()=>setLayer45('admin'));await pg.waitForTimeout(600);
  const a=await S(()=>({rail:document.documentElement.classList.contains('rail15'),tabs:getComputedStyle(document.getElementById('tabs')).display}));console.log('관리 모드',JSON.stringify(a));
  if(a.rail||a.tabs==='none')throw new Error('v87 관리 모드 왼쪽 탭 줄이 바뀜 '+JSON.stringify(a));
});
