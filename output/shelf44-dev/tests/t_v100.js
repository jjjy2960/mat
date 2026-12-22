// v100 모드 전환을 [설정 ▾] 안으로: 머리줄에는 지금 모드 이름만, 바꾸는 단추는 설정 메뉴 안. 실수로 모드가 바뀌는 일을 줄임
const run=require('./base.js');const F=process.argv[2];
run(F,1,async({pg,tab,S})=>{
  const bad=[];const w=t=>pg.waitForTimeout(t||400);
  const st=()=>S(()=>{const b=document.querySelector('#layerGo45'),ly=document.querySelector('#layer45');return {mode:localStorage.getItem('slr-mode'),band:ly?ly.innerText.replace(/\s+/g,' ').trim():'',goVis:!!(b&&b.getClientRects().length),goIn:b?(b.closest('#more16p')?'설정':b.closest('#layer45')?'띠':'기타'):'없음',go:b?b.innerText.trim():''}});
  let a=await st();
  if(a.goVis)bad.push('머리줄에 모드 바꾸기 단추가 늘 보임 ('+a.go+')');
  if(a.goIn!=='설정')bad.push('모드 바꾸기 단추가 설정 메뉴 안에 없음: '+a.goIn);
  if(!/관리 모드/.test(a.band))bad.push('머리줄에 지금 모드 이름이 없음: '+a.band);
  if(!(await S(()=>!!document.querySelector('#layer45 .cur100')))){bad.push('머리줄 모드 이름표 없음');console.log('Error: '+bad.join(' / '));return}
  await pg.click('#layer45 .cur100');await w();if(!(await S(()=>!document.querySelector('#more16p').hidden)))bad.push('모드 이름표를 눌러도 설정 메뉴가 안 열림');if((await st()).mode!=='admin')bad.push('이름표만 눌렀는데 모드가 바뀜');
  a=await st();if(!a.goVis)bad.push('설정을 열어도 모드 바꾸기 단추가 안 보임');if(!/현장 모드로/.test(a.go))bad.push('단추 이름이 바꿀 모드를 말하지 않음: '+a.go);
  if(a.goVis){await pg.click('#layerGo45');await w(600)}
  a=await st();if(a.mode!=='field')bad.push('설정 안 단추로 현장 모드로 안 바뀜');if(!/현장 모드/.test(a.band))bad.push('바꾼 뒤 머리줄 이름이 안 바뀜: '+a.band);
  if(await S(()=>!document.querySelector('#more16p').hidden))bad.push('모드를 바꾼 뒤 설정 메뉴가 열린 채');
  await pg.screenshot({path:require('path').join(__dirname,'out','v100_field.png')});
  await pg.click('#more16b');await w();a=await st();if(!/관리 모드로/.test(a.go))bad.push('현장에서 단추 이름이 관리 모드로가 아님: '+a.go);
  if(a.goVis){await pg.click('#layerGo45');await w(600)}
  a=await st();if(a.mode!=='admin')bad.push('관리 모드로 못 돌아옴');
  /* 밤 화면에서 설정 메뉴 글자가 보여야 함(바탕과 밝기 차이) */
  const ct=await S(()=>{document.documentElement.dataset.skin='night';document.querySelector('#more16b').click();const b=document.querySelector('#layerGo45'),p=document.querySelector('#more16p');
    const L=c=>{const m=c.match(/[\d.]+/g).map(Number).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*m[0]+.7152*m[1]+.0722*m[2]};
    const fg=L(getComputedStyle(b).color),bg=L(getComputedStyle(b).backgroundColor);document.querySelector('#more16b').click();return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)});
  if(ct<4.5)bad.push('밤 화면 설정 메뉴 글자 대비 부족 '+ct.toFixed(2));
  await tab('input');await w();const rb=await S(()=>{document.documentElement.dataset.skin='night';const c=e=>getComputedStyle(document.querySelector(e)).backgroundColor;return {r:c('#route27'),p:c('#pin27')}});
  if(rb.r!==rb.p)bad.push('밤 화면 [위치] 단추만 다른 색 '+rb.r+' / '+rb.p);
  console.log(bad.length?'Error: '+bad.join(' / '):'통과 t_v100');
},'Galaxy Tab S7+ landscape');
