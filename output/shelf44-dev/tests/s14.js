const OUT=require('path').join(__dirname,'out')+'/';require('fs').mkdirSync(OUT+'dl',{recursive:true});
module.exports = async (pg, st) => {
  const tab=t=>pg.evaluate(t=>document.querySelector('#tabs button[data-t='+t+']').click(),t);
  console.log('in tab?', await pg.evaluate(()=>{const d=document.querySelector('#studio38');return [d?.parentElement?.id, d?.open, document.body.dataset.tab, !!document.querySelector('#t-draw.on')]}));
  console.log('open', await st());
  await pg.selectOption('#select43', '5'); await pg.click('#drawSave38'); await pg.waitForTimeout(100);
  console.log('saved5', await st());
  await tab('input');
  for (const sh of ['01-08','01-04']) { await pg.fill('#inShelf', sh); await pg.press('#inShelf', 'Enter'); await pg.waitForTimeout(80);
  await pg.fill('#fTitle', '새 철'); await pg.fill('#fY1', '2010'); await pg.press('#fTitle', 'Enter'); await pg.waitForTimeout(150); }
  await tab('draw'); await pg.waitForTimeout(300);
  const linked = () => pg.evaluate(()=>[...document.querySelectorAll('#view38 text')].map(t=>t.textContent).filter(t=>/^0\d-0\d$/.test(t)).sort().join(','));
  console.log('back to draw (자동 8단 안 됨?)', await st(), '| tags', await linked());
  await pg.click('#minus43'); await pg.waitForTimeout(100); console.log('minus →4', await st());
  await pg.selectOption('#select43', '3'); await pg.waitForTimeout(100); console.log('select 3', await st());
  await pg.selectOption('#select43', '8'); await pg.waitForTimeout(100); console.log('select 8', await st(), '| tags', await linked());
  await pg.click('#drawSave38'); await pg.waitForTimeout(100);
  await tab('start'); await tab('draw'); await pg.waitForTimeout(300); console.log('reopen saved', await st());
  // 저장 안 한 편집은 탭을 옮겨도 유지
  await pg.click('#minus43'); await pg.waitForTimeout(100); await tab('start'); await tab('draw'); await pg.waitForTimeout(200); console.log('dirty kept', await st());
  await pg.screenshot({path:OUT+'shot14.png'});
};
