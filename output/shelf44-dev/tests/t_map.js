const run=require('./base.js');
run(process.argv[2],800,async({pg,tab})=>{await tab('start');await pg.waitForTimeout(400);
 const c=()=>pg.evaluate(()=>({cells:[...document.querySelectorAll('#stMap .cell')].filter(e=>e.offsetParent).length,bar:!!document.querySelector('.mapq44'),note:document.querySelector('.mapq44 .xs')?.textContent}));
 console.log(await pg.evaluate(()=>[...document.querySelectorAll('#stMap .cell')].slice(0,8).map(e=>e.dataset.go+'/'+e.closest('tr').querySelector('th').textContent).join(' ')));console.log('처음',JSON.stringify(await c()));
 await pg.fill('.mapq44 input[type=search]','03');await pg.waitForTimeout(150);console.log('03',JSON.stringify(await c()));
 await pg.fill('.mapq44 input[type=search]','03-02');await pg.waitForTimeout(150);console.log('03-02',JSON.stringify(await c()));
 await tab('input');await tab('start');await pg.waitForTimeout(300);console.log('탭 다녀온 뒤',JSON.stringify(await c()),await pg.inputValue('.mapq44 input[type=search]'));
 await pg.fill('.mapq44 input[type=search]','');await pg.check('.mapq44 input[type=checkbox]');await pg.waitForTimeout(150);console.log('안 끝난 칸만',JSON.stringify(await c()));
});
