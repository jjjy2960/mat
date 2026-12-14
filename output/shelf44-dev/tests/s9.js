const OUT=require('path').join(__dirname,'out')+'/';require('fs').mkdirSync(OUT+'dl',{recursive:true});
module.exports = async (pg, st, open) => {
  const d=process.env.DEV.replace(/\W/g,'');
  console.log('screen', await pg.evaluate(()=>document.documentElement.dataset.screen), 'dlg', await pg.$eval('#studio38', e=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height), innerWidth]}));
  await pg.tap('#iso38'); await pg.waitForTimeout(150);
  await pg.tap('#plus43'); await pg.waitForTimeout(150); console.log('tap plus', await st());
  await pg.tap('#minus43'); await pg.waitForTimeout(150); console.log('tap minus', await st());
  await pg.selectOption('#select43','8'); await pg.waitForTimeout(150); console.log('select 8', await st());
  // tap rack top in 3D
  const box = await pg.$eval('#view38 [data-obj="1"] polygon:last-of-type', e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}).catch(()=>null);
  if(box){await pg.touchscreen.tap(box[0],box[1]); await pg.waitForTimeout(200); console.log('tap rack2', await st(), 'lookup', !!(await pg.$('#lookup40[open]')));}
  const ov = await pg.evaluate(()=>[...document.querySelectorAll('#studio38 button,#studio38 select')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1)}).map(e=>e.id||e.textContent.trim()).slice(0,10));
  console.log('overflow controls', ov);
  await pg.evaluate(()=>document.querySelector('#bar43').scrollIntoView());
  await pg.screenshot({path:OUT+'dev_'+d+'.png'});
};
