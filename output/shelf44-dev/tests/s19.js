module.exports = async (pg, st) => {
  const xy=()=>pg.evaluate(()=>[+document.querySelector('#n380').value,+document.querySelector('#n381').value]);
  const cdp=await pg.context().newCDPSession(pg);
  const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  for(const v of ['iso38','flat38']){await pg.evaluate(v=>document.querySelector('#'+v).click(),v);await pg.waitForTimeout(200);
    const b=await pg.evaluate(()=>{const g=document.querySelector('#view38 [data-obj="0"]');g.scrollIntoView({block:'center',inline:'center'});const r=g.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
    const y0=await pg.evaluate(()=>scrollY),b0=await xy();
    await touch('touchStart',b[0],b[1]);for(let k=1;k<=8;k++){await touch('touchMove',b[0]+10*k,b[1]+5*k);await pg.waitForTimeout(20)}await touch('touchEnd');await pg.waitForTimeout(250);
    console.log(v,'touch drag',b0,'→',await xy(),'page scrolled?',(await pg.evaluate(()=>scrollY))!==y0)}
  // 칸 탭은 조회
  await pg.evaluate(()=>document.querySelector('#iso38').click());await pg.waitForTimeout(200);
  const s=await pg.evaluate(()=>{const t=document.querySelector('#view38 [data-slot40]');t.scrollIntoView({block:'center'});const r=t.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
  await pg.touchscreen.tap(s[0],s[1]);await pg.waitForTimeout(250);console.log('tap slot → lookup',!!(await pg.$('#lookup40')));
};
