const OUT=require('path').join(__dirname,'out')+'/';require('fs').mkdirSync(OUT+'dl',{recursive:true});
const run=require('./base.js');
// 목록 정리: 부서→보존기간, 보존기간→부서, 생산연도 정렬과 묶음 제목. 목록대장 출력 줄 순서.
run(process.argv[2],200,async({pg,tab,modal,dl})=>{
  await tab('tidy');await pg.waitForTimeout(400);
  const RO=['영구','준영구','30년','10년','5년','3년','1년'];
  const look=()=>pg.evaluate(()=>{const W=document.querySelector('#tdWrap');const g=[...W.querySelectorAll('tr.grph')].map(t=>t.textContent.replace(/\s+/g,' ').trim());
    const r=[...W.querySelectorAll('tbody tr[data-id]')].map(t=>{const c=t.children;return {y2:c[5].textContent.trim(),dept:c[6].textContent.trim(),ret:c[8].textContent.trim()}});return {g,r}});
  for(const v of ['dret','ret','y2']){
    await pg.selectOption('#tdSort',v);await pg.waitForTimeout(400);const {g,r}=await look();
    let bad=0;for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i];const ri=x=>{const k=RO.indexOf(x);return k<0?99:k};
      if(v==='ret'&&ri(a.ret)>ri(b.ret))bad++;
      if(v==='dret'&&a.dept===b.dept&&ri(a.ret)>ri(b.ret))bad++;
      if(v==='dret'&&a.dept&&b.dept&&a.dept.localeCompare(b.dept,'ko')>0)bad++;
      if(v==='y2'&&a.y2&&b.y2&&+a.y2>+b.y2)bad++}
    console.log(v,'묶음',g.length,'예',JSON.stringify(g.slice(0,3)),'줄',r.length,'순서 어긋남',bad,bad?'오류':'')}
  await pg.screenshot({path:OUT+'tidysort_pc.png'});
  await pg.selectOption('#tdSort','ret');await pg.waitForTimeout(300);
  // 다른 탭 갔다 와도 유지
  await tab('input');await tab('tidy');await pg.waitForTimeout(300);console.log('탭 이동 후 정렬',await pg.$eval('#tdSort',s=>s.value));
  await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));
  await pg.selectOption('#outSort','ret');
  globalThis.DLN='outret';const f=await dl(async()=>{await pg.click('#outForm');await pg.waitForTimeout(500);await modal('last');await modal('last')});
  if(f){require('fs').copyFileSync(f,OUT+'out_ret.xlsx');console.log('목록대장',OUT+'out_ret.xlsx')}else console.log('Error: 목록대장 없음');
});
