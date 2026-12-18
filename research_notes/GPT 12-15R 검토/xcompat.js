const run=require('/home/user/mat/output/shelf44-dev/tests/base.js');const fs=require('fs');
const [src,dst,mode]=process.argv.slice(2);
run(src==='-'?dst:src,30,async({pg})=>{
  if(mode==='export'){const t=await pg.evaluate(async()=>window.__slr.workText());fs.writeFileSync(dst,t);const w=JSON.parse(t);console.log('exported',w.items.length,Object.keys(w).length,'keys')}
  else{const t=fs.readFileSync(process.env.IN,'utf8');
    await pg.evaluate(t=>{window.__slr.importWork([new File([t],'x.json',{type:'application/json'})])},t);
    for(let i=0;i<25;i++){await pg.waitForTimeout(300);const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b){console.log('modal:',(await pg.$eval('#modalBox',e=>e.innerText.replace(/\s+/g,' ').slice(0,160))));await b.click()}}
    const w=JSON.parse(await pg.evaluate(async()=>window.__slr.workText()));console.log('after import items',w.items.length,'titles ok',w.items.filter(x=>x.title).length)}
});
