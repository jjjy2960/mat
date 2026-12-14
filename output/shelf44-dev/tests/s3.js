const OUT=require('path').join(__dirname,'out')+'/';require('fs').mkdirSync(OUT+'dl',{recursive:true});
module.exports = async (pg, st, open) => {
  await pg.click('#iso38'); await pg.waitForTimeout(150);
  const info = () => pg.evaluate(() => { const s=[...document.querySelectorAll('#view38 [data-slot40]')].map(r=>r.dataset.slot40.split(',').map(Number)); const lv=new Set(s.map(x=>x[3])), fc=new Set(s.map(x=>x[1])); return {slots:s.length, levels:[...lv].sort((a,b)=>a-b).join(''), faces:[...fc].join('')} });
  for (let a=0;a<4;a++){
    for (const v of ['4','9']) { await pg.selectOption('#select43', v); await pg.waitForTimeout(100); console.log('angle',a,'set',v, await st(), JSON.stringify(await info())); }
    await pg.click('#turn38'); await pg.waitForTimeout(100);
  }
  // click a slot in 3D
  const r = await pg.$('#view38 [data-slot40]'); await r.click({force:true}); await pg.waitForTimeout(200);
  console.log('lookup open', !!(await pg.$('#lookup40[open]')));
  await pg.click('#close40'); await pg.waitForTimeout(100);
  await pg.click('#plus43'); await pg.waitForTimeout(100); console.log('after lookup plus', await st(), JSON.stringify(await info()));
  await pg.click('#solo39'); await pg.waitForTimeout(100);
  await pg.click('#minus43'); await pg.waitForTimeout(100); console.log('solo minus', await st(), JSON.stringify(await info()));
  await pg.screenshot({path:OUT+'shot3.png'});
};
