// v98 경고 피로 줄이기: 경고색 알림 비율 40% 이하 · 대장 없는 서고에서 새 서가 번호는 보통 알림 · 미리 만든 서가 목록이 있으면 목록 밖 번호는 경고
const run=require('./base.js');const F=process.argv[2];const fs=require('fs');
const src=fs.readFileSync(F,'utf8');const T=(src.match(/\btoast\(/g)||[]).length,W=(src.match(/toast\([^;]*?,\s*'w'/g)||[]).length;
const bad=[];if(W/T>0.40)bad.push(`경고색 알림이 ${W}/${T} (${Math.round(W/T*100)}%)`);
run(F,1,async({pg,tab,S})=>{
  await S(()=>setLayer45('field'));await pg.waitForTimeout(300);await tab('input');
  const shot=async()=>S(()=>[...document.querySelectorAll('.ts')].map(e=>({w:e.classList.contains('w'),t:e.innerText.replace(/\s+/g,' ')})));
  /* 1) 대장 없는 서고: 서가를 미리 만들지 않음 → 새 번호는 보통 알림 */
  await pg.fill('#inShelf','01-02');await pg.press('#inShelf','Enter');await pg.waitForTimeout(400);
  let t=await shot();let m=t.find(x=>/01-02/.test(x.t));if(!m)bad.push('새 서가 알림 없음 '+JSON.stringify(t));else if(m.w)bad.push('대장 없는 서고에서 새 서가 번호가 경고색: '+m.t);
  /* 2) 미리 만든 빈 서가가 있으면 목록 밖 번호는 경고 */
  await S(()=>{const M=__slr.M;for(let i=1;i<=3;i++){const id='07-0'+i;M.shelves[id]={id,t:Date.now(),order:200+i,done:0,tf:{}}}});
  await pg.fill('#inShelf','09-09');await pg.press('#inShelf','Enter');await pg.waitForTimeout(400);
  t=await shot();m=t.find(x=>/09-09/.test(x.t));if(!m)bad.push('목록 밖 번호 알림 없음 '+JSON.stringify(t));else if(!m.w)bad.push('미리 만든 목록이 있는데 목록 밖 번호가 경고가 아님: '+m.t);
  console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v98');
},'Galaxy Tab S7+ landscape');
