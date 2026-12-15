const run=require('./base.js');
run(process.argv[2],120,async({pg,tab,modal,toast,dl,card})=>{
  // 수식처럼 보이는 제목
  await tab('input');for(const t of ['=1+1','=HYPERLINK("http://x","클릭")','+82-10','@SUM(A1)','-3']){await pg.fill('#fTitle',t);await pg.fill('#fY1','2010');await pg.press('#fTitle','Enter');await pg.waitForTimeout(150)}
  await tab('out');await pg.evaluate(()=>document.querySelectorAll('#t-out details').forEach(d=>d.open=true));globalThis.DLN='formula';const p=await dl(async()=>{await card('outWork');await pg.click('#outWork');await pg.waitForTimeout(400);await modal('last')});console.log('formula export',p);
  await tab('tidy');await pg.waitForTimeout(300);
  const cnt=()=>pg.evaluate(()=>[...document.querySelectorAll('#tdFilters button')].map(b=>b.textContent.trim().replace(/\s+/g,'')).join(' '));
  console.log('필터:',await cnt());
  // 일련번호
  await pg.click('#tdBatch summary');await pg.click('#tdSerial');await pg.waitForTimeout(300);
  for(let i=0;i<3;i++){const m=await modal('last');if(m)console.log('일련번호 모달:',m.slice(0,200))}
  const ser=await pg.evaluate(()=>{const a=[...window.__slr.I.values()].filter(x=>!x.del);const s=a.map(x=>x.serial).filter(v=>v!=null);return {n:a.length,withSerial:s.length,uniq:new Set(s).size,min:Math.min(...s),max:Math.max(...s)}});
  console.log('일련번호 결과',JSON.stringify(ser),'알림',(await toast()).slice(0,80));
  // 상자 배정
  await pg.click('#tdBatch summary');await pg.click('#tdBoxPlan');await pg.waitForTimeout(300);
  for(let i=0;i<3;i++){const m=await modal('last');if(m)console.log('상자 모달:',m.slice(0,200))}
  const bx=await pg.evaluate(()=>{const a=[...window.__slr.I.values()].filter(x=>!x.del);return {withBox:a.filter(x=>x.box!=null).length,boxes:new Set(a.map(x=>x.box).filter(v=>v!=null)).size}});
  console.log('상자 결과',JSON.stringify(bx),'알림',(await toast()).slice(0,80));
  console.log('필터 후:',await cnt());
  // 정렬
  for(const v of await pg.$$eval('#tdSort option',o=>o.map(x=>x.value))){const t0=Date.now();await pg.selectOption('#tdSort',v);await pg.waitForTimeout(100);const r=await pg.evaluate(()=>window.__slr.tdRows().slice(0,3).map(x=>x.id+'/'+x.shelf+'/'+(x.serial??'')).join(' '));console.log('정렬',v,r)}
  // 출력 탭 상자 인쇄
  await tab('out');await pg.evaluate(()=>{window.print=()=>{};document.querySelectorAll('#t-out details').forEach(d=>d.open=true)});
  for(const id of ['cvPrint','blPrint']){await card(id);await pg.click('#'+id);await pg.waitForTimeout(300);const m=await modal('last');console.log(id,'인쇄 글자수',await pg.evaluate(()=>document.querySelector('#print')?.innerText.length),'모달',(m||'-').slice(0,80))}
});
