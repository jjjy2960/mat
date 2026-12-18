const run=require('/home/user/mat/output/shelf44-dev/tests/base.js');
const P=require('./pairs.json');
run(process.argv[2],1,async({pg})=>{
  const r=await pg.evaluate(P=>{const f=(a,b,fl)=>window.__m52(a,fl)===window.__m52(b,fl);
    const o={};for(const k of ['pos','neg'])o[k]=P[k].map(([a,b])=>[a+'/'+b,f(a,b,'title'),f(a,b,'task'),f('2020년도 '+a+' 관계철','2020년도 '+b+' 관계철','title')]);return o},P);
  for(const k of ['pos','neg']){const m=r[k].filter(x=>x[1]);console.log(k,'기본 사전에서 같은 키(제목):',m.length+'/'+r[k].length,'긴 제목:',r[k].filter(x=>x[3]).length);console.log('  ',m.map(x=>x[0]).join(', '))}
});
