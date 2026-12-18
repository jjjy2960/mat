// 첫 실행 화면: 모드 기본값(localStorage 없음) 그대로
const L=require('./lib.js');const fs=require('fs');
(async()=>{const res={};
for(const dev of Object.keys(L.DEVS)){
  const {br,pg,errs}=await L.open(dev,{mode:null});
  const m=await pg.evaluate(L.MEASURE,'#t-start');const c=await pg.evaluate(L.CHROME);
  const modals=await pg.$('#modal.on')?await pg.innerText('#modalBox'):null;
  const vis=await pg.evaluate(()=>[...document.querySelectorAll('section.tab')].filter(s=>s.getBoundingClientRect().height>0).map(s=>s.id));
  const txt=await pg.evaluate(()=>document.querySelector('#t-start').innerText.slice(0,1500));
  await pg.screenshot({path:L.SHOTS+`first_${dev}.png`});await pg.screenshot({path:L.SHOTS+`first_${dev}_full.png`,fullPage:true});
  res[dev]={m,c,modals,vis,txt,errs};await br.close();
}
fs.writeFileSync(__dirname+'/first.json',JSON.stringify(res,null,1));console.log(JSON.stringify(res.pc,null,1).slice(0,4000));
})();
