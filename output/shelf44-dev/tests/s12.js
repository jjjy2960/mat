module.exports = async (pg, st, open) => {
  const lv=()=>pg.evaluate(()=>({in:document.querySelector('#levels39')?.value,sel:document.querySelector('#select43')?.value,h:document.querySelector('#height39')?.value,slots:document.querySelectorAll('#view38 [data-slot]').length}));
  for(const v of ['front39','iso38']){const b=await pg.$('#'+v);if(b){await pg.tap('#'+v);await pg.waitForTimeout(200)}
   console.log(v,'start',JSON.stringify(await lv()));
   for(const n of ['8','10','3','12']){await pg.tap('#levels39');await pg.fill('#levels39','');await pg.keyboard.type(n,{delay:120});await pg.waitForTimeout(900);
    console.log('  typed',n,'(no blur, 0.9s)',JSON.stringify(await lv()));
    await pg.tap('#height39');await pg.waitForTimeout(200);console.log('  after blur',JSON.stringify(await lv()))}
   await pg.tap('#levels39');await pg.fill('#levels39','7');await pg.keyboard.press('Enter');await pg.waitForTimeout(200);console.log('  7+Enter',JSON.stringify(await lv()));
  }
  console.log('ids',await pg.evaluate(()=>[...document.querySelectorAll('#studio38 nav button,#studio38 .tabs button, #studio38 button')].slice(0,12).map(b=>b.id+':'+b.textContent.trim()).join(' ')));
};
