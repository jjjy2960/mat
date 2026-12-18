const run=require('./base.js');
run(process.argv[2],500,async({pg,tab,modal,toast,dl,card})=>{
  await tab('out');await pg.waitForTimeout(300);
  await pg.evaluate(()=>{window.print=()=>{};document.querySelectorAll('#t-out details').forEach(d=>d.open=true)});
  for(const id of ['outForm','outTransfer','rpXlsx','exXlsx','outWork','outLedger','soXlsx']){
    await card(id);const b=await pg.$('#'+id); if(!b){console.log(id,'없음');continue}
    const dis=await b.isDisabled(); if(dis){console.log(id,'비활성');continue}
    globalThis.DLN=id;const p=await dl(async()=>{await b.click();await pg.waitForTimeout(400);for(let i=0;i<3;i++){const m=await modal('last');if(m)console.log('  ',id,'모달:',m.slice(0,140))}});
    console.log(id,'→',p?p.split('/').pop():'다운로드 없음','| 알림:',(await toast()).slice(0,80));
  }
  for(const id of ['cvPrint','blPrint','rpPrint']){await card(id);const b=await pg.$('#'+id);if(!b)continue;await pg.evaluate(()=>{const t=document.querySelector('#toast');if(t)t.textContent=''});await b.click();await pg.waitForTimeout(400);const m=await modal('last');console.log(id,'인쇄영역 글자수',await pg.evaluate(()=>document.querySelector('#print')?.innerText.length),'모달:',(m||'-').slice(0,100),'알림:',(await toast()).slice(0,60))}
});
