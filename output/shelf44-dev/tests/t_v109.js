// v109 휴대폰 위쪽 안내 줄이기 · 대장 점검 고른 보기 색(낮·밤·고대비)
const run=require('./base.js'),path=require('path');const DEV=process.env.DEV||undefined;
run(process.argv[2],20,async({pg,tab,S})=>{const bad=[],need=(c,m)=>{if(!c)bad.push(m)},w=t=>pg.waitForTimeout(t||400);
 await tab('check');await w();const [fc]=await Promise.all([pg.waitForEvent('filechooser',{timeout:6000}),pg.click('#ckLoad')]);await fc.setFiles(path.join(__dirname,'..','..','manual','ledger.xlsx'));for(let i=0;i<12;i++){await w(300);const b=await pg.$('#modal.on #modalBox .acts button:last-child');if(b)await b.click()}
 const scr=await S(()=>document.documentElement.dataset.screen);
 if(scr==='phone'){await S(()=>{__slr.M.dirty=(__slr.M.dirtyAtExport||0)+603;__slr.M.lastExport=0});
  for(const m of ['admin','field'])for(const t of ['start','check','input','move']){await S(m=>setLayer45(m),m);await tab(t);await S(()=>{renderBanner();scrollTo(0,0);document.querySelector('#toast').innerHTML=''});await w();
   const r=await S(()=>{const y=[document.querySelector('#home92'),document.querySelector('.tab.on')].filter(e=>e&&e.getClientRects().length).map(e=>e.getBoundingClientRect().top+scrollY),b=document.querySelector('#menu44');return {top:Math.round(Math.min(...y)),h:innerHeight,menu:b.innerText.trim(),cut:b.scrollWidth>b.clientWidth+1,band:!!document.querySelector('#layer45').getClientRects().length,save:[...document.querySelectorAll('#banner [data-a=save],#stTodo [data-k=save]')].filter(e=>e.getClientRects().length).length,over:document.documentElement.scrollWidth>innerWidth+1}});
   console.log(m,t,JSON.stringify(r));need(r.top<=r.h*.32,m+'/'+t+' 본문 시작 '+r.top+'/'+r.h);need(r.menu===(m==='field'?'현장':'관리')+' 메뉴'&&!r.cut&&!r.band,m+'/'+t+' 모드 표시 '+r.menu);need(r.save===1&&!r.over,m+'/'+t+' 저장 안내 '+r.save+'개, 가로 넘침 '+r.over);await pg.screenshot({path:__dirname+'/out/v109_'+m+'_'+t+'.png',scale:'css'})}
  // 없앤 단추마다 [메뉴]에서 열림: 모드 바꾸기, 기기 점검, 마감 점검
  await S(()=>setLayer45('field'));await tab('check');await w();await pg.click('#menu44');await w();await pg.click('#sheet44 [data-btn44=chipMode]');await w();need(await S(()=>uiMode())==='admin','[메뉴]에서 모드가 안 바뀜');
  for(const [id,re] of [['diag109',/기기 점검[\s\S]*저장소/],['end32',/끝내기 전 확인/]]){await pg.click('#menu44');await w();await pg.click('#sheet44 [data-btn44='+id+']');await w(700);need(re.test(await S(()=>[...document.querySelectorAll('dialog[open],#modal.on')].map(e=>e.innerText).join(' '))),'[메뉴]의 '+id+' 안 열림');for(let i=0;i<3;i++){await pg.keyboard.press('Escape');await w(200)}}
 }else{
  await S(()=>setLayer45('admin'));await tab('check');await w();const old=await S(()=>document.documentElement.dataset.skin||'');
  const L=c=>{const [r,g,b]=c.match(/[\d.]+/g).map(Number).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},C=(a,b)=>{const [x,y]=[L(a),L(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
  for(const k of ['day','night','high']){await S(k=>{document.documentElement.dataset.skin=k},k);await w(500);const r=await S(()=>{const g=q=>{const c=getComputedStyle(document.querySelector('#ckBody .chips '+q));return {bg:c.backgroundColor,fg:c.webkitTextFillColor,line:c.borderColor}},p=getComputedStyle(document.querySelector('#ckXlsx'));return {on:g('[aria-pressed=true]'),off:g('[aria-pressed=false]'),main:p.backgroundColor}});
   console.log(k,JSON.stringify(r));need(C(r.on.bg,r.on.fg)>=4.5,k+' 고른 보기 글자 대비 '+C(r.on.bg,r.on.fg).toFixed(1));need(r.on.bg!==r.off.bg&&(C(r.on.line,r.on.bg)>=3/* 옅은 바탕은 테두리로 */||C(r.on.bg,r.off.bg)>=3/* 고대비는 바탕을 채워서 */),k+' 고른 보기가 구분 안 됨');if(k==='day')need(r.on.bg!==r.main,'낮: 고른 보기가 주 단추와 같은 색');await pg.screenshot({path:__dirname+'/out/v109_ck_'+k+'.png',scale:'css'})}
  await S(k=>{if(k)document.documentElement.dataset.skin=k;else delete document.documentElement.dataset.skin},old);}
 console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v109');
},DEV);
