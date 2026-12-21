// v87: [설정 ▾] 메뉴가 [입력] 탭의 고정 저장 줄(numrow, z 22) 밑에 깔려 왼쪽 아래 항목(가 글자 …)이 가려지던 것.
// 메뉴의 모든 항목 네 모서리 근처를 눌렀을 때 그 항목이 맨 위인지 확인 (PC, 탭 S7+ 가로).
const run=require('./base.js');
run(process.argv[2],3,async({pg,tab,S})=>{
  await tab('input');await pg.waitForTimeout(400);
  await pg.click('#more16b');await pg.waitForTimeout(500);
  const r=await S(()=>{const p=document.getElementById('more16p');if(!p||p.hidden)return {err:'메뉴 안 열림'};
    const bad=[];for(const b of p.querySelectorAll('button')){const q=b.getBoundingClientRect();if(!q.width)continue;
      for(const [x,y] of [[q.left+4,q.top+4],[q.left+4,q.bottom-4],[q.right-4,q.top+4],[q.right-4,q.bottom-4],[q.left+14,q.top+q.height/2]]){
        const e=document.elementFromPoint(x,y);if(!e||!(e===b||b.contains(e)))bad.push((b.id||b.textContent.trim())+' @'+Math.round(x)+','+Math.round(y)+' ← '+(e?e.tagName+'#'+e.id:'없음'))}}
    return {bad,n:p.querySelectorAll('button').length}});
  console.log('메뉴 항목',r.n,'가려진 곳',JSON.stringify(r.bad||r.err));
  if(r.err||r.bad.length)throw new Error('v87 설정 메뉴가 다른 화면에 가려짐 '+JSON.stringify(r.bad||r.err));
  // 닫은 뒤에는 머리줄이 입력 화면 위로 올라와 있지 않음(원래 층)
  await pg.keyboard.press('Escape');await pg.click('#t-input h2, #t-input',{position:{x:5,y:5}}).catch(()=>{});await pg.waitForTimeout(300);
  const z=await S(()=>({open:!document.getElementById('more16p').hidden,z:getComputedStyle(document.getElementById('hd')).zIndex}));
  console.log('닫은 뒤',JSON.stringify(z));if(!z.open&&z.z!=='5')throw new Error('v87 메뉴를 닫았는데 머리줄 층이 그대로 '+z.z);
},process.env.DEV);
