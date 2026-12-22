// v103 (1) 안내대로 따라 하면 어느 방향·탭에서도 모드가 바뀌는지 (2) 저장 단추가 두 모드에서 같은 자리(오른쪽 끝) (3) [내보내기 모음]과 아래 카드 사이 간격
const run=require('./base.js');const F=process.argv[2],DEV=process.env.DEV||'Galaxy Tab S7+ landscape';
run(F,1,async({pg,tab,S})=>{const bad=[],w=t=>pg.waitForTimeout(t||350),v=pg.viewportSize(),phone=/iPhone/.test(DEV);
  for(const rot of [0,1]){await pg.setViewportSize(rot?{width:v.height,height:v.width}:v);await w(500);
   for(const t of ['input','draw']){await tab(t);await w();await S(()=>document.querySelector('#guide76').click());await w();
    const how=await S(()=>document.querySelector('.how76')?.innerText||'');await pg.keyboard.press('Escape');await w();const m0=await S(()=>uiMode()),at=(rot?'돌림':'기본')+' '+t;
    try{if(/\[설정 ▾\] 맨 위/.test(how)){await pg.click('#more16b',{timeout:2000});await w(200);await pg.click('#layerGo45',{timeout:2000})}
     else if(/\[메뉴\] 아래쪽/.test(how)){await pg.click('#menu44',{timeout:2000});await w();await pg.click('#sheet44 [data-btn44=chipMode]',{timeout:2000})}
     else{await S(()=>window.scrollTo(0,0));await pg.click('#layerGo45',{timeout:1500})}}catch(e){bad.push(at+': 안내대로 했는데 모드 단추를 못 누름');continue}
    await w(500);if(await S(()=>uiMode())===m0)bad.push(at+': 모드가 안 바뀜');await S(()=>setLayer45('admin'));await w()}}
  await pg.setViewportSize(v);await w(500);
  if(!phone){const x={};for(const l of ['admin','field']){await S(l=>setLayer45(l),l);await tab('input');await w(500);x[l]=await S(()=>Math.round(innerWidth-document.querySelector('#saveSt').getBoundingClientRect().right))}
   if(x.admin!==x.field||x.field>24)bad.push('저장 단추 오른쪽 여백이 모드마다 다름: 관리 '+x.admin+'px · 현장 '+x.field+'px');
   await pg.screenshot({path:require('path').join(__dirname,'out','v103_field.png')});await S(()=>setLayer45('admin'))}
  await tab('out');await w(500);const g=await S(()=>{const b=document.querySelector('.exp19bar'),n=b.nextElementSibling;let e=n;while(e&&!e.getClientRects().length)e=e.nextElementSibling;return e?Math.round(e.getBoundingClientRect().top-b.getBoundingClientRect().bottom):99});
  if(g<8)bad.push('[내보내기 모음]이 아래 카드에 붙음 '+g+'px');await pg.screenshot({path:require('path').join(__dirname,'out','v103_out.png')});
  console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v103');
},DEV);
