module.exports = async (pg, st) => {
  const xy=()=>pg.evaluate(()=>[+document.querySelector('#n380').value,+document.querySelector('#n381').value]);
  const rel=i=>pg.evaluate(i=>{const sv=document.querySelector('#view38 svg').getBoundingClientRect(),r=document.querySelector('#view38 [data-obj="'+i+'"]').getBoundingClientRect();return [r.x-sv.x+r.width/2,r.y-sv.y+r.height/2]},i);
  const drag=async(i,dx,dy)=>{await pg.evaluate(i=>document.querySelector('#view38 [data-obj="'+i+'"]').scrollIntoView({block:'center',inline:'center'}),i);
    const b=await pg.evaluate(i=>{const r=document.querySelector('#view38 [data-obj="'+i+'"]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},i);
    const r0=await rel(i);let mid;
    await pg.mouse.move(b[0],b[1]);await pg.mouse.down();for(let k=1;k<=6;k++){await pg.mouse.move(b[0]+dx*k/6,b[1]+dy*k/6);await pg.waitForTimeout(15)}
    mid=await rel(i);await pg.mouse.up();await pg.waitForTimeout(200);const r1=await rel(i);
    const f=v=>v.map(Math.round);return 'want '+[dx,dy]+' · during '+f([mid[0]-r0[0],mid[1]-r0[1]])+' · after drop '+f([r1[0]-r0[0],r1[1]-r0[1]])};
  for(const v of ['flat38','iso38']){await pg.evaluate(v=>document.querySelector('#'+v).click(),v);await pg.waitForTimeout(200);
   for(let a=0;a<(v==='iso38'?4:1);a++){const b0=await xy();console.log(v,'angle',a,await drag(1,70,50),'|',b0,'→',await xy());if(v==='iso38'){await pg.evaluate(()=>document.querySelector('#turn38').click());await pg.waitForTimeout(200)}}}
  const slot=await pg.evaluate(()=>{const t=document.querySelector('#view38 [data-slot40]');t.scrollIntoView({block:'center'});const r=t.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
  await pg.mouse.click(slot[0],slot[1]);await pg.waitForTimeout(250);console.log('slot click → lookup',!!(await pg.$('#lookup40')));
};
