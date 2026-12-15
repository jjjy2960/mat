const run=require('/home/user/mat/output/shelf44-dev/tests/base.js');
run(process.argv[2],1,async({pg})=>{
  console.log(await pg.evaluate(()=>{const f=(a,b)=>window.__m52(a,'title')===window.__m52(b,'title');
   const t=[['물품구입','물품구매'],['2020년도 물품구입 관계철','2020년도 물품구매 관계철'],['물품반입','물품반출'],['불우이웃돕기','어려운이웃돕기'],['미술교육','음악교육']];
   return t.map(([a,b])=>a+' / '+b+' → '+f(a,b)+'  ['+window.__m52(a,'title')+' | '+window.__m52(b,'title')+']')}));
});
