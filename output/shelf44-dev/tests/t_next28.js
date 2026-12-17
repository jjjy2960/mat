// v28: [양식·기준표] 아래 [다음: 서가·칸 만들기] 단추가 서가·칸 탭으로 감
const run=require('./base.js');
run(process.argv[2],5,async({pg,tab,errs})=>{
  await tab('codes');await pg.click('#toShelf28');await pg.waitForTimeout(300);
  const t=await pg.evaluate(()=>document.body.dataset.tab);console.log(t==='shelf'?'ok 다음 단추':'Error: 다음 단추 '+t);console.log('errs',JSON.stringify(errs))},'Desktop Chrome');
