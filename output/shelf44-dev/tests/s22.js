const OUT44=require('path').join(__dirname,'out')+'/';
module.exports = async (pg, st) => {
  const labels=()=>pg.evaluate(()=>[...document.querySelectorAll('#view38 text')].map(t=>t.textContent).filter(t=>/^[0-9A-Z][\w]*-\w+$/.test(t)).join(' '));
  const clickLabel=async txt=>{const p=await pg.evaluate(txt=>{const t=[...document.querySelectorAll('#view38 text')].find(t=>t.textContent===txt);if(!t)return null;t.scrollIntoView({block:'center'});const r=t.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},txt);if(!p)return false;await pg.mouse.click(p[0],p[1]);await pg.waitForTimeout(200);return !!(await pg.$('#lookup40'))};
  const clickSlot=async(face,bay,lvl)=>{await pg.evaluate(([f,b,l])=>{const t=document.querySelector('#view38 [data-slot40$=",'+f+','+b+','+l+'"]');t.scrollIntoView({block:'center'});t.dispatchEvent(new MouseEvent('click',{bubbles:true}))},[face,bay,lvl]);await pg.waitForTimeout(200)};
  const msg=()=>pg.textContent('#msg38');const hint=()=>pg.textContent('#hint44');
  await pg.evaluate(()=>document.querySelector('#front39').click());await pg.waitForTimeout(200);
  console.log('처음',await labels());
  console.log('01-03 칸 누르기 → 창',await clickLabel('01-03'),'| 안내',(await pg.textContent('#lookup40 .relabel44 small')));
  await pg.fill('#code44','01-01');await pg.click('#set44');await pg.waitForTimeout(150);console.log('01-01과 맞바꾸기:',(await msg()).slice(0,90),'\n   ',await labels());
  console.log('slots',await pg.evaluate(()=>[...document.querySelectorAll('#view38 [data-slot40]')].slice(0,6).map(e=>e.dataset.slot40).join(' ')));
  // 빈 칸에 새 번호
  await clickSlot(1,3,1);console.log('빈 칸 창',!!(await pg.$('#lookup40')),await pg.inputValue('#code44'));
  await pg.fill('#code44','<b>');await pg.click('#set44');console.log('잘못된 번호:',await hint());
  await pg.fill('#code44','11-01');await pg.click('#set44');console.log('다른 랙 번호:',await hint());
  await pg.fill('#code44','Z-77');await pg.press('#code44','Enter');await pg.waitForTimeout(150);console.log('새 번호 Z-77:',(await msg()).slice(0,50),'|',await labels());
  // 번호 없음
  await clickLabel('02-01');await pg.click('#none44');await pg.waitForTimeout(150);console.log('02-01 번호 없음:',await labels());
  await pg.click('#drawSave38');await pg.waitForTimeout(100);console.log('저장:',await msg());
  await pg.evaluate(()=>{document.querySelector('#tabs button[data-t=start]').click();document.querySelector('#tabs button[data-t=draw]').click()});await pg.waitForTimeout(300);
  await pg.evaluate(()=>document.querySelector('#front39').click());await pg.waitForTimeout(200);console.log('다시 열기:',await labels(),'|',(await msg()).slice(0,40));
  await pg.evaluate(()=>document.querySelector('#iso38').click());await pg.waitForTimeout(200);console.log('3D 라벨:',await labels());
  await pg.evaluate(()=>document.querySelector('#front39').click());await pg.waitForTimeout(200);
  await clickLabel('01-01');console.log('지정 표시:',await pg.textContent('#lookup40 .relabel44 small'));await pg.click('#def44');await pg.waitForTimeout(150);console.log('기본 번호로:',await labels());
  await pg.click('#undo38');await pg.waitForTimeout(150);console.log('실행 취소:',await labels());
  // 단수 바꿔도 지정 유지
  await pg.selectOption('#select43','7');await pg.waitForTimeout(150);console.log('7단으로:',await labels());
  await pg.click('#drawSave38');await pg.waitForTimeout(100);console.log('저장2:',await msg());
  await pg.locator('#view38').screenshot({path:OUT44+'relabel.png'});
};
