// v102 모드 바꾸기 안내가 실제 단추 위치와 맞는지: 처음 모드를 고르는 창과 [사용법] 창. 태블릿·PC는 [설정 ▾] 안, 휴대폰은 [메뉴] 안(v103)
const run=require('./base.js');const F=process.argv[2],DEV=process.env.DEV||'Galaxy Tab S7+ landscape';
run(F,1,async({pg,tab,S})=>{
  const bad=[],w=t=>pg.waitForTimeout(t||500);
  const where=await S(()=>{const b=document.querySelector('#layerGo45');return b?(b.closest('#more16p')?'설정':b.closest('#layer45')?'메뉴':'기타'):'없음'});
  const want=where==='설정'?/\[설정 ▾\] 맨 위/:/메뉴\] 아래쪽의 \[현장 모드로\]/;
  const open=()=>S(()=>[...document.querySelectorAll('.mode76,.how76')].filter(e=>e.getClientRects().length).map(e=>e.innerText).join(' '));
  const shot=n=>pg.screenshot({path:require('path').join(__dirname,'out','v102_'+n+'_'+DEV.replace(/\W+/g,'')+'.png')});
  /* 모드를 아직 안 고른 기기로 다시 여는 상황(진짜 경로): 자료는 그대로, 모드 기록만 없음 */
  await pg.addInitScript(()=>{try{if(!sessionStorage.getItem('t102')){sessionStorage.setItem('t102','1');localStorage.removeItem('slr-mode');sessionStorage.removeItem('slr-keep')}}catch(e){}});
  await pg.waitForTimeout(1200);await pg.reload();
  for(let i=0;i<16&&!(await open());i++)await w(500);
  let t=await open();if(!/오늘 이 기기에서/.test(t))bad.push('모드 고르기 창이 안 열림');else if(!want.test(t))bad.push('모드 고르기 창 안내가 실제 위치('+where+')와 다름');
  await shot('ask');
  await pg.getByRole('button',{name:/관리 모드\)/}).click();await w(700);
  if(await S(()=>localStorage.getItem('slr-mode'))!=='admin')bad.push('창에서 관리 모드가 안 골라짐');
  await S(()=>document.querySelector('#guide76').click());await w();
  t=await open();if(!/작업을 마칠 때/.test(t))bad.push('사용법 창이 안 열림');else if(!want.test(t))bad.push('사용법 창에 모드 바꾸는 곳('+where+') 안내가 없음');
  await shot('guide');
  console.log(where,bad.length?'Error: '+bad.join(' / '):'통과 t_v102');
},DEV);
