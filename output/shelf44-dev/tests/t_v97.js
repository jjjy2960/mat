// v97: 서가 마침 알림은 경고색이 아님(경고 피로) · 서가 줄 진도(절반 전 해낸 양, 절반 뒤 남은 양, 진도 막대)
const run=require('./base.js');const F=process.argv[2];
run(F,1,async({pg,tab,S})=>{
  const bad=[];await S(()=>setLayer45('field'));await pg.waitForTimeout(300);await tab('input');
  for(let i=2;i<=6;i++){await pg.fill('#fTitle','철'+i);await pg.press('#fTitle','Enter');await pg.waitForTimeout(60)}
  await pg.fill('#inShelf','01-02');await pg.press('#inShelf','Enter');await pg.waitForTimeout(500);
  const t=await S(()=>[...document.querySelectorAll('.ts')].map(e=>({w:e.classList.contains('w'),t:e.innerText.replace(/\s+/g,' ')})));
  const m=t.find(x=>/01-01 마침/.test(x.t));if(!m)bad.push('서가 마침 알림 없음 '+JSON.stringify(t));else{if(m.w)bad.push('서가 마침 알림이 경고색: '+m.t);if(!/확인할 철/.test(m.t))bad.push('확인할 철 안내가 빠짐: '+m.t)}
  const L=async(done)=>S(d=>{const M=__slr.M;for(let i=1;i<=10;i++){const id='05-'+String(i).padStart(2,'0');M.shelves[id]={id,t:Date.now(),order:100+i,done:i<=d?Date.now():0,tf:{}}}
    for(const k of Object.keys(M.shelves))if(!k.startsWith('05-'))M.shelves[k].del=Date.now();left36();const e=document.querySelector('#left36');return {t:e.textContent,bg:e.style.background||e.style.backgroundSize,tot:new Set([...Object.values(M.shelves).filter(s=>!s.del).map(s=>s.id),...[...__slr.I.values()].filter(i=>!i.del&&i.shelf).map(i=>i.shelf)]).size}},done);
  /* 01-01은 철이 있어 목록에 남음(전체 = 05-01~10 + 01-01) */
  const a=await L(2),T=a.tot;if(a.t!==`서가 2/${T} 끝`)bad.push('2곳 끝(절반 전)인데 '+a.t);if(!new RegExp(Math.round(200/T)+'%').test(a.bg))bad.push('진도 막대 비율 틀림: '+a.bg);
  const b=await L(7);if(b.t!==`남은 서가 ${T-7}`)bad.push('7곳 끝(절반 뒤)인데 '+b.t);if(!new RegExp(Math.round(700/T)+'%').test(b.bg))bad.push('진도 막대 비율 틀림(7곳)');
  const c=await L(0);if(c.t!==`남은 서가 ${T}`)bad.push('하나도 안 끝냈는데 '+c.t);
  await pg.screenshot({path:require('path').join(__dirname,'out','v97_bar.png')});
  console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v97');
},'Galaxy Tab S7+ landscape');
