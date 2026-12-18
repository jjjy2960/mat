const run=require('./base.js');
run(process.argv[2],30,async({pg,tab})=>{await tab('start');
  await pg.focus('.skip44');const r1=await pg.evaluate(()=>{const b=document.querySelector('.skip44').getBoundingClientRect();return b.top});
  await pg.keyboard.press('Enter');await pg.waitForTimeout(200);
  console.log('visible top on focus',r1,'focus after Enter ->',await pg.evaluate(()=>document.activeElement.id));
  await pg.keyboard.press('Tab');console.log('next Tab ->',await pg.evaluate(()=>{const e=document.activeElement;return e.id||e.textContent.trim().slice(0,20)}));
});
