const OUT=require('path').join(__dirname,'out')+'/';require('fs').mkdirSync(OUT+'dl',{recursive:true});
module.exports = async (pg, st) => {
  const xy=()=>pg.evaluate(()=>[+document.querySelector('#n380').value,+document.querySelector('#n381').value]);
  const box=i=>pg.evaluate(i=>{const g=document.querySelector('#view38 [data-obj="'+i+'"]');if(!g)return null;g.scrollIntoView({block:'center',inline:'center'});const r=g.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]},i);
  const drag=async(i,dx,dy)=>{const b=await box(i);if(!b)return 'no obj';
    // 3D에서 칸 위가 아닌 랙 윗면/옆면 근처를 잡기 위해 중심점 사용 (칸 위여도 끌기 허용)
    await pg.mouse.move(b[0],b[1]);await pg.mouse.down();for(let k=1;k<=5;k++){await pg.mouse.move(b[0]+dx*k/5,b[1]+dy*k/5);await pg.waitForTimeout(20)}await pg.mouse.up();await pg.waitForTimeout(200);
    const a=await box(i);return {moved:[Math.round(a[0]-b[0]),Math.round(a[1]-b[1])],want:[dx,dy],lookup:!!(await pg.$('#lookup40[open]'))}};
  await pg.evaluate(()=>document.querySelector('#flat38').click());await pg.waitForTimeout(200);
  console.log('flat before',await xy());console.log('flat drag',JSON.stringify(await drag(0,120,60)),'after',await xy());
  await pg.evaluate(()=>document.querySelector('#iso38').click());await pg.waitForTimeout(200);
  for(let a=0;a<4;a++){const b0=await xy();const r=await drag(0,90,40);console.log('iso angle',a,JSON.stringify(r),b0,'→',await xy());
    await pg.evaluate(()=>document.querySelector('#turn38').click());await pg.waitForTimeout(200)}
  // 칸 누르기(끌지 않음)는 조회
  const slot=await pg.evaluate(()=>{const t=document.querySelector('#view38 [data-slot40]');t.scrollIntoView({block:'center'});const r=t.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
  await pg.mouse.click(slot[0],slot[1]);await pg.waitForTimeout(250);console.log('slot click lookup open?',await pg.evaluate(()=>{const d=document.querySelector('#lookup40');return d?(d.open||getComputedStyle(d).display!=='none'):null}));
  await pg.keyboard.press('Escape').catch(()=>{});
  // 버튼/키보드 이동
  const b0=await xy();await pg.evaluate(()=>document.querySelector('[data-n44="1,0"]').click());await pg.waitForTimeout(100);console.log('nudge → 500mm',b0,'→',await xy());
  await pg.selectOption('#step44','100');await pg.evaluate(()=>document.querySelector('[data-n44="0,1"]').click());await pg.waitForTimeout(100);console.log('nudge ↓ 100mm',await xy());
  await pg.focus('#view38');await pg.keyboard.press('Shift+ArrowLeft');await pg.waitForTimeout(100);console.log('Shift+← 1m',await xy());
  // 공간
  console.log('room note',await pg.textContent('#roomnote44'));
  await pg.fill('#rw44','6000');await pg.fill('#rh44','4000');await pg.press('#rh44','Tab');await pg.waitForTimeout(200);console.log('room 6000x4000:',(await pg.textContent('#msg38')).slice(0,90),'|',await pg.textContent('#roomnote44'));
  await pg.click('#fit44');await pg.waitForTimeout(200);console.log('fit:',await pg.inputValue('#rw44'),await pg.inputValue('#rh44'),'|',(await pg.textContent('#msg38')).slice(0,60));
  await pg.fill('#rw44','30000');await pg.press('#rw44','Tab');await pg.fill('#rh44','8000');await pg.press('#rh44','Tab');await pg.waitForTimeout(150);
  await pg.click('#pack44');await pg.waitForTimeout(300);console.log('pack:',await pg.inputValue('#per39'),'|',(await pg.textContent('#msg38')).slice(0,80),'|',await pg.textContent('#roomnote44'));
  await pg.click('#drawSave38');await pg.evaluate(()=>{document.querySelector('#tabs button[data-t=start]').click();document.querySelector('#tabs button[data-t=draw]').click()});await pg.waitForTimeout(300);
  console.log('after reopen room:',await pg.inputValue('#rw44'),await pg.inputValue('#rh44'),'levels',await pg.inputValue('#select43'));
  await pg.evaluate(()=>document.querySelector('#iso38').click());await pg.waitForTimeout(200);
  await pg.locator('#view38').screenshot({path:OUT+'room_iso.png'});
};
